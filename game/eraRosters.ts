/**
 * GRIDIRON BLITZ — STATIC ERA ROSTER CATALOG & BUILDER
 * Copyright-free original implementation.
 *
 * Builds deterministic, pre-authored TeamRoster2026 rosters (players, coaching
 * staffs, defensive identities, and stadiums) for every team across all eras
 * without random procedural generation. Includes copyright-free Era Icons
 * modeled on classic football archetypes (Lance Tanner #56, Jarvis Reed #80,
 * Tanner Brooks #12, and more).
 */

import { TEAMS } from './teams';
import {
  defaultGear,
  defaultTeamDefensiveIdentity,
  TEAM_DEFENSIVE_IDENTITIES,
  type Archetype,
  type CoachingStaff,
  type DefensiveStyle,
  type HeadCoachType,
  type OffensiveStyle,
  type Position,
  type RatedPlayer,
  type Tempo,
  type TeamRoster2026,
  type TeamDefensiveIdentity,
} from './roster2026';
import {
  ERAS,
  EXPANSION_YEAR,
  getEraYearProfile,
  getEra,
  type EraDefensiveBias,
  type EraConfig,
  type EraId,
} from './eras';
import type { StadiumOverride } from './stadiumOverrides';
import type { FacialHair } from './staffProfile';
import {
  _registerEraCacheInvalidator,
  getEraGlobalOverride,
  getEraTeamOverride,
  isEraTeamActiveOverride,
} from './eraOverrides';

// ============================================================================
// 1. TYPES & DETERMINISTIC INDEX HELPERS
// ============================================================================

export interface DefensiveIdentityProbeInput {
  teamAbbr: string;
  eraId: EraId;
  eraLabel: string;
  eraBias: EraDefensiveBias;
  rosterIdentity?: TeamDefensiveIdentity;
}

const TEAM_INDEX_BY_ABBR: ReadonlyMap<string, number> = new Map(
  TEAMS.map((team, idx) => [team.abbr, idx]),
);

function getTeamIndex(abbr: string): number {
  return TEAM_INDEX_BY_ABBR.get(abbr) ?? 0;
}

function clampN(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

/** Deterministic table picker using an integer stride (no RNG). */
function pickDeterministic<T>(arr: readonly T[], index: number): T {
  const safeIdx = Math.abs(index) % arr.length;
  return arr[safeIdx]!;
}

/** Deterministic weighted selector using an integer cursor (no RNG). */
function pickTopWeighted<K extends string>(
  weights: Partial<Record<K, number>>,
  cursor: number,
  fallback: K,
): K {
  const entries = (Object.entries(weights) as [K, number][])
    .filter(([, w]) => typeof w === 'number' && w > 0)
    .sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return fallback;
  return entries[Math.abs(cursor) % entries.length]![0];
}

// ============================================================================
// 2. STATIC NAME, COLLEGE & COACH TABLES (100% Copyright-Free)
// ============================================================================

const STATIC_FIRST_NAMES: Readonly<Record<EraId, readonly string[]>> = {
  '70s': [
    'Hank', 'Walt', 'Gus', 'Earl', 'Chuck', 'Mel', 'Roy', 'Lenny', 'Sal', 'Frank',
    'Bud', 'Duke', 'Rusty', 'Ray', 'Gene', 'Don', 'Bob', 'Pete', 'Jack', 'Larry',
    'Sonny', 'Merle', 'Woody', 'Clyde', 'Alden', 'Clive', 'Eldon', 'Floyd', 'Harlan', 'Otis',
  ],
  '80s': [
    'Mike', 'Steve', 'Dan', 'Kevin', 'Greg', 'Ronnie', 'Marcus', 'Terry', 'Andre', 'Curtis',
    'Vince', 'Todd', 'Brian', 'Jeff', 'Eric', 'Darryl', 'Anthony', 'Reggie', 'Kenny', 'Craig',
    'Tony', 'Darnell', 'Bennett', 'Dorian', 'Jules', 'Quincy', 'Soren', 'Lance', 'Jarvis', 'Jack',
  ],
  '90s': [
    'Brett', 'Troy', 'Emmitt', 'Barry', 'Devin', 'Junior', 'Shannon', 'Warren', 'Marshall', 'Terrell',
    'Rod', 'Tim', 'Bruce', 'Thurman', 'Andre', 'Cris', 'Isaac', 'Torry', 'Eddie', 'Corey',
    'Derrick', 'Ray', 'Kordell', 'Mark', 'Drew', 'Jake', 'Brad', 'Trent', 'Rich', 'Seth',
  ],
  '00s': [
    'Tanner', 'Preston', 'Evan', 'Raymond', 'Carson', 'Philip', 'Ben', 'Eli', 'Chad', 'Hines',
    'Anquan', 'Larry', 'Reggie', 'Marvin', 'Edgerrin', 'LaDainian', 'Shaun', 'Clinton', 'Tiki', 'Brian',
    'Troy', 'Ed', 'Champ', 'Ronde', 'Derrick', 'Zach', 'Julius', 'Dwight', 'Jason', 'Antonio',
  ],
  '10s': [
    'Cam', 'Russell', 'Andrew', 'Luke', 'Aaron', 'Khalil', 'Von', 'Richard', 'Earl', 'Kam',
    'Julio', 'DeAndre', 'Antonio', 'Odell', 'Rob', 'Travis', 'LeVeon', 'Todd', 'Derrick', 'Patrick',
    'Lamar', 'Josh', 'Deshaun', 'Baker', 'Jalen', 'Tua', 'Justin', 'Joe', 'Kyler', 'Myles',
  ],
  'modern': [
    'Jalen', 'Devin', 'Xavier', 'Jaxon', 'Trey', 'Malik', 'Zion', 'Amari', 'Jayden', 'Caleb',
    'Bryce', 'Marquise', 'Dashawn', 'Isaiah', 'Kaden', 'Mekhi', 'Arden', 'Gideon', 'Hollis', 'Lennox',
    'Merritt', 'Parker', 'Reese', 'Rylan', 'Vaughn', 'Garrett', 'Bijan', 'Puka', 'Sauce', 'Aidan',
  ],
};

const STATIC_LAST_NAMES: readonly string[] = [
  'Ashby', 'Briggs', 'Carson', 'Donovan', 'Easton', 'Fenwick', 'Gaines', 'Hollis', 'Jarvis', 'Kessler',
  'Larkin', 'Mercer', 'Norwood', 'Osborne', 'Prescott', 'Rhodes', 'Slater', 'Trask', 'Vance', 'Whitfield',
  'Brooks', 'Reed', 'Tanner', 'Lannon', 'Palmer', 'Sanders', 'Lucas', 'Dalton', 'Callahan', 'Brennan',
  'Corrigan', 'Vasquez', 'Duquette', 'Falkner', 'Whitmore', 'Rourke', 'Standish', 'Halloran', 'Prentice', 'Ashford',
  'Bellamy', 'Caldwell', 'Dunmore', 'Everett', 'Fairchild', 'Graves', 'Halloway', 'Langford', 'Marston', 'Pemberton',
  'Herrera', 'Delgado', 'Reyes', 'Salinas', 'Cabrera', 'Solberg', 'Haugen', 'Lindberg', 'Faleolo', 'Tuilagi',
  'Adeyemi', 'Okafor', 'Mensah', 'Diallo', 'Osei', 'Freeman', 'Reddick', 'Sampson', 'Frazier', 'Kilgore',
];

const STATIC_COLLEGES: readonly string[] = [
  'Riverdale State', 'Eastern Plains', 'Grand Harbor U', 'Cascade Tech',
  'Lakeshore', 'Summit Valley', 'Old Dominion Poly', 'Blue Ridge State',
  'Ironwood A&M', 'Prairie Central', 'Coastal Union', 'Northgate',
  'Whitfield College', 'Redwood State', 'Millbrook Tech', 'Palmetto Tech',
];

const HC_LAST_NAMES: readonly string[] = [
  'Callahan', 'Brennan', 'Meecham', 'Corrigan', 'Vasquez', 'Osborne', 'Duquette',
  'Falkner', 'Whitmore', 'Rourke', 'Standish', 'Kessler', 'Halloran', 'Prentice',
  'Ashford', 'Bellamy', 'Caldwell', 'Dunmore', 'Everett', 'Fairchild', 'Graves',
  'Halloway', 'Langford', 'Marston', 'Pemberton', 'Quill', 'Rains', 'Sable',
  'Tolliver', 'Underwood', 'Vale', 'Westbrook', 'Yarrow', 'Zeller',
];

// ============================================================================
// 3. REALISTIC ERA-ICON ROSTER ENTRIES (Copyright-Free Generic Legends)
// ============================================================================

export interface EraIconRecord {
  readonly stableId: string;
  readonly displayName: string;
  readonly eraId: EraId;
  readonly minYear: number;
  readonly maxYear: number;
  readonly teamAbbr: string;
  readonly pos: Position;
  readonly num: number;
  readonly ovr: number;
  readonly arch: Archetype;
  readonly role: string;
  readonly age: number;
  readonly height: number;
  readonly weight: number;
  readonly college: string;
  readonly boosts: Partial<RatedPlayer>;
  readonly contract: NonNullable<RatedPlayer['contract']>;
  readonly sourceNote: string;
  readonly contractNote: string;
}

/**
 * Hand-authored Era Icons with realistic ratings, jersey numbers, physicals,
 * and nominal era contracts — using 100% copyright-free generic names:
 *  - Lance Tanner  (#56 NYE OLB) — Lawrence Taylor archetype
 *  - Jarvis Reed   (#80 SF4 WR)  — Jerry Rice archetype
 *  - Tanner Brooks (#12 NEP QB)  — Tom Brady archetype
 *  - Plus iconic 70s, 80s, 90s, 00s, and 10s stars.
 */
export const ERA_ICON_ROSTER: readonly EraIconRecord[] = [
  // ── 1970s Icons ──
  {
    stableId: 'pit-70s-mlb',
    displayName: 'Jack Lannon',
    eraId: '70s',
    minYear: 1970,
    maxYear: 1979,
    teamAbbr: 'PIT',
    pos: 'MLB',
    num: 58,
    ovr: 99,
    arch: 'Run-Stuffing LB',
    role: 'Curtain Middle Enforcer',
    age: 26,
    height: 76,
    weight: 225,
    college: 'Ironwood A&M',
    boosts: { tak: 99, hitPower: 98, playRecognition: 98, awr: 97, str: 92, spd: 88, cov: 90 },
    contract: { totalValue: 1.4, incentiveCap: 1.4, yearsRemaining: 5, expiryYear: 1979, noTradeClause: false, annualBreakdown: [{ year: 1975, cash: 0.28 }] },
    sourceNote: 'Era icon: Pittsburgh #58 middle linebacker enforcer.',
    contractNote: 'Nominal 1970s multi-year contract snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'buf-70s-rb',
    displayName: 'Orville Vance',
    eraId: '70s',
    minYear: 1970,
    maxYear: 1978,
    teamAbbr: 'BUF',
    pos: 'RB',
    num: 32,
    ovr: 98,
    arch: 'Elusive Speedster',
    role: '2,000-Yard Slasher',
    age: 27,
    height: 73,
    weight: 212,
    college: 'Pacific Coastal',
    boosts: { spd: 96, elusiveness: 97, breakTackle: 95, ballCarrying: 96, juke: 96, awr: 94 },
    contract: { totalValue: 1.8, incentiveCap: 1.8, yearsRemaining: 4, expiryYear: 1978, noTradeClause: false, annualBreakdown: [{ year: 1974, cash: 0.45 }] },
    sourceNote: 'Era icon: Buffalo #32 workhorse slasher back.',
    contractNote: 'Nominal 1970s star running back deal; not modern cap-adjusted.',
  },

  // ── 1980s Icons (Lawrence Taylor, Jerry Rice, Joe Montana, Walter Payton archetypes) ──
  {
    stableId: 'nye-80s-olb',
    displayName: 'Lance Tanner',
    eraId: '80s',
    minYear: 1981,
    maxYear: 1993,
    teamAbbr: 'NYE',
    pos: 'OLB',
    num: 56,
    ovr: 99,
    arch: 'Pass-Rushing LB',
    role: 'Revolutionary Edge Terror',
    age: 26,
    height: 75,
    weight: 237,
    college: 'Blue Ridge State',
    boosts: { psr: 99, tak: 97, spd: 94, acc: 96, str: 94, awr: 97, hitPower: 99, breakSack: 97 },
    contract: { totalValue: 6.2, incentiveCap: 6.2, yearsRemaining: 6, expiryYear: 1988, noTradeClause: false, annualBreakdown: [{ year: 1983, cash: 1.03 }] },
    sourceNote: 'Era icon: New York #56 dominant edge-rushing outside linebacker.',
    contractNote: 'Nominal 1983 six-year deal snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'sf4-80s-wr',
    displayName: 'Jarvis Reed',
    eraId: '80s',
    minYear: 1985,
    maxYear: 2000,
    teamAbbr: 'SF4',
    pos: 'WR',
    num: 80,
    ovr: 99,
    arch: 'Route Technician',
    role: 'All-Time Route Technician',
    age: 26,
    height: 74,
    weight: 200,
    college: 'Delta Valley',
    boosts: { rte: 99, cat: 99, release: 98, awr: 99, spectacularCatch: 97, spd: 94, sta: 99 },
    contract: { totalValue: 2.5, incentiveCap: 2.5, yearsRemaining: 6, expiryYear: 1994, noTradeClause: false, annualBreakdown: [{ year: 1988, cash: 0.42 }] },
    sourceNote: 'Era icon: San Francisco #80 precision route technician.',
    contractNote: 'Nominal 1988 six-year contract snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'sf4-80s-qb',
    displayName: 'Jack Mercer',
    eraId: '80s',
    minYear: 1979,
    maxYear: 1992,
    teamAbbr: 'SF4',
    pos: 'QB',
    num: 16,
    ovr: 98,
    arch: 'Field General',
    role: 'Clutch West Coast General',
    age: 29,
    height: 74,
    weight: 200,
    college: 'Lakeshore',
    boosts: { tha: 99, awr: 99, throwUnderPressure: 99, playAction: 96, thp: 91 },
    contract: { totalValue: 13.0, incentiveCap: 13.0, yearsRemaining: 5, expiryYear: 1995, noTradeClause: false, annualBreakdown: [{ year: 1990, cash: 2.6 }] },
    sourceNote: 'Era icon: San Francisco #16 championship field general.',
    contractNote: 'Nominal 1990 five-year extension snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'chi-80s-rb',
    displayName: 'Wesley Palmer',
    eraId: '80s',
    minYear: 1975,
    maxYear: 1987,
    teamAbbr: 'CHI',
    pos: 'RB',
    num: 34,
    ovr: 98,
    arch: 'Workhorse',
    role: 'Complete All-Purpose Back',
    age: 28,
    height: 70,
    weight: 200,
    college: 'Prairie Central',
    boosts: { ballCarrying: 98, breakTackle: 97, stiffArm: 96, elusiveness: 95, cat: 90, str: 91, spd: 94 },
    contract: { totalValue: 3.6, incentiveCap: 3.6, yearsRemaining: 4, expiryYear: 1987, noTradeClause: false, annualBreakdown: [{ year: 1984, cash: 0.9 }] },
    sourceNote: 'Era icon: Chicago #34 complete all-purpose running back.',
    contractNote: 'Nominal mid-1980s contract snapshot; not modern cap-adjusted.',
  },

  // ── 1990s Icons (Jerry Rice peak, Steve Young, Barry Sanders, Shutdown CB archetypes) ──
  {
    stableId: 'sf4-90s-wr',
    displayName: 'Jarvis Reed',
    eraId: '90s',
    minYear: 1990,
    maxYear: 1999,
    teamAbbr: 'SF4',
    pos: 'WR',
    num: 80,
    ovr: 99,
    arch: 'Route Technician',
    role: 'All-Time Route Technician',
    age: 31,
    height: 74,
    weight: 200,
    college: 'Delta Valley',
    boosts: { rte: 99, cat: 99, release: 98, awr: 99, spectacularCatch: 97, spd: 93, sta: 99 },
    contract: { totalValue: 18.0, incentiveCap: 18.0, yearsRemaining: 5, expiryYear: 1998, noTradeClause: false, annualBreakdown: [{ year: 1994, cash: 3.6 }] },
    sourceNote: 'Era icon: San Francisco #80 precision route technician.',
    contractNote: 'Nominal 1994 extension snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'sf4-90s-qb',
    displayName: 'Seth Vance',
    eraId: '90s',
    minYear: 1991,
    maxYear: 1999,
    teamAbbr: 'SF4',
    pos: 'QB',
    num: 8,
    ovr: 97,
    arch: 'Mobile Passer',
    role: 'Left-Handed Dual Threat',
    age: 32,
    height: 74,
    weight: 215,
    college: 'Summit Valley',
    boosts: { tha: 97, thp: 94, throwOnRun: 98, spd: 89, awr: 96, breakSack: 94 },
    contract: { totalValue: 26.5, incentiveCap: 26.5, yearsRemaining: 5, expiryYear: 1998, noTradeClause: false, annualBreakdown: [{ year: 1993, cash: 5.3 }] },
    sourceNote: 'Era icon: San Francisco #8 dual-threat quarterback.',
    contractNote: 'Nominal 1993 extension snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'det-90s-rb',
    displayName: 'Bryce Sanders',
    eraId: '90s',
    minYear: 1990,
    maxYear: 1998,
    teamAbbr: 'DET',
    pos: 'RB',
    num: 20,
    ovr: 99,
    arch: 'Elusive',
    role: 'Ankle-Breaking Open-Field Wizard',
    age: 26,
    height: 68,
    weight: 200,
    college: 'Heartland U',
    boosts: { juke: 99, changeOfDirection: 99, elusiveness: 99, spd: 97, acc: 99, ballCarrying: 96 },
    contract: { totalValue: 34.5, incentiveCap: 34.5, yearsRemaining: 6, expiryYear: 2002, noTradeClause: false, annualBreakdown: [{ year: 1997, cash: 5.75 }] },
    sourceNote: 'Era icon: Detroit #20 elusive open-field running back.',
    contractNote: 'Nominal 1997 extension snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'dal-90s-cb',
    displayName: 'Devin Sanders',
    eraId: '90s',
    minYear: 1990,
    maxYear: 1999,
    teamAbbr: 'DAL',
    pos: 'CB',
    num: 21,
    ovr: 99,
    arch: 'Shutdown Corner',
    role: 'Prime Island Shadow Corner',
    age: 27,
    height: 73,
    weight: 198,
    college: 'Coastal Union',
    boosts: { manCoverage: 99, press: 97, spd: 99, acc: 99, cov: 99, awr: 96 },
    contract: { totalValue: 35.0, incentiveCap: 35.0, yearsRemaining: 7, expiryYear: 2001, noTradeClause: false, annualBreakdown: [{ year: 1995, cash: 5.0 }] },
    sourceNote: 'Era icon: Dallas #21 shutdown cornerback.',
    contractNote: 'Nominal 1995 seven-year contract snapshot; not modern cap-adjusted.',
  },

  // ── 2000s Icons (Tom Brady, Peyton Manning, Ray Lewis, Eli Manning archetypes) ──
  {
    stableId: 'nep-00s-qb',
    displayName: 'Tanner Brooks',
    eraId: '00s',
    minYear: 2000,
    maxYear: 2009,
    teamAbbr: 'NEP',
    pos: 'QB',
    num: 12,
    ovr: 99,
    arch: 'Field General',
    role: 'Clutch Championship Field General',
    age: 28,
    height: 76,
    weight: 225,
    college: 'Great Lakes State',
    boosts: { tha: 98, awr: 99, throwUnderPressure: 99, playAction: 97, thp: 92, sta: 97 },
    contract: { totalValue: 60.0, incentiveCap: 60.0, yearsRemaining: 6, expiryYear: 2011, noTradeClause: false, annualBreakdown: [{ year: 2005, cash: 10.0 }] },
    sourceNote: 'Era icon: New England #12 championship quarterback.',
    contractNote: 'Nominal 2005 six-year extension snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'ind-00s-qb',
    displayName: 'Preston Mercer',
    eraId: '00s',
    minYear: 2000,
    maxYear: 2009,
    teamAbbr: 'IND',
    pos: 'QB',
    num: 18,
    ovr: 99,
    arch: 'Field General',
    role: 'No-Huddle Audible Mastermind',
    age: 29,
    height: 77,
    weight: 230,
    college: 'Appalachian A&M',
    boosts: { awr: 99, tha: 99, playAction: 98, throwUnderPressure: 95, thp: 93 },
    contract: { totalValue: 98.0, incentiveCap: 98.0, yearsRemaining: 7, expiryYear: 2010, noTradeClause: false, annualBreakdown: [{ year: 2004, cash: 14.0 }] },
    sourceNote: 'Era icon: Indianapolis #18 pre-snap field general.',
    contractNote: 'Nominal 2004 seven-year contract snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'bal-00s-mlb',
    displayName: 'Raymond Lucas',
    eraId: '00s',
    minYear: 2000,
    maxYear: 2009,
    teamAbbr: 'BAL',
    pos: 'MLB',
    num: 52,
    ovr: 99,
    arch: 'Run-Stuffing LB',
    role: 'Hall of Fame Defensive Captain',
    age: 28,
    height: 73,
    weight: 240,
    college: 'Palmetto Tech',
    boosts: { tak: 99, hitPower: 99, playRecognition: 99, awr: 98, str: 93, spd: 89, cov: 90 },
    contract: { totalValue: 50.0, incentiveCap: 50.0, yearsRemaining: 7, expiryYear: 2008, noTradeClause: false, annualBreakdown: [{ year: 2002, cash: 7.14 }] },
    sourceNote: 'Era icon: Baltimore #52 middle linebacker captain.',
    contractNote: 'Nominal 2002 seven-year contract snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'nye-00s-qb',
    displayName: 'Evan Mercer',
    eraId: '00s',
    minYear: 2004,
    maxYear: 2009,
    teamAbbr: 'NYE',
    pos: 'QB',
    num: 10,
    ovr: 95,
    arch: 'Field General',
    role: 'Two-Time Championship Quarterback',
    age: 27,
    height: 77,
    weight: 218,
    college: 'Riverdale State',
    boosts: { tha: 94, awr: 96, throwUnderPressure: 96, thp: 93, playAction: 91 },
    contract: { totalValue: 97.5, incentiveCap: 97.5, yearsRemaining: 6, expiryYear: 2015, noTradeClause: false, annualBreakdown: [{ year: 2009, cash: 16.25 }] },
    sourceNote: 'Era icon: New York #10 championship quarterback.',
    contractNote: 'Nominal 2009 six-year extension snapshot; not modern cap-adjusted.',
  },

  // ── 2010s Icons (Tom Brady veteran peak & Aaron Donald interior force archetypes) ──
  {
    stableId: 'nep-10s-qb',
    displayName: 'Tanner Brooks',
    eraId: '10s',
    minYear: 2010,
    maxYear: 2019,
    teamAbbr: 'NEP',
    pos: 'QB',
    num: 12,
    ovr: 99,
    arch: 'Field General',
    role: 'Six-Ring Dynasty Quarterback',
    age: 37,
    height: 76,
    weight: 225,
    college: 'Great Lakes State',
    boosts: { tha: 99, awr: 99, throwUnderPressure: 99, playAction: 98, thp: 92, sta: 98 },
    contract: { totalValue: 70.0, incentiveCap: 70.0, yearsRemaining: 4, expiryYear: 2019, noTradeClause: true, annualBreakdown: [{ year: 2016, cash: 17.5 }] },
    sourceNote: 'Era icon: New England #12 dynasty quarterback.',
    contractNote: 'Nominal 2016 extension snapshot; not modern cap-adjusted.',
  },
  {
    stableId: 'lar-10s-dt',
    displayName: 'Aaron Dalton',
    eraId: '10s',
    minYear: 2014,
    maxYear: 2019,
    teamAbbr: 'LAR',
    pos: 'DT',
    num: 99,
    ovr: 99,
    arch: 'Pass Rusher',
    role: 'Gap-Shooting Interior Wrecking Ball',
    age: 27,
    height: 73,
    weight: 280,
    college: 'Ironwood A&M',
    boosts: { psr: 99, powerMoves: 98, finesseMoves: 97, str: 97, spd: 86, awr: 98, tak: 96 },
    contract: { totalValue: 135.0, incentiveCap: 135.0, yearsRemaining: 6, expiryYear: 2024, noTradeClause: false, annualBreakdown: [{ year: 2018, cash: 22.5 }] },
    sourceNote: 'Era icon: Los Angeles #99 interior defensive tackle.',
    contractNote: 'Nominal 2018 six-year extension snapshot; not modern cap-adjusted.',
  },
];

// ============================================================================
// 4. STATIC ROSTER DEPTH CHART TEMPLATE & POSITION METRICS
// ============================================================================

const ROSTER_TEMPLATE: ReadonlyArray<{ pos: Position; count: number }> = [
  { pos: 'QB', count: 3 }, { pos: 'RB', count: 4 }, { pos: 'FB', count: 1 },
  { pos: 'WR', count: 6 }, { pos: 'TE', count: 3 },
  { pos: 'LT', count: 2 }, { pos: 'LG', count: 2 }, { pos: 'C', count: 2 },
  { pos: 'RG', count: 2 }, { pos: 'RT', count: 2 },
  { pos: 'LE', count: 3 }, { pos: 'DT', count: 3 }, { pos: 'RE', count: 3 },
  { pos: 'EDGE', count: 3 },
  { pos: 'MLB', count: 3 }, { pos: 'OLB', count: 3 }, { pos: 'LB', count: 3 },
  { pos: 'CB', count: 5 }, { pos: 'FS', count: 2 }, { pos: 'SS', count: 2 },
  { pos: 'K', count: 1 }, { pos: 'P', count: 1 },
];

const POSITION_ARCHETYPES: Readonly<Record<Position, readonly Archetype[]>> = {
  QB:   ['Field General', 'Gunslinger', 'Mobile Passer', 'Scrambler', 'Veteran', 'Game_Manager'],
  RB:   ['Workhorse', 'Power', 'Elusive', 'Receiving', 'Elusive Speedster'],
  FB:   ['Power', 'Receiving'],
  WR:   ['Route Technician', 'Deep Threat', 'Slot', 'Possession', 'YAC Specialist'],
  TE:   ['Vertical', 'Blocking', 'Receiving'],
  LT:   ['Pass Protector', 'Run Blocker', 'Athletic'],
  LG:   ['Run Blocker', 'Pass Protector', 'Athletic'],
  C:    ['Pass Protector', 'Run Blocker', 'Athletic'],
  RG:   ['Run Blocker', 'Pass Protector', 'Athletic'],
  RT:   ['Pass Protector', 'Run Blocker', 'Athletic'],
  LE:   ['Pass Rusher', 'Run Stopper', 'Hybrid'],
  DT:   ['Run Stopper', 'Pass Rusher', 'Nose Tackle', 'Hybrid'],
  RE:   ['Pass Rusher', 'Run Stopper', 'Hybrid'],
  EDGE: ['Pass Rusher', 'Hybrid', 'Run Stopper'],
  MLB:  ['Run-Stuffing LB', 'Coverage LB', 'Hybrid'],
  OLB:  ['Pass-Rushing LB', 'Versatile Coverage LB', 'Hybrid'],
  LB:   ['Run-Stuffing LB', 'Coverage LB', 'Pass-Rushing LB'],
  CB:   ['Shutdown Corner', 'Man Coverage Corner', 'Zone Specialist'],
  FS:   ['Playmaking Safety', 'Coverage Safety', 'Ball Hawk'],
  SS:   ['Run-Stuffing Safety', 'Hybrid Safety', 'Blitzing Safety'],
  K:    ['Accuracy', 'Power Leg', 'Directional'],
  P:    ['Power Leg', 'Directional', 'Accuracy'],
};

const STATIC_POSITION_BODY: Readonly<Record<Position, { height: number; weight: number }>> = {
  QB:   { height: 75, weight: 220 },
  RB:   { height: 71, weight: 212 },
  FB:   { height: 72, weight: 245 },
  WR:   { height: 73, weight: 198 },
  TE:   { height: 77, weight: 254 },
  LT:   { height: 78, weight: 315 },
  LG:   { height: 76, weight: 312 },
  C:    { height: 75, weight: 302 },
  RG:   { height: 76, weight: 312 },
  RT:   { height: 78, weight: 318 },
  LE:   { height: 76, weight: 268 },
  DT:   { height: 75, weight: 308 },
  RE:   { height: 76, weight: 268 },
  EDGE: { height: 76, weight: 255 },
  MLB:  { height: 74, weight: 240 },
  OLB:  { height: 75, weight: 242 },
  LB:   { height: 74, weight: 238 },
  CB:   { height: 71, weight: 194 },
  FS:   { height: 72, weight: 204 },
  SS:   { height: 73, weight: 212 },
  K:    { height: 72, weight: 196 },
  P:    { height: 74, weight: 205 },
};

const STATIC_JERSEY_POOLS: Readonly<Record<Position, readonly number[]>> = {
  QB:   [12, 7, 16, 8, 10, 14, 9, 11, 15, 4, 17, 18],
  RB:   [22, 34, 28, 32, 20, 25, 30, 33, 27, 44, 26, 35],
  FB:   [40, 44, 42, 36, 45, 38],
  WR:   [80, 88, 84, 81, 11, 19, 82, 85, 17, 13, 83, 89],
  TE:   [87, 86, 89, 48, 82, 85, 49, 83],
  LT:   [71, 75, 72, 76, 70, 78],
  LG:   [64, 66, 61, 68, 63, 67],
  C:    [53, 55, 62, 60, 51, 65],
  RG:   [65, 69, 63, 67, 62, 73],
  RT:   [74, 77, 79, 73, 70, 76],
  LE:   [91, 93, 72, 95, 78, 90],
  DT:   [97, 99, 75, 92, 94, 79],
  RE:   [94, 96, 77, 98, 90, 92],
  EDGE: [55, 90, 58, 92, 51, 97],
  MLB:  [52, 54, 50, 58, 59, 57],
  OLB:  [56, 51, 57, 53, 59, 95],
  LB:   [50, 54, 58, 47, 51, 55],
  CB:   [21, 24, 29, 23, 31, 27, 36, 38],
  FS:   [20, 29, 32, 39, 26, 31],
  SS:   [37, 41, 43, 25, 30, 42],
  K:    [3, 4, 2, 6, 1, 5],
  P:    [9, 5, 1, 8, 6, 13],
};

function posSpeedBias(pos: Position): number {
  if (['WR', 'CB', 'RB', 'FS'].includes(pos)) return 8;
  if (['SS', 'OLB', 'TE'].includes(pos)) return 2;
  if (['LT', 'LG', 'C', 'RG', 'RT', 'DT'].includes(pos)) return -18;
  return 0;
}

function posStrengthBias(pos: Position): number {
  if (['LT', 'LG', 'C', 'RG', 'RT', 'DT', 'LE', 'RE', 'EDGE'].includes(pos)) return 15;
  if (['MLB', 'OLB', 'FB', 'LB'].includes(pos)) return 6;
  if (['WR', 'CB', 'FS', 'SS'].includes(pos)) return -10;
  return 0;
}

function eraPositionAdjust(pos: Position, era: EraConfig): number {
  const { passBonus, rushMult, defenseBonus } = era.ratingMods;
  if (pos === 'QB') return Math.round(passBonus * 0.5);
  if (pos === 'WR' || pos === 'TE') return Math.round(passBonus * 0.35);
  if (['RB', 'FB', 'LT', 'LG', 'C', 'RG', 'RT'].includes(pos)) return Math.round((rushMult - 1) * 40);
  if (['LE', 'DT', 'RE', 'EDGE', 'MLB', 'OLB', 'LB'].includes(pos)) return Math.round(defenseBonus * 0.4);
  if (['CB', 'FS', 'SS'].includes(pos)) return Math.round(defenseBonus * 0.25 - passBonus * 0.15);
  return 0;
}

// ============================================================================
// 5. STATIC PLAYER & CONTRACT BUILDERS (Zero Randomness)
// ============================================================================

const ERA_HAIR_TABLE: Readonly<Record<EraId, readonly number[]>> = {
  '70s':    [7, 24, 5, 6, 3, 4, 0, 19],
  '80s':    [19, 14, 7, 2, 24, 3, 5, 8],
  '90s':    [1, 17, 14, 10, 5, 15, 9, 19],
  '00s':    [15, 10, 1, 9, 17, 18, 11, 21],
  '10s':    [17, 20, 21, 22, 9, 1, 23, 15],
  'modern': [17, 21, 22, 23, 9, 1, 15, 10],
};

const ERA_FACIAL_TABLE: Readonly<Record<EraId, readonly FacialHair[]>> = {
  '70s':    ['mustache', 'fu_manchu', 'anchor_beard', 'beard', 'none', 'stubble'],
  '80s':    ['mustache', 'pencil_stache', 'goatee', 'none', 'stubble', 'fu_manchu'],
  '90s':    ['goatee', 'none', 'stubble', 'boxed_beard', 'mustache', 'chinstrap'],
  '00s':    ['chinstrap', 'goatee', 'stubble', 'none', 'boxed_beard', 'light_stubble'],
  '10s':    ['beard', 'veteran_beard', 'boxed_beard', 'stubble', 'none', 'light_stubble'],
  'modern': ['beard', 'boxed_beard', 'stubble', 'light_stubble', 'none', 'goatee'],
};

const HAIR_COLORS = [
  'black', 'dark_brown', 'brown', 'light_brown', 'blonde', 'red', 'auburn', 'gray',
] as const;

function buildStaticContract(
  ovr: number,
  eraId: EraId,
  year: number,
  slotIndex: number,
): NonNullable<RatedPlayer['contract']> {
  const eraScale: Record<EraId, number> = {
    '70s': 0.04,
    '80s': 0.12,
    '90s': 0.35,
    '00s': 0.65,
    '10s': 0.85,
    'modern': 1.0,
  };
  const baseAnnual =
    ovr >= 90 ? 18.0 :
    ovr >= 82 ? 10.0 :
    ovr >= 74 ? 4.5 :
    ovr >= 66 ? 1.8 : 0.9;

  const annualCash = Math.max(0.05, Number((baseAnnual * eraScale[eraId]).toFixed(2)));
  const yearsRemaining = (slotIndex % 4) + 1;
  const totalValue = Number((annualCash * yearsRemaining).toFixed(2));

  return {
    totalValue,
    incentiveCap: totalValue,
    yearsRemaining,
    expiryYear: year + yearsRemaining,
    noTradeClause: ovr >= 93,
    annualBreakdown: Array.from({ length: yearsRemaining }, (_, i) => ({
      year: year + i,
      cash: annualCash,
    })),
  };
}

function claimUniqueNumber(pos: Position, cursor: number, usedNums: Set<number>): number {
  const pool = STATIC_JERSEY_POOLS[pos];
  for (let offset = 0; offset < pool.length; offset++) {
    const candidate = pool[(cursor + offset) % pool.length]!;
    if (!usedNums.has(candidate)) {
      usedNums.add(candidate);
      return candidate;
    }
  }
  for (let num = 1; num <= 99; num++) {
    if (!usedNums.has(num)) {
      usedNums.add(num);
      return num;
    }
  }
  return 99;
}

function claimUniqueName(
  eraId: EraId,
  cursor: number,
  usedFullNames: Set<string>,
): string {
  const firstPool = STATIC_FIRST_NAMES[eraId];
  for (let step = 0; step < firstPool.length * STATIC_LAST_NAMES.length; step++) {
    const first = firstPool[(cursor + step) % firstPool.length]!;
    const last = STATIC_LAST_NAMES[(cursor * 7 + step) % STATIC_LAST_NAMES.length]!;
    const full = `${first} ${last}`;
    if (!usedFullNames.has(full)) {
      usedFullNames.add(full);
      return full;
    }
  }
  return `Player ${cursor + 1}`;
}

function buildStaticRosterPlayer(
  pos: Position,
  rank: number,
  slotIndex: number,
  teamIndex: number,
  era: EraConfig,
  active: boolean,
  usedNums: Set<number>,
  usedFullNames: Set<string>,
  year: number,
  abbr: string,
): RatedPlayer {
  const cursor = teamIndex * 61 + slotIndex * 13 + rank * 5;
  const archPool = POSITION_ARCHETYPES[pos];
  const arch = archPool[(teamIndex + rank) % archPool.length]!;

  // Deterministic depth-chart rating curve by rank & team tier
  const rankBase = rank === 0 ? 84 : rank === 1 ? 74 : rank === 2 ? 66 : 58;
  const teamVariance = ((teamIndex + slotIndex) % 9) - 4; // -4 to +4
  let ovr = rankBase + teamVariance + eraPositionAdjust(pos, era);
  if (!active) ovr -= 10;
  ovr = clampN(ovr, 42, 95);

  const name = claimUniqueName(era.id, cursor, usedFullNames);
  const num = claimUniqueNumber(pos, cursor, usedNums);
  const baseBody = STATIC_POSITION_BODY[pos];
  const height = baseBody.height + ((cursor % 3) - 1);
  const weight = baseBody.weight + (((cursor * 3) % 15) - 7);

  const spd = clampN(ovr + posSpeedBias(pos) + ((cursor % 7) - 3), 35, 98);
  const str = clampN(ovr + posStrengthBias(pos) + (((cursor + 2) % 7) - 3), 35, 98);
  const agi = clampN(ovr + (((cursor + 4) % 7) - 3), 35, 98);
  const awr = clampN(ovr + (rank === 0 ? 2 : -3), 40, 98);

  const age = 22 + ((cursor + rank * 2) % 11);
  const experience_years = clampN(age - 22, 0, 15);
  const draftYear = clampN(year - experience_years, era.startYear - 3, year);
  const draftRound =
    ovr >= 86 ? 1 :
    ovr >= 78 ? 2 :
    ovr >= 72 ? 3 :
    ovr >= 66 ? 5 : 7;
  const draftPick = clampN((draftRound - 1) * 32 + (teamIndex % 32) + 1, 1, 256);

  const hairPool = ERA_HAIR_TABLE[era.id];
  const facialPool = ERA_FACIAL_TABLE[era.id];

  const player: RatedPlayer = {
    num,
    name,
    pos,
    ovr,
    arch,
    age,
    experience_years,
    draftYear,
    draftRound,
    draftPick,
    draftTeam: abbr,
    college: pickDeterministic(STATIC_COLLEGES, cursor),
    height,
    weight,
    spd,
    acc: clampN(spd + ((cursor % 3) - 1), 35, 98),
    agi,
    str,
    awr,
    sta: clampN(ovr + 2, 45, 98),
    potential: clampN(ovr + Math.max(0, 27 - age), 45, 98),
    contract: buildStaticContract(ovr, era.id, year, slotIndex),
    gear: defaultGear(),
    skinTone: cursor % 8,
    faceIdx: (cursor * 3) % 8,
    hairIdx: pickDeterministic(hairPool, cursor),
    hairColor: pickDeterministic(HAIR_COLORS, cursor),
    facialHair: pickDeterministic(facialPool, cursor),
  };

  if (pos === 'QB') {
    player.thp = clampN(ovr + era.ratingMods.passBonus * 0.5 + 2, 40, 98);
    player.tha = clampN(ovr + era.ratingMods.passBonus * 0.7 + 2, 40, 98);
  }
  if (['WR', 'TE', 'RB', 'FB'].includes(pos)) {
    player.cat = clampN(ovr + 1, 40, 98);
    player.rte = clampN(ovr + 1, 40, 98);
  }
  if (['LT', 'LG', 'C', 'RG', 'RT'].includes(pos)) {
    player.pbp = clampN(ovr + 1, 40, 98);
    player.rbp = clampN(ovr + 1, 40, 98);
  }
  if (['LE', 'DT', 'RE', 'EDGE', 'MLB', 'OLB', 'LB'].includes(pos)) {
    player.tak = clampN(ovr + 2, 40, 98);
    player.psr = clampN(ovr + 1, 40, 98);
    player.cov = clampN(ovr - 4, 40, 95);
  }
  if (['CB', 'FS', 'SS'].includes(pos)) {
    player.cov = clampN(ovr + 2, 40, 98);
    player.tak = clampN(ovr - 2, 40, 95);
    if (pos === 'FS' || pos === 'SS') {
      player.psr = clampN(ovr - 6, 35, 92);
    }
  }
  if (pos === 'K' || pos === 'P') {
    player.kpw = clampN(ovr + 3, 50, 98);
    player.kac = clampN(ovr + era.ratingMods.kickingAccuracyBonus, 45, 98);
  }

  return player;
}

/**
 * Applies static Era Icons (Lance Tanner #56, Jarvis Reed #80, Tanner Brooks #12,
 * etc.) onto their franchise roster while resolving any jersey number collision.
 */
function applyEraIconsToRoster(
  eraId: EraId,
  abbr: string,
  year: number,
  players: RatedPlayer[],
): void {
  for (const record of ERA_ICON_ROSTER) {
    if (
      record.eraId !== eraId ||
      record.teamAbbr !== abbr ||
      year < record.minYear ||
      year > record.maxYear
    ) {
      continue;
    }

    const candidates = players
      .filter(p => p.pos === record.pos && !p.historicalIdentity)
      .sort((a, b) => b.ovr - a.ovr);
    const target = candidates[0];
    if (!target) continue;

    // Resolve jersey number collision deterministically if another teammate wears record.num
    const usedNums = new Set(players.map(p => p.num));
    const collider = players.find(p => p !== target && p.num === record.num);
    usedNums.delete(target.num);
    if (collider) {
      usedNums.delete(collider.num);
      usedNums.add(record.num);
      collider.num = claimUniqueNumber(collider.pos, 0, usedNums);
    }

    target.num = record.num;
    target.name = record.displayName;
    target.arch = record.arch;
    target.role = record.role;
    target.age = record.age;
    target.experience_years = Math.max(1, record.age - 22);
    target.height = record.height;
    target.weight = record.weight;
    target.college = record.college;
    target.ovr = record.ovr;
    target.potential = Math.max(target.potential ?? 0, record.ovr);
    target.contract = {
      ...record.contract,
      annualBreakdown: record.contract.annualBreakdown.map(line => ({ ...line })),
    };
    target.historicalIdentity = {
      stableId: record.stableId,
      eraId: record.eraId,
      sourceNote: record.sourceNote,
      contractNote: record.contractNote,
    };

    for (const [key, value] of Object.entries(record.boosts)) {
      (target as unknown as Record<string, unknown>)[key] =
        typeof value === 'number' ? clampN(value, 0, 99) : value;
    }
  }
}

// ============================================================================
// 6. STATIC COACHING STAFF, DEFENSIVE IDENTITY & STADIUM BUILDERS
// ============================================================================

const HC_ARCHETYPES: readonly HeadCoachType[] = [
  'Offensive-minded', 'Defensive-minded', 'Balanced', 'Aggressive', 'Conservative',
];

const HC_HAIR_COLORS = [
  'black', 'brown', 'blonde', 'red', 'auburn', 'gray', 'white', 'bald',
] as const;

function buildStaticCoachingStaff(era: EraConfig, teamIndex: number): CoachingStaff {
  const off = pickTopWeighted<OffensiveStyle>(era.styleBias.off, teamIndex, 'Balanced');
  const def = pickTopWeighted<DefensiveStyle>(era.styleBias.def, teamIndex, 'Zone Coverage');
  const tempo = pickTopWeighted<Tempo>(era.styleBias.tempo, teamIndex, 'Average');
  const hcType = pickDeterministic(HC_ARCHETYPES, teamIndex);

  const firstPool = STATIC_FIRST_NAMES[era.id];
  const makeCoachName = (offset: number) => {
    const first = pickDeterministic(firstPool, teamIndex * 3 + offset);
    const last = pickDeterministic(HC_LAST_NAMES, teamIndex * 5 + offset * 7);
    return `${first} ${last}`;
  };

  return {
    hc: makeCoachName(0),
    hcType,
    hcAggressiveness: 55 + ((teamIndex * 7) % 30),
    clockMgmt: 58 + ((teamIndex * 5) % 28),
    riskTolerance: 50 + ((teamIndex * 11) % 35),
    playerDevelopment: 60 + ((teamIndex * 3) % 25),
    gameAdjustment: 60 + ((teamIndex * 9) % 25),
    off,
    def,
    tempo,
    fourthDownAggression: era.id === '70s' || era.id === '80s' ? 35 : 55 + (teamIndex % 20),
    ocName: makeCoachName(1),
    ocAggressiveness: 55 + ((teamIndex * 4) % 30),
    dcName: makeCoachName(2),
    dcAggressiveness: 55 + ((teamIndex * 6) % 30),
    stcName: makeCoachName(3),
    stcAggressiveness: 55 + ((teamIndex * 8) % 25),
    hcSkinTone: teamIndex % 8,
    hcFaceIdx: (teamIndex * 3) % 8,
    hcHairIdx: (teamIndex * 5) % 26,
    hcHairColor: pickDeterministic(HC_HAIR_COLORS, teamIndex),
    notes: `${era.label} staff — ${off} offense, ${def} defense, ${tempo.toLowerCase()} tempo.`,
  };
}

const DEFENSIVE_IDENTITY_SHELLS = ['single_high', 'two_high', 'quarters', 'zero'] as const;

type EraDefensiveIdentityOverride = NonNullable<ReturnType<typeof getEraTeamOverride>['defensiveIdentity']>;

function buildTeamDefensiveIdentity(
  abbr: string,
  active: boolean,
  override?: EraDefensiveIdentityOverride,
): TeamDefensiveIdentity {
  const source = active && TEAM_DEFENSIVE_IDENTITIES[abbr]
    ? TEAM_DEFENSIVE_IDENTITIES[abbr]
    : defaultTeamDefensiveIdentity(abbr);
  const preferredShells = { ...source.preferredShells, ...(override?.preferredShells ?? {}) };
  const preferredCalls = { ...(source.preferredCalls ?? {}), ...(override?.preferredCalls ?? {}) };

  const numberInRange = (value: unknown, fallback: number, lo: number, hi: number): number => {
    const numeric = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
    return Math.max(lo, Math.min(hi, numeric));
  };

  return {
    ...source,
    ...override,
    preferredShells: Object.fromEntries(
      DEFENSIVE_IDENTITY_SHELLS.map(shell => [
        shell,
        numberInRange(preferredShells[shell], source.preferredShells[shell] ?? 1, 0.25, 2.2),
      ]),
    ) as TeamDefensiveIdentity['preferredShells'],
    pressureBias: numberInRange(override?.pressureBias, source.pressureBias, -1, 1),
    runCommitment: numberInRange(override?.runCommitment, source.runCommitment, -1, 1),
    disguise: numberInRange(override?.disguise, source.disguise, 0, 1),
    adjustmentSpeed: numberInRange(override?.adjustmentSpeed, source.adjustmentSpeed, 0, 1),
    preferredCalls: Object.fromEntries(
      Object.entries(preferredCalls).map(([call, weight]) => [
        call,
        numberInRange(weight, 1, 0.25, 2.2),
      ]),
    ),
  };
}

const STADIUM_SUFFIXES = [
  'Memorial Stadium', 'Municipal Field', 'Coliseum', 'Community Stadium',
  'Civic Arena', 'County Stadium', 'Gridiron Park',
] as const;

const STADIUM_ICONIC_WORDS = [
  'Colosseum', 'Dome', 'Arena', 'Fieldhouse', 'Yard', 'Bowl', 'Grounds', 'Complex',
] as const;

const STADIUM_QUALIFIERS = [
  'State', 'Metro', 'Central', 'Downtown', 'Riverside', 'Harbor', 'National',
] as const;

function buildStaticStadiumBase(abbr: string, year: number, era: EraConfig): StadiumOverride {
  const teamIndex = getTeamIndex(abbr);
  const team = TEAMS[teamIndex];
  const teamOv = era.teamOverrides[abbr];
  const city = teamOv?.city ?? team?.city ?? abbr;
  const teamName = teamOv?.name ?? team?.name ?? abbr;

  const domeCutoff = Math.round(era.stadiumBias.domeChance * 32);
  const turfCutoff = Math.round(era.stadiumBias.turfChance * 32);
  const domed = (teamIndex % 32) < domeCutoff;
  const roofType: StadiumOverride['roofType'] = domed
    ? (teamIndex % 2 === 0 ? 'closed' : 'retractable')
    : 'open';
  const surface: StadiumOverride['surface'] = domed
    ? 'turf'
    : ((teamIndex * 3) % 32) < turfCutoff ? 'turf' : 'grass';

  const capacityOffset = ((teamIndex % 9) - 4) * 1500;
  const capacity = clampN(era.stadiumBias.avgCapacityBase + capacityOffset, 42000, 88000);
  const founded = Math.max(1920, year - (10 + (teamIndex % 25)));
  const championships = teamIndex % 3;

  const name = teamIndex % 2 === 0
    ? `${city} ${pickDeterministic(STADIUM_SUFFIXES, teamIndex)}`
    : `${teamName} ${pickDeterministic(STADIUM_QUALIFIERS, teamIndex)} ${pickDeterministic(STADIUM_ICONIC_WORDS, teamIndex)}`;

  return { name, capacity, surface, roofType, founded, championships };
}

// ============================================================================
// 7. ACTIVE-TEAM RESOLUTION
// ============================================================================

function foundingOrder(): string[] {
  return TEAMS
    .map((t, idx) => ({ abbr: t.abbr, idx, year: EXPANSION_YEAR[t.abbr] ?? 0 }))
    .sort((a, b) => (a.year - b.year) || (a.idx - b.idx))
    .map(x => x.abbr);
}

function countAdjustedActiveAbbrs(year: number, targetCount: number): Set<string> {
  const order = foundingOrder();
  const naturalSet = new Set(getEraYearProfile('modern', year).historicalTeamAbbrs);
  const natural = order.filter(a => naturalSet.has(a));
  const clamped = Math.max(1, Math.min(32, Math.round(targetCount)));
  if (clamped === natural.length) return new Set(natural);
  if (clamped < natural.length) return new Set(natural.slice(0, clamped));
  const extra = order.filter(a => !naturalSet.has(a)).slice(0, clamped - natural.length);
  return new Set([...natural, ...extra]);
}

export function isTeamActiveForEra(eraId: EraId, abbr: string, year: number): boolean {
  const ov = isEraTeamActiveOverride(eraId, abbr);
  if (ov !== undefined) return ov;
  const g = getEraGlobalOverride(eraId).teamCount;
  if (g === undefined) {
    return getEraYearProfile(eraId, year).historicalTeamAbbrs.includes(abbr);
  }
  return countAdjustedActiveAbbrs(year, g).has(abbr);
}

export function activeTeamCountForEra(eraId: EraId, year: number): number {
  return TEAMS.filter(t => isTeamActiveForEra(eraId, t.abbr, year)).length;
}

// ============================================================================
// 8. BOUNDED CACHES & PUBLIC ROSTER LOOKUP API
// ============================================================================

const MAX_CACHE_ENTRIES = 512;
const _rosterCache = new Map<string, TeamRoster2026>();
const _leagueCache = new Map<string, Record<string, TeamRoster2026>>();
const _stadiumCache = new Map<string, StadiumOverride>();

function setBoundedCache<V>(cache: Map<string, V>, key: string, value: V): void {
  if (cache.size >= MAX_CACHE_ENTRIES && !cache.has(key)) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(key, value);
}

const BANNED_PATCH_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function safeAssign<T extends object>(target: T, patch: Record<string, unknown>): void {
  for (const [key, value] of Object.entries(patch)) {
    if (BANNED_PATCH_KEYS.has(key) || value === undefined) continue;
    (target as Record<string, unknown>)[key] = value;
  }
}

function applyEraOverridesToRoster(eraId: EraId, abbr: string, roster: TeamRoster2026): void {
  const ov = getEraTeamOverride(eraId, abbr);
  if (ov.coaching) safeAssign(roster.coaching, ov.coaching as unknown as Record<string, unknown>);
  if (ov.players) {
    for (const [pk, patch] of Object.entries(ov.players)) {
      const [numStr, pos] = pk.split('|');
      const num = Number(numStr);
      const baseNum = ov.playerBaseNums?.[pk];
      const p = roster.players.find(
        pl => pl.pos === pos && (baseNum !== undefined ? pl.num === baseNum : pl.num === num),
      );
      if (p && patch) {
        safeAssign(p, patch as unknown as Record<string, unknown>);
        p.num = num;
      }
    }
  }
}

/** Build (or fetch cached) the static roster for one team in a given era/year. */
export function buildEraTeamRoster(abbr: string, year: number, eraId: EraId): TeamRoster2026 {
  const key = `${eraId}|${year}|${abbr}`;
  const cached = _rosterCache.get(key);
  if (cached) return cached;

  const era = getEra(eraId);
  const teamIndex = getTeamIndex(abbr);
  const team = TEAMS[teamIndex];
  const active = isTeamActiveForEra(eraId, abbr, year);

  const usedNums = new Set<number>();
  const usedFullNames = new Set<string>();
  const players: RatedPlayer[] = [];

  let slotIndex = 0;
  for (const { pos, count } of ROSTER_TEMPLATE) {
    for (let rank = 0; rank < count; rank++) {
      players.push(
        buildStaticRosterPlayer(
          pos,
          rank,
          slotIndex,
          teamIndex,
          era,
          active,
          usedNums,
          usedFullNames,
          year,
          abbr,
        ),
      );
      slotIndex++;
    }
  }

  if (active) {
    applyEraIconsToRoster(eraId, abbr, year, players);
  }

  const coaching = buildStaticCoachingStaff(era, teamIndex);
  const teamOv = era.teamOverrides[abbr];
  const roster: TeamRoster2026 = {
    abbr,
    team: `${teamOv?.city ?? team?.city ?? abbr} ${teamOv?.name ?? team?.name ?? abbr}`,
    coaching,
    players,
    defensiveIdentity: buildTeamDefensiveIdentity(
      abbr,
      active,
      getEraTeamOverride(eraId, abbr).defensiveIdentity,
    ),
  };

  applyEraOverridesToRoster(eraId, abbr, roster);
  setBoundedCache(_rosterCache, key, roster);
  return roster;
}

/** Alias kept for backwards compatibility with existing callers. */
export const generateEraTeamRoster = buildEraTeamRoster;

/** Build (or fetch cached) the full 32-team static roster DB for one era/year. */
export function getEraLeagueRosters(eraId: EraId, year: number): Record<string, TeamRoster2026> {
  const key = `${eraId}|${year}`;
  const cached = _leagueCache.get(key);
  if (cached) return cached;

  const db: Record<string, TeamRoster2026> = {};
  for (const t of TEAMS) {
    db[t.abbr] = buildEraTeamRoster(t.abbr, year, eraId);
  }
  setBoundedCache(_leagueCache, key, db);
  return db;
}

export interface EraDefensiveIdentityProbeMatrixOptions {
  eraIds?: readonly EraId[];
  teamAbbrs?: readonly string[];
  yearByEra?: Partial<Record<EraId, number>>;
}

export function getEraDefensiveIdentityProbeMatrix(
  options: EraDefensiveIdentityProbeMatrixOptions = {},
): DefensiveIdentityProbeInput[] {
  const eraIds = options.eraIds ?? ERAS.map(era => era.id);
  const teamAbbrs = options.teamAbbrs ?? TEAMS.map(team => team.abbr);
  const rows: DefensiveIdentityProbeInput[] = [];

  for (const eraId of eraIds) {
    const era = getEra(eraId);
    const year = options.yearByEra?.[eraId] ?? era.startYear;
    const league = getEraLeagueRosters(eraId, year);
    for (const teamAbbr of teamAbbrs) {
      const roster = league[teamAbbr] ?? buildEraTeamRoster(teamAbbr, year, eraId);
      rows.push({
        teamAbbr,
        eraId,
        eraLabel: era.label,
        eraBias: era.defenseBias,
        rosterIdentity: roster.defensiveIdentity,
      });
    }
  }
  return rows;
}

/** Build (or fetch cached) a static stadium profile for one team in one era/year. */
export function getEraStadium(abbr: string, year: number, eraId: EraId): StadiumOverride {
  const key = `${eraId}|${year}|${abbr}`;
  const cached = _stadiumCache.get(key);
  if (cached) return cached;

  const era = getEra(eraId);
  const base = buildStaticStadiumBase(abbr, year, era);
  const ov = getEraTeamOverride(eraId, abbr).stadium;
  const merged = { ...base, ...(ov ?? {}) };
  setBoundedCache(_stadiumCache, key, merged);
  return merged;
}

/** Bust cached era data (called automatically after editor overrides change). */
export function invalidateEraDataCache(eraId?: EraId): void {
  if (!eraId) {
    _rosterCache.clear();
    _leagueCache.clear();
    _stadiumCache.clear();
    return;
  }
  const prefix = `${eraId}|`;
  for (const k of Array.from(_rosterCache.keys())) {
    if (k.startsWith(prefix)) _rosterCache.delete(k);
  }
  for (const k of Array.from(_leagueCache.keys())) {
    if (k.startsWith(prefix)) _leagueCache.delete(k);
  }
  for (const k of Array.from(_stadiumCache.keys())) {
    if (k.startsWith(`stadium|${prefix}`) || k.startsWith(prefix)) _stadiumCache.delete(k);
  }
}

_registerEraCacheInvalidator(invalidateEraDataCache);
