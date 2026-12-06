import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { CubeMove } from './rubiksLogic';

interface RubiksCube3DSceneProps {
  moveQueue: CubeMove[];
  onQueueStepDone: () => void;
  lowPower: boolean;
  dpr: number;
  isActive: boolean;
}

interface CubieData {
  id: string;
  initPos: [number, number, number];
}

const CUBIES: CubieData[] = [];
for (let x = -1; x <= 1; x++) {
  for (let y = -1; y <= 1; y++) {
    for (let z = -1; z <= 1; z++) {
      CUBIES.push({ id: `${x},${y},${z}`, initPos: [x, y, z] });
    }
  }
}

const FACE_COLORS = {
  right: '#F26A21', // +X Coral
  left: '#6B33D6', // -X Purple
  top: '#FFFFFF', // +Y White
  bottom: '#F8B91E', // -Y Amber
  front: '#5A9E3B', // +Z Leaf Green
  back: '#3AA6F0', // -Z Sky Blue
};

const CubeModel: React.FC<{
  moveQueue: CubeMove[];
  onQueueStepDone: () => void;
  isActive: boolean;
}> = ({ moveQueue, onQueueStepDone, isActive }) => {
  const rootRef = useRef<THREE.Group | null>(null);
  const pivotRef = useRef<THREE.Group | null>(null);
  const cubieRefs = useRef<(THREE.Group | null)[]>([]);
  const activeMoveRef = useRef<{
    move: CubeMove;
    progress: number;
    members: THREE.Group[];
  } | null>(null);

  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const bodyGeom = useMemo(() => new THREE.BoxGeometry(0.92, 0.92, 0.92), []);
  const stickerGeom = useMemo(() => new THREE.PlaneGeometry(0.76, 0.76), []);
  const bodyMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#172347', roughness: 0.45 }),
    []
  );
  const stickerMats = useMemo(
    () => ({
      right: new THREE.MeshStandardMaterial({ color: FACE_COLORS.right, roughness: 0.3 }),
      left: new THREE.MeshStandardMaterial({ color: FACE_COLORS.left, roughness: 0.3 }),
      top: new THREE.MeshStandardMaterial({ color: FACE_COLORS.top, roughness: 0.3 }),
      bottom: new THREE.MeshStandardMaterial({ color: FACE_COLORS.bottom, roughness: 0.3 }),
      front: new THREE.MeshStandardMaterial({ color: FACE_COLORS.front, roughness: 0.3 }),
      back: new THREE.MeshStandardMaterial({ color: FACE_COLORS.back, roughness: 0.3 }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      bodyGeom.dispose();
      stickerGeom.dispose();
      bodyMat.dispose();
      Object.values(stickerMats).forEach((m) => m.dispose());
    };
  }, [bodyGeom, stickerGeom, bodyMat, stickerMats]);

  useEffect(() => {
    const stopDrag = () => {
      dragRef.current.active = false;
    };
    window.addEventListener('pointerup', stopDrag);
    return () => window.removeEventListener('pointerup', stopDrag);
  }, []);

  useFrame((_, delta) => {
    if (!isActive || !rootRef.current || !pivotRef.current) return;

    // Gentle idle spin when not dragging or turning
    if (!dragRef.current.active && !activeMoveRef.current && moveQueue.length === 0) {
      rootRef.current.rotation.y += delta * 0.25;
    }

    // Start next queued layer turn
    const nextMove = moveQueue[0];
    if (!activeMoveRef.current && nextMove) {
      const axisIndex = nextMove.axis === 'x' ? 0 : nextMove.axis === 'y' ? 1 : 2;
      const members: THREE.Group[] = [];
      pivotRef.current.rotation.set(0, 0, 0);
      pivotRef.current.updateMatrixWorld();

      cubieRefs.current.forEach((cubie) => {
        if (!cubie) return;
        const coord = Math.round(cubie.position.getComponent(axisIndex));
        if (coord === nextMove.layer) {
          members.push(cubie);
          pivotRef.current!.attach(cubie);
        }
      });

      activeMoveRef.current = {
        move: nextMove,
        progress: 0,
        members,
      };
    }

    // Animate current 90-degree layer turn
    const active = activeMoveRef.current;
    if (active) {
      active.progress = Math.min(1, active.progress + delta * 4.5);
      const angle = active.progress * (Math.PI / 2) * active.move.dir;
      pivotRef.current.rotation.set(
        active.move.axis === 'x' ? angle : 0,
        active.move.axis === 'y' ? angle : 0,
        active.move.axis === 'z' ? angle : 0
      );

      if (active.progress >= 1) {
        pivotRef.current.updateMatrixWorld();
        active.members.forEach((cubie) => {
          rootRef.current!.attach(cubie);
          cubie.position.set(
            Math.round(cubie.position.x),
            Math.round(cubie.position.y),
            Math.round(cubie.position.z)
          );
        });
        pivotRef.current.rotation.set(0, 0, 0);
        activeMoveRef.current = null;
        onQueueStepDone();
      }
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragRef.current.active || !rootRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    rootRef.current.rotation.y += dx * 0.012;
    rootRef.current.rotation.x = THREE.MathUtils.clamp(
      rootRef.current.rotation.x + dy * 0.012,
      -1.2,
      1.2
    );
  };

  return (
    <group
      ref={rootRef}
      rotation={[0.45, -0.6, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      <group ref={pivotRef} />
      {CUBIES.map((c, idx) => {
        const [x, y, z] = c.initPos;
        return (
          <group
            key={c.id}
            ref={(el) => {
              cubieRefs.current[idx] = el;
            }}
            position={[x, y, z]}
          >
            <mesh geometry={bodyGeom} material={bodyMat} />
            {x === 1 && (
              <mesh
                geometry={stickerGeom}
                material={stickerMats.right}
                position={[0.47, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
              />
            )}
            {x === -1 && (
              <mesh
                geometry={stickerGeom}
                material={stickerMats.left}
                position={[-0.47, 0, 0]}
                rotation={[0, -Math.PI / 2, 0]}
              />
            )}
            {y === 1 && (
              <mesh
                geometry={stickerGeom}
                material={stickerMats.top}
                position={[0, 0.47, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              />
            )}
            {y === -1 && (
              <mesh
                geometry={stickerGeom}
                material={stickerMats.bottom}
                position={[0, -0.47, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              />
            )}
            {z === 1 && (
              <mesh
                geometry={stickerGeom}
                material={stickerMats.front}
                position={[0, 0, 0.47]}
              />
            )}
            {z === -1 && (
              <mesh
                geometry={stickerGeom}
                material={stickerMats.back}
                position={[0, 0, -0.47]}
                rotation={[0, Math.PI, 0]}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};

export const RubiksCube3DScene: React.FC<RubiksCube3DSceneProps> = ({
  moveQueue,
  onQueueStepDone,
  lowPower,
  dpr,
  isActive,
}) => {
  return (
    <Canvas
      dpr={dpr}
      frameloop={isActive ? 'always' : 'demand'}
      camera={{ position: [0, 0.2, 5.4], fov: 42 }}
      gl={{ antialias: !lowPower, powerPreference: 'low-power', alpha: true }}
      style={{ touchAction: 'pan-y' }}
    >
      <ambientLight intensity={1.0} />
      <directionalLight position={[5, 6, 6]} intensity={1.1} />
      <directionalLight position={[-4, -4, 3]} intensity={0.45} />
      <CubeModel moveQueue={moveQueue} onQueueStepDone={onQueueStepDone} isActive={isActive} />
    </Canvas>
  );
};
