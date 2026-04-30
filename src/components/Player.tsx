import React, { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import {
  RigidBody,
  RapierRigidBody,
  CapsuleCollider,
  CollisionPayload,
} from "@react-three/rapier";
import {
  useGameStore,
  getGridWorldPos,
  CELL_SIZE,
} from "../store/useGameStore";
import * as THREE from "three";
import { playerPosition } from "./CameraController";
import { playStep, playBump } from "../utils/audioManager";

const SPEED = 10;

export function Player() {
  const bodyRef = useRef<RapierRigidBody>(null);
  const startPos = useGameStore((state) => state.startPos);
  const isComplete = useGameStore((state) => state.isComplete);
  const level = useGameStore((state) => state.level);

  const [keys, setKeys] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "ArrowUp" || e.code === "KeyW")
        setKeys((k) => ({ ...k, forward: true }));
      if (e.code === "ArrowDown" || e.code === "KeyS")
        setKeys((k) => ({ ...k, backward: true }));
      if (e.code === "ArrowLeft" || e.code === "KeyA")
        setKeys((k) => ({ ...k, left: true }));
      if (e.code === "ArrowRight" || e.code === "KeyD")
        setKeys((k) => ({ ...k, right: true }));
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowUp" || e.code === "KeyW")
        setKeys((k) => ({ ...k, forward: false }));
      if (e.code === "ArrowDown" || e.code === "KeyS")
        setKeys((k) => ({ ...k, backward: false }));
      if (e.code === "ArrowLeft" || e.code === "KeyA")
        setKeys((k) => ({ ...k, left: false }));
      if (e.code === "ArrowRight" || e.code === "KeyD")
        setKeys((k) => ({ ...k, right: false }));
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useEffect(() => {
    if (bodyRef.current) {
      const [wx, , wz] = getGridWorldPos(startPos[0], startPos[1]);
      bodyRef.current.setTranslation(
        { x: wx, y: CELL_SIZE * 0.4, z: wz },
        true,
      );
      bodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      bodyRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }
  }, [startPos]);

  useFrame((state, delta) => {
    if (!bodyRef.current) return;

    const pos = bodyRef.current.translation();
    playerPosition.set(pos.x, pos.y, pos.z);

    // Update store for minimap
    useGameStore.getState().setPlayerPos(pos.x, pos.z);

    if (isComplete) return;

    const camera = state.camera;
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(
      camera.quaternion,
    );
    forward.y = 0;
    if (forward.lengthSq() > 0) forward.normalize();

    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    right.y = 0;
    if (right.lengthSq() > 0) right.normalize();

    const moveDir = new THREE.Vector3();
    if (keys.forward) moveDir.add(forward);
    if (keys.backward) moveDir.sub(forward);
    if (keys.left) moveDir.sub(right);
    if (keys.right) moveDir.add(right);

    if (moveDir.lengthSq() > 0) moveDir.normalize();

    const linvel = bodyRef.current.linvel();
    const speed = new THREE.Vector3(linvel.x, 0, linvel.z).length();
    if (speed > 1) {
      playStep();
    }

    const targetVel = moveDir.multiplyScalar(SPEED);

    bodyRef.current.setLinvel(
      {
        x: THREE.MathUtils.lerp(linvel.x, targetVel.x, delta * 10),
        y: linvel.y,
        z: THREE.MathUtils.lerp(linvel.z, targetVel.z, delta * 10),
      },
      true,
    );
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="dynamic"
      lockRotations={true}
      position={(() => {
        const [x, y, z] = getGridWorldPos(startPos[0], startPos[1]);
        return [x, CELL_SIZE * 0.4, z] as [number, number, number];
      })()}
      colliders={false}
      mass={1}
      onCollisionEnter={(e: CollisionPayload) => {
        if (e.rigidBodyObject?.name === "wall") {
          playBump();
        }
      }}
    >
      {/* Box height = CELL_SIZE*0.8 = 1.6. Capsule needs args=[halfHeight, radius] -> [0.4, 0.4] => 1.6 total */}
      <CapsuleCollider args={[0.4, 0.4]} />
      <mesh castShadow receiveShadow>
        <boxGeometry
          args={[CELL_SIZE * 0.6, CELL_SIZE * 0.8, CELL_SIZE * 0.6]}
        />
        <meshStandardMaterial color="#D82800" />
      </mesh>
    </RigidBody>
  );
}
