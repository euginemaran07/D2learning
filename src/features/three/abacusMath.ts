export const ABACUS_ROWS = 10;
export const BEADS_PER_ROW = 10;
export const MAX_ABACUS_VALUE = ABACUS_ROWS * BEADS_PER_ROW;

export const RAINBOW_ROW_COLORS = [
  '#F26A21', // Coral
  '#F8B91E', // Amber
  '#5A9E3B', // Leaf Green
  '#3AA6F0', // Sky Blue
  '#6B33D6', // Purple
  '#E11D48', // Berry Red
  '#0D9488', // Teal
  '#F59E0B', // Gold
  '#2563EB', // Cobalt
  '#16A34A', // Emerald
] as const;

export type AbacusRowsState = number[];

export function createInitialAbacusRows(initialCounts?: number[]): AbacusRowsState {
  if (initialCounts && initialCounts.length === ABACUS_ROWS) {
    return initialCounts.map((c) => Math.max(0, Math.min(BEADS_PER_ROW, Math.floor(c))));
  }
  return Array.from({ length: ABACUS_ROWS }, () => 0);
}

/**
 * Total counting value across all 10 rows (0 to 100).
 * Each active bead slid to the left counts as 1.
 */
export function computeAbacusValue(rows: AbacusRowsState): number {
  return rows.reduce(
    (sum, count) => sum + Math.max(0, Math.min(BEADS_PER_ROW, Math.floor(count))),
    0
  );
}

/**
 * Tapping bead `beadIndex` (0..9) on `rowIndex` (0..9):
 * - If bead is inactive (`beadIndex >= currentCount`), slide beads `0..beadIndex` active (`beadIndex + 1`).
 * - If bead is active (`beadIndex < currentCount`), slide beads from `beadIndex` onward back (`beadIndex`).
 */
export function toggleAbacusBead(
  rows: AbacusRowsState,
  rowIndex: number,
  beadIndex: number
): AbacusRowsState {
  if (rowIndex < 0 || rowIndex >= rows.length) return rows;
  const clampedBead = Math.max(0, Math.min(BEADS_PER_ROW - 1, beadIndex));
  return rows.map((count, idx) => {
    if (idx !== rowIndex) return count;
    return clampedBead < count ? clampedBead : clampedBead + 1;
  });
}

/**
 * Directly set a row's active bead count (0..10), used during pointer dragging.
 */
export function setAbacusRowCount(
  rows: AbacusRowsState,
  rowIndex: number,
  activeCount: number
): AbacusRowsState {
  if (rowIndex < 0 || rowIndex >= rows.length) return rows;
  const clamped = Math.max(0, Math.min(BEADS_PER_ROW, Math.round(activeCount)));
  return rows.map((count, idx) => (idx === rowIndex ? clamped : count));
}

/**
 * Increment total abacus value by 1 (left-to-right, top-to-bottom).
 */
export function incrementAbacus(rows: AbacusRowsState): AbacusRowsState {
  const firstOpenRow = rows.findIndex((count) => count < BEADS_PER_ROW);
  if (firstOpenRow === -1) return rows;
  return rows.map((count, idx) => (idx === firstOpenRow ? count + 1 : count));
}

/**
 * Decrement total abacus value by 1 (bottom-to-top, right-to-left).
 */
export function decrementAbacus(rows: AbacusRowsState): AbacusRowsState {
  let lastFilledRow = -1;
  for (let i = rows.length - 1; i >= 0; i--) {
    if ((rows[i] ?? 0) > 0) {
      lastFilledRow = i;
      break;
    }
  }
  if (lastFilledRow === -1) return rows;
  return rows.map((count, idx) => (idx === lastFilledRow ? count - 1 : count));
}

/**
 * Build a playful counting sequence for idle animation (0 -> 3 -> 7 -> 10 -> 15 -> 24 -> 0).
 */
export function rowsForValue(targetValue: number): AbacusRowsState {
  const clamped = Math.max(0, Math.min(MAX_ABACUS_VALUE, Math.floor(targetValue)));
  let remaining = clamped;
  return Array.from({ length: ABACUS_ROWS }, () => {
    const take = Math.min(BEADS_PER_ROW, remaining);
    remaining -= take;
    return take;
  });
}
