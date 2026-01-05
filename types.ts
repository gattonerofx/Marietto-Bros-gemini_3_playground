export interface Entity {
    id: number;
    type: string;
    x: number;
    y: number;
    w: number;
    h: number;
    vx: number;
    vy: number;
    dead: boolean;
    color?: string; // Fallback
    grounded?: boolean;
    facingRight?: boolean;
    frame?: number; // For animation
}

export interface Tile {
    x: number;
    y: number;
    w: number;
    h: number;
    type: string;
    color?: string;
}

export interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    life: number;
}

export enum GameStatus {
    LOADING = 'LOADING',
    PLAY = 'PLAY',
    WIN = 'WIN',
    LOSE = 'LOSE'
}

export interface SpriteCoords {
    x: number;
    y: number;
    w: number;
    h: number;
}