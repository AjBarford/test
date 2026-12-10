/**
 * My Player — Persistent 2D Pixel-Art American Football Player Builder & Identity.
 * Copyright-free original implementation.
 *
 * Reuses StaffAppearance for portrait rendering while adding 2D pixel-sprite
 * gear, body-type scaling, position archetypes, and hardened localStorage I/O.
 */

import type { StaffAppearance } from './staffProfile';
import { defaultStaffAppearance } from './staffProfile';

// ============================================================================
// 1. CONSTANTS & DERIVED TYPES (Single Source of Truth)
// ============================================================================

export const MY_PLAYER_POSITIONS = [
  'QB', 'RB', 'WR', 'TE', 'OL',
  'DL', 'LB', 'CB', 'S', 'K', 'P',
] as const;

export type MyPlayerPosition = (typeof MY_PLAYER_POSITIONS)[number];

export const HANDEDNESS = ['R', 'L'] as const;
export type Handedness = (typeof HANDEDNESS)[number];

export const PIXEL_BODY_BUILDS = ['lean', 'athletic', 'balanced', 'heavy'] as const;
export type PixelBodyBuild = (typeof PIXEL_BODY_BUILDS)[number];

export const VISOR_STYLES = ['none', 'clear', 'smoke', 'gold', 'iridescent'] as const;
export type VisorStyle = (typeof VISOR_STYLES)[number];

export const SLEEVE_STYLES = ['none', 'short', 'half', 'full', 'shooter'] as const;
export type SleeveStyle = (typeof SLEEVE_STYLES)[number];

export const ACCESSORY_COLORS = ['team_primary', 'team_secondary', 'white', 'black'] as const;
export type AccessoryColor = (typeof ACCESSORY_COLORS)[number];

const STORAGE_KEY = 'gridiron_my_player_v2';
const LEGACY_STORAGE_KEY = 'gridiron_my_player_v1';
const MAX_NAME_LENGTH = 20;

// ============================================================================
// 2. DATA MODELS
// ============================================================================

/**
 * 2D Pixel Sprite Gear & Visuals (easy for a pixel-canvas renderer to consume)
 */
export interface PixelGearConfig {
  build: PixelBodyBuild;
  visor: VisorStyle;
  sleeves: SleeveStyle;
  sleeveColor: AccessoryColor;
  gloves: boolean;
  gloveColor: AccessoryColor;
  turfTape: boolean;
  cleatColor: AccessoryColor;
  /** Optional 2-character pixel eye-black or towel accent toggle */
  handTowel: boolean;
}

export interface MyPlayerData {
  version: 2;
  appearance: StaffAppearance;
  firstName: string;
  lastName: string;
  position: MyPlayerPosition;
  archetype: string;
  jerseyNum: number;
  hand: Handedness;
  gear: PixelGearConfig;
}

export interface PositionMetadata {
  label: string;
  side: 'OFF' | 'DEF' | 'ST';
  defaultBuild: PixelBodyBuild;
  recommendedNumbers: readonly [number, number];
  archetypes: readonly string[];
}

export const POSITION_CATALOG: Readonly<Record<MyPlayerPosition, PositionMetadata>> = {
  QB: { label: 'Quarterback',      side: 'OFF', defaultBuild: 'athletic', recommendedNumbers: [1, 19],  archetypes: ['Field General', 'Scrambler', 'Cannon Arm'] },
  RB: { label: 'Running Back',     side: 'OFF', defaultBuild: 'athletic', recommendedNumbers: [20, 49], archetypes: ['Elusive Back', 'Power Back', 'Receiving Back'] },
  WR: { label: 'Wide Receiver',    side: 'OFF', defaultBuild: 'lean',     recommendedNumbers: [10, 19], archetypes: ['Deep Threat', 'Route Technician', 'Playmaker'] },
  TE: { label: 'Tight End',        side: 'OFF', defaultBuild: 'balanced', recommendedNumbers: [80, 89], archetypes: ['Vertical Threat', 'Possession', 'Blocking TE'] },
  OL: { label: 'Offensive Line',   side: 'OFF', defaultBuild: 'heavy',    recommendedNumbers: [50, 79], archetypes: ['Pass Protector', 'Road Grader', 'Agile Puller'] },
  DL: { label: 'Defensive Line',   side: 'DEF', defaultBuild: 'heavy',    recommendedNumbers: [90, 99], archetypes: ['Speed Rusher', 'Run Stuffer', 'Power Rusher'] },
  LB: { label: 'Linebacker',       side: 'DEF', defaultBuild: 'balanced', recommendedNumbers: [40, 59], archetypes: ['Field General', 'Pass Coverage', 'Blitz Specialist'] },
  CB: { label: 'Cornerback',       side: 'DEF', defaultBuild: 'lean',     recommendedNumbers: [20, 39], archetypes: ['Man-to-Man', 'Zone Hawk', 'Slot Specialist'] },
  S:  { label: 'Safety',           side: 'DEF', defaultBuild: 'athletic', recommendedNumbers: [20, 49], archetypes: ['Ball Hawk', 'Enforcer', 'Hybrid'] },
  K:  { label: 'Kicker',           side: 'ST',  defaultBuild: 'lean',     recommendedNumbers: [1, 19],  archetypes: ['Power Leg', 'Accurate'] },
  P:  { label: 'Punter',           side: 'ST',  defaultBuild: 'lean',     recommendedNumbers: [1, 19],  archetypes: ['Coffin Corner', 'Boomer'] },
};

// ============================================================================
// 3. DEFAULTS & SANITIZATION (DRY & SECURE)
// ============================================================================

function isOneOf<T extends string>(val: unknown, list: readonly T[]): val is T {
  return typeof val === 'string' && (list as readonly string[]).includes(val);
}

/** Strips HTML tags, control chars, and prototype-polluting keys */
function sanitizeName(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value
    .replace(/[<>"'`\\/\x00-\x1F\x7F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH);
}

function sanitizeJerseyNumber(value: unknown, fallback = 1): number {
  const num = typeof value === 'number' ? Math.floor(value) : Number.NaN;
  if (!Number.isFinite(num)) return fallback;
  // Modern football rules allow 0–99
  return Math.min(99, Math.max(0, num));
}

function sanitizeAppearance(raw: unknown): StaffAppearance {
  const base = defaultStaffAppearance();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;

  const clean = { ...base };
  const record = raw as Record<string, unknown>;

  for (const key of Object.keys(base) as Array<keyof StaffAppearance>) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    const incoming = record[key];
    // Only overwrite if incoming matches the expected primitive type of the default property
    if (incoming !== undefined && typeof incoming === typeof base[key]) {
      (clean as Record<string, unknown>)[key] = incoming;
    }
  }
  return clean;
}

function sanitizeGear(raw: unknown, position: MyPlayerPosition): PixelGearConfig {
  const defaultBuild = POSITION_CATALOG[position].defaultBuild;
  const fallback: PixelGearConfig = {
    build: defaultBuild,
    visor: 'none',
    sleeves: 'none',
    sleeveColor: 'team_primary',
    gloves: position === 'WR' || position === 'RB' || position === 'DB' as never || position === 'CB' || position === 'S',
    gloveColor: 'white',
    turfTape: false,
    cleatColor: 'white',
    handTowel: position === 'QB',
  };

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;
  const g = raw as Record<string, unknown>;

  return {
    build:       isOneOf(g.build, PIXEL_BODY_BUILDS) ? g.build : fallback.build,
    visor:       isOneOf(g.visor, VISOR_STYLES) ? g.visor : fallback.visor,
    sleeves:     isOneOf(g.sleeves, SLEEVE_STYLES) ? g.sleeves : fallback.sleeves,
    sleeveColor: isOneOf(g.sleeveColor, ACCESSORY_COLORS) ? g.sleeveColor : fallback.sleeveColor,
    gloves:      typeof g.gloves === 'boolean' ? g.gloves : fallback.gloves,
    gloveColor:  isOneOf(g.gloveColor, ACCESSORY_COLORS) ? g.gloveColor : fallback.gloveColor,
    turfTape:    typeof g.turfTape === 'boolean' ? g.turfTape : fallback.turfTape,
    cleatColor:  isOneOf(g.cleatColor, ACCESSORY_COLORS) ? g.cleatColor : fallback.cleatColor,
    handTowel:   typeof g.handTowel === 'boolean' ? g.handTowel : fallback.handTowel,
  };
}

export function createDefaultMyPlayer(position: MyPlayerPosition = 'QB'): MyPlayerData {
  const meta = POSITION_CATALOG[position];
  return {
    version: 2,
    appearance: defaultStaffAppearance(),
    firstName: '',
    lastName: '',
    position,
    archetype: meta.archetypes[0],
    jerseyNum: meta.recommendedNumbers[0],
    hand: 'R',
    gear: sanitizeGear(null, position),
  };
}

/**
 * Validates and normalizes any partial or untrusted object into a safe MyPlayerData object.
 */
export function sanitizeMyPlayer(input: unknown): MyPlayerData {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return createDefaultMyPlayer();
  }

  const p = input as Record<string, unknown>;
  const position: MyPlayerPosition = isOneOf(p.position, MY_PLAYER_POSITIONS) ? p.position : 'QB';
  const validArchetypes = POSITION_CATALOG[position].archetypes;
  const archetype =
    typeof p.archetype === 'string' && validArchetypes.includes(p.archetype)
      ? p.archetype
      : validArchetypes[0];

  return {
    version: 2,
    appearance: sanitizeAppearance(p.appearance),
    firstName:  sanitizeName(p.firstName, ''),
    lastName:   sanitizeName(p.lastName, ''),
    position,
    archetype,
    jerseyNum:  sanitizeJerseyNumber(p.jerseyNum, POSITION_CATALOG[position].recommendedNumbers[0]),
    hand:       isOneOf(p.hand, HANDEDNESS) ? p.hand : 'R',
    gear:       sanitizeGear(p.gear, position),
  };
}

// ============================================================================
// 4. STORAGE & BUILDER ACTIONS (Fail-Safe I/O)
// ============================================================================

export function getMyPlayer(): MyPlayerData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createDefaultMyPlayer();
    return sanitizeMyPlayer(JSON.parse(raw));
  } catch {
    return createDefaultMyPlayer();
  }
}

export function saveMyPlayer(data: MyPlayerData): MyPlayerData {
  const clean = sanitizeMyPlayer(data);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Gracefully ignore storage quota / private-browsing exceptions
  }
  return clean;
}

/**
 * Merges partial updates (e.g., from a UI slider or gear toggle),
 * auto-adjusts position defaults when position changes, and persists.
 */
export function patchMyPlayer(patch: Partial<MyPlayerData>): MyPlayerData {
  const current = getMyPlayer();
  const nextPosition = isOneOf(patch.position, MY_PLAYER_POSITIONS)
    ? patch.position
    : current.position;

  const positionChanged = nextPosition !== current.position;
  const nextMeta = POSITION_CATALOG[nextPosition];

  const merged: MyPlayerData = {
    ...current,
    ...patch,
    position: nextPosition,
    archetype: positionChanged
      ? nextMeta.archetypes[0]
      : (patch.archetype ?? current.archetype),
    appearance: patch.appearance
      ? { ...current.appearance, ...patch.appearance }
      : current.appearance,
    gear: patch.gear
      ? { ...current.gear, ...patch.gear }
      : positionChanged
        ? { ...current.gear, build: nextMeta.defaultBuild }
        : current.gear,
  };

  return saveMyPlayer(merged);
}

export function resetMyPlayer(): MyPlayerData {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
  return createDefaultMyPlayer();
}

// ============================================================================
// 5. PIXEL RENDERER & UI HELPERS
// ============================================================================

/** Returns formatted nameplate text (e.g., "#12 J. DOE" or "#1 ROOKIE") */
export function getPlayerNameplate(player: MyPlayerData): string {
  const firstInitial = player.firstName ? `${player.firstName[0]}. ` : '';
  const last = player.lastName || 'ROOKIE';
  return `#${player.jerseyNum} ${firstInitial}${last}`.toUpperCase();
}

/**
 * Provides exact pixel-grid scale multipliers for your 2D canvas sprite renderer
 * so linemen look wider and receivers look leaner automatically.
 */
export function getPixelSpriteDimensions(build: PixelBodyBuild): {
  shoulderWidthPx: number;
  torsoHeightPx: number;
  legWidthPx: number;
} {
  switch (build) {
    case 'lean':     return { shoulderWidthPx: 12, torsoHeightPx: 10, legWidthPx: 4 };
    case 'athletic': return { shoulderWidthPx: 14, torsoHeightPx: 10, legWidthPx: 5 };
    case 'balanced': return { shoulderWidthPx: 15, torsoHeightPx: 11, legWidthPx: 5 };
    case 'heavy':    return { shoulderWidthPx: 18, torsoHeightPx: 12, legWidthPx: 6 };
  }
}
