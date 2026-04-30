import { create } from "zustand";
import { generateMaze } from "../utils/mazeGenerator";

export const MAZE_WIDTH = 15;
export const MAZE_HEIGHT = 15;
export const CELL_SIZE = 2;

export function getGridWorldPos(
  x: number,
  y: number,
): [number, number, number] {
  const xPos = x * CELL_SIZE - (MAZE_WIDTH * CELL_SIZE) / 2 + CELL_SIZE / 2;
  const zPos = y * CELL_SIZE - (MAZE_HEIGHT * CELL_SIZE) / 2 + CELL_SIZE / 2;
  return [xPos, 0, zPos];
}

interface GameState {
  isComplete: boolean;
  level: number;
  playCount: number;
  grid: number[][];
  startPos: [number, number];
  endPos: [number, number];
  playerPos: [number, number] | null;

  setPlayerPos: (x: number, z: number) => void;
  completeLevel: () => void;
  playAgain: () => void;
  generateNewLevel: () => void;
}

function createMazeData() {
  const grid = generateMaze(MAZE_WIDTH, MAZE_HEIGHT);
  const startPos: [number, number] = [1, 1];

  let endPos: [number, number] = [MAZE_WIDTH - 2, MAZE_HEIGHT - 2];
  if (grid[endPos[1]][endPos[0]] === 1) {
    // Fallback if corner is a wall
    outer: for (let y = MAZE_HEIGHT - 2; y > 0; y--) {
      for (let x = MAZE_WIDTH - 2; x > 0; x--) {
        if (grid[y][x] === 0 && (x !== 1 || y !== 1)) {
          endPos = [x, y];
          break outer;
        }
      }
    }
  }

  return { grid, startPos, endPos };
}

export const useGameStore = create<GameState>((set) => {
  const initialData = createMazeData();

  return {
    isComplete: false,
    level: 1,
    playCount: 0,
    grid: initialData.grid,
    startPos: initialData.startPos,
    endPos: initialData.endPos,
    playerPos: null,

    setPlayerPos: (x, z) => set({ playerPos: [x, z] }),

    completeLevel: () =>
      set((state) => {
        return { isComplete: true };
      }),

    playAgain: () =>
      set((state) => {
        const data = createMazeData();
        return {
          ...data,
          isComplete: false,
          playCount: state.playCount + 1,
        };
      }),

    generateNewLevel: () =>
      set((state) => {
        const data = createMazeData();
        return { ...data, isComplete: false, playCount: state.playCount + 1 };
      }),
  };
});
