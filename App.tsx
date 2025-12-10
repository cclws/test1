import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LEVELS } from './constants';
import { Position, GameState, TileType } from './types';
import { Tile } from './components/Tile';
import { GameControls } from './components/GameControls';
import { getLevelHint } from './services/geminiService';
import { Trophy, Info } from 'lucide-react';

const App: React.FC = () => {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [history, setHistory] = useState<GameState[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  
  // Parse level layout into initial game state
  const loadLevel = useCallback((index: number) => {
    const level = LEVELS[index];
    const boxes: Position[] = [];
    let player: Position = { x: 0, y: 0 };

    level.layout.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const char = row[x];
        if (char === '@' || char === '+') {
          player = { x, y };
        }
        if (char === '$' || char === '*') {
          boxes.push({ x, y });
        }
      }
    });

    const initialState: GameState = {
      player,
      boxes,
      moveCount: 0
    };

    setGameState(initialState);
    setHistory([]);
    setHint(null);
    setShowWinModal(false);
  }, []);

  // Initialize first level
  useEffect(() => {
    loadLevel(currentLevelIdx);
  }, [currentLevelIdx, loadLevel]);

  // Check win condition
  const checkWin = useCallback((currentBoxes: Position[]) => {
    const level = LEVELS[currentLevelIdx];
    const isWin = currentBoxes.every(box => {
      // Check if box position on the map is a target
      // Target chars are '.', '+', '*'
      const char = level.layout[box.y][box.x];
      return char === '.' || char === '+' || char === '*'; 
    });

    if (isWin) {
      setShowWinModal(true);
    }
  }, [currentLevelIdx]);

  // Helper to get static tile at position
  const getStaticTile = (x: number, y: number): string => {
    const level = LEVELS[currentLevelIdx];
    if (y < 0 || y >= level.layout.length) return TileType.EMPTY;
    const row = level.layout[y];
    if (x < 0 || x >= row.length) return TileType.EMPTY;
    
    const char = row[x];
    // Return base terrain type, ignoring dynamic entities defined in string
    if (char === '#') return TileType.WALL;
    if (char === '.' || char === '+' || char === '*') return TileType.TARGET;
    return TileType.FLOOR; // '@' and '$' and ' ' become floor
  };

  const handleMove = useCallback((dx: number, dy: number) => {
    if (!gameState || showWinModal) return;

    const { player, boxes } = gameState;
    const newPlayerPos = { x: player.x + dx, y: player.y + dy };
    const targetTile = getStaticTile(newPlayerPos.x, newPlayerPos.y);

    // Wall collision
    if (targetTile === TileType.WALL) return;

    // Box collision
    const boxIndex = boxes.findIndex(b => b.x === newPlayerPos.x && b.y === newPlayerPos.y);
    let newBoxes = [...boxes];

    if (boxIndex !== -1) {
      // Pushing a box
      const box = boxes[boxIndex];
      const newBoxPos = { x: box.x + dx, y: box.y + dy };
      const boxTargetTile = getStaticTile(newBoxPos.x, newBoxPos.y);

      // Box hits wall or another box
      if (boxTargetTile === TileType.WALL || boxes.some(b => b.x === newBoxPos.x && b.y === newBoxPos.y)) {
        return;
      }

      newBoxes[boxIndex] = newBoxPos;
    }

    // Save history
    setHistory(prev => [...prev, gameState]);

    // Update state
    setGameState({
      player: newPlayerPos,
      boxes: newBoxes,
      moveCount: gameState.moveCount + 1
    });

    checkWin(newBoxes);
    setHint(null); // Clear hint on move
  }, [gameState, showWinModal, checkWin, currentLevelIdx]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent scrolling for arrow keys
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
    }

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        handleMove(0, -1);
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        handleMove(0, 1);
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        handleMove(-1, 0);
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        handleMove(1, 0);
        break;
      case 'z':
        if (e.ctrlKey || e.metaKey) {
           if (history.length > 0) {
              setGameState(history[history.length - 1]);
              setHistory(prev => prev.slice(0, -1));
              setHint(null);
           }
        }
        break;
    }
  }, [handleMove, history]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleUndo = () => {
    if (history.length === 0) return;
    setGameState(history[history.length - 1]);
    setHistory(prev => prev.slice(0, -1));
    setHint(null);
  };

  const handleReset = () => {
    loadLevel(currentLevelIdx);
  };

  const handleHint = async () => {
    if (!gameState) return;
    setIsHintLoading(true);
    
    // Construct string map for AI
    const level = LEVELS[currentLevelIdx];
    let mapString = "";
    
    const maxY = level.layout.length;
    let maxX = 0;
    level.layout.forEach(row => maxX = Math.max(maxX, row.length));

    for (let y = 0; y < maxY; y++) {
      let rowStr = "";
      for (let x = 0; x < maxX; x++) {
        const isPlayer = gameState.player.x === x && gameState.player.y === y;
        const isBox = gameState.boxes.some(b => b.x === x && b.y === y);
        const staticChar = getStaticTile(x, y); // Returns WALL or TARGET or FLOOR
        
        // Resolve symbols for AI
        if (isPlayer) {
          rowStr += (staticChar === TileType.TARGET) ? "+" : "@";
        } else if (isBox) {
          rowStr += (staticChar === TileType.TARGET) ? "*" : "$";
        } else {
          rowStr += staticChar;
        }
      }
      mapString += rowStr + "\n";
    }

    const hintText = await getLevelHint(mapString);
    setHint(hintText);
    setIsHintLoading(false);
  };

  const nextLevel = () => {
    if (currentLevelIdx < LEVELS.length - 1) {
      setCurrentLevelIdx(prev => prev + 1);
    }
  };

  const prevLevel = () => {
    if (currentLevelIdx > 0) {
      setCurrentLevelIdx(prev => prev - 1);
    }
  };

  if (!gameState) return null;

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4 font-sans text-stone-800">
      
      <div className="mb-6 text-center space-y-2">
        <h1 className="text-4xl font-black text-stone-800 tracking-tight">GEMINI SOKOBAN</h1>
        <p className="text-stone-500 font-medium">Push the boxes to the targets</p>
      </div>

      <div className="relative bg-stone-300 p-4 rounded-xl shadow-2xl overflow-hidden border-4 border-stone-200">
        <div className="flex flex-col gap-0 shadow-inner bg-stone-800/5 rounded-lg overflow-hidden">
          {LEVELS[currentLevelIdx].layout.map((row, y) => (
            <div key={y} className="flex">
              {row.split('').map((_, x) => {
                const isPlayer = gameState.player.x === x && gameState.player.y === y;
                const isBox = gameState.boxes.some(b => b.x === x && b.y === y);
                const tileType = getStaticTile(x, y);
                const isTarget = tileType === TileType.TARGET;

                if (tileType === TileType.EMPTY && !isPlayer && !isBox) return null;

                return (
                  <Tile
                    key={`${x}-${y}`}
                    type={tileType}
                    isTarget={isTarget}
                    hasPlayer={isPlayer}
                    hasBox={isBox}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="w-full max-w-md mt-6 px-4">
        {hint && (
          <div className="bg-indigo-50 border border-indigo-200 text-indigo-800 p-4 rounded-lg mb-4 flex items-start animate-in fade-in slide-in-from-bottom-2">
             <Info className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0 text-indigo-600" />
             <p className="text-sm leading-relaxed">{hint}</p>
          </div>
        )}
      </div>

      <GameControls 
        onReset={handleReset}
        onUndo={handleUndo}
        canUndo={history.length > 0}
        onHint={handleHint}
        isHintLoading={isHintLoading}
        levelIndex={currentLevelIdx}
        totalLevels={LEVELS.length}
        onNextLevel={nextLevel}
        onPrevLevel={prevLevel}
      />

      <div className="mt-8 text-xs text-stone-400 font-mono">
        Moves: {gameState.moveCount}
      </div>

      {showWinModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center transform transition-all scale-100 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-yellow-600" />
            </div>
            <h2 className="text-2xl font-bold text-stone-900 mb-2">Level Complete!</h2>
            <p className="text-stone-600 mb-6">You solved "{LEVELS[currentLevelIdx].name}" in {gameState.moveCount} moves.</p>
            
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleReset}
                className="px-4 py-2 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 font-medium transition-colors"
              >
                Replay
              </button>
              {currentLevelIdx < LEVELS.length - 1 ? (
                 <button
                 onClick={nextLevel}
                 className="px-6 py-2 rounded-lg bg-stone-900 text-white hover:bg-stone-800 font-medium shadow-lg shadow-stone-900/20 transition-all hover:scale-105"
               >
                 Next Level
               </button>
              ) : (
                <div className="px-6 py-2 rounded-lg bg-green-600 text-white font-medium">
                  All Levels Done!
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;