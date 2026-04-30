import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

export const playerPosition = new THREE.Vector3();

export function CameraController() {
  const controlsRef = useRef<any>(null);

  useFrame((state, delta) => {
    if (controlsRef.current) {
      controlsRef.current.target.lerp(playerPosition, delta * 10);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      minDistance={5}
      maxDistance={30}
      maxPolarAngle={Math.PI / 2 - 0.1}
    />
  );
}
