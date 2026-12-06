export type CubeAxis = 'x' | 'y' | 'z';
export type CubeLayer = -1 | 0 | 1;
export type CubeDirection = 1 | -1;

export interface CubeMove {
  axis: CubeAxis;
  layer: CubeLayer;
  dir: CubeDirection;
}

const AXES: CubeAxis[] = ['x', 'y', 'z'];
const LAYERS: CubeLayer[] = [-1, 1];
const DIRS: CubeDirection[] = [1, -1];

/**
 * Generate a non-trivial scramble queue that avoids immediately cancelling the prior move.
 */
export function generateScrambleMoves(count = 8): CubeMove[] {
  const moves: CubeMove[] = [];
  for (let i = 0; i < count; i++) {
    let candidate: CubeMove;
    let guard = 0;
    do {
      const axis = AXES[Math.floor(Math.random() * AXES.length)] ?? 'y';
      const layer = LAYERS[Math.floor(Math.random() * LAYERS.length)] ?? 1;
      const dir = DIRS[Math.floor(Math.random() * DIRS.length)] ?? 1;
      candidate = { axis, layer, dir };
      guard++;
      const prev = moves[moves.length - 1];
      if (!prev || prev.axis !== candidate.axis || prev.layer !== candidate.layer) {
        break;
      }
    } while (guard < 10);
    moves.push(candidate);
  }
  return moves;
}

/**
 * Invert a move queue so playing it returns the Rubik's Cube to the solved state.
 */
export function buildSolveMoves(history: CubeMove[]): CubeMove[] {
  return [...history].reverse().map((m) => ({
    axis: m.axis,
    layer: m.layer,
    dir: (m.dir === 1 ? -1 : 1) as CubeDirection,
  }));
}
