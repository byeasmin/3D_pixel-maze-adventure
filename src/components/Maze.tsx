import React, { useMemo } from "react";
import { RigidBody } from "@react-three/rapier";
import {
  useGameStore,
  CELL_SIZE,
  MAZE_WIDTH,
  MAZE_HEIGHT,
  getGridWorldPos,
} from "../store/useGameStore";
import * as THREE from "three";

export function Maze() {
  const grid = useGameStore((state) => state.grid);

  const walls = useMemo(() => {
    const w: { x: number; y: number; z: number; id: string }[] = [];
    if (!grid.length) return w;
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        if (grid[y][x] === 1) {
          const [wx, , wz] = getGridWorldPos(x, y);
          w.push({ x: wx, y: CELL_SIZE / 2, z: wz, id: `${x}-${y}` });
        }
      }
    }
    return w;
  }, [grid]);

  const wallGeometry = useMemo(
    () => new THREE.BoxGeometry(CELL_SIZE, CELL_SIZE, CELL_SIZE),
    [],
  );
  const wallMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#BCBCBC" }),
    [],
  );

  if (!grid.length) return null;

  return (
    <group>
      {/* Floor */}
      <RigidBody type="fixed">
        <mesh position={[0, -CELL_SIZE / 2, 0]} receiveShadow>
          <boxGeometry
            args={[MAZE_WIDTH * CELL_SIZE, CELL_SIZE, MAZE_HEIGHT * CELL_SIZE]}
          />
          <meshStandardMaterial color="#3C3C3C" />
        </mesh>
      </RigidBody>

      {/* Walls */}
      {walls.map((wall) => (
        <RigidBody key={wall.id} type="fixed" name="wall">
          <mesh
            position={[wall.x, wall.y, wall.z]}
            geometry={wallGeometry}
            material={wallMaterial}
            castShadow
            receiveShadow
          />
        </RigidBody>
      ))}
    </group>
  );
}
