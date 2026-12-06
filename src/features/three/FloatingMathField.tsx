import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SymbolDef {
  char: string;
  color: string;
  pos: [number, number, number];
  speed: number;
  phase: number;
}

const SYMBOLS: SymbolDef[] = [
  { char: '+', color: '#F26A21', pos: [-3.4, 1.8, -1.6], speed: 0.65, phase: 0.2 },
  { char: '−', color: '#3AA6F0', pos: [3.5, 1.6, -1.8], speed: 0.55, phase: 1.4 },
  { char: '×', color: '#F8B91E', pos: [-3.6, -1.5, -1.4], speed: 0.72, phase: 2.3 },
  { char: '÷', color: '#5A9E3B', pos: [3.4, -1.7, -1.5], speed: 0.58, phase: 3.1 },
  { char: 'π', color: '#6B33D6', pos: [-2.7, 2.3, -2.2], speed: 0.5, phase: 4.0 },
  { char: '√', color: '#0D9488', pos: [2.8, 2.2, -2.1], speed: 0.62, phase: 5.1 },
  { char: '=', color: '#F26A21', pos: [0.0, 2.5, -2.5], speed: 0.48, phase: 2.8 },
];

function createSymbolTexture(char: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.globalAlpha = 0.14;
    ctx.fill();
    ctx.globalAlpha = 0.92;
    ctx.font = 'bold 68px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(char, 64, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const FloatingMathField: React.FC<{ paused?: boolean }> = ({ paused = false }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const itemRefs = useRef<(THREE.Sprite | null)[]>([]);

  const textures = useMemo(() => SYMBOLS.map((s) => createSymbolTexture(s.char, s.color)), []);

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
    };
  }, [textures]);

  useFrame((state) => {
    if (paused) return;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        state.pointer.x * 0.35,
        0.05
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        state.pointer.y * 0.25,
        0.05
      );
    }
    itemRefs.current.forEach((sprite, idx) => {
      const def = SYMBOLS[idx];
      if (!sprite || !def) return;
      sprite.position.y = def.pos[1] + Math.sin(t * def.speed + def.phase) * 0.18;
    });
  });

  return (
    <group ref={groupRef}>
      {SYMBOLS.map((s, i) => (
        <sprite
          key={s.char + i}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          position={s.pos}
          scale={[0.85, 0.85, 1]}
        >
          <spriteMaterial map={textures[i]} transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
};
