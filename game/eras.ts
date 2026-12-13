/**
 * GRIDIRON BLITZ — ERA SYSTEM
 * Copyright-free original implementation.
 *
 * Each Era reshapes team identities, rulebooks, simulation modifiers,
 * coaching tendencies, stadium architecture, and historical milestones.
 */

import type { NFLTeam } from './types';
import { TEAMS } from './teams';
import type { OffensiveStyle, DefensiveStyle, Tempo } from './roster2026';

// ============================================================================
// 1. CONSTANTS & DERIVED TYPES (Single Source of Truth)
// ============================================================================

export const ERA_IDS = ['70s', '80s', '90s', '00s', '10s', 'modern'] as const;
export type EraId = (typeof ERA_IDS)[number];

export const ERA_PLAYER_POSITIONS = [
  'QB', 'RB', 'WR', 'TE', 'OL',
  'DL', 'LB', 'CB', 'S', 'K', 'P',
] as const;
export type EraPlayerPosition = (typeof ERA_PLAYER_POSITIONS)[number];

export const FIXED_SCHEDULE_TEAM_COUNT = 32 as const;
export type CapModelId = 'modern';
export type OvertimeScoreType = 'field_goal' | 'touchdown' | 'safety';
export type DefensiveShell = 'single_high' | 'two_high' | 'quarters' | 'zero';

// ============================================================================
// 2. INTERFACES
// ============================================================================

export interface EraRuleFlags {
  /** Pre-1994 rule: only 1-point kick PATs allowed after touchdowns. */
  noTwoPointConversion: boolean;
  /** Sudden-death OT (first score wins) vs. modern guaranteed-possession OT. */
  suddenDeathOT: boolean;
  /** Allows physical downfield bump-and-run contact beyond 5 yards. */
  physicalDefense: boolean;
  /** No coach challenges or booth replay reviews available. */
  noChallenge: boolean;
  /** Strict single forward pass behind the line of scrimmage. */
  singleForwardPass: boolean;
  /** Kickoffs placed deeper (35-yard line vs. 30-yard line), increasing return volume. */
  deepKickoffSpot: boolean;
}

export interface EraRatingMods {
  /** Added to pass completion / accuracy calculations (negative in run-heavy eras). */
  passBonus: number;
  /** Multiplier applied to rushing yardage before variance. */
  rushMult: number;
  /** Defense-side pressure bonus affecting sack and hurry rates. */
  defenseBonus: number;
  /** Home-field advantage bonus (louder crowds & harsher weather venues in older eras). */
  homeBonus: number;
  /** Multiplier for turnover/fumble frequency (1.0 = modern baseline; higher in 70s/80s). */
  turnoverMult: number;
  /** Modifier to field-goal accuracy percentage points (e.g., -8 in 70s, +2 in modern). */
  kickingAccuracyBonus: number;
  /** Multiplier for defensive pass-interference & roughing penalty frequency. */
  offensiveProtectionPenaltyMult: number;
}

export interface EraPlayer {
  name: string;
  position: EraPlayerPosition;
  rating: number; // 0–99 overall simulation rating
  jerseyNumber?: number;
  archetype?: string;
}

/** Partial team identity override for a specific era. */
export type TeamDisplayOverride = Partial<
  Pick<NFLTeam, 'city' | 'name' | 'abbr'>
> & {
  /** Optional custom primary/secondary hex colors for throwback eras */
  primaryColor?: string;
  secondaryColor?: string;
  /** Optional hand-authored era legends to inject for this team */
  roster?: EraPlayer[];
};

export interface EraStyleBias {
  off: Partial<Record<OffensiveStyle, number>>;
  def: Partial<Record<DefensiveStyle, number>>;
  tempo: Partial<Record<Tempo, number>>;
}

export interface EraDefensiveBias {
  label: string;
  shellWeights: Partial<Record<DefensiveShell, number>>;
  pressureBias: number;
  runCommitment: number;
  disguise: number;
  adjustmentSpeed: number;
  leverage?: 'press' | 'inside' | 'over_top';
  runFit?: 'box' | 'spill' | 'gap' | 'alley';
  callWeights?: Partial<Record<string, number>>;
}

export interface EraStadiumBias {
  /** 0–1 chance a stadium rolls as domed (closed/retractable roof). */
  domeChance: number;
  /** 0–1 chance an open-air stadium uses artificial turf instead of natural grass. */
  turfChance: number;
  /** Baseline seating capacity before per-market variance. */
  avgCapacityBase: number;
}

export interface EraConfig {
  id: EraId;
  label: string;
  shortLabel: string;
  years: string;
  description: string;
  color: string;
  startYear: number;
  endYear: number;
  ruleFlags: EraRuleFlags;
  ratingMods: EraRatingMods;
  styleBias: EraStyleBias;
  defenseBias: EraDefensiveBias;
  stadiumBias: EraStadiumBias;
  teamOverrides: Record<string, TeamDisplayOverride>;
  rosterOverrides: Record<string, EraPlayer[]>;
}

export interface EraYearProfile {
  readonly eraId: EraId;
  readonly year: number;
  readonly era: EraConfig;
  readonly historicalTeamAbbrs: readonly string[];
  readonly historicalTeamCount: number;
  readonly scheduleTeamCount: typeof FIXED_SCHEDULE_TEAM_COUNT;
  readonly capModel: CapModelId;
}

export interface ResolvedTeamIdentity {
  teamIndex: number;
  baseAbbr: string;
  abbr: string;
  city: string;
  name: string;
  fullName: string;
  isActiveInEra: boolean;
  primaryColor?: string;
  secondaryColor?: string;
}

// ============================================================================
// 3. LEAGUE EXPANSION TIMELINE
// ============================================================================

export const EXPANSION_YEAR: Readonly<Partial<Record<string, number>>> = {
  SEA: 1976,
  TAM: 1976,
  CAP: 1995,
  JAX: 1995,
  BAL: 1996,
  HOU: 2002,
};

export interface ExpansionMilestone {
  readonly year: number;
  readonly abbrs: readonly string[];
  readonly note: string;
}

export const EXPANSION_MILESTONES: readonly ExpansionMilestone[] = [
  { year: 1970, abbrs: [],             note: 'Two rival conferences merge into a unified 26-team league.' },
  { year: 1976, abbrs: ['SEA', 'TAM'], note: 'League expands to 28 teams with two new coastal franchises.' },
  { year: 1995, abbrs: ['CAP', 'JAX'], note: 'League expands to 30 teams across the Carolinas and North Florida.' },
  { year: 1996, abbrs: ['BAL'],        note: 'League expands to 31 teams with a new franchise in Baltimore.' },
  { year: 2002, abbrs: ['HOU'],        note: 'League reaches its modern 32-team, 8-division alignment.' },
];

// Fast O(1) lookup map from base team abbreviation → index in TEAMS
const TEAM_INDEX_BY_ABBR: ReadonlyMap<string, number> = new Map(
  TEAMS.map((team, idx) => [team.abbr, idx]),
);

export function getTeamIndexByAbbr(abbr: string): number {
  return TEAM_INDEX_BY_ABBR.get(abbr) ?? -1;
}

export function isTeamActiveInYear(abbr: string, year: number): boolean {
  const joinYear = EXPANSION_YEAR[abbr];
  return joinYear === undefined || year >= joinYear;
}

export function activeTeamIndicesForYear(year: number): number[] {
  const indices: number[] = [];
  for (let i = 0; i < TEAMS.length; i++) {
    const team = TEAMS[i];
    if (team && isTeamActiveInYear(team.abbr, year)) {
      indices.push(i);
    }
  }
  return indices;
}

export function activeTeamAbbrsForYear(year: number): string[] {
  return activeTeamIndicesForYear(year).map(i => TEAMS[i]!.abbr);
}

export function teamCountForYear(year: number): number {
  return activeTeamIndicesForYear(year).length;
}

// ============================================================================
// 4. ERA DEFINITIONS (100% Original & Copyright-Free Lore)
// ============================================================================

export const ERAS: readonly EraConfig[] = [
  {
    id: '70s',
    label: '1970s',
    shortLabel: '70s',
    years: '1970–1979',
    description:
      'Power-run dynasties dominate the trenches while an undefeated 17-0 campaign sets the gold standard. No instant replay, no two-point conversions, and punishing downfield press defense on every snap.',
    color: '#a0522d',
    startYear: 1970,
    endYear: 1979,
    ruleFlags: {
      noTwoPointConversion: true,
      suddenDeathOT: true,
      physicalDefense: true,
      noChallenge: true,
      singleForwardPass: true,
      deepKickoffSpot: false,
    },
    ratingMods: {
      passBonus: -14,
      rushMult: 1.18,
      defenseBonus: 8,
      homeBonus: 4,
      turnoverMult: 1.32,
      kickingAccuracyBonus: -9,
      offensiveProtectionPenaltyMult: 0.45,
    },
    styleBias: {
      off: { 'Run Heavy': 5, 'Balanced': 2, 'West Coast': 1 },
      def: { 'Man Coverage': 4, 'Blitz Heavy': 2, 'Hybrid': 2, 'Zone Coverage': 1 },
      tempo: { 'Slow': 4, 'Average': 3, 'Fast': 1 },
    },
    defenseBias: {
      label: 'Smash-Mouth Fronts',
      shellWeights: { single_high: 1.2, zero: 1.15, two_high: 0.7, quarters: 0.45 },
      pressureBias: 0.18,
      runCommitment: 0.34,
      disguise: 0.25,
      adjustmentSpeed: 0.42,
      leverage: 'press',
      runFit: 'box',
      callWeights: { engage_8: 1.18, goal_line: 1.1, man_coverage: 1.08 },
    },
    stadiumBias: { domeChance: 0.05, turfChance: 0.45, avgCapacityBase: 58000 },
    teamOverrides: {
      TEN: { city: 'Houston', name: 'Roughnecks' },
      IND: { city: 'Baltimore', name: 'Stallions' },
      LVR: { city: 'Oakland', name: 'Corsairs' },
      LAC: { city: 'San Diego', name: 'Bolts' },
      ARI: { city: 'St. Louis', name: 'Redbirds' },
      LAR: { city: 'Los Angeles', name: 'Rams' },
      WAS: { city: 'Washington', name: 'Sentinels' },
      NEP: { city: 'New England', name: 'Minutemen' },
      BAL: { city: 'Cleveland', name: 'Founders' },
      CAP: { city: 'Charlotte', name: 'Athletic Club' },
      JAX: { city: 'Jacksonville', name: 'Athletic Club' },
    },
    rosterOverrides: {},
  },
  {
    id: '80s',
    label: '1980s',
    shortLabel: '80s',
    years: '1980–1989',
    description:
      'Timing-based West Coast passing attacks clash with ferocious 46-front blitz packages and dominant edge rushers. Turf stadiums and high-scoring shootouts push the league into prime time.',
    color: '#5a2d82',
    startYear: 1980,
    endYear: 1989,
    ruleFlags: {
      noTwoPointConversion: true,
      suddenDeathOT: true,
      physicalDefense: true,
      noChallenge: true,
      singleForwardPass: true,
      deepKickoffSpot: false,
    },
    ratingMods: {
      passBonus: -4,
      rushMult: 1.08,
      defenseBonus: 4,
      homeBonus: 3,
      turnoverMult: 1.18,
      kickingAccuracyBonus: -5,
      offensiveProtectionPenaltyMult: 0.65,
    },
    styleBias: {
      off: { 'Run Heavy': 4, 'West Coast': 4, 'Balanced': 2, 'Air Raid': 1 },
      def: { 'Man Coverage': 3, 'Blitz Heavy': 3, 'Hybrid': 3, 'Zone Coverage': 2 },
      tempo: { 'Average': 4, 'Slow': 3, 'Fast': 2 },
    },
    defenseBias: {
      label: 'Pressure Fronts',
      shellWeights: { single_high: 1.2, zero: 1.0, two_high: 0.8, quarters: 0.55 },
      pressureBias: 0.2,
      runCommitment: 0.2,
      disguise: 0.38,
      adjustmentSpeed: 0.52,
      leverage: 'press',
      runFit: 'spill',
      callWeights: { zone_blitz: 1.12, nickel_blitz: 1.1, man_coverage: 1.06 },
    },
    stadiumBias: { domeChance: 0.15, turfChance: 0.5, avgCapacityBase: 62000 },
    teamOverrides: {
      TEN: { city: 'Houston', name: 'Roughnecks' },
      IND: { city: 'Indianapolis', name: 'Stallions' },
      LVR: { city: 'Los Angeles', name: 'Corsairs' },
      LAC: { city: 'San Diego', name: 'Bolts' },
      ARI: { city: 'St. Louis', name: 'Redbirds' },
      LAR: { city: 'Los Angeles', name: 'Rams' },
      WAS: { city: 'Washington', name: 'Sentinels' },
      BAL: { city: 'Cleveland', name: 'Founders' },
      CAP: { city: 'Charlotte', name: 'Athletic Club' },
      JAX: { city: 'Jacksonville', name: 'Athletic Club' },
    },
    rosterOverrides: {},
  },
  {
    id: '90s',
    label: '1990s',
    shortLabel: '90s',
    years: '1990–1999',
    description:
      'Free agency arrives, two-point conversions debut, and dynasty triplets rule the decade. Zone blitzes and balanced pro-style offenses usher in the modern salary-cap era.',
    color: '#1a6b3a',
    startYear: 1990,
    endYear: 1999,
    ruleFlags: {
      noTwoPointConversion: false,
      suddenDeathOT: true,
      physicalDefense: false,
      noChallenge: false,
      singleForwardPass: true,
      deepKickoffSpot: true,
    },
    ratingMods: {
      passBonus: 0,
      rushMult: 1.04,
      defenseBonus: 2,
      homeBonus: 2,
      turnoverMult: 1.08,
      kickingAccuracyBonus: -2,
      offensiveProtectionPenaltyMult: 0.85,
    },
    styleBias: {
      off: { 'West Coast': 4, 'Balanced': 4, 'Run Heavy': 2, 'Vertical Attack': 2, 'Air Raid': 1 },
      def: { 'Zone Coverage': 3, 'Man Coverage': 3, 'Hybrid': 3, 'Blitz Heavy': 2 },
      tempo: { 'Average': 5, 'Fast': 2, 'Slow': 2 },
    },
    defenseBias: {
      label: 'Discipline and Pressure',
      shellWeights: { single_high: 0.95, two_high: 1.0, quarters: 1.0, zero: 0.72 },
      pressureBias: 0.06,
      runCommitment: 0.08,
      disguise: 0.5,
      adjustmentSpeed: 0.64,
      leverage: 'inside',
      runFit: 'gap',
      callWeights: { cover_3: 1.08, cover_4: 1.08, zone_blitz: 1.05 },
    },
    stadiumBias: { domeChance: 0.2, turfChance: 0.4, avgCapacityBase: 65000 },
    teamOverrides: {
      TEN: { city: 'Tennessee', name: 'Roughnecks' },
      LVR: { city: 'Oakland', name: 'Corsairs' },
      LAC: { city: 'San Diego', name: 'Bolts' },
      ARI: { city: 'Arizona', name: 'Redbirds' },
      LAR: { city: 'St. Louis', name: 'Rams' },
      WAS: { city: 'Washington', name: 'Sentinels' },
    },
    rosterOverrides: {},
  },
  {
    id: '00s',
    label: '2000s',
    shortLabel: '00s',
    years: '2000–2009',
    description:
      'A New England coaching dynasty wins three titles while four-wide spread formations and Tampa-2 shells reshape Sunday strategy. Downfield contact crackdowns ignite passing numbers.',
    color: '#1a3a6b',
    startYear: 2000,
    endYear: 2009,
    ruleFlags: {
      noTwoPointConversion: false,
      suddenDeathOT: true,
      physicalDefense: false,
      noChallenge: false,
      singleForwardPass: true,
      deepKickoffSpot: true,
    },
    ratingMods: {
      passBonus: 6,
      rushMult: 0.98,
      defenseBonus: 0,
      homeBonus: 2,
      turnoverMult: 1.0,
      kickingAccuracyBonus: 0,
      offensiveProtectionPenaltyMult: 1.0,
    },
    styleBias: {
      off: { 'Balanced': 4, 'West Coast': 3, 'Vertical Attack': 2, 'Air Raid': 2, 'RPO-focused': 1 },
      def: { 'Zone Coverage': 4, 'Hybrid': 3, 'Man Coverage': 2, 'Blitz Heavy': 2 },
      tempo: { 'Average': 5, 'Fast': 3, 'Slow': 1 },
    },
    defenseBias: {
      label: 'Pattern-Match Shells',
      shellWeights: { single_high: 0.82, two_high: 1.08, quarters: 1.14, zero: 0.55 },
      pressureBias: 0.02,
      runCommitment: -0.04,
      disguise: 0.64,
      adjustmentSpeed: 0.72,
      leverage: 'over_top',
      runFit: 'alley',
      callWeights: { cover_4: 1.12, tampa_2: 1.08, dime: 1.06 },
    },
    stadiumBias: { domeChance: 0.25, turfChance: 0.45, avgCapacityBase: 68000 },
    teamOverrides: {
      TEN: { city: 'Tennessee', name: 'Titans' },
      LVR: { city: 'Oakland', name: 'Corsairs' },
      LAC: { city: 'San Diego', name: 'Bolts' },
      ARI: { city: 'Arizona', name: 'Redbirds' },
      LAR: { city: 'St. Louis', name: 'Rams' },
      WAS: { city: 'Washington', name: 'Sentinels' },
    },
    rosterOverrides: {},
  },
  {
    id: '10s',
    label: '2010s',
    shortLabel: '10s',
    years: '2010–2019',
    description:
      'Dual-threat quarterbacks, RPO concepts, and up-tempo spread attacks shatter single-season passing records while hard-hitting Cover-3 secondaries fight back in the postseason.',
    color: '#6b1a1a',
    startYear: 2010,
    endYear: 2019,
    ruleFlags: {
      noTwoPointConversion: false,
      suddenDeathOT: false,
      physicalDefense: false,
      noChallenge: false,
      singleForwardPass: true,
      deepKickoffSpot: false,
    },
    ratingMods: {
      passBonus: 12,
      rushMult: 0.93,
      defenseBonus: -3,
      homeBonus: 1,
      turnoverMult: 0.92,
      kickingAccuracyBonus: 2,
      offensiveProtectionPenaltyMult: 1.15,
    },
    styleBias: {
      off: { 'Vertical Attack': 3, 'RPO-focused': 3, 'Balanced': 3, 'Air Raid': 2, 'West Coast': 2 },
      def: { 'Hybrid': 4, 'Zone Coverage': 3, 'Man Coverage': 2, 'Blitz Heavy': 2 },
      tempo: { 'Fast': 4, 'Average': 4, 'Slow': 1 },
    },
    defenseBias: {
      label: 'Hybrid Space Defense',
      shellWeights: { single_high: 0.9, two_high: 1.0, quarters: 1.08, zero: 0.62 },
      pressureBias: 0.08,
      runCommitment: -0.04,
      disguise: 0.76,
      adjustmentSpeed: 0.8,
      leverage: 'over_top',
      runFit: 'alley',
      callWeights: { cover_4: 1.1, zone_blitz: 1.08, dime: 1.06 },
    },
    stadiumBias: { domeChance: 0.3, turfChance: 0.55, avgCapacityBase: 70000 },
    teamOverrides: {
      TEN: { city: 'Tennessee', name: 'Titans' },
      LVR: { city: 'Oakland', name: 'Corsairs' },
      LAC: { city: 'San Diego', name: 'Bolts' },
      ARI: { city: 'Arizona', name: 'Redbirds' },
      LAR: { city: 'Los Angeles', name: 'Rams' },
      WAS: { city: 'Washington', name: 'Sentinels' },
    },
    rosterOverrides: {},
  },
  {
    id: 'modern',
    label: 'Modern',
    shortLabel: 'Now',
    years: '2020–Present',
    description:
      'Positionless playmakers, pre-snap motion, and disguised two-high defensive shells define today’s chess match. Features 2026 rosters, guaranteed-possession overtime, and modern rules.',
    color: '#1a3a5c',
    startYear: 2020,
    endYear: 2099,
    ruleFlags: {
      noTwoPointConversion: false,
      suddenDeathOT: false,
      physicalDefense: false,
      noChallenge: false,
      singleForwardPass: true,
      deepKickoffSpot: false,
    },
    ratingMods: {
      passBonus: 0,
      rushMult: 1.0,
      defenseBonus: 0,
      homeBonus: 2.5,
      turnoverMult: 1.0,
      kickingAccuracyBonus: 3,
      offensiveProtectionPenaltyMult: 1.1,
    },
    styleBias: {
      off: { 'RPO-focused': 3, 'Air Raid': 3, 'Vertical Attack': 2, 'Balanced': 2, 'West Coast': 2 },
      def: { 'Hybrid': 4, 'Zone Coverage': 3, 'Man Coverage': 2, 'Blitz Heavy': 2 },
      tempo: { 'Fast': 5, 'Average': 4, 'Slow': 1 },
    },
    defenseBias: {
      label: 'Disguised Multiplicity',
      shellWeights: { single_high: 0.88, two_high: 1.06, quarters: 1.08, zero: 0.62 },
      pressureBias: 0.1,
      runCommitment: 0,
      disguise: 0.86,
      adjustmentSpeed: 0.86,
      leverage: 'inside',
      runFit: 'gap',
      callWeights: { zone_blitz: 1.1, cover_4: 1.08, tampa_2: 1.06 },
    },
    stadiumBias: { domeChance: 0.35, turfChance: 0.6, avgCapacityBase: 71000 },
    teamOverrides: {},
    rosterOverrides: {},
  },
];

// ============================================================================
// 5. ERA LOOKUPS, PROGRESSION & TEAM RESOLUTION
// ============================================================================

const ERA_BY_ID: ReadonlyMap<EraId, EraConfig> = new Map(
  ERAS.map(era => [era.id, era]),
);

/** Lookup an era by ID, defaulting safely to 'modern'. */
export function getEra(id: EraId): EraConfig {
  return ERA_BY_ID.get(id) ?? ERAS[ERAS.length - 1]!;
}

/** Automatically resolves which era corresponds to any calendar year. */
export function getEraForYear(year: number): EraConfig {
  if (year < ERAS[0]!.startYear) return ERAS[0]!;
  const match = ERAS.find(e => year >= e.startYear && year <= e.endYear);
  return match ?? ERAS[ERAS.length - 1]!;
}

/**
 * Advances a franchise by 1 year and reports whether the league rolled into a new era.
 */
export function advanceFranchiseYear(currentYear: number): {
  nextYear: number;
  era: EraConfig;
  eraChanged: boolean;
} {
  const prevEra = getEraForYear(currentYear);
  const nextYear = currentYear + 1;
  const nextEra = getEraForYear(nextYear);
  return {
    nextYear,
    era: nextEra,
    eraChanged: prevEra.id !== nextEra.id,
  };
}

/** Clamp an arbitrary year into the valid range for an era. */
export function clampYearToEra(era: EraConfig, year: number): number {
  return Math.min(era.endYear, Math.max(era.startYear, Math.floor(year)));
}

/** Full era-resolved team branding (city, name, abbr, colors, and expansion status). */
export function resolveEraTeamIdentity(
  teamIdx: number,
  era: EraConfig,
  year = era.startYear,
): ResolvedTeamIdentity {
  const base = TEAMS[teamIdx];
  if (!base) {
    return {
      teamIndex: teamIdx,
      baseAbbr: 'UNK',
      abbr: 'UNK',
      city: 'Unknown',
      name: 'Club',
      fullName: 'Unknown Club',
      isActiveInEra: false,
    };
  }

  const ov = era.teamOverrides[base.abbr];
  const city = ov?.city ?? base.city;
  const name = ov?.name ?? base.name;
  const abbr = ov?.abbr ?? base.abbr;

  return {
    teamIndex: teamIdx,
    baseAbbr: base.abbr,
    abbr,
    city,
    name,
    fullName: `${city} ${name}`,
    isActiveInEra: isTeamActiveInYear(base.abbr, year),
    primaryColor: ov?.primaryColor,
    secondaryColor: ov?.secondaryColor,
  };
}

/** Return the display name (city + name) for a team in the given era. */
export function eraTeamLabel(teamIdx: number, era: EraConfig): string {
  return resolveEraTeamIdentity(teamIdx, era).fullName;
}

/** Return era-adjusted teamRating bonus for simGame purposes. */
export function eraRatingBonus(era: EraConfig): number {
  return era.ratingMods.defenseBonus;
}

// ============================================================================
// 6. RULE & SIMULATION HELPERS
// ============================================================================

export function getEraYearProfile(eraId: EraId = 'modern', year = 2026): EraYearProfile {
  const era = getEra(eraId);
  const historicalTeamAbbrs = activeTeamAbbrsForYear(year);
  return {
    eraId,
    year,
    era,
    historicalTeamAbbrs,
    historicalTeamCount: historicalTeamAbbrs.length,
    scheduleTeamCount: FIXED_SCHEDULE_TEAM_COUNT,
    capModel: 'modern',
  };
}

/** Overtime clock length under the active era rules. */
export function overtimePeriodMinutes(profile: Pick<EraYearProfile, 'era'>): 10 | 15 {
  return profile.era.ruleFlags.suddenDeathOT ? 15 : 10;
}

/** Whether this score immediately ends overtime under the active era rules. */
export function overtimeScoreEndsGame(
  profile: Pick<EraYearProfile, 'era'>,
  scoreType: OvertimeScoreType,
): boolean {
  return profile.era.ruleFlags.suddenDeathOT || scoreType !== 'field_goal';
}

/** Whether officials may use the in-game instant-replay review presentation. */
export function instantReplayAvailable(profile: Pick<EraYearProfile, 'era'>): boolean {
  return !profile.era.ruleFlags.noChallenge;
}

/** Historical press-defense bonus; modern contact ratings remain unchanged. */
export function physicalDefensePressBonus(profile: Pick<EraYearProfile, 'era'>): number {
  return profile.era.ruleFlags.physicalDefense ? 12 : 0;
}

/** Extended legal press-contact range for profiles with physical defense rules. */
export function physicalDefensePressReach(profile: Pick<EraYearProfile, 'era'>): number {
  return 34 + physicalDefensePressBonus(profile) * 2;
}

/** Computes era-adjusted pass completion probability delta and rush yard multiplier. */
export function applyEraPlayModifiers(
  era: EraConfig,
  playType: 'pass' | 'run' | 'kick',
  baseValue: number,
): number {
  switch (playType) {
    case 'pass':
      return baseValue + era.ratingMods.passBonus;
    case 'run':
      return baseValue * era.ratingMods.rushMult;
    case 'kick':
      return baseValue + era.ratingMods.kickingAccuracyBonus;
  }
}

// ============================================================================
// 7. OFFSEASON NARRATIVE RECAP GENERATOR
// ============================================================================

const RULE_FLAVOR: Readonly<Record<EraId, readonly string[]>> = {
  '70s': [
    'The Rules Committee tightens restrictions on defensive holding beyond 5 yards downfield.',
    'League owners debate widening the hashmarks to open up the passing game — tabled for another year.',
    'A new "grasp and control" standard for fumbles is adopted after a string of controversial calls.',
  ],
  '80s': [
    'The Rules Committee bans the "horse-collar" style tackle after a rash of injuries.',
    'Instant replay review is approved on a one-year trial basis by team owners.',
    'A stricter roughing-the-passer standard is enacted to protect quarterbacks in the pocket.',
  ],
  '90s': [
    'The two-point conversion is formally adopted after decades of college-only use.',
    'Full free agency reshapes roster-building philosophy across the league this offseason.',
    'The Rules Committee adds a progressive overtime format to reduce tie games.',
  ],
  '00s': [
    'The "forward-arm fumble" controversy prompts another round of instant-replay clarifications.',
    'A crackdown on illegal contact downfield opens up the passing game league-wide.',
    'Franchises begin experimenting with in-stadium video review booths.',
  ],
  '10s': [
    'The catch rule is rewritten again after another offseason of fan outrage.',
    'A new targeting rule for defenseless receivers takes effect this season.',
    'Overtime is shortened to ten minutes with a guaranteed-possession clause.',
  ],
  'modern': [
    'The league approves a modernized kickoff format aimed at cutting high-speed collisions.',
    'A digital sideline-review system rolls out to every stadium this season.',
    'Player-tracking data begins informing weekly injury-risk reports league-wide.',
  ],
};

const STADIUM_FLAVOR: Readonly<Record<EraId, readonly string[]>> = {
  '70s': [
    'Groundbreaking begins on a new multi-purpose concrete stadium designed for football and baseball alike.',
    'A team announces plans to resurface its field with the new synthetic turf sweeping the league.',
    'Stadium lighting towers are upgraded league-wide ahead of a slate of Monday night broadcasts.',
  ],
  '80s': [
    'A franchise unveils plans for a new stadium with the league’s first luxury suite level.',
    'Aging grass fields around the league are ripped up in favor of hard artificial turf.',
    'A team debuts an enormous new video scoreboard, the biggest the league has seen.',
  ],
  '90s': [
    'A new naming-rights deal christens a freshly built downtown stadium.',
    'Retractable-roof technology is explored by ownership groups in colder markets.',
    'A franchise breaks ground on a training facility built entirely around sports-science labs.',
  ],
  '00s': [
    'A gleaming new domed stadium opens, complete with a retractable roof and HD scoreboard.',
    'A franchise announces a stadium renovation adding thousands of new premium seats.',
    'Field surfaces league-wide are upgraded to next-generation hybrid turf.',
  ],
  '10s': [
    'A billion-dollar stadium project breaks ground, promising the league’s largest video board.',
    'A franchise unveils a new practice facility with full sports-science and recovery suites.',
    'Solar panels and sustainability upgrades are announced for several league stadiums.',
  ],
  'modern': [
    'A franchise unveils an AI-assisted turf-monitoring system to reduce in-game injuries.',
    'A new mixed-reality fan experience zone opens outside a league stadium.',
    'A club announces a stadium upgrade featuring fully digital, app-integrated seating.',
  ],
};

const EQUIPMENT_FLAVOR: Readonly<Record<EraId, readonly string[]>> = {
  '70s': [
    'Single-bar facemasks give way to full cage designs across most position groups.',
    'Lighter fiberglass shoulder pads begin replacing older leather-and-steel models.',
    'Turf shoes with molded cleats grow popular on the new artificial surfaces.',
  ],
  '80s': [
    'Polycarbonate helmet shells become the league standard, replacing older plastics.',
    'Padded rib protectors and flak jackets grow common among skill-position players.',
    'Teams begin wearing radio headsets on the sideline for coach-to-coach communication.',
  ],
  '90s': [
    'Coach-to-quarterback helmet radios are approved league-wide for the first time.',
    'Moisture-wicking synthetic jerseys replace the heavier cotton-blend fabric of past decades.',
    'Lighter composite helmets with improved padding hit training camps across the league.',
  ],
  '00s': [
    'New impact-absorbing helmet liners are adopted following league-funded safety research.',
    'GPS-tracked practice jerseys begin appearing in a handful of training camps.',
    'Compression-fit undergear becomes standard equipment across most rosters.',
  ],
  '10s': [
    'Protective padded helmet shells appear at training camp for contact drills.',
    'Smart mouthguards capable of measuring impact data are piloted by a handful of teams.',
    'Position-specific helmet models are approved for linemen and skill players alike.',
  ],
  'modern': [
    'Next-generation helmet shells with rotational-impact reduction reach every roster.',
    'Wearable biometric trackers are now standard practice-squad equipment.',
    'A new lightweight, moisture-regulating uniform fabric debuts league-wide.',
  ],
};

const REBRAND_FLAVOR: readonly string[] = [
  'unveils a sleeker primary logo and refreshed color trim for the new season.',
  'retires its throwback wordmark in favor of a bolder, modernized crest.',
  'announces a subtle uniform refresh, tweaking its helmet stripe and sleeve pattern.',
  'brings back a beloved alternate uniform from its early years as a "legacy" set.',
  'debuts a new stadium-turf endzone design to match its updated branding.',
];

const RELOCATION_STUDY_FLAVOR: readonly string[] = [
  'commissions a relocation feasibility study amid stadium-lease uncertainty — no move is imminent.',
  'ownership publicly denies relocation rumors after a report on a rival city’s stadium pitch.',
  'quietly extends its current lease for another decade, ending relocation chatter for now.',
];

function pickOne<T>(arr: readonly T[], rng: () => number): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Generates a purely cosmetic offseason recap for the franchise feed,
 * flavored to match the active era and year. Never mutates sim state.
 */
export function generateOffseasonRecap(
  eraId: EraId,
  year: number,
  rng: () => number = Math.random,
): string[] {
  const lines: string[] = [];
  const era = getEra(eraId);

  // 1. Era transition headline when rolling into a new decade
  if (year === era.startYear && era.id !== '70s') {
    lines.push(`⏳ New Era Begins: Welcome to the ${era.label} (${era.years}) — ${era.defenseBias.label} take center stage.`);
  }

  // 2. Real expansion milestone for this exact year, if any
  const milestone = EXPANSION_MILESTONES.find(m => m.year === year);
  if (milestone && milestone.abbrs.length > 0) {
    const names = milestone.abbrs.map(abbr => {
      const idx = getTeamIndexByAbbr(abbr);
      return idx >= 0 ? eraTeamLabel(idx, era) : abbr;
    });
    lines.push(`🏈 League Expansion: the ${names.join(' and ')} join the league — ${milestone.note}`);
  }

  // 3. Rules committee note
  const ruleNote = pickOne(RULE_FLAVOR[eraId] ?? RULE_FLAVOR.modern, rng);
  if (ruleNote && rng() < 0.65) {
    lines.push(`📜 Rules Committee: ${ruleNote}`);
  }

  // 4. Stadium / facility development
  const stadiumNote = pickOne(STADIUM_FLAVOR[eraId] ?? STADIUM_FLAVOR.modern, rng);
  if (stadiumNote && rng() < 0.5) {
    lines.push(`🏟️ Around the League: ${stadiumNote}`);
  }

  // 5. Equipment / tech progress
  const gearNote = pickOne(EQUIPMENT_FLAVOR[eraId] ?? EQUIPMENT_FLAVOR.modern, rng);
  if (gearNote && rng() < 0.45) {
    lines.push(`🦺 Gear Report: ${gearNote}`);
  }

  // 6. Occasional logo/rebrand or relocation rumor for distinct active teams
  const active = activeTeamIndicesForYear(year);
  if (active.length > 0) {
    const rebrandIdx = pickOne(active, rng);
    if (rebrandIdx !== undefined && rng() < 0.2) {
      lines.push(`🎨 Rebrand Watch: the ${eraTeamLabel(rebrandIdx, era)} ${pickOne(REBRAND_FLAVOR, rng)}`);
    }

    const relocIdx = pickOne(active, rng);
    if (relocIdx !== undefined && relocIdx !== rebrandIdx && rng() < 0.12) {
      lines.push(`🚚 Relocation Watch: the ${eraTeamLabel(relocIdx, era)} ${pickOne(RELOCATION_STUDY_FLAVOR, rng)}`);
    }
  }

  return lines;
}
