import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import {
  useGameStore,
  getGridWorldPos,
  CELL_SIZE,
} from "../store/useGameStore";
import * as THREE from "three";
import { playWin } from "../utils/audioManager";

export function Destination() {
  const meshRef = useRef<THREE.Mesh>(null);
  const endPos = useGameStore((state) => state.endPos);
  const completeLevel = useGameStore((state) => state.completeLevel);
  const isComplete = useGameStore((state) => state.isComplete);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta;
      const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.1;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={(() => {
        const [x, y, z] = getGridWorldPos(endPos[0], endPos[1]);
        return [x, CELL_SIZE / 2, z] as [number, number, number];
      })()}
    >
      <CuboidCollider
        args={[CELL_SIZE * 0.25, CELL_SIZE * 0.25, CELL_SIZE * 0.25]}
        sensor
        onIntersectionEnter={(e) => {
          if (!isComplete) {
            playWin();
            completeLevel();
          }
        }}
      />
      <mesh ref={meshRef} castShadow receiveShadow>
        <boxGeometry
          args={[CELL_SIZE * 0.5, CELL_SIZE * 0.5, CELL_SIZE * 0.5]}
        />
        <meshStandardMaterial
          color="#FCE83A"
          emissive="#FCE83A"
          emissiveIntensity={0.5}
        />
      </mesh>
    </RigidBody>
  );
}
