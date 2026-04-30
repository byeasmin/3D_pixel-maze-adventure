import React from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { Sky } from "@react-three/drei";
import { Maze } from "./Maze";
import { Player } from "./Player";
import { Destination } from "./Destination";
import { CameraController } from "./CameraController";
import { useGameStore } from "../store/useGameStore";

export function GameScene() {
  const playCount = useGameStore((state) => state.playCount);

  return (
    <Canvas shadows camera={{ position: [0, 10, 15], fov: 50 }}>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[20, 30, 10]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      {/* Environment */}
      <Sky sunPosition={[100, 20, 100]} turbidity={0.1} rayleigh={0.1} />

      <Physics>
        <Maze />
        <Player key={playCount} />
        <Destination />
      </Physics>

      <CameraController />
    </Canvas>
  );
}
