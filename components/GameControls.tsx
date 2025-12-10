import React from 'react';
import { RotateCcw, Undo2, BrainCircuit, ChevronRight, ChevronLeft } from 'lucide-react';

interface GameControlsProps {
  onReset: () => void;
  onUndo: () => void;
  canUndo: boolean;
  onHint: () => void;
  isHintLoading: boolean;
  levelIndex: number;
  totalLevels: number;
  onPrevLevel: () => void;
  onNextLevel: () => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  onReset,
  onUndo,
  canUndo,
  onHint,
  isHintLoading,
  levelIndex,
  totalLevels,
  onPrevLevel,
  onNextLevel
}) => {
  return (
    <div className="flex flex-col gap-4 w-full max-w-md mx-auto mt-6">
      <div className="flex items-center justify-between bg-white p-2 rounded-xl shadow-sm border border-stone-200">
         <button 
          onClick={onPrevLevel}
          disabled={levelIndex === 0}
          className="p-2 hover:bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Previous Level"
        >
          <ChevronLeft className="w-6 h-6 text-stone-700" />
        </button>
        
        <span className="font-bold text-stone-700 font-mono">
          LEVEL {levelIndex + 1}/{totalLevels}
        </span>

        <button 
          onClick={onNextLevel}
          disabled={levelIndex === totalLevels - 1}
          className="p-2 hover:bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Next Level"
        >
          <ChevronRight className="w-6 h-6 text-stone-700" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="flex flex-col items-center justify-center py-3 px-4 bg-white border-2 border-stone-200 rounded-xl hover:bg-stone-50 hover:border-stone-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 text-stone-700 font-medium"
        >
          <Undo2 className="w-5 h-5 mb-1" />
          <span className="text-xs">Undo</span>
        </button>

        <button
          onClick={onReset}
          className="flex flex-col items-center justify-center py-3 px-4 bg-white border-2 border-stone-200 rounded-xl hover:bg-stone-50 hover:border-red-200 hover:text-red-600 transition-all active:scale-95 text-stone-700 font-medium"
        >
          <RotateCcw className="w-5 h-5 mb-1" />
          <span className="text-xs">Reset</span>
        </button>

        <button
          onClick={onHint}
          disabled={isHintLoading}
          className="flex flex-col items-center justify-center py-3 px-4 bg-indigo-50 border-2 border-indigo-200 rounded-xl hover:bg-indigo-100 hover:border-indigo-300 disabled:opacity-50 transition-all active:scale-95 text-indigo-700 font-medium"
        >
           {isHintLoading ? (
             <div className="w-5 h-5 mb-1 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
           ) : (
             <BrainCircuit className="w-5 h-5 mb-1" />
           )}
          <span className="text-xs">AI Hint</span>
        </button>
      </div>
    </div>
  );
};
