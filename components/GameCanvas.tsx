import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../classes/GameEngine';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../constants';

export const GameCanvas: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<GameEngine | null>(null);
    const [stats, setStats] = useState({ score: 0, coins: 0, world: '1-1', time: 400 });
    const [gameState, setGameState] = useState<string>('PLAY');
    const [isMuted, setIsMuted] = useState(false);

    useEffect(() => {
        if (!canvasRef.current) return;

        // Initialize Engine
        engineRef.current = new GameEngine(canvasRef.current);
        engineRef.current.start();

        // UI Sync Loop (runs less frequently than game loop to save React renders)
        const uiInterval = setInterval(() => {
            if (engineRef.current) {
                setStats({
                    score: engineRef.current.score,
                    coins: engineRef.current.coins,
                    world: '1-1',
                    time: Math.floor(engineRef.current.time)
                });
                setGameState(engineRef.current.status);
            }
        }, 100);

        return () => {
            if (engineRef.current) engineRef.current.stop();
            clearInterval(uiInterval);
        };
    }, []);

    const handleRestart = () => {
        if(engineRef.current) engineRef.current.reset();
    };

    const handleToggleMute = () => {
        if (engineRef.current) {
            // Also ensure we try to resume on click if it was suspended
            engineRef.current.audio.resume();
            const muted = engineRef.current.audio.toggleMute();
            setIsMuted(muted);
        }
    };
    
    // Resume audio context on any click within the game area
    const handleGameClick = () => {
         if (engineRef.current) engineRef.current.audio.resume();
    }

    return (
        <div className="relative group" onClick={handleGameClick}>
            {/* TV Bezel / Shadow Effect */}
            <div className="absolute -inset-4 bg-gray-800 rounded-lg shadow-2xl opacity-80 z-0"></div>
            
            {/* Main Game Container */}
            <div className="relative z-10 overflow-hidden rounded border-4 border-gray-700 bg-black shadow-[0_0_50px_rgba(0,0,0,0.8)] glow">
                
                {/* Canvas */}
                <canvas 
                    ref={canvasRef} 
                    className="block image-pixelated w-full max-w-[760px]"
                    style={{ imageRendering: 'pixelated' }}
                />

                {/* CRT Effect Overlay */}
                <div className="scanlines pointer-events-none"></div>

                {/* HUD */}
                <div className="absolute top-4 left-0 w-full px-8 flex justify-between text-white font-bold text-lg md:text-xl uppercase tracking-widest pointer-events-none drop-shadow-md">
                    <div className="flex flex-col items-center">
                        <span className="text-sm text-red-500 mb-1">MARIO</span>
                        <span>{stats.score.toString().padStart(6, '0')}</span>
                    </div>
                    <div className="flex flex-col items-center">
                         <span className="text-sm text-red-500 mb-1">COINS</span>
                        <div className="flex items-center gap-2">
                             <div className="w-4 h-6 bg-yellow-400 border-2 border-yellow-600 rounded-sm animate-pulse"></div>
                             <span>x{stats.coins.toString().padStart(2, '0')}</span>
                        </div>
                    </div>
                    <div className="flex flex-col items-center">
                         <span className="text-sm text-red-500 mb-1">WORLD</span>
                        <span>{stats.world}</span>
                    </div>
                    <div className="flex flex-col items-center">
                         <span className="text-sm text-red-500 mb-1">TIME</span>
                        <span>{stats.time}</span>
                    </div>
                </div>

                {/* Audio Toggle (Clickable, pointer-events-auto) */}
                <button 
                    onClick={(e) => { e.stopPropagation(); handleToggleMute(); }}
                    className="absolute top-4 right-4 text-white z-50 p-2 hover:bg-gray-800/50 rounded pointer-events-auto"
                >
                    {isMuted ? '🔇' : '🔊'}
                </button>

                {/* Game Over / Win Screens */}
                {gameState === 'LOSE' && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-white z-20">
                        <h2 className="text-4xl mb-4 text-red-500 drop-shadow-[2px_2px_0_rgba(255,255,255,1)]">GAME OVER</h2>
                        <button 
                            onClick={(e) => { e.stopPropagation(); handleRestart(); }}
                            className="px-6 py-3 bg-white text-black font-bold hover:bg-gray-200 transition-colors uppercase border-b-4 border-gray-400 active:border-0 active:mt-1 pointer-events-auto"
                        >
                            Try Again
                        </button>
                    </div>
                )}
                
                {gameState === 'WIN' && (
                    <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center text-black z-20">
                        <h2 className="text-4xl mb-4 text-green-600 drop-shadow-[2px_2px_0_rgba(0,0,0,1)]">COURSE CLEAR!</h2>
                        <p className="animate-pulse">Next level coming soon...</p>
                    </div>
                )}
            </div>
            
            {/* Mobile Controls Hint */}
            <div className="mt-4 text-center text-gray-400 text-xs md:hidden">
                Tap Screen edges to move? (Keyboard required currently)
            </div>
        </div>
    );
};
