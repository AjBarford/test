// ─────────────────────────────────────────────────────────────────────────────
//  ATMOSPHERE / GAME-DAY ENERGY ENGINE — Playoff & Stadium Atmosphere System.
//  Identifies the *feel* of a venue, resolves situational game-day energy, and 
//  drives authentic playoff intensity, crowd roar, HFA, screen shake, and audio triggers.
// ─────────────────────────────────────────────────────────────────────────────

import type { AtmosphereProfile, AtmosphereSignature, WeatherCond, Stadium } from './stadium';

export type PlayoffRound = 'wildcard' | 'divisional' | 'conference' | 'superbowl' | 'none';

export interface GameAtmosphereOptions {
  base: AtmosphereProfile;
  rivalry?: number;          // 0..1 — divisional or classic rivalry intensity
  playoffRound?: PlayoffRound; // Elimination stakes modifier
  weather?: WeatherCond;
  homeRecord01?: number;     // 0..1 — home team's regular season win rate
  primetime?: boolean;       // Night kickoff / National TV broadcast
  eliminationGame?: boolean; // Win-or-go-home scenario
}

/**
 * Resolve a per-GAME atmosphere from the home stadium's baseline + deep situational
 * modifiers (playoffs, rivalry intensity, weather extremes, primetime, and elimination stakes).
 */
export function resolveGameDayAtmosphere(opts: GameAtmosphereOptions): AtmosphereProfile {
  const b = opts.base;
  let noise     = b.noiseLevel;
  let intensity = b.intensity;
  let boost     = b.homeBoost;

  // Rivalry boost
  if (opts.rivalry && opts.rivalry > 0) { 
    noise += 14 * opts.rivalry; 
    intensity += 16 * opts.rivalry; 
    boost += 0.05 * opts.rivalry; 
  }

  // Playoff & Elimination Stakes Scaling
  if (opts.playoffRound && opts.playoffRound !== 'none') {
    switch (opts.playoffRound) {
      case 'wildcard':   noise += 12; intensity += 15; boost += 0.04; break;
      case 'divisional': noise += 16; intensity += 20; boost += 0.06; break;
      case 'conference': noise += 20; intensity += 25; boost += 0.08; break;
      case 'superbowl':  noise += 25; intensity += 30; boost += 0.10; break;
    }
  }

  if (opts.eliminationGame) {
    noise += 8;
    intensity += 12;
  }

  if (opts.primetime) { 
    noise += 8;  
    intensity += 10;  
    boost += 0.03; 
  }

  if (opts.homeRecord01 !== undefined) { 
    const k = opts.homeRecord01 - 0.5; 
    noise += 16 * k; 
    intensity += 12 * k; 
    boost += 0.05 * k; 
  }

  // Weather atmosphere impacts
  if (opts.weather === 'Rain') { 
    noise -= 3; 
    intensity += 4; // Slop games feel gritty 
  } else if (opts.weather === 'Snow') { 
    noise += 6; 
    intensity += 12; // Epic winter playoff feel 
  } else if (opts.weather === 'Thin Air') { 
    noise -= 6; 
    intensity -= 4; 
  }

  return {
    noiseLevel: clamp(noise, 0, 100),
    intensity:  clamp(intensity, 0, 100),
    homeBoost:  clamp(boost, 0, 0.45), // Higher cap for high-stakes playoff games
    signature:  b.signature,
  };
}

/** Deterministic baseline picker for famous home-crowd identities. */
export function signatureForCity(city: string): AtmosphereSignature {
  const c = city.toLowerCase();
  if (/buffalo|cleveland|pittsburgh|philadelphia|kansas city|seattle/.test(c)) return 'chaotic';
  if (/seattle|new orleans|denver|baltimore/.test(c))                          return 'loud';
  if (/dallas|los angeles|las vegas/.test(c))                                  return 'spotlight';
  if (/new york|chicago|boston|detroit/.test(c))                               return 'aggressive';
  if (/green bay|tennessee|nashville|jacksonville|carolina/.test(c))           return 'tradition';
  if (/atlanta|cincinnati|tampa|miami|phoenix/.test(c))                        return 'electric';
  return 'balanced';
}

/** Deterministic baseline atmosphere for a stadium given capacity + signature. */
export function baseAtmosphereFor(capacity: number, sig: AtmosphereSignature): AtmosphereProfile {
  const capScore = Math.min(1, capacity / 90000);  // 0..1
  let noise     = 30 + capScore * 50;              // 30..80 baseline
  let intensity = 30 + capScore * 50;
  let boost     = 0.04 + capScore * 0.10;          // 4..14% baseline HFA

  switch (sig) {
    case 'chaotic':    noise += 12; intensity += 18; boost += 0.06; break;
    case 'loud':       noise += 14; intensity += 8;  boost += 0.05; break;
    case 'aggressive': noise += 8;  intensity += 14; boost += 0.04; break;
    case 'spotlight':  noise += 4;  intensity += 16; boost += 0.03; break;
    case 'tradition':  noise += 6;  intensity += 6;  boost += 0.04; break;
    case 'electric':   noise += 9;  intensity += 11; boost += 0.04; break;
    case 'modest':     noise -= 8;  intensity -= 6;  boost -= 0.02; break;
    case 'balanced':   default: break;
  }
  return {
    noiseLevel: clamp(noise, 0, 100),
    intensity:  clamp(intensity, 0, 100),
    homeBoost:  clamp(boost, 0, 0.35),
    signature:  sig,
  };
}

/** Convenience: derive a screen-shake amplitude from the atmosphere on a big-play event. */
export function shakeAmpFor(atmo: AtmosphereProfile, baseAmp: number): number {
  return baseAmp * (1 + atmo.intensity / 90); // Up to 2.1x shake on max playoff intensity
}

/** UI flash intensity (0..1) for HUD pulses on touchdowns, sacks, or crucial turnovers. */
export function flashIntensityFor(atmo: AtmosphereProfile): number {
  return 0.45 + atmo.intensity / 180; // 0.45..1.0
}

/** Effective HFA multiplier: applied to home-team passing accuracy / opp false-start chance. */
export function effectiveHFA(atmo: AtmosphereProfile, attendance01: number): number {
  // Crowd density gates the boost — empty stadiums give no playoff advantage
  return 1 + atmo.homeBoost * Math.min(1, attendance01 + 0.15);
}

/** Audio crowd roar pitch & volume multiplier based on atmosphere intensity. */
export function getCrowdAudioProfile(atmo: AtmosphereProfile): { volume: number; pitch: number; roarType: 'roar' | 'chant' | 'silence' } {
  const intensity01 = atmo.intensity / 100;
  return {
    volume: 0.3 + intensity01 * 0.7,
    pitch: 0.85 + intensity01 * 0.3,
    roarType: atmo.intensity > 75 ? 'roar' : atmo.intensity > 45 ? 'chant' : 'roar',
  };
}

function clamp(v: number, lo: number, hi: number): number { 
  return Math.max(lo, Math.min(hi, v)); 
}