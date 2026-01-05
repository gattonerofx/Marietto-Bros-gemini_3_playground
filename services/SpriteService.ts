// This service generates a pixel-art style sprite sheet on the fly
// This ensures the game has graphics without needing external file hosting
// for the purpose of this code generation.

export class SpriteService {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;

    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.width = 64;
        this.canvas.height = 128;
        this.ctx = this.canvas.getContext('2d')!;
        this.generateSprites();
    }

    public getSource(): HTMLCanvasElement {
        return this.canvas;
    }

    public createBackgroundLayers(width: number, height: number) {
        // --- Layer 1: Clouds ---
        const clouds = document.createElement('canvas');
        clouds.width = width;
        clouds.height = height;
        const cCtx = clouds.getContext('2d')!;
        
        cCtx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        
        // Helper to draw pixelated-looking cloud clumps
        const drawCloud = (cx: number, cy: number, w: number) => {
             cCtx.fillRect(cx, cy, w, 24);
             cCtx.fillRect(cx + 15, cy - 12, w - 30, 12);
             cCtx.fillRect(cx + 30, cy - 20, w - 60, 8);
        };
        
        // Distribute clouds
        drawCloud(50, 80, 100);
        drawCloud(300, 50, 120);
        drawCloud(550, 90, 90);
        drawCloud(700, 30, 140);
        
        // --- Layer 2: Mountains ---
        const mounts = document.createElement('canvas');
        mounts.width = width;
        mounts.height = height;
        const mCtx = mounts.getContext('2d')!;
        
        // Hills (Back Layer - Darker)
        mCtx.fillStyle = '#2d6a4f'; 
        this.drawHill(mCtx, 0, height, 180, 400);
        this.drawHill(mCtx, 350, height, 150, 300);
        this.drawHill(mCtx, 600, height, 200, 400);

        // Hills (Front Layer - Lighter)
        mCtx.fillStyle = '#40916c';
        this.drawHill(mCtx, -50, height, 100, 250);
        this.drawHill(mCtx, 150, height, 80, 200);
        this.drawHill(mCtx, 400, height, 120, 300);
        this.drawHill(mCtx, 650, height, 90, 250);

        return { clouds, mounts };
    }

    private drawHill(ctx: CanvasRenderingContext2D, x: number, bottomY: number, h: number, w: number) {
        ctx.beginPath();
        ctx.moveTo(x, bottomY);
        // Peak
        ctx.lineTo(x + w / 2, bottomY - h);
        ctx.lineTo(x + w, bottomY);
        ctx.fill();
        
        // Highlight (Right side)
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.beginPath();
        ctx.moveTo(x + w / 2, bottomY - h);
        ctx.lineTo(x + w, bottomY);
        ctx.lineTo(x + w / 2, bottomY);
        ctx.fill();
        
        // Reset color for next hill (assuming caller sets fillStyle for the batch)
        // Since we are using the same context contextually, we just let the caller manage base color
        // and re-apply base color if we needed to, but here we just added a transparent overlay.
    }

    private drawRect(x: number, y: number, w: number, h: number, color: string) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, w, h);
    }

    private generateSprites() {
        const ctx = this.ctx;
        
        // --- Row 0: Mario ---
        // Idle (0,0)
        this.drawRect(0, 0, 16, 16, '#d02020'); // Body
        this.drawRect(4, 8, 8, 8, '#5c3c18');   // Overalls
        this.drawRect(4, 2, 8, 5, '#f8b880');   // Face
        
        // Walk (16,0)
        this.drawRect(16, 0, 16, 16, '#d02020'); 
        this.drawRect(20, 8, 8, 8, '#5c3c18');
        this.drawRect(24, 2, 8, 5, '#f8b880');

        // Jump (32,0)
        this.drawRect(32, 0, 16, 16, '#d02020');
        this.drawRect(34, 6, 10, 10, '#5c3c18');
        this.drawRect(36, 0, 8, 5, '#f8b880');

        // --- Row 1: Enemies ---
        // Goomba 1 (0,16)
        this.drawRect(0, 16, 16, 16, '#c06000'); // Head
        this.drawRect(2, 26, 5, 5, '#000'); // Foot L
        this.drawRect(9, 26, 5, 5, '#000'); // Foot R
        this.drawRect(4, 20, 3, 3, '#000'); // Eye
        this.drawRect(10, 20, 3, 3, '#000'); // Eye

        // Goomba 2 (16,16) (Swap feet)
        this.drawRect(16, 16, 16, 16, '#c06000');
        this.drawRect(17, 26, 5, 5, '#000');
        this.drawRect(24, 26, 5, 5, '#000');
        this.drawRect(20, 20, 3, 3, '#000');
        this.drawRect(26, 20, 3, 3, '#000');

        // --- Row 2: Blocks ---
        // Ground (0,32)
        this.drawRect(0, 32, 16, 16, '#c84c0c'); // Base
        this.drawRect(0, 32, 16, 2, '#f8b880');  // Highlight
        this.drawRect(1, 38, 14, 1, '#00000033'); // Detail

        // Brick (16,32)
        this.drawRect(16, 32, 16, 16, '#b03800');
        this.drawRect(16, 36, 16, 1, '#00000055');
        this.drawRect(16, 43, 16, 1, '#00000055');
        this.drawRect(24, 32, 1, 4, '#00000055');
        this.drawRect(20, 37, 1, 6, '#00000055');

        // Question (32,32)
        this.drawRect(32, 32, 16, 16, '#fc9838');
        this.drawRect(32, 32, 16, 1, '#ffd080'); // Top light
        this.drawRect(32, 47, 16, 1, '#b87800'); // Bot shadow
        this.drawRect(32, 32, 1, 16, '#ffd080'); // Left light
        this.drawRect(47, 32, 1, 16, '#b87800'); // Right shadow
        
        this.drawRect(36, 34, 2, 2, '#b03800'); // Dot
        this.drawRect(41, 34, 2, 2, '#b03800'); // Dot
        this.drawRect(36, 44, 2, 2, '#b03800'); // Dot
        this.drawRect(41, 44, 2, 2, '#b03800'); // Dot
        
        // ? Symbol
        this.ctx.fillStyle = '#b03800';
        this.ctx.font = 'bold 12px monospace';
        this.ctx.fillText('?', 36, 44);

        // Empty Block (48,32)
        this.drawRect(48, 32, 16, 16, '#784018');
        this.drawRect(49, 33, 14, 14, '#00000022');

        // --- Row 3: Pipes & Flag ---
        // Pipe (Green)
        const greenL = '#20e020';
        const greenD = '#008000';
        
        // Pipe TL (0,48)
        this.drawRect(0, 48, 16, 16, greenL);
        this.drawRect(0, 48, 16, 2, greenD); // Rim Top
        this.drawRect(0, 50, 2, 14, greenD); // Rim Side
        
        // Pipe TR (16,48)
        this.drawRect(16, 48, 16, 16, greenL);
        this.drawRect(16, 48, 16, 2, greenD);
        this.drawRect(30, 50, 2, 14, greenD);

        // Pipe BL (0,64)
        this.drawRect(0, 64, 16, 16, greenL);
        this.drawRect(2, 64, 2, 16, '#55ff55'); // Highlight
        this.drawRect(0, 64, 2, 16, greenD);

        // Pipe BR (16,64)
        this.drawRect(16, 64, 16, 16, greenL);
        this.drawRect(30, 64, 2, 16, greenD);

        // Flag Top (32, 48)
        this.drawRect(32, 48, 16, 16, '#00000000'); // Trans
        this.drawRect(38, 48, 2, 16, '#20e020'); // Pole
        this.drawRect(40, 50, 8, 6, 'red'); // Flag

        // Flag Pole Body (32, 64)
        this.drawRect(32, 64, 16, 16, '#00000000');
        this.drawRect(38, 64, 2, 16, '#20e020');
    }
}