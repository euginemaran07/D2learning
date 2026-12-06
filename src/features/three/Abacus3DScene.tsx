import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ABACUS_ROWS,
  BEADS_PER_ROW,
  RAINBOW_ROW_COLORS,
  setAbacusRowCount,
  toggleAbacusBead,
  type AbacusRowsState,
} from './abacusMath';
import { FloatingMathField } from './FloatingMathField';

interface Abacus3DSceneProps {
  rows: AbacusRowsState;
  onChangeRows: (next: AbacusRowsState) => void;
  onInteract: () => void;
  lowPower: boolean;
  dpr: number;
  isActive: boolean;
}

const FRAME_W = 5.6;
const FRAME_H = 4.2;
const ROD_SPAN = 4.9;
const BEAD_SPACING = 0.29;
const ROW_SPACING = 0.36;

interface DragInfo {
  rowIndex: number;
  startX: number;
  startCount: number;
  moved: boolean;
}

const AbacusModel: React.FC<{
  rows: AbacusRowsState;
  onChangeRows: (next: AbacusRowsState) => void;
  onInteract: () => void;
  lowPower: boolean;
  isActive: boolean;
}> = ({ rows, onChangeRows, onInteract, lowPower, isActive }) => {
  const frameRef = useRef<THREE.Group | null>(null);
  const beadRefs = useRef<(THREE.Mesh | null)[][]>(
    Array.from({ length: ABACUS_ROWS }, () => Array(BEADS_PER_ROW).fill(null))
  );
  const dragRef = useRef<DragInfo | null>(null);

  const beadGeom = useMemo(() => {
    const segs = lowPower ? 12 : 20;
    const g = new THREE.SphereGeometry(0.135, segs, segs);
    g.scale(0.9, 1.05, 0.9);
    return g;
  }, [lowPower]);

  const rodGeom = useMemo(
    () => new THREE.CylinderGeometry(0.022, 0.022, ROD_SPAN, lowPower ? 6 : 10),
    [lowPower]
  );

  const beadMaterials = useMemo(
    () =>
      RAINBOW_ROW_COLORS.map(
        (hex) =>
          new THREE.MeshStandardMaterial({
            color: hex,
            roughness: 0.28,
            metalness: 0.06,
          })
      ),
    []
  );

  useEffect(() => {
    return () => {
      beadGeom.dispose();
      rodGeom.dispose();
      beadMaterials.forEach((m) => m.dispose());
    };
  }, [beadGeom, rodGeom, beadMaterials]);

  useEffect(() => {
    const onWindowPointerUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointerup', onWindowPointerUp);
    return () => window.removeEventListener('pointerup', onWindowPointerUp);
  }, []);

  useFrame((state, delta) => {
    if (!isActive) return;
    if (frameRef.current) {
      const targetRotY = state.pointer.x * 0.14;
      const targetRotX = 0.08 - state.pointer.y * 0.08;
      frameRef.current.rotation.y = THREE.MathUtils.lerp(
        frameRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 4)
      );
      frameRef.current.rotation.x = THREE.MathUtils.lerp(
        frameRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 4)
      );
    }

    const lerpStep = Math.min(1, delta * 12);
    for (let r = 0; r < ABACUS_ROWS; r++) {
      const activeCount = rows[r] ?? 0;
      for (let b = 0; b < BEADS_PER_ROW; b++) {
        const mesh = beadRefs.current[r]?.[b];
        if (!mesh) continue;
        const isActiveBead = b < activeCount;
        const targetX = isActiveBead
          ? -ROD_SPAN / 2 + 0.25 + b * BEAD_SPACING
          : ROD_SPAN / 2 - 0.25 - (BEADS_PER_ROW - 1 - b) * BEAD_SPACING;
        mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetX, lerpStep);
      }
    }
  });

  const handleBeadPointerDown = (e: ThreeEvent<PointerEvent>, rowIdx: number) => {
    e.stopPropagation();
    onInteract();
    dragRef.current = {
      rowIndex: rowIdx,
      startX: e.clientX,
      startCount: rows[rowIdx] ?? 0,
      moved: false,
    };
  };

  const handleFramePointerMove = (e: ThreeEvent<PointerEvent>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 6) {
      drag.moved = true;
      const deltaBeads = Math.round(-dx / 22);
      onChangeRows(setAbacusRowCount(rows, drag.rowIndex, drag.startCount + deltaBeads));
    }
  };

  const handleBeadClick = (e: ThreeEvent<MouseEvent>, rowIdx: number, beadIdx: number) => {
    e.stopPropagation();
    if (dragRef.current?.moved) return;
    onInteract();
    onChangeRows(toggleAbacusBead(rows, rowIdx, beadIdx));
  };

  return (
    <group ref={frameRef} onPointerMove={handleFramePointerMove}>
      {/* Wooden Frame */}
      <mesh position={[0, FRAME_H / 2 - 0.14, 0]}>
        <boxGeometry args={[FRAME_W, 0.28, 0.42]} />
        <meshStandardMaterial color="#7A4924" roughness={0.65} />
      </mesh>
      <mesh position={[0, -FRAME_H / 2 + 0.14, 0]}>
        <boxGeometry args={[FRAME_W, 0.28, 0.42]} />
        <meshStandardMaterial color="#693C1C" roughness={0.65} />
      </mesh>
      <mesh position={[-FRAME_W / 2 + 0.15, 0, 0]}>
        <boxGeometry args={[0.3, FRAME_H, 0.42]} />
        <meshStandardMaterial color="#7A4924" roughness={0.65} />
      </mesh>
      <mesh position={[FRAME_W / 2 - 0.15, 0, 0]}>
        <boxGeometry args={[0.3, FRAME_H, 0.42]} />
        <meshStandardMaterial color="#7A4924" roughness={0.65} />
      </mesh>

      {/* 10 horizontal rods and 10x10 rainbow beads */}
      {Array.from({ length: ABACUS_ROWS }, (_, r) => {
        const y = ((ABACUS_ROWS - 1) / 2 - r) * ROW_SPACING;
        return (
          <group key={`abacus-3d-row-${r}`} position={[0, y, 0]}>
            <mesh geometry={rodGeom} rotation={[0, 0, Math.PI / 2]}>
              <meshStandardMaterial color="#D1D5DB" metalness={0.55} roughness={0.35} />
            </mesh>
            {Array.from({ length: BEADS_PER_ROW }, (__, b) => {
              const initX =
                b < (rows[r] ?? 0)
                  ? -ROD_SPAN / 2 + 0.25 + b * BEAD_SPACING
                  : ROD_SPAN / 2 - 0.25 - (BEADS_PER_ROW - 1 - b) * BEAD_SPACING;
              return (
                <mesh
                  key={`bead-${r}-${b}`}
                  ref={(el) => {
                    if (!beadRefs.current[r]) beadRefs.current[r] = [];
                    beadRefs.current[r][b] = el;
                  }}
                  geometry={beadGeom}
                  material={beadMaterials[r]}
                  position={[initX, 0, 0]}
                  onPointerDown={(e) => handleBeadPointerDown(e, r)}
                  onClick={(e) => handleBeadClick(e, r, b)}
                />
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

export const Abacus3DScene: React.FC<Abacus3DSceneProps> = ({
  rows,
  onChangeRows,
  onInteract,
  lowPower,
  dpr,
  isActive,
}) => {
  return (
    <Canvas
      dpr={dpr}
      frameloop={isActive ? 'always' : 'demand'}
      camera={{ position: [0, 0.15, 6.2], fov: 44 }}
      gl={{ antialias: !lowPower, powerPreference: 'low-power', alpha: true }}
      style={{ touchAction: 'pan-y' }}
    >
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 6, 6]} intensity={1.15} />
      <directionalLight position={[-4, -3, 4]} intensity={0.45} />
      <FloatingMathField paused={!isActive} />
      <AbacusModel
        rows={rows}
        onChangeRows={onChangeRows}
        onInteract={onInteract}
        lowPower={lowPower}
        isActive={isActive}
      />
    </Canvas>
  );
};
