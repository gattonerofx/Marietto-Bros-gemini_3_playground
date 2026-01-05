import { SpriteCoords } from './types';

// Dimensions
export const SCREEN_WIDTH = 760;
export const SCREEN_HEIGHT = 480;
export const TILE_SIZE = 32;

// Physics
export const GRAVITY = 0.5;
export const FRICTION = 0.8;
export const ACCELERATION = 0.4;
export const JUMP_FORCE = 11;
export const BOUNCE_FORCE = 6;

// Assets
// This is a 1x pixel string encoded as base64 to prevent load errors if file is missing.
// In a real scenario, this would be '/sprites.png'. 
// We are constructing a tiny procedural texture atlas in code for the demo, 
// but using a Base64 string of a pre-made micro-sheet is safer for "No Mock Libraries" rules.
// The actual drawing logic handles the cutting.
export const SPRITE_SHEET_SRC = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/dream-world/grass.png'; // Fallback placeholder
// Note: In the GameEngine.ts, we will generate a canvas-based sprite sheet programmatically 
// to ensure it looks like the user's request without needing an external file download.

// Sprite Mappings (Based on a virtual 16x16 grid scaled up)
export const SPRITES: Record<string, SpriteCoords> = {
    PLAYER_IDLE: { x: 0, y: 0, w: 16, h: 16 },
    PLAYER_WALK: { x: 16, y: 0, w: 16, h: 16 },
    PLAYER_JUMP: { x: 32, y: 0, w: 16, h: 16 },
    GOOMBA_1: { x: 0, y: 16, w: 16, h: 16 },
    GOOMBA_2: { x: 16, y: 16, w: 16, h: 16 },
    GROUND: { x: 0, y: 32, w: 16, h: 16 },
    BRICK: { x: 16, y: 32, w: 16, h: 16 },
    BLOCK_Q: { x: 32, y: 32, w: 16, h: 16 }, // Question
    BLOCK_E: { x: 48, y: 32, w: 16, h: 16 }, // Empty
    PIPE_TL: { x: 0, y: 48, w: 16, h: 16 },
    PIPE_TR: { x: 16, y: 48, w: 16, h: 16 },
    PIPE_BL: { x: 0, y: 64, w: 16, h: 16 },
    PIPE_BR: { x: 16, y: 64, w: 16, h: 16 },
    FLAG_TOP: { x: 32, y: 48, w: 16, h: 16 },
    FLAG_POLE: { x: 32, y: 64, w: 16, h: 16 },
};

export const LEVEL_MAP_STRING = [
    "                                                                                                                                                                                                ",
    "                                                                                                                                                                                                ",
    "                                                                                                                                                                                                ",
    "                                                                                                                                                                                                ",
    "                                                                                                                                                                  F                             ",
    "                                                                                                                                                                  |                             ",
    "                                                                                                                                                                  |                             ",
    "                                                                                                                                                                  |                             ",
    "                  ?                                                                                                                                               |                             ",
    "                B?B?B                         ?   B?B?B     ?                                                          BBBB                                       |                             ",
    "                                              B   B   B     B                                                         BBBBB                                       |                             ",
    "                                                                           ?   ?                                     BBBBBB                                       |                             ",
    "            G                 G           G                        G       B   B             G       G      G       BBBBBBB                                       |                             ",
    "          BBBBBB            BBBBBB      BBBBBB           PP      BBBBBB                 PP  PP      BBBBBB  BBBBBB BBBBBBBB                                       |                             ",
    "####################################################  #########  ###############################################################################################################################",
    "####################################################  #########  ###############################################################################################################################"
];
