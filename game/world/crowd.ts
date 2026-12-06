// ─────────────────────────────────────────────────────────────────────────────
//  CROWD ATTENDANCE + RENDERING — attendance computation + speckle-band render.
//  Renderer draws onto whatever ctx the caller passes (no internal canvas).
// ─────────────────────────────────────────────────────────────────────────────

import type { Stadium, WeatherCond, AtmosphereProfile, RoofState } from './stadium';

/** Compute attendance fraction (0..1) from contextual factors. */
export function computeAttendance(opts: {
  stadium: Stadium,
  homeWinRate01?: number,    // 0..1 home team's win pct
  rivalry?: number,          // 0..1
  weather?: WeatherCond,
  bigGame?: boolean,
  popularity01?: number,     // franchise marketing/popularity (0..1)
  primetime?: boolean,
}): number {
  let a = 0.55;                                       // baseline 55% of capacity
  a += (opts.homeWinRate01 ?? 0.5) * 0.30;            // up to +30% if winning
  a += (opts.rivalry ?? 0) * 0.15;                    // rivalry pop
  a += opts.bigGame ? 0.08 : 0;
  a += (opts.popularity01 ?? 0.5) * 0.10;             // popularity boost
  a += opts.primetime ? 0.04 : 0;
  // Weather penalty for OPEN-roof stadiums
  if (opts.stadium.roofType !== 'closed') {
    if (opts.weather === 'Rain') a -= 0.10;
    if (opts.weather === 'Snow') a -= 0.18;
    if (opts.weather === 'Thin Air') a -= 0.05;
  }
  // Closed/dome venues hold attendance better in bad weather
  if (opts.stadium.roofType === 'closed' && (opts.weather === 'Rain' || opts.weather === 'Snow')) {
    a += 0.03;
  }
  return Math.max(0.10, Math.min(1.0, a));
}

/**
 * Render an upgraded procedural crowd band at the top + bottom of the screen.
 * Features stadium bowl tier shading, dynamic wave motion tied to crowd noise,
 * and clean 2D pixel-art spectator blocks.
 */
export function renderCrowdBands(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number, y: number, w: number, h: number },
  attendance01: number,
  atmo: AtmosphereProfile,
  homeColor: string,
  awayColor: string,
  roof: RoofState,
  t: number,
  seed: number,
): void {
  const { x, y, w, h } = bounds;

  // Band heights (proportional to canvas size)
  const bandH = Math.max(16, Math.floor(h * 0.065));

  // Stadium bowl seat back-fill gradient for depth
  const bowlColor = roof === 'closed' ? '#14141a' : '#1c1e26';
  ctx.fillStyle = bowlColor;
  ctx.fillRect(x, y, w, bandH);
  ctx.fillRect(x, y + h - bandH, w, bandH);

  // Dome/closed roof shadow tint
  if (roof === 'closed') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(x, y, w, bandH);
    ctx.fillRect(x, y + h - bandH, w, bandH);
  }

  // Spectator grid cell configuration
  const cellSize = 4; // 4x4 pixel blocks for crisp retro look
  const cols = Math.floor(w / cellSize);
  const rowsBand = Math.floor(bandH / cellSize);
  
  // Wave amplitude scales with crowd noise & excitement intensity
  const noiseFactor = Math.max(0.2, (atmo.noiseLevel ?? 50) / 100);
  const waveAmp = (1.2 + (atmo.intensity / 40)) * noiseFactor;

  for (let band = 0; band < 2; band++) {
    const by = band === 0 ? y : y + h - bandH;
    
    for (let r = 0; r < rowsBand; r++) {
      // Deeper rows are slightly shaded for 3D stadium bowl perspective
      const rowDepthShading = r === 0 ? 'rgba(0,0,0,0.3)' : null;

      for (let c = 0; c < cols; c++) {
        // Deterministic seat occupancy check based on attendance percentage
        const seatHash = hash3(c * 73856093 ^ r * 19349663 ^ seed * 83492791);
        if (seatHash > attendance01) continue;

        // Fan color mix: 68% Home team, 24% Away team, 8% Neutral/Stadium gear
        const colorHash = hash3(c * 0x9e3779b1 ^ r * 0x7f4a7c15 ^ seed);
        let fanColor = homeColor;
        if (colorHash >= 0.68 && colorHash < 0.92) {
          fanColor = awayColor;
        } else if (colorHash >= 0.92) {
          // Neutral fans or stadium seat accents
          fanColor = '#e2e8f0';
        }

        // Sectional stadium wave motion calculation
        const wave = Math.sin((c * 0.15) + (t * 1.8) + (band * 1.2)) * waveAmp;
        const px = x + c * cellSize;
        const py = by + r * cellSize + (band === 1 ? -wave : wave);

        // Render spectator pixel block
        ctx.fillStyle = fanColor;
        ctx.fillRect(px, py, cellSize - 1, cellSize - 1);

        // Apply subtle back-row shadow overlay for depth
        if (rowDepthShading && r === 0) {
          ctx.fillStyle = rowDepthShading;
          ctx.fillRect(px, py, cellSize - 1, cellSize - 1);
        }
      }
    }
  }
}

/** Cheap deterministic hash → 0..1 */
function hash3(n: number): number {
  n = (n ^ 61) ^ (n >>> 16);
  n = (n + (n << 3)) | 0;
  n = n ^ (n >>> 4);
  n = Math.imul(n, 0x27d4eb2d);
  n = n ^ (n >>> 15);
  return ((n >>> 0) % 100000) / 100000;
}