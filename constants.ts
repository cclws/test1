import { LevelConfig } from './types';

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "First Steps",
    layout: [
      "  ##### ",
      "###   # ",
      "#.@$  # ",
      "###   # ",
      "  ##### "
    ]
  },
  {
    id: 2,
    name: "Double Trouble",
    layout: [
      "  ##### ",
      "  #   # ",
      "###$  # ",
      "#. @$ # ",
      "###.  # ",
      "  ##### "
    ]
  },
  {
    id: 3,
    name: "The Corner",
    layout: [
      "#######",
      "#     #",
      "# .$. #",
      "#  $  #",
      "#  @  #",
      "#     #",
      "#######"
    ]
  }
];

export const AI_SYSTEM_INSTRUCTION = `
You are an expert Sokoban solver. 
You will be provided with a text representation of a Sokoban level.
Symbols: 
- '@': Player
- '+': Player on Target
- '$': Box
- '*': Box on Target
- '.': Target
- '#': Wall
- ' ': Floor

Your goal is to give a short, specific 1-sentence hint for the very next immediate step or strategy. 
Do not solve the whole puzzle. 
Do not act like a generic assistant, just give the puzzle hint.
`;
