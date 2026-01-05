import React from 'react';
import { GameCanvas } from './components/GameCanvas';

function App() {
  return (
    <div className="min-h-screen bg-neutral-900 flex flex-col items-center justify-center p-4">
      <div className="mb-6 text-center">
        <h1 className="text-4xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-800 drop-shadow-[4px_4px_0_#000] font-bold mb-2 tracking-tighter">
          SUPER REACT BROS
        </h1>
        <p className="text-gray-400 text-xs md:text-sm uppercase tracking-widest mt-2">
          Arrows/WASD to Move • Space to Jump
        </p>
      </div>
      
      <GameCanvas />
      
      <div className="mt-8 text-center text-gray-600 text-xs max-w-lg">
        <p>Built with React, TypeScript & Canvas API.</p>
        <p className="mt-1">Graphics generated programmatically via SpriteService.</p>
      </div>
    </div>
  );
}

export default App;