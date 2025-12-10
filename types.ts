export interface Position {
  x: number;
  y: number;
}

export enum TileType {
  FLOOR = ' ',
  WALL = '#',
  TARGET = '.',
  EMPTY = '-', // Outside the map
}

export interface GameState {
  player: Position;
  boxes: Position[];
  moveCount: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  layout: string[]; // Array of strings representing rows
}
