import React, { useEffect, useRef } from "react";
import {
  useGameStore,
  MAZE_WIDTH,
  MAZE_HEIGHT,
  CELL_SIZE,
} from "../store/useGameStore";

export function Minimap() {
  const grid = useGameStore((state) => state.grid);
  const endPos = useGameStore((state) => state.endPos);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Transient update for player position to avoid React re-renders
    const unsubscribe = useGameStore.subscribe((state) => {
      const pos = state.playerPos;
      if (dotRef.current && pos) {
        // World coordinates back to grid coordinates (with fractions)
        // formula: xPos = x * CELL_SIZE - (MAZE_WIDTH * CELL_SIZE) / 2
        // => x = (xPos + (MAZE_WIDTH * CELL_SIZE) / 2) / CELL_SIZE
        const gridX = (pos[0] + (MAZE_WIDTH * CELL_SIZE) / 2) / CELL_SIZE;
        const gridY = (pos[1] + (MAZE_HEIGHT * CELL_SIZE) / 2) / CELL_SIZE;

        // Convert to percentages
        const pctX = (gridX / MAZE_WIDTH) * 100;
        const pctY = (gridY / MAZE_HEIGHT) * 100;

        dotRef.current.style.left = `${Math.max(0, Math.min(100, pctX))}%`;
        dotRef.current.style.top = `${Math.max(0, Math.min(100, pctY))}%`;
      }
    });

    return () => unsubscribe();
  }, []);

  if (!grid || grid.length === 0) return null;

  return (
    <div className="absolute top-6 left-6 w-32 h-32 md:w-48 md:h-48 bg-black/60 border-4 border-white/50 p-2 backdrop-blur-sm z-10 pointer-events-none shadow-[0_0_20px_rgba(0,0,0,0.8)]">
      <div className="relative w-full h-full bg-[#1A1A1A]">
        {/* Draw Maze Walls */}
        {grid.map((row, y) =>
          row.map((cell, x) => {
            if (cell === 1) {
              return (
                <div
                  key={`${x}-${y}`}
                  className="absolute bg-[#BCBCBC]"
                  style={{
                    left: `${(x / MAZE_WIDTH) * 100}%`,
                    top: `${(y / MAZE_HEIGHT) * 100}%`,
                    width: `${(1 / MAZE_WIDTH) * 100}%`,
                    height: `${(1 / MAZE_HEIGHT) * 100}%`,
                  }}
                />
              );
            }
            return null;
          }),
        )}

        {/* Draw Destination Point */}
        <div
          className="absolute bg-[#FCE83A] animate-pulse"
          style={{
            left: `${(endPos[0] / MAZE_WIDTH) * 100}%`,
            top: `${(endPos[1] / MAZE_HEIGHT) * 100}%`,
            width: `${(1 / MAZE_WIDTH) * 100}%`,
            height: `${(1 / MAZE_HEIGHT) * 100}%`,
            boxShadow: "0 0 10px rgba(252,232,58,0.8)",
          }}
        />

        {/* Draw Player Dot */}
        <div
          ref={dotRef}
          className="absolute bg-[#D82800] rounded-full transform -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-75"
          style={{
            width: `${(1 / MAZE_WIDTH) * 100}%`,
            height: `${(1 / MAZE_HEIGHT) * 100}%`,
            boxShadow: "0 0 5px rgba(216,40,0,0.8)",
          }}
        />
      </div>
    </div>
  );
}
