import React from 'react';
import { Box, User, Target, BrickWall } from 'lucide-react';

interface TileProps {
  type: string;
  isTarget: boolean;
  hasPlayer: boolean;
  hasBox: boolean;
}

export const Tile: React.FC<TileProps> = ({ type, isTarget, hasPlayer, hasBox }) => {
  let content = null;
  let bgClass = "bg-stone-100"; // Default floor

  if (type === '#') {
    bgClass = "bg-stone-800 border-stone-900";
    content = <BrickWall className="w-5 h-5 text-stone-600 opacity-50" />;
  } else if (type === ' ') {
    bgClass = "bg-stone-200";
  }

  if (isTarget) {
    bgClass = "bg-red-100/50";
  }

  return (
    <div className={`w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center border border-black/5 ${bgClass} transition-colors duration-200`}>
      {isTarget && !hasBox && !hasPlayer && (
        <div className="absolute w-3 h-3 bg-red-400 rounded-full opacity-50 animate-pulse" />
      )}
      
      {content}

      {hasBox && (
        <div className={`relative z-10 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded shadow-sm transition-all duration-200 ${isTarget ? 'bg-green-500 shadow-green-200 text-white' : 'bg-amber-700 text-amber-100'}`}>
           <Box size={20} strokeWidth={2.5} />
        </div>
      )}

      {hasPlayer && (
        <div className="relative z-20 w-8 h-8 sm:w-10 sm:h-10 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg transition-transform duration-100">
          <User size={20} strokeWidth={2.5} />
        </div>
      )}
    </div>
  );
};
