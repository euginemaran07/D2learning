import { describe, expect, it } from 'vitest';
import {
  ABACUS_ROWS,
  BEADS_PER_ROW,
  computeAbacusValue,
  createInitialAbacusRows,
  decrementAbacus,
  incrementAbacus,
  rowsForValue,
  setAbacusRowCount,
  toggleAbacusBead,
} from '../../src/features/three/abacusMath';
import { buildSolveMoves, generateScrambleMoves } from '../../src/features/three/rubiksLogic';

describe('10x10 rainbow abacus math logic', () => {
  it('initializes 10 empty rows summing to 0', () => {
    const rows = createInitialAbacusRows();
    expect(rows).toHaveLength(ABACUS_ROWS);
    expect(computeAbacusValue(rows)).toBe(0);
  });

  it('toggles beads cleanly on tap and computes accurate total', () => {
    let rows = createInitialAbacusRows();
    // Tap bead index 3 (4th bead) on row 0 -> 4 active beads
    rows = toggleAbacusBead(rows, 0, 3);
    expect(rows[0]).toBe(4);
    expect(computeAbacusValue(rows)).toBe(4);

    // Tap bead index 6 (7th bead) on row 1 -> 7 active beads
    rows = toggleAbacusBead(rows, 1, 6);
    expect(rows[1]).toBe(7);
    expect(computeAbacusValue(rows)).toBe(11);

    // Tap already-active bead index 1 on row 0 -> slides back to 1 active bead
    rows = toggleAbacusBead(rows, 0, 1);
    expect(rows[0]).toBe(1);
    expect(computeAbacusValue(rows)).toBe(8);
  });

  it('increments and decrements sequentially across rows from 0 to 100', () => {
    let rows = createInitialAbacusRows();
    for (let i = 0; i < 15; i++) {
      rows = incrementAbacus(rows);
    }
    expect(rows[0]).toBe(BEADS_PER_ROW);
    expect(rows[1]).toBe(5);
    expect(computeAbacusValue(rows)).toBe(15);

    for (let i = 0; i < 6; i++) {
      rows = decrementAbacus(rows);
    }
    expect(rows[0]).toBe(9);
    expect(rows[1]).toBe(0);
    expect(computeAbacusValue(rows)).toBe(9);
  });

  it('clamps out-of-range counts and maps target values accurately', () => {
    const rows = setAbacusRowCount(createInitialAbacusRows(), 2, 14);
    expect(rows[2]).toBe(10);
    expect(computeAbacusValue(rowsForValue(47))).toBe(47);
    expect(computeAbacusValue(rowsForValue(150))).toBe(100);
    expect(computeAbacusValue(rowsForValue(-5))).toBe(0);
  });
});

describe('Rubik cube scramble and solve queue logic', () => {
  it('generates exact inverse moves for solving', () => {
    const scramble = generateScrambleMoves(6);
    expect(scramble).toHaveLength(6);
    const solve = buildSolveMoves(scramble);
    expect(solve).toHaveLength(6);
    const lastScramble = scramble[5]!;
    expect(solve[0]).toEqual({
      axis: lastScramble.axis,
      layer: lastScramble.layer,
      dir: lastScramble.dir === 1 ? -1 : 1,
    });
  });
});
