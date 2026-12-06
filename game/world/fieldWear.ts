// ─────────────────────────────────────────────────────────────────────────────
//  FIELD WEAR ENGINE — sparse 2D grid of grass degradation & mud values.
//  Logic-only. The renderer (GameEngine.ts) walks the grid and tints cells
//  brown/yellow/mud over the field as wear approaches 1.
// ─────────────────────────────────────────────────────────────────────────────

import type { FieldWearGrid, FieldSurface, WeatherCond } from './stadium';

/** Default field grid: 60 cols × 30 rows over the full play field. */
export const WEAR_COLS = 60;
export const WEAR_ROWS = 30;

export function createWearGrid(surface: FieldSurface = 'grass'): FieldWearGrid {
  return {
    cols: WEAR_COLS,
    rows: WEAR_ROWS,
    cells: new Float32Array(WEAR_COLS * WEAR_ROWS),
    surface,
  };
}

/**
 * Register wear at a normalized field position (fx,fy in 0..1).
 * Plays drop different impact patterns:
 *  - run plays carve a wider lateral cleat path
 *  - pass plays concentrate around the pocket and receiver cuts
 *  - sacks & tackles carve heavy multi-player pile wear
 *
 * Weather and field surface types heavily amplify degradation.
 */
export function registerPlayWear(
  grid: FieldWearGrid,
  fx: number, fy: number,
  kind: 'run' | 'pass' | 'kick' | 'sack' | 'tackle',
  weather: WeatherCond = 'Clear',
): void {
  const cx = Math.round(fx * (grid.cols - 1));
  const cy = Math.round(fy * (grid.rows - 1));
  
  // Surface modifier: turf resists wear much better than natural grass
  const surfaceMod = grid.surface === 'turf' ? 0.35 : 1.0; 
  
  // Weather modifier: rain creates mud chunks, snow compacts/freezes wear
  const wxMod =
    weather === 'Rain' ? 1.75 :
    weather === 'Snow' ? 1.40 :
    1.0;

  let radius = 2;
  let amp = 0.05;
  
  switch (kind) {
    case 'run':    radius = 3; amp = 0.085; break;
    case 'pass':   radius = 2; amp = 0.045; break;
    case 'kick':   radius = 1; amp = 0.020; break;
    case 'sack':   radius = 4; amp = 0.120; break; // Heavy pile-up wear
    case 'tackle': radius = 3; amp = 0.070; break;
  }
  
  amp *= surfaceMod * wxMod;
  splatGaussian(grid, cx, cy, radius, amp);
}

/** Add an optimized gaussian "splat" of wear centered at (cx, cy). */
function splatGaussian(grid: FieldWearGrid, cx: number, cy: number, radius: number, amp: number): void {
  const r2 = radius * radius;
  const x0 = Math.max(0, cx - radius);
  const x1 = Math.min(grid.cols - 1, cx + radius);
  const y0 = Math.max(0, cy - radius);
  const y1 = Math.min(grid.rows - 1, cy + radius);

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      
      // Smooth Gaussian falloff curve
      const w = Math.exp(-d2 / (r2 * 0.5));
      const i = y * grid.cols + x;
      grid.cells[i] = Math.min(1.0, (grid.cells[i] ?? 0) + amp * w);
    }
  }
}

/** Pre-bake natural high-traffic zones (hash marks, between-the-tackles, end-zone gates). */
export function applyNaturalWearPattern(grid: FieldWearGrid, intensity = 0.12): void {
  const { cols, rows } = grid;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ny = y / (rows - 1);   // 0..1 top-to-bottom
      const nx = x / (cols - 1);   // 0..1 left-to-right
      
      // Hash marks: two primary wear strips around 0.38 and 0.62
      const hash = Math.exp(-Math.pow((ny - 0.38) / 0.035, 2)) + Math.exp(-Math.pow((ny - 0.62) / 0.035, 2));
      
      // Center-of-field smear (between the tackles)
      const cof = Math.exp(-Math.pow((ny - 0.50) / 0.08, 2));
      
      // Goal-line gate clusters at left/right end zones
      const gz =
        Math.exp(-Math.pow((nx - 0.04) / 0.03, 2)) +
        Math.exp(-Math.pow((nx - 0.96) / 0.03, 2));
        
      const w = (hash * 0.65 + cof * 0.30 + gz * 0.45) * intensity;
      const i = y * cols + x;
      grid.cells[i] = Math.min(1.0, (grid.cells[i] ?? 0) + w);
    }
  }
}

/** Reset all field wear back to pristine condition. */
export function clearWear(grid: FieldWearGrid): void {
  grid.cells.fill(0);
}

/** Sample wear precisely at a normalized (fx, fy) coordinate — caller renders this as turf tint/mud. */
export function getWearAt(grid: FieldWearGrid, fx: number, fy: number): number {
  const x = Math.max(0, Math.min(grid.cols - 1, Math.round(fx * (grid.cols - 1))));
  const y = Math.max(0, Math.min(grid.rows - 1, Math.round(fy * (grid.rows - 1))));
  return grid.cells[y * grid.cols + x] ?? 0;
}