import { 
    SCREEN_WIDTH, SCREEN_HEIGHT, TILE_SIZE, GRAVITY, FRICTION, 
    ACCELERATION, JUMP_FORCE, BOUNCE_FORCE, LEVEL_MAP_STRING, SPRITES 
} from '../constants';
import { Entity, GameStatus, Particle, Tile } from '../types';
import { SpriteService } from '../services/SpriteService';
import { AudioService } from '../services/AudioService';

export class GameEngine {
    public canvas: HTMLCanvasElement;
    public ctx: CanvasRenderingContext2D;
    public status: GameStatus = GameStatus.LOADING;
    
    // Game State
    public player!: Entity;
    public tiles: Tile[] = [];
    public entities: Entity[] = [];
    public particles: Particle[] = [];
    public camera = { x: 0, y: 0 };
    public score = 0;
    public coins = 0;
    public time = 400;
    public audio: AudioService;
    
    private frameId: number = 0;
    private winTimer = 0;
    private spriteService: SpriteService;
    private keys = { left: false, right: false, up: false };
    
    // Background Layers
    private cloudLayer: HTMLCanvasElement;
    private mountainLayer: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.canvas.width = SCREEN_WIDTH;
        this.canvas.height = SCREEN_HEIGHT;
        this.ctx.imageSmoothingEnabled = false; // Pixel art look
        
        this.spriteService = new SpriteService();
        this.audio = new AudioService();
        
        // Generate Parallax Layers
        const bgLayers = this.spriteService.createBackgroundLayers(SCREEN_WIDTH, SCREEN_HEIGHT);
        this.cloudLayer = bgLayers.clouds;
        this.mountainLayer = bgLayers.mounts;
        
        this.setupInput();
        this.reset();
    }

    private setupInput() {
        window.addEventListener('keydown', (e) => {
            // Resume audio context on first user interaction
            this.audio.resume();

            if (e.code === 'ArrowRight' || e.key === 'd') this.keys.right = true;
            if (e.code === 'ArrowLeft' || e.key === 'a') this.keys.left = true;
            if (e.code === 'ArrowUp' || e.code === 'Space' || e.key === 'w') this.keys.up = true;
            if (e.code === 'KeyR') this.reset();
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowRight' || e.key === 'd') this.keys.right = false;
            if (e.code === 'ArrowLeft' || e.key === 'a') this.keys.left = false;
            if (e.code === 'ArrowUp' || e.code === 'Space' || e.key === 'w') this.keys.up = false;
        });
    }

    public reset() {
        this.status = GameStatus.PLAY;
        this.score = 0;
        this.coins = 0;
        this.time = 400;
        this.tiles = [];
        this.entities = [];
        this.particles = [];
        this.camera.x = 0;
        this.loadLevel();
        
        // Spawn Player
        this.player = {
            id: 0,
            type: 'PLAYER',
            x: 100, y: 100,
            w: TILE_SIZE - 4, h: TILE_SIZE - 4,
            vx: 0, vy: 0,
            dead: false,
            grounded: false,
            facingRight: true,
            frame: 0
        };

        // Start Music
        this.audio.startTheme();
    }

    private loadLevel() {
        let entityIdCounter = 1;
        for (let r = 0; r < LEVEL_MAP_STRING.length; r++) {
            const row = LEVEL_MAP_STRING[r];
            for (let c = 0; c < row.length; c++) {
                const char = row[c];
                const x = c * TILE_SIZE;
                const y = r * TILE_SIZE;

                if (char === '#') this.tiles.push({ x, y, w: TILE_SIZE, h: TILE_SIZE, type: 'GROUND' });
                else if (char === 'B') this.tiles.push({ x, y, w: TILE_SIZE, h: TILE_SIZE, type: 'BRICK' });
                else if (char === '?') this.tiles.push({ x, y, w: TILE_SIZE, h: TILE_SIZE, type: 'BLOCK_Q' });
                else if (char === 'P') {
                    // Logic to detect pipe parts would go here, simplified for now
                    // Just alternating for visuals based on x position
                    const type = (c % 2 === 0) ? (r < 13 ? 'PIPE_TL' : 'PIPE_BL') : (r < 13 ? 'PIPE_TR' : 'PIPE_BR');
                    this.tiles.push({ x, y, w: TILE_SIZE, h: TILE_SIZE, type });
                }
                else if (char === 'F') this.tiles.push({ x, y, w: TILE_SIZE, h: TILE_SIZE, type: 'FLAG_TOP' });
                else if (char === '|') this.tiles.push({ x, y, w: TILE_SIZE, h: TILE_SIZE, type: 'FLAG_POLE' });
                else if (char === 'G') {
                    this.entities.push({
                        id: entityIdCounter++,
                        type: 'GOOMBA',
                        x, y, w: TILE_SIZE, h: TILE_SIZE,
                        vx: -1, vy: 0,
                        dead: false,
                        frame: 0
                    });
                }
            }
        }
    }

    public start() {
        const loop = () => {
            this.update();
            this.draw();
            this.frameId = requestAnimationFrame(loop);
        };
        this.frameId = requestAnimationFrame(loop);
    }

    public stop() {
        cancelAnimationFrame(this.frameId);
        this.audio.stopTheme();
    }

    private update() {
        if (this.status === GameStatus.PLAY) {
            this.updatePlayer();
            this.updateEntities();
            this.updateParticles();
        } else if (this.status === GameStatus.WIN) {
            this.winTimer++;
            if(this.winTimer > 300) this.reset();
        } else if (this.status === GameStatus.LOSE) {
            this.player.vy += GRAVITY;
            this.player.y += this.player.vy;
            if(this.player.y > SCREEN_HEIGHT + 200 && this.keys.up) {
                 this.reset();
            }
        }
    }

    private updatePlayer() {
        const p = this.player;

        // Input
        if (this.keys.right) {
            p.vx += ACCELERATION;
            p.facingRight = true;
        } else if (this.keys.left) {
            p.vx -= ACCELERATION;
            p.facingRight = false;
        } else {
            p.vx *= FRICTION;
        }
        
        // Speed cap
        const maxSpeed = 5;
        if (p.vx > maxSpeed) p.vx = maxSpeed;
        if (p.vx < -maxSpeed) p.vx = -maxSpeed;

        p.vy += GRAVITY;
        
        // Move X
        p.x += p.vx;
        this.checkCollision(p, true);
        
        // Move Y
        p.y += p.vy;
        p.grounded = false;
        this.checkCollision(p, false);

        // Jump
        if (this.keys.up && p.grounded) {
            p.vy = -JUMP_FORCE;
            p.grounded = false;
            this.audio.playJump();
        }

        // Camera Logic
        if (p.x > SCREEN_WIDTH / 2 - p.w / 2) {
            let targetX = p.x - SCREEN_WIDTH / 2 + p.w / 2;
            if (targetX < 0) targetX = 0;
            if (targetX > this.camera.x) this.camera.x = targetX;
        }
        
        // Pitfall
        if (p.y > SCREEN_HEIGHT) this.die();

        // Animation Frame
        if(Math.abs(p.vx) > 0.1) p.frame = (p.frame || 0) + 0.2;
    }

    private updateEntities() {
        for (let i = this.entities.length - 1; i >= 0; i--) {
            const e = this.entities[i];
            
            if (e.dead) {
                // Remove after short delay or instantly
                this.entities.splice(i, 1);
                continue;
            }

            e.vy += GRAVITY;
            e.x += e.vx;
            this.checkCollision(e, true);
            e.y += e.vy;
            this.checkCollision(e, false);

            // Animation
            e.frame = (e.frame || 0) + 0.1;

            // Despawn
            if(e.x < this.camera.x - 100) e.dead = true;

            // Player Interaction
            if(this.status === GameStatus.PLAY && this.rectIntersect(this.player, e)) {
                 const hitBuffer = 10;
                 // Stomp
                 if(this.player.vy > 0 && this.player.y + this.player.h - this.player.vy <= e.y + hitBuffer) {
                     e.dead = true;
                     this.player.vy = -BOUNCE_FORCE;
                     this.score += 100;
                     this.audio.playStomp();
                     this.spawnParticle(e.x + e.w/2, e.y + e.h/2, '#c06000');
                 } else {
                     this.die();
                 }
            }
        }
    }

    private updateParticles() {
        for(let i = this.particles.length - 1; i >= 0; i--) {
            const part = this.particles[i];
            part.x += part.vx;
            part.y += part.vy;
            part.vy += GRAVITY;
            part.life--;
            if(part.life <= 0) this.particles.splice(i, 1);
        }
    }

    private checkCollision(entity: Entity, horizontal: boolean) {
        // Optimization: only check tiles near entity
        const buffer = TILE_SIZE * 2;
        const candidates = this.tiles.filter(t => 
            t.x > entity.x - buffer && t.x < entity.x + entity.w + buffer &&
            t.y > entity.y - buffer && t.y < entity.y + entity.h + buffer
        );

        for (const t of candidates) {
            if (this.rectIntersectFixed(entity.x, entity.y, entity.w, entity.h, t.x, t.y, t.w, t.h)) {
                
                // Win Condition
                if(entity === this.player && (t.type === 'FLAG_TOP' || t.type === 'FLAG_POLE')) {
                    this.status = GameStatus.WIN;
                    this.audio.stopTheme();
                    this.audio.playWin();
                    return;
                }
                
                // Solid Collision
                if (horizontal) {
                    if (entity.vx > 0) {
                        entity.x = t.x - entity.w;
                        if(entity.type === 'GOOMBA') entity.vx *= -1;
                    } else if (entity.vx < 0) {
                        entity.x = t.x + t.w;
                        if(entity.type === 'GOOMBA') entity.vx *= -1;
                    }
                    if(entity.type === 'PLAYER') entity.vx = 0;
                } else {
                    if (entity.vy > 0) {
                        entity.y = t.y - entity.h;
                        entity.grounded = true;
                        entity.vy = 0;
                    } else if (entity.vy < 0) {
                        entity.y = t.y + t.h;
                        entity.vy = 0;
                        if(entity === this.player) this.handleBlockHit(t);
                    }
                }
            }
        }
    }

    private handleBlockHit(tile: Tile) {
        if(tile.type === 'BLOCK_Q') {
            tile.type = 'BLOCK_E';
            this.score += 200;
            this.coins++;
            this.audio.playCoin();
            this.spawnParticle(tile.x + 8, tile.y, '#ffd080', 0, -8);
        } else if (tile.type === 'BRICK') {
            this.audio.playBreak();
            this.spawnParticle(tile.x + 8, tile.y + 16, '#b03800', -2, -4);
            this.spawnParticle(tile.x + 24, tile.y + 16, '#b03800', 2, -4);
        } else {
            this.audio.playBump();
        }
    }

    private die() {
        if(this.status === GameStatus.LOSE) return;
        this.status = GameStatus.LOSE;
        this.player.vy = -10;
        this.player.dead = true;
        this.audio.stopTheme();
        this.audio.playDie();
    }

    private spawnParticle(x: number, y: number, color: string, vx = 0, vy = 0) {
        this.particles.push({
            x, y, color, vx, vy, life: 30
        });
    }

    private rectIntersect(r1: Entity, r2: Entity) {
        return !(r2.x > r1.x + r1.w || 
                 r2.x + r2.w < r1.x || 
                 r2.y > r1.y + r1.h || 
                 r2.y + r2.h < r1.y);
    }
    
    private rectIntersectFixed(x1: number, y1: number, w1: number, h1: number, x2: number, y2: number, w2: number, h2: number) {
        return x2 < x1 + w1 && x2 + w2 > x1 && y2 < y1 + h1 && y2 + h2 > y1;
    }

    // --- DRAWING ---

    private draw() {
        // Clear
        this.ctx.fillStyle = '#5c94fc'; // Sky Blue
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        
        // 1. Draw Parallax Backgrounds
        this.drawParallaxLayer(this.cloudLayer, 0.2);
        this.drawParallaxLayer(this.mountainLayer, 0.5);

        // 2. Draw Map Tiles
        for (const t of this.tiles) {
            // Optimization: Culling
            if(t.x + t.w < this.camera.x || t.x > this.camera.x + SCREEN_WIDTH) continue;
            this.drawSprite(t.type, t.x - this.camera.x, t.y);
        }

        // 3. Draw Entities
        for (const e of this.entities) {
            const animFrame = Math.floor(e.frame || 0) % 2;
            const spriteName = animFrame === 0 ? 'GOOMBA_1' : 'GOOMBA_2';
            this.drawSprite(spriteName, e.x - this.camera.x, e.y);
        }

        // 4. Draw Player
        const p = this.player;
        let pSprite = 'PLAYER_IDLE';
        if(p.dead) pSprite = 'GOOMBA_1'; // Just a placeholder for dead sprite
        else if(!p.grounded) pSprite = 'PLAYER_JUMP';
        else if(Math.abs(p.vx) > 0.1) {
             const frame = Math.floor(p.frame || 0) % 2;
             pSprite = frame === 0 ? 'PLAYER_IDLE' : 'PLAYER_WALK';
        }
        
        this.drawSprite(pSprite, p.x - this.camera.x, p.y, !p.facingRight);

        // 5. Draw Particles
        for(const part of this.particles) {
            this.ctx.fillStyle = part.color;
            this.ctx.fillRect(part.x - this.camera.x, part.y, 6, 6);
        }

        this.ctx.restore();
    }
    
    private drawParallaxLayer(img: HTMLCanvasElement, factor: number) {
        // Calculate offset based on camera and factor
        // Modulo ensures we loop the background
        const xVal = -(this.camera.x * factor) % img.width;
        
        // Draw twice to cover the screen seam
        this.ctx.drawImage(img, Math.floor(xVal), 0);
        this.ctx.drawImage(img, Math.floor(xVal + img.width), 0);
    }

    private drawSprite(key: string, x: number, y: number, flipX: boolean = false) {
        const coords = SPRITES[key];
        if(!coords) return;
        
        this.ctx.save();
        if(flipX) {
            this.ctx.translate(Math.floor(x) + coords.w * 2, Math.floor(y)); // Scale is roughly 2x visually if we wanted, but here we just flip
            this.ctx.scale(-1, 1);
            this.ctx.drawImage(
                this.spriteService.getSource(),
                coords.x, coords.y, coords.w, coords.h,
                0, 0, TILE_SIZE, TILE_SIZE 
            );
        } else {
             this.ctx.drawImage(
                this.spriteService.getSource(),
                coords.x, coords.y, coords.w, coords.h,
                Math.floor(x), Math.floor(y), TILE_SIZE, TILE_SIZE
            );
        }
        this.ctx.restore();
    }
}