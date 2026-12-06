// ═══════════════════════════════════════════════════════════════════════════════

// @ts-nocheck
import { SHARED_FIRST_NAMES, SHARED_LAST_NAMES, SHARED_HOMETOWNS } from './identityCatalog';
import { backfillAuthoredDefensiveRatings } from './playerOverrides';
// 2026 NFL CUSTOM-CANON ROSTER DATABASE — TYPE DEFINITIONS
// ═══════════════════════════════════════════════════════════════════════════════
//
// ⚡ QUICK REFERENCE — what lives in this file:
//   [ARCHETYPES]     Position-specific player archetypes
//   [TENDENCIES]     On-field behavioral tags used by the AI engine
//   [POSITIONS]      All valid roster positions
//   [PLAYER]         RatedPlayer — the core player object
//   [CAREER STATS]   Per-season stat line attached to any player
//   [CONTRACT]       Contract details (value, years, guarantees, breakdown)
//   [AWARDS]         Award badges shown on player cards
//   [TENDENCY DETAIL] Advanced numeric scouting ratings
//   [COACHING]       Full coaching staff object (HC + coordinators)
//   [TEAM ROSTER]    Top-level team object (abbr + coaching + players)
//
// ── Canon overrides active in this universe ────────────────────────────────
//   NYG / NYE  → QB Jason Dart,  RB Cam Skattebo
//   TEN        → QB Cam Ward,    WR Wan'Dale Robinson + Carnell Tate
//   LVR        → QB F. Mendoza (R1 #1 pick),  QB2 K. Cousins
//   LAR        → WR Derek Vance  (fictional stand-in for Davante Adams)
//   CIN        → DT Dex Lawton   (fictional stand-in for Dexter Lawrence)
//   BAL        → RB Trey Hickerson
//   IND        → QB D. Jones
//   NOS        → QB Tyler Shough, RB Travis Etienne
//   DEN        → WR J. Waddell   (fictional stand-in for Jaylen Waddle)
//   ATL        → QB T. Tagoa     (fictional stand-in for Tua Tagovailoa)
//   MIA        → QB Malik Donovan (fictional stand-in for Malik Willis)
//   Tyreek Hill → REMOVED — unsigned free agent
// ═══════════════════════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────────────────────
// [ARCHETYPES]
// ─────────────────────────────────────────────────────────────────────────────

export type QBArchetype =
  | 'Scrambler'       // run-first, elusive, designed QB runs
  | 'Dual Threat'     // elite runner AND passer
  | 'Field General'   // cerebral, pre-snap, accurate
  | 'Gunslinger'      // big arm, aggressive, high upside/risk
  | 'Mobile Passer'   // extends plays, occasional scrambles
  | 'Veteran'         // experience-driven, situational savant
  | 'Game_Manager'    // protect the ball, let defense win
  | 'Pocket Passer'
  | 'Elite Adaptive'; // can do everything at elite level

export type RBArchetype =
  | 'Power'            // north-south, break tackles
  | 'Elusive'          // cuts, jukes, wiggle
  | 'Receiving'        // pass-catcher, check-down specialist
  | 'Elusive Speedster'// pure speed + elusiveness
  | 'Power Speedster'
  | 'Receiving Speedster'
  | 'Elusive Power'
  | 'Possession Block'
  | 'Workhorse';       // every-down, high volume back

export type WRArchetype =
  | 'Deep Threat'       // 4.3 speed, vertical routes
  | 'Route Technician'  // crisp breaks, precise route tree
  | 'Slot'              // inside separator, quick release
  | 'Possession'        // contested catches, YAC after contact
  | 'YAC Specialist'   // catches short, runs long
  | 'Vertical Threat'
  | 'Slot Utility'
  | 'Physical Threat'
  | 'Slot Specialist';

export type TEArchetype =
  | 'Vertical'   // seam runner, in-line pass-catcher
  | 'Blocking'   // run-first, FB-type utility
  | 'Receiving'; // every-route TE, mismatch weapon

export type OLArchetype =
  | 'Pass Protector' // anchor, slide, kick-step
  | 'Run Blocker'    // drive, pull, combo blocks
  | 'Athletic'      // versatile, mobile, can do both
  | 'Inline Blocker'
  | 'Power Block';

export type DefArchetype =
  | 'Pass Rusher'          // edge/interior speed + power
  | 'Run Stopper'          // gap control, two-gap, shed blocks
  | 'Ball Hawk'            // interceptions, instincts, range
  | 'Hybrid'               // can play multiple roles
  | 'Disruptor'            // batted balls, disrupts passing lanes
  | 'Playmaking Safety'    // roams deep, creates turnovers
  | 'Run-Stuffing Safety'  // box presence, downhill tackler
  | 'Coverage Safety'      // deep center-field, zone drops
  | 'Press Man'            // jams WRs, tight man coverage
  | 'Versatile Coverage LB'// drops, man, zone
  | 'Run-Stuffing LB'      // fills gaps, takes on blockers
  | 'Pass-Rushing LB'      // edge off linebacker
  | 'Coverage LB'          // drops into zone or man
  | 'Shutdown Corner'      // #1 CB, shuts down elite WRs
  | 'Man Coverage Corner'  // press, trail, bracket
  | 'Nose Tackle'         // massive, two-gap anchor
  | 'Man Specialist'
  | 'Zone Specialist'
  | 'Blitzing Safety'
  | 'Hybrid Safety'
  | 'Coverage Safety'
  | 'Run-Stuffing Safety'
  | 'Zone Coverer'
  | 'Speed Rusher'
  | 'Power Rusher'
  | 'Aggressive Rusher'
  | 'Technical Rusher'
  | 'Jump Snapper'
  | 'Situational Rusher'
  | 'Blitz A-Gapper'
  | 'Speed Bender'
  | 'Speed Explosive'
  | 'Run Wall'
  | 'Heavy Hitter'
  | 'Run Stuffer'
  | 'Interior Penetrator'
  | 'Deep Centerfielder'
  | 'Physical Boundary Back';

export type STArchetype =
  | 'Power Leg'  // 60+ yard range, kickoffs deep
  | 'Accuracy'   // reliable 50yd and in, iced-game specialist
  | 'Directional';// pins returners, net punting specialist

export type Archetype =
  | QBArchetype | RBArchetype | WRArchetype | TEArchetype
  | OLArchetype | DefArchetype | STArchetype;

// ─────────────────────────────────────────────────────────────────────────────
// [TENDENCIES] Numerical 0-99 profiles. Higher = more likely to show the behavior.
// These are preferences, not skill ratings. Old string tags still work.
// ─────────────────────────────────────────────────────────────────────────────

export type TendencyRating = number;
export type Tendency = string;
export type TendencyProfile = { [key: string]: TendencyRating };

export interface QBTendencies {
  pocketPresence: TendencyRating; pocketPatience: TendencyRating; pocketMovement: TendencyRating;
  pressureEscape: TendencyRating; scrambleFrequency: TendencyRating; throwOnRun: TendencyRating;
  aggression: TendencyRating; riskTaking: TendencyRating; conservativePlay: TendencyRating;
  checkdownFrequency: TendencyRating; throwawayFrequency: TendencyRating; adaptiveDecisionMaking: TendencyRating;
  deepPassFrequency: TendencyRating; mediumPassFrequency: TendencyRating; shortPassFrequency: TendencyRating;
  contestedThrowFrequency: TendencyRating; redZoneAggression: TendencyRating;
  playActionFrequency: TendencyRating; rpoKeepFrequency: TendencyRating; quickReleasePreference: TendencyRating;
  offPlatformPreference: TendencyRating; designedRunFrequency: TendencyRating;
  clutchAggression: TendencyRating; turnoverAvoidance: TendencyRating; pressureDecisionMaking: TendencyRating;
  highVariancePreference: TendencyRating;
}
export interface RBTendencies {
  patience: TendencyRating; downhillRunning: TendencyRating; cutbackFrequency: TendencyRating;
  outsideRunPreference: TendencyRating; insideRunPreference: TendencyRating; bounceOutsideFrequency: TendencyRating;
  tackleBreaking: TendencyRating; fallForwardPreference: TendencyRating; contactAvoidance: TendencyRating;
  spinMoveFrequency: TendencyRating; jukeFrequency: TendencyRating; stiffArmFrequency: TendencyRating;
  homeRunSeeking: TendencyRating; conservativeBallSecurity: TendencyRating; openFieldAggression: TendencyRating;
  routeRunningFrequency: TendencyRating; checkdownTargetPreference: TendencyRating;
  passProtectionPreference: TendencyRating; blitzPickupAggression: TendencyRating;
  shortYardagePreference: TendencyRating; goalLineAggression: TendencyRating; thirdDownUsagePreference: TendencyRating;
}
export interface WRTendencies {
  routePrecision: TendencyRating; releaseAggression: TendencyRating; separationSeeking: TendencyRating;
  deepRouteFrequency: TendencyRating; intermediateRouteFrequency: TendencyRating; shortRouteFrequency: TendencyRating;
  sidelineRoutePreference: TendencyRating; middleFieldRoutePreference: TendencyRating;
  contestedCatchFrequency: TendencyRating; spectacularCatchAttempts: TendencyRating;
  possessionCatchPreference: TendencyRating; aggressiveCatchAttempts: TendencyRating;
  backShoulderPreference: TendencyRating; jumpBallPreference: TendencyRating;
  yardsAfterCatchAggression: TendencyRating; tackleBreaking: TendencyRating;
  openFieldJukeFrequency: TendencyRating; openFieldSpeedPreference: TendencyRating; getOutOfBoundsPreference: TendencyRating;
  blockingEffort: TendencyRating; blockingAggression: TendencyRating;
  decoyRouteFrequency: TendencyRating; returnUsagePreference: TendencyRating;
}
export interface TETendencies {
  routeRunningFrequency: TendencyRating; seamRouteFrequency: TendencyRating; shortRouteFrequency: TendencyRating;
  deepRouteFrequency: TendencyRating; contestedCatchFrequency: TendencyRating; redZoneTargetPreference: TendencyRating;
  checkdownAvailability: TendencyRating; yardsAfterCatchAggression: TendencyRating;
  inlineBlockingPreference: TendencyRating; runBlockingAggression: TendencyRating; passBlockingPreference: TendencyRating;
  pullingBlockFrequency: TendencyRating; secondLevelBlocking: TendencyRating;
  thirdDownTargetPreference: TendencyRating; playActionTargetPreference: TendencyRating;
}
export interface OLTendencies {
  passProtectionAggression: TendencyRating; anchorPreference: TendencyRating; recoveryEffort: TendencyRating;
  pocketProtectionAwareness: TendencyRating; stuntRecognition: TendencyRating;
  runBlockingAggression: TendencyRating; driveBlockingPreference: TendencyRating; reachBlockingPreference: TendencyRating;
  pullBlockingFrequency: TendencyRating; secondLevelBlocking: TendencyRating; backsideBlocking: TendencyRating;
  powerBlockingPreference: TendencyRating; finesseBlockingPreference: TendencyRating;
  doubleTeamFrequency: TendencyRating; chipBlockFrequency: TendencyRating; penaltyRisk: TendencyRating;
}
export interface DLTendencies {
  passRushAggression: TendencyRating; speedRushPreference: TendencyRating; powerRushPreference: TendencyRating;
  finesseMovePreference: TendencyRating; technicalRushPreference: TendencyRating; insideCounterFrequency: TendencyRating;
  outsideRushFrequency: TendencyRating; stuntRushFrequency: TendencyRating; bullRushFrequency: TendencyRating;
  swimMoveFrequency: TendencyRating; handSwipeFrequency: TendencyRating; speedBendFrequency: TendencyRating;
  gapPenetrationPreference: TendencyRating; twoGapDiscipline: TendencyRating; edgeContainDiscipline: TendencyRating;
  insideRunDiscipline: TendencyRating; tackleAggression: TendencyRating; backfieldDisruption: TendencyRating;
  snapJumpFrequency: TendencyRating; offensiveFormationAwareness: TendencyRating; quarterbackContainDiscipline: TendencyRating;
}
export interface LBTendencies {
  downhillAggression: TendencyRating; gapShootingFrequency: TendencyRating; tackleAggression: TendencyRating;
  runFitDiscipline: TendencyRating; blitzFrequency: TendencyRating;
  zoneCoveragePreference: TendencyRating; manCoveragePreference: TendencyRating; middleFieldAwareness: TendencyRating;
  runningBackCoveragePreference: TendencyRating; tightEndCoveragePreference: TendencyRating;
  quarterbackSpyFrequency: TendencyRating; routeRecognition: TendencyRating;
  playRecognition: TendencyRating; pursuitAggression: TendencyRating; bigHitFrequency: TendencyRating;
  forcedFumbleAttempts: TendencyRating; overcommitRisk: TendencyRating;
}
export interface CBTendencies {
  pressCoverageFrequency: TendencyRating; manCoveragePreference: TendencyRating; zoneCoveragePreference: TendencyRating;
  trailTechniqueFrequency: TendencyRating; offCoveragePreference: TendencyRating;
  boundaryCoveragePreference: TendencyRating; slotCoveragePreference: TendencyRating;
  interceptionAggression: TendencyRating; ballSwatPreference: TendencyRating; routeJumpFrequency: TendencyRating;
  baitThrowFrequency: TendencyRating; ballTracking: TendencyRating;
  clickAndCloseAggression: TendencyRating; recoveryAggression: TendencyRating; doubleMoveDiscipline: TendencyRating;
  penaltyRisk: TendencyRating; tackleAggression: TendencyRating; bigHitFrequency: TendencyRating; runSupportAggression: TendencyRating;
}
export interface SFTendencies {
  deepCoveragePreference: TendencyRating; boxAlignmentPreference: TendencyRating; slotCoveragePreference: TendencyRating;
  manCoveragePreference: TendencyRating; zoneCoveragePreference: TendencyRating;
  interceptionAggression: TendencyRating; ballTracking: TendencyRating; routeRecognition: TendencyRating;
  baitThrowFrequency: TendencyRating; passBreakupPreference: TendencyRating;
  downhillSupportFrequency: TendencyRating; tackleAggression: TendencyRating; bigHitFrequency: TendencyRating;
  forcedFumbleAttempts: TendencyRating; quarterbackSpyFrequency: TendencyRating; blitzFrequency: TendencyRating;
  deepSafetyDiscipline: TendencyRating;
}
export interface STTendencies {
  kickPowerPreference: TendencyRating; kickAccuracyPreference: TendencyRating; directionalKickPreference: TendencyRating;
  touchbackPreference: TendencyRating; returnAggression: TendencyRating; returnFairCatchPreference: TendencyRating;
  puntPlacementPreference: TendencyRating; fakeKickFrequency: TendencyRating; clutchKickPreference: TendencyRating;
}
export interface PlayerTendencies {
  QB?: QBTendencies; RB?: RBTendencies; WR?: WRTendencies; TE?: TETendencies;
  OL?: OLTendencies; DL?: DLTendencies; EDGE?: DLTendencies; LB?: LBTendencies;
  CB?: CBTendencies; S?: SFTendencies; K?: STTendencies; P?: STTendencies;
}

export const DEFAULT_TENDENCY_RATING: TendencyRating = 50;

export function clampTendency(value: number): TendencyRating {
  if (!Number.isFinite(value)) return DEFAULT_TENDENCY_RATING;
  return Math.max(0, Math.min(99, Math.round(value)));
}

export function normalizeTendencyProfile<T extends Record<string, number>>(profile: T): T {
  const normalized = {} as T;
  for (const key of Object.keys(profile) as Array<keyof T>) {
    normalized[key] = clampTendency(profile[key] as number) as T[keyof T];
  }
  return normalized;
}

export function getTendencyLevel(value: number): string {
  const rating = clampTendency(value);
  if (rating >= 95) return 'Elite';
  if (rating >= 85) return 'Exceptional';
  if (rating >= 75) return 'High';
  if (rating >= 60) return 'Above Average';
  if (rating >= 45) return 'Average';
  if (rating >= 30) return 'Below Average';
  if (rating >= 15) return 'Low';
  return 'Rare';
}

/** Build a numerical profile from old string tags so existing rosters work. */
export function tendenciesFromTags(pos: string, tags: string[] = []): Partial<PlayerTendencies> {
  const has = (t: string) => tags.includes(t);
  const on = (cond: boolean, hi = 80, lo = 40) => (cond ? hi : lo);
  if (pos === 'QB') {
    return { QB: normalizeTendencyProfile({
      pocketPresence: on(has('excellent_pocket_presence') || has('high_pocket_presence'), 85, has('poor_pocket_presence') ? 30 : 55),
      pocketPatience: on(has('pocket_passer'), 75, 45), pocketMovement: on(has('escape_pressure'), 75, 50),
      pressureEscape: on(has('escape_pressure'), 82, 40), scrambleFrequency: on(has('scramble_often'), 80, 35),
      throwOnRun: on(has('throw_on_run') || has('off_platform'), 78, 45),
      aggression: on(has('aggressive') || has('aggressive_deep'), 82, 48), riskTaking: on(has('gunslinger_risky') || has('high_variance'), 80, 40),
      conservativePlay: on(has('conservative') || has('safe_decisions'), 78, 40),
      checkdownFrequency: on(has('check_down'), 80, 40), throwawayFrequency: on(has('safe_decisions'), 70, 40),
      adaptiveDecisionMaking: on(has('Elite_Adaptive'), 85, 55),
      deepPassFrequency: on(has('aggressive_deep') || has('loves_deep_shots'), 82, 40),
      mediumPassFrequency: on(has('loves_medium_shots'), 75, 50), shortPassFrequency: on(has('loves_short_shots'), 78, 45),
      contestedThrowFrequency: on(has('aggressive'), 78, 40), redZoneAggression: on(has('aggressive_deep'), 80, 50),
      playActionFrequency: on(has('play_action'), 80, 45), rpoKeepFrequency: on(has('rpo_run'), 78, 35),
      quickReleasePreference: on(has('quick_release'), 82, 45), offPlatformPreference: on(has('off_platform'), 80, 35),
      designedRunFrequency: on(has('rpo_run'), 70, 30), clutchAggression: on(has('aggressive'), 78, 50),
      turnoverAvoidance: on(has('safe_decisions') || has('conservative'), 82, 45),
      pressureDecisionMaking: on(has('excellent_pocket_presence'), 80, 50), highVariancePreference: on(has('high_variance'), 80, 40),
    }) };
  }
  if (pos === 'RB' || pos === 'FB') {
    return { RB: normalizeTendencyProfile({
      patience: on(has('patient_runner'), 80, 45), downhillRunning: on(has('break_tackles'), 75, 50),
      cutbackFrequency: on(has('cutback'), 80, 40), outsideRunPreference: 50, insideRunPreference: on(has('short_yardage'), 75, 50),
      bounceOutsideFrequency: on(has('home_run_hitter'), 70, 40), tackleBreaking: on(has('break_tackles'), 82, 45),
      fallForwardPreference: on(has('break_tackles'), 78, 50), contactAvoidance: on(has('home_run_hitter'), 70, 40),
      spinMoveFrequency: 45, jukeFrequency: on(has('cutback'), 70, 40), stiffArmFrequency: on(has('break_tackles'), 75, 40),
      homeRunSeeking: on(has('home_run_hitter'), 82, 40), conservativeBallSecurity: on(has('patient_runner'), 70, 45),
      openFieldAggression: on(has('home_run_hitter'), 78, 45), routeRunningFrequency: on(has('pass_catcher'), 80, 35),
      checkdownTargetPreference: on(has('pass_catcher'), 78, 35), passProtectionPreference: on(has('pass_block'), 80, 35),
      blitzPickupAggression: on(has('pass_block'), 75, 40), shortYardagePreference: on(has('short_yardage'), 82, 40),
      goalLineAggression: on(has('short_yardage'), 80, 45), thirdDownUsagePreference: on(has('third_down_back') || has('pass_catcher'), 78, 40),
    }) };
  }
  if (pos === 'WR') {
    return { WR: normalizeTendencyProfile({
      routePrecision: on(has('crisp_routes'), 82, 50), releaseAggression: on(has('crisp_routes'), 75, 45),
      separationSeeking: on(has('deep_threat'), 78, 50), deepRouteFrequency: on(has('deep_threat') || has('Vertical_Threat'), 80, 40),
      intermediateRouteFrequency: on(has('loves_medium_shots'), 75, 50), shortRouteFrequency: on(has('loves_short_shots'), 78, 45),
      sidelineRoutePreference: on(has('back_shoulder'), 75, 50), middleFieldRoutePreference: on(has('Vertical_Threat'), 75, 45),
      contestedCatchFrequency: on(has('contested_catch'), 82, 40), spectacularCatchAttempts: on(has('spectacular_catch_magnet'), 80, 35),
      possessionCatchPreference: on(has('crisp_routes'), 70, 45), aggressiveCatchAttempts: on(has('contested_catch'), 78, 40),
      backShoulderPreference: on(has('back_shoulder'), 80, 35), jumpBallPreference: on(has('contested_catch'), 70, 40),
      yardsAfterCatchAggression: on(has('yac_threat'), 82, 40), tackleBreaking: on(has('yac_threat'), 75, 40),
      openFieldJukeFrequency: on(has('yac_threat'), 75, 40), openFieldSpeedPreference: on(has('deep_threat'), 75, 45),
      getOutOfBoundsPreference: 50, blockingEffort: on(has('Blocking'), 75, 40), blockingAggression: on(has('Blocking'), 70, 35),
      decoyRouteFrequency: 40, returnUsagePreference: on(has('return_specialist'), 80, 30),
    }) };
  }
  if (pos === 'TE') {
    return { TE: normalizeTendencyProfile({
      routeRunningFrequency: on(has('crisp_routes') || has('Vertical_Threat'), 75, 50),
      seamRouteFrequency: on(has('Vertical_Threat'), 80, 40), shortRouteFrequency: on(has('loves_short_shots'), 75, 50),
      deepRouteFrequency: on(has('Vertical_Threat'), 70, 35), contestedCatchFrequency: on(has('contested_catch') || has('red_zone_target'), 78, 40),
      redZoneTargetPreference: on(has('red_zone_target'), 82, 40), checkdownAvailability: on(has('pass_catcher'), 75, 45),
      yardsAfterCatchAggression: on(has('yac_threat'), 70, 40), inlineBlockingPreference: on(has('block_tight') || has('Blocking'), 80, 45),
      runBlockingAggression: on(has('block_inside') || has('block_vertical'), 78, 45),
      passBlockingPreference: on(has('block_tight'), 75, 40), pullingBlockFrequency: on(has('block_horizontal'), 70, 35),
      secondLevelBlocking: on(has('block_outside'), 70, 40), thirdDownTargetPreference: on(has('red_zone_target'), 75, 45),
      playActionTargetPreference: on(has('red_zone_target'), 75, 45),
    }) };
  }
  if (['LT','LG','C','RG','RT'].includes(pos)) {
    return { OL: normalizeTendencyProfile({
      passProtectionAggression: 55, anchorPreference: on(has('anchor'), 82, 50), recoveryEffort: 60,
      pocketProtectionAwareness: on(has('anchor'), 75, 55), stuntRecognition: 55,
      runBlockingAggression: on(has('bull_rush'), 75, 55), driveBlockingPreference: 60,
      reachBlockingPreference: on(has('reach_block'), 80, 45), pullBlockingFrequency: on(has('pull_blocker'), 82, 35),
      secondLevelBlocking: on(has('reach_block'), 75, 45), backsideBlocking: 55,
      powerBlockingPreference: on(has('bull_rush'), 78, 50), finesseBlockingPreference: on(has('reach_block'), 75, 45),
      doubleTeamFrequency: 50, chipBlockFrequency: 40, penaltyRisk: 40,
    }) };
  }
  if (['LE','DT','RE','EDGE'].includes(pos)) {
    return { DL: normalizeTendencyProfile({
      passRushAggression: on(has('edge_speed') || has('pass_rush_aggressive'), 82, 55),
      speedRushPreference: on(has('edge_speed') || has('speed_bend'), 80, 45),
      powerRushPreference: on(has('bull_rush') || has('pass_rush_power'), 80, 45),
      finesseMovePreference: on(has('pass_rush_finesse') || has('swim_move'), 78, 40),
      technicalRushPreference: on(has('pass_rush_technical'), 78, 45), insideCounterFrequency: 50,
      outsideRushFrequency: on(has('contain_outside'), 75, 50), stuntRushFrequency: 45,
      bullRushFrequency: on(has('bull_rush'), 80, 40), swimMoveFrequency: on(has('swim_move'), 78, 35),
      handSwipeFrequency: on(has('hand_swipe'), 75, 35), speedBendFrequency: on(has('speed_bend'), 80, 35),
      gapPenetrationPreference: on(has('gap_shoot'), 82, 45), twoGapDiscipline: on(has('two_gap'), 80, 40),
      edgeContainDiscipline: on(has('contain_outside') || has('line_contain'), 78, 45),
      insideRunDiscipline: on(has('contain_inside'), 75, 45), tackleAggression: on(has('aggressive_tackle'), 75, 55),
      backfieldDisruption: on(has('gap_shoot'), 78, 45), snapJumpFrequency: on(has('jump_snap'), 80, 40),
      offensiveFormationAwareness: 55, quarterbackContainDiscipline: on(has('spy_qb'), 75, 50),
    }) };
  }
  if (['MLB','OLB','LB'].includes(pos)) {
    return { LB: normalizeTendencyProfile({
      downhillAggression: on(has('gap_shoot'), 78, 50), gapShootingFrequency: on(has('gap_shoot'), 80, 40),
      tackleAggression: on(has('aggressive_tackle') || has('big_hitter'), 80, 55),
      runFitDiscipline: on(has('two_gap'), 75, 50), blitzFrequency: on(has('blitz_threat'), 82, 40),
      zoneCoveragePreference: on(has('zone_drop') || has('drop_into_zone'), 78, 45),
      manCoveragePreference: on(has('drop_into_man'), 75, 40), middleFieldAwareness: 55,
      runningBackCoveragePreference: 50, tightEndCoveragePreference: 50,
      quarterbackSpyFrequency: on(has('spy_qb'), 80, 30), routeRecognition: on(has('jump_routes'), 75, 50),
      playRecognition: 55, pursuitAggression: on(has('big_hitter'), 75, 55),
      bigHitFrequency: on(has('big_hitter') || has('heavy_hit'), 82, 40),
      forcedFumbleAttempts: on(has('big_hitter'), 70, 35), overcommitRisk: on(has('over_commit_double_move'), 75, 35),
    }) };
  }
  if (pos === 'CB') {
    return { CB: normalizeTendencyProfile({
      pressCoverageFrequency: on(has('press_man') || has('aggressive_press'), 82, 40),
      manCoveragePreference: on(has('press_man') || has('drop_into_man'), 80, 45),
      zoneCoveragePreference: on(has('zone_drop') || has('drop_into_zone'), 78, 40),
      trailTechniqueFrequency: on(has('trail_technique'), 78, 40), offCoveragePreference: on(has('boundary_bail'), 70, 40),
      boundaryCoveragePreference: on(has('boundary_bail'), 75, 50), slotCoveragePreference: on(has('inside_slot_drop'), 75, 40),
      interceptionAggression: on(has('jump_routes') || has('bait_throw'), 80, 45),
      ballSwatPreference: on(has('ball_swat'), 78, 40), routeJumpFrequency: on(has('jump_routes'), 82, 40),
      baitThrowFrequency: on(has('bait_throw'), 80, 35), ballTracking: on(has('ball_track'), 80, 50),
      clickAndCloseAggression: on(has('click_and_close'), 80, 50), recoveryAggression: 55,
      doubleMoveDiscipline: on(has('over_commit_double_move'), 35, 60), penaltyRisk: on(has('aggressive_press'), 65, 35),
      tackleAggression: on(has('aggressive_tackle'), 75, 50), bigHitFrequency: on(has('big_hitter'), 70, 35),
      runSupportAggression: on(has('aggressive_tackle'), 70, 45),
    }) };
  }
  if (pos === 'FS' || pos === 'SS') {
    return { S: normalizeTendencyProfile({
      deepCoveragePreference: pos === 'FS' ? 75 : 45, boxAlignmentPreference: pos === 'SS' ? 75 : 40,
      slotCoveragePreference: on(has('inside_slot_drop'), 70, 40),
      manCoveragePreference: on(has('drop_into_man'), 70, 40), zoneCoveragePreference: on(has('zone_drop'), 75, 50),
      interceptionAggression: on(has('jump_routes') || has('ball_track'), 78, 45),
      ballTracking: on(has('ball_track'), 80, 50), routeRecognition: on(has('jump_routes'), 75, 50),
      baitThrowFrequency: on(has('bait_throw'), 75, 35), passBreakupPreference: on(has('pass_tipping'), 75, 45),
      downhillSupportFrequency: pos === 'SS' ? 75 : 50, tackleAggression: on(has('aggressive_tackle') || has('big_hitter'), 78, 50),
      bigHitFrequency: on(has('big_hitter'), 80, 40), forcedFumbleAttempts: on(has('big_hitter'), 70, 35),
      quarterbackSpyFrequency: on(has('spy_qb'), 75, 30), blitzFrequency: on(has('blitz_threat'), 75, 30),
      deepSafetyDiscipline: pos === 'FS' ? 80 : 50,
    }) };
  }
  if (pos === 'K' || pos === 'P') {
    return { [pos]: normalizeTendencyProfile({
      kickPowerPreference: 60, kickAccuracyPreference: 65, directionalKickPreference: 50,
      touchbackPreference: pos === 'K' ? 70 : 40, returnAggression: 40, returnFairCatchPreference: 50,
      puntPlacementPreference: pos === 'P' ? 70 : 40, fakeKickFrequency: 20, clutchKickPreference: 60,
    }) };
  }
  return {};
}

/** Pick the positional bucket the AI should read. */
export function tendencyBucketFor(pos: string, profile?: PlayerTendencies | null): Record<string, number> | undefined {
  if (!profile) return undefined;
  const map: Record<string, keyof PlayerTendencies> = {
    QB: 'QB', RB: 'RB', FB: 'RB', WR: 'WR', TE: 'TE',
    LT: 'OL', LG: 'OL', C: 'OL', RG: 'OL', RT: 'OL',
    LE: 'DL', DT: 'DL', RE: 'DL', EDGE: 'EDGE',
    MLB: 'LB', OLB: 'LB', LB: 'LB', CB: 'CB', FS: 'S', SS: 'S', K: 'K', P: 'P',
  };
  const key = map[pos];
  const bucket = key ? (profile[key] ?? (key === 'EDGE' ? profile.DL : undefined)) : undefined;
  return bucket as Record<string, number> | undefined;
}

// ─────────────────────────────────────────────────────────────────────────────
// [POSITIONS]
// ─────────────────────────────────────────────────────────────────────────────

export type Position =
  | 'QB' | 'RB' | 'FB' | 'WR' | 'TE'          // Offense — skill
  | 'LT' | 'LG' | 'C' | 'RG' | 'RT'   // Offense — line
  | 'LE' | 'DT' | 'RE' | 'EDGE'         // Defense — line / edge
  | 'MLB' | 'OLB' | 'LB'                // Defense — linebackers
  | 'CB' | 'FS' | 'SS'                  // Defense — secondary
  | 'K' | 'P';                           // Special teams

const QB_ARCHETYPES: ReadonlySet<Archetype> = new Set([
  'Scrambler', 'Dual Threat', 'Field General', 'Gunslinger',
  'Mobile Passer', 'Veteran', 'Game_Manager', 'Elite Adaptive',
]);
const RB_ARCHETYPES: ReadonlySet<Archetype> = new Set([
  'Power', 'Elusive', 'Receiving', 'Elusive Speedster', 'Power Speedster',
  'Receiving Speedster', 'Elusive Power', 'Possession Block', 'Workhorse',
]);
const WR_ARCHETYPES: ReadonlySet<Archetype> = new Set([
  'Deep Threat', 'Route Technician', 'Slot', 'Possession', 'YAC Specialist',
  'Vertical Threat', 'Slot Utility', 'Physical Threat', 'Slot Specialist',
]);
const TE_ARCHETYPES: ReadonlySet<Archetype> = new Set(['Vertical', 'Blocking', 'Receiving']);
const OL_ARCHETYPES: ReadonlySet<Archetype> = new Set([
  'Pass Protector', 'Run Blocker', 'Athletic', 'Inline Blocker', 'Power Block',
]);
const DEF_ARCHETYPES: ReadonlySet<Archetype> = new Set([
  'Pass Rusher', 'Run Stopper', 'Ball Hawk', 'Hybrid', 'Disruptor',
  'Playmaking Safety', 'Run-Stuffing Safety', 'Coverage Safety', 'Press Man',
  'Versatile Coverage LB', 'Run-Stuffing LB', 'Pass-Rushing LB', 'Coverage LB',
  'Shutdown Corner', 'Man Coverage Corner', 'Nose Tackle', 'Man Specialist',
  'Zone Specialist', 'Blitzing Safety', 'Hybrid Safety', 'Zone Coverer',
  'Speed Rusher', 'Power Rusher', 'Aggressive Rusher', 'Technical Rusher',
  'Jump Snapper', 'Situational Rusher', 'Blitz A-Gapper', 'Speed Bender',
  'Speed Explosive', 'Run Wall', 'Heavy Hitter', 'Run Stuffer',
  'Interior Penetrator', 'Deep Centerfielder', 'Physical Boundary Back',
]);
const ST_ARCHETYPES: ReadonlySet<Archetype> = new Set(['Power Leg', 'Accuracy', 'Directional']);

/** Archetypes permitted for each roster position, shared by roster regressions. */
export const ARCHETYPES_BY_POSITION: Readonly<Record<Position, ReadonlySet<Archetype>>> = {
  QB: QB_ARCHETYPES,
  RB: RB_ARCHETYPES,
  FB: new Set([...RB_ARCHETYPES, ...TE_ARCHETYPES]),
  WR: WR_ARCHETYPES,
  TE: TE_ARCHETYPES,
  LT: OL_ARCHETYPES,
  LG: OL_ARCHETYPES,
  C: OL_ARCHETYPES,
  RG: OL_ARCHETYPES,
  RT: OL_ARCHETYPES,
  LE: DEF_ARCHETYPES,
  DT: DEF_ARCHETYPES,
  RE: DEF_ARCHETYPES,
  EDGE: DEF_ARCHETYPES,
  MLB: DEF_ARCHETYPES,
  OLB: DEF_ARCHETYPES,
  LB: DEF_ARCHETYPES,
  CB: DEF_ARCHETYPES,
  FS: DEF_ARCHETYPES,
  SS: DEF_ARCHETYPES,
  K: ST_ARCHETYPES,
  P: ST_ARCHETYPES,
};


// ─────────────────────────────────────────────────────────────────────────────
// [CAREER STATS]  — attach to any player via careerStats[]
// ─────────────────────────────────────────────────────────────────────────────

export interface PlayerSeasonStat {
  year: number;
  team: string;
  gp: number;   // games played
  gs: number;   // games started
  // Passing (QB)
  cmp?: number; att?: number; pct?: number;
  pyds?: number; ptd?: number; pint?: number; rtg?: number;
  // Rushing (QB / RB)
  ratt?: number; ryds?: number; rtd?: number;
  // Receiving (WR / TE / RB)
  rec?: number; recyds?: number; rectd?: number;
  // Defense (DL / LB / DB)
  sk?: number; tck?: number; int?: number; pdef?: number;
}

/** Personality data that can travel with a player between Career and Franchise.
 * Kept in the roster model so every roster source (authored, era, custom, or
 * imported) can carry the same identity without a second player abstraction. */
export interface SharedPlayerPersonality {
  trait: string;
  motivation: string;
  interests: string[];
  personality: string;
  hometown: string;
  college: string;
  favCoachStyle: string;
  tradeRequestRisk: number;
  preferredEnv: string;
}

/** Optional identity/history payload shared by Career and Franchise. */
export interface SharedPlayerIdentity {
  stableId: string;
  origin: 'career' | 'franchise';
  careerSlotId?: number;
  careerStage?: string;
  personality?: SharedPlayerPersonality;
  morale?: number;
  chemistry?: number;
  leadership?: number;
  rolePreference?: string;
  roleLabel?: string;
  contractMotivation?: string;
  schemePreferences?: string[];
  rivalries?: string[];
  personalGoals?: string[];
  developmentOutlook?: string;
  health?: number;
  careerLegacy?: string;
  futureCoachEligible?: boolean;
  mentorScore?: number;
  history?: PlayerSeasonStat[];
  appearance?: {
    skinTone?: number;
    faceIdx?: number;
    hairIdx?: number;
    hairColor?: string;
    facialHair?: string;
  };
}


// ─────────────────────────────────────────────────────────────────────────────
// [CONTRACT]
// ─────────────────────────────────────────────────────────────────────────────

export type ContractGuaranteeType = "full" | "rolling" | "conditional";

export interface PlayerContract {
  totalValue: number;       // total deal value in $M
  incentiveCap: number;     // max value with all incentives hit in $M
  yearsRemaining: number;   // seasons left including current
  expiryYear: number;       // season the deal ends
  noTradeClause: boolean;
  fullyGuaranteed?: number; // fully guaranteed money in $M
  rollingGuarantee?: number;// injury-protection rolling guarantee in $M
  managementCamp?: string;  // mandatory camp / fine clauses
  signingBonus?: number;    // original signing bonus in $M, amortized straight-line
                             // over the contract for cap-hit/dead-cap math. When
                             // absent, callers estimate it as ~20% of totalValue.
  annualBreakdown: Array<{
    year: number;
    cash: number;           // cash flow that season in $M
    guaranteedCash?: number; // guaranteed cash assigned to that season in $M
    guaranteeType?: ContractGuaranteeType;
  }>;
}


// ─────────────────────────────────────────────────────────────────────────────
// [AWARDS]
// ─────────────────────────────────────────────────────────────────────────────

export interface PlayerAward {
  icon: string;   // emoji shown on card  e.g. '🏆'
  label: string;  // short title          e.g. 'NFL MVP'
  desc: string;   // detail / years       e.g. '2021, 2023'
  year?: number;  // most recent year won
}


// ─────────────────────────────────────────────────────────────────────────────
// [TENDENCY DETAIL]  — numeric scouting scores shown in advanced scout tab
// ─────────────────────────────────────────────────────────────────────────────

export interface PlayerTendencyDetail {
  driveScramble: number;    // 0-99  likelihood to scramble / escape pocket
  shotSelection: number;    // 0-99  deep vs check-down preference
  contestedShot: number;    // 0-99  throws into tight coverage
  flashyPasser: number;     // 0-99  creative / no-look / shovel passes
  dishToOpenMan: number;    // 0-99  finds open receiver when scrambling
  stepbackFadeaway: number; // 0-99  off-platform / fadeaway throw frequency
}


// ─────────────────────────────────────────────────────────────────────────────
// [GEAR]  — equipment cosmetics attached to any player
// ─────────────────────────────────────────────────────────────────────────────

export type MouthguardStyle = 'clear' | 'white' | 'team' | 'black';
export type VisorStyle      = 'clear' | 'gold'  | 'blue' | 'smoke' | 'holo';
export type SleevesStyle    = 'white' | 'black' | 'team' | 'carbon';

export interface PlayerGear {
  /** Colored mouthguard strip on the facemask chin bar. null = none. */
  mouthguard: MouthguardStyle | null;
  /** Tinted visor band across the face shield. null = default clear tint. Suppressed at night games. */
  visor:      VisorStyle      | null;
  /** Colored arm sleeve overlay on both arms. null = use team accent stripe. */
  armSleeves: SleevesStyle    | null;
}

/** Returns a default all-null gear object so existing records stay valid. */
export function defaultGear(): PlayerGear {
  return { mouthguard: null, visor: null, armSleeves: null };
}

// ─────────────────────────────────────────────────────────────────────────────
// [PLAYER]  — core object for every player in the database
// ─────────────────────────────────────────────────────────────────────────────

export interface RatedPlayer {
  // ── Identity ──────────────────────────────────────────────────────────────
  num: number;              // jersey number
  name: string;             // display name; historical era rosters may use authored real-player identities
  pos: Position;
  ovr: number;              // 0-99 overall rating
  arch: Archetype;
  role?: string;            // e.g. 'Franchise Elite QB'
  age?: number;
  birthday?: string;        // 'YYYY-MM-DD' — engine ages on this date
  college?: string;
  height?: number;          // inches  e.g. 76 = 6'4"
  weight?: number;          // lbs
  experience_years?: number;
  clutch_factor?: number;   // 0-99  performance boost in close games

  // ── Draft history ─────────────────────────────────────────────────────────
  draftYear?: number;
  draftTeam?: string;       // team abbreviation
  draftRound?: number;
  draftPick?: number;       // overall pick number

  // ── Core athleticism ──────────────────────────────────────────────────────
  spd?: number;  // speed
  acc?: number;  // acceleration
  agi?: number;  // agility
  str?: number;  // strength
  awr?: number;  // awareness / football IQ
  sta?: number;  // stamina
  inj?: number;  // injury resistance (99 = iron man)

  // ── Passing (QB) ──────────────────────────────────────────────────────────
  thp?: number;               // throw power
  tha?: number;               // throw accuracy
  throwOnRun?: number;        // accuracy while scrambling
  throwUnderPressure?: number;// composure with pass rush closing
  breakSack?: number;         // evade / escape before sack completes
  playAction?: number;        // PA fake sell; opens receivers

  // ── Receiving (WR / TE / RB) ──────────────────────────────────────────────
  cat?: number;               // catching
  rte?: number;               // route running
  catchingTraffic?: number;   // over-middle / contested reliability
  spectacularCatch?: number;  // one-handed, diving, acrobatic grabs
  release?: number;           // off-the-line vs press
  jump?: number;              // vertical / jump-ball wins

  // ── Ball carrier ──────────────────────────────────────────────────────────
  juke?: number;
  breakTackle?: number;
  stiffArm?: number;
  elusiveness?: number;
  changeOfDirection?: number;
  ballCarrying?: number;      // fumble resistance
  playRecognition?: number;
  bsv?: number;               // ball security summary stat

  // ── Blocking ──────────────────────────────────────────────────────────────
  blk?: number;               // overall blocking summary
  leadBlocking?: number;
  impactBlocking?: number;
  pbp?: number;  // pass block power
  rbp?: number;  // run block power
  pbf?: number;  // pass block finesse
  rbf?: number;  // run block finesse
  powerMoves?: number;
  finesseMoves?: number;

  // ── Defense ───────────────────────────────────────────────────────────────
  tak?: number;           // tackling
  psr?: number;           // pass rush skill
  cov?: number;           // coverage overall
  hitPower?: number;
  zoneCoverage?: number;
  manCoverage?: number;
  press?: number;         // press-coverage skill vs WR release

  // ── Development ───────────────────────────────────────────────────────────
  potential?: number;     // 0-99 ceiling; drives growth rate
  workEthic?: number;
  coachability?: number;
  veteranResilience?: number;
  developmentType?: 'NORMAL' | 'HIGH_POTENTIAL' | 'LATE_BLOOMER' | 'STEADY' | 'DECLINING_SLOWLY' | 'DECLINING_FAST' | 'BOOM_OR_BUST';
  /** Stable franchise badge progression. Optional for legacy and authored rosters. */
  rankedBadges?: import('./dna').RankedBadge[];
  /** Career/Franchise shared identity. Optional for all pre-bridge saves. */
  sharedIdentity?: SharedPlayerIdentity;
  /** Historical identity metadata used only by authored era rosters. */
  historicalIdentity?: {
    stableId: string;
    eraId: string;
    sourceNote: string;
    contractNote?: string;
  };

  // ── Behaviors ─────────────────────────────────────────────────────────────
  tend?: Tendency[];
  tendencies?: PlayerTendencies;
  tendencyDetail?: PlayerTendencyDetail;

  // ── Rich data ─────────────────────────────────────────────────────────────
  contract?: PlayerContract;
  awards?: PlayerAward[];
  careerStats?: PlayerSeasonStat[];

  // ── Portrait / appearance ─────────────────────────────────────────────────
  portrait?: string;      // path e.g. '/portraits/malone.png'
  skinTone?: number;      // 0 (lightest) – 7 (darkest)
  faceIdx?: number;       // canonical face preset index
  hairIdx?: number;       // canonical portrait hairstyle index
  hairColor?: 'black' | 'light_brown' | 'dark_brown' | 'brown' | 'blonde' | 'red' | 'auburn' | 'gray' | 'white' | 'bald';
  facialHair?: import('./appearanceCatalog').CanonicalFacialHairId;

  // ── Equipment ─────────────────────────────────────────────────────────────
  /** On-field gear loadout (visor, mouthguard, arm sleeves). */
  gear?: PlayerGear;
}


// ─────────────────────────────────────────────────────────────────────────────
// [COACHING]
// ─────────────────────────────────────────────────────────────────────────────

export type OffensiveStyle = 'Air Raid' | 'West Coast' | 'Balanced' | 'Run Heavy' | 'Vertical Attack' | 'RPO-focused';
export type DefensiveStyle = 'Blitz Heavy' | 'Zone Coverage' | 'Man Coverage' | 'Hybrid';
export type Tempo          = 'Fast' | 'Average' | 'Slow';
export type HeadCoachType  = 'Offensive-minded' | 'Defensive-minded' | 'Balanced' | 'Aggressive' | 'Conservative';

export type CoachRole = 'HC' | 'OC' | 'DC' | 'STC';
export type CoachPersona =
  | 'innovator'
  | 'ground_and_pound'
  | 'gunslinger'
  | 'blitz_aggressor'
  | 'zone_master'
  | 'situational_manager'
  | 'specialist';

/** Role-specific coach ratings used by live play calling and special teams.
 * These are deliberately separate from player ratings: staff should tilt
 * decisions and execution without replacing the players on the field. */
export interface CoachIdentityAttributes {
  playCallingIQ: number;
  adaptability: number;
  aggression: number;
  situationalIQ: number;
  playerDevelopment: number;
  clockManagement: number;
  riskManagement: number;
  runGame: number;
  passGame: number;
  pressure: number;
  coverage: number;
  runFit: number;
  disguise: number;
  kickPower: number;
  kickAccuracy: number;
  returnGame: number;
  coverageTeams: number;
  teaching: number;
}

/** Complete authored/generated staff identity shown in team and franchise
 * views. All fields are plain data so old saves can ignore the extension. */
export interface CoachIdentityProfile {
  role: CoachRole;
  name: string;
  firstName: string;
  lastName: string;
  age: number;
  heightIn: number;
  weightLb: number;
  persona: CoachPersona;
  philosophy: string;
  identity: string;
  biography: string;
  hometown: string;
  almaMater: string;
  attributes: CoachIdentityAttributes;
}

export interface CoachingStaff {
  // ── Head coach ────────────────────────────────────────────────────────────
  hc: string;                   // fictional name
  hcType?: HeadCoachType;
  hcAggressiveness?: number;    // 0-99
  clockMgmt?: number;           // 0-99  two-minute / late-game decisions
  riskTolerance?: number;       // 0-99
  playerDevelopment?: number;   // 0-99  boosts young player growth
  gameAdjustment?: number;      // 0-99  half-time scheme changes

  // ── Scheme ────────────────────────────────────────────────────────────────
  off: OffensiveStyle;
  def: DefensiveStyle;
  tempo: Tempo;
  fourthDownAggression: number; // 0-100  drives 4th-down go-for-it AI

  // ── Coordinators ──────────────────────────────────────────────────────────
  ocName?: string;              // offensive coordinator
  ocAggressiveness?: number;    // 0-99
  dcName?: string;              // defensive coordinator
  dcAggressiveness?: number;    // 0-99
  stcName?: string;             // special teams coordinator
  stcAggressiveness?: number;   // 0-99

  // ── Complete staff identities (added without changing legacy fields) ─────
  hcProfile?: CoachIdentityProfile;
  ocProfile?: CoachIdentityProfile;
  dcProfile?: CoachIdentityProfile;
  stcProfile?: CoachIdentityProfile;

  // ── HC portrait (staffPortrait.ts palette refs) ───────────────────────────
  hcSkinTone?: number;          // 0-7
  hcFaceIdx?: number;           // 0-7
  hcHairIdx?: number;           // 0-25
  hcHairColor?: 'black' | 'brown' | 'blonde' | 'red' | 'auburn' | 'gray' | 'white' | 'bald';

  notes?: string;               // scouting / flavor text
}

// ─────────────────────────────────────────────────────────────────────────────
// [DEFENSIVE IDENTITY] — team personality used by the live defensive coordinator
// ─────────────────────────────────────────────────────────────────────────────

export type DefensiveIdentityShell = 'single_high' | 'two_high' | 'quarters' | 'zero';
export type DefensiveIdentityLeverage = 'inside' | 'outside' | 'press' | 'over_top' | 'flat' | 'hook';
export type DefensiveIdentityRunFit = 'gap' | 'spill' | 'box' | 'contain' | 'alley' | 'light_box';

/**
 * A compact, user-facing team defensive personality. Numeric fields are
 * preferences, not ratings: the game still layers them over down, distance,
 * score, personnel, fatigue, and anti-repeat rules.
 */
export interface TeamDefensiveIdentity {
  key: string;
  label: string;
  preferredShells: Record<DefensiveIdentityShell, number>;
  pressureBias: number;       // -1..1: four-man rush ↔ pressure packages
  runCommitment: number;      // -1..1: light box ↔ extra-gap commitment
  disguise: number;           // 0..1: pre-snap disguise / late rotation
  adjustmentSpeed: number;    // 0..1: route exchange and scramble response
  leverage: DefensiveIdentityLeverage;
  runFit: DefensiveIdentityRunFit;
  preferredCalls?: Record<string, number>;
}

export interface TeamRoster2026Identity {
  /** Optional on legacy/custom records; resolver supplies a safe default. */
  defensiveIdentity?: TeamDefensiveIdentity;
}

/**
 * Every playable fictional pro team has an explicit defensive personality.
 * Keep these descriptive rather than tying them to real-world branding; the
 * same table is used by ordinary games and era-generated rosters.
 */
export const TEAM_DEFENSIVE_IDENTITIES: Record<string, TeamDefensiveIdentity> = {
  BUF: { key: 'split_field', label: 'Split-Field Match', preferredShells: { single_high: 0.65, two_high: 1.35, quarters: 1.2, zero: 0.45 }, pressureBias: 0.05, runCommitment: -0.05, disguise: 0.72, adjustmentSpeed: 0.78, leverage: 'over_top', runFit: 'gap', preferredCalls: { cover_4: 1.18, cover_3: 1.08, tampa_2: 1.08 } },
  MIA: { key: 'speed_pressure', label: 'Speed Pressure', preferredShells: { single_high: 1.15, two_high: 0.9, quarters: 0.8, zero: 1.05 }, pressureBias: 0.42, runCommitment: 0.05, disguise: 0.5, adjustmentSpeed: 0.84, leverage: 'outside', runFit: 'contain', preferredCalls: { nickel_blitz: 1.2, zone_blitz: 1.15, cover_3: 1.05 } },
  NEP: { key: 'situational_match', label: 'Situational Match', preferredShells: { single_high: 0.95, two_high: 1.12, quarters: 1.12, zero: 0.55 }, pressureBias: 0.1, runCommitment: 0, disguise: 0.8, adjustmentSpeed: 0.9, leverage: 'inside', runFit: 'gap', preferredCalls: { cover_4: 1.16, tampa_2: 1.1, zone_blitz: 1.08 } },
  NYA: { key: 'split_safety', label: 'Split-Safety Match', preferredShells: { single_high: 0.78, two_high: 1.3, quarters: 1.15, zero: 0.5 }, pressureBias: 0.08, runCommitment: -0.08, disguise: 0.75, adjustmentSpeed: 0.8, leverage: 'over_top', runFit: 'alley', preferredCalls: { cover_4: 1.16, dime: 1.12, cover_2: 1.08 } },
  BAL: { key: 'pressure_front', label: 'Pressure Front', preferredShells: { single_high: 1.15, two_high: 0.8, quarters: 0.72, zero: 1.2 }, pressureBias: 0.5, runCommitment: 0.18, disguise: 0.7, adjustmentSpeed: 0.7, leverage: 'press', runFit: 'spill', preferredCalls: { zero_blitz: 1.22, zone_blitz: 1.16, engage_8: 1.1 } },
  CIN: { key: 'coverage_rush', label: 'Coverage Rush', preferredShells: { single_high: 0.95, two_high: 1.08, quarters: 1.1, zero: 0.45 }, pressureBias: -0.12, runCommitment: -0.02, disguise: 0.62, adjustmentSpeed: 0.76, leverage: 'over_top', runFit: 'gap', preferredCalls: { cover_4: 1.12, cover_3: 1.1, dime: 1.08 } },
  CLE: { key: 'gap_control', label: 'Gap Control', preferredShells: { single_high: 1.0, two_high: 0.86, quarters: 0.7, zero: 1.05 }, pressureBias: 0.18, runCommitment: 0.38, disguise: 0.4, adjustmentSpeed: 0.58, leverage: 'inside', runFit: 'box', preferredCalls: { engage_8: 1.2, run_contain: 1.16, cover_3: 1.05 } },
  PIT: { key: 'blitz_front', label: 'Blitz Front', preferredShells: { single_high: 1.14, two_high: 0.72, quarters: 0.6, zero: 1.18 }, pressureBias: 0.58, runCommitment: 0.3, disguise: 0.58, adjustmentSpeed: 0.65, leverage: 'press', runFit: 'spill', preferredCalls: { zone_blitz: 1.2, nickel_blitz: 1.18, zero_blitz: 1.16 } },
  HOU: { key: 'multiple_front', label: 'Multiple Front', preferredShells: { single_high: 1.08, two_high: 1.0, quarters: 0.92, zero: 0.78 }, pressureBias: 0.22, runCommitment: 0.12, disguise: 0.68, adjustmentSpeed: 0.72, leverage: 'outside', runFit: 'gap', preferredCalls: { zone_blitz: 1.13, cover_3: 1.1, nickel_blitz: 1.08 } },
  IND: { key: 'press_bail', label: 'Press-and-Bail', preferredShells: { single_high: 1.08, two_high: 0.95, quarters: 0.92, zero: 0.62 }, pressureBias: 0.15, runCommitment: 0.08, disguise: 0.55, adjustmentSpeed: 0.68, leverage: 'outside', runFit: 'contain', preferredCalls: { man_coverage: 1.13, cover_3: 1.08, run_contain: 1.1 } },
  JAX: { key: 'edge_contain', label: 'Edge Contain', preferredShells: { single_high: 1.1, two_high: 0.82, quarters: 0.74, zero: 0.86 }, pressureBias: 0.2, runCommitment: 0.26, disguise: 0.45, adjustmentSpeed: 0.62, leverage: 'outside', runFit: 'contain', preferredCalls: { run_contain: 1.24, cover_3: 1.08, nickel_blitz: 1.08 } },
  TEN: { key: 'hybrid_match', label: 'Hybrid Match', preferredShells: { single_high: 1.0, two_high: 1.05, quarters: 1.0, zero: 0.7 }, pressureBias: 0.16, runCommitment: 0.08, disguise: 0.64, adjustmentSpeed: 0.75, leverage: 'inside', runFit: 'gap', preferredCalls: { cover_3: 1.1, zone_blitz: 1.1, cover_4: 1.08 } },
  DEN: { key: 'deep_quarters', label: 'Deep Quarters', preferredShells: { single_high: 0.72, two_high: 1.0, quarters: 1.38, zero: 0.35 }, pressureBias: -0.2, runCommitment: -0.12, disguise: 0.7, adjustmentSpeed: 0.78, leverage: 'over_top', runFit: 'light_box', preferredCalls: { quarter: 1.25, cover_4: 1.2, dime: 1.1 } },
  KCM: { key: 'simulated_pressure', label: 'Simulated Pressure', preferredShells: { single_high: 1.0, two_high: 1.15, quarters: 1.0, zero: 0.72 }, pressureBias: 0.28, runCommitment: 0.02, disguise: 0.88, adjustmentSpeed: 0.82, leverage: 'inside', runFit: 'gap', preferredCalls: { zone_blitz: 1.18, tampa_2: 1.12, cover_3: 1.08 } },
  LVR: { key: 'man_pressure', label: 'Man Pressure', preferredShells: { single_high: 1.28, two_high: 0.65, quarters: 0.55, zero: 1.12 }, pressureBias: 0.46, runCommitment: 0.16, disguise: 0.52, adjustmentSpeed: 0.66, leverage: 'press', runFit: 'spill', preferredCalls: { man_coverage: 1.16, nickel_blitz: 1.2, zero_blitz: 1.12 } },
  LAS: { key: 'two_high_match', label: 'Two-High Match', preferredShells: { single_high: 0.78, two_high: 1.3, quarters: 1.18, zero: 0.4 }, pressureBias: -0.02, runCommitment: -0.04, disguise: 0.78, adjustmentSpeed: 0.82, leverage: 'over_top', runFit: 'alley', preferredCalls: { cover_4: 1.15, cover_2: 1.1, dime: 1.08 } },
  DAL: { key: 'aggressive_quarters', label: 'Aggressive Quarters', preferredShells: { single_high: 0.86, two_high: 1.0, quarters: 1.28, zero: 0.64 }, pressureBias: 0.24, runCommitment: 0.06, disguise: 0.62, adjustmentSpeed: 0.75, leverage: 'over_top', runFit: 'alley', preferredCalls: { cover_4: 1.2, quarter: 1.1, zone_blitz: 1.08 } },
  NYE: { key: 'disguise_pressure', label: 'Disguise and Pressure', preferredShells: { single_high: 1.15, two_high: 1.02, quarters: 0.8, zero: 0.98 }, pressureBias: 0.34, runCommitment: 0.16, disguise: 0.86, adjustmentSpeed: 0.78, leverage: 'press', runFit: 'spill', preferredCalls: { zone_blitz: 1.16, man_coverage: 1.12, nickel_blitz: 1.14 } },
  PHI: { key: 'wide_front', label: 'Wide Front Pressure', preferredShells: { single_high: 1.08, two_high: 0.88, quarters: 0.72, zero: 1.02 }, pressureBias: 0.4, runCommitment: 0.22, disguise: 0.55, adjustmentSpeed: 0.7, leverage: 'outside', runFit: 'spill', preferredCalls: { zone_blitz: 1.17, run_contain: 1.12, nickel_blitz: 1.1 } },
  WAS: { key: 'zone_match', label: 'Zone Match', preferredShells: { single_high: 0.9, two_high: 1.1, quarters: 1.12, zero: 0.5 }, pressureBias: 0.04, runCommitment: 0.02, disguise: 0.74, adjustmentSpeed: 0.86, leverage: 'inside', runFit: 'gap', preferredCalls: { cover_3: 1.14, cover_4: 1.12, tampa_2: 1.08 } },
  CHI: { key: 'bear_front', label: 'Bear Front', preferredShells: { single_high: 1.08, two_high: 0.7, quarters: 0.6, zero: 1.16 }, pressureBias: 0.3, runCommitment: 0.48, disguise: 0.38, adjustmentSpeed: 0.55, leverage: 'inside', runFit: 'box', preferredCalls: { engage_8: 1.2, goal_line: 1.08, run_contain: 1.16 } },
  DET: { key: 'aggressive_run_fit', label: 'Aggressive Run Fit', preferredShells: { single_high: 1.12, two_high: 0.8, quarters: 0.68, zero: 1.08 }, pressureBias: 0.3, runCommitment: 0.42, disguise: 0.45, adjustmentSpeed: 0.64, leverage: 'inside', runFit: 'spill', preferredCalls: { engage_8: 1.16, zone_blitz: 1.12, run_contain: 1.15 } },
  GBP: { key: 'pattern_match', label: 'Pattern Match', preferredShells: { single_high: 0.82, two_high: 1.08, quarters: 1.22, zero: 0.48 }, pressureBias: 0.02, runCommitment: -0.02, disguise: 0.76, adjustmentSpeed: 0.82, leverage: 'over_top', runFit: 'alley', preferredCalls: { cover_4: 1.18, quarter: 1.1, cover_3: 1.08 } },
  MIN: { key: 'pressure_match', label: 'Pressure Match', preferredShells: { single_high: 1.08, two_high: 1.0, quarters: 0.82, zero: 0.9 }, pressureBias: 0.32, runCommitment: 0.14, disguise: 0.7, adjustmentSpeed: 0.75, leverage: 'inside', runFit: 'spill', preferredCalls: { zone_blitz: 1.16, cover_3: 1.1, nickel_blitz: 1.1 } },
  ATL: { key: 'cover_three_rally', label: 'Cover Three Rally', preferredShells: { single_high: 1.3, two_high: 0.82, quarters: 0.7, zero: 0.5 }, pressureBias: 0.04, runCommitment: 0.1, disguise: 0.58, adjustmentSpeed: 0.7, leverage: 'flat', runFit: 'gap', preferredCalls: { cover_3: 1.25, run_contain: 1.08, zone_blitz: 1.06 } },
  CAP: { key: 'nickel_match', label: 'Nickel Match', preferredShells: { single_high: 0.82, two_high: 1.16, quarters: 1.2, zero: 0.46 }, pressureBias: 0.12, runCommitment: -0.1, disguise: 0.72, adjustmentSpeed: 0.82, leverage: 'inside', runFit: 'alley', preferredCalls: { dime: 1.18, cover_4: 1.12, nickel_blitz: 1.08 } },
  NOS: { key: 'fire_zone', label: 'Fire Zone', preferredShells: { single_high: 1.12, two_high: 0.86, quarters: 0.7, zero: 0.88 }, pressureBias: 0.38, runCommitment: 0.12, disguise: 0.58, adjustmentSpeed: 0.68, leverage: 'outside', runFit: 'spill', preferredCalls: { zone_blitz: 1.22, nickel_blitz: 1.1, cover_3: 1.08 } },
  TAM: { key: 'tampa_shell', label: 'Tampa Shell', preferredShells: { single_high: 0.72, two_high: 1.35, quarters: 0.95, zero: 0.38 }, pressureBias: -0.08, runCommitment: -0.02, disguise: 0.62, adjustmentSpeed: 0.74, leverage: 'hook', runFit: 'gap', preferredCalls: { tampa_2: 1.3, cover_2: 1.16, cover_3: 1.06 } },
  ARC: { key: 'dime_discipline', label: 'Dime Discipline', preferredShells: { single_high: 0.62, two_high: 1.18, quarters: 1.24, zero: 0.3 }, pressureBias: -0.22, runCommitment: -0.2, disguise: 0.8, adjustmentSpeed: 0.88, leverage: 'over_top', runFit: 'light_box', preferredCalls: { dime: 1.22, quarter: 1.18, cover_4: 1.12 } },
  LAR: { key: 'disguise_quarters', label: 'Disguise Quarters', preferredShells: { single_high: 0.82, two_high: 1.12, quarters: 1.3, zero: 0.46 }, pressureBias: 0.1, runCommitment: -0.04, disguise: 0.9, adjustmentSpeed: 0.84, leverage: 'over_top', runFit: 'alley', preferredCalls: { cover_4: 1.2, quarter: 1.14, zone_blitz: 1.06 } },
  SF4: { key: 'wide_nine_contain', label: 'Wide-Nine Contain', preferredShells: { single_high: 1.08, two_high: 0.9, quarters: 0.78, zero: 0.75 }, pressureBias: 0.24, runCommitment: 0.2, disguise: 0.52, adjustmentSpeed: 0.72, leverage: 'outside', runFit: 'contain', preferredCalls: { run_contain: 1.2, cover_3: 1.1, zone_blitz: 1.08 } },
  SEA: { key: 'legion_quarters', label: 'Legion Quarters', preferredShells: { single_high: 0.9, two_high: 1.02, quarters: 1.34, zero: 0.52 }, pressureBias: 0.12, runCommitment: 0.02, disguise: 0.78, adjustmentSpeed: 0.8, leverage: 'outside', runFit: 'alley', preferredCalls: { cover_4: 1.22, quarter: 1.14, cover_3: 1.08 } },
};

export function defaultTeamDefensiveIdentity(abbr: string): TeamDefensiveIdentity {
  // Stable fallback for legacy saves, custom teams, and future expansion slots.
  let hash = 2166136261;
  for (const ch of abbr) { hash ^= ch.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  const variants: TeamDefensiveIdentity[] = [
    { key: 'default_zone', label: 'Balanced Zone', preferredShells: { single_high: 1.05, two_high: 1.05, quarters: 1, zero: 0.55 }, pressureBias: 0, runCommitment: 0, disguise: 0.55, adjustmentSpeed: 0.65, leverage: 'inside', runFit: 'gap', preferredCalls: { cover_3: 1.08 } },
    { key: 'default_man', label: 'Balanced Man', preferredShells: { single_high: 1.15, two_high: 0.9, quarters: 0.82, zero: 0.72 }, pressureBias: 0.12, runCommitment: 0.08, disguise: 0.45, adjustmentSpeed: 0.62, leverage: 'press', runFit: 'gap', preferredCalls: { man_coverage: 1.08 } },
    { key: 'default_match', label: 'Balanced Match', preferredShells: { single_high: 0.9, two_high: 1.05, quarters: 1.12, zero: 0.5 }, pressureBias: 0.04, runCommitment: -0.04, disguise: 0.68, adjustmentSpeed: 0.74, leverage: 'over_top', runFit: 'alley', preferredCalls: { cover_4: 1.08 } },
  ];
  return { ...variants[Math.abs(hash) % variants.length]!, preferredShells: { ...variants[Math.abs(hash) % variants.length]!.preferredShells }, preferredCalls: { ...variants[Math.abs(hash) % variants.length]!.preferredCalls } };
}


// ─────────────────────────────────────────────────────────────────────────────
// [TEAM ROSTER]  — top-level object consumed by every game mode
// ─────────────────────────────────────────────────────────────────────────────

export interface TeamRoster2026 {
  abbr: string;           // 3-letter team abbreviation
  team: string;           // fictional full team name
  coaching: CoachingStaff;
  players: RatedPlayer[];
  defensiveIdentity?: TeamDefensiveIdentity;
   /** Explicit personnel order for the depth-chart screen. Keys use the UI
    * groups plus source-card aliases (LDE, NT, RDE, WLB, LILB, RILB, SLB,
    * LCB, RCB, NB); values use `${jersey}|${display name}` so the authored
    * lineup survives OVR ties. */
  depthChart?: Record<string, string[]>;
  /** Team-specific defensive packages shown in the Franchise handbook and
   * used as the human-readable bridge between fronts and play calls. */
  defensiveFormations?: TeamDefensiveFormation[];
}

export interface TeamDefensiveFormation {
  id: string;
  label: string;
  front: string;
  coverage: string;
  personnel: string;
  description: string;
  calls: string[];
}

// ─────────────────────────────────────────────────────────────────────────────
// [VALIDATION]  — creation-time schema checks
// ─────────────────────────────────────────────────────────────────────────────

/** Attributes that belong only on players, never on coaching-staff entries. */
const _PLAYER_ONLY_ATTRS: (keyof RatedPlayer)[] = ['spd', 'acc', 'str', 'tak', 'cat'];

/**
 * Validate a partial RatedPlayer before insertion.
 * Returns a (possibly empty) list of human-readable error strings.
 * Missing appearance fields are filled with safe defaults — never throws.
 */
export function validateRatedPlayer(
  p: Partial<RatedPlayer>,
  existingNums?: number[],
): string[] {
  const errors: string[] = [];
  const isCoach = p.pos === undefined || (p.role ?? '').toLowerCase().includes('coach');

  // (a) Coaches must not carry player-only attributes
  if (isCoach) {
    for (const k of _PLAYER_ONLY_ATTRS) {
      if (p[k] !== undefined && (p[k] as number) !== 0) {
        errors.push(`Coach record has player-only attribute '${k}'=${p[k]}; remove it.`);
      }
    }
  }

  // (b) Jersey number uniqueness (if an existing-num list is provided)
  if (existingNums && p.num !== undefined && existingNums.includes(p.num)) {
    errors.push(`Jersey number ${p.num} already exists in this team — must be unique.`);
  }

  // (c) Fill missing appearance fields with safe defaults; warn but never throw
  if ((p as Partial<RatedPlayer>).skinTone === undefined) {
    (p as any).skinTone = 0;
    console.warn('[validateRatedPlayer] skinTone missing — defaulting to 0');
  }
  if ((p as Partial<RatedPlayer>).hairIdx === undefined) {
    (p as any).hairIdx = 0;
    console.warn('[validateRatedPlayer] hairIdx missing — defaulting to 0');
  }
  if ((p as Partial<RatedPlayer>).hairColor === undefined) {
    (p as any).hairColor = 'black';
    console.warn('[validateRatedPlayer] hairColor missing — defaulting to "black"');
  }

  return errors;
}

// ─── Complete league-wide staff identity generation ────────────────────────
// The authored roster intentionally keeps the old compact coaching fields
// readable. These helpers fill the richer identity layer once, after canon
// overrides are applied, so every team has four complete staff profiles.
const _COACH_FIRST_NAMES = [...SHARED_FIRST_NAMES];
const _COACH_LAST_NAMES = [...SHARED_LAST_NAMES];
const _COACH_CITIES = [...SHARED_HOMETOWNS];
const _COACH_SCHOOLS = [
  'Great Lakes State', 'North Valley', 'Piedmont Tech', 'Red River College',
  'Coastal Plains', 'Mountain State', 'Metro State', 'Atlantic Union',
];

function _coachHash(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function _coachRating(seed: string, offset: number, min = 62, max = 94): number {
  return min + (_coachHash(`${seed}:${offset}`) % (max - min + 1));
}

function _coachName(name: string | undefined, seed: string, role: CoachRole): {
  name: string; firstName: string; lastName: string;
} {
  const explicit = (name ?? '').trim();
  const generated = explicit || `${_COACH_FIRST_NAMES[_coachHash(`${seed}:${role}:first`) % _COACH_FIRST_NAMES.length]} ${_COACH_LAST_NAMES[_coachHash(`${seed}:${role}:last`) % _COACH_LAST_NAMES.length]}`;
  const parts = generated.split(/\s+/);
  return {
    name: generated,
    firstName: parts[0] ?? generated,
    lastName: parts.slice(1).join(' ') || 'Coach',
  };
}

function _coachPersona(coaching: CoachingStaff, role: CoachRole): CoachPersona {
  if (role === 'OC') {
    if (coaching.off === 'Run Heavy') return 'ground_and_pound';
    if (coaching.off === 'Air Raid' || coaching.off === 'Vertical Attack') return 'gunslinger';
    if (coaching.off === 'RPO-focused') return 'innovator';
    return 'situational_manager';
  }
  if (role === 'DC') {
    if (coaching.def === 'Blitz Heavy') return 'blitz_aggressor';
    if (coaching.def === 'Zone Coverage') return 'zone_master';
    return coaching.def === 'Man Coverage' ? 'blitz_aggressor' : 'situational_manager';
  }
  if (role === 'STC') return 'specialist';
  if (coaching.hcType === 'Aggressive') return 'innovator';
  if (coaching.hcType === 'Conservative') return 'situational_manager';
  return coaching.hcType === 'Defensive-minded' ? 'zone_master' : 'situational_manager';
}

function _coachProfile(
  abbr: string,
  teamName: string,
  coaching: CoachingStaff,
  role: CoachRole,
  explicitName?: string,
): CoachIdentityProfile {
  const seed = `${abbr}:${role}:${explicitName ?? ''}`;
  const named = _coachName(explicitName, abbr, role);
  const persona = _coachPersona(coaching, role);
  const base = _coachRating(seed, 1);
  const aggression = Math.max(40, Math.min(99,
    _coachRating(seed, 2, 50, 94) + ((coaching.hcAggressiveness ?? coaching.fourthDownAggression ?? 70) - 70) / 4,
  ));
  const attributes: CoachIdentityAttributes = {
    playCallingIQ: _coachRating(seed, 3, 58, 97),
    adaptability: _coachRating(seed, 4, 58, 97),
    aggression,
    situationalIQ: _coachRating(seed, 5, 58, 97),
    playerDevelopment: coaching.playerDevelopment ?? _coachRating(seed, 6),
    clockManagement: coaching.clockMgmt ?? _coachRating(seed, 7),
    riskManagement: coaching.riskTolerance ?? _coachRating(seed, 8),
    runGame: _coachRating(seed, 9, 55, 96),
    passGame: _coachRating(seed, 10, 55, 96),
    pressure: _coachRating(seed, 11, 55, 96),
    coverage: _coachRating(seed, 12, 55, 96),
    runFit: _coachRating(seed, 13, 55, 96),
    disguise: _coachRating(seed, 14, 55, 96),
    kickPower: _coachRating(seed, 15, 55, 96),
    kickAccuracy: _coachRating(seed, 16, 55, 96),
    returnGame: _coachRating(seed, 17, 55, 96),
    coverageTeams: _coachRating(seed, 18, 55, 96),
    teaching: _coachRating(seed, 19, 58, 97),
  };

  // Make the role's lane visibly matter without turning any one coach into a
  // hidden player-rating multiplier.
  if (role === 'OC') {
    attributes.passGame = Math.max(attributes.passGame, coaching.off === 'Air Raid' ? 86 : 70);
    attributes.runGame = Math.max(attributes.runGame, coaching.off === 'Run Heavy' ? 86 : 70);
  } else if (role === 'DC') {
    attributes.pressure = Math.max(attributes.pressure, coaching.def === 'Blitz Heavy' ? 86 : 70);
    attributes.coverage = Math.max(attributes.coverage, coaching.def === 'Zone Coverage' ? 86 : 70);
  } else if (role === 'STC') {
    attributes.kickAccuracy = Math.max(attributes.kickAccuracy, 72);
    attributes.coverageTeams = Math.max(attributes.coverageTeams, 72);
    attributes.returnGame = Math.max(attributes.returnGame, 72);
  }

  const philosophy =
    role === 'HC' ? `${coaching.hcType ?? 'Balanced'} leadership · ${coaching.fourthDownAggression ?? 50}/100 fourth-down aggression`
    : role === 'OC' ? `${coaching.off} · ${coaching.tempo} tempo · ${persona.replaceAll('_', ' ')}`
    : role === 'DC' ? `${coaching.def} · pressure ${attributes.pressure}/99 · disguise ${attributes.disguise}/99`
    : `Field-position specialist · kick precision ${attributes.kickAccuracy}/99 · return detail ${attributes.returnGame}/99`;

  return {
    role,
    ...named,
    age: 34 + (_coachHash(`${seed}:age`) % 29),
    heightIn: 66 + (_coachHash(`${seed}:height`) % 17),
    weightLb: 165 + (_coachHash(`${seed}:weight`) % 111),
    persona,
    philosophy,
    identity: `${persona.replaceAll('_', ' ')} ${role} for ${teamName}`,
    biography: `${named.name} is the ${role === 'HC' ? 'head coach' : role === 'OC' ? 'offensive coordinator' : role === 'DC' ? 'defensive coordinator' : 'special teams coordinator'} of ${teamName}. ${philosophy}.`,
    hometown: _COACH_CITIES[_coachHash(`${seed}:city`) % _COACH_CITIES.length]!,
    almaMater: _COACH_SCHOOLS[_coachHash(`${seed}:school`) % _COACH_SCHOOLS.length]!,
    attributes,
  };
}

// ─── Custom 2026 canon coaching overrides ───
// User-mandated assignments for the alternate-universe season. Applied at
// module-eval time below so any consumer reading from ROSTER_DB_2026 sees
// the canonical staff.
export const COACHING_CANON_2026: Record<string, Partial<CoachingStaff>> = {
  // Requested named assignments in the fictional team universe.
  LAS: {
    ocName: 'Mike McDaniel',
    off: 'RPO-focused',
    tempo: 'Fast',
    ocAggressiveness: 88,
    notes: 'Motion-heavy spacing, RPO answers, and creative perimeter formations',
  },
  MIA: {
    hc: 'Jeff Hafley',
    hcType: 'Defensive-minded',
    def: 'Man Coverage',
    hcAggressiveness: 82,
    fourthDownAggression: 76,
    gameAdjustment: 91,
    notes: 'Aggressive press coverage with fast second-half defensive adjustments',
  },
  ATL: {
    hc: 'Kevin Stefanski',
    hcType: 'Offensive-minded',
    off: 'West Coast',
    tempo: 'Average',
    fourthDownAggression: 74,
    clockMgmt: 90,
    playerDevelopment: 88,
    notes: 'Play-action sequencing, condensed formations, and disciplined game management',
  },
  // Giants: John Harbaugh (defensive-minded, aggressive on 4th down)
  NYE: {
    hc: 'John Harbaugh', hcType: 'Defensive-minded',
    hcAggressiveness: 86, fourthDownAggression: 90,
    clockMgmt: 92, riskTolerance: 80, playerDevelopment: 88, gameAdjustment: 92,
    hcSkinTone: 2, hcFaceIdx: 4, hcHairIdx: 6, hcHairColor: 'gray',
    ocName: 'Matt Nagy',
    ocAggressiveness: 82,
    dcName: 'Dennard Wilson',
    stcName: 'Chris Horton', stcAggressiveness: 80,
  },
  // Titans: Robert Saleh HC (defensive-minded, conservative) + Brian Daboll OC (Air Raid)
  TEN: {
    hc: 'Robert Saleh', hcType: 'Defensive-minded',
    hcAggressiveness: 70, fourthDownAggression: 66,
    clockMgmt: 80, riskTolerance: 62, playerDevelopment: 84, gameAdjustment: 80,
    def: 'Hybrid', dcName: 'Robert Saleh', dcAggressiveness: 78,
    ocName: 'Brian Daboll', off: 'Air Raid', ocAggressiveness: 88,
    notes: 'Saleh-led hybrid front, Daboll Air Raid passing concepts',
  },
  // ── 2026 Coaching Carousel ──
  DET: {
    hc: 'Dan Campbell', hcType: 'Aggressive',
    hcAggressiveness: 99, fourthDownAggression: 96,
    clockMgmt: 86, riskTolerance: 96, playerDevelopment: 92, gameAdjustment: 90,
    hcSkinTone: 2, hcFaceIdx: 6, hcHairIdx: 10, hcHairColor: 'bald',
    stcName: 'Dave Fipp', stcAggressiveness: 84,
    notes: 'Bite kneecaps. Ultra-aggressive 4th-down identity.',
  },
  PHI: {
    hc: 'Nick Sirianni', hcType: 'Offensive-minded',
    hcAggressiveness: 88, fourthDownAggression: 92,
    clockMgmt: 82, riskTolerance: 86, playerDevelopment: 84, gameAdjustment: 86,
    off: 'RPO-focused', tempo: 'Fast',
    notes: 'Tush-push enforcer, RPO + run-heavy with Hurts as runner',
  },
  NEP: {
    hc: 'Mike Vrabel', hcType: 'Defensive-minded',
    hcAggressiveness: 82, fourthDownAggression: 76,
    clockMgmt: 88, riskTolerance: 72, playerDevelopment: 86, gameAdjustment: 88,
    def: 'Hybrid', dcAggressiveness: 84,
    hcSkinTone: 2, hcFaceIdx: 2, hcHairIdx: 5, hcHairColor: 'brown',
    stcName: 'Joe Judge', stcAggressiveness: 76,
    notes: 'Physical, situational football — disciplined fronts',
  },
  LAR: {
    hc: 'Sean McVay', hcType: 'Offensive-minded',
    hcAggressiveness: 90, fourthDownAggression: 82,
    clockMgmt: 92, riskTolerance: 80, playerDevelopment: 88, gameAdjustment: 96,
    off: 'West Coast', tempo: 'Fast', ocAggressiveness: 90,
    hcSkinTone: 1, hcFaceIdx: 5, hcHairIdx: 3, hcHairColor: 'brown',
    stcName: 'Ejiro Evero', stcAggressiveness: 78,
    notes: 'Wide-zone, play-action concepts off 11 personnel',
  },
  SF4: {
    hc: 'Kyle Shanahan', hcType: 'Offensive-minded',
    hcAggressiveness: 86, fourthDownAggression: 80,
    clockMgmt: 88, riskTolerance: 78, playerDevelopment: 90, gameAdjustment: 96,
    off: 'West Coast', tempo: 'Average', ocAggressiveness: 88,
    hcSkinTone: 1, hcFaceIdx: 4, hcHairIdx: 5, hcHairColor: 'blonde',
    stcName: 'Brian Schneider', stcAggressiveness: 82,
    notes: 'Outside-zone identity, scheming receivers open',
  },
  SEA: {
    hc: 'Mike Macdonald', hcType: 'Defensive-minded',
    hcAggressiveness: 80, fourthDownAggression: 74,
    clockMgmt: 84, riskTolerance: 72, playerDevelopment: 86, gameAdjustment: 90,
    def: 'Hybrid', dcAggressiveness: 88,
    hcSkinTone: 2, hcFaceIdx: 0, hcHairIdx: 2, hcHairColor: 'brown',
    stcName: 'Larry Izzo', stcAggressiveness: 80,
    notes: 'Multiple-look defense, late-down coverage disguises',
  },
  DAL: {
    hc: 'Brian Schottenheimer', hcType: 'Offensive-minded',
    hcAggressiveness: 78, fourthDownAggression: 74,
    clockMgmt: 80, riskTolerance: 70, playerDevelopment: 78, gameAdjustment: 80,
    off: 'Balanced', tempo: 'Average', ocAggressiveness: 80,
    notes: 'Pass-first balanced attack with downhill run game',
  },
  // Bills: Joe Brady promoted to HC
  BUF: {
    hc: 'Joe Brady', hcType: 'Offensive-minded',
    hcAggressiveness: 90, fourthDownAggression: 84,
    clockMgmt: 80, riskTolerance: 86, playerDevelopment: 84, gameAdjustment: 86,
    off: 'Vertical Attack', tempo: 'Fast', ocAggressiveness: 90,
    notes: 'Allen-led RPO + designed QB runs in red zone',
  },
  // Raiders: Klint Kubiak elevated to HC
  LVR: {
    hc: 'Klint Kubiak', hcType: 'Offensive-minded',
    hcAggressiveness: 82, fourthDownAggression: 78,
    clockMgmt: 82, riskTolerance: 76, playerDevelopment: 82, gameAdjustment: 84,
    off: 'West Coast', tempo: 'Average', ocAggressiveness: 82,
    notes: 'Shanahan-tree wide-zone, play-action layering',
  },
  // Steelers: Mike McCarthy takes over
  PIT: {
    hc: 'Mike McCarthy', hcType: 'Offensive-minded',
    hcAggressiveness: 76, fourthDownAggression: 72,
    clockMgmt: 88, riskTolerance: 70, playerDevelopment: 84, gameAdjustment: 84,
    off: 'Balanced', tempo: 'Average', ocAggressiveness: 80,
    notes: 'Pro-style West Coast offense, two-back personnel groupings',
  },
  // Browns: Todd Monken elevated to HC
  CLE: {
    hc: 'Todd Monken', hcType: 'Offensive-minded',
    hcAggressiveness: 86, fourthDownAggression: 82,
    clockMgmt: 80, riskTolerance: 80, playerDevelopment: 84, gameAdjustment: 84,
    off: 'Air Raid', tempo: 'Fast', ocAggressiveness: 90,
    notes: 'Spread sets, vertical concepts off motion',
  },
  // Chiefs: Andy Reid (canonical)
  KCM: {
    hc: 'Andy Reid', hcType: 'Offensive-minded',
    hcAggressiveness: 92, fourthDownAggression: 86,
    clockMgmt: 78, riskTolerance: 86, playerDevelopment: 92, gameAdjustment: 98,
    off: 'West Coast', tempo: 'Fast', ocAggressiveness: 92,
    hcSkinTone: 2, hcFaceIdx: 3, hcHairIdx: 5, hcHairColor: 'gray',
    stcName: 'Dave Toub', stcAggressiveness: 90,
    notes: 'Mahomes-led West Coast/spread hybrid, late-game wizardry',
  },
};

// Apply canon overrides at module load. Safe: ROSTER_DB_2026 is a const ref,
// but its property values are mutable plain objects.
function _applyCoachingCanon(): void {
  for (const [abbr, override] of Object.entries(COACHING_CANON_2026)) {
    const team = ROSTER_DB_2026[abbr];
    if (team) team.coaching = { ...team.coaching, ...override };
  }
}

function _ensureCompleteCoachingStaff(): void {
  for (const team of Object.values(ROSTER_DB_2026)) {
    const c = team.coaching;
    const hcProfile = c.hcProfile ?? _coachProfile(team.abbr, team.team, c, 'HC', c.hc);
    const ocProfile = c.ocProfile ?? _coachProfile(team.abbr, team.team, c, 'OC', c.ocName);
    const dcProfile = c.dcProfile ?? _coachProfile(team.abbr, team.team, c, 'DC', c.dcName);
    const stcProfile = c.stcProfile ?? _coachProfile(team.abbr, team.team, c, 'STC', c.stcName);

    // Keep legacy display fields in sync so old coaching cards, save exports,
    // and the new identity cards all show the same person.
    c.hc = hcProfile.name;
    c.ocName = ocProfile.name;
    c.dcName = dcProfile.name;
    c.stcName = stcProfile.name;
    c.hcProfile = hcProfile;
    c.ocProfile = ocProfile;
    c.dcProfile = dcProfile;
    c.stcProfile = stcProfile;
  }
}

export const ROSTER_DB_2026: Record<string, TeamRoster2026> = {
  // ════════════════════════ AFC EAST ════════════════════════
  BUF: {
    abbr: 'BUF', team: 'Buffalo Guardians',
    coaching: { hc: 'Joe Brady', off: 'Vertical Attack', def: 'Hybrid', fourthDownAggression: 78, tempo: 'Fast', notes: 'Allen-led RPO + designed QB runs in red zone' },
    players: [
// Real Player: Josh Allen (Elite Franchise Dual-Threat Gunslinger)
{ num: 17, name: 'Nathan Brooks', pos: 'QB', ovr: 97, arch: 'Gunslinger', role: 'Elite Quarterback', draftPick: 7, draftRound: 1, draftYear: 2018, draftTeam: 'BUF', age: 30, experience_years: 8, inj: 88, sta: 90, clutch_factor: 95, spd: 88, agi: 82, str: 92, awr: 92, thp: 98, tha: 89, throwOnRun: 85, throwUnderPressure: 92, breakSack: 82, playAction: 88, skinTone: 0, faceIdx: 5, hairIdx: 4, hairColor: 'brown', facialHair: 'mustache', 
  tendencies: { QB: { pocketPresence: 91, pocketPatience: 76, pocketMovement: 90, pressureEscape: 96, scrambleFrequency: 86, throwOnRun: 95, aggression: 95, riskTaking: 84, conservativePlay: 25, checkdownFrequency: 42, throwawayFrequency: 35, adaptiveDecisionMaking: 91, deepPassFrequency: 92, mediumPassFrequency: 88, shortPassFrequency: 72, contestedThrowFrequency: 89, redZoneAggression: 96, playActionFrequency: 88, rpoKeepFrequency: 85, quickReleasePreference: 74, offPlatformPreference: 97, designedRunFrequency: 84, clutchAggression: 97, turnoverAvoidance: 68, pressureDecisionMaking: 92, highVariancePreference: 82 } }, contract: { totalValue: 330, incentiveCap: 350, yearsRemaining: 5, expiryYear: 2031, noTradeClause: true, rollingGuarantee: 250, annualBreakdown: [ { year: 2026, cash: 58, guaranteedCash: 58, guaranteeType: 'rolling' }, { year: 2027, cash: 55, guaranteedCash: 55, guaranteeType: 'rolling' }, { year: 2028, cash: 52, guaranteedCash: 52, guaranteeType: 'rolling' }, { year: 2029, cash: 50, guaranteedCash: 45, guaranteeType: 'rolling' }, { year: 2030, cash: 48, guaranteedCash: 40, guaranteeType: 'rolling' } ] }, awards: [ { icon: '🏆', label: 'MVP', desc: '2024', year: 2024 }, { icon: '🏟️', label: 'GRAND IRON CLASSIC  ×2', desc: '2020, 2023', year: 2023 } ]
},

// Real Player: Kyle Allen (Veteran Pocket-Passer Backup QB)
{ num: 11, name: 'Kyler Aldridge', pos: 'QB', ovr: 72, arch: 'Pocket Passer', role: 'Primary Backup QB', draftPick: 256, draftRound: 7, draftYear: 2018, draftTeam: 'CAR', age: 30, birthday: '1996-03-08', college: 'Houston', height: 75, weight: 210, experience_years: 8, inj: 86, sta: 84, clutch_factor: 73, spd: 72, acc: 76, agi: 72, str: 70, awr: 76, thp: 84, tha: 76, throwOnRun: 74, throwUnderPressure: 71, breakSack: 68, playAction: 78, skinTone: 0, faceIdx: 3, hairIdx: 2, hairColor: 'brown', tendencies: { QB: { pocketPresence: 72, pocketPatience: 76, pocketMovement: 66, pressureEscape: 56, scrambleFrequency: 28, throwOnRun: 64, aggression: 68, riskTaking: 64, conservativePlay: 62, checkdownFrequency: 74, throwawayFrequency: 66, adaptiveDecisionMaking: 72, deepPassFrequency: 62, mediumPassFrequency: 74, shortPassFrequency: 78, contestedThrowFrequency: 58, redZoneAggression: 65, playActionFrequency: 78, rpoKeepFrequency: 20, quickReleasePreference: 72, offPlatformPreference: 54, designedRunFrequency: 15, clutchAggression: 70, turnoverAvoidance: 64, pressureDecisionMaking: 68, highVariancePreference: 58 } }, contract: { totalValue: 1.4, incentiveCap: 1.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.4, guaranteedCash: 0.35, guaranteeType: 'fully' } ] }, awards: []
},
      // ==================== RUNNING BACKS ====================
      { num: 4, name: "Marcus Coleman", pos: 'RB', ovr: 88, arch: "Elusive", age: 26, draftPick: 63, draftRound: 2, draftYear: 2022, draftTeam: 'BUF', experience_years: 4, inj: 86, sta: 89, clutch_factor: 84, spd: 92, acc: 90, agi: 91, str: 78, cat: 78, awr: 82, tendencies: { RB: { patience: 84, downhillRunning: 76, cutbackFrequency: 92, outsideRunPreference: 88, insideRunPreference: 72, bounceOutsideFrequency: 86, tackleBreaking: 74, fallForwardPreference: 72, contactAvoidance: 88, spinMoveFrequency: 78, jukeFrequency: 91, stiffArmFrequency: 64, homeRunSeeking: 94, conservativeBallSecurity: 82, openFieldAggression: 90, routeRunningFrequency: 86, checkdownTargetPreference: 88, passProtectionPreference: 66, blitzPickupAggression: 64, shortYardagePreference: 58, goalLineAggression: 68, thirdDownUsagePreference: 86 } },
        contract: {
          totalValue: 46, incentiveCap: 48, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false,
          rollingGuarantee: 28.82,
          annualBreakdown: [
            { year: 2026, cash: 10 }, { year: 2027, cash: 12 }, { year: 2028, cash: 11.8 },
            { year: 2029, cash: 12.2 }
          ]
        },
        careerStats: [
            { year: 2022, team: 'BUF', gp: 16, gs: 0, ratt: 89, ryds: 507, rtd: 2, rec: 21, recyds: 180, rectd: 1 },
            { year: 2023, team: 'BUF', gp: 17, gs: 13, ratt: 237, ryds: 1122, rtd: 2, rec: 44, recyds: 445, rectd: 4},
            { year: 2024, team: 'BUF', gp: 17, gs: 17, ratt: 242, ryds: 1072, rtd: 10, rec: 52, recyds: 445, rectd: 1 },
            { year: 2025, team: 'BUF', gp: 17, gs: 17, ratt: 251, ryds: 1115, rtd: 8, rec: 49, recyds: 410, rectd: 3 }
        ]
      }, 
      { num: 26, name: "Darius Powell", pos: "RB", ovr: 76, arch: "Power", age: 25, experience_years: 3, inj: 84, sta: 87, clutch_factor: 78, spd: 86, str: 82, tendencies: { RB: { patience: 78, downhillRunning: 86, cutbackFrequency: 68, outsideRunPreference: 56, insideRunPreference: 86, bounceOutsideFrequency: 44, tackleBreaking: 86, fallForwardPreference: 88, contactAvoidance: 40, spinMoveFrequency: 48, jukeFrequency: 64, stiffArmFrequency: 82, homeRunSeeking: 56, conservativeBallSecurity: 84, openFieldAggression: 76, routeRunningFrequency: 62, checkdownTargetPreference: 66, passProtectionPreference: 86, blitzPickupAggression: 88, shortYardagePreference: 89, goalLineAggression: 88, thirdDownUsagePreference: 74 } }, contract: { totalValue: 9.0, incentiveCap: 10.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 3.2 }, { year: 2027, cash: 3.0 }, { year: 2028, cash: 2.8 } ] }
      },
      { num: 33, name: "Jordan Ellis", pos: "RB", ovr: 74, arch: "Receiving", age: 23, experience_years: 1, inj: 80, sta: 85, spd: 80, agi: 76, cat: 73, rte: 70, tendencies: { RB: { patience: 70, downhillRunning: 64, cutbackFrequency: 72, outsideRunPreference: 74, insideRunPreference: 58, bounceOutsideFrequency: 70, tackleBreaking: 60, fallForwardPreference: 62, contactAvoidance: 76, spinMoveFrequency: 64, jukeFrequency: 75, stiffArmFrequency: 52, homeRunSeeking: 68, conservativeBallSecurity: 78, openFieldAggression: 72, routeRunningFrequency: 86, checkdownTargetPreference: 89, passProtectionPreference: 74, blitzPickupAggression: 72, shortYardagePreference: 52, goalLineAggression: 54, thirdDownUsagePreference: 88 } }, contract: { totalValue: 3.1, incentiveCap: 3.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.0 }, { year: 2028, cash: 1.0 } ] }
      },

      // ==================== WIDE RECEIVERS ====================
      { num: 2, name: 'Devin Moore', pos: 'WR', ovr: 86, arch: 'Possession', age: 27, draftPick: 24, draftRound: 1, draftYear: 2018, draftTeam: 'CAR', experience_years: 5, inj: 90, sta: 88, clutch_factor: 85, spd: 90, agi: 91, acc: 92, cat: 90, rte: 84, awr: 85, tendencies: { WR: { routePrecision: 84, releaseAggression: 86, separationSeeking: 87, deepRouteFrequency: 78, intermediateRouteFrequency: 89, shortRouteFrequency: 86, sidelineRoutePreference: 82, middleFieldRoutePreference: 84, contestedCatchFrequency: 92, spectacularCatchAttempts: 85, possessionCatchPreference: 86, aggressiveCatchAttempts: 88, backShoulderPreference: 84, jumpBallPreference: 86, yardsAfterCatchAggression: 93, tackleBreaking: 89, openFieldJukeFrequency: 87, openFieldSpeedPreference: 88, getOutOfBoundsPreference: 55, blockingEffort: 78, blockingAggression: 76, decoyRouteFrequency: 30, returnUsagePreference: 20 } }, contract: { totalValue: 110, incentiveCap: 110, yearsRemaining: 4, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 81.53, annualBreakdown: [ { year: 2026, cash: 23.74 }, { year: 2027, cash: 23.49 }, { year: 2028, cash: 23.49 }, { year: 2029, cash: 23.49 } ] }
      },
      // Real Player: Khalil Shakir (Elite Slot Separator & YAC Specialist)
      { num: 10, name: 'Kyler Sharp', pos: 'WR', ovr: 84, arch: 'Slot Specialist', role: 'Starting Slot Receiver', age: 26, birthday: '2000-02-03', college: 'Boise State', height: 72, weight: 190, experience_years: 5, clutch_factor: 87, draftYear: 2022, draftTeam: 'BUF', draftRound: 5, draftPick: 148, spd: 90, acc: 93, agi: 94, str: 62, awr: 87, sta: 91, inj: 91, cat: 88, rte: 89, catchingTraffic: 85, spectacularCatch: 82, release: 84, jump: 83, juke: 90, breakTackle: 78, elusiveness: 91, changeOfDirection: 94, ballCarrying: 82, bsv: 80, skinTone: 2, faceIdx: 3, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 91, releaseAggression: 84, separationSeeking: 93, deepRouteFrequency: 64, intermediateRouteFrequency: 88, shortRouteFrequency: 94, sidelineRoutePreference: 74, middleFieldRoutePreference: 92, contestedCatchFrequency: 80, spectacularCatchAttempts: 76, possessionCatchPreference: 90, aggressiveCatchAttempts: 74, backShoulderPreference: 76, jumpBallPreference: 68, yardsAfterCatchAggression: 94, tackleBreaking: 82, openFieldJukeFrequency: 91, openFieldSpeedPreference: 89, getOutOfBoundsPreference: 55, blockingEffort: 82, blockingAggression: 78, decoyRouteFrequency: 35, returnUsagePreference: 45 } }, potential: 86, contract: { totalValue: 53.0, incentiveCap: 60.2, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 32.0, annualBreakdown: [ { year: 2026, cash: 11.5 }, { year: 2027, cash: 13.0 }, { year: 2028, cash: 14.0 }, { year: 2029, cash: 14.5 } ] }, awards: []
      },
      // Real Player: Keon Coleman (Physical Boundary Threat & Contested-Catch Weapon)
      { num: 0, name: 'Kaelen Cole', pos: 'WR', ovr: 82, arch: 'Possession', role: 'Starting Boundary Target', age: 23, birthday: '2003-05-17', college: 'Florida State', height: 76, weight: 215, experience_years: 3, clutch_factor: 85, draftYear: 2024, draftTeam: 'BUF', draftRound: 2, draftPick: 33, spd: 88, acc: 90, agi: 86, str: 80, awr: 81, sta: 90, inj: 90, cat: 85, rte: 80, catchingTraffic: 89, spectacularCatch: 91, release: 82, jump: 93, juke: 76, breakTackle: 84, elusiveness: 75, changeOfDirection: 84, ballCarrying: 82, bsv: 80, skinTone: 2, faceIdx: 2, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 79, releaseAggression: 84, separationSeeking: 80, deepRouteFrequency: 84, intermediateRouteFrequency: 85, shortRouteFrequency: 68, sidelineRoutePreference: 88, middleFieldRoutePreference: 70, contestedCatchFrequency: 94, spectacularCatchAttempts: 92, possessionCatchPreference: 78, aggressiveCatchAttempts: 93, backShoulderPreference: 91, jumpBallPreference: 94, yardsAfterCatchAggression: 84, tackleBreaking: 86, openFieldJukeFrequency: 72, openFieldSpeedPreference: 76, getOutOfBoundsPreference: 60, blockingEffort: 84, blockingAggression: 82, decoyRouteFrequency: 30, returnUsagePreference: 25 } }, potential: 89, contract: { totalValue: 10.07, incentiveCap: 10.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 6.8, annualBreakdown: [ { year: 2026, cash: 2.3 }, { year: 2027, cash: 2.75 } ] }, awards: []
      },
      // Real Player: Joshua Palmer (Veteran Boundary & Intermediate Route Technician)
      { num: 5, name: 'Julian Parker', pos: 'WR', ovr: 80, arch: 'Route Technician', role: 'Starting Boundary Receiver', age: 27, birthday: '1999-09-22', college: 'Tennessee', height: 73, weight: 210, experience_years: 6, clutch_factor: 82, draftYear: 2021, draftTeam: 'LAC', draftRound: 3, draftPick: 77, spd: 89, acc: 90, agi: 88, str: 72, awr: 84, sta: 89, inj: 86, cat: 83, rte: 84, catchingTraffic: 83, spectacularCatch: 80, release: 82, jump: 86, juke: 78, breakTackle: 76, elusiveness: 77, changeOfDirection: 86, ballCarrying: 78, bsv: 76, skinTone: 2, faceIdx: 5, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 86, releaseAggression: 82, separationSeeking: 85, deepRouteFrequency: 76, intermediateRouteFrequency: 89, shortRouteFrequency: 78, sidelineRoutePreference: 85, middleFieldRoutePreference: 78, contestedCatchFrequency: 84, spectacularCatchAttempts: 78, possessionCatchPreference: 86, aggressiveCatchAttempts: 82, backShoulderPreference: 84, jumpBallPreference: 80, yardsAfterCatchAggression: 76, tackleBreaking: 75, openFieldJukeFrequency: 74, openFieldSpeedPreference: 78, getOutOfBoundsPreference: 68, blockingEffort: 78, blockingAggression: 74, decoyRouteFrequency: 42, returnUsagePreference: 15 } }, potential: 81, contract: { totalValue: 29.0, incentiveCap: 33.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 18.0, annualBreakdown: [ { year: 2026, cash: 9.5 }, { year: 2027, cash: 10.0 } ] }, awards: []
      },
      // Real Player: Greg Dortch (Explosive Quick-Twitch Slot & Return Weapon)
      { num: 4, name: 'Gavin Dalton', pos: 'WR', ovr: 77, arch: 'Slot Specialist', role: 'Rotational Slot & Returner', age: 28, birthday: '1998-05-29', college: 'Wake Forest', height: 67, weight: 175, experience_years: 7, clutch_factor: 80, draftYear: 2019, draftTeam: 'NYJ', draftRound: 7, draftPick: 256, spd: 91, acc: 94, agi: 95, str: 52, awr: 81, sta: 88, inj: 88, cat: 81, rte: 82, catchingTraffic: 75, spectacularCatch: 74, release: 76, jump: 78, juke: 92, breakTackle: 68, elusiveness: 93, changeOfDirection: 95, ballCarrying: 78, bsv: 82, skinTone: 2, faceIdx: 8, hairIdx: 1, hairColor: 'black', tendencies: { WR: { routePrecision: 84, releaseAggression: 78, separationSeeking: 89, deepRouteFrequency: 58, intermediateRouteFrequency: 78, shortRouteFrequency: 94, sidelineRoutePreference: 68, middleFieldRoutePreference: 90, contestedCatchFrequency: 68, spectacularCatchAttempts: 70, possessionCatchPreference: 88, aggressiveCatchAttempts: 65, backShoulderPreference: 66, jumpBallPreference: 55, yardsAfterCatchAggression: 91, tackleBreaking: 66, openFieldJukeFrequency: 93, openFieldSpeedPreference: 90, getOutOfBoundsPreference: 62, blockingEffort: 72, blockingAggression: 68, decoyRouteFrequency: 40, returnUsagePreference: 92 } }, potential: 77, contract: { totalValue: 4.5, incentiveCap: 5.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.8, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: []
      },
      // Real Player: Skyler Bell (2026 Rookie Dynamic Route & YAC Prospect out of UConn)
      { num: 82, name: 'Sutton Brooks', pos: 'WR', ovr: 75, arch: 'Deep Threat', role: 'Rookie Rotational Receiver', age: 23, birthday: '2003-07-14', college: 'UConn', height: 72, weight: 195, experience_years: 0, clutch_factor: 75, draftYear: 2026, draftTeam: 'BUF', draftRound: 4, draftPick: 124, spd: 92, acc: 93, agi: 90, str: 60, awr: 72, sta: 87, inj: 91, cat: 78, rte: 77, catchingTraffic: 73, spectacularCatch: 79, release: 74, jump: 85, juke: 84, breakTackle: 72, elusiveness: 85, changeOfDirection: 89, ballCarrying: 76, bsv: 75, skinTone: 2, faceIdx: 11, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 78, releaseAggression: 77, separationSeeking: 84, deepRouteFrequency: 85, intermediateRouteFrequency: 80, shortRouteFrequency: 76, sidelineRoutePreference: 80, middleFieldRoutePreference: 75, contestedCatchFrequency: 72, spectacularCatchAttempts: 78, possessionCatchPreference: 76, aggressiveCatchAttempts: 76, backShoulderPreference: 74, jumpBallPreference: 75, yardsAfterCatchAggression: 86, tackleBreaking: 72, openFieldJukeFrequency: 84, openFieldSpeedPreference: 88, getOutOfBoundsPreference: 60, blockingEffort: 70, blockingAggression: 66, decoyRouteFrequency: 45, returnUsagePreference: 55 } }, potential: 84, contract: { totalValue: 4.35, incentiveCap: 4.65, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.42, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.06 }, { year: 2028, cash: 1.12 }, { year: 2029, cash: 1.19 } ] }, awards: []
      },
      // Real Player: Tyrell Shavers (Big-Bodied Boundary Depth & Special Teams Ace)
      { num: 80, name: 'Trevor Sheppard', pos: 'WR', ovr: 72, arch: 'Deep Threat', role: 'Reserve Boundary & ST Ace', age: 27, birthday: '1999-08-18', college: 'San Diego State', height: 76, weight: 211, experience_years: 3, clutch_factor: 73, draftYear: 2023, draftTeam: 'BUF', draftRound: 7, draftPick: 257, spd: 91, acc: 90, agi: 84, str: 70, awr: 73, sta: 86, inj: 89, cat: 74, rte: 71, catchingTraffic: 75, spectacularCatch: 77, release: 72, jump: 88, juke: 72, breakTackle: 74, elusiveness: 70, changeOfDirection: 80, ballCarrying: 74, bsv: 72, skinTone: 2, faceIdx: 14, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 70, releaseAggression: 76, separationSeeking: 74, deepRouteFrequency: 86, intermediateRouteFrequency: 72, shortRouteFrequency: 60, sidelineRoutePreference: 84, middleFieldRoutePreference: 62, contestedCatchFrequency: 78, spectacularCatchAttempts: 76, possessionCatchPreference: 72, aggressiveCatchAttempts: 80, backShoulderPreference: 76, jumpBallPreference: 82, yardsAfterCatchAggression: 75, tackleBreaking: 75, openFieldJukeFrequency: 66, openFieldSpeedPreference: 82, getOutOfBoundsPreference: 65, blockingEffort: 88, blockingAggression: 86, decoyRouteFrequency: 55, returnUsagePreference: 20 } }, potential: 75, contract: { totalValue: 1.4, incentiveCap: 1.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: []
      },

      // Real Player: Dalton Kincaid
      { num: 86, name: 'Devon Kincaid', pos: 'TE', ovr: 89, arch: 'Receiving', role: 'Franchise Elite Tight End', age: 26, birthday: '1999-10-18', college: 'Utah', height: 76, weight: 240, experience_years: 3, clutch_factor: 92, draftYear: 2023, draftTeam: 'BUF', draftRound: 1, draftPick: 25, spd: 85, acc: 88, agi: 87, str: 78, awr: 88, sta: 92, inj: 90, cat: 90, rte: 88, catchingTraffic: 88, spectacularCatch: 86, release: 75, jump: 89, juke: 76, breakTackle: 68, elusiveness: 74, changeOfDirection: 86, ballCarrying: 80, bsv: 81, blk: 72, leadBlocking: 65, impactBlocking: 72, pbp: 64, rbp: 70, skinTone: 0, faceIdx: 1, hairIdx: 2, hairColor: 'brown', tend: ['Vertical_Threat', 'yac_threat', 'loves_medium_shots'], potential: 94, contract: { totalValue: 13.4, incentiveCap: 13.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 13.4, annualBreakdown: [ { year: 2026, cash: 3.4 } ] }, awards: []
      },

      // Real Player: Dawson Knox
      { num: 88, name: 'Drake Knox', pos: 'TE', ovr: 82, arch: 'Vertical', role: 'Elite Secondary Tight End', age: 29, birthday: '1996-11-14', college: 'Ole Miss', height: 76, weight: 254, experience_years: 7, clutch_factor: 85, draftYear: 2019, draftTeam: 'BUF', draftRound: 3, draftPick: 96, spd: 82, acc: 85, agi: 80, str: 84, awr: 85, sta: 89, inj: 86, cat: 80, rte: 76, catchingTraffic: 82, spectacularCatch: 78, release: 72, jump: 86, juke: 62, breakTackle: 76, elusiveness: 65, changeOfDirection: 78, ballCarrying: 82, bsv: 80, blk: 80, leadBlocking: 76, impactBlocking: 82, pbp: 74, rbp: 80, skinTone: 0, faceIdx: 6, hairIdx: 1, hairColor: 'brown', tend: ['Vertical_Threat', 'Blocking', 'red_zone_target'], potential: 82, contract: { totalValue: 52.0, incentiveCap: 56.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 32.0, annualBreakdown: [ { year: 2026, cash: 13.0 }, { year: 2027, cash: 14.3 } ] }, awards: [ { icon: "🏟️", label: "PRO BOWL SELECTION", desc: "Elite Red-Zone Presence", year: 2022 } ]
      },

      // ==================== LEFT TACKLES (LT) ====================
      // Real Player: Dion Dawkins (Elite Multi-Time Pro Bowl Franchise Blindside Anchor)
      { num: 73, name: 'Damon Donovan', pos: 'LT', ovr: 89, arch: 'Pass Protector', role: 'Franchise Left Tackle', age: 32, birthday: '1994-04-26', college: 'Temple', height: 77, weight: 320, experience_years: 10, clutch_factor: 90, draftYear: 2017, draftTeam: 'BUF', draftRound: 2, draftPick: 63, spd: 67, acc: 75, agi: 72, str: 93, awr: 92, sta: 93, inj: 91, blk: 90, leadBlocking: 86, impactBlocking: 88, pbp: 92, rbp: 87, pbf: 91, rbf: 85, tendencies: { OL: { passProtectionAggression: 90, anchorPreference: 92, recoveryEffort: 88, pocketProtectionAwareness: 92, stuntRecognition: 90, runBlockingAggression: 86, driveBlockingPreference: 86, reachBlockingPreference: 84, pullBlockingFrequency: 66, secondLevelBlocking: 84, backsideBlocking: 86, powerBlockingPreference: 88, finesseBlockingPreference: 86, doubleTeamFrequency: 84, chipBlockFrequency: 68, penaltyRisk: 38 } }, potential: 89, contract: { totalValue: 60.05, incentiveCap: 63.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 41.3, annualBreakdown: [ { year: 2026, cash: 15.0 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×4", desc: "Four-Time Pro Bowl Franchise Left Tackle", year: 2024 } ]
      },
      // Real Player: Jude Bowry (2026 Rookie Athletic Blindside Tackle Prospect out of Boston College)
      { num: 71, name: 'Julian Bradshaw', pos: 'LT', ovr: 75, arch: 'Pass Protector', role: 'Swing Tackle Depth', age: 22, birthday: '2004-02-16', college: 'Boston College', height: 77, weight: 308, experience_years: 0, clutch_factor: 75, draftYear: 2026, draftTeam: 'BUF', draftRound: 4, draftPick: 126, spd: 68, acc: 74, agi: 72, str: 87, awr: 74, sta: 89, inj: 91, blk: 76, leadBlocking: 75, impactBlocking: 76, pbp: 78, rbp: 74, pbf: 77, rbf: 72, tendencies: { OL: { passProtectionAggression: 77, anchorPreference: 75, recoveryEffort: 80, pocketProtectionAwareness: 76, stuntRecognition: 75, runBlockingAggression: 76, driveBlockingPreference: 74, reachBlockingPreference: 81, pullBlockingFrequency: 66, secondLevelBlocking: 78, backsideBlocking: 76, powerBlockingPreference: 73, finesseBlockingPreference: 82, doubleTeamFrequency: 78, chipBlockFrequency: 64, penaltyRisk: 42 } }, potential: 84, contract: { totalValue: 4.42, incentiveCap: 4.7, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.45, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.06 }, { year: 2028, cash: 1.14 }, { year: 2029, cash: 1.24 } ] }, awards: []
      },

      // ==================== LEFT GUARDS (LG) ====================
      // Real Player: Alec Anderson (Physical Multi-Position Interior Starter & Sixth-OL Specialist)
      { num: 70, name: 'Ashton Aldridge', pos: 'LG', ovr: 78, arch: 'Power Block', role: 'Starting Left Guard', age: 27, birthday: '1999-11-16', college: 'UCLA', height: 77, weight: 305, experience_years: 4, clutch_factor: 78, draftYear: 2022, draftTeam: 'BUF', draftRound: 7, draftPick: 256, spd: 63, acc: 70, agi: 67, str: 90, awr: 81, sta: 90, inj: 91, blk: 79, leadBlocking: 82, impactBlocking: 81, pbp: 77, rbp: 81, pbf: 76, rbf: 79, tendencies: { OL: { passProtectionAggression: 78, anchorPreference: 82, recoveryEffort: 76, pocketProtectionAwareness: 81, stuntRecognition: 80, runBlockingAggression: 86, driveBlockingPreference: 87, reachBlockingPreference: 75, pullBlockingFrequency: 68, secondLevelBlocking: 78, backsideBlocking: 80, powerBlockingPreference: 88, finesseBlockingPreference: 72, doubleTeamFrequency: 85, chipBlockFrequency: 66, penaltyRisk: 40 } }, potential: 82, contract: { totalValue: 12.0, incentiveCap: 13.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 5.5, annualBreakdown: [ { year: 2026, cash: 6.0 }, { year: 2027, cash: 6.0 } ] }, awards: []
      },
      // Real Player: Austin Corbett (Veteran Super Bowl Champion Guard & Center Utility Anchor)
      { num: 63, name: 'Arthur Caldwell', pos: 'LG', ovr: 77, arch: 'Run Blocker', role: 'Veteran Guard / Center Depth', age: 31, birthday: '1995-09-05', college: 'Nevada', height: 76, weight: 306, experience_years: 9, clutch_factor: 81, draftYear: 2018, draftTeam: 'CLE', draftRound: 2, draftPick: 33, spd: 64, acc: 71, agi: 69, str: 88, awr: 85, sta: 87, inj: 81, blk: 78, leadBlocking: 81, impactBlocking: 79, pbp: 77, rbp: 80, pbf: 76, rbf: 78, tendencies: { OL: { passProtectionAggression: 79, anchorPreference: 77, recoveryEffort: 80, pocketProtectionAwareness: 86, stuntRecognition: 86, runBlockingAggression: 83, driveBlockingPreference: 81, reachBlockingPreference: 84, pullBlockingFrequency: 80, secondLevelBlocking: 83, backsideBlocking: 82, powerBlockingPreference: 80, finesseBlockingPreference: 82, doubleTeamFrequency: 85, chipBlockFrequency: 70, penaltyRisk: 35 } }, potential: 77, contract: { totalValue: 4.5, incentiveCap: 5.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.0, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LVI Champion Starting Right Guard", year: 2021 } ]
      },

      // ==================== CENTERS (C) ====================
      // Real Player: Connor McGovern (Pro Bowl Athletic Pivot & Zone-Blocking Anchor)
      { num: 66, name: 'Caleb Montgomery', pos: 'C', ovr: 86, arch: 'Athletic', role: 'Franchise Starting Center', age: 29, birthday: '1997-11-03', college: 'Penn State', height: 77, weight: 308, experience_years: 7, clutch_factor: 87, draftYear: 2019, draftTeam: 'DAL', draftRound: 3, draftPick: 90, spd: 68, acc: 75, agi: 74, str: 91, awr: 90, sta: 93, inj: 91, blk: 87, leadBlocking: 88, impactBlocking: 86, pbp: 86, rbp: 88, pbf: 85, rbf: 87, tendencies: { OL: { passProtectionAggression: 85, anchorPreference: 86, recoveryEffort: 88, pocketProtectionAwareness: 91, stuntRecognition: 92, runBlockingAggression: 88, driveBlockingPreference: 86, reachBlockingPreference: 91, pullBlockingFrequency: 82, secondLevelBlocking: 90, backsideBlocking: 88, powerBlockingPreference: 85, finesseBlockingPreference: 89, doubleTeamFrequency: 90, chipBlockFrequency: 76, penaltyRisk: 28 } }, potential: 87, contract: { totalValue: 22.35, incentiveCap: 24.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 12.5, annualBreakdown: [ { year: 2026, cash: 7.45 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×1", desc: "Pro Bowl Interior Pivot Anchor", year: 2024 } ]
      },
      // Real Player: Lloyd Cushenberry III (Seasoned Pass-Protecting Pivot & Pocket Anchor)
      { num: 79, name: 'Landon Carmichael', pos: 'C', ovr: 81, arch: 'Pass Protector', role: 'Starting / Veteran Center', age: 29, birthday: '1997-11-22', college: 'LSU', height: 76, weight: 315, experience_years: 7, clutch_factor: 82, draftYear: 2020, draftTeam: 'DEN', draftRound: 3, draftPick: 83, spd: 63, acc: 70, agi: 68, str: 90, awr: 87, sta: 89, inj: 83, blk: 82, leadBlocking: 80, impactBlocking: 80, pbp: 85, rbp: 79, pbf: 84, rbf: 77, tendencies: { OL: { passProtectionAggression: 84, anchorPreference: 86, recoveryEffort: 82, pocketProtectionAwareness: 89, stuntRecognition: 88, runBlockingAggression: 79, driveBlockingPreference: 78, reachBlockingPreference: 80, pullBlockingFrequency: 66, secondLevelBlocking: 79, backsideBlocking: 81, powerBlockingPreference: 82, finesseBlockingPreference: 78, doubleTeamFrequency: 87, chipBlockFrequency: 74, penaltyRisk: 34 } }, potential: 81, contract: { totalValue: 50.0, incentiveCap: 52.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 26.0, annualBreakdown: [ { year: 2026, cash: 12.5 }, { year: 2027, cash: 12.5 } ] }, awards: []
      },

            // ==================== RIGHT GUARDS (RG) ====================
      // Real Player: O'Cyrus Torrence (Massive Mauling Road-Grater & Interior Power Anchor)
      { num: 64, name: 'Owen Thornton', pos: 'RG', ovr: 84, arch: 'Power Block', role: 'Starting Right Guard', age: 26, birthday: '2000-01-20', college: 'Florida', height: 77, weight: 347, experience_years: 4, clutch_factor: 85, draftYear: 2023, draftTeam: 'BUF', draftRound: 2, draftPick: 59, spd: 59, acc: 67, agi: 63, str: 96, awr: 84, sta: 93, inj: 94, blk: 85, leadBlocking: 88, impactBlocking: 90, pbp: 82, rbp: 88, pbf: 80, rbf: 86, tendencies: { OL: { passProtectionAggression: 81, anchorPreference: 95, recoveryEffort: 74, pocketProtectionAwareness: 83, stuntRecognition: 81, runBlockingAggression: 92, driveBlockingPreference: 94, reachBlockingPreference: 66, pullBlockingFrequency: 56, secondLevelBlocking: 78, backsideBlocking: 84, powerBlockingPreference: 96, finesseBlockingPreference: 60, doubleTeamFrequency: 90, chipBlockFrequency: 66, penaltyRisk: 38 } }, potential: 88, contract: { totalValue: 6.32, incentiveCap: 6.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 3.4, annualBreakdown: [ { year: 2026, cash: 1.78 } ] }, awards: []
      },

      // ==================== RIGHT TACKLES (RT) ====================
      // Real Player: Spencer Brown (Towering Athletic Bookend & Downhill Drive Blocker)
      { num: 79, name: 'Sutton Bradshaw', pos: 'RT', ovr: 86, arch: 'Run Blocker', role: 'Franchise Right Tackle', age: 28, birthday: '1998-02-28', college: 'Northern Iowa', height: 80, weight: 311, experience_years: 6, clutch_factor: 87, draftYear: 2021, draftTeam: 'BUF', draftRound: 3, draftPick: 93, spd: 72, acc: 79, agi: 75, str: 93, awr: 87, sta: 93, inj: 91, blk: 87, leadBlocking: 91, impactBlocking: 92, pbp: 84, rbp: 90, pbf: 83, rbf: 88, tendencies: { OL: { passProtectionAggression: 85, anchorPreference: 86, recoveryEffort: 84, pocketProtectionAwareness: 86, stuntRecognition: 84, runBlockingAggression: 92, driveBlockingPreference: 93, reachBlockingPreference: 88, pullBlockingFrequency: 82, secondLevelBlocking: 90, backsideBlocking: 87, powerBlockingPreference: 91, finesseBlockingPreference: 84, doubleTeamFrequency: 86, chipBlockFrequency: 68, penaltyRisk: 44 } }, potential: 88, contract: { totalValue: 72.0, incentiveCap: 76.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 42.5, annualBreakdown: [ { year: 2026, cash: 17.5 }, { year: 2027, cash: 18.0 }, { year: 2028, cash: 18.5 } ] }, awards: []
      },
      // Real Player: Tylan Grable (High-Upside Athletic Swing Tackle Depth out of UCF)
      { num: 68, name: 'Trevor Garrison', pos: 'RT', ovr: 74, arch: 'Athletic', role: 'Swing Tackle Depth', age: 27, birthday: '1999-10-14', college: 'UCF', height: 78, weight: 306, experience_years: 3, clutch_factor: 73, draftYear: 2024, draftTeam: 'BUF', draftRound: 6, draftPick: 204, spd: 73, acc: 79, agi: 76, str: 84, awr: 74, sta: 88, inj: 89, blk: 75, leadBlocking: 78, impactBlocking: 76, pbp: 75, rbp: 75, pbf: 74, rbf: 73, tendencies: { OL: { passProtectionAggression: 75, anchorPreference: 72, recoveryEffort: 81, pocketProtectionAwareness: 75, stuntRecognition: 74, runBlockingAggression: 77, driveBlockingPreference: 74, reachBlockingPreference: 84, pullBlockingFrequency: 78, secondLevelBlocking: 82, backsideBlocking: 77, powerBlockingPreference: 73, finesseBlockingPreference: 83, doubleTeamFrequency: 76, chipBlockFrequency: 64, penaltyRisk: 42 } }, potential: 80, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.08 } ] }, awards: []
      },

      // Real Player: Greg Rousseau (Starting LOLB - Franchise Edge Anchor)
      { num: 15, name: 'Garrett Rossmore', pos: 'LE', ovr: 89, arch: 'Power Rusher', role: 'Starting LOLB', age: 26, birthday: '2000-04-05', college: 'Miami', height: 78, weight: 266, experience_years: 5, clutch_factor: 89, draftYear: 2021, draftTeam: 'BUF', draftRound: 1, draftPick: 30, spd: 84, acc: 89, agi: 85, str: 87, awr: 89, sta: 92, inj: 92, playRecognition: 90, tak: 84, psr: 88, cov: 48, hitPower: 83, zoneCoverage: 45, manCoverage: 32, press: 20, powerMoves: 89, finesseMoves: 83, tendencies: { EDGE: { passRushAggression: 88, speedRushPreference: 76, powerRushPreference: 91, finesseMovePreference: 80, technicalRushPreference: 88, insideCounterFrequency: 82, outsideRushFrequency: 85, stuntRushFrequency: 78, bullRushFrequency: 90, swimMoveFrequency: 74, handSwipeFrequency: 84, speedBendFrequency: 72, gapPenetrationPreference: 84, twoGapDiscipline: 78, edgeContainDiscipline: 91, insideRunDiscipline: 85, tackleAggression: 86, backfieldDisruption: 89, snapJumpFrequency: 76, offensiveFormationAwareness: 88, quarterbackContainDiscipline: 89 } }, potential: 92, contract: { totalValue: 80.0, incentiveCap: 84.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 54.0, annualBreakdown: [ { year: 2026, cash: 18.5 }, { year: 2027, cash: 19.5 }, { year: 2028, cash: 20.5 }, { year: 2029, cash: 21.5 } ] }, awards: [ { icon: "🏟️", label: "ALL-CONFERENCE EDGE", desc: "Elite Edge Contain & Pass Rush Anchor", year: 2025 } ]
      },
      // Real Player: Bradley Chubb (Starting ROLB - Veteran Edge Disruptor)
      { num: 9, name: 'Brandon Chambers', pos: 'RE', ovr: 86, arch: 'Pass Rusher', role: 'Starting ROLB', age: 30, birthday: '1996-06-24', college: 'NC State', height: 76, weight: 268, experience_years: 8, clutch_factor: 87, draftYear: 2018, draftTeam: 'DEN', draftRound: 1, draftPick: 5, spd: 83, acc: 88, agi: 82, str: 86, awr: 88, sta: 89, inj: 82, playRecognition: 88, tak: 82, psr: 88, cov: 45, hitPower: 84, zoneCoverage: 42, manCoverage: 30, press: 18, powerMoves: 87, finesseMoves: 84, tendencies: { EDGE: { passRushAggression: 90, speedRushPreference: 82, powerRushPreference: 86, finesseMovePreference: 82, technicalRushPreference: 87, insideCounterFrequency: 76, outsideRushFrequency: 89, stuntRushFrequency: 74, bullRushFrequency: 85, swimMoveFrequency: 72, handSwipeFrequency: 86, speedBendFrequency: 80, gapPenetrationPreference: 82, twoGapDiscipline: 64, edgeContainDiscipline: 86, insideRunDiscipline: 78, tackleAggression: 85, backfieldDisruption: 88, snapJumpFrequency: 82, offensiveFormationAwareness: 87, quarterbackContainDiscipline: 84 } }, potential: 86, contract: { totalValue: 26.0, incentiveCap: 29.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 14.5, annualBreakdown: [ { year: 2026, cash: 12.5 }, { year: 2027, cash: 13.5 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×2", desc: "Multi-Year Pro Bowl Edge Honors", year: 2024 } ]
      },
      // Real Player: Michael Hoecht (Backup LOLB - Versatile Power & Hybrid Rush Asset)
      { num: 55, name: 'Mitchell Hawthorne', pos: 'LE', ovr: 79, arch: 'Power Rusher', role: 'Backup LOLB', age: 29, birthday: '1997-10-05', college: 'Brown', height: 76, weight: 267, experience_years: 6, clutch_factor: 78, draftYear: 2020, draftTeam: 'LAR', draftRound: 7, draftPick: 256, spd: 81, acc: 85, agi: 80, str: 85, awr: 80, sta: 88, inj: 91, playRecognition: 80, tak: 79, psr: 78, cov: 56, hitPower: 80, zoneCoverage: 58, manCoverage: 44, press: 25, powerMoves: 81, finesseMoves: 72, tendencies: { EDGE: { passRushAggression: 82, speedRushPreference: 68, powerRushPreference: 84, finesseMovePreference: 66, technicalRushPreference: 78, insideCounterFrequency: 80, outsideRushFrequency: 74, stuntRushFrequency: 86, bullRushFrequency: 84, swimMoveFrequency: 65, handSwipeFrequency: 74, speedBendFrequency: 62, gapPenetrationPreference: 81, twoGapDiscipline: 74, edgeContainDiscipline: 82, insideRunDiscipline: 83, tackleAggression: 82, backfieldDisruption: 79, snapJumpFrequency: 70, offensiveFormationAwareness: 82, quarterbackContainDiscipline: 80 } }, potential: 80, contract: { totalValue: 21.0, incentiveCap: 24.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 11.5, annualBreakdown: [ { year: 2026, cash: 6.8 }, { year: 2027, cash: 7.2 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl Championship Contributor", year: 2021 } ]
      },
      // Real Player: T.J. Parker (Backup ROLB - 2026 High-Upside Rookie Edge out of Clemson)
      { num: 99, name: 'Trevor Preston', pos: 'RE', ovr: 78, arch: 'Power Rusher', role: 'Backup ROLB', age: 22, birthday: '2004-09-21', college: 'Clemson', height: 75, weight: 265, experience_years: 0, clutch_factor: 79, draftYear: 2026, draftTeam: 'BUF', draftRound: 2, draftPick: 58, spd: 83, acc: 87, agi: 83, str: 84, awr: 74, sta: 89, inj: 92, playRecognition: 75, tak: 78, psr: 79, cov: 42, hitPower: 81, zoneCoverage: 40, manCoverage: 28, press: 15, powerMoves: 80, finesseMoves: 77, tendencies: { EDGE: { passRushAggression: 86, speedRushPreference: 78, powerRushPreference: 83, finesseMovePreference: 76, technicalRushPreference: 80, insideCounterFrequency: 74, outsideRushFrequency: 84, stuntRushFrequency: 72, bullRushFrequency: 82, swimMoveFrequency: 74, handSwipeFrequency: 80, speedBendFrequency: 76, gapPenetrationPreference: 82, twoGapDiscipline: 66, edgeContainDiscipline: 81, insideRunDiscipline: 78, tackleAggression: 84, backfieldDisruption: 83, snapJumpFrequency: 78, offensiveFormationAwareness: 73, quarterbackContainDiscipline: 79 } }, potential: 88, contract: { totalValue: 6.6, incentiveCap: 7.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 3.1, annualBreakdown: [ { year: 2026, cash: 1.35 }, { year: 2027, cash: 1.55 }, { year: 2028, cash: 1.75 }, { year: 2029, cash: 1.95 } ] }, awards: []
      },
      // Real Player: Mike Danna (Reserve OLB - Veteran High-Motor Edge & Run Setter)
      { num: 51, name: 'Marcus Donovan', pos: 'LE', ovr: 77, arch: 'Run Stopper', role: 'Reserve OLB', age: 29, birthday: '1997-12-04', college: 'Michigan', height: 74, weight: 257, experience_years: 7, clutch_factor: 78, draftYear: 2020, draftTeam: 'KC', draftRound: 5, draftPick: 177, spd: 79, acc: 83, agi: 78, str: 83, awr: 82, sta: 88, inj: 89, playRecognition: 83, tak: 80, psr: 76, cov: 46, hitPower: 79, zoneCoverage: 45, manCoverage: 32, press: 18, powerMoves: 78, finesseMoves: 73, tendencies: { EDGE: { passRushAggression: 76, speedRushPreference: 64, powerRushPreference: 80, finesseMovePreference: 70, technicalRushPreference: 82, insideCounterFrequency: 75, outsideRushFrequency: 76, stuntRushFrequency: 78, bullRushFrequency: 79, swimMoveFrequency: 68, handSwipeFrequency: 76, speedBendFrequency: 60, gapPenetrationPreference: 76, twoGapDiscipline: 76, edgeContainDiscipline: 88, insideRunDiscipline: 84, tackleAggression: 83, backfieldDisruption: 75, snapJumpFrequency: 66, offensiveFormationAwareness: 84, quarterbackContainDiscipline: 86 } }, potential: 77, contract: { totalValue: 8.5, incentiveCap: 9.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.0, annualBreakdown: [ { year: 2026, cash: 4.25 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×2", desc: "Multi-Time Super Bowl Champion Edge", year: 2023 } ]
      },
      // Real Player: Javon Solomon (Reserve OLB - Rotational Sub-Package Speed Rusher)
      { num: 56, name: 'Julian Sterling', pos: 'RE', ovr: 76, arch: 'Speed Rusher', role: 'Reserve OLB', age: 24, birthday: '2001-01-20', college: 'Troy', height: 73, weight: 246, experience_years: 3, clutch_factor: 75, draftYear: 2024, draftTeam: 'BUF', draftRound: 5, draftPick: 168, spd: 86, acc: 90, agi: 85, str: 75, awr: 75, sta: 86, inj: 88, playRecognition: 75, tak: 72, psr: 78, cov: 40, hitPower: 76, zoneCoverage: 38, manCoverage: 26, press: 15, powerMoves: 72, finesseMoves: 82, tendencies: { EDGE: { passRushAggression: 89, speedRushPreference: 92, powerRushPreference: 62, finesseMovePreference: 86, technicalRushPreference: 76, insideCounterFrequency: 68, outsideRushFrequency: 93, stuntRushFrequency: 74, bullRushFrequency: 60, swimMoveFrequency: 78, handSwipeFrequency: 84, speedBendFrequency: 90, gapPenetrationPreference: 78, twoGapDiscipline: 45, edgeContainDiscipline: 72, insideRunDiscipline: 64, tackleAggression: 76, backfieldDisruption: 82, snapJumpFrequency: 86, offensiveFormationAwareness: 72, quarterbackContainDiscipline: 74 } }, potential: 85, contract: { totalValue: 4.2, incentiveCap: 4.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 1.03 } ] }, awards: []
      },

            // ==================== DEFENSIVE LINE ====================
      // Real Player: Ed Oliver (Explosive First-Step Interior Penetrator & Franchise Anchor)
      { num: 91, name: 'Evander Vance', pos: 'DT', ovr: 89, arch: 'Interior Penetrator', role: 'Starter', age: 29, birthday: '1997-12-12', college: 'Houston', height: 73, weight: 287, experience_years: 8, clutch_factor: 90, draftYear: 2019, draftTeam: 'BUF', draftRound: 1, draftPick: 9, spd: 81, acc: 89, agi: 85, str: 89, awr: 90, sta: 92, inj: 91, playRecognition: 91, tak: 86, psr: 90, hitPower: 86, pbp: 79, rbp: 86, powerMoves: 86, finesseMoves: 91, tendencies: { DL: { passRushAggression: 93, speedRushPreference: 88, powerRushPreference: 82, finesseMovePreference: 92, technicalRushPreference: 89, insideCounterFrequency: 91, outsideRushFrequency: 78, stuntRushFrequency: 93, bullRushFrequency: 80, swimMoveFrequency: 92, handSwipeFrequency: 90, speedBendFrequency: 82, gapPenetrationPreference: 95, twoGapDiscipline: 64, edgeContainDiscipline: 72, insideRunDiscipline: 86, tackleAggression: 89, backfieldDisruption: 94, snapJumpFrequency: 91, offensiveFormationAwareness: 89, quarterbackContainDiscipline: 80 } }, potential: 90, contract: { totalValue: 68.0, incentiveCap: 72.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 45.0, annualBreakdown: [ { year: 2026, cash: 17.0 } ] }, awards: [ { icon: "🏟️", label: "ALL-CONFERENCE DEFENDER", desc: "Elite Interior Pass-Rush & TFL Anchor", year: 2025 } ]
      },
      // Real Player: Deone Walker (Towering 345-lb Space-Eating Nose Tackle & Pocket-Pusher out of Kentucky)
      { num: 96, name: 'Damon Whitaker', pos: 'DT', ovr: 82, arch: 'Run Wall', role: 'Starter', age: 22, birthday: '2004-03-12', college: 'Kentucky', height: 79, weight: 345, experience_years: 2, clutch_factor: 82, draftYear: 2025, draftTeam: 'BUF', draftRound: 1, draftPick: 29, spd: 64, acc: 74, agi: 68, str: 95, awr: 81, sta: 89, inj: 91, playRecognition: 82, tak: 85, psr: 81, hitPower: 88, pbp: 86, rbp: 91, powerMoves: 89, finesseMoves: 68, tendencies: { DL: { passRushAggression: 83, speedRushPreference: 48, powerRushPreference: 95, finesseMovePreference: 64, technicalRushPreference: 80, insideCounterFrequency: 84, outsideRushFrequency: 44, stuntRushFrequency: 74, bullRushFrequency: 95, swimMoveFrequency: 66, handSwipeFrequency: 81, speedBendFrequency: 36, gapPenetrationPreference: 84, twoGapDiscipline: 93, edgeContainDiscipline: 64, insideRunDiscipline: 93, tackleAggression: 87, backfieldDisruption: 85, snapJumpFrequency: 74, offensiveFormationAwareness: 81, quarterbackContainDiscipline: 74 } }, potential: 90, contract: { totalValue: 13.55, incentiveCap: 13.55, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 13.55, annualBreakdown: [ { year: 2026, cash: 2.95 }, { year: 2027, cash: 3.55 }, { year: 2028, cash: 4.15 } ] }, awards: []
      },
      // Real Player: T.J. Sanders (Explosive Gap-Shooting Interior Penetrator out of South Carolina)
      { num: 98, name: 'Trevor Stafford', pos: 'DT', ovr: 80, arch: 'Interior Penetrator', role: 'Starter', age: 23, birthday: '2003-07-30', college: 'South Carolina', height: 76, weight: 290, experience_years: 2, clutch_factor: 81, draftYear: 2025, draftTeam: 'BUF', draftRound: 2, draftPick: 56, spd: 75, acc: 83, agi: 78, str: 87, awr: 80, sta: 90, inj: 91, playRecognition: 81, tak: 80, psr: 81, hitPower: 83, pbp: 75, rbp: 81, powerMoves: 81, finesseMoves: 82, tendencies: { DL: { passRushAggression: 88, speedRushPreference: 76, powerRushPreference: 82, finesseMovePreference: 83, technicalRushPreference: 84, insideCounterFrequency: 86, outsideRushFrequency: 72, stuntRushFrequency: 88, bullRushFrequency: 80, swimMoveFrequency: 84, handSwipeFrequency: 85, speedBendFrequency: 68, gapPenetrationPreference: 90, twoGapDiscipline: 68, edgeContainDiscipline: 74, insideRunDiscipline: 82, tackleAggression: 84, backfieldDisruption: 86, snapJumpFrequency: 82, offensiveFormationAwareness: 80, quarterbackContainDiscipline: 76 } }, potential: 88, contract: { totalValue: 6.45, incentiveCap: 6.8, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 3.1, annualBreakdown: [ { year: 2026, cash: 1.35 }, { year: 2027, cash: 1.55 }, { year: 2028, cash: 1.75 } ] }, awards: []
      },
      // Real Player: DeWayne Carter (High-Motor Rotational Three-Technique & Run Defender out of Duke)
      { num: 90, name: 'Dorian Caldwell', pos: 'DT', ovr: 77, arch: 'Interior Penetrator', role: 'Backup', age: 26, birthday: '2000-12-10', college: 'Duke', height: 74, weight: 302, experience_years: 3, clutch_factor: 78, draftYear: 2024, draftTeam: 'BUF', draftRound: 3, draftPick: 95, spd: 71, acc: 79, agi: 75, str: 88, awr: 79, sta: 89, inj: 90, playRecognition: 80, tak: 79, psr: 76, hitPower: 81, pbp: 76, rbp: 82, powerMoves: 80, finesseMoves: 72, tendencies: { DL: { passRushAggression: 81, speedRushPreference: 64, powerRushPreference: 84, finesseMovePreference: 70, technicalRushPreference: 80, insideCounterFrequency: 80, outsideRushFrequency: 58, stuntRushFrequency: 82, bullRushFrequency: 83, swimMoveFrequency: 70, handSwipeFrequency: 78, speedBendFrequency: 54, gapPenetrationPreference: 82, twoGapDiscipline: 78, edgeContainDiscipline: 70, insideRunDiscipline: 84, tackleAggression: 82, backfieldDisruption: 79, snapJumpFrequency: 74, offensiveFormationAwareness: 80, quarterbackContainDiscipline: 74 } }, potential: 82, contract: { totalValue: 5.58, incentiveCap: 5.9, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.32, annualBreakdown: [ { year: 2026, cash: 1.28 }, { year: 2027, cash: 1.45 } ] }, awards: []
      },
      // Real Player: Greg Gaines (Veteran Low-Center-of-Gravity Two-Gap Nose Tackle)
      { num: 97, name: 'Gavin Garrison', pos: 'DT', ovr: 76, arch: 'Run Wall', role: 'Backup', age: 30, birthday: '1996-05-06', college: 'Washington', height: 73, weight: 312, experience_years: 8, clutch_factor: 78, draftYear: 2019, draftTeam: 'LAR', draftRound: 4, draftPick: 134, spd: 60, acc: 70, agi: 64, str: 91, awr: 82, sta: 86, inj: 84, playRecognition: 83, tak: 80, psr: 71, hitPower: 82, pbp: 79, rbp: 86, powerMoves: 79, finesseMoves: 54, tendencies: { DL: { passRushAggression: 70, speedRushPreference: 38, powerRushPreference: 88, finesseMovePreference: 48, technicalRushPreference: 78, insideCounterFrequency: 72, outsideRushFrequency: 35, stuntRushFrequency: 64, bullRushFrequency: 87, swimMoveFrequency: 48, handSwipeFrequency: 74, speedBendFrequency: 30, gapPenetrationPreference: 70, twoGapDiscipline: 92, edgeContainDiscipline: 58, insideRunDiscipline: 91, tackleAggression: 83, backfieldDisruption: 74, snapJumpFrequency: 64, offensiveFormationAwareness: 83, quarterbackContainDiscipline: 68 } }, potential: 76, contract: { totalValue: 3.5, incentiveCap: 4.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 3.5 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LVI Champion Nose Tackle", year: 2021 } ]
      },
      // Real Player: Landon Jackson (Physical Power-Setting Hybrid DE/DT out of Arkansas)
      { num: 94, name: 'Logan Jennings', pos: 'DT', ovr: 76, arch: 'Power Rusher', role: 'Backup', age: 23, birthday: '2003-01-02', college: 'Arkansas', height: 78, weight: 280, experience_years: 2, clutch_factor: 77, draftYear: 2025, draftTeam: 'BUF', draftRound: 3, draftPick: 88, spd: 77, acc: 83, agi: 77, str: 87, awr: 76, sta: 90, inj: 91, playRecognition: 78, tak: 79, psr: 76, hitPower: 82, pbp: 74, rbp: 81, powerMoves: 80, finesseMoves: 70, tendencies: { DL: { passRushAggression: 82, speedRushPreference: 66, powerRushPreference: 86, finesseMovePreference: 68, technicalRushPreference: 78, insideCounterFrequency: 78, outsideRushFrequency: 76, stuntRushFrequency: 80, bullRushFrequency: 85, swimMoveFrequency: 66, handSwipeFrequency: 77, speedBendFrequency: 58, gapPenetrationPreference: 80, twoGapDiscipline: 78, edgeContainDiscipline: 86, insideRunDiscipline: 84, tackleAggression: 84, backfieldDisruption: 80, snapJumpFrequency: 74, offensiveFormationAwareness: 77, quarterbackContainDiscipline: 82 } }, potential: 84, contract: { totalValue: 5.52, incentiveCap: 5.85, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.28, annualBreakdown: [ { year: 2026, cash: 1.22 }, { year: 2027, cash: 1.38 }, { year: 2028, cash: 1.55 } ] }, awards: []
      },

            // ==================== MIDDLE / INSIDE LINEBACKERS ====================
      // Real Player: Terrel Bernard (Franchise Field General & Sideline-to-Sideline Playmaker)
      { num: 43, name: 'Trevor Bellamy', pos: 'MLB', ovr: 86, arch: 'Power Rusher', role: 'Starter (Right ILB)', age: 27, birthday: '1999-05-07', college: 'Baylor', height: 73, weight: 224, experience_years: 5, clutch_factor: 88, draftYear: 2022, draftTeam: 'BUF', draftRound: 3, draftPick: 89, spd: 86, acc: 89, agi: 88, str: 78, awr: 89, sta: 93, inj: 88, playRecognition: 90, tak: 87, psr: 76, cov: 85, hitPower: 82, zoneCoverage: 86, manCoverage: 78, press: 50, tendencies: { LB: { downhillAggression: 84, gapShootingFrequency: 82, tackleAggression: 86, runFitDiscipline: 88, blitzFrequency: 78, zoneCoveragePreference: 90, manCoveragePreference: 76, middleFieldAwareness: 91, runningBackCoveragePreference: 86, tightEndCoveragePreference: 84, quarterbackSpyFrequency: 78, routeRecognition: 89, playRecognition: 90, pursuitAggression: 89, bigHitFrequency: 76, forcedFumbleAttempts: 74, overcommitRisk: 32 } }, potential: 88, contract: { totalValue: 50.0, incentiveCap: 52.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 25.2, annualBreakdown: [ { year: 2026, cash: 11.5 }, { year: 2027, cash: 12.2 }, { year: 2028, cash: 13.0 }, { year: 2029, cash: 13.3 } ] }, awards: []
      },
      // Real Player: Dorian Williams (Explosive Downhill Tackle Machine & Pursuit Linebacker)
      { num: 42, name: 'Damon Whitaker', pos: 'MLB', ovr: 82, arch: 'Versatile Coverage LB', role: 'Starter (Left ILB)', age: 25, birthday: '2001-06-28', college: 'Tulane', height: 73, weight: 228, experience_years: 4, clutch_factor: 82, draftYear: 2023, draftTeam: 'BUF', draftRound: 3, draftPick: 91, spd: 88, acc: 90, agi: 87, str: 81, awr: 82, sta: 92, inj: 91, playRecognition: 83, tak: 86, psr: 72, cov: 78, hitPower: 86, zoneCoverage: 80, manCoverage: 72, press: 45, tendencies: { LB: { downhillAggression: 90, gapShootingFrequency: 86, tackleAggression: 91, runFitDiscipline: 82, blitzFrequency: 74, zoneCoveragePreference: 82, manCoveragePreference: 70, middleFieldAwareness: 81, runningBackCoveragePreference: 82, tightEndCoveragePreference: 76, quarterbackSpyFrequency: 80, routeRecognition: 80, playRecognition: 83, pursuitAggression: 93, bigHitFrequency: 86, forcedFumbleAttempts: 78, overcommitRisk: 46 } }, potential: 86, contract: { totalValue: 5.42, incentiveCap: 5.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.48 } ] }, awards: []
      },
      // Real Player: Joe Andreessen (High-Motor Downhill Run-Stuffing & Special Teams Depth)
      { num: 44, name: 'Julian Aldridge', pos: 'MLB', ovr: 74, arch: 'Run Stuffer', role: 'Backup', age: 26, birthday: '2000-01-13', college: 'Buffalo', height: 73, weight: 232, experience_years: 3, clutch_factor: 75, draftYear: 2024, draftTeam: 'BUF', draftRound: 7, draftPick: 256, spd: 82, acc: 85, agi: 81, str: 80, awr: 76, sta: 88, inj: 90, playRecognition: 77, tak: 78, psr: 64, cov: 68, hitPower: 79, zoneCoverage: 70, manCoverage: 60, press: 38, tendencies: { LB: { downhillAggression: 86, gapShootingFrequency: 80, tackleAggression: 85, runFitDiscipline: 78, blitzFrequency: 66, zoneCoveragePreference: 72, manCoveragePreference: 58, middleFieldAwareness: 74, runningBackCoveragePreference: 70, tightEndCoveragePreference: 66, quarterbackSpyFrequency: 55, routeRecognition: 72, playRecognition: 77, pursuitAggression: 86, bigHitFrequency: 78, forcedFumbleAttempts: 66, overcommitRisk: 48 } }, potential: 78, contract: { totalValue: 2.15, incentiveCap: 2.35, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 1.12 } ] }, awards: []
      },
      // Real Player: Kaleb Elarms-Orr (2026 Rookie Sideline-to-Sideline Pursuit & Coverage LB out of TCU)
      { num: 45, name: 'Kyler Ellington', pos: 'MLB', ovr: 73, arch: 'Coverage LB', role: 'Backup', age: 23, birthday: '2003-04-09', college: 'TCU', height: 74, weight: 236, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'BUF', draftRound: 5, draftPick: 162, spd: 85, acc: 88, agi: 85, str: 77, awr: 72, sta: 89, inj: 91, playRecognition: 73, tak: 75, psr: 62, cov: 75, hitPower: 76, zoneCoverage: 77, manCoverage: 68, press: 40, tendencies: { LB: { downhillAggression: 76, gapShootingFrequency: 72, tackleAggression: 78, runFitDiscipline: 74, blitzFrequency: 62, zoneCoveragePreference: 82, manCoveragePreference: 70, middleFieldAwareness: 76, runningBackCoveragePreference: 80, tightEndCoveragePreference: 75, quarterbackSpyFrequency: 68, routeRecognition: 75, playRecognition: 73, pursuitAggression: 83, bigHitFrequency: 72, forcedFumbleAttempts: 64, overcommitRisk: 45 } }, potential: 81, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.96 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.08 }, { year: 2029, cash: 1.12 } ] }, awards: []
      },
      // Real Player: Shaq Thompson (Seasoned Veteran Hybrid Coverage & Leadership Depth)
      { num: 54, name: 'Sutton Thornton', pos: 'MLB', ovr: 74, arch: 'Coverage LB', role: 'Practice Squad', age: 32, birthday: '1994-04-21', college: 'Washington', height: 72, weight: 230, experience_years: 12, clutch_factor: 79, draftYear: 2015, draftTeam: 'CAR', draftRound: 1, draftPick: 25, spd: 79, acc: 82, agi: 80, str: 76, awr: 85, sta: 83, inj: 78, playRecognition: 86, tak: 77, psr: 62, cov: 74, hitPower: 76, zoneCoverage: 76, manCoverage: 68, press: 42, tendencies: { LB: { downhillAggression: 74, gapShootingFrequency: 70, tackleAggression: 78, runFitDiscipline: 85, blitzFrequency: 60, zoneCoveragePreference: 83, manCoveragePreference: 68, middleFieldAwareness: 86, runningBackCoveragePreference: 78, tightEndCoveragePreference: 76, quarterbackSpyFrequency: 58, routeRecognition: 84, playRecognition: 86, pursuitAggression: 76, bigHitFrequency: 72, forcedFumbleAttempts: 68, overcommitRisk: 30 } }, potential: 74, contract: { totalValue: 1.25, incentiveCap: 1.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.0, annualBreakdown: [ { year: 2026, cash: 1.25 } ] }, awards: []
      },

// ── CORNERBACKS: LCB / RCB ──────────────────────────────────────────────────
{ num: 21, name: 'Marcus Hairston', pos: 'CB', ovr: 79, arch: 'Man Coverage Corner', role: 'Starting Cornerback', age: 22, birthday: '2003-12-14', college: 'Kentucky', height: 73, weight: 181, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'BUF', draftRound: 2, draftPick: 54, spd: 92, acc: 93, agi: 91, str: 64, awr: 72, sta: 89, inj: 91, cat: 76, rte: 32, spectacularCatch: 72, jump: 88, changeOfDirection: 91, playRecognition: 74, bsv: 68, tak: 66, psr: 10, cov: 78, hitPower: 60, zoneCoverage: 74, manCoverage: 80, press: 77, potential: 89, contract: { totalValue: 6.2, incentiveCap: 6.6, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 2.4, annualBreakdown: [ { year: 2026, cash: 1.25 }, { year: 2027, cash: 1.45 }, { year: 2028, cash: 1.65 }, { year: 2029, cash: 1.85 } ] }, awards: [] },
{ num: 25, name: 'David Igbinosun', pos: 'CB', ovr: 78, arch: 'Physical Boundary Back', role: 'Starting Boundary CB', age: 22, birthday: '2004-04-10', college: 'Ohio State', height: 74, weight: 193, experience_years: 0, clutch_factor: 75, draftYear: 2026, draftTeam: 'BUF', draftRound: 3, draftPick: 86, spd: 91, acc: 91, agi: 89, str: 70, awr: 71, sta: 88, inj: 92, cat: 70, rte: 28, changeOfDirection: 88, playRecognition: 72, bsv: 66, tak: 70, psr: 10, cov: 77, hitPower: 65, zoneCoverage: 73, manCoverage: 78, press: 81, potential: 88, contract: { totalValue: 5.1, incentiveCap: 5.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.15, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 }, { year: 2028, cash: 1.3 }, { year: 2029, cash: 1.5 } ] }, awards: [] },
// ── SAFETIES: SS / FS ────────────────────────────────────────────────────────

{ num: 24, name: 'Carter Bishop', pos: 'SS', ovr: 81, arch: 'Run-Stuffing Safety', role: 'Starting Strong Safety', age: 23, birthday: '2002-08-07', college: 'Utah', height: 74, weight: 206, experience_years: 2, clutch_factor: 78, draftYear: 2024, draftTeam: 'BUF', draftRound: 2, draftPick: 60, spd: 89, acc: 91, agi: 88, str: 75, awr: 80, sta: 91, inj: 90, cat: 73, spectacularCatch: 65, jump: 86, playRecognition: 81, tak: 80, psr: 15, cov: 80, hitPower: 82, zoneCoverage: 79, manCoverage: 75, press: 66, potential: 89, contract: { totalValue: 5.8, incentiveCap: 6.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.45, annualBreakdown: [ { year: 2026, cash: 1.35 } ] }, awards: [] },
{ num: 33, name: 'Jordan Kilgore', pos: 'SS', ovr: 76, arch: 'Hybrid Safety', role: 'Strong Safety Depth', age: 21, birthday: '2004-10-12', college: 'South Carolina', height: 73, weight: 204, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'BUF', draftRound: 4, draftPick: 118, spd: 88, acc: 89, agi: 86, str: 72, awr: 72, sta: 87, inj: 90, cat: 68, playRecognition: 74, tak: 75, psr: 12, cov: 75, hitPower: 76, zoneCoverage: 74, manCoverage: 71, press: 62, potential: 87, contract: { totalValue: 4.4, incentiveCap: 4.7, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.05 }, { year: 2028, cash: 1.15 }, { year: 2029, cash: 1.25 } ] }, awards: [] },
{ num: 8, name: 'Corey Gardner', pos: 'SS', ovr: 82, arch: 'Hybrid Safety', role: 'Sub-Package DB Anchor', age: 28, birthday: '1997-12-20', college: 'Florida', height: 71, weight: 210, experience_years: 7, clutch_factor: 87, draftYear: 2019, draftTeam: 'NO', draftRound: 4, draftPick: 105, spd: 89, acc: 91, agi: 90, str: 72, awr: 84, sta: 90, inj: 84, cat: 78, spectacularCatch: 72, jump: 85, playRecognition: 85, tak: 74, psr: 14, cov: 81, hitPower: 74, zoneCoverage: 82, manCoverage: 78, press: 75, potential: 82, contract: { totalValue: 20.0, incentiveCap: 22.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 10.0, annualBreakdown: [ { year: 2026, cash: 6.5 } ] }, awards: [ { icon: "🏆", label: "INTERCEPTION CO-LEADER", desc: "Elite Turnover Tracker", year: 2022 } ] },
{ num: 22, name: 'Gavin Stone', pos: 'FS', ovr: 83, arch: 'Coverage Safety', role: 'Starting Free Safety', age: 27, birthday: '1999-04-19', college: 'Iowa', height: 71, weight: 210, experience_years: 6, clutch_factor: 83, draftYear: 2020, draftTeam: 'BAL', draftRound: 7, draftPick: 219, spd: 87, acc: 88, agi: 86, str: 68, awr: 86, sta: 90, inj: 88, cat: 80, spectacularCatch: 75, jump: 84, playRecognition: 88, tak: 72, psr: 10, cov: 84, hitPower: 65, zoneCoverage: 87, manCoverage: 72, press: 55, potential: 84, contract: { totalValue: 14.0, incentiveCap: 15.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 6.0, annualBreakdown: [ { year: 2026, cash: 7.0 } ] }, awards: [ { icon: "🏆", label: "CONFERENCE INT LEADER", desc: "7 Interception Campaign", year: 2023 } ] },
{ num: 3, name: 'Derek Hamlin', pos: 'FS', ovr: 76, arch: 'Coverage Safety', role: 'Backup Free Safety', age: 28, birthday: '1998-03-24', college: 'Pittsburgh', height: 72, weight: 200, experience_years: 5, clutch_factor: 85, draftYear: 2021, draftTeam: 'BUF', draftRound: 6, draftPick: 212, spd: 86, acc: 88, agi: 85, str: 66, awr: 80, sta: 86, inj: 90, cat: 72, playRecognition: 81, tak: 74, psr: 10, cov: 75, hitPower: 68, zoneCoverage: 77, manCoverage: 68, press: 50, potential: 77, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [ { icon: "🏆", label: "COMEBACK PLAYER OF THE YEAR", desc: "Inspirational Journey Award", year: 2023 } ] },

// ── SPECIAL TEAMS (ST) ──────────────────────────────────────────────────────

{ num: 2, name: 'Tate Bass', pos: 'K', ovr: 81, arch: 'Accuracy', role: 'Starting Placekicker', age: 29, birthday: '1997-02-14', college: 'Georgia Southern', height: 68, weight: 185, experience_years: 6, clutch_factor: 88, draftYear: 2020, draftTeam: 'BUF', draftRound: 6, draftPick: 188, spd: 70, acc: 72, agi: 65, str: 62, awr: 84, sta: 94, inj: 96, thp: 40, tha: 35, powerMoves: 85, finesseMoves: 88, potential: 82, contract: { totalValue: 20.4, incentiveCap: 21.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 12.3, annualBreakdown: [ { year: 2026, cash: 4.4 } ] }, awards: [] },
{ num: 8, name: 'Sterling Martin', pos: 'P', ovr: 78, arch: 'Directional', role: 'Starting Punter', age: 36, birthday: '1990-02-27', college: 'Appalachian State', height: 73, weight: 210, experience_years: 13, clutch_factor: 80, draftYear: 2013, draftTeam: 'DET', draftRound: 5, draftPick: 165, spd: 62, acc: 65, agi: 60, str: 64, awr: 88, sta: 92, inj: 90, thp: 55, tha: 45, powerMoves: 83, finesseMoves: 84, potential: 78, contract: { totalValue: 4.1, incentiveCap: 4.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.1, annualBreakdown: [ { year: 2026, cash: 2.1 } ] }, awards: [] }
    ],
  },
  MIA: {
    abbr: 'MIA', team: 'Miami Wave',
    coaching: { hc: 'Mike McDaniel', off: 'West Coast', def: 'Zone Coverage', fourthDownAggression: 70, tempo: 'Fast', notes: 'Pre-snap motion + outside-zone identity, leans on speed' },
    players: [
      // ==================== QUARTERBACKS ====================
// Real Player: Malik Willis 
      { num: 7, name: "Malik Donovan", pos: 'QB', ovr: 82, arch: "Mobile Passer", role: "Starting QB", age: 27, birthday: '1999-05-25', college: 'Liberty', height: 73, weight: 225, experience_years: 5, clutch_factor: 83, draftYear: 2022, draftTeam: 'TEN', draftRound: 3, draftPick: 86, spd: 88, acc: 91, agi: 86, str: 82, awr: 80, sta: 88, inj: 84, thp: 92, tha: 82, throwOnRun: 85, throwUnderPressure: 78, breakSack: 84, playAction: 80, juke: 82, breakTackle: 74, stiffArm: 68, elusiveness: 80, changeOfDirection: 85, ballCarrying: 75, playRecognition: 15, bsv: 72, skinTone: 2, faceIdx: 3, hairIdx: 4, hairColor: 'black', tend: ["scramble_often", "rpo_run", "escape_pressure", "off_platform"], potential: 88, contract: { totalValue: 67.5, incentiveCap: 71.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 45.0, annualBreakdown: [ { year: 2026, cash: 23.75 }, { year: 2027, cash: 21.5 }, { year: 2028, cash: 22.5 } ]
  },
  awards: []
},

   { num: 14, name: 'Quinn Ellis', pos: 'QB', ovr: 74, arch: "Mobile Passer", role: "Developmental Passer", age: 25, birthday: '2001-03-15', college: 'Texas', height: 74, weight: 210, experience_years: 2, clutch_factor: 72, draftYear: 2024, draftTeam: 'DAL', draftRound: 4, draftPick: 120, spd: 86, acc: 88, agi: 84, str: 70, awr: 75, sta: 85, inj: 82, thp: 88, tha: 78, throwOnRun: 82, throwUnderPressure: 74, breakSack: 76, playAction: 81, juke: 75, breakTackle: 60, stiffArm: 45, elusiveness: 74, changeOfDirection: 82, ballCarrying: 72, playRecognition: 15, bsv: 70, skinTone: 0, faceIdx: 2, hairIdx: 1, hairColor: 'blonde', tend: ["scramble_often", "escape_pressure", "play_action"], potential: 82, contract: { totalValue: 4.8, incentiveCap: 5.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [  { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.3 } ] },
  awards: []
},
      // ==================== RUNNING BACKS ====================
      // Real Player: De'Von Achane (Miami Dolphins Marquee Contract Extension Realignment)
      { num: 31, name: "Devon Archer", pos: 'RB', ovr: 89, arch: "Elusive Speedster", role: "Franchise Dynamic Back", age: 24, birthday: '2001-10-13', college: 'Texas A&M', height: 69,  weight: 188, experience_years: 3,  clutch_factor: 87,  draftYear: 2023, draftTeam: 'MIA', draftRound: 3, draftPick: 84, spd: 96, acc: 94, agi: 93, str: 74, awr: 82, sta: 92, inj: 85, cat: 82, rte: 78, catchingTraffic: 72, spectacularCatch: 68, release: 65, jump: 80, juke: 92, breakTackle: 68, stiffArm: 55, elusiveness: 94, changeOfDirection: 93, ballCarrying: 78, playRecognition: 20, bsv: 76, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tend: ["home_run_hitter", "cutback", "pass_catcher"], potential: 91, contract: { totalValue: 64.0, incentiveCap: 68.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 32.0, annualBreakdown: [ { year: 2026, cash: 16.0 }, { year: 2027, cash: 16.0 }, { year: 2028, cash: 16.0 }, { year: 2029, cash: 16.0 } ] }, awards: [ { icon: "🏆", label: "SPEED DEMON AWARD", desc: "Highest Yards Per Carry Average", year: 2023 } ]
      },
      // Real Player: Jaylen Wright
      { num: 21, name: "Jaylen Rhodes", pos: 'RB', ovr: 76, arch: "Power", role: "Change of Pace Back", age: 23, birthday: '2003-04-01', college: 'Tennessee', height: 71, weight: 210, experience_years: 2, clutch_factor: 74, draftYear: 2024, draftTeam: 'MIA', draftRound: 4, draftPick: 120, spd: 87, acc: 91, agi: 86, str: 84, awr: 75, sta: 86, inj: 82,  cat: 68,  rte: 62, catchingTraffic: 65, spectacularCatch: 58, release: 50, jump: 82, juke: 74, breakTackle: 85, stiffArm: 80, elusiveness: 72, changeOfDirection: 84, ballCarrying: 76, playRecognition: 15, bsv: 74, skinTone: 2, faceIdx: 4, hairIdx: 2, hairColor: 'black', tend: ["break_tackles", "patient_runner"], potential: 84, contract: { totalValue: 4.6, incentiveCap: 4.9, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 } ] }, awards: []
      },

      { num: 35, name: "Ollie Grant", pos: "RB", ovr: 74, arch: "Receiving", age: 24, experience_years: 1, inj: 80, sta: 84, clutch_factor: 70, spd: 88, cat: 80
      },

      { num: 14, name: 'Marcus Washington', pos: 'WR', ovr: 78, arch: 'Slot Specialist', role: 'Starting Inside Target', age: 24, birthday: '2001-02-09', college: 'Virginia', height: 69, weight: 194, experience_years: 2, clutch_factor: 78, draftYear: 2024, draftTeam: 'MIA', draftRound: 6, draftPick: 184, spd: 90, acc: 92, agi: 93, str: 56, awr: 79, sta: 88, inj: 90, cat: 82, rte: 83, catchingTraffic: 76, spectacularCatch: 74, release: 75, jump: 82, juke: 88, elusiveness: 86, changeOfDirection: 92, ballCarrying: 78, bsv: 76, skinTone: 2, faceIdx: 4, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat', 'crisp_routes'], potential: 84, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 1.01 }, { year: 2027, cash: 1.05 } ] }, awards: [] },
      { num: 80, name: 'Christopher Bellamy', pos: 'WR', ovr: 74, arch: 'Possession', role: 'Rookie WR Target', age: 22, birthday: '2004-01-14', college: 'Louisville', height: 74, weight: 225, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'CHI', draftRound: 4, draftPick: 112, spd: 87, acc: 89, agi: 84, str: 76, awr: 71, sta: 85, inj: 91, cat: 79, rte: 74, catchingTraffic: 81, spectacularCatch: 78, release: 74, jump: 86, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tend: ['contested_catch', 'loves_medium_shots', 'red_zone_target'], potential: 85, contract: { totalValue: 4.4, incentiveCap: 4.7, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.45, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.12 }, { year: 2028, cash: 1.18 } ] }, awards: [] },
      { num: 11, name: 'Jason Tolliver', pos: 'WR', ovr: 81, arch: 'Deep Threat', role: 'Starting Boundary Target', age: 26, birthday: '1999-10-29', college: 'South Alabama', height: 73, weight: 195, experience_years: 4, clutch_factor: 83, draftYear: 2022, draftTeam: 'DAL', draftRound: 3, draftPick: 88, spd: 91, acc: 92, agi: 88, str: 64, awr: 82, sta: 90, inj: 88, cat: 82, rte: 81, catchingTraffic: 78, spectacularCatch: 85, release: 78, jump: 91, juke: 76, changeOfDirection: 86, ballCarrying: 78, bsv: 77, skinTone: 2, faceIdx: 3, hairIdx: 4, hairColor: 'black', tend: ['deep_threat', 'loves_deep_shots', 'contested_catch'], potential: 83, contract: { totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.4, annualBreakdown: [ { year: 2026, cash: 1.35 } ] }, awards: [] },
      { num: 82, name: 'Kyler Coleman', pos: 'WR', ovr: 75, arch: 'Slot', role: 'Rotational Slot Threat', age: 22, birthday: '2003-12-18', college: 'Mississippi State', height: 71, weight: 180, experience_years: 0, clutch_factor: 75, draftYear: 2026, draftTeam: 'CHI', draftRound: 3, draftPick: 84, spd: 91, acc: 91, agi: 89, str: 54, awr: 72, sta: 86, inj: 90, cat: 78, rte: 77, catchingTraffic: 72, spectacularCatch: 76, release: 72, jump: 82, juke: 84, elusiveness: 86, changeOfDirection: 90, ballCarrying: 75, bsv: 74, skinTone: 2, faceIdx: 8, hairIdx: 3, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat'], potential: 86, contract: { totalValue: 5.1, incentiveCap: 5.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.15, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 } ] }, awards: [] },
      { num: 18, name: 'Carter Douglas', pos: 'WR', ovr: 73, arch: 'Deep Threat', role: 'Speed Utility Depth', age: 23, birthday: '2003-02-28', college: 'Florida', height: 75, weight: 200, experience_years: 1, clutch_factor: 70, draftYear: 2025, draftTeam: 'CHI', draftRound: 6, draftPick: 188, spd: 90, acc: 92, agi: 86, str: 62, awr: 70, sta: 84, inj: 88, cat: 76, rte: 72, release: 73, jump: 85, skinTone: 2, faceIdx: 12, hairIdx: 2, hairColor: 'black', tend: ['deep_threat', 'loves_deep_shots'], potential: 79, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.95 } ] }, awards: [] },
      { num: 85, name: 'Ryan Miller', pos: 'WR', ovr: 71, arch: 'Possession', role: 'Reserve Receiver Depth', age: 26, birthday: '2000-05-18', college: 'Furman', height: 74, weight: 206, experience_years: 2, clutch_factor: 68, draftYear: 2024, draftTeam: 'CHI', draftRound: 7, draftPick: 232, spd: 86, acc: 88, agi: 82, str: 70, awr: 68, sta: 82, inj: 86, cat: 76, rte: 71, catchingTraffic: 75, release: 68, jump: 84, skinTone: 0, faceIdx: 14, hairIdx: 1, hairColor: 'brown', tend: ['loves_medium_shots', 'contested_catch'], potential: 74, contract: { totalValue: 1.8, incentiveCap: 2.1, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.05, annualBreakdown: [ { year: 2026, cash: 0.85 } ] }, awards: [] },
      { num: 80, name: 'Gavin Dunlap', pos: 'TE', ovr: 79, arch: 'Vertical Threat', role: 'Starting Receiving TE', age: 26, birthday: '2000-03-26', college: 'UCLA', height: 76, weight: 245, experience_years: 4, clutch_factor: 81, draftYear: 2022, draftTeam: 'DEN', draftRound: 3, draftPick: 80, spd: 83, acc: 86, agi: 82, str: 75, awr: 80, sta: 88, inj: 82, cat: 81, rte: 79, catchingTraffic: 76, spectacularCatch: 81, release: 73, jump: 85, blk: 68, leadBlocking: 62, impactBlocking: 68, skinTone: 0, faceIdx: 2, hairIdx: 3, hairColor: 'brown', tend: ['loves_medium_shots', 'Vertical_Threat'], potential: 82, contract: { totalValue: 4.8, incentiveCap: 5.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.1, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: [] },
      { num: 88, name: 'Wyatt Kendrick', pos: 'TE', ovr: 75, arch: 'Inline Blocker', role: 'Rotational Inline TE', age: 24, birthday: '2002-04-18', college: 'Ohio State', height: 78, weight: 256, experience_years: 2, clutch_factor: 74, draftYear: 2024, draftTeam: 'MIN', draftRound: 5, draftPick: 142, spd: 78, acc: 82, agi: 75, str: 84, awr: 76, sta: 86, inj: 90, blk: 81, leadBlocking: 78, impactBlocking: 80, cat: 72, rte: 66, skinTone: 0, faceIdx: 4, hairIdx: 1, hairColor: 'light_brown', tend: ['block_tight', 'block_inside', 'loves_short_shots'], potential: 81, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },

      { num: 74, name: 'Phoenix Preston', pos: 'LT', ovr: 78, arch: 'Pass Protector', role: 'Starting Left Tackle', age: 23, birthday: '2002-02-12', college: 'Houston', height: 79, weight: 331, experience_years: 2, clutch_factor: 76, draftYear: 2024, draftTeam: 'MIA', draftRound: 2, draftPick: 55, spd: 68, acc: 75, agi: 72, str: 90, awr: 80, sta: 90, inj: 92, blk: 81, leadBlocking: 76, impactBlocking: 82, pbp: 84, rbp: 78, pbf: 82, rbf: 75, potential: 87, contract: { totalValue: 6.5, incentiveCap: 6.8, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 3.2, annualBreakdown: [ { year: 2026, cash: 1.55 } ] }, awards: [] },
{ num: 71, name: 'Kaelen Pride', pos: 'LG', ovr: 81, arch: 'Run Blocker', role: 'Starting Left Guard', age: 23, birthday: '2003-08-15', college: 'Alabama', height: 79, weight: 335, experience_years: 0, clutch_factor: 83, draftYear: 2026, draftTeam: 'CHI', draftRound: 1, draftPick: 11, spd: 66, acc: 74, agi: 70, str: 94, awr: 75, sta: 91, inj: 94, blk: 84, leadBlocking: 86, impactBlocking: 89, pbp: 78, rbp: 86, pbf: 76, rbf: 84, potential: 93, contract: { totalValue: 18.2, incentiveCap: 19.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 18.2, annualBreakdown: [ { year: 2026, cash: 3.5 }, { year: 2027, cash: 4.2 }, { year: 2028, cash: 4.8 } ] }, awards: [] },
{ num: 65, name: 'Jaxson Knight', pos: 'LG', ovr: 73, arch: 'Run Blocker', role: 'Interior Line Reserve', age: 26, birthday: '2000-01-20', college: 'Boston College', height: 77, weight: 306, experience_years: 3, clutch_factor: 71, draftYear: 2023, draftTeam: 'SF', draftRound: 6, draftPick: 215, spd: 61, acc: 68, agi: 65, str: 86, awr: 74, sta: 84, inj: 88, blk: 74, leadBlocking: 76, impactBlocking: 73, pbp: 70, rbp: 75, pbf: 68, rbf: 72, potential: 76, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },
{ num: 62, name: 'Ashton Blackstone', pos: 'C', ovr: 83, arch: 'Athletic', role: 'Starting Center', age: 28, birthday: '1997-10-28', college: 'Tulane', height: 73, weight: 295, experience_years: 7, clutch_factor: 85, draftYear: 2019, draftTeam: 'JAX', draftRound: 5, draftPick: 168, spd: 72, acc: 78, agi: 76, str: 89, awr: 87, sta: 92, inj: 91, blk: 84, leadBlocking: 82, impactBlocking: 80, pbp: 86, rbp: 81, pbf: 85, rbf: 79, potential: 84, contract: { totalValue: 21.0, incentiveCap: 23.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 10.5, annualBreakdown: [ { year: 2026, cash: 7.0 } ] }, awards: [] },
{ num: 60, name: 'Atlas Maverick', pos: 'C', ovr: 72, arch: 'Pass Protector', role: 'Interior Line Reserve', age: 24, birthday: '2002-04-10', college: 'UTEP', height: 75, weight: 302, experience_years: 2, clutch_factor: 70, draftYear: 2024, draftTeam: 'DET', draftRound: 7, draftPick: 230, spd: 63, acc: 69, agi: 68, str: 85, awr: 74, sta: 85, inj: 88, blk: 73, leadBlocking: 70, impactBlocking: 71, pbp: 76, rbp: 70, pbf: 74, rbf: 68, potential: 78, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 0.98 } ] }, awards: [] },
{ num: 73, name: 'Jonah Savage', pos: 'RG', ovr: 80, arch: 'Run Blocker', role: 'Starting Right Guard', age: 23, birthday: '2003-01-15', college: 'Arizona', height: 77, weight: 330, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'CHI', draftRound: 2, draftPick: 43, spd: 64, acc: 71, agi: 68, str: 92, awr: 76, sta: 90, inj: 93, blk: 82, leadBlocking: 84, impactBlocking: 85, pbp: 77, rbp: 84, pbf: 75, rbf: 82, potential: 89, contract: { totalValue: 6.2, incentiveCap: 6.6, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 1.25 }, { year: 2027, cash: 1.45 } ] }, awards: [] },
{ num: 64, name: 'Darian Cruz', pos: 'RG', ovr: 79, arch: 'Power Block', role: 'Interior Guard Reserve', age: 25, birthday: '2001-01-20', college: 'LSU', height: 75, weight: 320, experience_years: 3, clutch_factor: 78, draftYear: 2023, draftTeam: 'PHI', draftRound: 4, draftPick: 105, spd: 61, acc: 68, agi: 66, str: 89, awr: 81, sta: 88, inj: 86, blk: 80, leadBlocking: 81, impactBlocking: 79, pbp: 76, rbp: 81, pbf: 74, rbf: 78, potential: 82, contract: { totalValue: 4.8, incentiveCap: 5.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },
{ num: 70, name: 'Austin Sterling', pos: 'RT', ovr: 83, arch: 'Pass Protector', role: 'Franchise Right Tackle', age: 26, birthday: '1999-08-11', college: 'USC', height: 77, weight: 320, experience_years: 6, clutch_factor: 84, draftYear: 2020, draftTeam: 'MIA', draftRound: 1, draftPick: 18, spd: 68, acc: 75, agi: 72, str: 91, awr: 86, sta: 91, inj: 89, blk: 85, leadBlocking: 79, impactBlocking: 83, pbp: 88, rbp: 81, pbf: 87, rbf: 79, potential: 85, contract: { totalValue: 36.0, incentiveCap: 39.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 18.0, annualBreakdown: [ { year: 2026, cash: 12.0 } ] }, awards: [] },
{ num: 77, name: 'Cyrus Wardwood', pos: 'RT', ovr: 76, arch: 'Pass Protector', role: 'Veteran Tackle Depth', age: 24, birthday: '2002-04-12', college: 'Penn State', height: 77, weight: 314, experience_years: 2, clutch_factor: 73, draftYear: 2024, draftTeam: 'NE', draftRound: 3, draftPick: 68, spd: 63, acc: 70, agi: 68, str: 88, awr: 78, sta: 86, inj: 89, blk: 77, leadBlocking: 72, impactBlocking: 74, pbp: 80, rbp: 73, pbf: 79, rbf: 70, potential: 84, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.1, annualBreakdown: [ { year: 2026, cash: 1.15 } ] }, awards: [] },

      // Defensive Line / Edge
// Real Player: Chop Robinson (Bio & Contract Verified for 2026 Season Parameters)
{ num: 44, name: "Chop Robinson", pos: 'LE', ovr: 84, arch: "Pass Rusher", role: "Elite Edge Rusher", age: 23, birthday: '2003-01-02', college: 'Penn State', height: 75, weight: 254, experience_years: 2, clutch_factor: 80, draftYear: 2024, draftTeam: 'MIA', draftRound: 1, draftPick: 21, spd: 88, acc: 94, agi: 87, str: 82,  awr: 81,  sta: 88, inj: 82, pbp: 45, rbp: 50, pbf: 40, rbf: 45, powerMoves: 78, finesseMoves: 86, playRecognition: 79, tak: 75, psr: 86, cov: 38, hitPower: 81, zoneCoverage: 30, manCoverage: 22, press: 10, skinTone: 2, faceIdx: 4, hairIdx: 6, hairColor: 'black', tend: ["edge_speed", "jump_snap", "speed_bend"], potential: 90, contract: { totalValue: 13.97, incentiveCap: 13.97, yearsRemaining: 2, expiryYear: 2028,
    noTradeClause: false,
    rollingGuarantee: 13.97, // Fully guaranteed rookie slot configuration
    annualBreakdown: [
      { year: 2026, cash: 3.18 },
      { year: 2027, cash: 3.82 }
    ]
  },
  awards: []
},

      {"num": 97, "name": "Josh Uche", "pos": "RE", "ovr": 82, "arch": "Pass Rusher", "age": 27, "experience_years": 5, "inj": 80, "sta": 84, "clutch_factor": 78, "spd": 86, "str": 84, "psr": 85, "tend": ["edge_speed", "bull_rush"]},
      {"num": 91, "name": "Zach Sieler", "pos": "DT", "ovr": 84, "arch": "Run Stopper", "age": 30, "experience_years": 7, "inj": 88, "sta": 85, "clutch_factor": 82, "str": 90, "tak": 86, "awr": 85, "tend": ["two_gap"]},
      {"num": 92, "name": "Kenneth Grant", "pos": "DT", "ovr": 80, "arch": "Pass Rusher", "age": 24, "experience_years": 1, "inj": 82, "sta": 87, "clutch_factor": 76, "str": 88, "psr": 82, "tend": ["gap_shoot"]},
      {"num": 94, "name": "Jordan Phillips", "pos": "DT", "ovr": 78, "arch": "Run Stopper", "age": 28, "experience_years": 6, "inj": 80, "sta": 82, "clutch_factor": 74, "str": 92, "tak": 84},

      // Linebackers
      {"num": 55, "name": "Jordyn Brooks", "pos": "MLB", "ovr": 85, "arch": "Hybrid", "age": 28, "experience_years": 6, "inj": 84, "sta": 88, "clutch_factor": 83, "spd": 84, "tak": 88, "cov": 82, "awr": 86, "tend": ["zone_drop", "blitz_threat"]},
      {"num": 52, "name": "Tyrel Dodson", "pos": "OLB", "ovr": 80, "arch": "Run Stopper", "age": 27, "experience_years": 5, "inj": 82, "sta": 85, "clutch_factor": 78, "spd": 82, "tak": 86, "cov": 76},
      {"num": 51, "name": "Willie Gay", "pos": "OLB", "ovr": 78, "arch": "Hybrid", "age": 26, "experience_years": 4, "inj": 80, "sta": 83, "clutch_factor": 75, "spd": 84, "tak": 82, "cov": 78},

      // Secondary
      {"num": 23, "name": "Storm Duck", "pos": "CB", "ovr": 80, "arch": "Hybrid", "age": 25, "experience_years": 3, "inj": 82, "sta": 86, "clutch_factor": 78, "spd": 90, "cov": 82, "awr": 80, "tend": ["press_man"]},
      {"num": 29, "name": "Marco Wilson", "pos": "CB", "ovr": 78, "arch": "Ball Hawk", "age": 26, "experience_years": 4, "inj": 80, "sta": 84, "clutch_factor": 76, "spd": 88, "cov": 80},
      {"num": 24, "name": "Juju Brents", "pos": "CB", "ovr": 77, "arch": "Hybrid", "age": 25, "experience_years": 2, "inj": 81, "sta": 83, "clutch_factor": 74, "spd": 89, "cov": 79},
      {"num": 25, "name": "Dante Trader Jr.", "pos": "FS", "ovr": 80, "arch": "Ball Hawk", "age": 24, "experience_years": 2, "inj": 83, "sta": 86, "clutch_factor": 81, "spd": 86, "tak": 80, "cov": 84, "tend": ["jump_routes"]},
      {"num": 36, "name": "Zayne Anderson", "pos": "SS", "ovr": 78, "arch": "Run Stopper", "age": 27, "experience_years": 4, "inj": 80, "sta": 82, "clutch_factor": 77, "spd": 84, "tak": 84, "cov": 76, "tend": ["big_hitter"]},

      // Special Teams
      {"num": 7, "name": "Ryan Patterson", "pos": "K", "ovr": 78, "arch": "Accuracy", "age": 26, "experience_years": 3, "inj": 90, "sta": 85, "clutch_factor": 82, "awr": 78},
      {"num": 8, "name": "Blake Pinion", "pos": "P", "ovr": 77, "arch": "Power Leg", "age": 29, "experience_years": 6, "inj": 85, "sta": 82, "clutch_factor": 75, "awr": 80}
    ],
  },
  NEP: {
    abbr: 'NEP', team: 'New England P',
    coaching: { hc: 'Vince Gable', off: 'Run Heavy', def: 'Blitz Heavy', fourthDownAggression: 64, tempo: 'Average', notes: 'Defense-first identity, situational pressure looks' },
    players: [
      { num: 10, name: 'Drayton Maye', pos: 'QB', ovr: 90, arch: 'Mobile Passer', role: 'Franchise Elite QB', age: 23, birthday: '2002-08-30', college: 'North Carolina', height: 76, weight: 223, experience_years: 2, clutch_factor: 89, draftYear: 2024, draftTeam: 'NE', draftRound: 1, draftPick: 3, spd: 84, acc: 86, agi: 78, str: 88, awr: 85, sta: 88, inj: 88, thp: 94, tha: 92, throwOnRun: 88, throwUnderPressure: 84, breakSack: 85, playAction: 86, juke: 72, breakTackle: 70, stiffArm: 60, elusiveness: 75, changeOfDirection: 80, ballCarrying: 82, playRecognition: 15, bsv: 78, skinTone: 0, faceIdx: 3, hairIdx: 1, hairColor: 'brown', tend: ['aggressive_deep', 'escape_pressure', 'scramble_often', 'play_action'], potential: 95, contract: { totalValue: 36.63, incentiveCap: 36.63, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 36.63, annualBreakdown: [ { year: 2026, cash: 8.35 }, { year: 2027, cash: 10.03 } ] }, awards: []
      },
      { num: 15, name:'Tommy Vance',    pos:'QB',  ovr:72, age: 25, experience_years: 3, arch:'Field General',  spd:68, awr:84, thp:82, tha:82, tend:['safe_decisions'] },
      { num:32, name:'Trevon Henderson',   pos:'RB',  ovr:87, age: 24, experience_years: 2, arch:'Receiving',      spd:88, cat:84, agi:84, tend:['pass_catcher'] },
      { num:38, name:'Rhamondre Carter',   pos:'RB',  ovr:80, age: 23, experience_years: 1, arch:'Power',          spd:84, acc:84, str:88, cat:80, awr:82, sta:86, inj:80, tend:['break_tackles','patient_runner'] },

      { num: 11, name: 'Ashton Blackwell', pos: 'WR', ovr: 93, arch: 'Physical Threat', role: 'Franchise Primary Weapon', age: 29, birthday: '1997-06-30', college: 'Ole Miss', height: 73, weight: 226, experience_years: 7, clutch_factor: 95, draftYear: 2019, draftTeam: 'TEN', draftRound: 2, draftPick: 51, spd: 91, acc: 92, agi: 89, str: 84, awr: 94, sta: 94, inj: 90, cat: 92, rte: 91, catchingTraffic: 94, spectacularCatch: 93, release: 94, jump: 92, juke: 85, breakTackle: 92, stiffArm: 88, elusiveness: 80, changeOfDirection: 88, ballCarrying: 88, bsv: 84, skinTone: 2, faceIdx: 1, hairIdx: 4, hairColor: 'black', tend: ['yac_threat', 'deep_threat', 'contested_catch'], potential: 93, contract: { totalValue: 96.0, incentiveCap: 100.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 60.0, annualBreakdown: [ { year: 2026, cash: 32.0 }, { year: 2027, cash: 32.0 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Dominator", year: 2024 } ] },
      { num: 16, name: 'Malik Hawthorne', pos: 'WR', ovr: 76, arch: 'Possession Block', role: 'Rotational Boundary Depth', age: 32, birthday: '1993-09-16', college: 'North Carolina', height: 76, weight: 221, experience_years: 9, clutch_factor: 78, draftYear: 2017, draftTeam: 'PHI', draftRound: 4, draftPick: 118, spd: 87, acc: 88, agi: 83, str: 75, awr: 81, sta: 86, inj: 88, cat: 77, rte: 74, catchingTraffic: 79, spectacularCatch: 78, release: 74, jump: 85, skinTone: 2, faceIdx: 8, hairIdx: 1, hairColor: 'black', tend: ['contested_catch', 'red_zone_target'], potential: 76, contract: { totalValue: 3.0, incentiveCap: 3.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [ { year: 2026, cash: 3.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION x1", desc: "Championship Ring Holder", year: 2023 } ] },
      { num: 87, name: 'Roderick Sterling', pos: 'WR', ovr: 83, arch: 'Route Technician', role: 'Starting Boundary Target', age: 26, birthday: '2000-04-13', college: 'Nevada', height: 74, weight: 204, experience_years: 4, clutch_factor: 86, draftYear: 2022, draftTeam: 'GB', draftRound: 4, draftPick: 132, spd: 89, acc: 91, agi: 91, str: 68, awr: 85, sta: 90, inj: 89, cat: 85, rte: 86, catchingTraffic: 84, spectacularCatch: 86, release: 82, jump: 88, juke: 80, elusiveness: 82, changeOfDirection: 90, ballCarrying: 80, bsv: 78, skinTone: 2, faceIdx: 3, hairIdx: 3, hairColor: 'black', tend: ['crisp_routes', 'loves_medium_shots'], potential: 87, contract: { totalValue: 4.3, incentiveCap: 4.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },
      { num: 22, name: 'Kaelen Wylder', pos: 'WR', ovr: 73, arch: 'Slot Utility', role: 'Reserve Receiver Depth', age: 25, birthday: '2001-03-24', college: 'Washington State', height: 70, weight: 186, experience_years: 2, clutch_factor: 70, draftYear: 2024, draftTeam: 'TB', draftRound: 7, draftPick: 241, spd: 88, acc: 90, agi: 87, str: 54, awr: 74, sta: 84, inj: 86, cat: 76, rte: 75, release: 70, jump: 80, skinTone: 2, faceIdx: 12, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots'], potential: 76, contract: { totalValue: 1.8, incentiveCap: 2.1, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.85 } ] }, awards: [] },
      { num: 3, name: 'Darian Drake', pos: 'WR', ovr: 81, arch: 'Slot Specialist', role: 'Starting Inside Target', age: 25, birthday: '2000-11-30', college: 'Liberty', height: 68, weight: 192, experience_years: 3, clutch_factor: 82, draftYear: 2023, draftTeam: 'NE', draftRound: 6, draftPick: 210, spd: 91, acc: 93, agi: 94, str: 52, awr: 83, sta: 89, inj: 85, cat: 84, rte: 86, catchingTraffic: 76, spectacularCatch: 72, release: 78, jump: 83, juke: 89, elusiveness: 91, changeOfDirection: 94, ballCarrying: 76, bsv: 74, skinTone: 2, faceIdx: 5, hairIdx: 5, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat', 'crisp_routes'], potential: 85, contract: { totalValue: 3.6, incentiveCap: 4.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },
      { num: 81, name: 'Evander Cross', pos: 'WR', ovr: 71, arch: 'Slot', role: 'Rookie Receiver Prospect', age: 22, birthday: '2004-05-18', college: 'Eastern Washington', height: 71, weight: 195, experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'CHI', draftRound: 5, draftPick: 151, spd: 87, acc: 89, agi: 86, str: 58, awr: 68, sta: 84, inj: 91, cat: 77, rte: 74, catchingTraffic: 75, release: 68, jump: 82, skinTone: 0, faceIdx: 15, hairIdx: 1, hairColor: 'brown', tend: ['loves_short_shots', 'check_down'], potential: 83, contract: { totalValue: 4.15, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.0 } ] }, awards: [] },
      { num:85, name:'Hunter Harrison',       pos:'TE',  ovr:80, age: 27, experience_years: 5, arch:'Receiving',      spd:80, str:80, cat:86, rte:80, awr:84 },
      { num:74, name:'William Cross',         pos:'LT',  ovr:74, age: 26, experience_years: 1, arch:'Pass Protector', str:90, awr:84 },
      { num:67, name:'M. Onwenu',      pos:'LG',  ovr:84, age: 26, experience_years: 4, arch:'Run Blocker',    str:90, awr:82, tend:['pull_blocker'] },
      { num:60, name:'Jared Wilson',     pos:'C',   ovr:80, age: 25, experience_years: 3, arch:'Pass Protector', str:82, awr:88, tend:['anchor'] },
      { num:71, name:'M. Strange',     pos:'RG',  ovr:72, age: 28, experience_years: 6, arch:'Run Blocker',    str:80, awr:72 },
      { num:78, name:'Morgan Moses',     pos:'RT',  ovr:74, age: 26, experience_years: 4, arch:'Pass Protector', str:80, awr:74 },
      { num:99, name:'C. Barmore',     pos:'DT',  ovr:84, age: 27, experience_years: 5, arch:'Pass Rusher',    spd:80, str:88, psr:88, awr:80, tend:['gap_shoot','bull_rush'] },
      { num:5, name:'D. Jones',        pos:'DT',  ovr:74, age: 26, experience_years: 4, arch:'Run Stopper',    str:84, tak:80, tend:['two_gap'] },
      { num:2, name:'H. Landry III',        pos:'LE',  ovr:82, age: 29, experience_years: 7, arch:'Pass Rusher',    spd:88, psr:86, tend:['edge_speed'] },
      { num:30, name:'G. Jacas',       pos:'RE',  ovr:84, age: 26, experience_years: 4, arch:'Pass Rusher',    spd:84, str:88, psr:90, awr:84, tend:['edge_speed','bull_rush'] },
      { num:14, name:'R. Spillane',     pos:'MLB', ovr:82, age: 29, experience_years: 7, arch:'Run Stopper',    spd:78, str:84, tak:88, awr:84, tend:['big_hitter'] },
      { num:53, name:'C. Elliss',       pos:'OLB', ovr:78, age: 25, experience_years: 3, arch:'Hybrid',         spd:80, tak:80, cov:74 },
      { num:0, name:'C. Gonzalez',    pos:'CB',  ovr:95, age: 29, experience_years: 7, arch:'Hybrid',         spd:92, agi:90, cov:93, tak:79, awr:91, tend:['press_man','jump_routes'] },
      { num:7, name:'C. Davis III',       pos:'CB',  ovr:82, age: 27, experience_years: 5, arch:'Hybrid',         spd:88, cov:85, awr:85 },
      { num:31, name:'K. Byard III',     pos:'FS',  ovr:80, age: 27, experience_years: 5, arch:'Run Stopper',    spd:84, tak:84, cov:78, awr:86, tend:['big_hitter'] },
      { num: 4, name:'C. Woodson',      pos:'SS',  ovr:74, age: 24, experience_years: 2, arch:'Hybrid',         spd:86, tak:88, cov:80, awr:84, tend:['big_hitter','zone_drop'] },
      { num: 36, name:'A. Borregales',      pos:'K',   ovr:78, age: 29, experience_years: 7, arch:'Accuracy',       str:78, awr:80 },
      { num: 17, name:'B. Baumann',     pos:'P',   ovr:74, age: 25, experience_years: 3, arch:'Directional',    str:78, awr:74 },
    ],
  },
  NYA: {
    abbr: 'NYA', team: 'New York Aviators',
    coaching: { hc: 'Aaron Glenn', off: 'Balanced', def: 'Man Coverage', fourthDownAggression: 68, tempo: 'Average', notes: 'Press-man secondary, blitz on obvious passing downs' },
    players: [
            // ==================== QUARTERBACKS ====================
      // Real Player: Geno Smith (Efficient Veteran Pocket Distributor - High Comp%, Low INTs, High Sack Rate)
      { num: 7, name: 'Gavin Sterling', pos: 'QB', ovr: 81, arch: 'Field General', role: 'Starting Quarterback', age: 36, birthday: '1990-10-10', college: 'West Virginia', height: 75, weight: 221, experience_years: 14, clutch_factor: 82, draftYear: 2013, draftTeam: 'NYJ', draftRound: 2, draftPick: 39, spd: 76, acc: 80, agi: 76, str: 74, awr: 83, sta: 88, inj: 86, thp: 88, tha: 86, throwOnRun: 83, throwUnderPressure: 74, breakSack: 68, playAction: 85, juke: 62, breakTackle: 58, elusiveness: 64, changeOfDirection: 74, ballCarrying: 75, bsv: 75, skinTone: 2, faceIdx: 3, hairIdx: 1, hairColor: 'black', tendencies: { QB: { pocketPresence: 68, pocketPatience: 84, pocketMovement: 72, pressureEscape: 64, scrambleFrequency: 28, throwOnRun: 82, aggression: 76, riskTaking: 52, conservativePlay: 68, checkdownFrequency: 78, throwawayFrequency: 46, adaptiveDecisionMaking: 84, deepPassFrequency: 76, mediumPassFrequency: 86, shortPassFrequency: 88, contestedThrowFrequency: 74, redZoneAggression: 80, playActionFrequency: 85, rpoKeepFrequency: 18, quickReleasePreference: 78, offPlatformPreference: 80, designedRunFrequency: 15, clutchAggression: 82, turnoverAvoidance: 88, pressureDecisionMaking: 72, highVariancePreference: 44 } }, potential: 81, contract: { totalValue: 75.0, incentiveCap: 85.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 40.0, annualBreakdown: [ { year: 2026, cash: 25.0 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×2", desc: "Two-Time Pro Bowl & Comeback Player of the Year", year: 2023 } ]
      },
      // Real Player: Cade Klubnik (2026 Rookie Dual-Threat Improviser & Mobile Field General out of Clemson)
      { num: 2, name: 'Caleb Kensington', pos: 'QB', ovr: 76, arch: 'Dual Threat', role: 'Rookie Developmental QB', age: 23, birthday: '2003-10-10', college: 'Clemson', height: 74, weight: 210, experience_years: 0, clutch_factor: 79, draftYear: 2026, draftTeam: 'NYJ', draftRound: 2, draftPick: 48, spd: 84, acc: 87, agi: 85, str: 70, awr: 75, sta: 90, inj: 91, thp: 86, tha: 79, throwOnRun: 84, throwUnderPressure: 75, breakSack: 78, playAction: 83, juke: 74, breakTackle: 62, elusiveness: 76, changeOfDirection: 82, ballCarrying: 77, bsv: 76, skinTone: 0, faceIdx: 2, hairIdx: 2, hairColor: 'brown', tendencies: { QB: { pocketPresence: 74, pocketPatience: 72, pocketMovement: 81, pressureEscape: 83, scrambleFrequency: 68, throwOnRun: 85, aggression: 78, riskTaking: 66, conservativePlay: 55, checkdownFrequency: 70, throwawayFrequency: 56, adaptiveDecisionMaking: 76, deepPassFrequency: 76, mediumPassFrequency: 82, shortPassFrequency: 84, contestedThrowFrequency: 72, redZoneAggression: 81, playActionFrequency: 84, rpoKeepFrequency: 74, quickReleasePreference: 80, offPlatformPreference: 82, designedRunFrequency: 65, clutchAggression: 79, turnoverAvoidance: 72, pressureDecisionMaking: 74, highVariancePreference: 58 } }, potential: 87, contract: { totalValue: 7.45, incentiveCap: 7.85, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 4.1, annualBreakdown: [ { year: 2026, cash: 1.55 }, { year: 2027, cash: 1.8 }, { year: 2028, cash: 2.0 }, { year: 2029, cash: 2.1 } ] }, awards: []
      },

      // ==================== RUNNING BACKS ====================
      // Real Player: Breece Hall (Explosive All-Purpose Franchise Back - Injury-Affected 2026 Campaign)
      { num: 20, name: 'Bryce Holloway', pos: 'RB', ovr: 86, arch: 'All-Purpose Back', role: 'Franchise Starting RB', age: 25, birthday: '2001-05-31', college: 'Iowa State', height: 73, weight: 220, experience_years: 5, clutch_factor: 86, draftYear: 2022, draftTeam: 'NYJ', draftRound: 2, draftPick: 36, spd: 92, acc: 93, agi: 91, str: 81, awr: 86, sta: 88, inj: 77, cat: 85, rte: 80, catchingTraffic: 78, release: 74, jump: 88, juke: 89, breakTackle: 85, stiffArm: 84, elusiveness: 88, changeOfDirection: 91, ballCarrying: 86, bsv: 85, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { RB: { patience: 86, downhillRunning: 84, cutbackFrequency: 90, outsideRunPreference: 88, insideRunPreference: 78, bounceOutsideFrequency: 84, tackleBreaking: 84, fallForwardPreference: 83, contactAvoidance: 76, spinMoveFrequency: 74, jukeFrequency: 89, stiffArmFrequency: 82, homeRunSeeking: 92, conservativeBallSecurity: 85, openFieldAggression: 90, routeRunningFrequency: 89, checkdownTargetPreference: 91, passProtectionPreference: 76, blitzPickupAggression: 74, shortYardagePreference: 75, goalLineAggression: 80, thirdDownUsagePreference: 88 } }, potential: 90, contract: { totalValue: 36.0, incentiveCap: 40.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 20.0, annualBreakdown: [ { year: 2026, cash: 12.0 }, { year: 2027, cash: 12.0 } ] }, awards: []
      },
      // Real Player: Braelon Allen (Breakout Heavy Power Bruiser & Co-Starter Workhorse)
      { num: 0, name: 'Barrett Aldridge', pos: 'RB', ovr: 80, arch: 'Workhorse Power', role: 'Co-Starter / Power Feature Back', age: 22, birthday: '2004-01-20', college: 'Wisconsin', height: 73, weight: 235, experience_years: 3, clutch_factor: 82, draftYear: 2024, draftTeam: 'NYJ', draftRound: 4, draftPick: 134, spd: 87, acc: 89, agi: 82, str: 90, awr: 80, sta: 90, inj: 91, cat: 75, rte: 68, catchingTraffic: 73, release: 64, jump: 84, juke: 76, breakTackle: 89, stiffArm: 88, elusiveness: 70, changeOfDirection: 80, ballCarrying: 84, bsv: 82, skinTone: 2, faceIdx: 4, hairIdx: 2, hairColor: 'black', tendencies: { RB: { patience: 82, downhillRunning: 93, cutbackFrequency: 78, outsideRunPreference: 62, insideRunPreference: 92, bounceOutsideFrequency: 46, tackleBreaking: 91, fallForwardPreference: 93, contactAvoidance: 32, spinMoveFrequency: 48, jukeFrequency: 68, stiffArmFrequency: 89, homeRunSeeking: 72, conservativeBallSecurity: 87, openFieldAggression: 88, routeRunningFrequency: 72, checkdownTargetPreference: 76, passProtectionPreference: 86, blitzPickupAggression: 85, shortYardagePreference: 93, goalLineAggression: 94, thirdDownUsagePreference: 76 } }, potential: 87, contract: { totalValue: 4.38, incentiveCap: 4.65, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.38, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.15 } ] }, awards: []
      },
      // Real Player: Isaiah Davis (Physical One-Cut Rotational & Third-Down Utility Back)
      { num: 32, name: 'Isaac Donovan', pos: 'RB', ovr: 75, arch: 'Power', role: 'Rotational & Third-Down Back', age: 24, birthday: '2002-02-21', college: 'South Dakota State', height: 72, weight: 218, experience_years: 3, clutch_factor: 76, draftYear: 2024, draftTeam: 'NYJ', draftRound: 5, draftPick: 173, spd: 87, acc: 89, agi: 84, str: 82, awr: 76, sta: 88, inj: 89, cat: 76, rte: 71, catchingTraffic: 71, release: 65, jump: 83, juke: 78, breakTackle: 81, stiffArm: 79, elusiveness: 75, changeOfDirection: 82, ballCarrying: 79, bsv: 78, skinTone: 2, faceIdx: 6, hairIdx: 4, hairColor: 'black', tendencies: { RB: { patience: 79, downhillRunning: 85, cutbackFrequency: 80, outsideRunPreference: 72, insideRunPreference: 83, bounceOutsideFrequency: 62, tackleBreaking: 82, fallForwardPreference: 84, contactAvoidance: 52, spinMoveFrequency: 56, jukeFrequency: 75, stiffArmFrequency: 78, homeRunSeeking: 70, conservativeBallSecurity: 84, openFieldAggression: 80, routeRunningFrequency: 78, checkdownTargetPreference: 81, passProtectionPreference: 81, blitzPickupAggression: 80, shortYardagePreference: 80, goalLineAggression: 82, thirdDownUsagePreference: 81 } }, potential: 80, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.19, annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.08 } ] }, awards: []
      },
      // Real Player: Kene Nwangwu (All-Pro Kick Return Specialist & Track-Speed Depth Back)
      { num: 26, name: 'Kameron Norris', pos: 'RB', ovr: 74, arch: 'Elusive', role: 'Kick Returner & Speed Depth RB', age: 28, birthday: '1998-02-09', college: 'Iowa State', height: 73, weight: 210, experience_years: 6, clutch_factor: 78, draftYear: 2021, draftTeam: 'MIN', draftRound: 4, draftPick: 119, spd: 96, acc: 96, agi: 90, str: 74, awr: 75, sta: 88, inj: 86, cat: 71, rte: 64, catchingTraffic: 65, release: 60, jump: 89, juke: 83, breakTackle: 71, stiffArm: 68, elusiveness: 84, changeOfDirection: 88, ballCarrying: 77, bsv: 81, skinTone: 2, faceIdx: 8, hairIdx: 1, hairColor: 'black', tendencies: { RB: { patience: 70, downhillRunning: 80, cutbackFrequency: 82, outsideRunPreference: 92, insideRunPreference: 60, bounceOutsideFrequency: 90, tackleBreaking: 68, fallForwardPreference: 70, contactAvoidance: 82, spinMoveFrequency: 62, jukeFrequency: 82, stiffArmFrequency: 64, homeRunSeeking: 95, conservativeBallSecurity: 80, openFieldAggression: 88, routeRunningFrequency: 65, checkdownTargetPreference: 70, passProtectionPreference: 66, blitzPickupAggression: 64, shortYardagePreference: 56, goalLineAggression: 60, thirdDownUsagePreference: 68 } }, potential: 75, contract: { totalValue: 2.5, incentiveCap: 3.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: [ { icon: "🏆", label: "ALL-PRO RETURNER", desc: "Second-Team All-Pro Kick Return Specialist", year: 2022 } ]
      },

      { num:5, name:'G. Wilson',      pos:'WR',  ovr:90, age: 26, experience_years: 4, arch:'Route Technician', spd:90, agi:92, cat:88, rte:92, awr:88, tend:['crisp_routes','yac_threat'] },
      { num:11, name:'A. Mitchell',      pos:'WR',  ovr:76, age: 24, experience_years: 2, arch:'Possession',     spd:80, str:82, cat:82, rte:78, tend:['contested_catch','red_zone_target'] },
      { num:83, name:'O. Cooper.jr',      pos:'WR',  ovr:77, age: 27, experience_years: 5, arch:'Route Technician', spd:84, cat:84, rte:82, awr:86, tend:['crisp_routes'] },
      { num:81, name:'M. Taylor',     pos:'TE',  ovr:76, age: 23, experience_years: 1, arch:'Receiving',      spd:78, cat:82, rte:78, awr:80 },
      { num:77, name:'O. Fashanu',     pos:'LT',  ovr:80, age: 27, experience_years: 5, arch:'Pass Protector', str:84, agi:80, awr:78 },
      { num:71, name:'A. Tomlinson',   pos:'LG',  ovr:84, age: 26, experience_years: 4, arch:'Pass Protector', str:88, awr:84 },
      { num:55, name:'J. Tippmann',    pos:'C',   ovr:80, age: 26, experience_years: 4, arch:'Run Blocker',    str:84, awr:82, tend:['pull_blocker'] },
      { num:67, name:'J. Simpson',     pos:'RG',  ovr:74, age: 26, experience_years: 4, arch:'Run Blocker',    str:84, awr:74 },
      { num:75, name:'M. Becton',      pos:'RT',  ovr:78, age: 28, experience_years: 6, arch:'Pass Protector', str:92, awr:74, tend:['anchor'] },
      { num:99, name:'D. Onyemata',    pos:'DT',  ovr:78, age: 26, experience_years: 4, arch:'Pass Rusher',    spd:84, str:82, psr:76, tak:82, awr:80, tend:['gap_shoot','bull_rush'] },
      { num:91, name:'J. Franklin-Myers',pos:'DT',ovr:80, age: 26, experience_years: 4, arch:'Pass Rusher',    spd:80, str:84, psr:84, tend:['gap_shoot'] },
      { num:97, name:'W. McDonald',    pos:'LE',  ovr:82, age: 25, experience_years: 3, arch:'Pass Rusher',    spd:88, str:82, psr:86, tend:['edge_speed'] },
      { num:49, name:'D. Bailey',      pos:'RE',  ovr:80, age: 29, experience_years: 0, arch:'Pass Rusher',    spd:86, psr:82, tend:['edge_speed'] },
      { num:56, name:'Q. Williamson',  pos:'MLB', ovr:78, age: 29, experience_years: 7, arch:'Run Stopper',    spd:80, tak:86, awr:80, tend:['big_hitter'] },
      { num:44, name:'J. Sherwood',    pos:'OLB', ovr:74, age: 24, experience_years: 2, arch:'Hybrid',         spd:84, tak:80, cov:78 },
      { num: 23, name:'D. Ponds',     pos:'CB',  ovr:76, age: 24, experience_years: 2, arch:'Hybrid',         spd:90, agi:82, cov:82, tak:78, awr:82, tend:['press_man','jump_routes'] },
      { num:30, name:'T. Brown',      pos:'CB',  ovr:75, age: 24, experience_years: 2, arch:'Hybrid',         spd:84, cov:82, awr:82, tend:['press_man'] },
      { num:20, name:'M. Adams',       pos:'FS',  ovr:84, age: 26, experience_years: 4, arch:'Hybrid',         spd:84, tak:88, cov:84, awr:88, tend:['big_hitter','blitz_threat'] },
      { num: 8, name:'J. Whitehead',   pos:'SS',  ovr:78, age: 27, experience_years: 5, arch:'Run Stopper',    spd:82, tak:86, cov:78, tend:['big_hitter'] },
      { num: 9, name:'G. Zuerlein',    pos:'K',   ovr:80, age: 26, experience_years: 4, arch:'Power Leg',      str:90, awr:80 },
      { num: 6, name:'T. Mann',        pos:'P',   ovr:78, age: 27, experience_years: 5, arch:'Directional',    str:84, awr:80 },
    ],
  },

  // ════════════════════════ AFC NORTH ════════════════════════
  BAL: {
    abbr: 'BAL', team: 'Baltimore Razorwings',
    coaching: { hc: 'Jesse Minter', off: 'Run Heavy', def: 'Blitz Heavy', fourthDownAggression: 80, tempo: 'Average', notes: 'Aggressive blitzing + Logan-led RPO/zone read offense' },
    players: [
      { num: 8, name: 'Logan Jones', pos: 'QB', ovr: 97, arch: 'Dual Threat', role: 'Franchise QB', age: 31, experience_years: 9, college: 'Louisville', height: 74, weight: 212, draftPick: 32, draftRound: 1, draftYear: 2018, draftTeam: 'BAL', spd: 97, acc: 97, agi: 97, str: 86, awr: 92, thp: 94, tha: 90, sta: 95, inj: 86, tend: ['scramble_often','escape_pressure','off_platform'], tendencies: { QB: { pocketPresence: 70, pocketPatience: 55, pocketMovement: 88, pressureEscape: 92, scrambleFrequency: 90, throwOnRun: 88, aggression: 78, riskTaking: 70, conservativePlay: 40, checkdownFrequency: 45, throwawayFrequency: 40, adaptiveDecisionMaking: 80, deepPassFrequency: 70, mediumPassFrequency: 60, shortPassFrequency: 55, contestedThrowFrequency: 65, redZoneAggression: 80, playActionFrequency: 75, rpoKeepFrequency: 82, quickReleasePreference: 60, offPlatformPreference: 90, designedRunFrequency: 70, clutchAggression: 85, turnoverAvoidance: 55, pressureDecisionMaking: 80, highVariancePreference: 65 } }, contract: { totalValue: 260, incentiveCap: 275, yearsRemaining: 4, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 140, annualBreakdown: [{ year: 2026, cash: 52 }, { year: 2027, cash: 55 }, { year: 2028, cash: 58 }, { year: 2029, cash: 60 }] } },
      { num: 7, name: 'Jacob Brennan', pos: 'QB', ovr: 76, arch: 'Pocket Passer', role: 'Veteran Backup', age: 33, experience_years: 10, college: 'NC State', height: 76, weight: 235, spd: 72, awr: 80, thp: 84, tha: 78, sta: 82, inj: 80, tend: ['check_down','safe_decisions'], contract: { totalValue: 8, incentiveCap: 9, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4, annualBreakdown: [{ year: 2026, cash: 4 }, { year: 2027, cash: 4 }] } },
      { num: 6, name: 'Joey Fagan', pos: 'QB', ovr: 68, arch: 'Mobile Passer', role: 'Practice Squad Callup', age: 24, experience_years: 1, college: 'UConn', height: 74, weight: 215, spd: 78, awr: 68, thp: 80, tha: 72, contract: { totalValue: 1.2, incentiveCap: 1.3, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [{ year: 2026, cash: 1.0 }] } },
      { num: 14, name: 'Kellen Slade', pos: 'QB', ovr: 70, arch: 'Pocket Passer', role: 'Third String', age: 26, experience_years: 3, college: 'USC', height: 75, weight: 215, spd: 70, awr: 74, thp: 82, tha: 76, contract: { totalValue: 2.5, incentiveCap: 2.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [{ year: 2026, cash: 1.5 }] } },
      { num: 22, name: 'Derek Harper', pos: 'RB', ovr: 90, arch: 'Power', role: 'Feature Back', age: 32, experience_years: 10, college: 'Alabama', height: 75, weight: 247, draftRound: 2, draftYear: 2016, draftTeam: 'TEN', spd: 86, acc: 82, str: 96, cat: 68, awr: 86, sta: 88, inj: 86, tend: ['break_tackles','home_run_hitter'], contract: { totalValue: 16, incentiveCap: 18, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 8, annualBreakdown: [{ year: 2026, cash: 8 }, { year: 2027, cash: 8 }] } },
      { num: 33, name: 'Justin Hale', pos: 'RB', ovr: 78, arch: 'Receiving', role: 'Change of Pace', age: 28, experience_years: 6, college: 'Oklahoma State', height: 70, weight: 200, spd: 90, agi: 90, cat: 80, awr: 80, tend: ['pass_catcher','cutback'], contract: { totalValue: 6, incentiveCap: 6.5, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2, annualBreakdown: [{ year: 2026, cash: 3 }, { year: 2027, cash: 3 }] } },
      { num: 35, name: 'Adam Rand', pos: 'RB', ovr: 72, arch: 'Power', role: 'Depth Back', age: 23, experience_years: 1, college: 'Auburn', height: 73, weight: 220, spd: 86, str: 82, awr: 72, tend: ['break_tackles'], contract: { totalValue: 2.8, incentiveCap: 3.0, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [{ year: 2026, cash: 0.9 }, { year: 2027, cash: 1.0 }] } },
      { num: 4, name: 'Zane Foster', pos: 'WR', ovr: 87, arch: 'Route Technician', role: 'WR1', age: 25, experience_years: 3, college: 'Boston College', height: 69, weight: 182, spd: 92, agi: 94, cat: 86, rte: 88, awr: 84, tend: ['yac_threat','crisp_routes'], contract: { totalValue: 72, incentiveCap: 78, yearsRemaining: 4, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 36, annualBreakdown: [{ year: 2026, cash: 16 }, { year: 2027, cash: 18 }, { year: 2028, cash: 19 }] } },
      { num: 81, name: 'Devon Walker', pos: 'WR', ovr: 74, arch: 'Deep Threat', role: 'Outside Depth', age: 24, experience_years: 2, college: 'North Carolina', height: 74, weight: 195, spd: 90, cat: 78, rte: 76, awr: 74, tend: ['deep_threat'], contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [{ year: 2026, cash: 1.4 }, { year: 2027, cash: 1.5 }] } },
      { num: 12, name: 'Rashad Bates', pos: 'WR', ovr: 80, arch: 'Route Technician', role: 'WR2', age: 26, experience_years: 5, college: 'Minnesota', height: 72, weight: 210, spd: 86, cat: 86, rte: 86, awr: 82, tend: ['crisp_routes','contested_catch'], contract: { totalValue: 32, incentiveCap: 34, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 16, annualBreakdown: [{ year: 2026, cash: 10 }, { year: 2027, cash: 11 }, { year: 2028, cash: 11 }] } },
      { num: 83, name: 'LaJuan West', pos: 'WR', ovr: 72, arch: 'Slot', role: 'Slot Depth', age: 23, experience_years: 1, college: 'Florida Atlantic', height: 70, weight: 185, spd: 90, agi: 92, cat: 78, rte: 76, awr: 72, tend: ['yac_threat','loves_short_shots'], contract: { totalValue: 2.6, incentiveCap: 2.8, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [{ year: 2026, cash: 0.85 }] } },
      { num: 18, name: 'Jacob Lane', pos: 'WR', ovr: 73, arch: 'Deep Threat', role: 'Rookie Outside', age: 22, experience_years: 0, college: 'USC', height: 76, weight: 205, spd: 90, cat: 78, rte: 74, awr: 70, tend: ['deep_threat'], contract: { totalValue: 5.1, incentiveCap: 5.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [{ year: 2026, cash: 1.1 }] } },
      { num: 15, name: 'Eli Sargent', pos: 'WR', ovr: 71, arch: 'Possession', role: 'Depth Receiver', age: 22, experience_years: 0, college: 'Indiana', height: 74, weight: 200, spd: 86, cat: 78, rte: 74, awr: 70, tend: ['crisp_routes'], contract: { totalValue: 4.4, incentiveCap: 4.6, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [{ year: 2026, cash: 0.95 }] } },
      { num: 89, name: 'Marcus Andrews', pos: 'TE', ovr: 90, arch: 'Receiving', role: 'Starting TE', age: 30, experience_years: 8, college: 'Oklahoma', height: 77, weight: 247, spd: 80, str: 78, cat: 92, rte: 90, awr: 90, tend: ['red_zone_target','crisp_routes'], contract: { totalValue: 42, incentiveCap: 45, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 20, annualBreakdown: [{ year: 2026, cash: 14 }, { year: 2027, cash: 14 }, { year: 2028, cash: 14 }] } },
      { num: 86, name: 'Josh Cuesta', pos: 'TE', ovr: 74, arch: 'Blocking', role: 'Inline TE', age: 25, experience_years: 2, college: 'Florida', height: 76, weight: 255, spd: 76, str: 84, blk: 78, awr: 74, contract: { totalValue: 3.2, incentiveCap: 3.4, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [{ year: 2026, cash: 1.2 }] } },
      { num: 87, name: 'Matt Hibbs', pos: 'TE', ovr: 70, arch: 'Blocking', role: 'Depth TE', age: 24, experience_years: 1, college: 'Penn State', height: 76, weight: 250, spd: 74, str: 82, blk: 74, awr: 70, contract: { totalValue: 1.8, incentiveCap: 1.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [{ year: 2026, cash: 0.9 }] } },
      { num: 79, name: 'Ron Stanton', pos: 'LT', ovr: 84, arch: 'Pass Protector', role: 'Starting LT', age: 32, experience_years: 10, college: 'Notre Dame', height: 78, weight: 315, str: 88, awr: 86, blk: 86, pbp: 87, tend: ['anchor'], contract: { totalValue: 60, incentiveCap: 64, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 28, annualBreakdown: [{ year: 2026, cash: 18 }, { year: 2027, cash: 19 }, { year: 2028, cash: 20 }] } },
      { num: 72, name: 'Carson Vince', pos: 'LT', ovr: 72, arch: 'Pass Protector', role: 'Swing Tackle', age: 23, experience_years: 1, college: 'Alabama', height: 77, weight: 310, str: 84, awr: 70, blk: 72, contract: { totalValue: 3.6, incentiveCap: 3.8, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [{ year: 2026, cash: 1.0 }] } },
      { num: 70, name: 'John Simmons', pos: 'LG', ovr: 78, arch: 'Run Blocker', role: 'Starting LG', age: 28, experience_years: 6, college: 'Clemson', height: 76, weight: 330, str: 90, awr: 78, blk: 80, rbp: 82, contract: { totalValue: 18, incentiveCap: 19, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 8, annualBreakdown: [{ year: 2026, cash: 6 }, { year: 2027, cash: 6 }] } },
      { num: 62, name: 'Ryan Neuman', pos: 'LG', ovr: 72, arch: 'Athletic', role: 'Interior Flex', age: 25, experience_years: 2, college: 'Appalachian State', height: 75, weight: 305, str: 84, awr: 74, blk: 74, contract: { totalValue: 4.5, incentiveCap: 4.8, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [{ year: 2026, cash: 1.8 }] } },
      { num: 65, name: 'Cam Jurgen', pos: 'C', ovr: 86, arch: 'Athletic', role: 'Starting C', age: 27, experience_years: 5, college: 'Nebraska', height: 75, weight: 303, str: 86, agi: 84, awr: 88, blk: 86, tend: ['reach_block','pull'], contract: { totalValue: 36, incentiveCap: 38, yearsRemaining: 4, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 18, annualBreakdown: [{ year: 2026, cash: 8 }, { year: 2027, cash: 9 }, { year: 2028, cash: 9 }] } },
      { num: 63, name: 'Ola Ione', pos: 'C', ovr: 74, arch: 'Run Blocker', role: 'Interior Depth', age: 26, experience_years: 3, college: 'Idaho', height: 75, weight: 325, str: 88, awr: 74, blk: 76, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [{ year: 2026, cash: 2.0 }] } },
      { num: 67, name: 'Ola Ione', pos: 'RG', ovr: 74, arch: 'Run Blocker', role: 'Starting RG', age: 26, experience_years: 3, college: 'Idaho', height: 75, weight: 325, str: 88, awr: 74, blk: 76, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [{ year: 2026, cash: 2.0 }] } },
      { num: 64, name: 'Emery Jones', pos: 'RG', ovr: 71, arch: 'Run Blocker', role: 'Rookie Guard', age: 22, experience_years: 0, college: 'LSU', height: 77, weight: 320, str: 86, awr: 68, blk: 72, contract: { totalValue: 4.8, incentiveCap: 5.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [{ year: 2026, cash: 1.0 }] } },
      { num: 74, name: 'Roger Rosen', pos: 'RT', ovr: 78, arch: 'Pass Protector', role: 'Starting RT', age: 24, experience_years: 2, college: 'Washington', height: 77, weight: 310, str: 84, agi: 80, awr: 76, blk: 78, contract: { totalValue: 8.4, incentiveCap: 9.0, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 2.5, annualBreakdown: [{ year: 2026, cash: 2.2 }, { year: 2027, cash: 2.6 }] } },
      { num: 71, name: 'Chuma Edge', pos: 'RT', ovr: 72, arch: 'Pass Protector', role: 'Tackle Depth', age: 29, experience_years: 7, college: 'USC', height: 78, weight: 310, str: 84, awr: 74, blk: 74, contract: { totalValue: 3.0, incentiveCap: 3.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [{ year: 2026, cash: 1.5 }] } },
      { num: 92, name: 'Nnamdi Mason', pos: 'DE', ovr: 88, arch: 'Pass Rusher', role: 'LDE', age: 28, experience_years: 6, spd: 84, str: 88, psr: 90, awr: 84, tend: ['gap_shoot','bull_rush'], contract: { totalValue: 48, incentiveCap: 52, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 24, annualBreakdown: [{ year: 2026, cash: 16 }] } },
      { num: 95, name: 'Aeneas Peters', pos: 'DE', ovr: 72, arch: 'Pass Rusher', role: 'LDE Depth', age: 24, experience_years: 1, spd: 82, str: 78, psr: 74, awr: 70, contract: { totalValue: 2.4, incentiveCap: 2.6, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [{ year: 2026, cash: 1.0 }] } },
      { num: 98, name: 'Travis James', pos: 'DT', ovr: 82, arch: 'Run Stopper', role: 'NT', age: 26, experience_years: 4, str: 94, tak: 86, awr: 80, tend: ['two_gap','anchor'], contract: { totalValue: 20, incentiveCap: 22, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 8, annualBreakdown: [{ year: 2026, cash: 7 }] } },
      { num: 97, name: 'John Jennings', pos: 'DT', ovr: 74, arch: 'Run Stopper', role: 'NT Depth', age: 36, experience_years: 13, str: 90, tak: 80, awr: 78, contract: { totalValue: 3.5, incentiveCap: 3.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [{ year: 2026, cash: 2.0 }] } },
      { num: 93, name: 'Calais Carter', pos: 'DE', ovr: 80, arch: 'Run Stopper', role: 'RDE', age: 39, experience_years: 17, str: 90, tak: 84, psr: 78, awr: 88, tend: ['anchor','bull_rush'], contract: { totalValue: 6, incentiveCap: 7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2, annualBreakdown: [{ year: 2026, cash: 4 }] } },
      { num: 96, name: 'Brody Washington', pos: 'DE', ovr: 74, arch: 'Run Stopper', role: 'RDE Depth', age: 28, experience_years: 6, str: 86, tak: 80, awr: 76, contract: { totalValue: 4.5, incentiveCap: 4.8, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [{ year: 2026, cash: 2.0 }] } },
      { num: 91, name: 'David Olani', pos: 'DE', ovr: 68, arch: 'Pass Rusher', role: 'RDE Depth', age: 23, experience_years: 0, spd: 80, str: 74, psr: 70, awr: 66, contract: { totalValue: 1.5, incentiveCap: 1.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [{ year: 2026, cash: 0.85 }] } },
      { num: 45, name: 'Mike Greer', pos: 'OLB', ovr: 74, arch: 'Speed Rusher', role: 'WLB', age: 23, experience_years: 1, spd: 86, tak: 76, psr: 76, awr: 72, contract: { totalValue: 3.2, incentiveCap: 3.4, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [{ year: 2026, cash: 1.0 }] } },
      { num: 49, name: 'Zion York', pos: 'OLB', ovr: 70, arch: 'Speed Rusher', role: 'WLB Depth', age: 22, experience_years: 0, spd: 84, tak: 72, awr: 68, contract: { totalValue: 2.0, incentiveCap: 2.1, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [{ year: 2026, cash: 0.8 }] } },
      { num: 41, name: 'Tavius Robins', pos: 'OLB', ovr: 72, arch: 'Run Stopper', role: 'WLB Depth', age: 25, experience_years: 3, spd: 82, tak: 78, awr: 74, contract: { totalValue: 3.0, incentiveCap: 3.2, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [{ year: 2026, cash: 1.2 }] } },
      { num: 0, name: 'Roquan Steele', pos: 'MLB', ovr: 96, arch: 'Hybrid', role: 'LILB', age: 29, experience_years: 8, spd: 88, str: 84, tak: 96, cov: 88, awr: 96, tend: ['blitz_threat','zone_drop','big_hitter'], contract: { totalValue: 100, incentiveCap: 108, yearsRemaining: 4, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 50, annualBreakdown: [{ year: 2026, cash: 25 }] } },
      { num: 48, name: 'Jay Higgins', pos: 'MLB', ovr: 72, arch: 'Run Stopper', role: 'LILB Depth', age: 23, experience_years: 1, spd: 82, tak: 78, awr: 74, contract: { totalValue: 2.4, incentiveCap: 2.6, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [{ year: 2026, cash: 0.9 }] } },
      { num: 50, name: 'Trenton Simmons', pos: 'MLB', ovr: 78, arch: 'Hybrid', role: 'RILB', age: 25, experience_years: 3, spd: 86, tak: 82, cov: 78, awr: 78, contract: { totalValue: 8, incentiveCap: 9, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 3, annualBreakdown: [{ year: 2026, cash: 4 }] } },
      { num: 40, name: 'Teddy Buchanan', pos: 'MLB', ovr: 72, arch: 'Run Stopper', role: 'RILB Depth', age: 23, experience_years: 1, spd: 84, tak: 76, awr: 72, contract: { totalValue: 2.2, incentiveCap: 2.4, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [{ year: 2026, cash: 0.85 }] } },
      { num: 91, name: 'Trey Henderson', pos: 'OLB', ovr: 92, arch: 'Pass Rusher', role: 'SLB', age: 31, experience_years: 9, spd: 88, str: 84, psr: 96, awr: 88, tend: ['edge_speed','bull_rush'], contract: { totalValue: 60, incentiveCap: 64, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 30, annualBreakdown: [{ year: 2026, cash: 20 }] } },
      { num: 52, name: 'Ethan Burns', pos: 'OLB', ovr: 70, arch: 'Speed Rusher', role: 'SLB Depth', age: 22, experience_years: 0, spd: 84, psr: 72, awr: 68, contract: { totalValue: 1.8, incentiveCap: 1.9, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [{ year: 2026, cash: 0.75 }] } },
      { num: 2, name: 'Nate Wilkins', pos: 'CB', ovr: 82, arch: 'Man Coverage', role: 'LCB', age: 24, experience_years: 2, spd: 92, cov: 84, awr: 78, tend: ['press_man'], contract: { totalValue: 12, incentiveCap: 13, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 4, annualBreakdown: [{ year: 2026, cash: 4 }] } },
      { num: 23, name: 'Chido Awu', pos: 'CB', ovr: 78, arch: 'Hybrid', role: 'LCB Depth', age: 30, experience_years: 8, spd: 86, cov: 82, awr: 80, contract: { totalValue: 8, incentiveCap: 9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2, annualBreakdown: [{ year: 2026, cash: 4 }] } },
      { num: 27, name: 'Bilal Kone', pos: 'CB', ovr: 70, arch: 'Hybrid', role: 'LCB Depth', age: 23, experience_years: 1, spd: 88, cov: 72, awr: 68, contract: { totalValue: 2.0, incentiveCap: 2.1, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [{ year: 2026, cash: 0.9 }] } },
      { num: 21, name: 'Jaylin Hawkins', pos: 'SS', ovr: 78, arch: 'Run Stopper', role: 'SS', age: 28, experience_years: 6, spd: 86, tak: 82, cov: 78, awr: 80, contract: { totalValue: 6, incentiveCap: 6.5, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2, annualBreakdown: [{ year: 2026, cash: 3 }] } },
      { num: 36, name: 'Keondre James', pos: 'SS', ovr: 72, arch: 'Ball Hawk', role: 'SS Depth', age: 24, experience_years: 2, spd: 86, tak: 74, cov: 74, awr: 70, contract: { totalValue: 2.2, incentiveCap: 2.4, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [{ year: 2026, cash: 1.0 }] } },
      { num: 38, name: 'Jahquez Robins', pos: 'SS', ovr: 68, arch: 'Run Stopper', role: 'SS Depth', age: 23, experience_years: 1, spd: 84, tak: 72, awr: 66, contract: { totalValue: 1.4, incentiveCap: 1.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [{ year: 2026, cash: 0.8 }] } },
      { num: 24, name: 'Malaki Stark', pos: 'FS', ovr: 84, arch: 'Ball Hawk', role: 'FS', age: 24, experience_years: 2, spd: 90, cov: 86, awr: 82, tak: 78, tend: ['jump_routes'], contract: { totalValue: 14, incentiveCap: 15, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 5, annualBreakdown: [{ year: 2026, cash: 4.5 }] } },
      { num: 26, name: 'Kvon Wallace', pos: 'FS', ovr: 74, arch: 'Hybrid', role: 'FS Depth', age: 28, experience_years: 6, spd: 86, cov: 76, awr: 76, contract: { totalValue: 3.5, incentiveCap: 3.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [{ year: 2026, cash: 1.8 }] } },
      { num: 44, name: 'Marlon Hunt', pos: 'CB', ovr: 90, arch: 'Hybrid', role: 'RCB', age: 30, experience_years: 8, spd: 88, agi: 90, cov: 92, tak: 80, awr: 92, tend: ['press_man','jump_routes'], contract: { totalValue: 45, incentiveCap: 48, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 22, annualBreakdown: [{ year: 2026, cash: 16 }] } },
      { num: 25, name: 'TJ Tampa', pos: 'CB', ovr: 74, arch: 'Man Coverage', role: 'RCB Depth', age: 24, experience_years: 2, spd: 88, cov: 76, awr: 72, contract: { totalValue: 3.0, incentiveCap: 3.2, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [{ year: 2026, cash: 1.2 }] } },
      { num: 29, name: 'Chandler Rivers', pos: 'CB', ovr: 70, arch: 'Hybrid', role: 'RCB Depth', age: 23, experience_years: 1, spd: 88, cov: 72, awr: 68, contract: { totalValue: 1.8, incentiveCap: 1.9, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [{ year: 2026, cash: 0.85 }] } },
      { num: 14, name: 'Kyle Hampton', pos: 'FS', ovr: 92, arch: 'Hybrid', role: 'Nickel', age: 25, experience_years: 4, spd: 88, str: 84, tak: 88, cov: 92, awr: 92, tend: ['big_hitter','jump_routes','blitz_threat'], contract: { totalValue: 80, incentiveCap: 86, yearsRemaining: 4, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 40, annualBreakdown: [{ year: 2026, cash: 20 }] } },
      { num: 37, name: 'Keyon Martin', pos: 'CB', ovr: 70, arch: 'Hybrid', role: 'Nickel Depth', age: 23, experience_years: 1, spd: 88, cov: 72, awr: 68, contract: { totalValue: 1.6, incentiveCap: 1.7, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [{ year: 2026, cash: 0.8 }] } },
      // Real Player: Tyler Loop (Strong-Legged Young Placekicker out of Arizona)
      { num: 3, name: 'Tyson Lindholm', pos: 'K', ovr: 79, arch: 'Power Leg', role: 'Starting Placekicker', age: 25, birthday: '2001-07-18', college: 'Arizona', height: 73, weight: 190, experience_years: 2, clutch_factor: 82, draftYear: 2025, draftTeam: 'BAL', draftRound: 6, draftPick: 186, spd: 72, acc: 74, agi: 66, str: 65, awr: 80, sta: 93, inj: 95, thp: 38, tha: 35, powerMoves: 90, finesseMoves: 82, tendencies: { K: { kickPowerPreference: 91, kickAccuracyPreference: 83, directionalKickPreference: 72, touchbackPreference: 88, returnAggression: 10, returnFairCatchPreference: 90, puntPlacementPreference: 20, fakeKickFrequency: 25, clutchKickPreference: 84 } }, potential: 86, contract: { totalValue: 4.15, incentiveCap: 4.35, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.05 }, { year: 2028, cash: 1.12 } ] }, awards: [] },
      { num: 6, name: 'J. Stout', pos: 'P', ovr: 80, arch: 'Power Leg', age: 26, experience_years: 4, str: 88, awr: 78, contract: { totalValue: 6, incentiveCap: 6.5, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2, annualBreakdown: [{ year: 2026, cash: 3 }] } },]
  },
  
  CIN: {
    abbr: 'CIN', team: 'Cincinnati B',
    coaching: { hc: 'Zac Taylor', off: 'Air Raid', def: 'Zone Coverage', fourthDownAggression: 72, tempo: 'Fast', notes: 'Spread-empty looks, Burrow quick game + shot plays' },
    players: [
// Real Player: Joe Burrow (Extension Secured through 2029 Season Frame)
{ num: 9, name: 'Joey Burton', pos: 'QB', ovr: 96, arch: 'Field General', role: 'Franchise Elite QB', age: 29, birthday: '1996-12-10', college: 'LSU', height: 76, weight: 215, experience_years: 6, clutch_factor: 96, draftYear: 2020, draftTeam: 'CIN', draftRound: 1, draftPick: 1, spd: 74, acc: 81, agi: 80, str: 72, awr: 96, sta: 84, inj: 74, thp: 88, tha: 99, throwOnRun: 88, throwUnderPressure: 95, breakSack: 84, playAction: 92, juke: 65, breakTackle: 55, elusiveness: 68, changeOfDirection: 80, ballCarrying: 76, bsv: 78, skinTone: 3, faceIdx: 2, hairIdx: 1, hairColor: 'brown', tendencies: { QB: { pocketPresence: 97, pocketPatience: 95, pocketMovement: 94, pressureEscape: 85, scrambleFrequency: 32, throwOnRun: 88, aggression: 84, riskTaking: 68, conservativePlay: 45, checkdownFrequency: 65, throwawayFrequency: 52, adaptiveDecisionMaking: 98, deepPassFrequency: 78, mediumPassFrequency: 92, shortPassFrequency: 88, contestedThrowFrequency: 86, redZoneAggression: 90, playActionFrequency: 84, rpoKeepFrequency: 28, quickReleasePreference: 96, offPlatformPreference: 89, designedRunFrequency: 20, clutchAggression: 98, turnoverAvoidance: 86, pressureDecisionMaking: 96, highVariancePreference: 45 } }, potential: 96, contract: { totalValue: 275.0, incentiveCap: 280.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 219.01, annualBreakdown: [ { year: 2026, cash: 55.0 }, { year: 2027, cash: 55.0 }, { year: 2028, cash: 55.0 }, { year: 2029, cash: 55.0 } ] }, awards: [ { icon: "🏆", label: "CONFERENCE CHAMPION", desc: "Pixel Bowl Appearance", year: 2021 } ]
},

// Real Player: Joe Flacco (Veteran Depth Journey Variant Frame)
{ num: 16, name: 'John Fletcher', pos: 'QB', ovr: 76, arch: 'Field General', role: 'Veteran Backup QB', age: 41, birthday: '1985-01-16', college: 'Delaware', height: 78, weight: 245, experience_years: 18, clutch_factor: 85, draftYear: 2008, draftTeam: 'BAL', draftRound: 1, draftPick: 18, spd: 70, acc: 70, agi: 65, str: 76, awr: 80, sta: 82, inj: 85, thp: 82, tha: 84, throwOnRun: 68, throwUnderPressure: 78, breakSack: 62, playAction: 80, juke: 40, breakTackle: 45, ballCarrying: 70, bsv: 68, skinTone: 0, faceIdx: 5, hairIdx: 4, hairColor: 'brown', tendencies: { QB: { pocketPresence: 76, pocketPatience: 84, pocketMovement: 62, pressureEscape: 45, scrambleFrequency: 15, throwOnRun: 55, aggression: 66, riskTaking: 58, conservativePlay: 74, checkdownFrequency: 82, throwawayFrequency: 78, adaptiveDecisionMaking: 80, deepPassFrequency: 68, mediumPassFrequency: 75, shortPassFrequency: 80, contestedThrowFrequency: 64, redZoneAggression: 68, playActionFrequency: 82, rpoKeepFrequency: 10, quickReleasePreference: 72, offPlatformPreference: 50, designedRunFrequency: 10, clutchAggression: 84, turnoverAvoidance: 76, pressureDecisionMaking: 75, highVariancePreference: 52 } }, potential: 76, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: [ { icon: "🏆", label: "Pixel Bowl MVP", desc: "Pixel Bowl MVP", year: 2012 } ]
},

// Real Player: Chase Brown (Rookie Contract Scale Assignment Phase)
{ num: 30, name: 'Chaz Brown', pos: 'RB', ovr: 84, arch: 'Elusive', role: 'Starting Running Back', age: 26, birthday: '2000-03-21', college: 'Illinois', height: 70, weight: 215, experience_years: 3, clutch_factor: 82, draftYear: 2023, draftTeam: 'CIN', draftRound: 5, draftPick: 163, spd: 90, acc: 90, agi: 90, str: 80, awr: 80, sta: 84, inj: 80, cat: 80, rte: 74, catchingTraffic: 72, release: 65, jump: 82, juke: 88, breakTackle: 76, stiffArm: 70, elusiveness: 87, changeOfDirection: 90, ballCarrying: 81, bsv: 80, skinTone: 2, faceIdx: 4, hairIdx: 2, hairColor: 'black', tendencies: { RB: { patience: 74, downhillRunning: 76, cutbackFrequency: 88, outsideRunPreference: 84, insideRunPreference: 66, bounceOutsideFrequency: 82, tackleBreaking: 74, fallForwardPreference: 72, contactAvoidance: 85, spinMoveFrequency: 72, jukeFrequency: 89, stiffArmFrequency: 65, homeRunSeeking: 91, conservativeBallSecurity: 78, openFieldAggression: 88, routeRunningFrequency: 84, checkdownTargetPreference: 86, passProtectionPreference: 68, blitzPickupAggression: 66, shortYardagePreference: 60, goalLineAggression: 65, thirdDownUsagePreference: 85 } }, potential: 87, contract: { totalValue: 4.12, incentiveCap: 4.25, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.28, annualBreakdown: [ { year: 2026, cash: 1.03 } ] }, awards: []
},

// Real Player: Zack Moss (Experienced Rotational Power Element)
{ num: 31, name: 'Zane Meadows', pos: 'RB', ovr: 78, arch: 'Power', role: 'Rotational Power Back', age: 28, birthday: '1997-12-15', college: 'Utah', height: 70, weight: 223, experience_years: 6, clutch_factor: 78, draftYear: 2020, draftTeam: 'BUF', draftRound: 3, draftPick: 86, spd: 84, acc: 86, agi: 82, str: 86, awr: 80, sta: 85, inj: 84, cat: 70, rte: 60, catchingTraffic: 68, juke: 72, breakTackle: 85, stiffArm: 82, elusiveness: 66, changeOfDirection: 80, ballCarrying: 83, bsv: 82, skinTone: 2, faceIdx: 7, hairIdx: 1, hairColor: 'black', tendencies: { RB: { patience: 86, downhillRunning: 88, cutbackFrequency: 72, outsideRunPreference: 55, insideRunPreference: 89, bounceOutsideFrequency: 42, tackleBreaking: 88, fallForwardPreference: 90, contactAvoidance: 38, spinMoveFrequency: 45, jukeFrequency: 62, stiffArmFrequency: 84, homeRunSeeking: 52, conservativeBallSecurity: 86, openFieldAggression: 76, routeRunningFrequency: 60, checkdownTargetPreference: 68, passProtectionPreference: 85, blitzPickupAggression: 86, shortYardagePreference: 91, goalLineAggression: 90, thirdDownUsagePreference: 72 } }, potential: 78, contract: { totalValue: 8.0, incentiveCap: 8.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 3.2, annualBreakdown: [ { year: 2026, cash: 4.0 } ] }, awards: []
},

// Real Player: Ja'Marr Chase (Franchise Primary Boundary Weapon)
{ num: 1, name: 'Johnny Chase', pos: 'WR', ovr: 96, arch: 'Deep Threat', role: 'Franchise Elite WR', age: 26, birthday: '2000-03-01', college: 'LSU', height: 72, weight: 201, experience_years: 5, clutch_factor: 95, draftYear: 2021, draftTeam: 'CIN', draftRound: 1, draftPick: 5, spd: 96, acc: 94, agi: 94, str: 72, awr: 88, sta: 93, inj: 91, cat: 90, rte: 90, catchingTraffic: 88, spectacularCatch: 96, release: 93, jump: 92, juke: 88, breakTackle: 84, elusiveness: 91, changeOfDirection: 94, ballCarrying: 85, bsv: 82, skinTone: 2, faceIdx: 1, hairIdx: 5, hairColor: 'black', tendencies: { WR: { routePrecision: 90, releaseAggression: 94, separationSeeking: 95, deepRouteFrequency: 92, intermediateRouteFrequency: 88, shortRouteFrequency: 80, sidelineRoutePreference: 88, middleFieldRoutePreference: 82, contestedCatchFrequency: 90, spectacularCatchAttempts: 96, possessionCatchPreference: 72, aggressiveCatchAttempts: 94, backShoulderPreference: 91, jumpBallPreference: 92, yardsAfterCatchAggression: 96, tackleBreaking: 88, openFieldJukeFrequency: 89, openFieldSpeedPreference: 95, getOutOfBoundsPreference: 60, blockingEffort: 78, blockingAggression: 76, decoyRouteFrequency: 25, returnUsagePreference: 35 } }, potential: 97, contract: { totalValue: 92.0, incentiveCap: 95.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 54.0, annualBreakdown: [ { year: 2026, cash: 22.0 }, { year: 2027, cash: 24.0 } ] }, awards: [ { icon: "🏆", label: "OFFENSIVE ROOKIE OF THE YEAR", desc: "Historical Entry", year: 2021 } ]
},

// Real Player: Tee Higgins (Elite Franchise Boundary Threat & Red-Zone Weapon)
{ num: 5, name: 'Trenton Hodges', pos: 'WR', ovr: 91, arch: 'Possession', role: 'Franchise Primary Target', age: 27, birthday: '1999-01-18', college: 'Clemson', height: 76, weight: 219, experience_years: 7, clutch_factor: 92, draftYear: 2020, draftTeam: 'CIN', draftRound: 2, draftPick: 33, spd: 89, acc: 91, agi: 87, str: 78, awr: 91, sta: 93, inj: 88, cat: 93, rte: 89, catchingTraffic: 94, spectacularCatch: 95, release: 88, jump: 94, juke: 78, breakTackle: 84, elusiveness: 75, changeOfDirection: 86, ballCarrying: 84, bsv: 82, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 86, releaseAggression: 85, separationSeeking: 84, deepRouteFrequency: 82, intermediateRouteFrequency: 88, shortRouteFrequency: 62, sidelineRoutePreference: 86, middleFieldRoutePreference: 72, contestedCatchFrequency: 96, spectacularCatchAttempts: 95, possessionCatchPreference: 84, aggressiveCatchAttempts: 94, backShoulderPreference: 92, jumpBallPreference: 95, yardsAfterCatchAggression: 76, tackleBreaking: 82, openFieldJukeFrequency: 68, openFieldSpeedPreference: 74, getOutOfBoundsPreference: 75, blockingEffort: 78, blockingAggression: 74, decoyRouteFrequency: 40, returnUsagePreference: 10 } }, potential: 92, contract: { totalValue: 88.0, incentiveCap: 92.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 54.0, annualBreakdown: [ { year: 2026, cash: 22.0 }, { year: 2027, cash: 22.0 }, { year: 2028, cash: 22.0 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "Elite Perimeter Playmaker & Contested Catch Master", year: 2026 } ] },
      
// Real Player: Dohnte Meyers (Emerging Slot & Rotational Target)
{ num: 83, name: 'Darian Mercer', pos: 'WR', ovr: 75, arch: 'Slot Specialist', role: 'Rotational Receiver Depth', age: 24, birthday: '2002-04-12', college: 'Delta State', height: 71, weight: 195, experience_years: 2, clutch_factor: 75, draftYear: 2024, draftTeam: 'CIN', draftRound: 7, draftPick: 256, spd: 89, acc: 91, agi: 88, str: 60, awr: 75, sta: 86, inj: 89, cat: 78, rte: 77, catchingTraffic: 74, spectacularCatch: 75, release: 73, jump: 82, juke: 83, elusiveness: 84, changeOfDirection: 88, ballCarrying: 76, bsv: 74, skinTone: 2, faceIdx: 8, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat', 'crisp_routes'], potential: 82, contract: { totalValue: 2.1, incentiveCap: 2.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },

      // Real Player: Colbie Young (Big-Bodied Draft Prospect Out of Miami)
      { num: 83, name: 'Carter York', pos: 'WR', ovr: 73, arch: 'Possession', role: 'Rookie WR Depth', age: 23, birthday: '2003-01-20', college: 'Miami', height: 77, weight: 220, experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'CIN', draftRound: 6, draftPick: 194, spd: 86, acc: 88, agi: 83, str: 76, awr: 71, sta: 85, inj: 91, cat: 78, rte: 71, catchingTraffic: 80, spectacularCatch: 82, release: 74, jump: 88, juke: 62, breakTackle: 72, elusiveness: 58, changeOfDirection: 78, ballCarrying: 74, bsv: 72, skinTone: 2, faceIdx: 8, hairIdx: 3, hairColor: 'black', tend: ['contested_catch', 'red_zone_target'], potential: 83, contract: { totalValue: 4.32, incentiveCap: 4.5, yearsRemaining: 4, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.12, annualBreakdown: [ { year: 2026, cash: 1.08 }, { year: 2027, cash: 1.08 }, { year: 2028, cash: 1.08 }, { year: 2029, cash: 1.08 } ] }, awards: []
      },

      // Real Player: Mitchell Tinsley (Rotational Depth Piece)
      { num: 85, name: 'Marcus Turner', pos: 'WR', ovr: 71, arch: 'Possession', role: 'Reserve Wide Receiver', age: 26, birthday: '1999-11-20', college: 'Penn State', height: 72, weight: 205, experience_years: 3, clutch_factor: 70, draftYear: 2023, draftTeam: 'WAS', draftRound: 7, draftPick: 258, spd: 87, acc: 89, agi: 86, str: 68, awr: 73, sta: 84, inj: 85, cat: 78, rte: 74, catchingTraffic: 75, release: 68, jump: 82, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tend: ['loves_medium_shots'], potential: 73, contract: { totalValue: 1.07, incentiveCap: 1.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.05, annualBreakdown: [ { year: 2026, cash: 1.07 } ] }, awards: []
      },

      // Real Player: Mike Gesicki (Athletic Big-Slot Seam & Red-Zone Receiving Threat)
      { num: 88, name: 'Mason Gentry', pos: 'TE', ovr: 84, arch: 'Vertical Threat', role: 'Starting Receiving TE', age: 31, birthday: '1995-10-03', college: 'Penn State', height: 78, weight: 247, experience_years: 9, clutch_factor: 86, draftYear: 2018, draftTeam: 'MIA', draftRound: 2, draftPick: 42, spd: 84, acc: 87, agi: 84, str: 74, awr: 86, sta: 90, inj: 91, cat: 87, rte: 85, catchingTraffic: 86, spectacularCatch: 90, release: 81, jump: 92, juke: 74, breakTackle: 72, elusiveness: 75, changeOfDirection: 82, ballCarrying: 78, bsv: 76, blk: 62, leadBlocking: 56, impactBlocking: 60, skinTone: 0, faceIdx: 2, hairIdx: 2, hairColor: 'brown', tendencies: { TE: { routeRunningFrequency: 92, seamRouteFrequency: 94, shortRouteFrequency: 78, deepRouteFrequency: 84, contestedCatchFrequency: 91, redZoneTargetPreference: 93, checkdownAvailability: 80, yardsAfterCatchAggression: 76, inlineBlockingPreference: 38, runBlockingAggression: 45, passBlockingPreference: 48, pullingBlockFrequency: 30, secondLevelBlocking: 42, thirdDownTargetPreference: 88, playActionTargetPreference: 86 } }, potential: 84, contract: { totalValue: 18.0, incentiveCap: 20.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 9.5, annualBreakdown: [ { year: 2026, cash: 6.0 }, { year: 2027, cash: 6.0 } ] }, awards: [ { icon: "🏆", label: "FRANCHISE RECORD SETTER", desc: "Cincinnati Single-Season Tight End Touchdown Record", year: 2026 } ] },

      // Real Player: Drew Sample (Heavy Inline Run-Blocking Anchor & Short-Yardage Valve)
      { num: 89, name: 'Dorian Sutton', pos: 'TE', ovr: 77, arch: 'Inline Blocker', role: 'Starting Inline Anchor', age: 30, birthday: '1996-04-16', college: 'Washington', height: 77, weight: 258, experience_years: 8, clutch_factor: 78, draftYear: 2019, draftTeam: 'CIN', draftRound: 2, draftPick: 52, spd: 76, acc: 80, agi: 74, str: 86, awr: 84, sta: 88, inj: 90, cat: 75, rte: 68, catchingTraffic: 77, spectacularCatch: 68, release: 65, jump: 76, blk: 86, leadBlocking: 84, impactBlocking: 85, pbp: 78, rbp: 87, skinTone: 0, faceIdx: 5, hairIdx: 1, hairColor: 'light_brown', tendencies: { TE: { routeRunningFrequency: 42, seamRouteFrequency: 35, shortRouteFrequency: 75, deepRouteFrequency: 22, contestedCatchFrequency: 66, redZoneTargetPreference: 58, checkdownAvailability: 82, yardsAfterCatchAggression: 54, inlineBlockingPreference: 94, runBlockingAggression: 92, passBlockingPreference: 88, pullingBlockFrequency: 76, secondLevelBlocking: 85, thirdDownTargetPreference: 48, playActionTargetPreference: 72 } }, potential: 77, contract: { totalValue: 10.5, incentiveCap: 11.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 3.5 } ] }, awards: [] },

      // Real Player: Cam Grandy (Physical H-Back & Developmental Blocking Depth)
      { num: 87, name: 'Caleb Grayson', pos: 'TE', ovr: 72, arch: 'Blocking', role: 'Rotational H-Back / TE Depth', age: 25, birthday: '2001-03-14', college: 'Illinois State', height: 77, weight: 253, experience_years: 3, clutch_factor: 71, draftYear: 2024, draftTeam: 'CIN', draftRound: 7, draftPick: 256, spd: 77, acc: 81, agi: 75, str: 81, awr: 73, sta: 85, inj: 89, cat: 71, rte: 65, catchingTraffic: 72, release: 64, jump: 78, blk: 78, leadBlocking: 79, impactBlocking: 77, pbp: 70, rbp: 79, skinTone: 0, faceIdx: 9, hairIdx: 3, hairColor: 'brown', tendencies: { TE: { routeRunningFrequency: 46, seamRouteFrequency: 38, shortRouteFrequency: 70, deepRouteFrequency: 25, contestedCatchFrequency: 62, redZoneTargetPreference: 52, checkdownAvailability: 74, yardsAfterCatchAggression: 58, inlineBlockingPreference: 84, runBlockingAggression: 85, passBlockingPreference: 78, pullingBlockFrequency: 82, secondLevelBlocking: 80, thirdDownTargetPreference: 42, playActionTargetPreference: 68 } }, potential: 78, contract: { totalValue: 2.1, incentiveCap: 2.3, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },

      // ==================== LEFT TACKLES (LT) ====================
      // Real Player: Orlando Brown Jr. (Massive Blindside Power Anchor & Four-Time Pro Bowler)
      { num: 75, name: 'Owen Bradshaw', pos: 'LT', ovr: 86, arch: 'Power Block', role: 'Franchise Left Tackle', age: 30, birthday: '1996-05-02', college: 'Oklahoma', height: 80, weight: 345, experience_years: 9, clutch_factor: 87, draftYear: 2018, draftTeam: 'BAL', draftRound: 3, draftPick: 83, spd: 61, acc: 70, agi: 65, str: 95, awr: 89, sta: 91, inj: 90, blk: 87, leadBlocking: 86, impactBlocking: 89, pbp: 88, rbp: 87, pbf: 86, rbf: 85, tendencies: { OL: { passProtectionAggression: 84, anchorPreference: 94, recoveryEffort: 78, pocketProtectionAwareness: 88, stuntRecognition: 85, runBlockingAggression: 88, driveBlockingPreference: 91, reachBlockingPreference: 72, pullBlockingFrequency: 58, secondLevelBlocking: 78, backsideBlocking: 84, powerBlockingPreference: 93, finesseBlockingPreference: 66, doubleTeamFrequency: 86, chipBlockFrequency: 65, penaltyRisk: 45 } }, potential: 86, contract: { totalValue: 64.09, incentiveCap: 68.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 42.3, annualBreakdown: [ { year: 2026, cash: 16.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LVII Champion Left Tackle", year: 2022 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×4", desc: "Four-Time Pro Bowl Blindside Anchor", year: 2023 } ]
      },
      
// Real Player: Dylan Fairchild (Breakout Rookie Scale Guard)
{
  num: 62,
  name: 'Devon Foster', 
  pos: 'LG',
  ovr: 78,
  arch: 'Run Blocker',
  role: 'Starting Left Guard',
  age: 23,
  birthday: '2003-03-24',
  college: 'Georgia',
  height: 77, // 6'5"
  weight: 315,
  experience_years: 1, // Second active campaign in 2026 model parameters
  clutch_factor: 78,
  draftYear: 2025,
  draftTeam: 'CIN',
  draftRound: 3,
  draftPick: 92,
  spd: 66, acc: 72, agi: 70, str: 90, awr: 80, sta: 89, inj: 91,
  blk: 79, leadBlocking: 84, impactBlocking: 83, pbp: 76, rbp: 82, pbf: 74, rbf: 80,
  potential: 88,
  contract: {
    totalValue: 4.48,
    incentiveCap: 4.8,
    yearsRemaining: 3, // Tracks completely through the 2028 deployment phase
    expiryYear: 2029,
    noTradeClause: false,
    rollingGuarantee: 1.12,
    annualBreakdown: [ { year: 2026, cash: 1.12 } ]
  },
  awards: []
},

// Real Player: Ted Karras (Veteran Starting Center Core)
{
  num: 64,
  name: 'Thad Kendrick', 
  pos: 'C',
  ovr: 82,
  arch: 'Pass Protector',
  role: 'Starting Center',
  age: 33,
  birthday: '1993-03-15',
  college: 'Illinois',
  height: 76, // 6'4"
  weight: 310,
  experience_years: 10,
  clutch_factor: 86,
  draftYear: 2016,
  draftTeam: 'NE',
  draftRound: 6,
  draftPick: 221,
  spd: 62, acc: 68, agi: 66, str: 88, awr: 89, sta: 91, inj: 92,
  blk: 83, leadBlocking: 78, impactBlocking: 80, pbp: 86, rbp: 80, pbf: 85, rbf: 78,
  potential: 82,
  contract: {
    totalValue: 5.2,
    incentiveCap: 5.6,
    yearsRemaining: 1, // Contract concludes at the end of the 2026 schedule context
    expiryYear: 2027,
    noTradeClause: false,
    rollingGuarantee: 2.1,
    annualBreakdown: [ { year: 2026, cash: 5.2 } ]
  },
  awards: [ { icon: "🏆", label: "WORLD CHAMPION x2", desc: "Super Bowl Titlist", year: 2018 } ]
},

// Real Player: Dalton Risner (Experienced Extensions Guard Anchor)
{ num: 66, name: 'Drake Rigsby', pos: 'RG',
  ovr: 80,
  arch: 'Pass Protector',
  role: 'Starting Right Guard',
  age: 31,
  birthday: '1995-07-13',
  college: 'Kansas State',
  height: 77, // 6'5"
  weight: 312,
  experience_years: 7,
  clutch_factor: 83,
  draftYear: 2019,
  draftTeam: 'DEN',
  draftRound: 2,
  draftPick: 41,
  spd: 61, acc: 68, agi: 67, str: 89, awr: 85, sta: 88, inj: 86,
  blk: 81, leadBlocking: 74, impactBlocking: 78, pbp: 84, rbp: 77, pbf: 83, rbf: 75,
  potential: 80,
  contract: {
    totalValue: 3.25,
    incentiveCap: 3.5,
    yearsRemaining: 1, // Explicitly verified 1-year contract extension parameters
    expiryYear: 2027,
    noTradeClause: false,
    rollingGuarantee: 1.5,
    annualBreakdown: [ { year: 2026, cash: 3.25 } ]
  },
  awards: []
},

// Real Player: Amarius Mims (High-Pedigree Starting Right Tackle)
{ num: 71, name: 'Austin Miller', pos: 'RT', ovr: 83,
  arch: 'Pass Protector',
  role: 'Starting Right Tackle',
  age: 23,
  birthday: '2002-10-14',
  college: 'Georgia',
  height: 80, // 6'8"
  weight: 340,
  experience_years: 2,
  clutch_factor: 80,
  draftYear: 2024,
  draftTeam: 'CIN',
  draftRound: 1,
  draftPick: 18,
  spd: 68, acc: 75, agi: 72, str: 93, awr: 82, sta: 90, inj: 85,
  blk: 84, leadBlocking: 79, impactBlocking: 86, pbp: 88, rbp: 81, pbf: 86, rbf: 79,
  potential: 93,
  contract: {
    totalValue: 16.76,
    incentiveCap: 16.76,
    yearsRemaining: 2, // Retains 2026 and 2027 on standard initial rookie frame allocations
    expiryYear: 2028,
    noTradeClause: false,
    rollingGuarantee: 16.76,
    annualBreakdown: [ { year: 2026, cash: 4.19 } ]
  },
  awards: []
},

// Real Player: Jalen Rivers (Experienced Swing Guard Veteran)
{ num: 70, name: 'Jordan Ross', pos: 'LG', ovr: 75, arch: 'Run Blocker', role: 'Interior Line Reserve',
  age: 23,
  birthday: '2002-09-15',
  college: 'Miami',
  height: 77, // 6'5"
  weight: 330,
  experience_years: 1,
  clutch_factor: 74,
  draftYear: 2025,
  draftTeam: 'CIN',
  draftRound: 4,
  draftPick: 110,
  spd: 63, acc: 69, agi: 65, str: 89, awr: 76, sta: 85, inj: 88,
  blk: 76, leadBlocking: 78, impactBlocking: 75, pbp: 72, rbp: 78, pbf: 70, rbf: 76,
  potential: 82,
  contract: {
    totalValue: 4.4,
    incentiveCap: 4.7,
    yearsRemaining: 3,
    expiryYear: 2029,
    noTradeClause: false,
    rollingGuarantee: 0.6,
    annualBreakdown: [ { year: 2026, cash: 1.2 } ]
  },
  awards: []
},

// Real Player: Brian Parker II (Newly Drafted Developmental Rookie Option)
{ num: 67, name: 'Blake Porter', pos: 'RT', ovr: 71,
  arch: 'Athletic',
  role: 'Offensive Line Prospect',
  age: 22,
  birthday: '2003-11-04',
  college: 'Duke',
  height: 77, // 6'5"
  weight: 310,
  experience_years: 0,
  clutch_factor: 70,
  draftYear: 2026,
  draftTeam: 'CIN',
  draftRound: 5,
  draftPick: 148,
  spd: 65, acc: 72, agi: 71, str: 87, awr: 68, sta: 84, inj: 92,
  blk: 72, leadBlocking: 70, impactBlocking: 73, pbp: 72, rbp: 71, pbf: 74, rbf: 68,
  potential: 84,
  contract: {
    totalValue: 4.24,
    incentiveCap: 4.4,
    yearsRemaining: 4,
    expiryYear: 2030,
    noTradeClause: false,
    rollingGuarantee: 0.22,
    annualBreakdown: [ { year: 2026, cash: 1.01 } ]
  },
  awards: []
},
//Defense     
      // 🌟 position: 'DE' | Starter - Left Side (Real Player: Boye Mafe)
{
  num: 53,
  name: 'Bryce Mays', // Custom generic name matching real initials
  pos: 'LE',
  ovr: 86,
  arch: 'Pass Rusher',
  role: 'Elite Edge Rusher',
  age: 28,
  birthday: '1998-11-30',
  college: 'Minnesota',
  height: 76, // 6'4"
  weight: 255,
  experience_years: 4,
  clutch_factor: 84,
  draftYear: 2022,
  draftTeam: 'SEA',
  draftRound: 2,
  draftPick: 40,
  spd: 87, acc: 91, agi: 86, str: 82, awr: 85, sta: 89, inj: 90,
  pbp: 50, rbp: 62, powerMoves: 86, finesseMoves: 78,
  tak: 78, psr: 88, cov: 35, hitPower: 81, zoneCoverage: 28, manCoverage: 20, press: 10,
  potential: 88,
  contract: {
    totalValue: 60.0,
    incentiveCap: 63.5,
    yearsRemaining: 3, // Signed a 3-year deal in 2026 free agency
    expiryYear: 2029,
    noTradeClause: false,
    rollingGuarantee: 19.0,
    annualBreakdown: [ { year: 2026, cash: 17.0 } ] // Matches requested cap hit
  },
  awards: []
},

// 🌟 position: 'DE' | Starter - Right Side (Real Player: Myles Murphy)
{ num: 99, name: 'Marcus Murphy', pos: 'RE', ovr: 81, arch: 'Pass Rusher', role: 'Starting Edge Defender', age: 24, birthday: '2002-01-03', college: 'Clemson', height: 77, weight: 275, experience_years: 3, clutch_factor: 78, draftYear: 2023, draftTeam: 'CIN', draftRound: 1, draftPick: 28, spd: 84, acc: 89, agi: 81, str: 85, awr: 80, sta: 88, inj: 89, pbp: 58, rbp: 74, powerMoves: 83, finesseMoves: 75, playRecognition: 81, tak: 77, psr: 81, cov: 32, hitPower: 80, zoneCoverage: 22, manCoverage: 15, press: 5, potential: 89, contract: { totalValue: 14.44, incentiveCap: 14.44, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 14.44, annualBreakdown: [ { year: 2026, cash: 3.61 } ] }, awards: []
},

// 🌟 position: 'DE' | 2nd String Backup (Real Player: Cashius Howell)
{ num: 45, name: 'Cassius Howard', pos: 'LE', ovr: 75, arch: 'Speed Rusher', role: 'Pass Rush Depth', age: 23, birthday: '2003-02-14', college: 'Texas A&M', height: 76, weight: 245, experience_years: 1, clutch_factor: 74, draftYear: 2025, draftTeam: 'CIN', draftRound: 2, draftPick: 60, spd: 86, acc: 90, agi: 84, str: 76, awr: 72, sta: 85, inj: 88, pbp: 40, rbp: 52, powerMoves: 72, finesseMoves: 80, playRecognition: 73, tak: 70, psr: 76, cov: 38, hitPower: 74, zoneCoverage: 32, manCoverage: 22, press: 10, potential: 85, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 2.1, annualBreakdown: [ { year: 2026, cash: 1.14 } ] },
  awards: []
},

// 🌟 position: 'DE' | 3rd String Backup (Real Player: Cedric Johnson)
{ num: 52, name: 'Cole Jackson', pos: 'RE', ovr: 71, arch: 'Situational Rusher', role: 'Pass Rush Depth', age: 25, birthday: '2001-09-06', college: 'Ole Miss', height: 75, weight: 265, experience_years: 2, clutch_factor: 70, draftYear: 2024, draftTeam: 'CIN', draftRound: 6, draftPick: 214, spd: 81, acc: 85, agi: 78, str: 80, awr: 70, sta: 84, inj: 86, pbp: 48, rbp: 60, powerMoves: 74, finesseMoves: 70, playRecognition: 70, tak: 72, psr: 71, cov: 30, hitPower: 76, potential: 77, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: []
},


// ── DEFENSIVE TACKLES / INTERIOR DISRUPTORS (DT) ────────────────────────────
      // ==================== DEFENSIVE LINE ====================
      // Real Player: Dexter Lawrence II (Elite Franchise Nose Tackle & Interior Pocket-Pusher)
      { num: 97, name: 'Damon Langford', pos: 'DT', ovr: 97, arch: 'Run Wall', role: 'Franchise Elite Nose Tackle', age: 29, birthday: '1997-11-12', college: 'Clemson', height: 76, weight: 340, experience_years: 8, clutch_factor: 95, draftYear: 2019, draftTeam: 'NYG', draftRound: 1, draftPick: 17, spd: 67, acc: 78, agi: 73, str: 98, awr: 96, sta: 93, inj: 92, playRecognition: 96, tak: 93, psr: 94, hitPower: 91, pbp: 90, rbp: 97, powerMoves: 98, finesseMoves: 82, tendencies: { DL: { passRushAggression: 93, speedRushPreference: 48, powerRushPreference: 99, finesseMovePreference: 76, technicalRushPreference: 92, insideCounterFrequency: 91, outsideRushFrequency: 42, stuntRushFrequency: 78, bullRushFrequency: 99, swimMoveFrequency: 78, handSwipeFrequency: 89, speedBendFrequency: 35, gapPenetrationPreference: 93, twoGapDiscipline: 97, edgeContainDiscipline: 68, insideRunDiscipline: 98, tackleAggression: 94, backfieldDisruption: 96, snapJumpFrequency: 82, offensiveFormationAwareness: 96, quarterbackContainDiscipline: 78 } }, potential: 97, contract: { totalValue: 90.0, incentiveCap: 94.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 60.0, annualBreakdown: [ { year: 2026, cash: 22.5 }, { year: 2027, cash: 23.0 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "Multi-Time All-Pro Nose Tackle & Interior Pocket-Pusher", year: 2025 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×4", desc: "Four-Time Pro Bowl Defensive Anchor", year: 2025 } ]
      },

// 🌟 position: 'DT' | Starter - Defensive Tackle Nose (Real Player: B.J. Hill)
{ num: 92, name: 'Benny Hill', pos: 'DT', ovr: 83,
  arch: 'Run Wall',
  role: 'Interior Run Anchor',
  age: 31,
  birthday: '1995-04-20',
  college: 'NC State',
  height: 75, // 6'3"
  weight: 311,
  experience_years: 8,
  clutch_factor: 83,
  draftYear: 2018,
  draftTeam: 'NYG',
  draftRound: 3,
  draftPick: 69,
  spd: 68, acc: 76, agi: 71, str: 90, awr: 86, sta: 86, inj: 91,
  pbp: 75, rbp: 86, powerMoves: 82, finesseMoves: 72,
  playRecognition: 88, tak: 83, psr: 79, cov: 28, hitPower: 82, zoneCoverage: 20, manCoverage: 12, press: 5,
  potential: 83,
  contract: {
    totalValue: 36.35,
    incentiveCap: 38.0,
    yearsRemaining: 1, // Final tier year of veteran contract agreement
    expiryYear: 2027,
    noTradeClause: false,
    rollingGuarantee: 0.0,
    annualBreakdown: [ { year: 2026, cash: 12.11 } ] // Matches requested cap hit
  },
  awards: []
},

// 🌟 position: 'DT' | 2nd String Rotational DT (Real Player: Jonathan Allen)
{
  num: 93,
  name: 'Jordan Allen', // Altered first name generic setup
  pos: 'DT',
  ovr: 85,
  arch: 'Run Wall',
  role: 'Interior Line Reserve',
  age: 31,
  birthday: '1995-01-16',
  college: 'Alabama',
  height: 75, // 6'3"
  weight: 300,
  experience_years: 9,
  clutch_factor: 85,
  draftYear: 2017,
  draftTeam: 'WAS',
  draftRound: 1,
  draftPick: 17,
  spd: 66, acc: 75, agi: 72, str: 92, awr: 89, sta: 85, inj: 84,
  pbp: 78, rbp: 88, powerMoves: 85, finesseMoves: 74,
  playRecognition: 91, tak: 85, psr: 81, cov: 30, hitPower: 83, zoneCoverage: 22, manCoverage: 15, press: 5,
  potential: 85,
  contract: {
    totalValue: 25.0,
    incentiveCap: 26.5,
    yearsRemaining: 2, // Signed 2-year deal in 2026 free agency
    expiryYear: 2028,
    noTradeClause: false,
    rollingGuarantee: 7.5,
    annualBreakdown: [ { year: 2026, cash: 9.75 } ] // Matches requested cap hit
  },
  awards: [ { icon: "🏟️", label: "PRO BOWL TARGET", desc: "Interior Veteran Leader", year: 2023 } ]
},

// 🌟 position: 'DT' | 2nd String Rotational NT (Real Player: T.J. Slaton Jr.)
{
  num: 91,
  name: 'Tyler Slaton',
  pos: 'DT',
  ovr: 77,
  arch: 'Nose Tackle',
  role: 'Interior Run Wall Depth',
  age: 28,
  birthday: '1997-10-03',
  college: 'Florida',
  height: 76, // 6'4"
  weight: 330,
  experience_years: 5,
  clutch_factor: 75,
  draftYear: 2021,
  draftTeam: 'GB',
  draftRound: 5,
  draftPick: 142,
  spd: 60, acc: 71, agi: 64, str: 91, awr: 78, sta: 82, inj: 88,
  pbp: 68, rbp: 80, powerMoves: 75, finesseMoves: 55,
  playRecognition: 79, tak: 78, psr: 72, hitPower: 82,
  potential: 78,
  contract: {
    totalValue: 2.2,
    incentiveCap: 2.5,
    yearsRemaining: 1, // Cheap veteran-minimum/small scale placeholder
    expiryYear: 2027,
    noTradeClause: false,
    rollingGuarantee: 0.3,
    annualBreakdown: [ { year: 2026, cash: 1.1 } ]
  },
  awards: []
},

// 🌟 position: 'DT' | 3rd String Backup (Real Player: Kris Jenkins Jr.)
{ num: 96, name: 'Christian Jenkins',
  pos: 'DT',
  ovr: 75,
  arch: 'Interior Penetrator',
  role: 'Interior Line Reserve',
  age: 24,
  birthday: '2001-10-10',
  college: 'Michigan',
  height: 75, // 6'3"
  weight: 305,
  experience_years: 2,
  clutch_factor: 73,
  draftYear: 2024,
  draftTeam: 'CIN',
  draftRound: 2,
  draftPick: 49,
  spd: 71, acc: 78, agi: 72, str: 88, awr: 75, sta: 84, inj: 89,
  pbp: 72, rbp: 76, powerMoves: 76, finesseMoves: 70,
  playRecognition: 75, tak: 74, psr: 75, hitPower: 78,
  potential: 84,
  contract: {
    totalValue: 5.8,
    incentiveCap: 6.2,
    yearsRemaining: 2, // Standard low-cost rookie scale
    expiryYear: 2028,
    noTradeClause: false,
    rollingGuarantee: 1.5,
    annualBreakdown: [ { year: 2026, cash: 1.09 } ]
  },
  awards: []
},

// 🌟 position: 'DT' | 3rd String Backup (Real Player: Shemar Stewart)
{ num: 90, name: 'Shane Stewart', pos: 'DT', ovr: 72,
  arch: 'Run Wall',
  role: 'Interior Line Prospect',
  age: 22,
  birthday: '2004-01-14',
  college: 'Texas A&M',
  height: 78, // 6'6"
  weight: 290,
  experience_years: 0,
  clutch_factor: 71,
  draftYear: 2026,
  draftTeam: 'CIN',
  draftRound: 5,
  draftPick: 152,
  spd: 73, acc: 76, agi: 70, str: 87, awr: 68, sta: 82, inj: 91,
  pbp: 64, rbp: 72, powerMoves: 70, finesseMoves: 66,
  playRecognition: 67, tak: 71, psr: 69, hitPower: 75,
  potential: 83,
  contract: {
    totalValue: 4.24,
    incentiveCap: 4.4,
    yearsRemaining: 4,
    expiryYear: 2030,
    noTradeClause: false,
    rollingGuarantee: 0.2,
    annualBreakdown: [ { year: 2026, cash: 1.02 } ] // Fixed scale under $1.1M mark
  },
  awards: []
},
// 🌟 position: 'LB' | Starter (Real Player: Barrett Carter)
{ num: 40, name: 'Bryce Carter', pos: 'LB', ovr: 77, arch: 'Versatile Coverage LB', role: 'Starting Linebacker', age: 23, birthday: '2002-10-23', college: 'Clemson',
  height: 73, // 6'1"
  weight: 230,
  experience_years: 1,
  clutch_factor: 78,
  draftYear: 2025,
  draftTeam: 'CIN',
  draftRound: 2,
  draftPick: 48,
  spd: 86, acc: 88, agi: 85, str: 78, awr: 77, sta: 89, inj: 91,
  playRecognition: 77, tak: 79, psr: 72, cov: 76, hitPower: 80, zoneCoverage: 78, manCoverage: 72, press: 45,
  potential: 87,
  contract: {
    totalValue: 6.2, incentiveCap: 6.5, yearsRemaining: 3, expiryYear: 2029,
    noTradeClause: false, rollingGuarantee: 2.8,
    annualBreakdown: [ { year: 2026, cash: 1.15 } ]
  },
  awards: []
},

// 🌟 position: 'LB' | Starter (Real Player: Demetrius Knight Jr.)
{ num: 48, name: 'Damon Knight', pos: 'LB', ovr: 74, arch: 'Run-Stuffing LB', role: 'Starting Linebacker', age: 24, birthday: '2001-09-18', college: 'Charlotte', height: 74, // 6'2"
  weight: 235,
  experience_years: 1,
  clutch_factor: 72,
  draftYear: 2025,
  draftTeam: 'CIN',
  draftRound: 5,
  draftPick: 148,
  spd: 83, acc: 85, agi: 80, str: 82, awr: 72, sta: 86, inj: 88,
  playRecognition: 74, tak: 78, psr: 68, cov: 65, hitPower: 82, zoneCoverage: 68, manCoverage: 58, press: 35,
  potential: 81,
  contract: {
    totalValue: 4.4, incentiveCap: 4.6, yearsRemaining: 3, expiryYear: 2029,
    noTradeClause: false, rollingGuarantee: 0.4,
    annualBreakdown: [ { year: 2026, cash: 1.05 } ]
  },
  awards: []
},

// 🌟 position: 'LB' | 2nd String Backup (Real Player: Oren Burks)
{ num: 58, name: 'Owen Burks', pos: 'LB', ovr: 75, arch: 'Coverage LB', role: 'Linebacker Depth', age: 31, birthday: '1995-03-21', college: 'Vanderbilt',
  height: 75, // 6'3"
  weight: 233,
  experience_years: 8,
  clutch_factor: 74,
  draftYear: 2018,
  draftTeam: 'GB',
  draftRound: 3,
  draftPick: 88,
  spd: 84, acc: 86, agi: 82, str: 76, awr: 81, sta: 85, inj: 82,
  playRecognition: 80, tak: 74, psr: 64, cov: 73, hitPower: 75, zoneCoverage: 74, manCoverage: 68, press: 40,
  potential: 75,
  contract: {
    totalValue: 1.2, incentiveCap: 1.3, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.2,
    annualBreakdown: [ { year: 2026, cash: 1.2 } ]
  },
  awards: []
},

// 🌟 position: 'LB' | 2nd String Backup (Real Player: Joe Giles-Harris)
{ num: 44, name: 'Jordan Giles', pos: 'LB',
  ovr: 72,
  arch: 'Run-Stuffing LB',
  role: 'Linebacker Depth',
  age: 29,
  birthday: '1997-04-01',
  college: 'Duke',
  height: 74, // 6'2"
  weight: 234,
  experience_years: 5,
  clutch_factor: 70,
  draftYear: 2019,
  draftTeam: 'JAX',
  draftRound: 7,
  draftPick: 257,
  spd: 80, acc: 82, agi: 78, str: 80, awr: 76, sta: 84, inj: 86,
  playRecognition: 75, tak: 76, psr: 62, cov: 60, hitPower: 78, zoneCoverage: 62, manCoverage: 52, press: 30,
  potential: 72,
  contract: {
    totalValue: 1.1, incentiveCap: 1.2, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.1,
    annualBreakdown: [ { year: 2026, cash: 1.1 } ]
  },
  awards: []
},

// 🌟 position: 'LB' | 3rd String Backup (Real Player: Shaka Heyward)
{ num: 50,
  name: 'Shane Heyward',
  pos: 'LB',
  ovr: 70,
  arch: 'Run Stuffer',
  role: 'Linebacker Depth',
  age: 26,
  birthday: '2000-05-12',
  college: 'Duke',
  height: 75, // 6'3"
  weight: 235,
  experience_years: 2,
  clutch_factor: 68,
  draftYear: 2023,
  draftTeam: 'CIN',
  draftRound: 7,
  draftPick: 261,
  spd: 81, acc: 83, agi: 79, str: 78, awr: 71, sta: 82, inj: 88,
  playRecognition: 70, tak: 72, psr: 60, cov: 58, hitPower: 76, zoneCoverage: 60, manCoverage: 48, press: 30,
  potential: 76,
  contract: {
    totalValue: 1.05, incentiveCap: 1.15, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.0,
    annualBreakdown: [ { year: 2026, cash: 1.05 } ]
  },
  awards: []
},


// ── CORNERBACKS (CB) ────────────────────────────────────────────────────────

// 🌟 position: 'CB' | Starter (Real Player: Daxton Hill)
{
  num: 23,
  name: 'Devon Hill',
  pos: 'CB',
  ovr: 84,
  arch: 'Man Coverage Corner',
  role: 'Primary Cornerback',
  age: 25,
  birthday: '2000-09-29',
  college: 'Michigan',
  height: 72, // 6'0"
  weight: 192,
  experience_years: 4,
  clutch_factor: 85,
  draftYear: 2022,
  draftTeam: 'CIN',
  draftRound: 1,
  draftPick: 31,
  spd: 94, acc: 93, agi: 92, str: 66, awr: 85, sta: 92, inj: 88,
  cat: 78, rte: 35, spectacularCatch: 72, jump: 88, changeOfDirection: 92, playRecognition: 84, bsv: 72,
  tak: 70, psr: 10, cov: 85, hitPower: 64, zoneCoverage: 82, manCoverage: 86, press: 84,
  potential: 89,
  contract: {
    totalValue: 12.68, incentiveCap: 12.68, yearsRemaining: 1, expiryYear: 2027, // 5th-Year Option
    noTradeClause: false, rollingGuarantee: 12.68,
    annualBreakdown: [ { year: 2026, cash: 12.68 } ]
  },
  awards: []
},

// 🌟 position: 'CB' | Starter (Real Player: DJ Turner II)
{ num: 20,
  name: 'Dorian Turner',
  pos: 'CB',
  ovr: 81,
  arch: 'Man Coverage Corner',
  role: 'Starting Boundary CB',
  age: 25,
  birthday: '2000-11-09',
  college: 'Michigan',
  height: 71, // 5'11"
  weight: 188,
  experience_years: 3,
  clutch_factor: 78,
  draftYear: 2023,
  draftTeam: 'CIN',
  draftRound: 2,
  draftPick: 60,
  spd: 95, acc: 94, agi: 91, str: 62, awr: 80, sta: 90, inj: 87,
  cat: 72, rte: 30, spectacularCatch: 68, jump: 85, changeOfDirection: 90, playRecognition: 79, bsv: 68,
  tak: 65, psr: 10, cov: 81, hitPower: 58, zoneCoverage: 78, manCoverage: 83, press: 80,
  potential: 86,
  contract: {
    totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 1.38,
    annualBreakdown: [ { year: 2026, cash: 1.38 } ]
  },
  awards: []
},

// 🌟 position: 'CB' | 2nd String Backup (Real Player: Tacario Davis)
{ num: 24, name: 'Trevor Davis',
  pos: 'CB',
  ovr: 76,
  arch: 'Physical Boundary Back',
  role: 'Nickel CB Rotation',
  age: 22,
  birthday: '2004-03-12',
  college: 'Arizona',
  height: 76, // 6'4"
  weight: 195,
  experience_years: 0,
  clutch_factor: 74,
  draftYear: 2026,
  draftTeam: 'CIN',
  draftRound: 3,
  draftPick: 80,
  spd: 91, acc: 92, agi: 88, str: 70, awr: 70, sta: 87, inj: 92,
  cat: 70, rte: 25, spectacularCatch: 74, jump: 90, changeOfDirection: 86, playRecognition: 70, bsv: 65,
  tak: 68, psr: 10, cov: 76, hitPower: 65, zoneCoverage: 74, manCoverage: 77, press: 78,
  potential: 88,
  contract: {
    totalValue: 4.6, incentiveCap: 4.9, yearsRemaining: 4, expiryYear: 2030,
    noTradeClause: false, rollingGuarantee: 1.15,
    annualBreakdown: [ { year: 2026, cash: 1.15 } ]
  },
  awards: []
},

// 🌟 position: 'CB' | 2nd String Backup (Real Player: Ja'Sir Taylor)
{ num: 29, name: 'Jason Taylor',
  pos: 'CB',
  ovr: 74,
  arch: 'Zone Coverer',
  role: 'Cornerback Depth',
  age: 27,
  birthday: '1999-01-08',
  college: 'Wake Forest',
  height: 70, // 5'10"
  weight: 185,
  experience_years: 4,
  clutch_factor: 72,
  draftYear: 2022,
  draftTeam: 'LAC',
  draftRound: 6,
  draftPick: 214,
  spd: 90, acc: 91, agi: 89, str: 60, awr: 75, sta: 86, inj: 85,
  cat: 68, changeOfDirection: 88, playRecognition: 75,
  tak: 62, psr: 10, cov: 74, hitPower: 52, zoneCoverage: 76, manCoverage: 71, press: 68,
  potential: 76,
  contract: {
    totalValue: 1.08, incentiveCap: 1.15, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.0,
    annualBreakdown: [ { year: 2026, cash: 1.08 } ]
  },
  awards: []
},

// 🌟 position: 'CB' | 3rd String Depth (Real Player: Jalen Davis)
{ num: 35, name: 'Jared Davis',
  pos: 'CB',
  ovr: 72,
  arch: 'Zone Coverer',
  role: 'Reserve Cornerback',
  age: 29,
  birthday: '1996-02-02',
  college: 'Utah State',
  height: 70, // 5'10"
  weight: 185,
  experience_years: 6,
  clutch_factor: 70,
  draftYear: 2018,
  draftTeam: 'MIA',
  draftRound: 7,
  draftPick: 256,
  spd: 88, acc: 89, agi: 87, str: 58, awr: 74, sta: 84, inj: 89,
  playRecognition: 73, tak: 60, cov: 71, zoneCoverage: 73, manCoverage: 68,
  potential: 72,
  contract: {
    totalValue: 1.05, incentiveCap: 1.15, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.0,
    annualBreakdown: [ { year: 2026, cash: 1.05 } ]
  },
  awards: []
},

// 🌟 position: 'CB' | 3rd String Depth (Real Player: DJ Ivey)
{ num: 38, name: 'Donovan Ivey',
  pos: 'CB',
  ovr: 70,
  arch: 'Man Specialist',
  role: 'Reserve Cornerback',
  age: 26,
  birthday: '2000-02-25',
  college: 'Miami',
  height: 73, // 6'1"
  weight: 192,
  experience_years: 3,
  clutch_factor: 68,
  draftYear: 2023,
  draftTeam: 'CIN',
  draftRound: 7,
  draftPick: 246,
  spd: 89, acc: 90, agi: 86, str: 64, awr: 70, sta: 83, inj: 82,
  playRecognition: 68, tak: 63, cov: 69, zoneCoverage: 67, manCoverage: 72, press: 73,
  potential: 74,
  contract: {
    totalValue: 0.98, incentiveCap: 1.05, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.0,
    annualBreakdown: [ { year: 2026, cash: 0.98 } ]
  },
  awards: []
},
// 🌟 position: 'S' | Starter (Real Player: Bryan Cook)
{
  num: 22,
  name: 'Brayden Cook',
  pos: 'SS',
  ovr: 83,
  arch: 'Run-Stuffing Safety',
  role: 'Starting Strong Safety',
  age: 26,
  birthday: '1999-09-07',
  college: 'Cincinnati',
  height: 73, // 6'1"
  weight: 206,
  experience_years: 4,
  clutch_factor: 82,
  draftYear: 2022,
  draftTeam: 'KC',
  draftRound: 2,
  draftPick: 62,spd: 88, acc: 90, agi: 87, str: 74, awr: 84, sta: 91, inj: 89,cat: 74, spectacularCatch: 66, jump: 85, playRecognition: 85,tak: 82, psr: 15, cov: 81, hitPower: 84, zoneCoverage: 80, manCoverage: 74, press: 62,potential: 86,contract: {totalValue: 10.5, incentiveCap: 11.5, yearsRemaining: 2, expiryYear: 2028,noTradeClause: false, rollingGuarantee: 4.5,annualBreakdown: [ { year: 2026, cash: 3.2 } ]},awards: [ { icon: "🏆", label: "WORLD CHAMPION x2", desc: "Super Bowl Rings", year: 2024 } ]},
      // 🌟 position: 'S' | Starter (Real Player: Jordan Battle)
      {num: 27,name: 'Jared Battle',pos: 'FS',ovr: 82,arch: 'Coverage Safety',role: 'Starting Free Safety',age: 25,birthday: '2000-12-14',college: 'Alabama',height: 73, weight: 206,experience_years: 3,clutch_factor: 80,draftYear: 2023,draftTeam: 'CIN',draftRound: 3,draftPick: 95,spd: 87, acc: 89, agi: 88, str: 72, awr: 83, sta: 90, inj: 90,cat: 76, spectacularCatch: 70, jump: 86, playRecognition: 83,tak: 77, psr: 12, cov: 82, hitPower: 75, zoneCoverage: 84, manCoverage: 75, press: 65,potential: 87,contract: {totalValue: 5.3, incentiveCap: 5.7, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 1.2,annualBreakdown: [ { year: 2026, cash: 1.41 } ]},awards: []},
      // 🌟 position: 'S' | 2nd String Backup (Real Player: Kyle Dugger)
      {num: 21,name: 'Kyler Douglas',pos: 'SS',ovr: 81,arch: 'Run-Stuffing Safety',role: 'Safety Safety Depth',age: 30,birthday: '1996-03-22',college: 'Lenoir-Rhyne',height: 74, weight: 222,experience_years: 6,clutch_factor: 83,draftYear: 2020,draftTeam: 'NE',draftRound: 2,draftPick: 37,spd: 87, acc: 88, agi: 85, str: 80, awr: 82, sta: 88, inj: 86,playRecognition: 84, tak: 81, psr: 20, cov: 78, hitPower: 86, zoneCoverage: 76, manCoverage: 72, press: 60,potential: 81,contract: {totalValue: 1.26, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 1.26,annualBreakdown: [ { year: 2026, cash: 1.26 } ]},awards: []},
      // 🌟 position: 'S' | 3rd String Depth (Real Player: PJ Jules)
      {num: 31,name: 'Perry Jules',pos: 'FS',ovr: 68,arch: 'Coverage Safety',role: 'Reserve Safety',age: 24,birthday: '2001-10-11',college: 'Southern Illinois',height: 71, weight: 195,experience_years: 2,clutch_factor: 66,draftYear: 2024,draftTeam: 'CIN',draftRound: 7,draftPick: 252,spd: 86, acc: 88, agi: 84, str: 65, awr: 68, sta: 84, inj: 85,playRecognition: 68, tak: 70, cov: 69, zoneCoverage: 71, manCoverage: 62,potential: 73,contract: {totalValue: 0.88, incentiveCap: 0.95, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 0.0,annualBreakdown: [ { year: 2026, cash: 0.88 } ]},awards: []},
      { num: 2, name:'E. McPherson',   pos:'K',   ovr:84, age: 29, experience_years: 7, arch:'Power Leg',      str:90, awr:82 },
      { num: 8, name:'B. Robbins',     pos:'P',   ovr:78, age: 29, experience_years: 7, arch:'Directional',    str:84, awr:78 },
    ],
  },
  CLE: {
    abbr: 'CLE', team: 'Cleveland B',
    coaching: { hc: 'Kevin Stefanski', off: 'West Coast', def: 'Hybrid', fourthDownAggression: 74, tempo: 'Average', notes: 'Heavy 12-personnel run game when healthy' },
    players: [
      { num: 12, name: 'Sterling Sanders', pos: 'QB', ovr: 82, arch: 'Gunslinger', role: 'Developing Starting QB', age: 24, birthday: '2002-02-07', college: 'Colorado', height: 74, weight: 212, experience_years: 1, clutch_factor: 84, draftYear: 2025, draftTeam: 'CLE', draftRound: 5, draftPick: 144, spd: 78, acc: 80, agi: 76, str: 68, awr: 88, sta: 86, inj: 88, thp: 90, tha: 86, throwOnRun: 82, throwUnderPressure: 80, breakSack: 74, playAction: 84, skinTone: 2, faceIdx: 3, hairIdx: 2, hairColor: 'black', tend: ['aggressive_deep', 'pocket_passer', 'play_action'], potential: 88, contract: { totalValue: 4.6, incentiveCap: 4.6, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, fullyGuaranteed: 4.6, rollingGuarantee: 4.6, signingBonus: 0.45, managementCamp: '2025 fifth-round rookie scale. Four-year $4.6M fully guaranteed. Signing bonus $0.45M.', annualBreakdown: [ { year: 2026, cash: 1.05, guaranteedCash: 1.05 }, { year: 2027, cash: 1.16, guaranteedCash: 1.16 }, { year: 2028, cash: 1.27, guaranteedCash: 1.27 } ] }, awards: [] },
      { num: 4, name: 'Dominic Wells', pos: 'QB', ovr: 78, arch: 'Mobile Passer', role: 'Veteran Starting QB', age: 30, birthday: '1995-09-14', college: 'Clemson', height: 74, weight: 223, experience_years: 9, clutch_factor: 76, draftYear: 2017, draftTeam: 'HOU', draftRound: 1, draftPick: 12, spd: 82, acc: 84, agi: 83, str: 72, awr: 76, sta: 80, inj: 68, thp: 90, tha: 78, throwOnRun: 84, throwUnderPressure: 74, breakSack: 80, playAction: 80, juke: 78, breakTackle: 72, elusiveness: 76, ballCarrying: 74, bsv: 70, skinTone: 2, faceIdx: 4, hairIdx: 2, hairColor: 'black', tend: ['scramble_often', 'aggressive_deep', 'throw_on_run'], potential: 78, contract: { totalValue: 230.0, incentiveCap: 230.0, yearsRemaining: 1, expiryYear: 2026, noTradeClause: true, fullyGuaranteed: 230.0, rollingGuarantee: 46.0, signingBonus: 126.4, managementCamp: 'Cash $46M each year 2022-26 (fully paid through 2025; 2026 current). 100% guaranteed $230M. Cut in 2026: $126.4M dead cap. Post-June 1 2027 release splits $86.2M dead into 2027 $34.6M and 2028 $51.6M void years.', annualBreakdown: [ { year: 2026, cash: 46.0, guaranteedCash: 46.0 } ] }, awards: [ { icon: '🏆', label: 'PRO BOWL SELECTION', desc: '2017, 2018, 2020', year: 2020 }, { icon: '🏆', label: 'PRO BOWL SELECTION', desc: 'Second selection', year: 2018 }, { icon: '🏆', label: 'PRO BOWL SELECTION', desc: 'Rookie-year selection', year: 2017 } ] },
      
      { num: 10, name: 'Quinn Jarvis', pos: 'RB', ovr: 84, arch: 'Power', role: 'Starting Feature Back', age: 22, birthday: '2003-10-29', college: 'Ohio State', height: 71, weight: 221, experience_years: 1, clutch_factor: 82, draftYear: 2025, draftTeam: 'CLE', draftRound: 2, draftPick: 36, spd: 88, acc: 90, agi: 84, str: 86, awr: 78, sta: 88, inj: 86, juke: 80, breakTackle: 88, stiffArm: 84, elusiveness: 76, changeOfDirection: 84, ballCarrying: 86, bsv: 82, cat: 72, rte: 62, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tend: ['break_tackles', 'patient_runner', 'north_south'], potential: 90, contract: { totalValue: 11.4, incentiveCap: 11.4, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, fullyGuaranteed: 11.4, rollingGuarantee: 11.4, signingBonus: 4.93, managementCamp: '2025 second-round scale. Four-year $11.4M fully guaranteed.', annualBreakdown: [ { year: 2026, cash: 1.36, guaranteedCash: 1.36 }, { year: 2027, cash: 1.88, guaranteedCash: 1.88 }, { year: 2028, cash: 2.39, guaranteedCash: 2.39 } ] }, awards: [] },
      { num: 25, name: 'Rowan Hayes', pos: 'RB', ovr: 76, arch: 'Power', role: 'Committee Back', age: 24, birthday: '2002-06-08', college: 'South Carolina', height: 72, weight: 217, experience_years: 1, clutch_factor: 74, draftYear: 2025, draftTeam: 'CLE', draftRound: 6, draftPick: 198, spd: 86, acc: 88, agi: 82, str: 82, awr: 72, sta: 84, inj: 84, juke: 76, breakTackle: 80, elusiveness: 74, ballCarrying: 80, bsv: 76, cat: 68, skinTone: 2, faceIdx: 8, hairIdx: 2, hairColor: 'black', tend: ['break_tackles', 'between_tackles'], potential: 82, contract: { totalValue: 4.3, incentiveCap: 4.5, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, fullyGuaranteed: 0.8, rollingGuarantee: 0.4, signingBonus: 0.22, annualBreakdown: [ { year: 2026, cash: 1.03, guaranteedCash: 0.2 }, { year: 2027, cash: 1.08 }, { year: 2028, cash: 1.15 } ] }, awards: [] },
      { num: 38, name: 'Julian Mack', pos: 'RB', ovr: 74, arch: 'Elusive', role: 'Change-of-Pace Back', age: 25, birthday: '2000-07-30', college: 'Notre Dame', height: 67, weight: 187, experience_years: 3, clutch_factor: 76, draftYear: 2023, draftTeam: 'DEN', draftRound: 7, draftPick: 241, spd: 90, acc: 92, agi: 90, str: 64, awr: 74, sta: 82, inj: 86, juke: 88, breakTackle: 68, elusiveness: 90, changeOfDirection: 91, ballCarrying: 74, bsv: 70, cat: 72, skinTone: 2, faceIdx: 9, hairIdx: 1, hairColor: 'black', tend: ['home_run_hitter', 'pass_catcher', 'cutback'], potential: 76, contract: { totalValue: 3.1, incentiveCap: 3.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.6, signingBonus: 0.15, annualBreakdown: [ { year: 2026, cash: 1.2, guaranteedCash: 0.4 } ] }, awards: [] },
      { num: 3, name: 'Jared Jewel', pos: 'WR', ovr: 84, arch: 'Route Technician', role: 'Starting Outside Receiver', age: 27, birthday: '1999-04-17', college: 'Alabama', height: 73, weight: 195, experience_years: 6, clutch_factor: 82, draftYear: 2020, draftTeam: 'DEN', draftRound: 1, draftPick: 15, spd: 90, acc: 91, agi: 90, str: 62, awr: 84, sta: 88, inj: 86, cat: 84, rte: 90, catchingTraffic: 80, spectacularCatch: 82, release: 86, jump: 84, juke: 82, elusiveness: 80, changeOfDirection: 88, ballCarrying: 78, bsv: 74, skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black', tend: ['crisp_routes', 'yac_threat', 'loves_medium_shots'], potential: 84, contract: { totalValue: 52.5, incentiveCap: 58.0, yearsRemaining: 2, expiryYear: 2027, noTradeClause: false, fullyGuaranteed: 32.0, rollingGuarantee: 17.5, signingBonus: 13.0, annualBreakdown: [ { year: 2026, cash: 17.5, guaranteedCash: 17.5 }, { year: 2027, cash: 19.0, guaranteedCash: 8.0 } ] }, awards: [] },
      { num: 13, name: 'Kane Compton', pos: 'WR', ovr: 76, arch: 'Slot', role: 'Rookie Slot Receiver', age: 22, birthday: '2004-03-11', college: 'NC State', height: 71, weight: 190, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'CLE', draftRound: 3, draftPick: 78, spd: 90, acc: 91, agi: 89, str: 58, awr: 72, sta: 84, inj: 90, cat: 78, rte: 80, catchingTraffic: 72, release: 80, jump: 78, skinTone: 2, faceIdx: 7, hairIdx: 1, hairColor: 'black', tend: ['slot_separator', 'yac_threat'], potential: 84, contract: { totalValue: 6.4, incentiveCap: 6.8, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, fullyGuaranteed: 3.1, signingBonus: 1.4, annualBreakdown: [ { year: 2026, cash: 1.35, guaranteedCash: 1.35 }, { year: 2027, cash: 1.52 }, { year: 2028, cash: 1.68 }, { year: 2029, cash: 1.85 } ] }, awards: [] },
      { num: 9, name: 'Darren Benton', pos: 'WR', ovr: 77, arch: 'Possession', role: 'Boundary Target', age: 23, birthday: '2003-11-27', college: 'Washington', height: 76, weight: 209, experience_years: 0, clutch_factor: 73, draftYear: 2026, draftTeam: 'CLE', draftRound: 4, draftPick: 112, spd: 86, acc: 87, agi: 82, str: 70, awr: 70, sta: 84, inj: 88, cat: 80, rte: 76, catchingTraffic: 78, spectacularCatch: 80, jump: 86, skinTone: 2, faceIdx: 10, hairIdx: 2, hairColor: 'black', tend: ['contested_catch', 'red_zone_target'], potential: 83, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, fullyGuaranteed: 1.8, signingBonus: 0.85, annualBreakdown: [ { year: 2026, cash: 1.12, guaranteedCash: 1.12 }, { year: 2027, cash: 1.25 }, { year: 2028, cash: 1.38 }, { year: 2029, cash: 1.45 } ] }, awards: [] },
      { num: 16, name: 'Isaac Briggs', pos: 'WR', ovr: 74, arch: 'Deep Threat', role: 'Vertical Specialist', age: 23, birthday: '2004-03-13', college: 'Texas', height: 71, weight: 180, experience_years: 1, clutch_factor: 72, draftYear: 2025, draftTeam: 'CLE', draftRound: 3, draftPick: 85, spd: 93, acc: 94, agi: 90, str: 54, awr: 70, sta: 82, inj: 84, cat: 74, rte: 76, release: 82, jump: 80, skinTone: 2, faceIdx: 12, hairIdx: 1, hairColor: 'black', tend: ['deep_threat', 'go_route'], potential: 84, contract: { totalValue: 6.1, incentiveCap: 6.4, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, fullyGuaranteed: 2.4, signingBonus: 1.15, annualBreakdown: [ { year: 2026, cash: 1.28, guaranteedCash: 0.8 }, { year: 2027, cash: 1.45 }, { year: 2028, cash: 1.62 } ] }, awards: [] },
      { num: 15, name: 'Marcus Cole', pos: 'WR', ovr: 72, arch: 'Slot', role: 'YAC Depth Receiver', age: 25, birthday: '2001-09-21', college: 'Western Kentucky', height: 71, weight: 215, experience_years: 2, clutch_factor: 70, draftYear: 2024, draftTeam: 'NYJ', draftRound: 3, draftPick: 65, spd: 90, acc: 91, agi: 86, str: 72, awr: 70, sta: 82, inj: 80, cat: 74, rte: 72, catchingTraffic: 70, juke: 80, elusiveness: 82, ballCarrying: 76, skinTone: 2, faceIdx: 11, hairIdx: 2, hairColor: 'black', tend: ['yac_threat', 'screen_game'], potential: 76, contract: { totalValue: 2.1, incentiveCap: 2.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.3, signingBonus: 0.12, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },
      { num: 18, name: 'Tyson Walsh', pos: 'WR', ovr: 71, arch: 'Possession', role: 'Special Teams Receiver', age: 27, birthday: '1999-05-13', college: 'Oklahoma State', height: 71, weight: 202, experience_years: 5, clutch_factor: 74, draftYear: 2021, draftTeam: 'BAL', draftRound: 4, draftPick: 131, spd: 88, acc: 88, agi: 84, str: 64, awr: 76, sta: 84, inj: 82, cat: 74, rte: 74, catchingTraffic: 72, skinTone: 2, faceIdx: 14, hairIdx: 1, hairColor: 'black', tend: ['special_teams', 'block_in_space'], potential: 71, contract: { totalValue: 2.4, incentiveCap: 2.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 1.35 } ] }, awards: [] },
      { num: 11, name: 'C. Tillman', pos: 'WR', ovr: 74, age: 24, experience_years: 2, arch: 'Possession', spd: 84, cat: 84, rte: 74 },
      { num: 44, name: 'Harold Famile', pos: 'TE', ovr: 79, arch: 'Receiving', role: 'Starting Tight End', age: 23, birthday: '2004-07-20', college: 'Bowling Green', height: 76, weight: 241, experience_years: 1, clutch_factor: 78, draftYear: 2025, draftTeam: 'CLE', draftRound: 3, draftPick: 67, spd: 82, acc: 84, agi: 78, str: 78, awr: 76, sta: 86, inj: 88, cat: 82, rte: 80, catchingTraffic: 80, spectacularCatch: 78, blk: 72, leadBlocking: 70, impactBlocking: 74, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tend: ['yac_threat', 'red_zone_target', 'seam_threat'], potential: 86, contract: { totalValue: 6.8, incentiveCap: 7.2, yearsRemaining: 3, expiryYear: 2028, noTradeClause: false, fullyGuaranteed: 3.4, signingBonus: 1.55, annualBreakdown: [ { year: 2026, cash: 1.42, guaranteedCash: 1.42 }, { year: 2027, cash: 1.68 }, { year: 2028, cash: 1.94 } ] }, awards: [] },
      { num:73, name:'J. Wills Jr.',   pos:'LT',  ovr:78, age: 26, experience_years: 4, arch:'Pass Protector', str:84, awr:78 },
      { num:76, name:'J. Bitonio',     pos:'LG',  ovr:90, age: 28, experience_years: 6, arch:'Run Blocker',    str:90, awr:92, tend:['pull_blocker','anchor'] },
      { num:55, name:'E. Pocic',       pos:'C',   ovr:80, age: 26, experience_years: 4, arch:'Pass Protector', str:80, awr:84 },
      { num:78, name:'W. Teller',      pos:'RG',  ovr:88, age: 28, experience_years: 6, arch:'Run Blocker',    str:96, awr:84, tend:['pull_blocker','bull_rush'] },
      { num:79, name:'J. Conklin',     pos:'RT',  ovr:84, age: 25, experience_years: 3, arch:'Pass Protector', str:88, awr:86, tend:['anchor'] },
      { num:99, name:'D. Tomlinson',   pos:'DT',  ovr:78, age: 29, experience_years: 7, arch:'Run Stopper',    str:90, tak:84, tend:['two_gap'] },
      { num:91, name:'M. Smith',       pos:'DT',  ovr:74, age: 26, experience_years: 4, arch:'Pass Rusher',    str:84, psr:80 },
      { num:49, name:'Cole Schweser',  pos:'OLB',  ovr:85, age: 23, experience_years: 1, arch:'Pass Rusher',    spd:84, str:84, psr:88, awr:84,tak:88,},
      { num: 8, name: 'Jerry Verse', pos: 'LE', ovr: 89, arch: 'Pass Rusher', role: 'Franchise Edge Rusher', age: 25, birthday: '2000-11-04', college: 'Florida State', height: 76, weight: 265, experience_years: 2, clutch_factor: 88, draftYear: 2024, draftTeam: 'LAR', draftRound: 1, draftPick: 19, spd: 88, acc: 91, agi: 86, str: 88, awr: 84, sta: 90, inj: 90, psr: 92, tak: 84, powerMoves: 86, finesseMoves: 91, playRecognition: 84, hitPower: 88, zoneCoverage: 28, manCoverage: 22, press: 12, pbp: 62, rbp: 58, skinTone: 2, faceIdx: 8, hairIdx: 2, hairColor: 'black', tend: ['edge_speed', 'finesse_rush', 'bull_rush'], potential: 94, contract: { totalValue: 15.13, incentiveCap: 15.13, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, fullyGuaranteed: 15.13, rollingGuarantee: 5.03, signingBonus: 7.83, managementCamp: '2024 first-round rookie scale. Acquired from LAR in 2026. Four-year $15.13M fully guaranteed. 2026 cash $2.17M. 2027 cash $2.86M. UFA after 2027.', annualBreakdown: [ { year: 2026, cash: 2.17, guaranteedCash: 2.17 }, { year: 2027, cash: 2.86, guaranteedCash: 2.86 } ] }, awards: [ { icon: '🏆', label: 'DEFENSIVE ROOKIE OF THE YEAR', desc: '2024 campaign', year: 2024 }, { icon: '🏆', label: 'PRO BOWL SELECTION', desc: '2024, 2025', year: 2025 }, { icon: '🏆', label: 'PRO BOWL SELECTION', desc: 'Rookie-year selection', year: 2024 } ] },
      { num:90, name:'J. Smith',       pos:'RE',  ovr:88, age: 31, experience_years: 9, arch:'Pass Rusher',    spd:88, str:88, psr:90, awr:84, tend:['edge_speed'] },
      { num:53, name:'J. Owusu-Koramoah',pos:'MLB',ovr:86, age: 29, experience_years: 7,arch:'Hybrid',         spd:90, tak:84, cov:88, awr:84, tend:['zone_drop','blitz_threat'] },
      { num:41, name:'J. Hall',        pos:'OLB', ovr:74, age: 26, experience_years: 4, arch:'Run Stopper',    spd:80, tak:84 },
      { num:24, name:'Donovan Ward ',  pos:'CB',  ovr:84, age: 27, experience_years: 5, arch:'Hybrid',         spd:90, cov:88, awr:82, tend:['press_man'] },
      { num:21, name:'M. Newsome',     pos:'CB',  ovr:78, age: 27, experience_years: 5, arch:'Hybrid',         spd:88, cov:80, awr:78 },
      { num: 33, name:'J. Hawkins',     pos:'FS',  ovr:80, age: 27, experience_years: 5, arch:'Ball Hawk',      spd:86, cov:86, awr:82 },
      { num:23, name:'G. Delpit',      pos:'SS',  ovr:80, age: 29, experience_years: 7, arch:'Hybrid',         spd:84, tak:84, cov:80, awr:82 },
      { num: 7, name:'D. Hopkins',     pos:'K',   ovr:80, age: 29, experience_years: 7, arch:'Accuracy',       str:78, awr:84 },
      { num: 2, name:'C. Gillan',      pos:'P',   ovr:78, age: 30, experience_years: 8, arch:'Power Leg',      str:86, awr:78 },
    ],
  },
  PIT: {
    abbr: 'PIT', team: 'Ironhawks',
    coaching: { hc: 'Mike McCarthy', off: 'Run Heavy', def: 'Blitz Heavy', fourthDownAggression: 70, tempo: 'Average', notes: 'Trench-based identity, exotic pressures from Watt' },
    players: [
      // ==================== QUARTERBACKS ====================
      // Real Player: Mason Rudolph (Veteran Starting Pocket Passer & Deep-Shot Distributor)
      { num: 2, name: 'Marcus Rutherford', pos: 'QB', ovr: 78, arch: 'Pocket Passer', role: 'Starting Quarterback', age: 31, birthday: '1995-07-17', college: 'Oklahoma State', height: 77, weight: 235, experience_years: 9, clutch_factor: 81, draftYear: 2018, draftTeam: 'PIT', draftRound: 3, draftPick: 76, spd: 68, acc: 72, agi: 68, str: 74, awr: 82, sta: 86, inj: 88, thp: 87, tha: 81, throwOnRun: 72, throwUnderPressure: 77, breakSack: 68, playAction: 83, juke: 46, breakTackle: 52, elusiveness: 50, changeOfDirection: 66, ballCarrying: 72, bsv: 70, skinTone: 0, faceIdx: 3, hairIdx: 2, hairColor: 'brown', tendencies: { QB: { pocketPresence: 77, pocketPatience: 82, pocketMovement: 66, pressureEscape: 48, scrambleFrequency: 18, throwOnRun: 64, aggression: 79, riskTaking: 72, conservativePlay: 56, checkdownFrequency: 66, throwawayFrequency: 64, adaptiveDecisionMaking: 79, deepPassFrequency: 83, mediumPassFrequency: 81, shortPassFrequency: 76, contestedThrowFrequency: 82, redZoneAggression: 78, playActionFrequency: 84, rpoKeepFrequency: 12, quickReleasePreference: 74, offPlatformPreference: 56, designedRunFrequency: 10, clutchAggression: 81, turnoverAvoidance: 68, pressureDecisionMaking: 74, highVariancePreference: 66 } }, potential: 78, contract: { totalValue: 8.0, incentiveCap: 9.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 4.0 } ] }, awards: []
      },
      // Real Player: Drew Allar (2026 Rookie High-Upside Cannon-Armed Field General out of Penn State)
      { num: 15, name: 'Dorian Aldridge', pos: 'QB', ovr: 77, arch: 'Field General', role: 'Rookie Franchise Prospect QB', age: 22, birthday: '2004-03-08', college: 'Penn State', height: 77, weight: 235, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'PIT', draftRound: 1, draftPick: 21, spd: 75, acc: 79, agi: 75, str: 80, awr: 74, sta: 91, inj: 92, thp: 94, tha: 81, throwOnRun: 82, throwUnderPressure: 76, breakSack: 78, playAction: 84, juke: 58, breakTackle: 66, elusiveness: 60, changeOfDirection: 72, ballCarrying: 75, bsv: 74, skinTone: 0, faceIdx: 2, hairIdx: 1, hairColor: 'brown', tendencies: { QB: { pocketPresence: 78, pocketPatience: 81, pocketMovement: 76, pressureEscape: 68, scrambleFrequency: 34, throwOnRun: 80, aggression: 80, riskTaking: 56, conservativePlay: 68, checkdownFrequency: 72, throwawayFrequency: 66, adaptiveDecisionMaking: 77, deepPassFrequency: 82, mediumPassFrequency: 85, shortPassFrequency: 80, contestedThrowFrequency: 76, redZoneAggression: 82, playActionFrequency: 86, rpoKeepFrequency: 24, quickReleasePreference: 78, offPlatformPreference: 79, designedRunFrequency: 20, clutchAggression: 80, turnoverAvoidance: 82, pressureDecisionMaking: 75, highVariancePreference: 48 } }, potential: 90, contract: { totalValue: 16.2, incentiveCap: 16.2, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 16.2, annualBreakdown: [ { year: 2026, cash: 2.95 }, { year: 2027, cash: 3.68 }, { year: 2028, cash: 4.42 }, { year: 2029, cash: 5.15 } ] }, awards: []
      },
      // Real Player: Will Howard (Physical Dual-Threat Pocket & RPO Backup out of Ohio State)
      { num: 18, name: 'Weston Holloway', pos: 'QB', ovr: 74, arch: 'Dual Threat', role: 'Developmental / RPO Backup QB', age: 25, birthday: '2001-09-24', college: 'Ohio State', height: 76, weight: 236, experience_years: 1, clutch_factor: 78, draftYear: 2025, draftTeam: 'PIT', draftRound: 6, draftPick: 185, spd: 80, acc: 83, agi: 78, str: 82, awr: 74, sta: 88, inj: 90, thp: 86, tha: 78, throwOnRun: 81, throwUnderPressure: 74, breakSack: 80, playAction: 84, juke: 64, breakTackle: 72, elusiveness: 66, changeOfDirection: 75, ballCarrying: 78, bsv: 76, skinTone: 0, faceIdx: 5, hairIdx: 3, hairColor: 'brown', tendencies: { QB: { pocketPresence: 73, pocketPatience: 75, pocketMovement: 74, pressureEscape: 72, scrambleFrequency: 56, throwOnRun: 80, aggression: 74, riskTaking: 64, conservativePlay: 60, checkdownFrequency: 72, throwawayFrequency: 58, adaptiveDecisionMaking: 75, deepPassFrequency: 70, mediumPassFrequency: 82, shortPassFrequency: 84, contestedThrowFrequency: 70, redZoneAggression: 82, playActionFrequency: 85, rpoKeepFrequency: 76, quickReleasePreference: 78, offPlatformPreference: 68, designedRunFrequency: 64, clutchAggression: 78, turnoverAvoidance: 70, pressureDecisionMaking: 72, highVariancePreference: 56 } }, potential: 82, contract: { totalValue: 4.28, incentiveCap: 4.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.08 }, { year: 2028, cash: 1.18 } ] }, awards: [ { icon: "🏆", label: "NATIONAL CHAMPION", desc: "2024 College Football Playoff Champion QB", year: 2024 } ]
      },
      // ==================== RUNNING BACKS ====================
      // Real Player: Jaylen Warren (Explosive Pass-Protecting & Tackle-Breaking Co-Starter)
      { num: 30, name: 'Julian Whitaker', pos: 'RB', ovr: 83, arch: 'Workhorse Power', role: 'Starting Running Back', age: 28, birthday: '1998-11-01', college: 'Oklahoma State', height: 68, weight: 215, experience_years: 5, clutch_factor: 85, draftYear: 2022, draftTeam: 'PIT', draftRound: 7, draftPick: 256, spd: 89, acc: 92, agi: 89, str: 84, awr: 84, sta: 91, inj: 89, cat: 82, rte: 76, catchingTraffic: 75, release: 70, jump: 82, juke: 85, breakTackle: 90, stiffArm: 86, elusiveness: 82, changeOfDirection: 88, ballCarrying: 85, bsv: 84, skinTone: 2, faceIdx: 3, hairIdx: 3, hairColor: 'black', tendencies: { RB: { patience: 76, downhillRunning: 92, cutbackFrequency: 82, outsideRunPreference: 74, insideRunPreference: 88, bounceOutsideFrequency: 64, tackleBreaking: 92, fallForwardPreference: 93, contactAvoidance: 36, spinMoveFrequency: 58, jukeFrequency: 82, stiffArmFrequency: 84, homeRunSeeking: 78, conservativeBallSecurity: 85, openFieldAggression: 90, routeRunningFrequency: 84, checkdownTargetPreference: 86, passProtectionPreference: 94, blitzPickupAggression: 95, shortYardagePreference: 88, goalLineAggression: 89, thirdDownUsagePreference: 90 } }, potential: 85, contract: { totalValue: 18.0, incentiveCap: 20.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 9.5, annualBreakdown: [ { year: 2026, cash: 6.0 }, { year: 2027, cash: 6.0 } ] }, awards: []
      },
      // Real Player: Rico Dowdle (Physical One-Cut Workhorse & Reliable Receiving Back)
      { num: 23, name: 'Roderick Dalton', pos: 'RB', ovr: 81, arch: 'Workhorse Power', role: 'Co-Starter / Rotational Feature Back', age: 28, birthday: '1998-06-14', college: 'South Carolina', height: 71, weight: 215, experience_years: 7, clutch_factor: 82, draftYear: 2020, draftTeam: 'DAL', draftRound: 7, draftPick: 257, spd: 88, acc: 90, agi: 86, str: 83, awr: 83, sta: 89, inj: 86, cat: 78, rte: 72, catchingTraffic: 73, release: 67, jump: 83, juke: 82, breakTackle: 85, stiffArm: 83, elusiveness: 79, changeOfDirection: 84, ballCarrying: 84, bsv: 83, skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black', tendencies: { RB: { patience: 84, downhillRunning: 87, cutbackFrequency: 85, outsideRunPreference: 76, insideRunPreference: 86, bounceOutsideFrequency: 68, tackleBreaking: 85, fallForwardPreference: 87, contactAvoidance: 54, spinMoveFrequency: 60, jukeFrequency: 79, stiffArmFrequency: 81, homeRunSeeking: 74, conservativeBallSecurity: 86, openFieldAggression: 82, routeRunningFrequency: 78, checkdownTargetPreference: 81, passProtectionPreference: 82, blitzPickupAggression: 80, shortYardagePreference: 84, goalLineAggression: 85, thirdDownUsagePreference: 80 } }, potential: 81, contract: { totalValue: 9.5, incentiveCap: 11.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 4.75 } ] }, awards: []
      },
      // Real Player: Travis Homer (Elite Third-Down Pass Protector & Special Teams Captain)
      { num: 20, name: 'Trevor Holloway', pos: 'RB', ovr: 74, arch: 'Receiving', role: 'Third-Down & ST Ace Back', age: 28, birthday: '1998-08-07', college: 'Miami', height: 70, weight: 202, experience_years: 8, clutch_factor: 76, draftYear: 2019, draftTeam: 'SEA', draftRound: 6, draftPick: 204, spd: 89, acc: 90, agi: 87, str: 74, awr: 81, sta: 88, inj: 88, cat: 77, rte: 74, catchingTraffic: 71, release: 68, jump: 84, juke: 81, breakTackle: 71, stiffArm: 68, elusiveness: 80, changeOfDirection: 85, ballCarrying: 78, bsv: 77, skinTone: 2, faceIdx: 8, hairIdx: 1, hairColor: 'black', tendencies: { RB: { patience: 74, downhillRunning: 72, cutbackFrequency: 74, outsideRunPreference: 78, insideRunPreference: 66, bounceOutsideFrequency: 72, tackleBreaking: 68, fallForwardPreference: 70, contactAvoidance: 72, spinMoveFrequency: 60, jukeFrequency: 78, stiffArmFrequency: 64, homeRunSeeking: 74, conservativeBallSecurity: 88, openFieldAggression: 76, routeRunningFrequency: 84, checkdownTargetPreference: 86, passProtectionPreference: 92, blitzPickupAggression: 93, shortYardagePreference: 62, goalLineAggression: 64, thirdDownUsagePreference: 91 } }, potential: 74, contract: { totalValue: 2.2, incentiveCap: 2.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: []
      },
      // Real Player: Lew Nichols (Downhill Short-Yardage Bruiser Depth out of Central Michigan)
      { num: 34, name: 'Landon Norris', pos: 'RB', ovr: 72, arch: 'Power', role: 'Reserve Power & Short-Yardage Back', age: 25, birthday: '2001-08-02', college: 'Central Michigan', height: 70, weight: 222, experience_years: 3, clutch_factor: 72, draftYear: 2023, draftTeam: 'GB', draftRound: 7, draftPick: 235, spd: 84, acc: 86, agi: 79, str: 84, awr: 73, sta: 85, inj: 88, cat: 70, rte: 62, catchingTraffic: 66, release: 60, jump: 78, juke: 70, breakTackle: 81, stiffArm: 79, elusiveness: 65, changeOfDirection: 76, ballCarrying: 78, bsv: 76, skinTone: 2, faceIdx: 11, hairIdx: 4, hairColor: 'black', tendencies: { RB: { patience: 76, downhillRunning: 88, cutbackFrequency: 68, outsideRunPreference: 54, insideRunPreference: 89, bounceOutsideFrequency: 42, tackleBreaking: 83, fallForwardPreference: 86, contactAvoidance: 38, spinMoveFrequency: 44, jukeFrequency: 62, stiffArmFrequency: 80, homeRunSeeking: 52, conservativeBallSecurity: 82, openFieldAggression: 74, routeRunningFrequency: 60, checkdownTargetPreference: 65, passProtectionPreference: 76, blitzPickupAggression: 75, shortYardagePreference: 90, goalLineAggression: 89, thirdDownUsagePreference: 64 } }, potential: 76, contract: { totalValue: 1.85, incentiveCap: 2.05, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: []
      },
      // ==================== WIDE RECEIVERS ====================
      // Real Player: DK Metcalf (Physical Freaks-of-Nature Boundary Weapon - Modest 2026 Production Dip)
      { num: 4, name: 'Damon Mercer', pos: 'WR', ovr: 86, arch: 'Physical Threat', role: 'Franchise Primary Target', age: 28, birthday: '1997-12-14', college: 'Ole Miss', height: 76, weight: 235, experience_years: 8, clutch_factor: 85, draftYear: 2019, draftTeam: 'SEA', draftRound: 2, draftPick: 64, spd: 94, acc: 93, agi: 84, str: 91, awr: 84, sta: 92, inj: 91, cat: 84, rte: 81, catchingTraffic: 87, spectacularCatch: 88, release: 88, jump: 93, juke: 74, breakTackle: 91, stiffArm: 90, elusiveness: 72, changeOfDirection: 81, ballCarrying: 84, bsv: 80, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 79, releaseAggression: 90, separationSeeking: 84, deepRouteFrequency: 89, intermediateRouteFrequency: 85, shortRouteFrequency: 66, sidelineRoutePreference: 90, middleFieldRoutePreference: 72, contestedCatchFrequency: 91, spectacularCatchAttempts: 88, possessionCatchPreference: 74, aggressiveCatchAttempts: 92, backShoulderPreference: 86, jumpBallPreference: 93, yardsAfterCatchAggression: 90, tackleBreaking: 92, openFieldJukeFrequency: 62, openFieldSpeedPreference: 91, getOutOfBoundsPreference: 45, blockingEffort: 88, blockingAggression: 87, decoyRouteFrequency: 35, returnUsagePreference: 10 } }, potential: 87, contract: { totalValue: 132.0, incentiveCap: 150.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 60.0, annualBreakdown: [ { year: 2026, cash: 25.0 }, { year: 2027, cash: 26.5 }, { year: 2028, cash: 27.0 }, { year: 2029, cash: 28.0 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×2", desc: "Multi-Year Pro Bowl Physical Boundary Threat", year: 2023 } ]
      },
      // Real Player: Michael Pittman Jr. (Physical Chain-Mover & Toughness Possession Anchor)
      { num: 11, name: 'Marcus Paxton', pos: 'WR', ovr: 83, arch: 'Possession', role: 'Starting Boundary Target', age: 29, birthday: '1997-10-05', college: 'USC', height: 76, weight: 223, experience_years: 7, clutch_factor: 85, draftYear: 2020, draftTeam: 'IND', draftRound: 2, draftPick: 34, spd: 87, acc: 89, agi: 86, str: 81, awr: 87, sta: 91, inj: 89, cat: 87, rte: 85, catchingTraffic: 89, spectacularCatch: 83, release: 85, jump: 87, juke: 76, breakTackle: 85, stiffArm: 82, elusiveness: 75, changeOfDirection: 84, ballCarrying: 83, bsv: 81, skinTone: 2, faceIdx: 4, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 86, releaseAggression: 86, separationSeeking: 84, deepRouteFrequency: 68, intermediateRouteFrequency: 92, shortRouteFrequency: 86, sidelineRoutePreference: 82, middleFieldRoutePreference: 88, contestedCatchFrequency: 90, spectacularCatchAttempts: 82, possessionCatchPreference: 91, aggressiveCatchAttempts: 86, backShoulderPreference: 85, jumpBallPreference: 84, yardsAfterCatchAggression: 84, tackleBreaking: 86, openFieldJukeFrequency: 72, openFieldSpeedPreference: 76, getOutOfBoundsPreference: 55, blockingEffort: 90, blockingAggression: 88, decoyRouteFrequency: 35, returnUsagePreference: 10 } }, potential: 83, contract: { totalValue: 70.0, incentiveCap: 71.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 46.0, annualBreakdown: [ { year: 2026, cash: 23.0 } ] }, awards: []
      },
      // Real Player: Roman Wilson (Crisp Slot Separator & Vertical Speed Weapon)
      { num: 10, name: 'Roderick Whitaker', pos: 'WR', ovr: 79, arch: 'Slot Specialist', role: 'Starting Slot Receiver', age: 25, birthday: '2001-06-19', college: 'Michigan', height: 71, weight: 185, experience_years: 3, clutch_factor: 81, draftYear: 2024, draftTeam: 'PIT', draftRound: 3, draftPick: 84, spd: 93, acc: 94, agi: 92, str: 60, awr: 80, sta: 90, inj: 87, cat: 82, rte: 83, catchingTraffic: 78, spectacularCatch: 81, release: 80, jump: 85, juke: 86, breakTackle: 71, elusiveness: 88, changeOfDirection: 92, ballCarrying: 79, bsv: 78, skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 85, releaseAggression: 82, separationSeeking: 89, deepRouteFrequency: 82, intermediateRouteFrequency: 85, shortRouteFrequency: 88, sidelineRoutePreference: 76, middleFieldRoutePreference: 90, contestedCatchFrequency: 76, spectacularCatchAttempts: 80, possessionCatchPreference: 85, aggressiveCatchAttempts: 78, backShoulderPreference: 78, jumpBallPreference: 74, yardsAfterCatchAggression: 86, tackleBreaking: 70, openFieldJukeFrequency: 86, openFieldSpeedPreference: 90, getOutOfBoundsPreference: 60, blockingEffort: 84, blockingAggression: 80, decoyRouteFrequency: 40, returnUsagePreference: 45 } }, potential: 85, contract: { totalValue: 5.57, incentiveCap: 5.9, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.38, annualBreakdown: [ { year: 2026, cash: 1.28 }, { year: 2027, cash: 1.45 } ] }, awards: []
      },
      // Real Player: Germie Bernard (2026 Rookie All-Around YAC & Slot Playmaker out of Alabama)
      { num: 81, name: 'Gavin Bellamy', pos: 'WR', ovr: 78, arch: 'Slot Specialist', role: 'Rookie Rotational Playmaker', age: 22, birthday: '2003-12-03', college: 'Alabama', height: 73, weight: 204, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'PIT', draftRound: 2, draftPick: 53, spd: 90, acc: 92, agi: 91, str: 70, awr: 76, sta: 90, inj: 91, cat: 81, rte: 80, catchingTraffic: 79, spectacularCatch: 80, release: 78, jump: 84, juke: 86, breakTackle: 78, elusiveness: 87, changeOfDirection: 90, ballCarrying: 80, bsv: 79, skinTone: 2, faceIdx: 7, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 82, releaseAggression: 80, separationSeeking: 86, deepRouteFrequency: 74, intermediateRouteFrequency: 86, shortRouteFrequency: 88, sidelineRoutePreference: 78, middleFieldRoutePreference: 86, contestedCatchFrequency: 80, spectacularCatchAttempts: 79, possessionCatchPreference: 84, aggressiveCatchAttempts: 78, backShoulderPreference: 78, jumpBallPreference: 76, yardsAfterCatchAggression: 89, tackleBreaking: 79, openFieldJukeFrequency: 85, openFieldSpeedPreference: 86, getOutOfBoundsPreference: 58, blockingEffort: 80, blockingAggression: 76, decoyRouteFrequency: 35, returnUsagePreference: 65 } }, potential: 87, contract: { totalValue: 6.85, incentiveCap: 7.25, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 3.4, annualBreakdown: [ { year: 2026, cash: 1.42 }, { year: 2027, cash: 1.62 }, { year: 2028, cash: 1.81 }, { year: 2029, cash: 2.0 } ] }, awards: []
      },
      // Real Player: Kaden Wetjen (2026 Rookie All-American Return Specialist & Quick-Twitch Slot out of Iowa)
      { num: 19, name: 'Kyler Westfall', pos: 'WR', ovr: 73, arch: 'Slot Specialist', role: 'Kick/Punt Returner & Speed Slot', age: 23, birthday: '2002-10-14', college: 'Iowa', height: 70, weight: 196, experience_years: 0, clutch_factor: 77, draftYear: 2026, draftTeam: 'PIT', draftRound: 5, draftPick: 158, spd: 93, acc: 94, agi: 94, str: 56, awr: 74, sta: 89, inj: 91, cat: 75, rte: 74, catchingTraffic: 68, spectacularCatch: 72, release: 72, jump: 79, juke: 92, breakTackle: 68, elusiveness: 93, changeOfDirection: 95, ballCarrying: 79, bsv: 84, skinTone: 0, faceIdx: 9, hairIdx: 2, hairColor: 'brown', tendencies: { WR: { routePrecision: 76, releaseAggression: 74, separationSeeking: 85, deepRouteFrequency: 72, intermediateRouteFrequency: 74, shortRouteFrequency: 92, sidelineRoutePreference: 70, middleFieldRoutePreference: 88, contestedCatchFrequency: 62, spectacularCatchAttempts: 68, possessionCatchPreference: 82, aggressiveCatchAttempts: 64, backShoulderPreference: 66, jumpBallPreference: 56, yardsAfterCatchAggression: 93, tackleBreaking: 66, openFieldJukeFrequency: 93, openFieldSpeedPreference: 92, getOutOfBoundsPreference: 55, blockingEffort: 72, blockingAggression: 68, decoyRouteFrequency: 45, returnUsagePreference: 97 } }, potential: 81, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.96 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.08 }, { year: 2029, cash: 1.12 } ] }, awards: []
      },
      // Real Player: Cole Burgess (Blazing Linear Speed Depth & Special Teams Gunner out of SUNY Cortland)
      { num: 84, name: 'Caleb Bradshaw', pos: 'WR', ovr: 71, arch: 'Deep Threat', role: 'Reserve Speed & ST Depth', age: 25, birthday: '2001-04-11', college: 'SUNY Cortland', height: 73, weight: 193, experience_years: 2, clutch_factor: 71, draftYear: 2024, draftTeam: 'CIN', draftRound: 7, draftPick: 257, spd: 93, acc: 92, agi: 87, str: 60, awr: 71, sta: 86, inj: 89, cat: 73, rte: 70, catchingTraffic: 68, spectacularCatch: 74, release: 70, jump: 83, juke: 78, breakTackle: 66, elusiveness: 80, changeOfDirection: 85, ballCarrying: 73, bsv: 72, skinTone: 0, faceIdx: 12, hairIdx: 1, hairColor: 'light_brown', tendencies: { WR: { routePrecision: 70, releaseAggression: 73, separationSeeking: 78, deepRouteFrequency: 88, intermediateRouteFrequency: 72, shortRouteFrequency: 68, sidelineRoutePreference: 84, middleFieldRoutePreference: 66, contestedCatchFrequency: 68, spectacularCatchAttempts: 72, possessionCatchPreference: 74, aggressiveCatchAttempts: 72, backShoulderPreference: 70, jumpBallPreference: 72, yardsAfterCatchAggression: 80, tackleBreaking: 65, openFieldJukeFrequency: 76, openFieldSpeedPreference: 89, getOutOfBoundsPreference: 62, blockingEffort: 82, blockingAggression: 78, decoyRouteFrequency: 55, returnUsagePreference: 50 } }, potential: 75, contract: { totalValue: 1.85, incentiveCap: 2.05, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: []
      },
      // Real Player: Max Hurleman (Versatile Slot/RB Hybrid Utility & Core Special Teamer out of Notre Dame)
      { num: 86, name: 'Mason Holloway', pos: 'WR', ovr: 70, arch: 'Slot Specialist', role: 'Reserve Utility & ST Ace', age: 25, birthday: '2001-03-22', college: 'Notre Dame', height: 71, weight: 202, experience_years: 1, clutch_factor: 72, draftYear: 2025, draftTeam: 'PIT', draftRound: 7, draftPick: 256, spd: 87, acc: 89, agi: 88, str: 66, awr: 73, sta: 87, inj: 90, cat: 73, rte: 72, catchingTraffic: 70, spectacularCatch: 68, release: 69, jump: 78, juke: 80, breakTackle: 71, elusiveness: 81, changeOfDirection: 86, ballCarrying: 75, bsv: 74, skinTone: 0, faceIdx: 14, hairIdx: 2, hairColor: 'brown', tendencies: { WR: { routePrecision: 74, releaseAggression: 70, separationSeeking: 78, deepRouteFrequency: 56, intermediateRouteFrequency: 76, shortRouteFrequency: 90, sidelineRoutePreference: 68, middleFieldRoutePreference: 86, contestedCatchFrequency: 66, spectacularCatchAttempts: 65, possessionCatchPreference: 85, aggressiveCatchAttempts: 64, backShoulderPreference: 66, jumpBallPreference: 58, yardsAfterCatchAggression: 82, tackleBreaking: 70, openFieldJukeFrequency: 80, openFieldSpeedPreference: 78, getOutOfBoundsPreference: 65, blockingEffort: 88, blockingAggression: 85, decoyRouteFrequency: 50, returnUsagePreference: 60 } }, potential: 74, contract: { totalValue: 1.8, incentiveCap: 2.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.05, annualBreakdown: [ { year: 2026, cash: 0.88 }, { year: 2027, cash: 0.92 } ] }, awards: []
      },
      { num:88, name:'P. Freiermuth',  pos:'TE',  ovr:80, age: 28, experience_years: 6, arch:'Receiving',      spd:80, str:80, cat:86, rte:80, awr:84 },
      { num:74, name:'B. Jones',       pos:'LT',  ovr:84, age: 25, experience_years: 3, arch:'Pass Protector', str:88, awr:86, tend:['anchor'] },
      { num:65, name:'I. Seumalo',     pos:'LG',  ovr:78, age: 27, experience_years: 5, arch:'Run Blocker',    str:84, awr:80 },
      { num:67, name:'Z. Frazier',     pos:'C',   ovr:80, age: 26, experience_years: 4, arch:'Pass Protector', str:80, awr:84 },
      { num:79, name:'J. Daniels',     pos:'RG',  ovr:78, age: 26, experience_years: 4, arch:'Run Blocker',    str:84, awr:78 },
      { num:78, name:'T. Jones',       pos:'RT',  ovr:78, age: 28, experience_years: 6, arch:'Pass Protector', str:84, awr:78 },
      
        // ==================== OUTSIDE LINEBACKERS / EDGE ====================
      // Real Player: T.J. Watt (Elite Hall-of-Fame Caliber Franchise Edge Disruptor)
      { num: 90, name: 'Trevor Whitaker', pos: 'LE', ovr: 97, arch: 'Pass Rusher', role: 'Starter (LOLB)', age: 32, birthday: '1994-10-11', college: 'Wisconsin', height: 76, weight: 252, experience_years: 10, clutch_factor: 97, draftYear: 2017, draftTeam: 'PIT', draftRound: 1, draftPick: 30, spd: 86, acc: 92, agi: 89, str: 88, awr: 96, sta: 94, inj: 89, playRecognition: 96, tak: 91, psr: 96, cov: 62, hitPower: 91, zoneCoverage: 64, manCoverage: 45, press: 25, powerMoves: 93, finesseMoves: 96, tendencies: { EDGE: { passRushAggression: 96, speedRushPreference: 91, powerRushPreference: 88, finesseMovePreference: 94, technicalRushPreference: 96, insideCounterFrequency: 88, outsideRushFrequency: 95, stuntRushFrequency: 86, bullRushFrequency: 86, swimMoveFrequency: 84, handSwipeFrequency: 95, speedBendFrequency: 94, gapPenetrationPreference: 92, twoGapDiscipline: 72, edgeContainDiscipline: 94, insideRunDiscipline: 88, tackleAggression: 94, backfieldDisruption: 97, snapJumpFrequency: 92, offensiveFormationAwareness: 96, quarterbackContainDiscipline: 92 } }, potential: 97, contract: { totalValue: 112.0, incentiveCap: 115.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 80.0, annualBreakdown: [ { year: 2026, cash: 28.0 } ] }, awards: [ { icon: "🏆", label: "DEFENSIVE PLAYER OF THE YEAR", desc: "2021 BLF DPOY & Multi-Time First-Team All-Pro Edge", year: 2021 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×7", desc: "Seven-Time Pro Bowl Franchise Anchor", year: 2025 } ]
      },
      // Real Player: Alex Highsmith (Starting ROLB - Explosive Speed-Bend & Strip-Sack Specialist)
      { num: 56, name: 'Austin Hawthorne', pos: 'RE', ovr: 87, arch: 'Pass Rusher', role: 'Starter (ROLB)', age: 29, birthday: '1997-08-07', college: 'Charlotte', height: 76, weight: 242, experience_years: 7, clutch_factor: 88, draftYear: 2020, draftTeam: 'PIT', draftRound: 3, draftPick: 102, spd: 85, acc: 90, agi: 87, str: 82, awr: 88, sta: 90, inj: 82, playRecognition: 88, tak: 83, psr: 88, cov: 56, hitPower: 85, zoneCoverage: 58, manCoverage: 40, press: 22, powerMoves: 82, finesseMoves: 90, tendencies: { EDGE: { passRushAggression: 91, speedRushPreference: 88, powerRushPreference: 78, finesseMovePreference: 91, technicalRushPreference: 90, insideCounterFrequency: 85, outsideRushFrequency: 91, stuntRushFrequency: 84, bullRushFrequency: 76, swimMoveFrequency: 86, handSwipeFrequency: 91, speedBendFrequency: 89, gapPenetrationPreference: 85, twoGapDiscipline: 64, edgeContainDiscipline: 87, insideRunDiscipline: 81, tackleAggression: 86, backfieldDisruption: 90, snapJumpFrequency: 85, offensiveFormationAwareness: 88, quarterbackContainDiscipline: 85 } }, potential: 88, contract: { totalValue: 68.0, incentiveCap: 70.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 38.0, annualBreakdown: [ { year: 2026, cash: 17.0 }, { year: 2027, cash: 17.5 } ] }, awards: []
      },
      // Real Player: Nick Herbig (High-Motor Speed-Bend & Strip-Sack Rotational Weapon)
      { num: 51, name: 'Nathaniel Holloway', pos: 'LE', ovr: 82, arch: 'Speed Rusher', role: 'Top Reserve (OLB)', age: 25, birthday: '2001-11-21', college: 'Wisconsin', height: 74, weight: 240, experience_years: 4, clutch_factor: 85, draftYear: 2023, draftTeam: 'PIT', draftRound: 4, draftPick: 132, spd: 87, acc: 91, agi: 88, str: 76, awr: 83, sta: 89, inj: 85, playRecognition: 82, tak: 78, psr: 84, cov: 58, hitPower: 82, zoneCoverage: 60, manCoverage: 44, press: 22, powerMoves: 74, finesseMoves: 87, tendencies: { EDGE: { passRushAggression: 93, speedRushPreference: 93, powerRushPreference: 66, finesseMovePreference: 89, technicalRushPreference: 85, insideCounterFrequency: 80, outsideRushFrequency: 94, stuntRushFrequency: 82, bullRushFrequency: 64, swimMoveFrequency: 82, handSwipeFrequency: 88, speedBendFrequency: 92, gapPenetrationPreference: 84, twoGapDiscipline: 50, edgeContainDiscipline: 78, insideRunDiscipline: 72, tackleAggression: 84, backfieldDisruption: 87, snapJumpFrequency: 88, offensiveFormationAwareness: 82, quarterbackContainDiscipline: 80 } }, potential: 86, contract: { totalValue: 4.55, incentiveCap: 4.85, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.72, annualBreakdown: [ { year: 2026, cash: 1.18 } ] }, awards: []
      },
      // Real Player: Jack Sawyer (Physical Edge Setter & High-Motor Pass Rusher out of Ohio State)
      { num: 33, name: 'Julian Sheppard', pos: 'RE', ovr: 78, arch: 'Power Rusher', role: 'Reserve (ROLB)', age: 24, birthday: '2002-05-01', college: 'Ohio State', height: 76, weight: 260, experience_years: 2, clutch_factor: 81, draftYear: 2025, draftTeam: 'PIT', draftRound: 2, draftPick: 54, spd: 82, acc: 86, agi: 81, str: 85, awr: 79, sta: 90, inj: 91, playRecognition: 80, tak: 80, psr: 78, cov: 46, hitPower: 82, zoneCoverage: 45, manCoverage: 30, press: 18, powerMoves: 80, finesseMoves: 75, tendencies: { EDGE: { passRushAggression: 84, speedRushPreference: 72, powerRushPreference: 85, finesseMovePreference: 74, technicalRushPreference: 81, insideCounterFrequency: 76, outsideRushFrequency: 82, stuntRushFrequency: 78, bullRushFrequency: 84, swimMoveFrequency: 72, handSwipeFrequency: 78, speedBendFrequency: 68, gapPenetrationPreference: 81, twoGapDiscipline: 74, edgeContainDiscipline: 88, insideRunDiscipline: 84, tackleAggression: 85, backfieldDisruption: 81, snapJumpFrequency: 75, offensiveFormationAwareness: 79, quarterbackContainDiscipline: 84 } }, potential: 86, contract: { totalValue: 6.75, incentiveCap: 7.15, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 3.35, annualBreakdown: [ { year: 2026, cash: 1.4 }, { year: 2027, cash: 1.6 }, { year: 2028, cash: 1.8 } ] }, awards: [ { icon: "🏆", label: "NATIONAL CHAMPION", desc: "2024 College Football Playoff Champion Defensive Anchor", year: 2024 } ]
      },
      // Real Player: KJ Henry (Versatile Rotational Edge Rusher Depth out of Clemson)
      { num: 54, name: 'Kyler Hendricks', pos: 'LE', ovr: 73, arch: 'Balanced Edge', role: 'Reserve (LOLB)', age: 27, birthday: '1999-01-27', college: 'Clemson', height: 76, weight: 255, experience_years: 4, clutch_factor: 73, draftYear: 2023, draftTeam: 'WAS', draftRound: 5, draftPick: 137, spd: 81, acc: 85, agi: 80, str: 79, awr: 75, sta: 85, inj: 88, playRecognition: 75, tak: 74, psr: 73, cov: 44, hitPower: 76, zoneCoverage: 42, manCoverage: 30, press: 16, powerMoves: 73, finesseMoves: 74, tendencies: { EDGE: { passRushAggression: 78, speedRushPreference: 74, powerRushPreference: 75, finesseMovePreference: 74, technicalRushPreference: 76, insideCounterFrequency: 70, outsideRushFrequency: 78, stuntRushFrequency: 74, bullRushFrequency: 74, swimMoveFrequency: 70, handSwipeFrequency: 75, speedBendFrequency: 71, gapPenetrationPreference: 75, twoGapDiscipline: 66, edgeContainDiscipline: 79, insideRunDiscipline: 75, tackleAggression: 77, backfieldDisruption: 74, snapJumpFrequency: 70, offensiveFormationAwareness: 75, quarterbackContainDiscipline: 77 } }, potential: 76, contract: { totalValue: 1.4, incentiveCap: 1.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: []
      },
      // ==================== DEFENSIVE LINE ====================
      // Real Player: Cameron Heyward (Legendary Franchise Interior Leader & All-Pro Anchor)
      { num: 97, name: 'Caleb Hawthorne', pos: 'DT', ovr: 90, arch: 'Interior Penetrator', role: 'Starter (DT)', age: 37, birthday: '1989-05-06', college: 'Ohio State', height: 77, weight: 295, experience_years: 16, clutch_factor: 95, draftYear: 2011, draftTeam: 'PIT', draftRound: 1, draftPick: 31, spd: 68, acc: 77, agi: 72, str: 94, awr: 97, sta: 87, inj: 88, playRecognition: 96, tak: 90, psr: 89, hitPower: 88, pbp: 86, rbp: 92, powerMoves: 93, finesseMoves: 79, tendencies: { DL: { passRushAggression: 88, speedRushPreference: 52, powerRushPreference: 95, finesseMovePreference: 74, technicalRushPreference: 95, insideCounterFrequency: 89, outsideRushFrequency: 55, stuntRushFrequency: 82, bullRushFrequency: 94, swimMoveFrequency: 76, handSwipeFrequency: 91, speedBendFrequency: 45, gapPenetrationPreference: 88, twoGapDiscipline: 92, edgeContainDiscipline: 76, insideRunDiscipline: 94, tackleAggression: 90, backfieldDisruption: 90, snapJumpFrequency: 72, offensiveFormationAwareness: 97, quarterbackContainDiscipline: 82 } }, potential: 90, contract: { totalValue: 29.0, incentiveCap: 31.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 16.0, annualBreakdown: [ { year: 2026, cash: 14.5 } ] }, awards: [ { icon: "🏆", label: "WALTER PAYTON MAN OF THE YEAR", desc: "2023 NFL Man of the Year & Multi-Time All-Pro Captain", year: 2023 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×7", desc: "Seven-Time Pro Bowl Franchise Legend", year: 2024 } ]
      },
      // Real Player: Keeanu Benton (Explosive Two-Gapping Nose Tackle & Interior Disruptor)
      { num: 95, name: 'Kyler Bradshaw', pos: 'DT', ovr: 84, arch: 'Run Wall', role: 'Starter (DT / NT)', age: 25, birthday: '2001-07-17', college: 'Wisconsin', height: 76, weight: 309, experience_years: 4, clutch_factor: 85, draftYear: 2023, draftTeam: 'PIT', draftRound: 2, draftPick: 49, spd: 69, acc: 78, agi: 73, str: 92, awr: 84, sta: 90, inj: 91, playRecognition: 85, tak: 86, psr: 82, hitPower: 86, pbp: 81, rbp: 90, powerMoves: 86, finesseMoves: 75, tendencies: { DL: { passRushAggression: 82, speedRushPreference: 60, powerRushPreference: 89, finesseMovePreference: 72, technicalRushPreference: 83, insideCounterFrequency: 84, outsideRushFrequency: 50, stuntRushFrequency: 78, bullRushFrequency: 88, swimMoveFrequency: 74, handSwipeFrequency: 82, speedBendFrequency: 48, gapPenetrationPreference: 85, twoGapDiscipline: 90, edgeContainDiscipline: 68, insideRunDiscipline: 91, tackleAggression: 87, backfieldDisruption: 84, snapJumpFrequency: 74, offensiveFormationAwareness: 84, quarterbackContainDiscipline: 76 } }, potential: 89, contract: { totalValue: 7.45, incentiveCap: 7.85, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 2.05 } ] }, awards: []
      },
      // Real Player: Derrick Harmon (Physical Power-Rushing Interior Penetrator out of Oregon)
      { num: 99, name: 'Damon Holloway', pos: 'DT', ovr: 81, arch: 'Interior Penetrator', role: 'Starter (DT / DE)', age: 23, birthday: '2003-08-03', college: 'Oregon', height: 77, weight: 310, experience_years: 2, clutch_factor: 82, draftYear: 2025, draftTeam: 'PIT', draftRound: 1, draftPick: 21, spd: 72, acc: 80, agi: 74, str: 91, awr: 80, sta: 90, inj: 91, playRecognition: 81, tak: 82, psr: 81, hitPower: 85, pbp: 79, rbp: 85, powerMoves: 84, finesseMoves: 76, tendencies: { DL: { passRushAggression: 86, speedRushPreference: 64, powerRushPreference: 88, finesseMovePreference: 74, technicalRushPreference: 81, insideCounterFrequency: 82, outsideRushFrequency: 62, stuntRushFrequency: 80, bullRushFrequency: 87, swimMoveFrequency: 72, handSwipeFrequency: 80, speedBendFrequency: 52, gapPenetrationPreference: 87, twoGapDiscipline: 82, edgeContainDiscipline: 76, insideRunDiscipline: 86, tackleAggression: 85, backfieldDisruption: 85, snapJumpFrequency: 76, offensiveFormationAwareness: 80, quarterbackContainDiscipline: 78 } }, potential: 89, contract: { totalValue: 16.4, incentiveCap: 16.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 16.4, annualBreakdown: [ { year: 2026, cash: 3.35 }, { year: 2027, cash: 4.1 }, { year: 2028, cash: 4.85 } ] }, awards: []
      },
      // Real Player: Yahya Black (Massive Space-Eating Two-Gap Nose Tackle out of Iowa)
      { num: 94, name: 'Yusuf Barrett', pos: 'DT', ovr: 75, arch: 'Run Wall', role: 'Backup (DL / NT)', age: 24, birthday: '2002-04-21', college: 'Iowa', height: 77, weight: 336, experience_years: 2, clutch_factor: 76, draftYear: 2025, draftTeam: 'PIT', draftRound: 5, draftPick: 164, spd: 56, acc: 66, agi: 60, str: 93, awr: 76, sta: 84, inj: 90, playRecognition: 77, tak: 78, psr: 68, hitPower: 83, pbp: 75, rbp: 84, powerMoves: 76, finesseMoves: 48, tendencies: { DL: { passRushAggression: 68, speedRushPreference: 32, powerRushPreference: 92, finesseMovePreference: 42, technicalRushPreference: 72, insideCounterFrequency: 66, outsideRushFrequency: 30, stuntRushFrequency: 58, bullRushFrequency: 91, swimMoveFrequency: 44, handSwipeFrequency: 68, speedBendFrequency: 25, gapPenetrationPreference: 66, twoGapDiscipline: 93, edgeContainDiscipline: 52, insideRunDiscipline: 92, tackleAggression: 82, backfieldDisruption: 72, snapJumpFrequency: 58, offensiveFormationAwareness: 76, quarterbackContainDiscipline: 64 } }, potential: 81, contract: { totalValue: 4.3, incentiveCap: 4.55, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.02 }, { year: 2027, cash: 1.08 }, { year: 2028, cash: 1.15 } ] }, awards: []
      },
      // Real Player: Kevin Jobity Jr. (2026 Rookie High-Motor Hybrid Edge/Interior Disruptor out of Syracuse)
      { num: 92, name: 'Kameron Jarrett', pos: 'DT', ovr: 73, arch: 'Interior Penetrator', role: 'Backup (DL / DT / DE)', age: 22, birthday: '2004-02-11', college: 'Syracuse', height: 76, weight: 280, experience_years: 0, clutch_factor: 75, draftYear: 2026, draftTeam: 'PIT', draftRound: 4, draftPick: 125, spd: 76, acc: 82, agi: 76, str: 84, awr: 72, sta: 87, inj: 91, playRecognition: 73, tak: 74, psr: 74, hitPower: 78, pbp: 68, rbp: 74, powerMoves: 74, finesseMoves: 73, tendencies: { DL: { passRushAggression: 84, speedRushPreference: 74, powerRushPreference: 78, finesseMovePreference: 76, technicalRushPreference: 75, insideCounterFrequency: 78, outsideRushFrequency: 74, stuntRushFrequency: 82, bullRushFrequency: 76, swimMoveFrequency: 75, handSwipeFrequency: 78, speedBendFrequency: 68, gapPenetrationPreference: 84, twoGapDiscipline: 64, edgeContainDiscipline: 76, insideRunDiscipline: 76, tackleAggression: 80, backfieldDisruption: 79, snapJumpFrequency: 78, offensiveFormationAwareness: 72, quarterbackContainDiscipline: 75 } }, potential: 82, contract: { totalValue: 4.42, incentiveCap: 4.7, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.45, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.06 }, { year: 2028, cash: 1.14 }, { year: 2029, cash: 1.24 } ] }, awards: []
      },
      // Real Player: Gabriel Rubio (Heavy Downhill Run-Stuffing Defensive Lineman out of Notre Dame)
      { num: 96, name: 'Gavin Rollins', pos: 'DT', ovr: 72, arch: 'Run Wall', role: 'Backup (DE / DT)', age: 23, birthday: '2003-04-28', college: 'Notre Dame', height: 77, weight: 316, experience_years: 1, clutch_factor: 73, draftYear: 2025, draftTeam: 'PIT', draftRound: 6, draftPick: 196, spd: 63, acc: 72, agi: 66, str: 89, awr: 74, sta: 85, inj: 90, playRecognition: 74, tak: 75, psr: 68, hitPower: 80, pbp: 72, rbp: 79, powerMoves: 75, finesseMoves: 56, tendencies: { DL: { passRushAggression: 72, speedRushPreference: 44, powerRushPreference: 86, finesseMovePreference: 52, technicalRushPreference: 74, insideCounterFrequency: 72, outsideRushFrequency: 46, stuntRushFrequency: 66, bullRushFrequency: 85, swimMoveFrequency: 50, handSwipeFrequency: 72, speedBendFrequency: 36, gapPenetrationPreference: 72, twoGapDiscipline: 86, edgeContainDiscipline: 68, insideRunDiscipline: 86, tackleAggression: 79, backfieldDisruption: 73, snapJumpFrequency: 62, offensiveFormationAwareness: 74, quarterbackContainDiscipline: 68 } }, potential: 78, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.05 }, { year: 2028, cash: 1.12 } ] }, awards: []
      },
      // Real Player: Logan Lee (Technical Interior Depth & Special Teams Blocker out of Iowa)
      { num: 91, name: 'Landon Lawson', pos: 'DT', ovr: 71, arch: 'Interior Penetrator', role: 'Depth (DL)', age: 26, birthday: '2000-06-12', college: 'Iowa', height: 77, weight: 281, experience_years: 3, clutch_factor: 72, draftYear: 2024, draftTeam: 'PIT', draftRound: 6, draftPick: 178, spd: 72, acc: 78, agi: 74, str: 83, awr: 76, sta: 86, inj: 90, playRecognition: 76, tak: 73, psr: 70, hitPower: 75, pbp: 68, rbp: 74, powerMoves: 72, finesseMoves: 68, tendencies: { DL: { passRushAggression: 74, speedRushPreference: 62, powerRushPreference: 76, finesseMovePreference: 68, technicalRushPreference: 80, insideCounterFrequency: 75, outsideRushFrequency: 60, stuntRushFrequency: 76, bullRushFrequency: 75, swimMoveFrequency: 68, handSwipeFrequency: 76, speedBendFrequency: 55, gapPenetrationPreference: 76, twoGapDiscipline: 76, edgeContainDiscipline: 72, insideRunDiscipline: 78, tackleAggression: 76, backfieldDisruption: 73, snapJumpFrequency: 65, offensiveFormationAwareness: 77, quarterbackContainDiscipline: 72 } }, potential: 75, contract: { totalValue: 4.15, incentiveCap: 4.35, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 1.02 }, { year: 2027, cash: 1.08 } ] }, awards: []
      },
      // ==================== LINEBACKERS (MLB / LB) ====================
      // Real Player: Patrick Queen (Starting RILB - Sideline-to-Sideline Speed & Blitz Threat)
      { num: 6, name: 'Preston Quinton', pos: 'MLB', ovr: 86, arch: 'Field General', role: 'Starting RILB', age: 27, birthday: '1999-08-13', college: 'LSU', height: 72, weight: 230, experience_years: 7, clutch_factor: 87, draftYear: 2020, draftTeam: 'BAL', draftRound: 1, draftPick: 28, spd: 89, acc: 91, agi: 89, str: 78, awr: 87, sta: 93, inj: 92, playRecognition: 88, tak: 87, psr: 81, cov: 83, hitPower: 86, zoneCoverage: 84, manCoverage: 76, press: 48, tendencies: { LB: { downhillAggression: 90, gapShootingFrequency: 89, tackleAggression: 89, runFitDiscipline: 84, blitzFrequency: 88, zoneCoveragePreference: 85, manCoveragePreference: 75, middleFieldAwareness: 87, runningBackCoveragePreference: 85, tightEndCoveragePreference: 80, quarterbackSpyFrequency: 86, routeRecognition: 86, playRecognition: 88, pursuitAggression: 93, bigHitFrequency: 86, forcedFumbleAttempts: 82, overcommitRisk: 46 } }, potential: 88, contract: { totalValue: 41.0, incentiveCap: 43.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 21.0, annualBreakdown: [ { year: 2026, cash: 13.5 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×2", desc: "Multi-Time Pro Bowl Linebacker Anchor", year: 2025 } ]
      },
      // Real Player: Payton Wilson (Starting LILB - Explosive Coverage & Pursuit Linebacker)
      { num: 41, name: 'Parker Whitaker', pos: 'LB', ovr: 83, arch: 'Coverage LB', role: 'Starting LILB', age: 26, birthday: '2000-04-21', college: 'NC State', height: 76, weight: 233, experience_years: 3, clutch_factor: 84, draftYear: 2024, draftTeam: 'PIT', draftRound: 3, draftPick: 98, spd: 90, acc: 92, agi: 89, str: 79, awr: 83, sta: 92, inj: 87, playRecognition: 84, tak: 85, psr: 74, cov: 84, hitPower: 83, zoneCoverage: 86, manCoverage: 78, press: 50, tendencies: { LB: { downhillAggression: 84, gapShootingFrequency: 82, tackleAggression: 86, runFitDiscipline: 84, blitzFrequency: 76, zoneCoveragePreference: 90, manCoveragePreference: 78, middleFieldAwareness: 88, runningBackCoveragePreference: 88, tightEndCoveragePreference: 85, quarterbackSpyFrequency: 84, routeRecognition: 85, playRecognition: 84, pursuitAggression: 92, bigHitFrequency: 80, forcedFumbleAttempts: 76, overcommitRisk: 40 } }, potential: 88, contract: { totalValue: 5.56, incentiveCap: 5.9, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.38, annualBreakdown: [ { year: 2026, cash: 1.28 }, { year: 2027, cash: 1.45 } ] }, awards: []
      },
      // Real Player: Cole Holcomb (Backup LILB - Veteran Downhill Tackler)
      { num: 55, name: 'Caleb Holloway', pos: 'LB', ovr: 77, arch: 'Tackler Strategy', role: 'Backup LILB', age: 30, birthday: '1996-07-30', college: 'North Carolina', height: 73, weight: 240, experience_years: 8, clutch_factor: 78, draftYear: 2019, draftTeam: 'WAS', draftRound: 5, draftPick: 173, spd: 83, acc: 86, agi: 82, str: 81, awr: 82, sta: 87, inj: 79, playRecognition: 83, tak: 82, psr: 66, cov: 73, hitPower: 81, zoneCoverage: 75, manCoverage: 64, press: 40, tendencies: { LB: { downhillAggression: 86, gapShootingFrequency: 80, tackleAggression: 86, runFitDiscipline: 83, blitzFrequency: 68, zoneCoveragePreference: 76, manCoveragePreference: 62, middleFieldAwareness: 81, runningBackCoveragePreference: 74, tightEndCoveragePreference: 70, quarterbackSpyFrequency: 66, routeRecognition: 78, playRecognition: 83, pursuitAggression: 85, bigHitFrequency: 80, forcedFumbleAttempts: 72, overcommitRisk: 42 } }, potential: 77, contract: { totalValue: 18.0, incentiveCap: 19.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 8.5, annualBreakdown: [ { year: 2026, cash: 6.0 } ] }, awards: []
      },
      // Real Player: Carson Bruener (Backup RILB - High-Motor Pursuit & Special Teams Ace out of Washington)
      { num: 44, name: 'Cameron Bradshaw', pos: 'MLB', ovr: 74, arch: 'Tackler Strategy', role: 'Backup RILB', age: 24, birthday: '2002-01-12', college: 'Washington', height: 74, weight: 226, experience_years: 2, clutch_factor: 76, draftYear: 2025, draftTeam: 'PIT', draftRound: 5, draftPick: 162, spd: 85, acc: 88, agi: 84, str: 78, awr: 75, sta: 90, inj: 91, playRecognition: 76, tak: 78, psr: 64, cov: 72, hitPower: 80, zoneCoverage: 74, manCoverage: 64, press: 38, tendencies: { LB: { downhillAggression: 85, gapShootingFrequency: 78, tackleAggression: 84, runFitDiscipline: 78, blitzFrequency: 66, zoneCoveragePreference: 76, manCoveragePreference: 62, middleFieldAwareness: 76, runningBackCoveragePreference: 75, tightEndCoveragePreference: 70, quarterbackSpyFrequency: 65, routeRecognition: 75, playRecognition: 76, pursuitAggression: 88, bigHitFrequency: 79, forcedFumbleAttempts: 70, overcommitRisk: 46 } }, potential: 81, contract: { totalValue: 4.3, incentiveCap: 4.55, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.34, annualBreakdown: [ { year: 2026, cash: 1.02 }, { year: 2027, cash: 1.09 }, { year: 2028, cash: 1.16 } ] }, awards: []
      },
      // Real Player: Jacoby Windmon (3rd String RILB - Hybrid Blitz & Edge-Drop Depth)
      { num: 46, name: 'Julian Whitaker', pos: 'LB', ovr: 72, arch: 'Blitz Threat', role: '3rd String RILB', age: 25, birthday: '2001-09-02', college: 'Michigan State', height: 74, weight: 250, experience_years: 3, clutch_factor: 73, draftYear: 2024, draftTeam: 'PIT', draftRound: 7, draftPick: 257, spd: 83, acc: 86, agi: 82, str: 81, awr: 73, sta: 87, inj: 88, playRecognition: 73, tak: 74, psr: 72, cov: 67, hitPower: 78, zoneCoverage: 69, manCoverage: 58, press: 35, tendencies: { LB: { downhillAggression: 84, gapShootingFrequency: 82, tackleAggression: 80, runFitDiscipline: 72, blitzFrequency: 84, zoneCoveragePreference: 70, manCoveragePreference: 56, middleFieldAwareness: 72, runningBackCoveragePreference: 68, tightEndCoveragePreference: 64, quarterbackSpyFrequency: 64, routeRecognition: 70, playRecognition: 73, pursuitAggression: 83, bigHitFrequency: 77, forcedFumbleAttempts: 70, overcommitRisk: 52 } }, potential: 76, contract: { totalValue: 1.85, incentiveCap: 2.05, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: []
      },

      // ==================== CORNERBACKS (CB) ====================
      // Real Player: Jalen Ramsey (Starting NB - All-Pro Versatile Star Cornerback)
      { num: 5, name: 'Jaxon Rutherford', pos: 'CB', ovr: 90, arch: 'Shutdown Corner', role: 'Starting NB', age: 32, birthday: '1994-10-24', college: 'Florida State', height: 73, weight: 208, experience_years: 11, clutch_factor: 92, draftYear: 2016, draftTeam: 'JAX', draftRound: 1, draftPick: 5, spd: 90, acc: 92, agi: 91, str: 76, awr: 94, sta: 92, inj: 89, cat: 84, changeOfDirection: 91, playRecognition: 94, bsv: 76, tak: 83, cov: 90, hitPower: 84, zoneCoverage: 90, manCoverage: 90, press: 91, tendencies: { CB: { pressCoverageFrequency: 88, manCoveragePreference: 89, zoneCoveragePreference: 89, trailTechniqueFrequency: 84, offCoveragePreference: 72, boundaryCoveragePreference: 86, slotCoveragePreference: 94, interceptionAggression: 90, ballSwatPreference: 88, routeJumpFrequency: 88, baitThrowFrequency: 86, ballTracking: 91, clickAndCloseAggression: 93, recoveryAggression: 90, doubleMoveDiscipline: 86, penaltyRisk: 54, tackleAggression: 90, bigHitFrequency: 86, runSupportAggression: 92 } }, potential: 90, contract: { totalValue: 72.3, incentiveCap: 76.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 42.0, annualBreakdown: [ { year: 2026, cash: 21.0 }, { year: 2027, cash: 22.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LVI Champion & Seven-Time Pro Bowl Corner", year: 2021 } ]
      },
      // Real Player: Jamel Dean (Starting RCB - Long-Limbed Boundary Press & Speed Corner)
      { num: 35, name: 'Jordan Davenport', pos: 'CB', ovr: 83, arch: 'Press Boundary Back', role: 'Starting RCB', age: 30, birthday: '1996-10-15', college: 'Auburn', height: 73, weight: 206, experience_years: 8, clutch_factor: 83, draftYear: 2019, draftTeam: 'TB', draftRound: 3, draftPick: 94, spd: 93, acc: 93, agi: 89, str: 68, awr: 85, sta: 90, inj: 83, cat: 75, changeOfDirection: 88, playRecognition: 85, bsv: 68, tak: 72, cov: 84, hitPower: 71, zoneCoverage: 83, manCoverage: 84, press: 86, tendencies: { CB: { pressCoverageFrequency: 88, manCoveragePreference: 86, zoneCoveragePreference: 82, trailTechniqueFrequency: 84, offCoveragePreference: 66, boundaryCoveragePreference: 93, slotCoveragePreference: 56, interceptionAggression: 78, ballSwatPreference: 90, routeJumpFrequency: 78, baitThrowFrequency: 72, ballTracking: 83, clickAndCloseAggression: 84, recoveryAggression: 88, doubleMoveDiscipline: 78, penaltyRisk: 48, tackleAggression: 76, bigHitFrequency: 68, runSupportAggression: 78 } }, potential: 83, contract: { totalValue: 52.0, incentiveCap: 55.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 24.5, annualBreakdown: [ { year: 2026, cash: 13.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LV Champion Boundary Corner", year: 2020 } ]
      },
      // Real Player: Daylen Everette (Starting LCB - 2026 Rookie Physical Boundary Corner out of Georgia)
      { num: 22, name: 'Damon Ellington', pos: 'CB', ovr: 80, arch: 'Man Coverage Corner', role: 'Starting LCB', age: 22, birthday: '2004-02-05', college: 'Georgia', height: 73, weight: 190, experience_years: 0, clutch_factor: 81, draftYear: 2026, draftTeam: 'PIT', draftRound: 1, draftPick: 24, spd: 92, acc: 93, agi: 91, str: 65, awr: 79, sta: 92, inj: 91, cat: 76, changeOfDirection: 90, playRecognition: 79, bsv: 68, tak: 72, cov: 81, hitPower: 70, zoneCoverage: 80, manCoverage: 82, press: 83, tendencies: { CB: { pressCoverageFrequency: 85, manCoveragePreference: 85, zoneCoveragePreference: 79, trailTechniqueFrequency: 82, offCoveragePreference: 65, boundaryCoveragePreference: 91, slotCoveragePreference: 64, interceptionAggression: 80, ballSwatPreference: 85, routeJumpFrequency: 78, baitThrowFrequency: 72, ballTracking: 81, clickAndCloseAggression: 84, recoveryAggression: 88, doubleMoveDiscipline: 76, penaltyRisk: 46, tackleAggression: 76, bigHitFrequency: 66, runSupportAggression: 76 } }, potential: 89, contract: { totalValue: 15.6, incentiveCap: 15.6, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 15.6, annualBreakdown: [ { year: 2026, cash: 2.82 }, { year: 2027, cash: 3.55 }, { year: 2028, cash: 4.25 }, { year: 2029, cash: 4.98 } ] }, awards: []
      },
      // Real Player: Asante Samuel Jr. (Backup LCB - Instinctive Ballhawk & Zone-Jump Corner)
      { num: 26, name: 'Aiden Sterling', pos: 'CB', ovr: 80, arch: 'Zone Specialist', role: 'Backup LCB', age: 27, birthday: '1999-10-03', college: 'Florida State', height: 70, weight: 180, experience_years: 6, clutch_factor: 82, draftYear: 2021, draftTeam: 'LAC', draftRound: 2, draftPick: 47, spd: 91, acc: 93, agi: 93, str: 56, awr: 83, sta: 90, inj: 84, cat: 81, changeOfDirection: 92, playRecognition: 83, bsv: 74, tak: 64, cov: 81, hitPower: 60, zoneCoverage: 83, manCoverage: 79, press: 72, tendencies: { CB: { pressCoverageFrequency: 68, manCoveragePreference: 78, zoneCoveragePreference: 88, trailTechniqueFrequency: 74, offCoveragePreference: 80, boundaryCoveragePreference: 84, slotCoveragePreference: 78, interceptionAggression: 91, ballSwatPreference: 80, routeJumpFrequency: 90, baitThrowFrequency: 88, ballTracking: 88, clickAndCloseAggression: 86, recoveryAggression: 88, doubleMoveDiscipline: 70, penaltyRisk: 48, tackleAggression: 68, bigHitFrequency: 52, runSupportAggression: 64 } }, potential: 82, contract: { totalValue: 9.0, incentiveCap: 10.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: []
      },
      // Real Player: Brandin Echols (Backup NB - High-Motor Rotational Slot & Boundary Corner)
      { num: 28, name: 'Bryce Ellison', pos: 'CB', ovr: 77, arch: 'Slot Coverer', role: 'Backup NB', age: 29, birthday: '1997-10-16', college: 'Kentucky', height: 70, weight: 175, experience_years: 6, clutch_factor: 78, draftYear: 2021, draftTeam: 'NYJ', draftRound: 6, draftPick: 200, spd: 92, acc: 93, agi: 91, str: 58, awr: 79, sta: 90, inj: 85, cat: 75, changeOfDirection: 90, playRecognition: 79, bsv: 68, tak: 67, cov: 78, hitPower: 64, zoneCoverage: 78, manCoverage: 77, press: 73, tendencies: { CB: { pressCoverageFrequency: 74, manCoveragePreference: 78, zoneCoveragePreference: 80, trailTechniqueFrequency: 76, offCoveragePreference: 72, boundaryCoveragePreference: 74, slotCoveragePreference: 88, interceptionAggression: 82, ballSwatPreference: 80, routeJumpFrequency: 81, baitThrowFrequency: 76, ballTracking: 80, clickAndCloseAggression: 84, recoveryAggression: 86, doubleMoveDiscipline: 72, penaltyRisk: 50, tackleAggression: 74, bigHitFrequency: 60, runSupportAggression: 72 } }, potential: 78, contract: { totalValue: 3.5, incentiveCap: 4.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 3.5 } ] }, awards: []
      },
      // Real Player: Sean Murphy-Bunting (4th String LCB - Veteran Press & Ball-Hawking Corner)
      { num: 23, name: 'Sutton Mercer', pos: 'CB', ovr: 77, arch: 'Man Coverage Corner', role: '4th String LCB', age: 29, birthday: '1997-06-19', college: 'Central Michigan', height: 72, weight: 195, experience_years: 8, clutch_factor: 80, draftYear: 2019, draftTeam: 'TB', draftRound: 2, draftPick: 39, spd: 90, acc: 91, agi: 89, str: 64, awr: 80, sta: 88, inj: 80, cat: 76, changeOfDirection: 88, playRecognition: 80, bsv: 70, tak: 68, cov: 78, hitPower: 68, zoneCoverage: 77, manCoverage: 79, press: 78, tendencies: { CB: { pressCoverageFrequency: 80, manCoveragePreference: 81, zoneCoveragePreference: 78, trailTechniqueFrequency: 78, offCoveragePreference: 68, boundaryCoveragePreference: 84, slotCoveragePreference: 76, interceptionAggression: 83, ballSwatPreference: 80, routeJumpFrequency: 80, baitThrowFrequency: 76, ballTracking: 80, clickAndCloseAggression: 82, recoveryAggression: 84, doubleMoveDiscipline: 72, penaltyRisk: 56, tackleAggression: 75, bigHitFrequency: 66, runSupportAggression: 74 } }, potential: 77, contract: { totalValue: 17.5, incentiveCap: 19.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 8.5, annualBreakdown: [ { year: 2026, cash: 5.8 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LV Champion Cornerback", year: 2020 } ]
      },
      // Real Player: Doneiko Slaughter (3rd String LCB - Physical Hybrid Slot/Safety Depth)
      { num: 31, name: 'Dorian Stafford', pos: 'CB', ovr: 73, arch: 'Slot Coverer', role: '3rd String LCB', age: 24, birthday: '2001-12-09', college: 'Arkansas', height: 72, weight: 190, experience_years: 2, clutch_factor: 73, draftYear: 2025, draftTeam: 'PIT', draftRound: 6, draftPick: 198, spd: 89, acc: 90, agi: 88, str: 66, awr: 73, sta: 89, inj: 90, cat: 71, changeOfDirection: 86, playRecognition: 74, bsv: 66, tak: 73, cov: 74, hitPower: 74, zoneCoverage: 75, manCoverage: 72, press: 71, tendencies: { CB: { pressCoverageFrequency: 74, manCoveragePreference: 74, zoneCoveragePreference: 78, trailTechniqueFrequency: 72, offCoveragePreference: 72, boundaryCoveragePreference: 74, slotCoveragePreference: 84, interceptionAggression: 74, ballSwatPreference: 78, routeJumpFrequency: 74, baitThrowFrequency: 68, ballTracking: 74, clickAndCloseAggression: 82, recoveryAggression: 80, doubleMoveDiscipline: 70, penaltyRisk: 50, tackleAggression: 80, bigHitFrequency: 74, runSupportAggression: 80 } }, potential: 80, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.05 }, { year: 2028, cash: 1.12 } ] }, awards: []
      },
      // Real Player: Daequan Hardy (Backup RCB - Quick-Twitch Slot & Punt Return Corner)
      { num: 38, name: 'Dexter Holloway', pos: 'CB', ovr: 73, arch: 'Slot Coverer', role: 'Backup RCB', age: 25, birthday: '2001-03-19', college: 'Penn State', height: 69, weight: 179, experience_years: 3, clutch_factor: 74, draftYear: 2024, draftTeam: 'BUF', draftRound: 6, draftPick: 219, spd: 92, acc: 94, agi: 93, str: 54, awr: 74, sta: 88, inj: 89, cat: 72, changeOfDirection: 92, playRecognition: 74, bsv: 78, tak: 62, cov: 74, hitPower: 58, zoneCoverage: 75, manCoverage: 73, press: 68, tendencies: { CB: { pressCoverageFrequency: 68, manCoveragePreference: 75, zoneCoveragePreference: 78, trailTechniqueFrequency: 74, offCoveragePreference: 76, boundaryCoveragePreference: 66, slotCoveragePreference: 90, interceptionAggression: 78, ballSwatPreference: 76, routeJumpFrequency: 79, baitThrowFrequency: 74, ballTracking: 76, clickAndCloseAggression: 82, recoveryAggression: 86, doubleMoveDiscipline: 68, penaltyRisk: 48, tackleAggression: 68, bigHitFrequency: 54, runSupportAggression: 66 } }, potential: 79, contract: { totalValue: 2.15, incentiveCap: 2.35, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 1.08 } ] }, awards: []
      },
      // Real Player: Donte Kent (3rd String NB - Speedy Slot & Special Teams Ace out of Central Michigan)
      { num: 34, name: 'Damon Kensington', pos: 'CB', ovr: 72, arch: 'Slot Coverer', role: '3rd String NB', age: 24, birthday: '2001-11-23', college: 'Central Michigan', height: 70, weight: 189, experience_years: 2, clutch_factor: 72, draftYear: 2025, draftTeam: 'PIT', draftRound: 7, draftPick: 229, spd: 92, acc: 93, agi: 90, str: 58, awr: 72, sta: 89, inj: 86, cat: 70, changeOfDirection: 89, playRecognition: 72, bsv: 74, tak: 64, cov: 73, hitPower: 62, zoneCoverage: 74, manCoverage: 72, press: 68, tendencies: { CB: { pressCoverageFrequency: 70, manCoveragePreference: 74, zoneCoveragePreference: 76, trailTechniqueFrequency: 72, offCoveragePreference: 74, boundaryCoveragePreference: 70, slotCoveragePreference: 86, interceptionAggression: 74, ballSwatPreference: 76, routeJumpFrequency: 75, baitThrowFrequency: 68, ballTracking: 74, clickAndCloseAggression: 80, recoveryAggression: 84, doubleMoveDiscipline: 68, penaltyRisk: 50, tackleAggression: 70, bigHitFrequency: 58, runSupportAggression: 68 } }, potential: 78, contract: { totalValue: 4.12, incentiveCap: 4.3, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.14, annualBreakdown: [ { year: 2026, cash: 0.96 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.08 } ] }, awards: []
      },
      // ==================== SAFETIES (SS / FS) ====================
      // Real Player: DeShon Elliott (Starting SS - Physical Box Enforcer & Big-Hitting Safety)
      { num: 25, name: 'Derrick Ellison', pos: 'SS', ovr: 84, arch: 'Run-Stuffing Safety', role: 'Starting SS', age: 29, birthday: '1997-04-21', college: 'Texas', height: 73, weight: 210, experience_years: 8, clutch_factor: 85, draftYear: 2018, draftTeam: 'BAL', draftRound: 6, draftPick: 190, spd: 88, acc: 90, agi: 86, str: 81, awr: 86, sta: 91, inj: 86, cat: 75, changeOfDirection: 85, playRecognition: 86, bsv: 70, tak: 87, cov: 81, hitPower: 90, zoneCoverage: 83, manCoverage: 74, press: 66, tendencies: { S: { deepCoveragePreference: 66, boxAlignmentPreference: 92, slotCoveragePreference: 76, manCoveragePreference: 72, zoneCoveragePreference: 84, interceptionAggression: 76, ballTracking: 78, routeRecognition: 85, baitThrowFrequency: 72, passBreakupPreference: 86, downhillSupportFrequency: 94, tackleAggression: 92, bigHitFrequency: 93, forcedFumbleAttempts: 88, quarterbackSpyFrequency: 82, blitzFrequency: 84, deepSafetyDiscipline: 76 } }, potential: 84, contract: { totalValue: 12.5, incentiveCap: 14.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 6.5, annualBreakdown: [ { year: 2026, cash: 6.25 }, { year: 2027, cash: 6.25 } ] }, awards: []
      },
      // Real Player: Robert Spears-Jennings (Backup SS - Physical Downhill Box Safety out of Oklahoma)
      { num: 33, name: 'Roderick Sheppard', pos: 'SS', ovr: 74, arch: 'Run-Stuffing Safety', role: 'Backup SS', age: 23, birthday: '2003-01-18', college: 'Oklahoma', height: 73, weight: 219, experience_years: 2, clutch_factor: 75, draftYear: 2025, draftTeam: 'PIT', draftRound: 5, draftPick: 164, spd: 88, acc: 90, agi: 85, str: 79, awr: 75, sta: 89, inj: 90, cat: 70, changeOfDirection: 83, playRecognition: 75, bsv: 68, tak: 79, cov: 72, hitPower: 84, zoneCoverage: 74, manCoverage: 66, press: 60, tendencies: { S: { deepCoveragePreference: 64, boxAlignmentPreference: 88, slotCoveragePreference: 68, manCoveragePreference: 65, zoneCoveragePreference: 75, interceptionAggression: 70, ballTracking: 72, routeRecognition: 74, baitThrowFrequency: 62, passBreakupPreference: 78, downhillSupportFrequency: 88, tackleAggression: 86, bigHitFrequency: 86, forcedFumbleAttempts: 78, quarterbackSpyFrequency: 74, blitzFrequency: 76, deepSafetyDiscipline: 70 } }, potential: 81, contract: { totalValue: 4.25, incentiveCap: 4.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.28, annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.08 }, { year: 2028, cash: 1.15 } ] }, awards: []
      },
      // Real Player: Jaquan Brisker (Starting FS - Explosive Playmaking Centerfielder & Heavy Hitter)
      { num: 9, name: 'Julian Bradshaw', pos: 'FS', ovr: 85, arch: 'Playmaking Safety', role: 'Starting FS', age: 27, birthday: '1999-04-20', college: 'Penn State', height: 73, weight: 200, experience_years: 5, clutch_factor: 86, draftYear: 2022, draftTeam: 'CHI', draftRound: 2, draftPick: 48, spd: 90, acc: 92, agi: 89, str: 78, awr: 86, sta: 91, inj: 83, cat: 81, changeOfDirection: 88, playRecognition: 86, bsv: 74, tak: 85, cov: 85, hitPower: 89, zoneCoverage: 86, manCoverage: 79, press: 68, tendencies: { S: { deepCoveragePreference: 86, boxAlignmentPreference: 82, slotCoveragePreference: 76, manCoveragePreference: 78, zoneCoveragePreference: 88, interceptionAggression: 86, ballTracking: 86, routeRecognition: 86, baitThrowFrequency: 82, passBreakupPreference: 86, downhillSupportFrequency: 88, tackleAggression: 89, bigHitFrequency: 90, forcedFumbleAttempts: 84, quarterbackSpyFrequency: 78, blitzFrequency: 80, deepSafetyDiscipline: 85 } }, potential: 87, contract: { totalValue: 32.0, incentiveCap: 35.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 17.5, annualBreakdown: [ { year: 2026, cash: 11.0 }, { year: 2027, cash: 11.5 } ] }, awards: []
      },
      
      { num: 7, name:'C. Boswell',     pos:'K',   ovr:88, age: 31, experience_years: 9, arch:'Accuracy',       str:84, awr:90 },
      { num: 4, name:'C. Waitman',     pos:'P',   ovr:78, age: 27, experience_years: 5, arch:'Power Leg',      str:88, awr:78 },
    ],
  },

  // ════════════════════════ AFC SOUTH ════════════════════════
  HOU: {
    abbr: 'HOU', team: 'Houston T',
    coaching: { hc: 'Xavier Sterling', off: 'Vertical Attack', def: 'Hybrid', fourthDownAggression: 78, tempo: 'Fast', notes: 'Stroud-led downfield passing, defense built on pass rush' },
    players: [
      // ── QUARTERBACKS (QB) ────────────────────────────────────────────────────────
      { num: 7, name: 'Christian Storm', pos: 'QB', ovr: 93, arch: 'Field General', role: 'Franchise Elite QB', age: 24, birthday: '2001-10-03', college: 'Ohio State', height: 75, weight: 218, experience_years: 3, clutch_factor: 94, draftYear: 2023, draftTeam: 'HOU', draftRound: 1, draftPick: 2, spd: 78, acc: 82, agi: 76, str: 72, awr: 91, sta: 94, inj: 91, thp: 91, tha: 95, throwOnRun: 86, throwUnderPressure: 90, breakSack: 78, playAction: 91, skinTone: 2, faceIdx: 1, hairIdx: 3, hairColor: 'black', tend: ['pocket_passer', 'quick_release', 'play_action', 'accurate_distributor'], potential: 96, contract: { totalValue: 36.2, incentiveCap: 36.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 36.2, annualBreakdown: [ { year: 2026, cash: 9.05 } ] }, awards: [ { icon: "🏆", label: "OFFENSIVE ROOKIE OF THE YEAR", desc: "Elite First Year Campaign", year: 2023 } ] },
      
      { num: 10, name: 'Derrick Meadows', pos: 'QB', ovr: 74, arch: 'Pass Protector', role: 'Primary Backup QB', age: 27, birthday: '1998-10-21', college: 'Stanford', height: 76, weight: 225, experience_years: 5, clutch_factor: 75, draftYear: 2021, draftTeam: 'HOU', draftRound: 3, draftPick: 67, spd: 68, acc: 72, agi: 68, str: 68, awr: 77, sta: 84, inj: 86, thp: 85, tha: 78, throwOnRun: 74, throwUnderPressure: 76, breakSack: 66, playAction: 78, skinTone: 0, faceIdx: 3, hairIdx: 1, hairColor: 'brown', tend: ['pocket_passer', 'safe_decisions', 'check_down'], potential: 74, contract: { totalValue: 4.5, incentiveCap: 5.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: [] },
      
      { num: 15, name: 'Garrett Mercer', pos: 'QB', ovr: 70, arch: 'Field General', role: 'Rookie Prospect Depth', age: 23, birthday: '2003-03-24', college: 'Florida', height: 75, weight: 218, experience_years: 0, clutch_factor: 70, draftYear: 2026, draftTeam: 'HOU', draftRound: 5, draftPick: 144, spd: 74, acc: 78, agi: 72, str: 65, awr: 68, sta: 82, inj: 88, thp: 84, tha: 77, throwOnRun: 76, throwUnderPressure: 72, breakSack: 70, playAction: 75, skinTone: 0, faceIdx: 5, hairIdx: 2, hairColor: 'light_brown', tend: ['pocket_passer', 'check_down', 'play_action'], potential: 82, contract: { totalValue: 4.2, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.16, annualBreakdown: [ { year: 2026, cash: 1.01 }, { year: 2027, cash: 1.03 } ] }, awards: [] },

      // ── RUNNING BACKS (RB) ───────────────────────────────────────────────────────

      { num: 5, name: 'Devon Moncreif', pos: 'RB', ovr: 86, arch: 'Power Rusher', role: 'Starting Heavy Back', age: 29, birthday: '1997-06-07', college: 'Iowa State', height: 71, weight: 224, experience_years: 6, clutch_factor: 88, draftYear: 2020, draftTeam: 'CHI', draftRound: 3, draftPick: 73, spd: 85, acc: 88, agi: 83, str: 86, awr: 85, sta: 90, inj: 84, juke: 74, breakTackle: 90, stiffArm: 85, elusiveness: 68, changeOfDirection: 81, ballCarrying: 86, bsv: 84, cat: 74, rte: 65, skinTone: 2, faceIdx: 4, hairIdx: 1, hairColor: 'black', tend: ['break_tackles', 'patient_runner'], potential: 86, contract: { totalValue: 24.0, incentiveCap: 26.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 10.5, annualBreakdown: [ { year: 2026, cash: 8.0 } ] }, awards: [] },
      { num: 28, name: 'Wesley Matthews', pos: 'RB', ovr: 74, arch: 'Elusive', role: 'Rookie Backup Back', age: 22, birthday: '2004-01-15', college: 'USC', height: 70, weight: 205, experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'HOU', draftRound: 4, draftPick: 122, spd: 89, acc: 91, agi: 88, str: 70, awr: 70, sta: 85, inj: 91, juke: 82, breakTackle: 70, elusiveness: 80, changeOfDirection: 87, ballCarrying: 76, bsv: 74, skinTone: 2, faceIdx: 8, hairIdx: 2, hairColor: 'black', tend: ['home_run_hitter', 'cutback'], potential: 84, contract: { totalValue: 4.4, incentiveCap: 4.7, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.12 } ] }, awards: [] },
      { num: 34, name: 'Justin Jakes', pos: 'RB', ovr: 72, arch: 'Receiving', role: 'Change of Pace Depth', age: 24, birthday: '2001-08-18', college: 'Louisville', height: 70, weight: 185, experience_years: 2, clutch_factor: 70, draftYear: 2024, draftTeam: 'HOU', draftRound: 6, draftPick: 205, spd: 88, acc: 89, agi: 86, str: 60, awr: 72, sta: 83, inj: 82, juke: 78, breakTackle: 64, elusiveness: 82, changeOfDirection: 85, ballCarrying: 72, bsv: 70, cat: 76, rte: 70, skinTone: 2, faceIdx: 12, hairIdx: 3, hairColor: 'black', tend: ['pass_catcher', 'cutback'], potential: 76, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.02 } ] }, awards: [] },

      // ── WIDE RECEIVERS (WR) ──────────────────────────────────────────────────────

      { num: 12, name: 'Nolan Crawford', pos: 'WR', ovr: 90, arch: 'Possession', role: 'Franchise Elite WR', age: 27, birthday: '1999-03-19', college: 'Michigan', height: 76, weight: 215, experience_years: 5, clutch_factor: 92, draftYear: 2021, draftTeam: 'HOU', draftRound: 3, draftPick: 89, spd: 88, acc: 91, agi: 88, str: 78, awr: 88, sta: 92, inj: 90, cat: 91, rte: 89, catchingTraffic: 92, spectacularCatch: 88, release: 84, jump: 90, juke: 74, breakTackle: 82, elusiveness: 74, changeOfDirection: 85, ballCarrying: 84, bsv: 82, skinTone: 2, faceIdx: 2, hairIdx: 4, hairColor: 'black', tend: ['contested_catch', 'red_zone_target', 'loves_medium_shots'], potential: 91, contract: { totalValue: 72.5, incentiveCap: 75.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 52.0, annualBreakdown: [ { year: 2026, cash: 24.1 }, { year: 2027, cash: 24.1 } ] }, awards: [ { icon: "🏟️", label: "PRO BOWL TARGET", desc: "Top-Tier Production Threat", year: 2024 } ] },
      { num: 3, name: 'Tyler Dash', pos: 'WR', ovr: 85, arch: 'Deep Threat', role: 'Starting Speed Target', age: 26, birthday: '1999-10-29', college: 'Houston', height: 68, weight: 165, experience_years: 4, clutch_factor: 88, draftYear: 2023, draftTeam: 'HOU', draftRound: 3, draftPick: 69, spd: 95, acc: 96, agi: 93, str: 50, awr: 84, sta: 90, inj: 85, cat: 84, rte: 83, catchingTraffic: 72, spectacularCatch: 85, release: 82, jump: 81, juke: 90, elusiveness: 92, changeOfDirection: 94, ballCarrying: 72, bsv: 70, skinTone: 2, faceIdx: 5, hairIdx: 6, hairColor: 'black', tend: ['deep_threat', 'yac_threat', 'loves_deep_shots'], potential: 88, contract: { totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.4, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: [] },
      { num: 18, name: 'Julian North', pos: 'WR', ovr: 79, arch: 'Slot', role: 'Starting Inside Target', age: 23, birthday: '2002-11-25', college: 'Iowa State', height: 71, weight: 190, experience_years: 1, clutch_factor: 78, draftYear: 2025, draftTeam: 'HOU', draftRound: 4, draftPick: 114, spd: 90, acc: 92, agi: 91, str: 58, awr: 78, sta: 87, inj: 89, cat: 81, rte: 82, catchingTraffic: 76, spectacularCatch: 78, release: 74, jump: 83, juke: 84, elusiveness: 86, changeOfDirection: 90, ballCarrying: 78, bsv: 76, skinTone: 2, faceIdx: 11, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat', 'crisp_routes'], potential: 86, contract: { totalValue: 4.8, incentiveCap: 5.1, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.9, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.25 } ] }, awards: [] },
      { num: 81, name: 'Jordan Fletcher', pos: 'WR', ovr: 78, arch: 'Possession', role: 'Rookie WR Target', age: 23, birthday: '2003-01-18', college: 'Clemson', height: 75, weight: 205, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'HOU', draftRound: 3, draftPick: 85, spd: 87, acc: 89, agi: 85, str: 74, awr: 72, sta: 86, inj: 91, cat: 82, rte: 77, catchingTraffic: 81, spectacularCatch: 83, release: 76, jump: 88, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tend: ['contested_catch', 'loves_medium_shots', 'red_zone_target'], potential: 87, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.25, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.25 }, { year: 2028, cash: 1.35 } ] }, awards: [] },
      { num: 14, name: 'Joshua King', pos: 'WR', ovr: 76, arch: 'Deep Threat', role: 'Rotational Receiver Depth', age: 26, birthday: '1999-10-10', college: 'Stanford', height: 74, weight: 204, experience_years: 4, clutch_factor: 74, draftYear: 2022, draftTeam: 'LAC', draftRound: 6, draftPick: 214, spd: 91, acc: 90, agi: 87, str: 62, awr: 76, sta: 85, inj: 84, cat: 78, rte: 75, catchingTraffic: 70, spectacularCatch: 81, release: 73, jump: 84, skinTone: 0, faceIdx: 14, hairIdx: 3, hairColor: 'brown', tend: ['deep_threat', 'loves_deep_shots'], potential: 77, contract: { totalValue: 2.1, incentiveCap: 2.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 2.1 } ] }, awards: [] },
      { num: 19, name: 'Xavier Harrison', pos: 'WR', ovr: 72, arch: 'Possession', role: 'Reserve Receiver Depth', age: 26, birthday: '2000-06-01', college: 'Iowa State', height: 75, weight: 205, experience_years: 3, clutch_factor: 70, draftYear: 2023, draftTeam: 'HOU', draftRound: 6, draftPick: 205, spd: 86, acc: 88, agi: 84, str: 68, awr: 74, sta: 84, inj: 88, cat: 77, rte: 74, catchingTraffic: 75, release: 70, jump: 85, skinTone: 2, faceIdx: 9, hairIdx: 4, hairColor: 'black', tend: ['loves_medium_shots'], potential: 75, contract: { totalValue: 3.8, incentiveCap: 4.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },
      { num: 84, name: 'Jarred Watson', pos: 'WR', ovr: 73, arch: 'Slot', role: 'Reserve Receiver Depth', age: 27, birthday: '1999-04-04', college: 'Penn', height: 74, weight: 215, experience_years: 6, clutch_factor: 79, draftYear: 2020, draftTeam: 'KC', draftRound: 5, draftPick: 177, spd: 87, acc: 88, agi: 85, str: 66, awr: 77, sta: 85, inj: 86, cat: 79, rte: 76, catchingTraffic: 74, release: 72, jump: 82, skinTone: 2, faceIdx: 15, hairIdx: 1, hairColor: 'black', tend: ['loves_short_shots', 'check_down'], potential: 73, contract: { totalValue: 1.4, incentiveCap: 1.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION x3", desc: "Super Bowl Championship Legacy", year: 2025 } ] },
      { num: 86, name: 'Dorian Shepherd', pos: 'TE', ovr: 83, arch: 'Receiving', role: 'Franchise Starting TE', age: 26, birthday: '1999-10-11', college: 'Stanford', height: 77, weight: 244, experience_years: 8, clutch_factor: 85, draftYear: 2018, draftTeam: 'DAL', draftRound: 4, draftPick: 137, spd: 81, acc: 85, agi: 83, str: 78, awr: 86, sta: 89, inj: 88, cat: 84, rte: 82, catchingTraffic: 83, spectacularCatch: 78, release: 74, jump: 86, juke: 68, breakTackle: 70, elusiveness: 66, changeOfDirection: 80, ballCarrying: 80, bsv: 78, blk: 74, leadBlocking: 68, impactBlocking: 74, skinTone: 0, faceIdx: 2, hairIdx: 2, hairColor: 'brown', tend: ['loves_medium_shots', 'Vertical_Threat', 'contested_catch'], potential: 84, contract: { totalValue: 36.0, incentiveCap: 39.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 18.0, annualBreakdown: [ { year: 2026, cash: 12.0 } ] }, awards: [] },
      { num: 87, name: 'Franklin Maxwell', pos: 'TE', ovr: 77, arch: 'Blocking', role: 'Inline Rotational TE', age: 28, birthday: '1997-12-07', college: 'LSU', height: 76, weight: 250, experience_years: 5, clutch_factor: 76, draftYear: 2021, draftTeam: 'NO', draftRound: 7, draftPick: 229, spd: 78, acc: 81, agi: 76, str: 84, awr: 80, sta: 86, inj: 85, cat: 74, rte: 70, catchingTraffic: 75, release: 66, jump: 81, blk: 84, leadBlocking: 80, impactBlocking: 82, pbp: 72, rbp: 83, skinTone: 0, faceIdx: 6, hairIdx: 1, hairColor: 'dark_brown', tend: ['block_tight', 'block_inside', 'loves_short_shots'], potential: 77, contract: { totalValue: 6.5, incentiveCap: 7.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.1, annualBreakdown: [ { year: 2026, cash: 3.25 } ] }, awards: [] },
      // ── LEFT TACKLES (LT) ────────────────────────────────────────────────────────

      { num: 74, name: 'Aaron Emerson', pos: 'LT', ovr: 81, arch: 'Run Blocker', role: 'Starting Left Tackle', age: 23, birthday: '2003-06-12', college: 'Minnesota', height: 78, weight: 330, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'HOU', draftRound: 1, draftPick: 23, spd: 68, acc: 75, agi: 72, str: 91, awr: 74, sta: 90, inj: 93, blk: 83, leadBlocking: 85, impactBlocking: 86, pbp: 78, rbp: 85, pbf: 75, rbf: 82, potential: 91, contract: { totalValue: 14.8, incentiveCap: 15.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 14.8, annualBreakdown: [ { year: 2026, cash: 2.8 }, { year: 2027, cash: 3.3 }, { year: 2028, cash: 3.9 }, { year: 2029, cash: 4.8 } ] }, awards: [] },
      { num: 71, name: 'Bryce Fisher', pos: 'LT', ovr: 76, arch: 'Pass Protector', role: 'Swing Tackle Depth', age: 23, birthday: '2003-03-25', college: 'Notre Dame', height: 78, weight: 312, experience_years: 2, clutch_factor: 75, draftYear: 2024, draftTeam: 'HOU', draftRound: 2, draftPick: 59, spd: 65, acc: 71, agi: 70, str: 88, awr: 77, sta: 87, inj: 89, blk: 76, leadBlocking: 72, impactBlocking: 75, pbp: 78, rbp: 74, pbf: 77, rbf: 71, potential: 84, contract: { totalValue: 5.6, incentiveCap: 6.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 2.1, annualBreakdown: [ { year: 2026, cash: 1.35 }, { year: 2027, cash: 1.45 } ] }, awards: [] },

      // ── LEFT GUARDS (LG) ────────────────────────────────────────────────────────

      { num: 77, name: 'Weston Taylor', pos: 'LG', ovr: 88, arch: 'Run Blocker', role: 'Elite Starting Guard', age: 31, birthday: '1994-11-21', college: 'Virginia Tech', height: 76, weight: 315, experience_years: 8, clutch_factor: 87, draftYear: 2018, draftTeam: 'CLE', draftRound: 5, draftPick: 166, spd: 62, acc: 70, agi: 66, str: 94, awr: 91, sta: 92, inj: 91, blk: 90, leadBlocking: 92, impactBlocking: 94, pbp: 84, rbp: 93, pbf: 82, rbf: 91, potential: 88, contract: { totalValue: 42.0, incentiveCap: 45.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 24.0, annualBreakdown: [ { year: 2026, cash: 13.5 }, { year: 2027, cash: 14.5 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Blocker", year: 2024 } ] },
      { num: 63, name: 'Ethan Browning', pos: 'LG', ovr: 75, arch: 'Pass Protector', role: 'Interior Swing Reserve', age: 29, birthday: '1996-09-17', college: 'SMU', height: 74, weight: 320, experience_years: 6, clutch_factor: 74, draftYear: 2020, draftTeam: 'DET', draftRound: 7, draftPick: 250, spd: 61, acc: 66, agi: 65, str: 86, awr: 80, sta: 85, inj: 84, blk: 75, leadBlocking: 73, impactBlocking: 74, pbp: 78, rbp: 73, pbf: 76, rbf: 71, potential: 75, contract: { totalValue: 2.2, incentiveCap: 2.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: [] },

      // ── CENTERS (C) ──────────────────────────────────────────────────────────────

      { num: 61, name: 'Kyler Rutherford', pos: 'C', ovr: 75, arch: 'Athletic', role: 'Starting Center', age: 23, birthday: '2003-04-19', college: 'Georgia State', height: 76, weight: 310, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'HOU', draftRound: 3, draftPick: 87, spd: 67, acc: 73, agi: 72, str: 87, awr: 72, sta: 88, inj: 91, blk: 76, leadBlocking: 77, impactBlocking: 75, pbp: 74, rbp: 76, pbf: 73, rbf: 74, potential: 86, contract: { totalValue: 4.8, incentiveCap: 5.1, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.15 }, { year: 2028, cash: 1.25 }, { year: 2029, cash: 1.35 } ] }, awards: [] },
      { num: 68, name: 'Jason Armstrong', pos: 'C', ovr: 72, arch: 'Run Blocker', role: 'Interior Line Reserve', age: 25, birthday: '2000-11-14', college: 'Troy', height: 75, weight: 308, experience_years: 3, clutch_factor: 70, draftYear: 2023, draftTeam: 'NE', draftRound: 4, draftPick: 107, spd: 59, acc: 65, agi: 63, str: 85, awr: 74, sta: 84, inj: 86, blk: 72, leadBlocking: 73, impactBlocking: 70, pbp: 68, rbp: 74, pbf: 66, rbf: 71, potential: 75, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },

      // ── RIGHT GUARDS (RG) ────────────────────────────────────────────────────────

      { num: 67, name: 'Edward Isley', pos: 'RG', ovr: 81, arch: 'Run Blocker', role: 'Starting Right Guard', age: 27, birthday: '1999-02-10', college: 'LSU', height: 75, weight: 315, experience_years: 4, clutch_factor: 79, draftYear: 2022, draftTeam: 'MIN', draftRound: 2, draftPick: 59, spd: 63, acc: 71, agi: 68, str: 90, awr: 82, sta: 89, inj: 88, blk: 82, leadBlocking: 84, impactBlocking: 83, pbp: 77, rbp: 84, pbf: 75, rbf: 82, potential: 83, contract: { totalValue: 5.8, incentiveCap: 6.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.1, annualBreakdown: [ { year: 2026, cash: 1.45 } ] }, awards: [] },
      { num: 62, name: 'Felix Newton', pos: 'RG', ovr: 74, arch: 'Blocking', role: 'Interior Line Reserve', age: 23, birthday: '2003-02-28', college: 'Oklahoma', height: 76, weight: 332, experience_years: 0, clutch_factor: 71, draftYear: 2026, draftTeam: 'HOU', draftRound: 5, draftPick: 153, spd: 60, acc: 68, agi: 64, str: 89, awr: 68, sta: 84, inj: 91, blk: 74, leadBlocking: 77, impactBlocking: 76, pbp: 70, rbp: 76, pbf: 68, rbf: 73, potential: 82, contract: { totalValue: 4.15, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.16, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.0 }, { year: 2028, cash: 1.05 }, { year: 2029, cash: 1.15 } ] }, awards: [] },

      // ── RIGHT TACKLES (RT) ────────────────────────────────────────────────────────

      { num: 72, name: 'Bradley Smith', pos: 'RT', ovr: 86, arch: 'Pass Protector', role: 'Franchise Right Tackle', age: 30, birthday: '1996-03-25', college: 'Auburn', height: 78, weight: 315, experience_years: 8, clutch_factor: 86, draftYear: 2018, draftTeam: 'IND', draftRound: 2, draftPick: 37, spd: 67, acc: 74, agi: 72, str: 91, awr: 89, sta: 92, inj: 88, blk: 87, leadBlocking: 80, impactBlocking: 84, pbp: 90, rbp: 83, pbf: 89, rbf: 81, potential: 86, contract: { totalValue: 72.0, incentiveCap: 76.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 42.0, annualBreakdown: [ { year: 2026, cash: 17.5 }, { year: 2027, cash: 18.0 }, { year: 2028, cash: 18.5 } ] }, awards: [] },
      { num: 75, name: 'Trenton Brownfield', pos: 'RT', ovr: 81, arch: 'Pass Protector', role: 'Veteran Tackle Depth', age: 33, birthday: '1993-04-13', college: 'Florida', height: 80, weight: 370, experience_years: 11, clutch_factor: 81, draftYear: 2015, draftTeam: 'SF', draftRound: 7, draftPick: 244, spd: 58, acc: 68, agi: 62, str: 95, awr: 84, sta: 82, inj: 78, blk: 80, leadBlocking: 75, impactBlocking: 83, pbp: 84, rbp: 78, pbf: 82, rbf: 74, potential: 81, contract: { totalValue: 4.5, incentiveCap: 5.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION x1", desc: "Super Bowl Championship Ring", year: 2018 } ] },

      // ── EDGE RUSHERS (LEDGE / REDGE) ─────────────────────────────────────────────

      { num: 51, name: 'William Archer', pos: 'LE', ovr: 92, arch: 'Pass Rusher', role: 'Franchise Elite Edge', age: 24, birthday: '2001-09-02', college: 'Alabama', height: 75, weight: 243, experience_years: 3, clutch_factor: 92, draftYear: 2023, draftTeam: 'HOU', draftRound: 1, draftPick: 3, spd: 87, acc: 91, agi: 88, str: 84, awr: 89, sta: 92, inj: 90, playRecognition: 90, tak: 83, psr: 92, cov: 35, hitPower: 82, zoneCoverage: 25, manCoverage: 18, press: 10, potential: 96, contract: { totalValue: 35.2, incentiveCap: 35.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 35.2, annualBreakdown: [ { year: 2026, cash: 9.1 } ] }, awards: [ { icon: "🏆", label: "DEFENSIVE ROOKIE OF THE YEAR", desc: "Elite First Year Campaign", year: 2023 } ] },
      { num: 92, name: 'Dorian Hayes', pos: 'LE', ovr: 74, arch: 'Situational Rusher', role: 'Edge Defender Depth', age: 26, birthday: '2000-01-21', college: 'TCU', height: 76, weight: 275, experience_years: 3, clutch_factor: 72, draftYear: 2023, draftTeam: 'HOU', draftRound: 4, draftPick: 109, spd: 80, acc: 85, agi: 78, str: 82, awr: 74, sta: 84, inj: 85, playRecognition: 74, tak: 72, psr: 75, hitPower: 76, potential: 80, contract: { totalValue: 4.3, incentiveCap: 4.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },
      { num: 55, name: 'Darnell Hunter', pos: 'RE', ovr: 91, arch: 'Pass Rusher', role: 'Elite Edge Disruptor', age: 31, birthday: '1994-10-29', college: 'LSU', height: 77, weight: 263, experience_years: 11, clutch_factor: 90, draftYear: 2015, draftTeam: 'MIN', draftRound: 3, draftPick: 88, spd: 85, acc: 89, agi: 86, str: 85, awr: 91, sta: 91, inj: 88, playRecognition: 91, tak: 82, psr: 92, cov: 40, hitPower: 80, zoneCoverage: 32, manCoverage: 25, press: 10, potential: 91, contract: { totalValue: 49.0, incentiveCap: 51.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 29.0, annualBreakdown: [ { year: 2026, cash: 24.5 } ] }, awards: [ { icon: "🏟️", label: "PRO BOWL SELECTION", desc: "Multi-Year Sack Master", year: 2024 } ] },
      { num: 90, name: 'Jalen Crawford', pos: 'RE', ovr: 81, arch: 'Power Rusher', role: 'Situational Edge Anchor', age: 33, birthday: '1993-02-14', college: 'South Carolina', height: 77, weight: 266, experience_years: 12, clutch_factor: 83, draftYear: 2014, draftTeam: 'HOU', draftRound: 1, draftPick: 1, spd: 78, acc: 84, agi: 80, str: 87, awr: 85, sta: 82, inj: 80, playRecognition: 86, tak: 77, psr: 81, hitPower: 81, potential: 81, contract: { totalValue: 12.0, incentiveCap: 13.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 3.5, annualBreakdown: [ { year: 2026, cash: 12.0 } ] }, awards: [] },

      // ── DEFENSIVE TACKLES (DT) ───────────────────────────────────────────────────

      { num: 93, name: 'Thomas Thornton', pos: 'DT', ovr: 73, arch: 'Nose Tackle', role: 'Interior Line Reserve', age: 26, birthday: '2000-09-09', college: 'Ohio State', height: 74, weight: 296, experience_years: 5, clutch_factor: 70, draftYear: 2021, draftTeam: 'CLE', draftRound: 4, draftPick: 132, spd: 63, acc: 71, agi: 65, str: 86, awr: 74, sta: 82, inj: 85, playRecognition: 72, tak: 73, psr: 68, hitPower: 74, potential: 75, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },
      { num: 97, name: 'Logan Blackwood', pos: 'DT', ovr: 78, arch: 'Interior Penetrator', role: 'Interior Line Rotation', age: 26, birthday: '2000-04-22', college: 'Houston', height: 78, weight: 283, experience_years: 4, clutch_factor: 76, draftYear: 2022, draftTeam: 'TB', draftRound: 2, draftPick: 33, spd: 74, acc: 81, agi: 76, str: 88, awr: 80, sta: 85, inj: 86, playRecognition: 79, tak: 75, psr: 79, hitPower: 77, potential: 83, contract: { totalValue: 4.8, incentiveCap: 5.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: [] },
      { num: 98, name: 'Sheldon Reynolds', pos: 'DT', ovr: 83, arch: 'Interior Penetrator', role: 'Starting Defensive Tackle', age: 32, birthday: '1994-04-02', college: 'Louisville', height: 74, weight: 305, experience_years: 10, clutch_factor: 84, draftYear: 2016, draftTeam: 'NO', draftRound: 1, draftPick: 12, spd: 68, acc: 76, agi: 71, str: 91, awr: 87, sta: 84, inj: 80, playRecognition: 88, tak: 82, psr: 83, hitPower: 80, potential: 83, contract: { totalValue: 24.5, incentiveCap: 26.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 9.5, annualBreakdown: [ { year: 2026, cash: 9.75 } ] }, awards: [] },
      { num: 91, name: 'Kyler Masters', pos: 'DT', ovr: 72, arch: 'Run Wall', role: 'Interior Line Depth', age: 23, birthday: '2002-12-10', college: 'Ohio State', height: 75, weight: 315, experience_years: 2, clutch_factor: 71, draftYear: 2024, draftTeam: 'LAR', draftRound: 6, draftPick: 213, spd: 62, acc: 71, agi: 64, str: 89, awr: 70, sta: 83, inj: 90, playRecognition: 69, tak: 74, psr: 68, hitPower: 76, potential: 81, contract: { totalValue: 4.15, incentiveCap: 4.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.16, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: [] },

      // ── LINEBACKERS (MLB / LB) ───────────────────────────────────────────────────

      { num: 45, name: 'Austin Sterling', pos: 'MLB', ovr: 86, arch: 'Field General', role: 'Starting Middle Linebacker', age: 28, birthday: '1997-11-04', college: 'Florida Atlantic', height: 73, weight: 228, experience_years: 7, clutch_factor: 88, draftYear: 2019, draftTeam: 'SF', draftRound: 5, draftPick: 148, spd: 85, acc: 88, agi: 86, str: 80, awr: 88, sta: 92, inj: 87, playRecognition: 89, tak: 87, psr: 72, cov: 82, hitPower: 85, zoneCoverage: 84, manCoverage: 74, press: 45, potential: 87, contract: { totalValue: 34.0, incentiveCap: 36.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 21.5, annualBreakdown: [ { year: 2026, cash: 11.5 }, { year: 2027, cash: 12.5 } ] }, awards: [] },
      { num: 43, name: 'Wesley Woodward', pos: 'MLB', ovr: 75, arch: 'Coverage LB', role: 'Rookie Linebacker Depth', age: 22, birthday: '2004-03-15', college: 'Clemson', height: 75, weight: 230, experience_years: 0, clutch_factor: 75, draftYear: 2026, draftTeam: 'HOU', draftRound: 3, draftPick: 86, spd: 84, acc: 86, agi: 84, str: 75, awr: 71, sta: 86, inj: 92, playRecognition: 70, tak: 74, psr: 64, cov: 74, hitPower: 76, zoneCoverage: 75, manCoverage: 66, press: 40, potential: 86, contract: { totalValue: 5.1, incentiveCap: 5.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.15, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 } ] }, awards: [] },
      { num: 40, name: 'Elijah Speedman', pos: 'LB', ovr: 83, arch: 'Versatile Coverage LB', role: 'Starting Outside Linebacker', age: 27, birthday: '1999-06-01', college: 'Tarleton State', height: 75, weight: 224, experience_years: 5, clutch_factor: 84, draftYear: 2021, draftTeam: 'IND', draftRound: 5, draftPick: 165, spd: 86, acc: 89, agi: 87, str: 76, awr: 84, sta: 90, inj: 88, playRecognition: 85, tak: 83, psr: 68, cov: 80, hitPower: 80, zoneCoverage: 81, manCoverage: 71, press: 45, potential: 84, contract: { totalValue: 14.5, incentiveCap: 15.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 6.5, annualBreakdown: [ { year: 2026, cash: 7.0 } ] }, awards: [] },
      { num: 39, name: 'Henry Towers', pos: 'LB', ovr: 79, arch: 'Run Stuffer', role: 'Linebacker Depth Rotation', age: 25, birthday: '2001-08-13', college: 'Alabama', height: 74, weight: 228, experience_years: 3, clutch_factor: 78, draftYear: 2023, draftTeam: 'HOU', draftRound: 5, draftPick: 167, spd: 83, acc: 86, agi: 81, str: 79, awr: 80, sta: 87, inj: 90, playRecognition: 81, tak: 80, psr: 70, cov: 71, hitPower: 79, zoneCoverage: 72, manCoverage: 60, press: 35, potential: 83, contract: { totalValue: 4.4, incentiveCap: 4.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },
      { num: 42, name: 'Marcus Maples', pos: 'LB', ovr: 76, arch: 'Coverage LB', role: 'Linebacker Depth', age: 25, birthday: '2001-03-04', college: 'Sacramento State', height: 75, weight: 217, experience_years: 2, clutch_factor: 73, draftYear: 2024, draftTeam: 'NE', draftRound: 3, draftPick: 76, spd: 84, acc: 86, agi: 85, str: 74, awr: 75, sta: 85, inj: 86, playRecognition: 74, tak: 74, psr: 60, cov: 76, hitPower: 74, zoneCoverage: 77, manCoverage: 70, press: 40, potential: 82, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 1.2 }, { year: 2027, cash: 1.3 } ] }, awards: [] },

      // ── CORNERBACKS (CB) ─────────────────────────────────────────────────────────

      { num: 21, name: 'Dorian Sterling', pos: 'CB', ovr: 89, arch: 'Shutdown Corner', role: 'Starting Boundary Corner', age: 24, birthday: '2001-06-20', college: 'LSU', height: 72, weight: 190, experience_years: 4, clutch_factor: 90, draftYear: 2022, draftTeam: 'HOU', draftRound: 1, draftPick: 3, spd: 93, acc: 94, agi: 92, str: 64, awr: 88, sta: 93, inj: 84, cat: 78, rte: 35, changeOfDirection: 93, playRecognition: 88, bsv: 72, tak: 68, psr: 10, cov: 89, hitPower: 62, zoneCoverage: 88, manCoverage: 90, press: 88, potential: 93, contract: { totalValue: 34.6, incentiveCap: 34.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 34.6, annualBreakdown: [ { year: 2026, cash: 8.65 } ] }, awards: [] },
      { num: 23, name: 'Trenton Smythe', pos: 'CB', ovr: 74, arch: 'Zone Specialist', role: 'Cornerback Depth', age: 30, birthday: '1996-07-20', college: 'Central Arkansas', height: 71, weight: 190, experience_years: 6, clutch_factor: 75, draftYear: 2018, draftTeam: 'KC', draftRound: 6, draftPick: 196, spd: 91, acc: 90, agi: 87, str: 58, awr: 76, sta: 85, inj: 88, cat: 66, changeOfDirection: 86, playRecognition: 74, bsv: 64, tak: 60, cov: 73, zoneCoverage: 76, manCoverage: 68, press: 66, potential: 74, contract: { totalValue: 2.1, incentiveCap: 2.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 2.1 } ] }, awards: [] },
      { num: 4, name: 'Kyler Lawson', pos: 'CB', ovr: 81, arch: 'Man Coverage Corner', role: 'Starting Boundary Corner', age: 22, birthday: '2004-01-23', college: 'Georgia', height: 71, weight: 180, experience_years: 2, clutch_factor: 82, draftYear: 2024, draftTeam: 'HOU', draftRound: 2, draftPick: 42, spd: 90, acc: 92, agi: 91, str: 60, awr: 81, sta: 91, inj: 89, cat: 74, rte: 30, changeOfDirection: 90, playRecognition: 81, bsv: 68, tak: 66, psr: 10, cov: 81, hitPower: 58, zoneCoverage: 78, manCoverage: 83, press: 80, potential: 88, contract: { totalValue: 5.8, incentiveCap: 6.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.45, annualBreakdown: [ { year: 2026, cash: 1.35 } ] }, awards: [] },
      { num: 24, name: 'Jared Stanford', pos: 'CB', ovr: 72, arch: 'Slot', role: 'Nickel CB Rotation', age: 24, birthday: '2001-11-10', college: 'Virginia', height: 71, weight: 190, experience_years: 2, clutch_factor: 70, draftYear: 2024, draftTeam: 'MIN', draftRound: 4, draftPick: 108, spd: 89, acc: 90, agi: 88, str: 58, awr: 73, sta: 85, inj: 86, cat: 68, changeOfDirection: 88, playRecognition: 72, bsv: 65, tak: 62, cov: 72, zoneCoverage: 74, manCoverage: 70, press: 68, potential: 79, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: [] },
      { num: 5, name: 'Jordan Pierce', pos: 'CB', ovr: 83, arch: 'Slot', role: 'Starting Slot Nickel', age: 26, birthday: '2000-06-29', college: 'Baylor', height: 71, weight: 200, experience_years: 4, clutch_factor: 85, draftYear: 2022, draftTeam: 'HOU', draftRound: 2, draftPick: 37, spd: 91, acc: 92, agi: 90, str: 70, awr: 84, sta: 90, inj: 88, cat: 76, spectacularCatch: 72, jump: 86, playRecognition: 85, tak: 78, psr: 15, cov: 82, hitPower: 76, zoneCoverage: 84, manCoverage: 79, press: 74, potential: 86, contract: { totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.38, annualBreakdown: [ { year: 2026, cash: 1.38 } ] }, awards: [] },
      { num: 27, name: 'Austin Howard', pos: 'CB', ovr: 70, arch: 'Zone Coverer', role: 'Nickel CB Depth', age: 23, birthday: '2002-12-14', college: 'Virginia Tech', height: 72, weight: 195, experience_years: 0, clutch_factor: 68, draftYear: 2026, draftTeam: 'HOU', draftRound: 6, draftPick: 194, spd: 89, acc: 91, agi: 86, str: 60, awr: 67, sta: 84, inj: 91, cat: 64, changeOfDirection: 85, playRecognition: 67, bsv: 63, tak: 61, cov: 70, zoneCoverage: 73, manCoverage: 65, press: 68, potential: 82, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 0.92 } ] }, awards: [] },

      // ── SAFETIES: SS / FS ───────────────────────────────────────────────────────

      { num: 32, name: 'Ray Blackwood', pos: 'SS', ovr: 84, arch: 'Run-Stuffing Safety', role: 'Starting Strong Safety', age: 25, birthday: '2001-03-02', college: 'Middle Tennessee', height: 73, weight: 203, experience_years: 3, clutch_factor: 84, draftYear: 2023, draftTeam: 'PHI', draftRound: 7, draftPick: 245, spd: 88, acc: 90, agi: 87, str: 75, awr: 85, sta: 92, inj: 90, cat: 74, playRecognition: 86, tak: 81, psr: 10, cov: 82, hitPower: 80, zoneCoverage: 83, manCoverage: 75, press: 60, potential: 88, contract: { totalValue: 4.8, incentiveCap: 5.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },
      { num: 26, name: 'Marcus Stewart', pos: 'SS', ovr: 77, arch: 'Hybrid Safety', role: 'Safety Roster Depth', age: 32, birthday: '1993-09-16', college: 'North Carolina', height: 71, weight: 200, experience_years: 10, clutch_factor: 78, draftYear: 2016, draftTeam: 'TB', draftRound: 4, draftPick: 108, spd: 86, acc: 88, agi: 85, str: 72, awr: 82, sta: 86, inj: 82, playRecognition: 81, tak: 74, psr: 12, cov: 76, hitPower: 74, zoneCoverage: 77, manCoverage: 71, press: 58, potential: 77, contract: { totalValue: 2.4, incentiveCap: 2.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 2.4 } ] }, awards: [] },
      { num: 28, name: 'Colin Bowman', pos: 'FS', ovr: 83, arch: 'Deep Centerfielder', role: 'Starting Free Safety', age: 21, birthday: '2004-12-30', college: 'USC', height: 75, weight: 205, experience_years: 1, clutch_factor: 87, draftYear: 2025, draftTeam: 'HOU', draftRound: 3, draftPick: 78, spd: 91, acc: 92, agi: 90, str: 68, awr: 80, sta: 93, inj: 91, cat: 81, spectacularCatch: 78, jump: 89, playRecognition: 82, tak: 74, psr: 10, cov: 84, hitPower: 72, zoneCoverage: 86, manCoverage: 78, press: 64, potential: 92, contract: { totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.4, annualBreakdown: [ { year: 2026, cash: 1.3 }, { year: 2027, cash: 1.4 } ] }, awards: [] },
      { num: 31, name: 'Kyler Ramsay', pos: 'FS', ovr: 76, arch: 'Coverage Safety', role: 'Backup Free Safety', age: 22, birthday: '2004-04-15', college: 'USC', height: 72, weight: 195, experience_years: 0, clutch_factor: 73, draftYear: 2026, draftTeam: 'HOU', draftRound: 4, draftPick: 116, spd: 88, acc: 89, agi: 86, str: 65, awr: 71, sta: 86, inj: 91, playRecognition: 73, tak: 72, cov: 75, hitPower: 70, zoneCoverage: 77, manCoverage: 70, press: 55, potential: 86, contract: { totalValue: 4.4, incentiveCap: 4.7, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.05 } ] }, awards: [] },
      // ── SPECIAL TEAMS (ST) ───────────────────────────────────────────────────────
      { num: 15, name: 'Jason Fairford', pos: 'K', ovr: 84, arch: 'Accuracy', role: 'Starting Placekicker', age: 31, birthday: '1994-01-29', college: 'UCLA', height: 72, weight: 183, experience_years: 10, clutch_factor: 93, draftYear: 2016, draftTeam: 'HOU', draftRound: 7, draftPick: 256, spd: 70, acc: 72, agi: 65, str: 60, awr: 88, sta: 94, inj: 93, thp: 40, tha: 35, powerMoves: 86, finesseMoves: 91, potential: 84, contract: { totalValue: 15.9, incentiveCap: 16.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 11.0, annualBreakdown: [ { year: 2026, cash: 5.3 } ] }, awards: [] },
      { num: 6, name: 'Kyle Krueger', pos: 'P', ovr: 75, arch: 'Directional', role: 'Starting Punter', age: 24, birthday: '2002-04-12', college: 'South Carolina', height: 76, weight: 212, experience_years: 1, clutch_factor: 76, draftYear: 2025, draftTeam: 'HOU', draftRound: 7, draftPick: 240, spd: 66, acc: 70, agi: 64, str: 66, awr: 74, sta: 91, inj: 93, thp: 58, tha: 48, powerMoves: 82, finesseMoves: 81, potential: 83, contract: { totalValue: 2.8, incentiveCap: 3.1, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.9 } ] }, awards: [] }
    ],
  },
  IND: {
    abbr: 'IND', team: 'Indianapolis C',
    coaching: { hc: 'Shane Steichen', off: 'Run Heavy', def: 'Zone Coverage', fourthDownAggression: 72, tempo: 'Average', notes: 'Run-first identity behind J. Taylor; play-action shots' },
    players: [
      // ── QUARTERBACKS (QB) ────────────────────────────────────────────────────────
      { num: 5, name: 'Arthur Richardson', pos: 'QB', ovr: 74, arch: 'Dual Threat', role: 'Franchise Dynamic QB', age: 24, birthday: '2002-05-22', college: 'Florida', height: 76, weight: 244, experience_years: 3, clutch_factor: 78, draftYear: 2023, draftTeam: 'IND', draftRound: 1, draftPick: 4, spd: 89, acc: 92, agi: 88, str: 84, awr: 74, sta: 91, inj: 82, thp: 95, tha: 71, throwOnRun: 85, throwUnderPressure: 70, breakSack: 90, playAction: 82, skinTone: 2, faceIdx: 4, hairIdx: 3, hairColor: 'black', tend: ['scramble_often', 'aggressive_deep', 'escape_pressure', 'rpo_run'], potential: 85, contract: { totalValue: 33.9, incentiveCap: 33.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 33.9, annualBreakdown: [ { year: 2026, cash: 8.47 } ] }, awards: [] },
      
      { num: 10, name: 'Raymond Leonard', pos: 'QB', ovr: 70, arch: 'Mobile Passer', role: 'Rookie Prospect Depth', age: 22, birthday: '2003-09-13', college: 'Notre Dame', height: 76, weight: 216, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'IND', draftRound: 4, draftPick: 110, spd: 83, acc: 86, agi: 82, str: 70, awr: 68, sta: 84, inj: 90, thp: 88, tha: 75, throwOnRun: 80, throwUnderPressure: 70, breakSack: 75, playAction: 78, skinTone: 0, faceIdx: 5, hairIdx: 2, hairColor: 'light_brown', tend: ['scramble_often', 'escape_pressure', 'play_action'], potential: 85, contract: { totalValue: 4.4, incentiveCap: 4.6, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: [] },

      // ── RUNNING BACKS (RB) ───────────────────────────────────────────────────────

      { num: 28, name: 'Jordan Taylor', pos: 'RB', ovr: 91, arch: 'Power', role: 'Franchise Elite RB', age: 27, birthday: '1999-01-25', college: 'Wisconsin', height: 70, weight: 226, experience_years: 6, clutch_factor: 90, draftYear: 2020, draftTeam: 'IND', draftRound: 2, draftPick: 41, spd: 92, acc: 93, agi: 88, str: 88, awr: 89, sta: 92, inj: 88, juke: 84, breakTackle: 92, stiffArm: 89, elusiveness: 78, changeOfDirection: 86, ballCarrying: 88, bsv: 86, cat: 76, rte: 70, skinTone: 2, faceIdx: 2, hairIdx: 4, hairColor: 'black', tend: ['break_tackles', 'home_run_hitter', 'patient_runner'], potential: 91, contract: { totalValue: 42.0, incentiveCap: 44.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 26.5, annualBreakdown: [ { year: 2026, cash: 14.0 } ] }, awards: [ { icon: "🏆", label: "RUSHING CHAMPION", desc: "Elite League Leading Campaign", year: 2021 } ] },
      { num: 21, name: 'Devon Giddens', pos: 'RB', ovr: 76, arch: 'Elusive', role: 'Rookie Backup Back', age: 23, birthday: '2003-08-30', college: 'Kansas State', height: 73, weight: 212, experience_years: 0, clutch_factor: 73, draftYear: 2026, draftTeam: 'IND', draftRound: 3, draftPick: 79, spd: 88, acc: 90, agi: 89, str: 74, awr: 72, sta: 86, inj: 91, juke: 82, breakTackle: 73, elusiveness: 80, changeOfDirection: 88, ballCarrying: 78, bsv: 76, skinTone: 2, faceIdx: 9, hairIdx: 1, hairColor: 'black', tend: ['home_run_hitter', 'cutback'], potential: 86, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.25, annualBreakdown: [ { year: 2026, cash: 1.15 } ] }, awards: [] },
      { num: 33, name: 'Shane McGowan', pos: 'RB', ovr: 72, arch: 'Receiving', role: 'Change of Pace Depth', age: 24, birthday: '2001-11-22', college: 'Oklahoma', height: 72, weight: 210, experience_years: 1, clutch_factor: 70, draftYear: 2025, draftTeam: 'IND', draftRound: 6, draftPick: 192, spd: 87, acc: 89, agi: 86, str: 68, awr: 70, sta: 84, inj: 85, juke: 76, breakTackle: 68, elusiveness: 78, changeOfDirection: 84, ballCarrying: 74, bsv: 72, cat: 78, rte: 72, skinTone: 2, faceIdx: 11, hairIdx: 2, hairColor: 'black', tend: ['pass_catcher', 'cutback'], potential: 78, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.95 } ] }, awards: [] },

      // ── WIDE RECEIVERS (WR) ──────────────────────────────────────────────────────

      { num: 14, name: 'Austin Pierce', pos: 'WR', ovr: 84, arch: 'Deep Threat', role: 'Starting Boundary Target', age: 26, birthday: '2000-05-02', college: 'Cincinnati', height: 75, weight: 211, experience_years: 4, clutch_factor: 84, draftYear: 2022, draftTeam: 'IND', draftRound: 2, draftPick: 53, spd: 93, acc: 92, agi: 88, str: 72, awr: 84, sta: 91, inj: 90, cat: 83, rte: 81, catchingTraffic: 82, spectacularCatch: 89, release: 80, jump: 92, juke: 72, changeOfDirection: 86, ballCarrying: 80, bsv: 78, skinTone: 0, faceIdx: 3, hairIdx: 1, hairColor: 'brown', tend: ['deep_threat', 'loves_deep_shots', 'contested_catch'], potential: 86, contract: { totalValue: 6.6, incentiveCap: 7.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.5, annualBreakdown: [ { year: 2026, cash: 1.65 } ] }, awards: [] },
      { num: 10, name: 'Raymond Leonard', pos: 'QB', ovr: 70, arch: 'Mobile Passer', role: 'Rookie Prospect Depth', age: 22, birthday: '2003-09-13', college: 'Notre Dame', height: 76, weight: 216, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'IND', draftRound: 4, draftPick: 110, spd: 83, acc: 86, agi: 82, str: 70, awr: 68, sta: 84, inj: 90, thp: 88, tha: 75, throwOnRun: 80, throwUnderPressure: 70, breakSack: 75, playAction: 78, skinTone: 0, faceIdx: 5, hairIdx: 2, hairColor: 'light_brown', tend: ['scramble_often', 'escape_pressure', 'play_action'], potential: 85, contract: { totalValue: 4.8, incentiveCap: 5.1, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },
      { num: 15, name: 'Nathan Westbrook', pos: 'WR', ovr: 77, arch: 'Possession', role: 'Rotational Receiver Depth', age: 29, birthday: '1997-03-21', college: 'Indiana', height: 76, weight: 211, experience_years: 6, clutch_factor: 78, draftYear: 2018, draftTeam: 'TEN', draftRound: 7, draftPick: 256, spd: 86, acc: 88, agi: 84, str: 73, awr: 81, sta: 86, inj: 88, cat: 81, rte: 78, catchingTraffic: 82, spectacularCatch: 76, release: 74, jump: 84, skinTone: 0, faceIdx: 4, hairIdx: 2, hairColor: 'brown', tend: ['loves_medium_shots', 'contested_catch'], potential: 77, contract: { totalValue: 2.5, incentiveCap: 2.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: [] },
      { num: 11, name: 'Dorian Burks', pos: 'WR', ovr: 75, arch: 'Slot', role: 'Rotational Slot Threat', age: 23, birthday: '2003-02-18', college: 'Oklahoma', height: 71, weight: 195, experience_years: 2, clutch_factor: 75, draftYear: 2024, draftTeam: 'IND', draftRound: 5, draftPick: 142, spd: 91, acc: 91, agi: 89, str: 56, awr: 74, sta: 85, inj: 86, cat: 78, rte: 76, catchingTraffic: 72, spectacularCatch: 78, release: 72, jump: 80, skinTone: 2, faceIdx: 6, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat'], potential: 82, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },
      { num: 16, name: 'Arthur Dulin', pos: 'WR', ovr: 74, arch: 'Deep Threat', role: 'Reserve Speed Threat', age: 28, birthday: '1997-07-21', college: 'Malone', height: 73, weight: 215, experience_years: 7, clutch_factor: 76, draftYear: 2019, draftTeam: 'IND', draftRound: 7, draftPick: 257, spd: 92, acc: 90, agi: 86, str: 68, awr: 75, sta: 85, inj: 82, cat: 74, rte: 72, release: 78, jump: 86, skinTone: 2, faceIdx: 8, hairIdx: 1, hairColor: 'black', tend: ['deep_threat', 'loves_deep_shots'], potential: 74, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: [] },
      { num: 84, name: 'Logan Treadwell', pos: 'WR', ovr: 71, arch: 'Possession', role: 'Reserve Receiver Depth', age: 31, birthday: '1995-06-14', college: 'Oli Miss', height: 74, weight: 215, experience_years: 10, clutch_factor: 72, draftYear: 2016, draftTeam: 'MIN', draftRound: 1, draftPick: 23, spd: 84, acc: 86, agi: 83, str: 74, awr: 78, sta: 82, inj: 84, cat: 79, rte: 74, catchingTraffic: 78, release: 70, jump: 82, skinTone: 2, faceIdx: 12, hairIdx: 4, hairColor: 'black', tend: ['loves_medium_shots'], potential: 71, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.0, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },
      { num: 17, name: 'Anthony Goulding', pos: 'WR', ovr: 73, arch: 'Slot', role: 'Speed Utility Depth', age: 24, birthday: '2002-03-24', college: 'Oregon State', height: 68, weight: 172, experience_years: 2, clutch_factor: 70, draftYear: 2024, draftTeam: 'IND', draftRound: 5, draftPick: 142, spd: 93, acc: 94, agi: 91, str: 48, awr: 71, sta: 84, inj: 88, cat: 75, rte: 74, release: 70, jump: 80, skinTone: 2, faceIdx: 14, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat'], potential: 80, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: [] },
      { num: 81, name: 'Colton Owen', pos: 'WR', ovr: 71, arch: 'Possession', role: 'Rookie Receiver Prospect', age: 22, birthday: '2003-11-04', college: 'Notre Dame', height: 75, weight: 215, experience_years: 0, clutch_factor: 71, draftYear: 2026, draftTeam: 'IND', draftRound: 5, draftPick: 145, spd: 86, acc: 88, agi: 83, str: 72, awr: 68, sta: 84, inj: 91, cat: 76, rte: 72, catchingTraffic: 76, release: 68, jump: 85, skinTone: 0, faceIdx: 16, hairIdx: 1, hairColor: 'brown', tend: ['loves_medium_shots', 'contested_catch'], potential: 83, contract: { totalValue: 4.15, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.0 } ] }, awards: [] },
      // Real Player: Tyler Warren (2026 Rookie Sensation)
{ num: 89, name: 'Tate Warner', pos: 'TE', ovr: 86, arch: 'Receiving', role: 'Franchise Starting TE', age: 23, birthday: '2002-11-01', college: 'Penn State', height: 78, weight: 257, experience_years: 0, clutch_factor: 88, draftYear: 2026, draftTeam: 'IND', draftRound: 1, draftPick: 15, spd: 84, acc: 88, agi: 85, str: 80, awr: 82, sta: 92, inj: 94, cat: 86, rte: 83, catchingTraffic: 85, spectacularCatch: 88, release: 76, jump: 88, juke: 74, breakTackle: 78, elusiveness: 72, changeOfDirection: 84, ballCarrying: 80, bsv: 78, blk: 76, leadBlocking: 70, impactBlocking: 75, skinTone: 0, faceIdx: 2, hairIdx: 2, hairColor: 'brown', tend: ['loves_medium_shots', 'Vertical_Threat', 'contested_catch'], potential: 92, contract: { totalValue: 16.4, incentiveCap: 16.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 16.4, annualBreakdown: [ { year: 2026, cash: 3.6 }, { year: 2027, cash: 4.0 }, { year: 2028, cash: 4.2 }, { year: 2029, cash: 4.6 } ] }, awards: [] },

// Real Player: Mo Alie-Cox (Veteran Inline Red-Zone Specialist)
{ num: 81, name: 'Marcus Alie-Cox', pos: 'TE', ovr: 77, arch: 'Blocking', role: 'Inline Rotational TE', age: 32, birthday: '1993-09-19', college: 'VCU', height: 77, weight: 267, experience_years: 8, clutch_factor: 80, draftYear: 2017, draftTeam: 'IND', draftRound: 7, draftPick: 257, spd: 76, acc: 80, agi: 74, str: 87, awr: 82, sta: 85, inj: 88, cat: 74, rte: 70, catchingTraffic: 79, release: 68, jump: 84, blk: 85, leadBlocking: 82, impactBlocking: 84, pbp: 72, rbp: 84, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tend: ['block_tight', 'block_inside', 'red_zone_target'], potential: 77, contract: { totalValue: 5.2, incentiveCap: 5.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.5, annualBreakdown: [ { year: 2026, cash: 5.2 } ] }, awards: [] },

// ── LEFT TACKLES (LT) ────────────────────────────────────────────────────────

{ num: 79, name: 'Barrett Raymond', pos: 'LT', ovr: 85, arch: 'Pass Protector', role: 'Franchise Left Tackle', age: 26, birthday: '1997-09-23', college: 'Central Michigan', height: 78, weight: 305, experience_years: 4, clutch_factor: 85, draftYear: 2022, draftTeam: 'IND', draftRound: 3, draftPick: 77, spd: 70, acc: 76, agi: 75, str: 91, awr: 87, sta: 92, inj: 89, blk: 86, leadBlocking: 80, impactBlocking: 84, pbp: 88, rbp: 83, pbf: 87, rbf: 81, potential: 89, contract: { totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.4, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: [] },
{ num: 73, name: 'Bryce Freeland', pos: 'LT', ovr: 74, arch: 'Pass Protector', role: 'Swing Tackle Depth', age: 24, birthday: '2001-05-03', college: 'BYU', height: 80, weight: 302, experience_years: 3, clutch_factor: 73, draftYear: 2023, draftTeam: 'IND', draftRound: 4, draftPick: 106, spd: 72, acc: 78, agi: 74, str: 86, awr: 77, sta: 86, inj: 88, blk: 75, leadBlocking: 71, impactBlocking: 74, pbp: 76, rbp: 72, pbf: 75, rbf: 70, potential: 79, contract: { totalValue: 4.4, incentiveCap: 4.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },

// ── LEFT GUARDS (LG) ────────────────────────────────────────────────────────


{ num: 61, name: 'Donald Tucker', pos: 'LG', ovr: 72, arch: 'Run Blocker', role: 'Interior Guard Depth', age: 23, birthday: '2003-01-20', college: 'Marshall', height: 75, weight: 304, experience_years: 2, clutch_factor: 71, draftYear: 2024, draftTeam: 'IND', draftRound: 7, draftPick: 240, spd: 62, acc: 68, agi: 64, str: 86, awr: 74, sta: 84, inj: 89, blk: 73, leadBlocking: 75, impactBlocking: 73, pbp: 68, rbp: 75, pbf: 66, rbf: 72, potential: 78, contract: { totalValue: 3.8, incentiveCap: 4.1, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.05 } ] }, awards: [] },

// ── CENTERS (C) ──────────────────────────────────────────────────────────────

{ num: 60, name: 'Travis Bortolini', pos: 'C', ovr: 77, arch: 'Athletic', role: 'Starting Center', age: 24, birthday: '2002-06-18', college: 'Wisconsin', height: 76, weight: 310, experience_years: 2, clutch_factor: 78, draftYear: 2024, draftTeam: 'IND', draftRound: 4, draftPick: 117, spd: 70, acc: 75, agi: 74, str: 88, awr: 81, sta: 90, inj: 91, blk: 79, leadBlocking: 81, impactBlocking: 78, pbp: 77, rbp: 79, pbf: 76, rbf: 77, potential: 86, contract: { totalValue: 4.6, incentiveCap: 4.9, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.25 } ] }, awards: [] },
{ num: 65, name: 'Jordan Morrissey', pos: 'C', ovr: 73, arch: 'Run Blocker', role: 'Interior Line Reserve', age: 28, birthday: '1998-06-09', college: 'Pittsburgh', height: 75, weight: 305, experience_years: 5, clutch_factor: 73, draftYear: 2021, draftTeam: 'LV', draftRound: 7, draftPick: 230, spd: 59, acc: 65, agi: 63, str: 85, awr: 78, sta: 84, inj: 84, blk: 74, leadBlocking: 73, impactBlocking: 71, pbp: 70, rbp: 75, pbf: 68, rbf: 72, potential: 73, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.0, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },

// ── RIGHT GUARDS (RG) ────────────────────────────────────────────────────────

{ num: 71, name: 'Marcus Goncalves', pos: 'RG', ovr: 76, arch: 'Run Blocker', role: 'Starting Right Guard', age: 25, birthday: '2001-01-26', college: 'Pittsburgh', height: 78, weight: 320, experience_years: 2, clutch_factor: 76, draftYear: 2024, draftTeam: 'IND', draftRound: 3, draftPick: 79, spd: 64, acc: 71, agi: 68, str: 89, awr: 78, sta: 88, inj: 89, blk: 77, leadBlocking: 79, impactBlocking: 80, pbp: 75, rbp: 78, pbf: 73, rbf: 76, potential: 83, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 1.25 }, { year: 2027, cash: 1.35 } ] }, awards: [] },
{ num: 62, name: 'Jarred Farmer', pos: 'RG', ovr: 71, arch: 'Run Blocker', role: 'Interior Line Prospect', age: 22, birthday: '2004-03-12', college: 'Florida', height: 77, weight: 310, experience_years: 0, clutch_factor: 70, draftYear: 2026, draftTeam: 'IND', draftRound: 6, draftPick: 185, spd: 61, acc: 67, agi: 65, str: 87, awr: 68, sta: 84, inj: 91, blk: 72, leadBlocking: 74, impactBlocking: 73, pbp: 68, rbp: 73, pbf: 66, rbf: 71, potential: 82, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 0.92 }, { year: 2027, cash: 0.98 } ] }, awards: [] },

// ── RIGHT TACKLES (RT) ────────────────────────────────────────────────────────

{ num: 75, name: 'Jason Travis', pos: 'RT', ovr: 73, arch: 'Run Blocker', role: 'Starting Right Tackle', age: 23, birthday: '2003-05-18', college: 'Iowa State', height: 79, weight: 315, experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'IND', draftRound: 5, draftPick: 146, spd: 65, acc: 71, agi: 68, str: 88, awr: 70, sta: 85, inj: 92, blk: 74, leadBlocking: 76, impactBlocking: 75, pbp: 71, rbp: 75, pbf: 69, rbf: 72, potential: 84, contract: { totalValue: 4.2, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.01 } ] }, awards: [] },
{ num: 78, name: 'Logan Tenuta', pos: 'RT', ovr: 71, arch: 'Pass Protector', role: 'Veteran Tackle Depth', age: 27, birthday: '1999-02-14', college: 'Virginia Tech', height: 81, weight: 322, experience_years: 4, clutch_factor: 71, draftYear: 2022, draftTeam: 'BUF', draftRound: 6, draftPick: 209, spd: 59, acc: 66, agi: 64, str: 87, awr: 75, sta: 82, inj: 84, blk: 72, leadBlocking: 68, impactBlocking: 72, pbp: 74, rbp: 70, pbf: 73, rbf: 68, potential: 73, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.0, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },

// ── EDGE RUSHERS (REDGE / LEDGE) ─────────────────────────────────────────────

{ num: 97, name: 'Lucas Latimer', pos: 'RE', ovr: 87, arch: 'Pass Rusher', role: 'Franchise Elite Edge', age: 25, birthday: '2000-12-31', college: 'UCLA', height: 77, weight: 265, experience_years: 2, clutch_factor: 88, draftYear: 2024, draftTeam: 'IND', draftRound: 1, draftPick: 15, spd: 84, acc: 91, agi: 86, str: 84, awr: 85, sta: 90, inj: 91, pbp: 52, rbp: 72, powerMoves: 82, finesseMoves: 90, playRecognition: 84, tak: 78, psr: 88, cov: 35, hitPower: 81, potential: 93, contract: { totalValue: 17.0, incentiveCap: 17.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 17.0, annualBreakdown: [ { year: 2026, cash: 4.25 } ] }, awards: [] },
{ num: 91, name: 'Marcus Clement', pos: 'RE', ovr: 76, arch: 'Run Blocker', role: 'Edge Defender Depth', age: 28, birthday: '1997-12-30', college: 'Texas A&M', height: 77, weight: 270, experience_years: 4, clutch_factor: 75, draftYear: 2022, draftTeam: 'NYJ', draftRound: 4, draftPick: 117, spd: 78, acc: 83, agi: 76, str: 84, awr: 78, sta: 85, inj: 88, pbp: 62, rbp: 74, powerMoves: 78, finesseMoves: 68, playRecognition: 76, tak: 75, psr: 74, hitPower: 79, potential: 77, contract: { totalValue: 2.5, incentiveCap: 2.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: [] },
{ num: 93, name: 'Corey Curtis', pos: 'RE', ovr: 73, arch: 'Situational Rusher', role: 'Rookie Pass Rush Depth', age: 22, birthday: '2004-03-12', college: 'Ohio State', height: 75, weight: 255, experience_years: 0, clutch_factor: 71, draftYear: 2026, draftTeam: 'IND', draftRound: 5, draftPick: 147, spd: 82, acc: 86, agi: 80, str: 76, awr: 68, sta: 84, inj: 91, playRecognition: 68, tak: 71, psr: 71, hitPower: 75, potential: 83, contract: { totalValue: 4.15, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.16, annualBreakdown: [ { year: 2026, cash: 0.95 } ] }, awards: [] },
{ num: 94, name: 'Austin Kendrick', pos: 'LE', ovr: 81, arch: 'Speed Rusher', role: 'Starting Left Edge', age: 29, birthday: '1996-05-03', college: 'LSU', height: 77, weight: 240, experience_years: 8, clutch_factor: 83, draftYear: 2018, draftTeam: 'OAK', draftRound: 3, draftPick: 87, spd: 85, acc: 88, agi: 86, str: 78, awr: 84, sta: 88, inj: 84, pbp: 48, rbp: 64, powerMoves: 74, finesseMoves: 84, playRecognition: 82, tak: 74, psr: 83, cov: 38, hitPower: 76, potential: 81, contract: { totalValue: 21.0, incentiveCap: 23.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 12.0, annualBreakdown: [ { year: 2026, cash: 7.0 } ] }, awards: [] },
{ num: 90, name: 'Jordan Tuim', pos: 'LE', ovr: 77, arch: 'Run Blocker', role: 'Rookie Edge Defender', age: 23, birthday: '2003-04-16', college: 'Ohio State', height: 76, weight: 270, experience_years: 0, clutch_factor: 76, draftYear: 2026, draftTeam: 'IND', draftRound: 3, draftPick: 78, spd: 79, acc: 84, agi: 78, str: 85, awr: 72, sta: 86, inj: 93, pbp: 65, rbp: 76, powerMoves: 80, finesseMoves: 72, playRecognition: 72, tak: 76, psr: 75, hitPower: 78, potential: 87, contract: { totalValue: 5.4, incentiveCap: 5.7, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.25 } ] }, awards: [] },
{ num: 44, name: 'Gavin Garrison', pos: 'LE', ovr: 70, arch: 'Speed Rusher', role: 'Edge Roster Depth', age: 23, birthday: '2003-01-20', college: 'Northern Illinois', height: 76, weight: 242, experience_years: 1, clutch_factor: 68, draftYear: 2025, draftTeam: 'IND', draftRound: 6, draftPick: 179, spd: 83, acc: 86, agi: 82, str: 72, awr: 67, sta: 83, inj: 88, playRecognition: 66, tak: 68, psr: 70, hitPower: 73, potential: 78, contract: { totalValue: 2.1, incentiveCap: 2.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: [] },

// ── DEFENSIVE TACKLES (DT) ───────────────────────────────────────────────────

{ num: 99, name: 'David Buckman', pos: 'DT', ovr: 90, arch: 'Interior Penetrator', role: 'Franchise Interior Leader', age: 32, birthday: '1994-03-17', college: 'Oregon', height: 79, weight: 295, experience_years: 10, clutch_factor: 92, draftYear: 2016, draftTeam: 'SF', draftRound: 1, draftPick: 7, spd: 72, acc: 82, agi: 74, str: 93, awr: 94, sta: 89, inj: 91, playRecognition: 94, tak: 88, psr: 90, hitPower: 86, pbp: 84, rbp: 90, powerMoves: 91, finesseMoves: 83, potential: 90, contract: { totalValue: 84.0, incentiveCap: 88.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 56.3, annualBreakdown: [ { year: 2026, cash: 21.0 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Interior Disruptor", year: 2024 } ] },
{ num: 92, name: 'Caleb Woodard', pos: 'DT', ovr: 76, arch: 'Interior Penetrator', role: 'Interior Line Rotation', age: 24, birthday: '2002-03-03', college: 'Auburn', height: 76, weight: 285, experience_years: 3, clutch_factor: 74, draftYear: 2023, draftTeam: 'GB', draftRound: 4, draftPick: 116, spd: 73, acc: 80, agi: 75, str: 86, awr: 77, sta: 85, inj: 86, playRecognition: 76, tak: 74, psr: 76, hitPower: 75, potential: 82, contract: { totalValue: 4.3, incentiveCap: 4.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },
{ num: 90, name: 'Garrett Stone', pos: 'DT', ovr: 85, arch: 'Run Wall', role: 'Starting Nose Tackle', age: 33, birthday: '1993-05-25', college: 'Albany', height: 76, weight: 315, experience_years: 10, clutch_factor: 86, draftYear: 2016, draftTeam: 'IND', draftRound: 7, draftPick: 255, spd: 59, acc: 69, agi: 61, str: 95, awr: 89, sta: 86, inj: 92, playRecognition: 91, tak: 89, psr: 76, hitPower: 86, pbp: 82, rbp: 92, powerMoves: 82, finesseMoves: 58, potential: 85, contract: { totalValue: 39.0, incentiveCap: 41.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 25.7, annualBreakdown: [ { year: 2026, cash: 13.0 }, { year: 2027, cash: 13.5 } ] }, awards: [] },
{ num: 98, name: 'Derrick Newton', pos: 'DT', ovr: 77, arch: 'Nose Tackle', role: 'Interior Run Blocker Depth', age: 30, birthday: '1995-10-01', college: 'Florida State', height: 73, weight: 312, experience_years: 8, clutch_factor: 78, draftYear: 2018, draftTeam: 'KC', draftRound: 3, draftPick: 75, spd: 56, acc: 66, agi: 60, str: 90, awr: 81, sta: 82, inj: 88, playRecognition: 80, tak: 79, psr: 70, hitPower: 82, potential: 77, contract: { totalValue: 2.6, incentiveCap: 2.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 2.6 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION x2", desc: "Super Bowl Title Scale Holder", year: 2020 } ] },
{ num: 95, name: 'Jarred Turner', pos: 'DT', ovr: 75, arch: 'Interior Penetrator', role: 'Interior Line Reserve', age: 30, birthday: '1992-10-08', college: 'Notre Dame', height: 78, weight: 295, experience_years: 8, clutch_factor: 73, draftYear: 2015, draftTeam: 'MIA', draftRound: 1, draftPick: 14, spd: 71, acc: 77, agi: 72, str: 87, awr: 80, sta: 83, inj: 80, playRecognition: 78, tak: 73, psr: 75, hitPower: 74, potential: 75, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.0, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: [] },

      // ── MIDDLE LINEBACKERS (MLB) ─────────────────────────────────────────────────

{ num: 11, name: 'Christian Adams', pos: 'MLB', ovr: 78, arch: 'Field General', role: 'Starting Middle Linebacker', age: 22, birthday: '2004-03-10', college: 'Georgia', height: 73, weight: 235, experience_years: 1, clutch_factor: 78, draftYear: 2025, draftTeam: 'IND', draftRound: 2, draftPick: 46, spd: 85, acc: 88, agi: 84, str: 79, awr: 78, sta: 89, inj: 91, playRecognition: 78, tak: 81, psr: 68, cov: 74, hitPower: 83, zoneCoverage: 75, manCoverage: 66, press: 40, potential: 88, contract: { totalValue: 5.8, incentiveCap: 6.2, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 2.5, annualBreakdown: [ { year: 2026, cash: 1.35 } ] }, awards: [] },
{ num: 43, name: 'Austin Armstrong', pos: 'MLB', ovr: 73, arch: 'Run Stuffer', role: 'Linebacker Depth Rotation', age: 24, birthday: '2001-09-05', college: 'UNLV', height: 74, weight: 230, experience_years: 2, clutch_factor: 72, draftYear: 2024, draftTeam: 'LV', draftRound: 7, draftPick: 223, spd: 82, acc: 85, agi: 80, str: 78, awr: 73, sta: 84, inj: 86, playRecognition: 72, tak: 75, psr: 60, cov: 65, hitPower: 79, zoneCoverage: 66, manCoverage: 58, press: 35, potential: 79, contract: { totalValue: 2.1, incentiveCap: 2.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: [] },
{ num: 40, name: 'Wesley Woodward', pos: 'MLB', ovr: 70, arch: 'Coverage LB', role: 'Linebacker Depth', age: 23, birthday: '2002-11-20', college: 'LSU', height: 74, weight: 225, experience_years: 1, clutch_factor: 68, draftYear: 2025, draftTeam: 'IND', draftRound: 7, draftPick: 238, spd: 83, acc: 85, agi: 82, str: 74, awr: 68, sta: 83, inj: 88, playRecognition: 68, tak: 71, psr: 58, cov: 71, hitPower: 74, zoneCoverage: 72, manCoverage: 64, press: 40, potential: 76, contract: { totalValue: 1.8, incentiveCap: 2.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.0, annualBreakdown: [ { year: 2026, cash: 0.88 } ] }, awards: [] },
{ num: 41, name: 'Braden Barrett', pos: 'MLB', ovr: 69, arch: 'Run Stuffer', role: 'Rookie Linebacker Depth', age: 22, birthday: '2004-02-05', college: 'Oregon', height: 74, weight: 225, experience_years: 0, clutch_factor: 70, draftYear: 2026, draftTeam: 'IND', draftRound: 6, draftPick: 191, spd: 81, acc: 84, agi: 79, str: 76, awr: 65, sta: 82, inj: 90, playRecognition: 65, tak: 72, psr: 55, cov: 58, hitPower: 75, zoneCoverage: 62, manCoverage: 52, press: 30, potential: 81, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.12, annualBreakdown: [ { year: 2026, cash: 0.9 } ] }, awards: [] },
{ num: 47, name: 'Trevon Campbell', pos: 'MLB', ovr: 68, arch: 'Run-Stuffing LB', role: 'Linebacker Roster Depth', age: 24, birthday: '2002-05-18', college: 'Dartmouth', height: 74, weight: 230, experience_years: 1, clutch_factor: 66, draftYear: 2025, draftTeam: 'IND', draftRound: 7, draftPick: 248, spd: 80, acc: 83, agi: 78, str: 75, awr: 62, sta: 82, inj: 87, playRecognition: 62, tak: 74, psr: 52, cov: 60, hitPower: 72, zoneCoverage: 60, manCoverage: 50, press: 30, potential: 74, contract: { totalValue: 1.8, incentiveCap: 2.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.0, annualBreakdown: [ { year: 2026, cash: 0.85 } ] }, awards: [] },

// ── OUTSIDE LINEBACKERS (OLB) ────────────────────────────────────────────────

{ num: 59, name: 'Aaron Davis', pos: 'OLB', ovr: 79, arch: 'Versatile Coverage LB', role: 'Starting Outside Linebacker', age: 28, birthday: '1998-03-05', college: 'Appalachian State', height: 74, weight: 230, experience_years: 6, clutch_factor: 80, draftYear: 2020, draftTeam: 'CIN', draftRound: 4, draftPick: 107, spd: 84, acc: 86, agi: 84, str: 75, awr: 81, sta: 87, inj: 85, playRecognition: 81, tak: 78, psr: 65, cov: 77, hitPower: 76, zoneCoverage: 76, manCoverage: 70, press: 45, potential: 79, contract: { totalValue: 13.5, incentiveCap: 15.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 6.5 } ] }, awards: [] },
{ num: 48, name: 'Jordan Carlton', pos: 'OLB', ovr: 77, arch: 'Coverage LB', role: 'Linebacker Depth Rotation', age: 23, birthday: '2002-12-14', college: 'FIU', height: 75, weight: 220, experience_years: 2, clutch_factor: 76, draftYear: 2024, draftTeam: 'IND', draftRound: 5, draftPick: 151, spd: 86, acc: 88, agi: 86, str: 73, awr: 76, sta: 86, inj: 89, playRecognition: 75, tak: 76, psr: 62, cov: 78, hitPower: 75, zoneCoverage: 79, manCoverage: 73, press: 40, potential: 85, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },

      // ── CORNERBACKS (CB) ─────────────────────────────────────────────────────────

{ num: 1, name: 'Sutton Garrison', pos: 'CB', ovr: 96, arch: 'Shutdown Corner', role: 'Franchise Elite CB', age: 25, birthday: '2000-08-31', college: 'Cincinnati', height: 75, weight: 190, experience_years: 4, clutch_factor: 94, draftYear: 2022, draftTeam: 'NYJ', draftRound: 1, draftPick: 4, spd: 93, acc: 94, agi: 93, str: 66, awr: 95, sta: 94, inj: 92, cat: 82, changeOfDirection: 93, playRecognition: 94, bsv: 74, tak: 72, cov: 96, hitPower: 65, zoneCoverage: 92, manCoverage: 97, press: 96, potential: 97, contract: { totalValue: 38.2, incentiveCap: 38.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 38.2, annualBreakdown: [ { year: 2026, cash: 9.55 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "Multi-Year First-Team All-Pro", year: 2024 } ] },
{ num: 40, name: 'Jordan Jameson', pos: 'CB', ovr: 79, arch: 'Zone Coverer', role: 'Starting Boundary CB', age: 26, birthday: '2000-07-25', college: 'Texas A&M', height: 74, weight: 200, experience_years: 4, clutch_factor: 78, draftYear: 2022, draftTeam: 'IND', draftRound: 7, draftPick: 239, spd: 90, acc: 91, agi: 88, str: 60, awr: 81, sta: 90, inj: 88, cat: 71, changeOfDirection: 87, playRecognition: 80, bsv: 68, tak: 65, cov: 79, zoneCoverage: 82, manCoverage: 76, press: 74, potential: 82, contract: { totalValue: 4.3, incentiveCap: 4.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },
{ num: 24, name: 'Reggie Carter', pos: 'CB', ovr: 77, arch: 'Man Coverage Corner', role: 'Nickel CB Rotation', age: 22, birthday: '2004-02-14', college: 'Alabama', height: 72, weight: 185, experience_years: 1, clutch_factor: 76, draftYear: 2025, draftTeam: 'IND', draftRound: 2, draftPick: 52, spd: 91, acc: 92, agi: 90, str: 58, awr: 76, sta: 88, inj: 90, cat: 73, changeOfDirection: 89, playRecognition: 74, bsv: 65, tak: 62, cov: 77, zoneCoverage: 73, manCoverage: 79, press: 78, potential: 86, contract: { totalValue: 5.6, incentiveCap: 6.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 2.1, annualBreakdown: [ { year: 2026, cash: 1.35 } ] }, awards: [] },
{ num: 35, name: 'Channing Winters', pos: 'CB', ovr: 88, arch: 'Press Man', role: 'Starting Boundary CB', age: 30, birthday: '1996-05-16', college: 'Middle Tennessee', height: 73, weight: 196, experience_years: 8, clutch_factor: 89, draftYear: 2018, draftTeam: 'KC', draftRound: 4, draftPick: 112, spd: 92, acc: 92, agi: 91, str: 64, awr: 89, sta: 92, inj: 86, cat: 78, changeOfDirection: 91, playRecognition: 89, bsv: 70, tak: 68, cov: 88, zoneCoverage: 84, manCoverage: 89, press: 90, potential: 88, contract: { totalValue: 40.5, incentiveCap: 44.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 21.0, annualBreakdown: [ { year: 2026, cash: 13.5 }, { year: 2027, cash: 14.5 } ] }, awards: [ { icon: "🏟️", label: "PRO BOWL SELECTION", desc: "Elite Sub-Package Threat", year: 2024 } ] },
{ num: 29, name: 'Cameron Taylor', pos: 'CB', ovr: 84, arch: 'Physical Boundary Back', role: 'Starting Slot Nickel', age: 26, birthday: '1999-10-15', college: 'Nebraska', height: 71, weight: 205, experience_years: 4, clutch_factor: 85, draftYear: 2022, draftTeam: 'CIN', draftRound: 2, draftPick: 60, spd: 91, acc: 93, agi: 90, str: 70, awr: 84, sta: 91, inj: 88, cat: 75, changeOfDirection: 90, playRecognition: 83, bsv: 72, tak: 74, cov: 83, zoneCoverage: 79, manCoverage: 84, press: 85, potential: 87, contract: { totalValue: 6.2, incentiveCap: 6.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.2, annualBreakdown: [ { year: 2026, cash: 1.55 } ] }, awards: [] },

// ── SAFETIES: SS / FS ───────────────────────────────────────────────────────

{ num: 32, name: 'Aaron Hawkins', pos: 'SS', ovr: 80, arch: 'Playmaking Safety', role: 'Starting Strong Safety', age: 22, birthday: '2004-03-12', college: 'Houston', height: 72, weight: 195, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'IND', draftRound: 2, draftPick: 47, spd: 89, acc: 91, agi: 88, str: 72, awr: 74, sta: 90, inj: 93, playRecognition: 74, tak: 76, cov: 80, hitPower: 79, zoneCoverage: 81, manCoverage: 74, press: 65, potential: 89, contract: { totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.15 } ] }, awards: [] },
{ num: 28, name: 'Harold Warner', pos: 'SS', ovr: 82, arch: 'Run-Stuffing Safety', role: 'Backup Strong Safety', age: 24, birthday: '2001-12-05', college: 'Wisconsin', height: 74, weight: 211, experience_years: 1, clutch_factor: 82, draftYear: 2025, draftTeam: 'IND', draftRound: 3, draftPick: 79, spd: 88, acc: 89, agi: 87, str: 76, awr: 79, sta: 91, inj: 90, playRecognition: 81, tak: 82, cov: 78, hitPower: 83, zoneCoverage: 79, manCoverage: 71, press: 62, potential: 87, contract: { totalValue: 4.8, incentiveCap: 5.1, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.1, annualBreakdown: [ { year: 2026, cash: 1.15 } ] }, awards: [] },
{ num: 33, name: 'Darian Scott', pos: 'SS', ovr: 73, arch: 'Hybrid Safety', role: 'Safety Roster Depth', age: 27, birthday: '1998-10-31', college: 'California', height: 74, weight: 208, experience_years: 3, clutch_factor: 70, draftYear: 2023, draftTeam: 'LAC', draftRound: 7, draftPick: 238, spd: 86, acc: 88, agi: 85, str: 68, awr: 74, sta: 84, inj: 82, playRecognition: 72, tak: 73, cov: 72, hitPower: 74, zoneCoverage: 74, manCoverage: 66, press: 55, potential: 75, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },
{ num: 26, name: 'Corey Bennett', pos: 'FS', ovr: 85, arch: 'Deep Centerfielder', role: 'Starting Free Safety', age: 28, birthday: '1997-07-19', college: 'California', height: 73, weight: 200, experience_years: 6, clutch_factor: 86, draftYear: 2020, draftTeam: 'LAR', draftRound: 4, draftPick: 126, spd: 89, acc: 91, agi: 89, str: 70, awr: 86, sta: 91, inj: 88, cat: 78, playRecognition: 86, tak: 77, cov: 84, hitPower: 72, zoneCoverage: 86, manCoverage: 75, press: 60, potential: 85, contract: { totalValue: 22.35, incentiveCap: 24.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 11.0, annualBreakdown: [ { year: 2026, cash: 7.45 } ] }, awards: [] },
{ num: 36, name: 'Jordan Owens', pos: 'FS', ovr: 75, arch: 'Coverage Safety', role: 'Backup Free Safety Depth', age: 31, birthday: '1995-07-22', college: 'Missouri Western', height: 75, weight: 210, experience_years: 7, clutch_factor: 80, draftYear: 2018, draftTeam: 'ARI', draftRound: 7, draftPick: 256, spd: 86, acc: 88, agi: 83, str: 73, awr: 78, sta: 85, inj: 91, playRecognition: 78, tak: 75, cov: 74, hitPower: 76, zoneCoverage: 75, manCoverage: 65, potential: 75, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: [] },
{ num: 31, name: 'Trenton Washington', pos: 'FS', ovr: 71, arch: 'Coverage Safety', role: 'Safety Depth Prospect', age: 23, birthday: '2003-04-14', college: 'Texas', height: 74, weight: 205, experience_years: 0, clutch_factor: 68, draftYear: 2026, draftTeam: 'IND', draftRound: 6, draftPick: 186, spd: 87, acc: 88, agi: 84, str: 64, awr: 68, sta: 84, inj: 91, playRecognition: 68, tak: 68, cov: 70, hitPower: 70, zoneCoverage: 72, manCoverage: 62, potential: 82, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 0.92 } ] }, awards: [] },

      // ── SPECIAL TEAMS (ST) ───────────────────────────────────────────────────────

{ num: 19, name: 'Bradley Garrison', pos: 'K', ovr: 78, arch: 'Accuracy', role: 'Starting Placekicker', age: 24, birthday: '1998-11-05', college: 'Notre Dame', height: 67, weight: 156, experience_years: 3, clutch_factor: 84, draftYear: 2023, draftTeam: 'NO', draftRound: 7, draftPick: 257, spd: 71, acc: 73, agi: 66, str: 55, awr: 81, sta: 93, inj: 95, thp: 35, tha: 35, powerMoves: 83, finesseMoves: 86, potential: 82, contract: { totalValue: 3.4, incentiveCap: 3.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },
{ num: 16, name: 'Sterling Shepard', pos: 'K', ovr: 72, arch: 'Power Leg', role: 'Backup Kicker / Depth', age: 25, birthday: '1999-11-20', college: 'Notre Dame', height: 74, weight: 201, experience_years: 2, clutch_factor: 74, draftYear: 2024, draftTeam: 'IND', draftRound: 7, draftPick: 254, spd: 70, acc: 71, agi: 64, str: 58, awr: 71, sta: 90, inj: 92, thp: 35, tha: 35, powerMoves: 85, finesseMoves: 74, potential: 79, contract: { totalValue: 1.8, incentiveCap: 2.1, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.85 } ] }, awards: [] },
{ num: 2, name: 'Raymond Sanders', pos: 'P', ovr: 80, arch: 'Directional', role: 'Starting Punter', age: 32, birthday: '1994-09-08', college: 'Hawaii', height: 72, weight: 208, experience_years: 9, clutch_factor: 83, draftYear: 2017, draftTeam: 'IND', draftRound: 7, draftPick: 256, spd: 65, acc: 68, agi: 62, str: 66, awr: 86, sta: 94, inj: 94, thp: 55, tha: 45, powerMoves: 85, finesseMoves: 86, potential: 80, contract: { totalValue: 11.6, incentiveCap: 12.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.8, annualBreakdown: [ { year: 2026, cash: 2.9 } ] }, awards: [] },
    ],
  },
  JAX: {
    abbr: 'JAX', team: 'Jacksonville J',
    coaching: { hc: 'Liam Coen', off: 'Air Raid', def: 'Man Coverage', fourthDownAggression: 76, tempo: 'Fast', notes: 'Spread + RPO concepts; aggressive 4th-down calls' },
    players: [
      { num: 16, name: 'Trey Lawson', pos: 'QB', ovr: 82, arch: 'Gunslinger', role: 'Starting QB', age: 26, birthday: '1999-10-06', college: 'Clemson', height: 78, weight: 220, experience_years: 5, clutch_factor: 80, draftYear: 2021, draftTeam: 'JAX', draftRound: 1, draftPick: 1, spd: 80, acc: 82, agi: 78, str: 68, awr: 82, sta: 86, inj: 80, thp: 90, tha: 83, throwOnRun: 84, throwUnderPressure: 78, breakSack: 80, playAction: 82, skinTone: 2, faceIdx: 4, hairIdx: 4, hairColor: 'blonde', tend: ['play_action', 'aggressive_deep'], potential: 88, contract: { totalValue: 55.0, incentiveCap: 62.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 28.0, annualBreakdown: [ { year: 2026, cash: 18.0 }, { year: 2027, cash: 18.5 }, { year: 2028, cash: 18.5 } ] }, awards: [] },
      { num:11, name:'N. Mullens',       pos:'QB',  ovr:70, age: 26, experience_years: 4, arch:'Field General',  spd:68, awr:80, thp:80, tha:84, tend:['safe_decisions','quick_release'] },
      { num:27, name:'B. Tuten', pos:'RB',  ovr:79, age: 25, experience_years: 3, arch:'Elusive',        spd:80, agi:80, cat:72, awr:70, sta:84, tend:['home_run_hitter','cutback'] },
      { num:20, name:'T. Bigsby',      pos:'RB',  ovr:78, age: 23, experience_years: 1, arch:'Power',          spd:84, str:88, awr:78, tend:['break_tackles'] },
      { num: 5, name:'B. Thomas Jr.',  pos:'WR',  ovr:83, age: 24, experience_years: 2, arch:'Possession',     spd:88, str:84, cat:83, rte:81, awr:80, tend:['contested_catch','red_zone_target'] },
      { num:18, name:'D. Davis',       pos:'WR',  ovr:74, age: 27, experience_years: 5, arch:'Deep Threat',    spd:96, cat:78, rte:74, tend:['deep_threat'] },
      { num:14, name:'C. Kirk',        pos:'WR',  ovr:80, age: 25, experience_years: 3, arch:'Route Technician', spd:84, cat:84, rte:88, awr:82, tend:['crisp_routes'] },
      { num:88, name:'E. Engram',      pos:'TE',  ovr:84, age: 28, experience_years: 6, arch:'Receiving',      spd:84, cat:88, rte:84, awr:82, tend:['yac_threat'] },
      { num:78, name:'C. Robinson',    pos:'LT',  ovr:84, age: 27, experience_years: 5, arch:'Pass Protector', str:88, agi:80, awr:84 },
      { num:73, name:'E. Cushenberry', pos:'LG',  ovr:78, age: 29, experience_years: 7, arch:'Run Blocker',    str:84, awr:78 },
      { num:77, name:'M. Cox',         pos:'C',   ovr:74, age: 27, experience_years: 5, arch:'Pass Protector', str:80, awr:78 },
      { num:71, name:'B. Scherff',     pos:'RG',  ovr:84, age: 29, experience_years: 7, arch:'Run Blocker',    str:90, awr:88, tend:['pull_blocker'] },
      { num:74, name:'A. Cleveland',   pos:'RT',  ovr:74, age: 27, experience_years: 5, arch:'Pass Protector', str:84, awr:74 },
      { num:99, name:'D. Walker',      pos:'DT',  ovr:78, age: 25, experience_years: 3, arch:'Pass Rusher',    str:84, psr:82 },
      { num:91, name:'A. Hamilton',    pos:'DT',  ovr:74, age: 25, experience_years: 3, arch:'Run Stopper',    str:88, tak:80 },
      { num:55, name:'J. Allen',       pos:'LE',  ovr:88, age: 31, experience_years: 9, arch:'Pass Rusher',    spd:88, str:88, psr:90, awr:84, tend:['edge_speed','bull_rush'] },
      { num:90, name:'T. Hines-Allen', pos:'RE',  ovr:80, age: 27, experience_years: 5, arch:'Pass Rusher',    spd:84, psr:84 },
      { num:54, name:'F. Oluokun',     pos:'MLB', ovr:88, age: 29, experience_years: 7, arch:'Hybrid',         spd:86, tak:90, cov:84, awr:88, tend:['zone_drop'] },
      { num:44, name:'D. Lloyd',       pos:'OLB', ovr:78, age: 27, experience_years: 5, arch:'Hybrid',         spd:84, tak:84, cov:78 },
      { num:23, name:'T. Campbell',    pos:'CB',  ovr:84, age: 25, experience_years: 3, arch:'Hybrid',         spd:88, cov:86, awr:80, tend:['press_man'] },
      { num:24, name:'M. Lenoir',      pos:'CB',  ovr:78, age: 25, experience_years: 3, arch:'Hybrid',         spd:88, cov:80 },
      { num:31, name:'A. Wingard',     pos:'FS',  ovr:78, age: 29, experience_years: 7, arch:'Ball Hawk',      spd:84, cov:84, awr:80 },
      { num: 7, name:'A. Cisco',       pos:'SS',  ovr:78, age: 25, experience_years: 3, arch:'Ball Hawk',      spd:84, cov:82, awr:80, tend:['jump_routes'] },
      { num: 4, name:'C. Little',      pos:'K',   ovr:78, age: 28, experience_years: 6, arch:'Power Leg',      str:88, awr:78 },
      { num: 9, name:'L. Cooke',       pos:'P',   ovr:80, age: 27, experience_years: 5, arch:'Power Leg',      str:88, awr:80 },
    ],
  },
  TEN: {
    abbr: 'TEN', team: 'Tennessee T',
    coaching: { hc: 'Brian Callahan', off: 'Vertical Attack', def: 'Hybrid', fourthDownAggression: 70, tempo: 'Fast', notes: 'Three-way quarterback competition with Tristan Pace leading a versatile four-back rotation' },
    players: [
      // Real Player: Cam Ward (2025 High-Aura Rookie Sensation Out of Miami)
      { num: 1, name: 'Gavin Sterling', pos: 'QB', ovr: 83, arch: 'Dual Threat', role: 'Franchise Dynamic QB', age: 24, birthday: '2002-05-25', college: 'Miami', height: 74, weight: 223, experience_years: 1, clutch_factor: 88, draftYear: 2025, draftTeam: 'NYG', draftRound: 1, draftPick: 5, spd: 84, acc: 88, agi: 86, str: 72, awr: 81, sta: 92, inj: 90, thp: 91, tha: 84, throwOnRun: 88, throwUnderPressure: 84, breakSack: 85, playAction: 80, skinTone: 2, faceIdx: 1, hairIdx: 3, hairColor: 'black', tend: ['scramble_often', 'escape_pressure', 'play_action', 'throw_on_run'], potential: 93, contract: { totalValue: 34.2, incentiveCap: 34.2, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 34.2, annualBreakdown: [ { year: 2026, cash: 7.8 }, { year: 2027, cash: 8.5 } ] }, awards: [ { icon: "🏆", label: "ALL-ROOKIE SELECTION", desc: "Breakout Debut Campaign Sensation", year: 2025 } ] },

      // Real Player: Mitchell Trubisky (Experienced Veteran Backup Signal Caller)
      { num: 10, name: 'Matthew Trumbull', pos: 'QB', ovr: 73, arch: 'Veteran', role: 'Primary Backup QB', age: 32, birthday: '1994-08-20', college: 'North Carolina', height: 74, weight: 220, experience_years: 9, clutch_factor: 75, draftYear: 2017, draftTeam: 'CHI', draftRound: 1, draftPick: 2, spd: 74, acc: 78, agi: 73, str: 70, awr: 76, sta: 84, inj: 85, thp: 86, tha: 76, throwOnRun: 78, throwUnderPressure: 72, breakSack: 72, playAction: 76, skinTone: 0, faceIdx: 3, hairIdx: 1, hairColor: 'brown', tend: ['pocket_passer', 'check_down', 'safe_decisions'], potential: 73, contract: { totalValue: 2.5, incentiveCap: 2.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: [] },

      // ── RUNNING BACKS (RB) ───────────────────────────────────────────────────────

      // Real Player: Tony Pollard (Elusive Speed & All-Purpose Back Anchor)
      { num: 20, name: 'Tyler Preston', pos: 'RB', ovr: 85, arch: 'Elusive', role: 'Franchise Starting Back', age: 29, birthday: '1997-04-30', college: 'Memphis', height: 72, weight: 209, experience_years: 7, clutch_factor: 86, draftYear: 2019, draftTeam: 'DAL', draftRound: 4, draftPick: 128, spd: 90, acc: 92, agi: 89, str: 74, awr: 85, sta: 91, inj: 88, juke: 87, breakTackle: 77, stiffArm: 73, elusiveness: 86, changeOfDirection: 89, ballCarrying: 84, bsv: 82, cat: 80, rte: 74, skinTone: 2, faceIdx: 2, hairIdx: 4, hairColor: 'black', tendencies: { RB: { patience: 82, downhillRunning: 78, cutbackFrequency: 90, outsideRunPreference: 89, insideRunPreference: 72, bounceOutsideFrequency: 86, tackleBreaking: 76, fallForwardPreference: 74, contactAvoidance: 82, spinMoveFrequency: 74, jukeFrequency: 88, stiffArmFrequency: 68, homeRunSeeking: 91, conservativeBallSecurity: 84, openFieldAggression: 89, routeRunningFrequency: 86, checkdownTargetPreference: 88, passProtectionPreference: 76, blitzPickupAggression: 74, shortYardagePreference: 64, goalLineAggression: 70, thirdDownUsagePreference: 86 } }, potential: 85, contract: { totalValue: 24.0, incentiveCap: 26.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 10.5, annualBreakdown: [ { year: 2026, cash: 8.0 }, { year: 2027, cash: 8.0 } ] }, awards: [ { icon: "🏟️", label: "CONFERENCE PRO BOWL", desc: "Top-Tier Total Yards Leader", year: 2024 } ] },

      // Real Player: Tyjae Spears (Dynamic Speed Scatter Shift Weapon)
      { num: 32, name: 'Tyson Savage', pos: 'RB', ovr: 80, arch: 'Receiving', role: 'Change of Pace Speedster', age: 25, birthday: '2001-06-15', college: 'Tulane', height: 70, weight: 201, experience_years: 3, clutch_factor: 80, draftYear: 2023, draftTeam: 'TEN', draftRound: 3, draftPick: 81, spd: 89, acc: 91, agi: 90, str: 70, awr: 80, sta: 87, inj: 85, juke: 85, breakTackle: 72, elusiveness: 84, changeOfDirection: 89, ballCarrying: 78, bsv: 76, cat: 78, rte: 72, skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black', tend: ['pass_catcher', 'yac_threat', 'cutback'], potential: 84, contract: { totalValue: 5.4, incentiveCap: 5.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 1.45 } ] }, awards: [] },

      // Real Player: Julius Chestnut (Heavy Power Run-Stuff Buffer)
      { num: 36, name: 'Julian Cross', pos: 'RB', ovr: 72, arch: 'Power', role: 'Short Yardage Heavy Asset', age: 25, birthday: '2000-10-26', college: 'Sacred Heart', height: 71, weight: 228, experience_years: 4, clutch_factor: 70, draftYear: 2022, draftTeam: 'TEN', draftRound: 7, draftPick: 255, spd: 85, acc: 86, agi: 80, str: 84, awr: 72, sta: 84, inj: 88, juke: 70, breakTackle: 82, stiffArm: 78, elusiveness: 62, ballCarrying: 75, bsv: 74, skinTone: 2, faceIdx: 8, hairIdx: 1, hairColor: 'black', tend: ['break_tackles', 'patient_runner'], potential: 74, contract: { totalValue: 1.4, incentiveCap: 1.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: [] },

      // Real Player: Nicholas Singleton (High-Upside 2026 Draft Speed Weapon out of Penn State)
      { num: 26, name: 'Nolan Wylder', pos: 'RB', ovr: 76, arch: 'Elusive Speedster', role: 'Rookie High-Upside Asset', age: 22, birthday: '2004-01-11', college: 'Penn State', height: 72, weight: 222, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'TEN', draftRound: 2, draftPick: 38, spd: 92, acc: 93, agi: 88, str: 80, awr: 73, sta: 88, inj: 92, juke: 82, breakTackle: 76, stiffArm: 75, elusiveness: 81, changeOfDirection: 86, ballCarrying: 77, bsv: 75, cat: 73, rte: 66, skinTone: 2, faceIdx: 11, hairIdx: 3, hairColor: 'black', tend: ['home_run_hitter', 'break_tackles'], potential: 88, contract: { totalValue: 6.8, incentiveCap: 7.2, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 3.5, annualBreakdown: [ { year: 2026, cash: 1.4 }, { year: 2027, cash: 1.6 }, { year: 2028, cash: 1.8 } ] }, awards: [] },

      // Real Player: Wan'Dale Robinson (Newly Extended Dynamic Slot Maestro)
      { num: 17, name: 'Roderick Pride', pos: 'WR', ovr: 82, arch: 'Slot Specialist', role: 'Starting Inside Target', age: 25, birthday: '2001-01-05', college: 'Kentucky', height: 68, weight: 185, experience_years: 4, clutch_factor: 84, draftYear: 2022, draftTeam: 'NYG', draftRound: 2, draftPick: 43, spd: 91, acc: 93, agi: 92, str: 52, awr: 84, sta: 90, inj: 86, cat: 84, rte: 86, catchingTraffic: 79, spectacularCatch: 75, release: 80, jump: 81, juke: 90, elusiveness: 92, changeOfDirection: 93, ballCarrying: 78, bsv: 76, skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat', 'crisp_routes'], potential: 86, contract: { totalValue: 70.0, incentiveCap: 78.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 38.0, annualBreakdown: [ { year: 2026, cash: 16.0 }, { year: 2027, cash: 17.5 }, { year: 2028, cash: 18.0 }, { year: 2029, cash: 18.5 } ] }, awards: [] },

      // Real Player: Calvin Ridley (Veteran Boundary Route-Runner & Deep-Threat Weapon)
      { num: 0, name: 'Ashton Sterling', pos: 'WR', ovr: 79, arch: 'Deep Threat', role: 'Starting Boundary Receiver', age: 31, birthday: '1994-12-20', college: 'Alabama', height: 73, weight: 190, experience_years: 8, clutch_factor: 82, draftYear: 2018, draftTeam: 'ATL', draftRound: 1, draftPick: 26, spd: 89, acc: 90, agi: 89, str: 62, awr: 83, sta: 88, inj: 86, cat: 79, rte: 82, catchingTraffic: 76, spectacularCatch: 80, release: 79, jump: 84, juke: 80, elusiveness: 82, changeOfDirection: 88, ballCarrying: 79, bsv: 77, skinTone: 2, faceIdx: 2, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 86, releaseAggression: 82, separationSeeking: 87, deepRouteFrequency: 85, intermediateRouteFrequency: 84, shortRouteFrequency: 74, sidelineRoutePreference: 88, middleFieldRoutePreference: 72, contestedCatchFrequency: 74, spectacularCatchAttempts: 79, possessionCatchPreference: 78, aggressiveCatchAttempts: 78, backShoulderPreference: 81, jumpBallPreference: 74, yardsAfterCatchAggression: 81, tackleBreaking: 68, openFieldJukeFrequency: 82, openFieldSpeedPreference: 85, getOutOfBoundsPreference: 72, blockingEffort: 74, blockingAggression: 70, decoyRouteFrequency: 40, returnUsagePreference: 10 } }, potential: 80, contract: { totalValue: 92.0, incentiveCap: 92.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 46.9, annualBreakdown: [ { year: 2026, cash: 23.0 }, { year: 2027, cash: 23.0 } ] }, awards: [ { icon: "🏟️", label: "ALL-CONFERENCE HONORS", desc: "Elite Perimeter Production Anchor", year: 2024 } ] },

      // Real Player: Carnell Tate (High-Upside 2026 Rookie Target Out of Ohio State)
      { num: 11, name: 'Phoenix Wylder', pos: 'WR', ovr: 78, arch: 'Route Technician', role: 'Starting Boundary Target', age: 21, birthday: '2005-02-01', college: 'Ohio State', height: 74, weight: 191, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'TEN', draftRound: 1, draftPick: 22, spd: 90, acc: 91, agi: 88, str: 66, awr: 74, sta: 89, inj: 92, cat: 82, rte: 79, catchingTraffic: 78, spectacularCatch: 84, release: 76, jump: 89, skinTone: 2, faceIdx: 3, hairIdx: 3, hairColor: 'black', tend: ['crisp_routes', 'loves_medium_shots'], potential: 91, contract: { totalValue: 14.2, incentiveCap: 14.2, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 14.2, annualBreakdown: [ { year: 2026, cash: 2.6 }, { year: 2027, cash: 3.2 }, { year: 2028, cash: 3.8 }, { year: 2029, cash: 4.6 } ] }, awards: [] },

      // Real Player: Elic Ayomanor (Physical Red-Zone Possession Block Out of Stanford)
      { num: 80, name: 'Christopher Hawthorne', pos: 'WR', ovr: 76, arch: 'Possession', role: 'Rotational Boundary Depth', age: 22, birthday: '2003-11-10', college: 'Stanford', height: 75, weight: 210, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'TEN', draftRound: 3, draftPick: 74, spd: 87, acc: 89, agi: 84, str: 76, awr: 71, sta: 85, inj: 91, cat: 79, rte: 74, catchingTraffic: 82, spectacularCatch: 80, release: 74, jump: 86, skinTone: 2, faceIdx: 8, hairIdx: 1, hairColor: 'black', tend: ['contested_catch', 'red_zone_target', 'loves_medium_shots'], potential: 85, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.25, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 } ] }, awards: [] },

      // Real Player: Chimere Dike (Versatile Speed Scatter Depth Element)
      { num: 16, name: 'Darian Cruz', pos: 'WR', ovr: 72, arch: 'Deep Threat', role: 'Reserve Receiver Depth', age: 24, birthday: '2002-03-24', college: 'Florida', height: 73, weight: 195, experience_years: 1, clutch_factor: 70, draftYear: 2025, draftTeam: 'CHI', draftRound: 6, draftPick: 192, spd: 88, acc: 90, agi: 86, str: 60, awr: 70, sta: 84, inj: 88, cat: 75, rte: 73, release: 70, jump: 82, skinTone: 0, faceIdx: 14, hairIdx: 2, hairColor: 'brown', tend: ['loves_short_shots', 'deep_threat'], potential: 78, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 0.95 } ] }, awards: [] },

      // Real Player: Gunnar Helm (2026 Rookie High-Upside Pass Catching Threat)
      { num: 85, name: 'Gavin Sterling', pos: 'TE', ovr: 78, arch: 'Vertical Threat', role: 'Starting Receiving TE', age: 22, birthday: '2004-03-24', college: 'Texas', height: 77, weight: 250, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'TEN', draftRound: 3, draftPick: 78, spd: 83, acc: 86, agi: 82, str: 76, awr: 72, sta: 89, inj: 91, cat: 80, rte: 77, catchingTraffic: 79, spectacularCatch: 81, release: 73, jump: 86, juke: 72, breakTackle: 70, elusiveness: 70, changeOfDirection: 82, ballCarrying: 76, bsv: 74, blk: 73, leadBlocking: 68, impactBlocking: 72, skinTone: 0, faceIdx: 2, hairIdx: 2, hairColor: 'brown', tend: ['loves_medium_shots', 'Vertical_Threat'], potential: 87, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.25, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.25 } ] }, awards: [] },

      // Real Player: Daniel Bellinger (Balanced Traditional Inline Blocker Anchor)
      { num: 82, name: 'Darian Blackwood', pos: 'TE', ovr: 79, arch: 'Inline Blocker', role: 'Starting Inline Anchor', age: 25, birthday: '2000-09-22', college: 'San Diego State', height: 77, weight: 255, experience_years: 4, clutch_factor: 78, draftYear: 2022, draftTeam: 'NYG', draftRound: 4, draftPick: 112, spd: 80, acc: 84, agi: 78, str: 84, awr: 81, sta: 89, inj: 88, blk: 83, leadBlocking: 80, impactBlocking: 82, pbp: 74, rbp: 83, cat: 77, rte: 72, catchingTraffic: 80, release: 70, jump: 83, skinTone: 0, faceIdx: 4, hairIdx: 1, hairColor: 'light_brown', tend: ['block_tight', 'block_inside', 'loves_short_shots'], potential: 82, contract: { totalValue: 4.6, incentiveCap: 4.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [ { year: 2026, cash: 1.45 } ] }, awards: [] },

      // Real Player: Kylen Granson (Move Tight End Speed Utility Element)
      { num: 83, name: 'Kaelen Wylder', pos: 'TE', ovr: 76, arch: 'Receiving', role: 'Rotational Matchup Weapon', age: 28, birthday: '1998-03-27', college: 'SMU', height: 74, weight: 242, experience_years: 5, clutch_factor: 76, draftYear: 2021, draftTeam: 'IND', draftRound: 4, draftPick: 127, spd: 82, acc: 85, agi: 83, str: 72, awr: 79, sta: 85, inj: 84, cat: 79, rte: 76, catchingTraffic: 75, release: 74, jump: 82, juke: 74, elusiveness: 75, changeOfDirection: 84, ballCarrying: 75, blk: 66, leadBlocking: 60, impactBlocking: 65, skinTone: 2, faceIdx: 6, hairIdx: 3, hairColor: 'black', tend: ['loves_medium_shots', 'pass_catcher'], potential: 76, contract: { totalValue: 3.2, incentiveCap: 3.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 3.2 } ] }, awards: [] },

      // Real Player: David Martin-Robinson (Developmental Hybrid Move Asset)
      { num: 89, name: 'Demetrius Cruz', pos: 'TE', ovr: 71, arch: 'Receiving', role: 'Tight End Roster Depth', age: 26, birthday: '2000-04-18', college: 'Temple', height: 76, weight: 247, experience_years: 2, clutch_factor: 70, draftYear: 2024, draftTeam: 'TEN', draftRound: 7, draftPick: 250, spd: 80, acc: 83, agi: 79, str: 73, awr: 72, sta: 83, inj: 86, cat: 73, rte: 70, release: 68, jump: 81, blk: 70, leadBlocking: 64, impactBlocking: 68, skinTone: 2, faceIdx: 12, hairIdx: 4, hairColor: 'black', tend: ['loves_short_shots'], potential: 75, contract: { totalValue: 2.1, incentiveCap: 2.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: [] },

      // ── LEFT TACKLES (LT) ────────────────────────────────────────────────────────

      // Real Player: Dan Moore Jr.
      { num: 65, name: 'Dorian Marshall', pos: 'LT', ovr: 78, arch: 'Run Blocker', role: 'Starting Left Tackle', age: 27, birthday: '1998-09-28', college: 'Texas A&M', height: 77, weight: 315, experience_years: 6, clutch_factor: 78, draftYear: 2021, draftTeam: 'PIT', draftRound: 4, draftPick: 128, spd: 64, acc: 71, agi: 68, str: 89, awr: 82, sta: 89, inj: 91, blk: 79, leadBlocking: 81, impactBlocking: 80, pbp: 76, rbp: 81, pbf: 74, rbf: 78, potential: 80, contract: { totalValue: 4.8, incentiveCap: 5.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 4.8 } ] }, awards: [] },
      // Real Player: James Hudson III
      { num: 66, name: 'Jaxson Hawk', pos: 'LT', ovr: 73, arch: 'Pass Protector', role: 'Swing Tackle Depth', age: 27, birthday: '1999-05-13', college: 'Cincinnati', height: 77, weight: 313, experience_years: 6, clutch_factor: 72, draftYear: 2021, draftTeam: 'CLE', draftRound: 4, draftPick: 110, spd: 63, acc: 69, agi: 67, str: 86, awr: 75, sta: 84, inj: 88, blk: 74, leadBlocking: 70, impactBlocking: 73, pbp: 75, rbp: 71, pbf: 74, rbf: 68, potential: 74, contract: { totalValue: 2.2, incentiveCap: 2.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: [] },

      // ── LEFT GUARDS (LG) ────────────────────────────────────────────────────────

      // Real Player: Peter Skoronski
      { num: 77, name: 'Preston Sterling', pos: 'LG', ovr: 86, arch: 'Pass Protector', role: 'Franchise Elite Guard', age: 25, birthday: '2001-07-31', college: 'Northwestern', height: 76, weight: 313, experience_years: 4, clutch_factor: 88, draftYear: 2023, draftTeam: 'TEN', draftRound: 1, draftPick: 11, spd: 68, acc: 76, agi: 74, str: 92, awr: 89, sta: 93, inj: 91, blk: 88, leadBlocking: 84, impactBlocking: 86, pbp: 90, rbp: 84, pbf: 89, rbf: 82, potential: 91, contract: { totalValue: 22.3, incentiveCap: 22.3, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 22.3, annualBreakdown: [ { year: 2026, cash: 6.2 } ] }, awards: [] },
      // Real Player: Atonio Mafi
      { num: 61, name: 'Atlas Moncreif', pos: 'LG', ovr: 72, arch: 'Power Block', role: 'Interior Line Reserve', age: 25, birthday: '2000-10-20', college: 'UCLA', height: 75, weight: 338, experience_years: 4, clutch_factor: 70, draftYear: 2023, draftTeam: 'NE', draftRound: 5, draftPick: 144, spd: 58, acc: 66, agi: 63, str: 90, awr: 74, sta: 84, inj: 89, blk: 73, leadBlocking: 76, impactBlocking: 75, pbp: 68, rbp: 75, pbf: 66, rbf: 73, potential: 76, contract: { totalValue: 4.1, incentiveCap: 4.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },

      // ── CENTERS (C) ──────────────────────────────────────────────────────────────

      // Real Player: Austin Schlottmann
      { num: 62, name: 'Ashton Stone', pos: 'C', ovr: 74, arch: 'Run Blocker', role: 'Starting Center', age: 30, birthday: '1995-10-08', college: 'TCU', height: 78, weight: 300, experience_years: 8, clutch_factor: 74, draftYear: 2018, draftTeam: 'DEN', draftRound: 7, draftPick: 256, spd: 61, acc: 67, agi: 65, str: 86, awr: 79, sta: 85, inj: 84, blk: 75, leadBlocking: 76, impactBlocking: 73, pbp: 72, rbp: 76, pbf: 71, rbf: 74, potential: 74, contract: { totalValue: 2.1, incentiveCap: 2.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [ { year: 2026, cash: 2.1 } ] }, awards: [] },
      // Real Player: Pat Coogan
      { num: 64, name: 'Phoenix Cruz', pos: 'C', ovr: 71, arch: 'Run Blocker', role: 'Rookie Interior Reserve', age: 22, birthday: '2003-11-20', college: 'Notre Dame', height: 77, weight: 310, experience_years: 0, clutch_factor: 70, draftYear: 2026, draftTeam: 'TEN', draftRound: 6, draftPick: 188, spd: 60, acc: 66, agi: 64, str: 87, awr: 68, sta: 84, inj: 91, blk: 72, leadBlocking: 73, impactBlocking: 72, pbp: 66, rbp: 74, pbf: 65, rbf: 71, potential: 82, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.12, annualBreakdown: [ { year: 2026, cash: 0.92 } ] }, awards: [] },

      // ── RIGHT GUARDS (RG) ────────────────────────────────────────────────────────

      // Real Player: Fernando Carmona
      { num: 71, name: 'Fletcher Creed', pos: 'RG', ovr: 76, arch: 'Power Block', role: 'Starting Right Guard / Utility', age: 23, birthday: '2002-12-08', college: 'Arkansas', height: 77, weight: 324, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'TEN', draftRound: 2, draftPick: 48, spd: 64, acc: 71, agi: 66, str: 91, awr: 74, sta: 90, inj: 93, blk: 78, leadBlocking: 82, impactBlocking: 81, pbp: 74, rbp: 80, pbf: 72, rbf: 77, potential: 86, contract: { totalValue: 6.4, incentiveCap: 6.8, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 2.1, annualBreakdown: [ { year: 2026, cash: 1.3 }, { year: 2027, cash: 1.5 } ] }, awards: [] },
      // Real Player: Jackson Slater
      { num: 60, name: 'Julian Savage', pos: 'RG', ovr: 72, arch: 'Athletic', role: 'Interior Line Reserve', age: 24, birthday: '2001-11-14', college: 'Sacramento State', height: 75, weight: 305, experience_years: 1, clutch_factor: 71, draftYear: 2025, draftTeam: 'TEN', draftRound: 5, draftPick: 150, spd: 66, acc: 72, agi: 70, str: 85, awr: 72, sta: 85, inj: 88, blk: 73, leadBlocking: 74, impactBlocking: 71, pbp: 71, rbp: 73, pbf: 69, rbf: 71, potential: 79, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },

      // ── RIGHT TACKLES (RT) ────────────────────────────────────────────────────────

      // Real Player: JC Latham
      { num: 55, name: 'Justice Lance', pos: 'RT', ovr: 85, arch: 'Power Block', role: 'Franchise Right Tackle', age: 23, birthday: '2003-02-08', college: 'Alabama', height: 78, weight: 342, experience_years: 3, clutch_factor: 86, draftYear: 2024, draftTeam: 'TEN', draftRound: 1, draftPick: 7, spd: 65, acc: 74, agi: 71, str: 95, awr: 86, sta: 92, inj: 94, blk: 87, leadBlocking: 88, impactBlocking: 91, pbp: 84, rbp: 89, pbf: 82, rbf: 86, potential: 93, contract: { totalValue: 26.0, incentiveCap: 26.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 26.0, annualBreakdown: [ { year: 2026, cash: 5.5 }, { year: 2027, cash: 7.2 } ] }, awards: [] },
      // Real Player: Brandon Crenshaw-Dickson
      { num: 79, name: 'Barrett Cross', pos: 'RT', ovr: 72, arch: 'Pass Protector', role: 'Veteran Tackle Depth', age: 25, birthday: '2000-11-10', college: 'San Diego State', height: 78, weight: 310, experience_years: 2, clutch_factor: 71, draftYear: 2024, draftTeam: 'DEN', draftRound: 7, draftPick: 232, spd: 62, acc: 68, agi: 66, str: 88, awr: 74, sta: 84, inj: 86, blk: 73, leadBlocking: 70, impactBlocking: 72, pbp: 76, rbp: 71, pbf: 74, rbf: 68, potential: 78, contract: { totalValue: 3.8, incentiveCap: 4.1, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.95 } ] }, awards: [] },

      // ==================== EDGE RUSHERS / OUTSIDE LINEBACKERS ====================
      // Real Player: Jermaine Johnson II (Pro Bowl Franchise Edge Rusher & Complete Run/Pass Anchor)
      { num: 11, name: 'Julian Jarrett', pos: 'RE', ovr: 84, arch: 'Pass Rusher', role: 'Franchise Starting Edge', age: 27, birthday: '1999-01-07', college: 'Florida State', height: 77, weight: 254, experience_years: 5, clutch_factor: 87, draftYear: 2022, draftTeam: 'NYJ', draftRound: 1, draftPick: 26, spd: 85, acc: 87, agi: 86, str: 84, awr: 87, sta: 92, inj: 85, playRecognition: 86, tak: 86, psr: 80, cov: 52, hitPower: 85, zoneCoverage: 50, manCoverage: 35, press: 20, powerMoves: 85, finesseMoves: 85, tendencies: { EDGE: { passRushAggression: 89, speedRushPreference: 84, powerRushPreference: 83, finesseMovePreference: 84, technicalRushPreference: 88, insideCounterFrequency: 82, outsideRushFrequency: 88, stuntRushFrequency: 80, bullRushFrequency: 81, swimMoveFrequency: 78, handSwipeFrequency: 86, speedBendFrequency: 82, gapPenetrationPreference: 85, twoGapDiscipline: 72, edgeContainDiscipline: 91, insideRunDiscipline: 86, tackleAggression: 88, backfieldDisruption: 88, snapJumpFrequency: 82, offensiveFormationAwareness: 87, quarterbackContainDiscipline: 89 } }, potential: 89, contract: { totalValue: 13.41, incentiveCap: 13.41, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 13.41, annualBreakdown: [ { year: 2026, cash: 13.41 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×1", desc: "Pro Bowl Complete Edge Anchor", year: 2023 } ]
      },
      // Real Player: Keldric Faulk (2026 First-Round Rookie Heavy Power & Versatile Edge Anchor out of Auburn)
      { num: 93, name: 'Kameron Fielding', pos: 'LE', ovr: 81, arch: 'Power Rusher', role: 'Starting Edge Rusher', age: 21, birthday: '2005-09-07', college: 'Auburn', height: 78, weight: 285, experience_years: 0, clutch_factor: 82, draftYear: 2026, draftTeam: 'TEN', draftRound: 1, draftPick: 12, spd: 79, acc: 85, agi: 80, str: 90, awr: 79, sta: 91, inj: 92, playRecognition: 81, tak: 83, psr: 81, cov: 42, hitPower: 86, zoneCoverage: 40, manCoverage: 26, press: 16, powerMoves: 85, finesseMoves: 75, tendencies: { EDGE: { passRushAggression: 86, speedRushPreference: 66, powerRushPreference: 91, finesseMovePreference: 72, technicalRushPreference: 82, insideCounterFrequency: 86, outsideRushFrequency: 80, stuntRushFrequency: 84, bullRushFrequency: 90, swimMoveFrequency: 72, handSwipeFrequency: 80, speedBendFrequency: 62, gapPenetrationPreference: 85, twoGapDiscipline: 84, edgeContainDiscipline: 90, insideRunDiscipline: 89, tackleAggression: 86, backfieldDisruption: 85, snapJumpFrequency: 76, offensiveFormationAwareness: 80, quarterbackContainDiscipline: 86 } }, potential: 91, contract: { totalValue: 21.8, incentiveCap: 21.8, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 21.8, annualBreakdown: [ { year: 2026, cash: 3.96 }, { year: 2027, cash: 4.95 }, { year: 2028, cash: 5.94 }, { year: 2029, cash: 6.95 } ] }, awards: []
      },
      // Real Player: Oluwafemi Oladejo (Explosive High-Motor Edge & Stand-Up Rusher out of UCLA)
      { num: 52, name: 'Owen Okafor', pos: 'OLB', ovr: 78, arch: 'Speed Rusher', role: 'Rotational Edge / OLB', age: 23, birthday: '2003-09-20', college: 'UCLA', height: 75, weight: 259, experience_years: 2, clutch_factor: 79, draftYear: 2025, draftTeam: 'TEN', draftRound: 2, draftPick: 52, spd: 86, acc: 90, agi: 86, str: 81, awr: 77, sta: 91, inj: 91, playRecognition: 78, tak: 79, psr: 78, cov: 56, hitPower: 83, zoneCoverage: 58, manCoverage: 42, press: 20, powerMoves: 76, finesseMoves: 80, tendencies: { EDGE: { passRushAggression: 89, speedRushPreference: 86, powerRushPreference: 76, finesseMovePreference: 81, technicalRushPreference: 78, insideCounterFrequency: 74, outsideRushFrequency: 88, stuntRushFrequency: 80, bullRushFrequency: 74, swimMoveFrequency: 76, handSwipeFrequency: 81, speedBendFrequency: 84, gapPenetrationPreference: 82, twoGapDiscipline: 60, edgeContainDiscipline: 82, insideRunDiscipline: 78, tackleAggression: 86, backfieldDisruption: 82, snapJumpFrequency: 82, offensiveFormationAwareness: 77, quarterbackContainDiscipline: 81 } }, potential: 86, contract: { totalValue: 6.95, incentiveCap: 7.35, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 3.6, annualBreakdown: [ { year: 2026, cash: 1.45 }, { year: 2027, cash: 1.65 }, { year: 2028, cash: 1.85 } ] }, awards: []
      },
      // Real Player: Jacob Martin (Veteran Sub-Package Speed Rusher & Strip-Sack Specialist)
      { num: 54, name: 'Jordan Maddox', pos: 'RE', ovr: 76, arch: 'Speed Rusher', role: 'Designated Pass Rusher Depth', age: 30, birthday: '1995-11-11', college: 'Temple', height: 74, weight: 242, experience_years: 9, clutch_factor: 78, draftYear: 2018, draftTeam: 'SEA', draftRound: 6, draftPick: 186, spd: 86, acc: 90, agi: 87, str: 74, awr: 80, sta: 87, inj: 88, playRecognition: 80, tak: 73, psr: 78, cov: 46, hitPower: 76, zoneCoverage: 45, manCoverage: 30, press: 18, powerMoves: 70, finesseMoves: 82, tendencies: { EDGE: { passRushAggression: 91, speedRushPreference: 92, powerRushPreference: 60, finesseMovePreference: 86, technicalRushPreference: 82, insideCounterFrequency: 74, outsideRushFrequency: 94, stuntRushFrequency: 78, bullRushFrequency: 58, swimMoveFrequency: 78, handSwipeFrequency: 85, speedBendFrequency: 90, gapPenetrationPreference: 78, twoGapDiscipline: 45, edgeContainDiscipline: 72, insideRunDiscipline: 64, tackleAggression: 76, backfieldDisruption: 82, snapJumpFrequency: 88, offensiveFormationAwareness: 80, quarterbackContainDiscipline: 76 } }, potential: 76, contract: { totalValue: 2.5, incentiveCap: 3.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: []
      },
      // Real Player: Truman Jones (High-Motor Edge Depth & Core Special Teamer out of Harvard)
      { num: 59, name: 'Trevor Jennings', pos: 'LE', ovr: 72, arch: 'Balanced Edge', role: 'Reserve Edge & ST Depth', age: 26, birthday: '2000-05-07', college: 'Harvard', height: 75, weight: 250, experience_years: 4, clutch_factor: 73, draftYear: 2023, draftTeam: 'KC', draftRound: 7, draftPick: 256, spd: 82, acc: 86, agi: 81, str: 78, awr: 76, sta: 89, inj: 90, playRecognition: 76, tak: 74, psr: 72, cov: 45, hitPower: 76, zoneCoverage: 44, manCoverage: 30, press: 16, powerMoves: 72, finesseMoves: 72, tendencies: { EDGE: { passRushAggression: 78, speedRushPreference: 72, powerRushPreference: 74, finesseMovePreference: 73, technicalRushPreference: 79, insideCounterFrequency: 70, outsideRushFrequency: 78, stuntRushFrequency: 74, bullRushFrequency: 72, swimMoveFrequency: 70, handSwipeFrequency: 76, speedBendFrequency: 68, gapPenetrationPreference: 74, twoGapDiscipline: 68, edgeContainDiscipline: 81, insideRunDiscipline: 76, tackleAggression: 79, backfieldDisruption: 74, snapJumpFrequency: 70, offensiveFormationAwareness: 78, quarterbackContainDiscipline: 79 } }, potential: 75, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LVIII Championship Roster Contributor", year: 2023 } ]
      },
            // ==================== DEFENSIVE LINE (DT / DE) ====================
      // Real Player: John Franklin-Myers (Veteran Power-Rushing Interior/Edge Disruptor)
      { num: 98, name: 'Julian Fleming', pos: 'DT', ovr: 84, arch: 'Interior Penetrator', role: 'Starting Defensive Lineman', age: 30, birthday: '1996-09-26', college: 'Stephen F. Austin', height: 76, weight: 288, experience_years: 9, clutch_factor: 85, draftYear: 2018, draftTeam: 'LAR', draftRound: 4, draftPick: 135, spd: 76, acc: 83, agi: 78, str: 89, awr: 87, sta: 90, inj: 91, playRecognition: 88, tak: 84, psr: 85, hitPower: 85, pbp: 79, rbp: 85, powerMoves: 87, finesseMoves: 79, tendencies: { DL: { passRushAggression: 89, speedRushPreference: 66, powerRushPreference: 91, finesseMovePreference: 77, technicalRushPreference: 86, insideCounterFrequency: 88, outsideRushFrequency: 74, stuntRushFrequency: 86, bullRushFrequency: 90, swimMoveFrequency: 75, handSwipeFrequency: 84, speedBendFrequency: 56, gapPenetrationPreference: 89, twoGapDiscipline: 78, edgeContainDiscipline: 84, insideRunDiscipline: 86, tackleAggression: 86, backfieldDisruption: 88, snapJumpFrequency: 80, offensiveFormationAwareness: 87, quarterbackContainDiscipline: 83 } }, potential: 84, contract: { totalValue: 15.0, incentiveCap: 16.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 8.5, annualBreakdown: [ { year: 2026, cash: 7.5 } ] }, awards: []
      },
      // Real Player: Jonah Laulu (Explosive Young Interior Penetrator & Gap-Shooter out of Oklahoma)
      { num: 96, name: 'Jarek Langford', pos: 'DT', ovr: 80, arch: 'Interior Penetrator', role: 'Starting Defensive Tackle', age: 26, birthday: '2000-05-12', college: 'Oklahoma', height: 77, weight: 292, experience_years: 3, clutch_factor: 80, draftYear: 2024, draftTeam: 'IND', draftRound: 7, draftPick: 234, spd: 77, acc: 84, agi: 79, str: 86, awr: 80, sta: 90, inj: 91, playRecognition: 81, tak: 80, psr: 81, hitPower: 82, pbp: 74, rbp: 80, powerMoves: 80, finesseMoves: 81, tendencies: { DL: { passRushAggression: 88, speedRushPreference: 78, powerRushPreference: 81, finesseMovePreference: 82, technicalRushPreference: 82, insideCounterFrequency: 85, outsideRushFrequency: 70, stuntRushFrequency: 87, bullRushFrequency: 79, swimMoveFrequency: 83, handSwipeFrequency: 84, speedBendFrequency: 68, gapPenetrationPreference: 90, twoGapDiscipline: 66, edgeContainDiscipline: 72, insideRunDiscipline: 81, tackleAggression: 84, backfieldDisruption: 86, snapJumpFrequency: 84, offensiveFormationAwareness: 80, quarterbackContainDiscipline: 76 } }, potential: 86, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 1.15 } ] }, awards: []
      },
      // Real Player: Solomon Thomas (Seasoned Veteran Interior Rusher & High-Motor Captain)
      { num: 94, name: 'Sutton Thornton', pos: 'DT', ovr: 78, arch: 'Interior Penetrator', role: 'Rotational Defensive Tackle', age: 31, birthday: '1995-08-26', college: 'Stanford', height: 74, weight: 280, experience_years: 10, clutch_factor: 81, draftYear: 2017, draftTeam: 'SF', draftRound: 1, draftPick: 3, spd: 77, acc: 84, agi: 79, str: 84, awr: 85, sta: 88, inj: 89, playRecognition: 85, tak: 79, psr: 78, hitPower: 80, pbp: 72, rbp: 78, powerMoves: 77, finesseMoves: 80, tendencies: { DL: { passRushAggression: 85, speedRushPreference: 76, powerRushPreference: 78, finesseMovePreference: 81, technicalRushPreference: 85, insideCounterFrequency: 84, outsideRushFrequency: 68, stuntRushFrequency: 86, bullRushFrequency: 76, swimMoveFrequency: 80, handSwipeFrequency: 84, speedBendFrequency: 64, gapPenetrationPreference: 86, twoGapDiscipline: 68, edgeContainDiscipline: 74, insideRunDiscipline: 79, tackleAggression: 82, backfieldDisruption: 82, snapJumpFrequency: 78, offensiveFormationAwareness: 86, quarterbackContainDiscipline: 78 } }, potential: 78, contract: { totalValue: 3.5, incentiveCap: 4.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 3.5 } ] }, awards: []
      },
      // Real Player: Nazir Stackhouse (Heavy Two-Gapping Run-Stuffing Nose Tackle out of Georgia)
      { num: 93, name: 'Nathaniel Stafford', pos: 'DT', ovr: 76, arch: 'Run Wall', role: 'Rotational Nose Tackle', age: 24, birthday: '2002-04-18', college: 'Georgia', height: 75, weight: 327, experience_years: 2, clutch_factor: 77, draftYear: 2025, draftTeam: 'LV', draftRound: 4, draftPick: 118, spd: 59, acc: 69, agi: 63, str: 93, awr: 78, sta: 87, inj: 91, playRecognition: 79, tak: 81, psr: 70, hitPower: 84, pbp: 78, rbp: 86, powerMoves: 79, finesseMoves: 52, tendencies: { DL: { passRushAggression: 70, speedRushPreference: 36, powerRushPreference: 91, finesseMovePreference: 48, technicalRushPreference: 75, insideCounterFrequency: 70, outsideRushFrequency: 34, stuntRushFrequency: 62, bullRushFrequency: 90, swimMoveFrequency: 48, handSwipeFrequency: 72, speedBendFrequency: 28, gapPenetrationPreference: 70, twoGapDiscipline: 93, edgeContainDiscipline: 56, insideRunDiscipline: 92, tackleAggression: 84, backfieldDisruption: 74, snapJumpFrequency: 60, offensiveFormationAwareness: 78, quarterbackContainDiscipline: 66 } }, potential: 83, contract: { totalValue: 4.55, incentiveCap: 4.85, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.68, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.18 }, { year: 2028, cash: 1.26 } ] }, awards: [ { icon: "🏆", label: "NATIONAL CHAMPION ×2", desc: "Two-Time CFP National Champion Interior Anchor", year: 2022 } ]
      },
      // Real Player: Timmy Horne (Veteran Space-Eating Interior Nose Tackle Depth)
      { num: 97, name: 'Trevor Holloway', pos: 'DT', ovr: 73, arch: 'Run Wall', role: 'Backup Nose Tackle', age: 28, birthday: '1998-03-04', college: 'Kansas State', height: 77, weight: 323, experience_years: 5, clutch_factor: 73, draftYear: 2022, draftTeam: 'ATL', draftRound: 7, draftPick: 256, spd: 58, acc: 68, agi: 62, str: 90, awr: 76, sta: 85, inj: 89, playRecognition: 77, tak: 77, psr: 67, hitPower: 81, pbp: 75, rbp: 82, powerMoves: 76, finesseMoves: 50, tendencies: { DL: { passRushAggression: 68, speedRushPreference: 36, powerRushPreference: 88, finesseMovePreference: 46, technicalRushPreference: 74, insideCounterFrequency: 68, outsideRushFrequency: 34, stuntRushFrequency: 60, bullRushFrequency: 87, swimMoveFrequency: 46, handSwipeFrequency: 70, speedBendFrequency: 28, gapPenetrationPreference: 68, twoGapDiscipline: 90, edgeContainDiscipline: 56, insideRunDiscipline: 89, tackleAggression: 80, backfieldDisruption: 72, snapJumpFrequency: 60, offensiveFormationAwareness: 77, quarterbackContainDiscipline: 66 } }, potential: 74, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: []
      },
      // Real Player: Jackie Marshall (2026 Rookie High-Motor Interior Penetrator & Hybrid DL out of Baylor)
      { num: 95, name: 'Jordan Maddox', pos: 'DT', ovr: 72, arch: 'Interior Penetrator', role: 'Reserve Defensive Lineman', age: 23, birthday: '2003-05-19', college: 'Baylor', height: 75, weight: 290, experience_years: 0, clutch_factor: 73, draftYear: 2026, draftTeam: 'LV', draftRound: 5, draftPick: 156, spd: 74, acc: 81, agi: 75, str: 85, awr: 72, sta: 87, inj: 90, playRecognition: 73, tak: 75, psr: 72, hitPower: 79, pbp: 70, rbp: 76, powerMoves: 74, finesseMoves: 70, tendencies: { DL: { passRushAggression: 82, speedRushPreference: 68, powerRushPreference: 80, finesseMovePreference: 72, technicalRushPreference: 74, insideCounterFrequency: 78, outsideRushFrequency: 66, stuntRushFrequency: 80, bullRushFrequency: 78, swimMoveFrequency: 70, handSwipeFrequency: 76, speedBendFrequency: 58, gapPenetrationPreference: 83, twoGapDiscipline: 68, edgeContainDiscipline: 72, insideRunDiscipline: 78, tackleAggression: 81, backfieldDisruption: 78, snapJumpFrequency: 76, offensiveFormationAwareness: 72, quarterbackContainDiscipline: 74 } }, potential: 80, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.96 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.08 }, { year: 2029, cash: 1.12 } ] }, awards: []
      },
            // ==================== LINEBACKERS (MLB / LB) ====================
      // Real Player: Anthony Hill Jr. (Starting MLB - 2026 Rookie Sideline-to-Sideline Blitz & Pursuit Phenom out of Texas)
      { num: 53, name: 'Ashton Holloway', pos: 'MLB', ovr: 78, arch: 'Blitz Threat', role: 'Starter (MLB)', age: 21, birthday: '2005-02-03', college: 'Texas', height: 75, weight: 235, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'TEN', draftRound: 1, draftPick: 26, spd: 88, acc: 91, agi: 87, str: 79, awr: 76, sta: 92, inj: 92, playRecognition: 77, tak: 80, psr: 79, cov: 74, hitPower: 84, zoneCoverage: 76, manCoverage: 68, press: 42, tendencies: { LB: { downhillAggression: 90, gapShootingFrequency: 89, tackleAggression: 88, runFitDiscipline: 78, blitzFrequency: 90, zoneCoveragePreference: 79, manCoveragePreference: 70, middleFieldAwareness: 79, runningBackCoveragePreference: 80, tightEndCoveragePreference: 75, quarterbackSpyFrequency: 87, routeRecognition: 76, playRecognition: 77, pursuitAggression: 92, bigHitFrequency: 86, forcedFumbleAttempts: 82, overcommitRisk: 52 } }, potential: 90, contract: { totalValue: 14.8, incentiveCap: 14.8, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 14.8, annualBreakdown: [ { year: 2026, cash: 2.68 }, { year: 2027, cash: 3.35 }, { year: 2028, cash: 4.05 }, { year: 2029, cash: 4.72 } ] }, awards: []
      },
      // Real Player: Cody Barton (Starting WLB / LB - Veteran Field General & Tackle Machine)
      { num: 50, name: 'Caleb Bradshaw', pos: 'LB', ovr: 76, arch: 'Field General', role: 'Starter (WLB / LB)', age: 30, birthday: '1996-11-13', college: 'Utah', height: 74, weight: 237, experience_years: 8, clutch_factor: 78, draftYear: 2019, draftTeam: 'SEA', draftRound: 3, draftPick: 88, spd: 83, acc: 86, agi: 82, str: 76, awr: 82, sta: 90, inj: 91, playRecognition: 83, tak: 82, psr: 65, cov: 75, hitPower: 76, zoneCoverage: 77, manCoverage: 68, press: 42, tendencies: { LB: { downhillAggression: 80, gapShootingFrequency: 76, tackleAggression: 83, runFitDiscipline: 84, blitzFrequency: 68, zoneCoveragePreference: 84, manCoveragePreference: 68, middleFieldAwareness: 84, runningBackCoveragePreference: 82, tightEndCoveragePreference: 78, quarterbackSpyFrequency: 72, routeRecognition: 83, playRecognition: 83, pursuitAggression: 85, bigHitFrequency: 72, forcedFumbleAttempts: 68, overcommitRisk: 38 } }, potential: 76, contract: { totalValue: 21.0, incentiveCap: 22.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 11.5, annualBreakdown: [ { year: 2026, cash: 7.0 }, { year: 2027, cash: 7.5 } ] }, awards: []
      },
      // Real Player: Cedric Gray (2nd WLB / LB - Athletic Sideline-to-Sideline Pursuit & Coverage LB out of UNC)
      { num: 33, name: 'Cameron Garrison', pos: 'LB', ovr: 77, arch: 'Coverage LB', role: '2nd (WLB / LB)', age: 24, birthday: '2002-10-30', college: 'North Carolina', height: 74, weight: 234, experience_years: 3, clutch_factor: 78, draftYear: 2024, draftTeam: 'TEN', draftRound: 4, draftPick: 106, spd: 87, acc: 89, agi: 86, str: 77, awr: 79, sta: 90, inj: 89, playRecognition: 80, tak: 80, psr: 68, cov: 78, hitPower: 78, zoneCoverage: 80, manCoverage: 72, press: 44, tendencies: { LB: { downhillAggression: 80, gapShootingFrequency: 76, tackleAggression: 82, runFitDiscipline: 80, blitzFrequency: 72, zoneCoveragePreference: 84, manCoveragePreference: 72, middleFieldAwareness: 81, runningBackCoveragePreference: 83, tightEndCoveragePreference: 78, quarterbackSpyFrequency: 76, routeRecognition: 80, playRecognition: 80, pursuitAggression: 88, bigHitFrequency: 76, forcedFumbleAttempts: 74, overcommitRisk: 42 } }, potential: 84, contract: { totalValue: 4.86, incentiveCap: 5.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.85, annualBreakdown: [ { year: 2026, cash: 1.18 }, { year: 2027, cash: 1.32 } ] }, awards: []
      },
      // Real Player: Dorian Mausi (2nd MLB - Physical Downhill Tackler & Run-Fit Linebacker out of Auburn)
      { num: 54, name: 'Damon Mercer', pos: 'MLB', ovr: 74, arch: 'Tackler Strategy', role: '2nd (MLB)', age: 24, birthday: '2002-09-12', college: 'Auburn', height: 74, weight: 233, experience_years: 2, clutch_factor: 75, draftYear: 2025, draftTeam: 'TEN', draftRound: 5, draftPick: 156, spd: 83, acc: 86, agi: 82, str: 80, awr: 76, sta: 89, inj: 90, playRecognition: 77, tak: 79, psr: 64, cov: 70, hitPower: 80, zoneCoverage: 72, manCoverage: 62, press: 38, tendencies: { LB: { downhillAggression: 86, gapShootingFrequency: 80, tackleAggression: 85, runFitDiscipline: 80, blitzFrequency: 66, zoneCoveragePreference: 74, manCoveragePreference: 60, middleFieldAwareness: 76, runningBackCoveragePreference: 72, tightEndCoveragePreference: 68, quarterbackSpyFrequency: 62, routeRecognition: 75, playRecognition: 77, pursuitAggression: 84, bigHitFrequency: 79, forcedFumbleAttempts: 70, overcommitRisk: 44 } }, potential: 80, contract: { totalValue: 4.32, incentiveCap: 4.58, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.36, annualBreakdown: [ { year: 2026, cash: 1.02 }, { year: 2027, cash: 1.09 }, { year: 2028, cash: 1.16 } ] }, awards: []
      },
      // Real Player: Mohamoud Diabate (3rd WLB / LB - High-Motor Pursuit & Blitz Depth out of Utah)
      { num: 44, name: 'Marcus Davenport', pos: 'LB', ovr: 74, arch: 'Blitz Threat', role: '3rd (WLB / LB)', age: 25, birthday: '2001-05-18', college: 'Utah', height: 76, weight: 225, experience_years: 4, clutch_factor: 75, draftYear: 2023, draftTeam: 'CLE', draftRound: 7, draftPick: 256, spd: 86, acc: 89, agi: 85, str: 75, awr: 75, sta: 89, inj: 89, playRecognition: 76, tak: 76, psr: 72, cov: 71, hitPower: 77, zoneCoverage: 73, manCoverage: 64, press: 40, tendencies: { LB: { downhillAggression: 85, gapShootingFrequency: 84, tackleAggression: 82, runFitDiscipline: 74, blitzFrequency: 82, zoneCoveragePreference: 75, manCoveragePreference: 62, middleFieldAwareness: 74, runningBackCoveragePreference: 74, tightEndCoveragePreference: 68, quarterbackSpyFrequency: 72, routeRecognition: 74, playRecognition: 76, pursuitAggression: 87, bigHitFrequency: 76, forcedFumbleAttempts: 72, overcommitRisk: 50 } }, potential: 78, contract: { totalValue: 2.2, incentiveCap: 2.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.45, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: []
      },
      // ==================== CORNERBACKS (CB) ====================
      // Real Player: Cor'Dale Flott (Long-Limbed, Fluid Inside-Outside Cornerback out of LSU)
      { num: 28, name: 'Cameron Fielding', pos: 'CB', ovr: 79, arch: 'Man Coverage Corner', role: 'Starting / Rotational Nickel & Boundary CB', age: 25, birthday: '2001-08-24', college: 'LSU', height: 73, weight: 175, experience_years: 5, clutch_factor: 80, draftYear: 2022, draftTeam: 'NYE', draftRound: 3, draftPick: 81, spd: 91, acc: 93, agi: 92, str: 54, awr: 81, sta: 91, inj: 86, cat: 76, changeOfDirection: 91, playRecognition: 81, bsv: 68, tak: 63, cov: 80, hitPower: 58, zoneCoverage: 79, manCoverage: 81, press: 76, tendencies: { CB: { pressCoverageFrequency: 74, manCoveragePreference: 83, zoneCoveragePreference: 80, trailTechniqueFrequency: 82, offCoveragePreference: 72, boundaryCoveragePreference: 80, slotCoveragePreference: 86, interceptionAggression: 80, ballSwatPreference: 84, routeJumpFrequency: 81, baitThrowFrequency: 74, ballTracking: 82, clickAndCloseAggression: 85, recoveryAggression: 88, doubleMoveDiscipline: 76, penaltyRisk: 48, tackleAggression: 68, bigHitFrequency: 50, runSupportAggression: 65 } }, potential: 83, contract: { totalValue: 18.0, incentiveCap: 20.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 9.0, annualBreakdown: [ { year: 2026, cash: 6.0 }, { year: 2027, cash: 6.0 } ] }, awards: []
      },
      { num:21, name:'L.J. Jackson',   pos:'CB',  ovr:80, age: 25, experience_years: 3, arch:'Hybrid',         spd:88, cov:84, awr:80 },
      { num:23, name:'C. Sutton',      pos:'CB',  ovr:78, age: 26, experience_years: 4, arch:'Hybrid',         spd:84, cov:82 },
      { num:26, name:'A. Hooker',      pos:'FS',  ovr:80, age: 29, experience_years: 7, arch:'Ball Hawk',      spd:84, cov:86, awr:84, tend:['jump_routes'] },
      { num:37, name:'A. Adams',       pos:'SS',  ovr:80, age: 29, experience_years: 7, arch:'Hybrid',         spd:84, tak:88, cov:78, awr:82, tend:['big_hitter'] },
      { num: 5, name:'N. Folk',        pos:'K',   ovr:80, age: 28, experience_years: 6, arch:'Accuracy',       str:78, awr:88 },
      { num: 9, name:'R. Stonehouse',  pos:'P',   ovr:80, age: 30, experience_years: 8, arch:'Power Leg',      str:90, awr:78 },
    ],
  },

  // ════════════════════════ AFC WEST ════════════════════════
  DEN: {
    abbr: 'DEN', team: 'Denver B',
    coaching: { hc: 'Sean Payton', off: 'West Coast', def: 'Hybrid', fourthDownAggression: 76, tempo: 'Average', notes: 'Bo Nix quick-game; Mile-High vertical shots in thin air' },
    players: [
      { num:10, name:'B. Nix',         pos:'QB',  ovr:84, age: 27, experience_years: 5, arch:'Field General',  spd:84, agi:82, str:84, awr:88, thp:84, tha:90, sta:88, inj:88, tend:['quick_release','safe_decisions','play_action','rpo_run'] },
      { num: 6, name:'J. Stidham',     pos:'QB',  ovr:70, age: 25, experience_years: 3, arch:'Field General',  spd:74, awr:78, thp:82, tha:80 },
      { num:35, name:'J. McLaughlin',  pos:'RB',  ovr:78, age: 26, experience_years: 4, arch:'Receiving',      spd:88, cat:84, agi:88, awr:78, tend:['pass_catcher'] },
      { num:23, name:'A. Estimé',      pos:'RB',  ovr:76, age: 22, experience_years: 1, arch:'Power',          spd:84, str:88, awr:74, tend:['break_tackles'] },
            // ==================== WIDE RECEIVERS ====================
      // Real Player: Jaylen Waddle (Explosive Speed Burner & YAC Weapon on the Denver Broncos - 85 OVR)
      { num: 17, name: 'Jalen Whitaker', pos: 'WR', ovr: 85, arch: 'Deep Threat', role: 'Franchise Speed Weapon', age: 28, birthday: '1998-11-25', college: 'Alabama', height: 70, weight: 185, experience_years: 6, clutch_factor: 86, draftYear: 2021, draftTeam: 'MIA', draftRound: 1, draftPick: 6, spd: 95, acc: 96, agi: 95, str: 58, awr: 86, sta: 91, inj: 86, cat: 85, rte: 86, catchingTraffic: 79, spectacularCatch: 85, release: 84, jump: 88, juke: 92, breakTackle: 76, elusiveness: 93, changeOfDirection: 95, ballCarrying: 83, bsv: 82, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 87, releaseAggression: 85, separationSeeking: 93, deepRouteFrequency: 89, intermediateRouteFrequency: 88, shortRouteFrequency: 85, sidelineRoutePreference: 82, middleFieldRoutePreference: 88, contestedCatchFrequency: 76, spectacularCatchAttempts: 84, possessionCatchPreference: 82, aggressiveCatchAttempts: 80, backShoulderPreference: 81, jumpBallPreference: 72, yardsAfterCatchAggression: 95, tackleBreaking: 75, openFieldJukeFrequency: 92, openFieldSpeedPreference: 95, getOutOfBoundsPreference: 55, blockingEffort: 78, blockingAggression: 74, decoyRouteFrequency: 35, returnUsagePreference: 30 } }, potential: 87, contract: { totalValue: 84.75, incentiveCap: 88.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 54.0, annualBreakdown: [ { year: 2026, cash: 28.25 }, { year: 2027, cash: 28.25 } ] }, awards: [ { icon: "🏆", label: "ALL-ROOKIE RECORD", desc: "Former NFL Rookie Receptions Record Holder", year: 2021 } ]
      },
      // Real Player: Courtland Sutton (Physical Contested-Catch & Red-Zone Boundary Anchor - 85 OVR)
      { num: 14, name: 'Caleb Stafford', pos: 'WR', ovr: 85, arch: 'Possession', role: 'Starting Boundary Target', age: 31, birthday: '1995-10-10', college: 'SMU', height: 76, weight: 216, experience_years: 9, clutch_factor: 89, draftYear: 2018, draftTeam: 'DEN', draftRound: 2, draftPick: 40, spd: 86, acc: 89, agi: 85, str: 82, awr: 89, sta: 91, inj: 89, cat: 89, rte: 85, catchingTraffic: 92, spectacularCatch: 93, release: 86, jump: 92, juke: 74, breakTackle: 85, stiffArm: 83, elusiveness: 72, changeOfDirection: 82, ballCarrying: 83, bsv: 81, skinTone: 2, faceIdx: 4, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 85, releaseAggression: 87, separationSeeking: 82, deepRouteFrequency: 82, intermediateRouteFrequency: 88, shortRouteFrequency: 74, sidelineRoutePreference: 91, middleFieldRoutePreference: 74, contestedCatchFrequency: 95, spectacularCatchAttempts: 94, possessionCatchPreference: 88, aggressiveCatchAttempts: 93, backShoulderPreference: 92, jumpBallPreference: 94, yardsAfterCatchAggression: 78, tackleBreaking: 84, openFieldJukeFrequency: 64, openFieldSpeedPreference: 74, getOutOfBoundsPreference: 72, blockingEffort: 88, blockingAggression: 86, decoyRouteFrequency: 32, returnUsagePreference: 10 } }, potential: 85, contract: { totalValue: 60.8, incentiveCap: 64.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 34.9, annualBreakdown: [ { year: 2026, cash: 15.2 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×1", desc: "Pro Bowl Contested-Catch & Red-Zone Specialist", year: 2019 } ]
      },
      // Real Player: Marvin Mims Jr. (All-Pro Return Specialist & Explosive Deep-Threat Speedster)
      { num: 19, name: 'Mason Mercer', pos: 'WR', ovr: 81, arch: 'Deep Threat', role: 'Starting Slot / Deep Threat & Returner', age: 24, birthday: '2002-03-19', college: 'Oklahoma', height: 71, weight: 183, experience_years: 4, clutch_factor: 83, draftYear: 2023, draftTeam: 'DEN', draftRound: 2, draftPick: 63, spd: 94, acc: 95, agi: 93, str: 60, awr: 81, sta: 91, inj: 91, cat: 82, rte: 81, catchingTraffic: 76, spectacularCatch: 84, release: 79, jump: 88, juke: 90, breakTackle: 75, elusiveness: 91, changeOfDirection: 93, ballCarrying: 82, bsv: 86, skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 81, releaseAggression: 80, separationSeeking: 88, deepRouteFrequency: 91, intermediateRouteFrequency: 80, shortRouteFrequency: 86, sidelineRoutePreference: 82, middleFieldRoutePreference: 82, contestedCatchFrequency: 74, spectacularCatchAttempts: 83, possessionCatchPreference: 80, aggressiveCatchAttempts: 81, backShoulderPreference: 78, jumpBallPreference: 76, yardsAfterCatchAggression: 93, tackleBreaking: 74, openFieldJukeFrequency: 90, openFieldSpeedPreference: 94, getOutOfBoundsPreference: 55, blockingEffort: 78, blockingAggression: 75, decoyRouteFrequency: 42, returnUsagePreference: 96 } }, potential: 86, contract: { totalValue: 5.95, incentiveCap: 6.3, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.8, annualBreakdown: [ { year: 2026, cash: 1.65 } ] }, awards: [ { icon: "🏆", label: "ALL-PRO RETURNER ×2", desc: "Two-Time All-Pro & Pro Bowl Return Specialist", year: 2024 } ]
      },
      // Real Player: Pat Bryant (Physical Boundary Possession & Red-Zone Target out of Illinois)
      { num: 81, name: 'Preston Bellamy', pos: 'WR', ovr: 77, arch: 'Possession', role: 'Rotational Boundary Receiver', age: 23, birthday: '2002-12-12', college: 'Illinois', height: 75, weight: 208, experience_years: 2, clutch_factor: 79, draftYear: 2025, draftTeam: 'DEN', draftRound: 3, draftPick: 85, spd: 87, acc: 89, agi: 85, str: 78, awr: 79, sta: 90, inj: 91, cat: 82, rte: 80, catchingTraffic: 85, spectacularCatch: 83, release: 80, jump: 88, juke: 74, breakTackle: 80, stiffArm: 78, elusiveness: 73, changeOfDirection: 82, ballCarrying: 79, bsv: 78, skinTone: 2, faceIdx: 7, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 81, releaseAggression: 82, separationSeeking: 80, deepRouteFrequency: 74, intermediateRouteFrequency: 87, shortRouteFrequency: 82, sidelineRoutePreference: 86, middleFieldRoutePreference: 78, contestedCatchFrequency: 88, spectacularCatchAttempts: 83, possessionCatchPreference: 88, aggressiveCatchAttempts: 86, backShoulderPreference: 85, jumpBallPreference: 86, yardsAfterCatchAggression: 77, tackleBreaking: 80, openFieldJukeFrequency: 68, openFieldSpeedPreference: 74, getOutOfBoundsPreference: 64, blockingEffort: 88, blockingAggression: 86, decoyRouteFrequency: 38, returnUsagePreference: 10 } }, potential: 84, contract: { totalValue: 5.56, incentiveCap: 5.9, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.38, annualBreakdown: [ { year: 2026, cash: 1.25 }, { year: 2027, cash: 1.42 }, { year: 2028, cash: 1.6 } ] }, awards: []
      },
      // Real Player: Lil'Jordan Humphrey (Big-Bodied Physical Slot/Boundary Blocker & Short-Yardage Target)
      { num: 84, name: 'Landon Holloway', pos: 'WR', ovr: 74, arch: 'Possession', role: 'Run-Block & Red-Zone Depth WR', age: 28, birthday: '1998-04-19', college: 'Texas', height: 76, weight: 225, experience_years: 8, clutch_factor: 76, draftYear: 2019, draftTeam: 'NO', draftRound: 7, draftPick: 256, spd: 81, acc: 84, agi: 81, str: 84, awr: 81, sta: 88, inj: 90, cat: 78, rte: 75, catchingTraffic: 82, spectacularCatch: 78, release: 76, jump: 84, juke: 70, breakTackle: 83, stiffArm: 82, elusiveness: 68, changeOfDirection: 78, ballCarrying: 79, bsv: 77, skinTone: 2, faceIdx: 9, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 76, releaseAggression: 78, separationSeeking: 74, deepRouteFrequency: 48, intermediateRouteFrequency: 82, shortRouteFrequency: 90, sidelineRoutePreference: 76, middleFieldRoutePreference: 86, contestedCatchFrequency: 85, spectacularCatchAttempts: 78, possessionCatchPreference: 88, aggressiveCatchAttempts: 83, backShoulderPreference: 82, jumpBallPreference: 82, yardsAfterCatchAggression: 82, tackleBreaking: 84, openFieldJukeFrequency: 60, openFieldSpeedPreference: 62, getOutOfBoundsPreference: 45, blockingEffort: 95, blockingAggression: 94, decoyRouteFrequency: 50, returnUsagePreference: 10 } }, potential: 74, contract: { totalValue: 2.2, incentiveCap: 2.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: []
      },
      { num:88, name:'A. Trautman',    pos:'TE',  ovr:74, age: 25, experience_years: 3, arch:'Blocking',       str:80, cat:78, rte:74, tend:['block_tight'] },
      { num:71, name:'G. Bolles',      pos:'LT',  ovr:84, age: 28, experience_years: 6, arch:'Pass Protector', str:88, awr:84, tend:['anchor'] },
      { num:65, name:'B. Powers',      pos:'LG',  ovr:78, age: 29, experience_years: 7, arch:'Run Blocker',    str:84, awr:80 },
      { num:50, name:'L. Cushenberry', pos:'C',   ovr:74, age: 25, experience_years: 3, arch:'Pass Protector', str:80, awr:80 },
      { num:74, name:'Q. Meinerz',     pos:'RG',  ovr:88, age: 31, experience_years: 9, arch:'Run Blocker',    str:92, awr:84, tend:['pull_blocker'] },
      { num:79, name:'M. McGlinchey',  pos:'RT',  ovr:80, age: 25, experience_years: 3, arch:'Pass Protector', str:84, awr:84 },
      { num:97, name:'D.J. Jones',     pos:'DT',  ovr:80, age: 27, experience_years: 5, arch:'Run Stopper',    str:88, tak:84, tend:['two_gap','anchor'] },
      { num:91, name:'M. Franklin',    pos:'DT',  ovr:78, age: 26, experience_years: 4, arch:'Pass Rusher',    str:84, psr:84 },
      { num:55, name:'B. Cooper',      pos:'LE',  ovr:78, age: 25, experience_years: 3, arch:'Pass Rusher',    spd:88, psr:84, tend:['edge_speed'] },
      { num:92, name:'J. Franklin-Myers',pos:'RE',ovr:80, age: 26, experience_years: 4, arch:'Pass Rusher',    spd:84, psr:84 },
      { num:54, name:'A. Singleton',   pos:'MLB', ovr:78, age: 25, experience_years: 3, arch:'Run Stopper',    spd:80, tak:84, awr:80 },
      { num:45, name:'C. Greenlaw',    pos:'OLB', ovr:84, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, tak:88, cov:80, awr:84, tend:['big_hitter'] },
      { num:23, name:'P. Surtain II',  pos:'CB',  ovr:99, age: 30, experience_years: 8, arch:'Hybrid',         spd:90, agi:92, cov:99, tak:80, awr:96, tend:['press_man','jump_routes'] },
      { num:24, name:'R. Moss',        pos:'CB',  ovr:78, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:80, awr:78 },
      { num:21, name:'B. Simmons',     pos:'FS',  ovr:80, age: 26, experience_years: 4, arch:'Ball Hawk',      spd:84, cov:84, awr:84, tend:['jump_routes'] },
      { num: 3, name:'J. Jackson',     pos:'SS',  ovr:78, age: 25, experience_years: 3, arch:'Run Stopper',    spd:84, tak:88, cov:74, tend:['big_hitter'] },
      { num: 8, name:'W. Lutz',        pos:'K',   ovr:80, age: 27, experience_years: 5, arch:'Accuracy',       str:84, awr:84 },
      { num: 4, name:'R. Dixon',       pos:'P',   ovr:78, age: 30, experience_years: 8, arch:'Power Leg',      str:84, awr:80 },
    ],
  },
  KCM: {
    abbr: 'KCM', team: 'Kansas City Monarchs',
    coaching: { hc: 'Andy Reid', off: 'Air Raid', def: 'Hybrid', fourthDownAggression: 80, tempo: 'Fast', notes: 'Creative passing concepts, motion-heavy West Coast variant' },
    players: [
      // ==================== QUARTERBACKS ====================
      // Real Player: Patrick Mahomes (Generational 99 OVR Franchise Dynasty Superstar)
      { num: 15, name: 'Preston Montgomery', pos: 'QB', ovr: 99, arch: 'Improviser', role: 'Franchise Elite QB', age: 31, birthday: '1995-09-17', college: 'Texas Tech', height: 74, weight: 225, experience_years: 10, clutch_factor: 99, draftYear: 2017, draftTeam: 'KC', draftRound: 1, draftPick: 10, spd: 84, acc: 89, agi: 90, str: 78, awr: 99, sta: 97, inj: 94, thp: 98, tha: 97, throwOnRun: 99, throwUnderPressure: 98, breakSack: 92, playAction: 96, juke: 84, breakTackle: 72, elusiveness: 86, changeOfDirection: 91, ballCarrying: 82, bsv: 85, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', managementCamp: 'Mandatory camp attendance — $500K fine per missed day', tendencies: { QB: { pocketPresence: 98, pocketPatience: 92, pocketMovement: 99, pressureEscape: 97, scrambleFrequency: 68, throwOnRun: 99, aggression: 92, riskTaking: 76, conservativePlay: 42, checkdownFrequency: 64, throwawayFrequency: 48, adaptiveDecisionMaking: 99, deepPassFrequency: 89, mediumPassFrequency: 94, shortPassFrequency: 88, contestedThrowFrequency: 88, redZoneAggression: 96, playActionFrequency: 93, rpoKeepFrequency: 45, quickReleasePreference: 91, offPlatformPreference: 99, designedRunFrequency: 35, clutchAggression: 99, turnoverAvoidance: 85, pressureDecisionMaking: 98, highVariancePreference: 64 } }, potential: 99, contract: { totalValue: 450.0, incentiveCap: 503.0, yearsRemaining: 6, expiryYear: 2032, noTradeClause: true, rollingGuarantee: 210.6, annualBreakdown: [ { year: 2026, cash: 53.6 }, { year: 2027, cash: 49.0 }, { year: 2028, cash: 44.5 }, { year: 2029, cash: 45.0 }, { year: 2030, cash: 50.0 }, { year: 2031, cash: 52.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×3", desc: "Three-Time Super Bowl Champion & Three-Time Super Bowl MVP", year: 2024 }, { icon: "🏆", label: "NFL MVP ×2", desc: "Two-Time NFL Most Valuable Player", year: 2022 } ]
      },
      // Real Player: Garrett Nussmeier (Gunslinger Rookie Prospect Out of LSU)
      { num: 10, name: 'Glacier Montgomery', pos: 'QB', ovr: 78, arch: 'Pocket Passer', role: 'Rookie High-Upside Asset', age: 24, birthday: '2002-02-07', college: 'LSU', height: 74, weight: 205, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'KC', draftRound: 2, draftPick: 60, spd: 74, acc: 78, agi: 72, str: 68, awr: 74, sta: 88, inj: 92, thp: 89, tha: 82, throwOnRun: 78, throwUnderPressure: 80, breakSack: 73, playAction: 82, juke: 56, breakTackle: 52, elusiveness: 58, changeOfDirection: 71, ballCarrying: 73, bsv: 72, skinTone: 0, faceIdx: 4, hairIdx: 2, hairColor: 'light_brown', tendencies: { QB: { pocketPresence: 76, pocketPatience: 79, pocketMovement: 74, pressureEscape: 64, scrambleFrequency: 26, throwOnRun: 76, aggression: 87, riskTaking: 83, conservativePlay: 34, checkdownFrequency: 56, throwawayFrequency: 44, adaptiveDecisionMaking: 76, deepPassFrequency: 88, mediumPassFrequency: 84, shortPassFrequency: 76, contestedThrowFrequency: 84, redZoneAggression: 84, playActionFrequency: 82, rpoKeepFrequency: 18, quickReleasePreference: 78, offPlatformPreference: 77, designedRunFrequency: 14, clutchAggression: 81, turnoverAvoidance: 58, pressureDecisionMaking: 75, highVariancePreference: 81 } }, potential: 89, contract: { totalValue: 6.8, incentiveCap: 7.2, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 3.2, annualBreakdown: [ { year: 2026, cash: 1.4 }, { year: 2027, cash: 1.6 }, { year: 2028, cash: 1.8 } ] }, awards: []
      },
      // Real Player: Justin Fields (Dynamic Dual-Threat Backup QB - 74 OVR)
      { num: 1, name: 'Frost Rowland', pos: 'QB', ovr: 74, arch: 'Dual Threat', role: 'Experienced Mobile System Asset', age: 27, birthday: '1999-03-05', college: 'Ohio State', height: 75, weight: 228, experience_years: 6, clutch_factor: 78, draftYear: 2021, draftTeam: 'CHI', draftRound: 1, draftPick: 11, spd: 92, acc: 93, agi: 90, str: 76, awr: 74, sta: 94, inj: 90, thp: 92, tha: 71, throwOnRun: 90, throwUnderPressure: 74, breakSack: 88, playAction: 82, juke: 86, breakTackle: 80, elusiveness: 84, changeOfDirection: 88, ballCarrying: 82, bsv: 81, skinTone: 2, faceIdx: 1, hairIdx: 3, hairColor: 'black', tendencies: { QB: { pocketPresence: 68, pocketPatience: 64, pocketMovement: 82, pressureEscape: 91, scrambleFrequency: 92, throwOnRun: 88, aggression: 78, riskTaking: 72, conservativePlay: 44, checkdownFrequency: 58, throwawayFrequency: 40, adaptiveDecisionMaking: 72, deepPassFrequency: 82, mediumPassFrequency: 72, shortPassFrequency: 74, contestedThrowFrequency: 70, redZoneAggression: 86, playActionFrequency: 85, rpoKeepFrequency: 94, quickReleasePreference: 66, offPlatformPreference: 84, designedRunFrequency: 92, clutchAggression: 78, turnoverAvoidance: 62, pressureDecisionMaking: 70, highVariancePreference: 78 } }, potential: 78, contract: { totalValue: 6.0, incentiveCap: 7.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.5, annualBreakdown: [ { year: 2026, cash: 6.0 } ] }, awards: []
      },
            // ==================== RUNNING BACKS ====================
      // Real Player: Kenneth Walker III (Elite 92 OVR All-Pro Workhorse & Dynamic Home-Run Threat)
      { num: 9, name: 'Kaelen Wylder', pos: 'RB', ovr: 92, arch: 'Workhorse Power', role: 'Franchise Starting Back', age: 26, birthday: '2000-10-20', college: 'Michigan State', height: 69, weight: 211, experience_years: 5, clutch_factor: 93, draftYear: 2022, draftTeam: 'SEA', draftRound: 2, draftPick: 41, spd: 93, acc: 95, agi: 93, str: 86, awr: 91, sta: 94, inj: 90, cat: 79, rte: 73, catchingTraffic: 74, release: 68, jump: 86, juke: 94, breakTackle: 93, stiffArm: 88, elusiveness: 92, changeOfDirection: 93, ballCarrying: 91, bsv: 90, skinTone: 2, faceIdx: 2, hairIdx: 4, hairColor: 'black', tendencies: { RB: { patience: 86, downhillRunning: 91, cutbackFrequency: 93, outsideRunPreference: 90, insideRunPreference: 84, bounceOutsideFrequency: 86, tackleBreaking: 94, fallForwardPreference: 92, contactAvoidance: 68, spinMoveFrequency: 80, jukeFrequency: 95, stiffArmFrequency: 86, homeRunSeeking: 96, conservativeBallSecurity: 88, openFieldAggression: 94, routeRunningFrequency: 80, checkdownTargetPreference: 83, passProtectionPreference: 78, blitzPickupAggression: 76, shortYardagePreference: 84, goalLineAggression: 88, thirdDownUsagePreference: 84 } }, potential: 94, contract: { totalValue: 32.0, incentiveCap: 34.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 18.0, annualBreakdown: [ { year: 2026, cash: 15.0 }, { year: 2027, cash: 17.0 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "Elite All-Pro Rushing & Big-Play Anchor", year: 2026 } ]
      },
      // Real Player: Jaydn Ott (Explosive All-Purpose & Receiving Weapon out of Cal / Oklahoma)
      { num: 25, name: 'Julian Osborne', pos: 'RB', ovr: 80, arch: 'All-Purpose Back', role: 'Co-Starter / Receiving & Change-of-Pace Back', age: 23, birthday: '2002-12-16', college: 'Oklahoma', height: 72, weight: 210, experience_years: 0, clutch_factor: 82, draftYear: 2026, draftTeam: 'KC', draftRound: 2, draftPick: 59, spd: 92, acc: 93, agi: 92, str: 76, awr: 79, sta: 91, inj: 89, cat: 83, rte: 78, catchingTraffic: 76, release: 73, jump: 85, juke: 90, breakTackle: 79, stiffArm: 75, elusiveness: 89, changeOfDirection: 92, ballCarrying: 82, bsv: 82, skinTone: 2, faceIdx: 5, hairIdx: 3, hairColor: 'black', tendencies: { RB: { patience: 82, downhillRunning: 80, cutbackFrequency: 89, outsideRunPreference: 91, insideRunPreference: 72, bounceOutsideFrequency: 87, tackleBreaking: 78, fallForwardPreference: 76, contactAvoidance: 82, spinMoveFrequency: 78, jukeFrequency: 91, stiffArmFrequency: 72, homeRunSeeking: 93, conservativeBallSecurity: 83, openFieldAggression: 90, routeRunningFrequency: 90, checkdownTargetPreference: 92, passProtectionPreference: 74, blitzPickupAggression: 72, shortYardagePreference: 66, goalLineAggression: 72, thirdDownUsagePreference: 91 } }, potential: 88, contract: { totalValue: 6.45, incentiveCap: 6.8, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 3.1, annualBreakdown: [ { year: 2026, cash: 1.35 }, { year: 2027, cash: 1.55 }, { year: 2028, cash: 1.75 }, { year: 2029, cash: 1.8 } ] }, awards: []
      },
      // Real Player: Emmett Johnson (Reliable Rotational Pacing & One-Cut System Asset)
      { num: 22, name: 'Evander Cross', pos: 'RB', ovr: 76, arch: 'Patient Strategy', role: 'Rotational & Third-Down Back', age: 24, birthday: '2002-05-18', college: 'Nebraska', height: 71, weight: 195, experience_years: 1, clutch_factor: 75, draftYear: 2025, draftTeam: 'KC', draftRound: 5, draftPick: 158, spd: 88, acc: 90, agi: 87, str: 74, awr: 78, sta: 87, inj: 89, cat: 78, rte: 73, catchingTraffic: 71, release: 66, jump: 81, juke: 81, breakTackle: 75, stiffArm: 71, elusiveness: 80, changeOfDirection: 85, ballCarrying: 78, bsv: 77, skinTone: 2, faceIdx: 8, hairIdx: 1, hairColor: 'black', tendencies: { RB: { patience: 88, downhillRunning: 80, cutbackFrequency: 86, outsideRunPreference: 80, insideRunPreference: 78, bounceOutsideFrequency: 74, tackleBreaking: 75, fallForwardPreference: 77, contactAvoidance: 68, spinMoveFrequency: 62, jukeFrequency: 80, stiffArmFrequency: 70, homeRunSeeking: 74, conservativeBallSecurity: 85, openFieldAggression: 80, routeRunningFrequency: 82, checkdownTargetPreference: 85, passProtectionPreference: 78, blitzPickupAggression: 76, shortYardagePreference: 72, goalLineAggression: 74, thirdDownUsagePreference: 82 } }, potential: 82, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.12 }, { year: 2028, cash: 1.2 } ] }, awards: []
      },
      // Real Player: Brashard Smith (Dynamic Speed Burst & Receiving Weapon - Currently on IR)
      { num: 28, name: 'Blaze Maverick', pos: 'RB', ovr: 76, arch: 'Receiving Asset', role: 'Reserve / IR Speed Weapon', age: 23, birthday: '2003-10-14', college: 'SMU', height: 70, weight: 197, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'KC', draftRound: 3, draftPick: 92, spd: 93, acc: 94, agi: 91, str: 64, awr: 73, sta: 86, inj: 72, cat: 81, rte: 76, catchingTraffic: 72, release: 70, jump: 84, juke: 88, breakTackle: 65, stiffArm: 62, elusiveness: 88, changeOfDirection: 92, ballCarrying: 75, bsv: 76, skinTone: 2, faceIdx: 11, hairIdx: 2, hairColor: 'black', tendencies: { RB: { patience: 72, downhillRunning: 74, cutbackFrequency: 85, outsideRunPreference: 92, insideRunPreference: 60, bounceOutsideFrequency: 90, tackleBreaking: 64, fallForwardPreference: 66, contactAvoidance: 86, spinMoveFrequency: 84, jukeFrequency: 89, stiffArmFrequency: 58, homeRunSeeking: 94, conservativeBallSecurity: 78, openFieldAggression: 90, routeRunningFrequency: 91, checkdownTargetPreference: 90, passProtectionPreference: 64, blitzPickupAggression: 62, shortYardagePreference: 52, goalLineAggression: 58, thirdDownUsagePreference: 88 } }, potential: 86, contract: { totalValue: 5.4, incentiveCap: 5.7, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 }, { year: 2028, cash: 1.35 }, { year: 2029, cash: 1.5 } ] }, awards: []
      },
            // ==================== WIDE RECEIVERS ====================
      // Real Player: Josh Downs (Quick-Twitch Slot Separator & Third-Down Weapon)
      { num: 1, name: 'Julian Downs', pos: 'WR', ovr: 85, arch: 'Slot Specialist', role: 'Starting Slot Receiver', age: 25, birthday: '2001-08-12', college: 'North Carolina', height: 69, weight: 171, experience_years: 4, clutch_factor: 87, draftYear: 2023, draftTeam: 'IND', draftRound: 3, draftPick: 79, spd: 92, acc: 94, agi: 95, str: 56, awr: 87, sta: 92, inj: 87, cat: 88, rte: 90, catchingTraffic: 84, spectacularCatch: 83, release: 87, jump: 85, juke: 92, breakTackle: 73, elusiveness: 93, changeOfDirection: 95, ballCarrying: 81, bsv: 82, skinTone: 2, faceIdx: 3, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 93, releaseAggression: 87, separationSeeking: 94, deepRouteFrequency: 72, intermediateRouteFrequency: 91, shortRouteFrequency: 94, sidelineRoutePreference: 76, middleFieldRoutePreference: 94, contestedCatchFrequency: 81, spectacularCatchAttempts: 80, possessionCatchPreference: 91, aggressiveCatchAttempts: 77, backShoulderPreference: 79, jumpBallPreference: 70, yardsAfterCatchAggression: 91, tackleBreaking: 71, openFieldJukeFrequency: 92, openFieldSpeedPreference: 90, getOutOfBoundsPreference: 58, blockingEffort: 78, blockingAggression: 74, decoyRouteFrequency: 30, returnUsagePreference: 45 } }, potential: 89, contract: { totalValue: 5.56, incentiveCap: 5.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.38, annualBreakdown: [ { year: 2026, cash: 1.54 } ] }, awards: []
      },
      // Real Player: Rashee Rice (Physical YAC & Intermediate Chain-Mover)
      { num: 4, name: 'Roderick Rollins', pos: 'WR', ovr: 83, arch: 'Physical Threat', role: 'Franchise Primary Target', age: 26, birthday: '2000-04-22', college: 'SMU', height: 73, weight: 204, experience_years: 4, clutch_factor: 85, draftYear: 2023, draftTeam: 'KC', draftRound: 2, draftPick: 55, spd: 90, acc: 92, agi: 90, str: 76, awr: 84, sta: 92, inj: 88, cat: 84, rte: 82, catchingTraffic: 85, spectacularCatch: 82, release: 83, jump: 86, juke: 86, breakTackle: 85, stiffArm: 81, elusiveness: 87, changeOfDirection: 89, ballCarrying: 83, bsv: 81, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 84, releaseAggression: 87, separationSeeking: 87, deepRouteFrequency: 72, intermediateRouteFrequency: 91, shortRouteFrequency: 92, sidelineRoutePreference: 78, middleFieldRoutePreference: 92, contestedCatchFrequency: 86, spectacularCatchAttempts: 82, possessionCatchPreference: 85, aggressiveCatchAttempts: 84, backShoulderPreference: 82, jumpBallPreference: 80, yardsAfterCatchAggression: 94, tackleBreaking: 88, openFieldJukeFrequency: 87, openFieldSpeedPreference: 88, getOutOfBoundsPreference: 45, blockingEffort: 85, blockingAggression: 83, decoyRouteFrequency: 32, returnUsagePreference: 15 } }, potential: 88, contract: { totalValue: 6.49, incentiveCap: 6.85, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 4.1, annualBreakdown: [ { year: 2026, cash: 1.78 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LVIII Champion & Franchise YAC Leader", year: 2023 } ]
      },
      // Real Player: Xavier Worthy (Blazing Speed Burner & Deep-Strike Weapon)
      { num: 8, name: 'Xavier Wildfire', pos: 'WR', ovr: 80, arch: 'Deep Threat', role: 'Starting Deep Weapon', age: 23, birthday: '2003-04-27', college: 'Texas', height: 73, weight: 172, experience_years: 3, clutch_factor: 82, draftYear: 2024, draftTeam: 'KC', draftRound: 1, draftPick: 28, spd: 97, acc: 97, agi: 92, str: 50, awr: 80, sta: 92, inj: 89, cat: 79, rte: 78, catchingTraffic: 71, spectacularCatch: 82, release: 76, jump: 89, juke: 88, breakTackle: 66, elusiveness: 91, changeOfDirection: 93, ballCarrying: 76, bsv: 75, skinTone: 2, faceIdx: 4, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 78, releaseAggression: 80, separationSeeking: 88, deepRouteFrequency: 95, intermediateRouteFrequency: 76, shortRouteFrequency: 82, sidelineRoutePreference: 85, middleFieldRoutePreference: 75, contestedCatchFrequency: 68, spectacularCatchAttempts: 82, possessionCatchPreference: 74, aggressiveCatchAttempts: 80, backShoulderPreference: 76, jumpBallPreference: 74, yardsAfterCatchAggression: 91, tackleBreaking: 65, openFieldJukeFrequency: 89, openFieldSpeedPreference: 97, getOutOfBoundsPreference: 62, blockingEffort: 72, blockingAggression: 68, decoyRouteFrequency: 48, returnUsagePreference: 65 } }, potential: 88, contract: { totalValue: 13.8, incentiveCap: 13.8, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 13.8, annualBreakdown: [ { year: 2026, cash: 2.8 }, { year: 2027, cash: 3.6 } ] }, awards: [ { icon: "🏆", label: "SPEED RECORD ICON", desc: "NFL Combine 40-Yard Record & Deep Strike Anchor", year: 2024 } ]
      },
      // Real Player: Jalen Royals (Smooth Route-Running & YAC Boundary Weapon out of Utah State)
      { num: 11, name: 'Jaxson Crown', pos: 'WR', ovr: 79, arch: 'Route Technician', role: 'Rotational Boundary Target', age: 23, birthday: '2003-02-18', college: 'Utah State', height: 72, weight: 195, experience_years: 1, clutch_factor: 80, draftYear: 2025, draftTeam: 'KC', draftRound: 3, draftPick: 92, spd: 91, acc: 92, agi: 90, str: 64, awr: 77, sta: 89, inj: 91, cat: 81, rte: 80, catchingTraffic: 78, spectacularCatch: 83, release: 77, jump: 88, juke: 85, breakTackle: 76, elusiveness: 86, changeOfDirection: 90, ballCarrying: 79, bsv: 78, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tendencies: { WR: { routePrecision: 82, releaseAggression: 80, separationSeeking: 85, deepRouteFrequency: 80, intermediateRouteFrequency: 88, shortRouteFrequency: 82, sidelineRoutePreference: 84, middleFieldRoutePreference: 80, contestedCatchFrequency: 80, spectacularCatchAttempts: 82, possessionCatchPreference: 84, aggressiveCatchAttempts: 80, backShoulderPreference: 82, jumpBallPreference: 80, yardsAfterCatchAggression: 85, tackleBreaking: 75, openFieldJukeFrequency: 84, openFieldSpeedPreference: 86, getOutOfBoundsPreference: 62, blockingEffort: 78, blockingAggression: 74, decoyRouteFrequency: 38, returnUsagePreference: 30 } }, potential: 87, contract: { totalValue: 5.4, incentiveCap: 5.7, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.3 }, { year: 2028, cash: 1.45 } ] }, awards: []
      },
      // Real Player: Tyquan Thornton (Blazing Linear Speed Field-Stretcher)
      { num: 19, name: 'Talon Blizzard', pos: 'WR', ovr: 76, arch: 'Deep Threat', role: 'Rotational Deep Speedster', age: 26, birthday: '2000-08-07', college: 'Baylor', height: 74, weight: 185, experience_years: 5, clutch_factor: 75, draftYear: 2022, draftTeam: 'NE', draftRound: 2, draftPick: 50, spd: 96, acc: 95, agi: 90, str: 54, awr: 76, sta: 87, inj: 83, cat: 76, rte: 74, catchingTraffic: 70, spectacularCatch: 78, release: 75, jump: 86, juke: 81, breakTackle: 66, elusiveness: 84, changeOfDirection: 88, ballCarrying: 73, bsv: 72, skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 74, releaseAggression: 76, separationSeeking: 84, deepRouteFrequency: 94, intermediateRouteFrequency: 74, shortRouteFrequency: 64, sidelineRoutePreference: 88, middleFieldRoutePreference: 64, contestedCatchFrequency: 68, spectacularCatchAttempts: 78, possessionCatchPreference: 72, aggressiveCatchAttempts: 80, backShoulderPreference: 74, jumpBallPreference: 76, yardsAfterCatchAggression: 80, tackleBreaking: 64, openFieldJukeFrequency: 78, openFieldSpeedPreference: 94, getOutOfBoundsPreference: 65, blockingEffort: 72, blockingAggression: 68, decoyRouteFrequency: 55, returnUsagePreference: 20 } }, potential: 78, contract: { totalValue: 2.2, incentiveCap: 2.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: []
      },
      // Real Player: Cyrus Allen (2026 Rookie Explosive Deep & YAC Weapon out of Texas A&M / Louisiana Tech)
      { num: 82, name: 'Caleb Aldridge', pos: 'WR', ovr: 75, arch: 'Deep Threat', role: 'Rookie Rotational Speed Receiver', age: 23, birthday: '2003-06-14', college: 'Texas A&M', height: 72, weight: 185, experience_years: 0, clutch_factor: 76, draftYear: 2026, draftTeam: 'KC', draftRound: 4, draftPick: 128, spd: 93, acc: 94, agi: 91, str: 60, awr: 73, sta: 89, inj: 91, cat: 77, rte: 76, catchingTraffic: 72, spectacularCatch: 79, release: 74, jump: 86, juke: 86, breakTackle: 70, elusiveness: 87, changeOfDirection: 90, ballCarrying: 77, bsv: 76, skinTone: 2, faceIdx: 7, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 77, releaseAggression: 76, separationSeeking: 85, deepRouteFrequency: 88, intermediateRouteFrequency: 78, shortRouteFrequency: 76, sidelineRoutePreference: 82, middleFieldRoutePreference: 74, contestedCatchFrequency: 72, spectacularCatchAttempts: 78, possessionCatchPreference: 76, aggressiveCatchAttempts: 77, backShoulderPreference: 75, jumpBallPreference: 76, yardsAfterCatchAggression: 88, tackleBreaking: 70, openFieldJukeFrequency: 86, openFieldSpeedPreference: 91, getOutOfBoundsPreference: 58, blockingEffort: 74, blockingAggression: 70, decoyRouteFrequency: 45, returnUsagePreference: 55 } }, potential: 84, contract: { totalValue: 4.35, incentiveCap: 4.65, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.42, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.06 }, { year: 2028, cash: 1.12 }, { year: 2029, cash: 1.19 } ] }, awards: []
      },
      // Real Player: Andrew Armstrong (Big-Bodied Possession & Contested-Catch Chain-Mover out of Arkansas)
      { num: 84, name: 'Austin Archer', pos: 'WR', ovr: 74, arch: 'Possession', role: 'Rotational Boundary Possession Target', age: 25, birthday: '2000-10-31', college: 'Arkansas', height: 76, weight: 202, experience_years: 2, clutch_factor: 76, draftYear: 2025, draftTeam: 'KC', draftRound: 5, draftPick: 164, spd: 87, acc: 89, agi: 85, str: 74, awr: 77, sta: 89, inj: 90, cat: 79, rte: 77, catchingTraffic: 81, spectacularCatch: 78, release: 76, jump: 87, juke: 73, breakTackle: 76, elusiveness: 72, changeOfDirection: 82, ballCarrying: 77, bsv: 75, skinTone: 2, faceIdx: 9, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 78, releaseAggression: 78, separationSeeking: 79, deepRouteFrequency: 74, intermediateRouteFrequency: 86, shortRouteFrequency: 80, sidelineRoutePreference: 86, middleFieldRoutePreference: 78, contestedCatchFrequency: 84, spectacularCatchAttempts: 78, possessionCatchPreference: 86, aggressiveCatchAttempts: 82, backShoulderPreference: 82, jumpBallPreference: 83, yardsAfterCatchAggression: 74, tackleBreaking: 75, openFieldJukeFrequency: 68, openFieldSpeedPreference: 75, getOutOfBoundsPreference: 66, blockingEffort: 82, blockingAggression: 78, decoyRouteFrequency: 40, returnUsagePreference: 10 } }, potential: 80, contract: { totalValue: 4.25, incentiveCap: 4.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.28, annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.08 }, { year: 2028, cash: 1.15 } ] }, awards: []
      },
      // Real Player: Jeff Caldwell (2026 Rookie Big-Bodied Vertical Boundary Threat out of Cincinnati)
      { num: 86, name: 'Jordan Carmichael', pos: 'WR', ovr: 73, arch: 'Deep Threat', role: 'Rookie Reserve Vertical Target', age: 23, birthday: '2003-03-15', college: 'Cincinnati', height: 77, weight: 215, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'KC', draftRound: 5, draftPick: 166, spd: 91, acc: 90, agi: 84, str: 76, awr: 71, sta: 88, inj: 91, cat: 75, rte: 72, catchingTraffic: 76, spectacularCatch: 79, release: 74, jump: 90, juke: 72, breakTackle: 75, elusiveness: 70, changeOfDirection: 80, ballCarrying: 75, bsv: 73, skinTone: 2, faceIdx: 11, hairIdx: 1, hairColor: 'black', tendencies: { WR: { routePrecision: 71, releaseAggression: 76, separationSeeking: 76, deepRouteFrequency: 88, intermediateRouteFrequency: 76, shortRouteFrequency: 62, sidelineRoutePreference: 86, middleFieldRoutePreference: 66, contestedCatchFrequency: 81, spectacularCatchAttempts: 79, possessionCatchPreference: 74, aggressiveCatchAttempts: 83, backShoulderPreference: 80, jumpBallPreference: 86, yardsAfterCatchAggression: 75, tackleBreaking: 75, openFieldJukeFrequency: 64, openFieldSpeedPreference: 84, getOutOfBoundsPreference: 64, blockingEffort: 80, blockingAggression: 76, decoyRouteFrequency: 50, returnUsagePreference: 15 } }, potential: 81, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.96 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.08 }, { year: 2029, cash: 1.12 } ] }, awards: []
      },
      // Real Player: Jimmy Holiday (Dynamic Return Specialist & Speed Slot Utility)
      { num: 17, name: 'Jarek Maverick', pos: 'WR', ovr: 72, arch: 'Slot Specialist', role: 'Kick/Punt Returner & Speed Utility', age: 25, birthday: '2001-03-24', college: 'Louisiana Tech', height: 72, weight: 190, experience_years: 2, clutch_factor: 73, draftYear: 2025, draftTeam: 'KC', draftRound: 7, draftPick: 248, spd: 92, acc: 92, agi: 89, str: 56, awr: 72, sta: 87, inj: 89, cat: 74, rte: 72, catchingTraffic: 68, spectacularCatch: 72, release: 70, jump: 82, juke: 86, breakTackle: 66, elusiveness: 87, changeOfDirection: 90, ballCarrying: 76, bsv: 80, skinTone: 2, faceIdx: 8, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 73, releaseAggression: 72, separationSeeking: 81, deepRouteFrequency: 74, intermediateRouteFrequency: 72, shortRouteFrequency: 90, sidelineRoutePreference: 72, middleFieldRoutePreference: 85, contestedCatchFrequency: 64, spectacularCatchAttempts: 70, possessionCatchPreference: 80, aggressiveCatchAttempts: 66, backShoulderPreference: 68, jumpBallPreference: 60, yardsAfterCatchAggression: 89, tackleBreaking: 65, openFieldJukeFrequency: 86, openFieldSpeedPreference: 90, getOutOfBoundsPreference: 58, blockingEffort: 74, blockingAggression: 70, decoyRouteFrequency: 50, returnUsagePreference: 92 } }, potential: 77, contract: { totalValue: 1.85, incentiveCap: 2.05, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.92 }, { year: 2027, cash: 0.98 } ] }, awards: []
      },
            // ==================== TIGHT ENDS ====================
      // Real Player: Travis Kelce (Veteran Franchise Legend & Savvy Zone-Beater - 86 OVR)
      { num: 87, name: 'Titan Crossfield', pos: 'TE', ovr: 86, arch: 'Vertical Threat', role: 'Franchise Primary Weapon', age: 37, birthday: '1989-10-05', college: 'Cincinnati', height: 77, weight: 250, experience_years: 14, clutch_factor: 95, draftYear: 2013, draftTeam: 'KC', draftRound: 3, draftPick: 63, spd: 78, acc: 82, agi: 82, str: 80, awr: 96, sta: 85, inj: 89, cat: 91, rte: 90, catchingTraffic: 89, spectacularCatch: 87, release: 84, jump: 82, juke: 80, breakTackle: 81, elusiveness: 74, changeOfDirection: 82, ballCarrying: 82, bsv: 80, blk: 71, leadBlocking: 65, impactBlocking: 72, pbp: 70, rbp: 71, skinTone: 0, faceIdx: 1, hairIdx: 5, hairColor: 'brown', tendencies: { TE: { routeRunningFrequency: 93, seamRouteFrequency: 89, shortRouteFrequency: 91, deepRouteFrequency: 72, contestedCatchFrequency: 89, redZoneTargetPreference: 94, checkdownAvailability: 92, yardsAfterCatchAggression: 84, inlineBlockingPreference: 56, runBlockingAggression: 60, passBlockingPreference: 64, pullingBlockFrequency: 46, secondLevelBlocking: 58, thirdDownTargetPreference: 95, playActionTargetPreference: 91 } }, potential: 86, contract: { totalValue: 34.25, incentiveCap: 34.25, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 17.0, annualBreakdown: [ { year: 2026, cash: 17.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×3", desc: "Legendary Multi-Time Super Bowl Champion Legacy Anchor", year: 2024 } ]
      },
      // Real Player: Noah Gray (Premium Balanced System Operator Anchor)
      { num: 83, name: 'Nova Blackwood', pos: 'TE', ovr: 79, arch: 'Inline Blocker', role: 'Starting Inline Anchor', age: 27, birthday: '1999-04-30', college: 'Duke', height: 75, weight: 240, experience_years: 6, clutch_factor: 80, draftYear: 2021, draftTeam: 'KC', draftRound: 5, draftPick: 162, spd: 80, acc: 84, agi: 78, str: 80, awr: 83, sta: 89, inj: 91, cat: 77, rte: 73, catchingTraffic: 79, spectacularCatch: 75, release: 70, jump: 82, juke: 70, breakTackle: 74, elusiveness: 68, changeOfDirection: 76, ballCarrying: 77, bsv: 76, blk: 81, leadBlocking: 76, impactBlocking: 78, pbp: 76, rbp: 82, skinTone: 0, faceIdx: 4, hairIdx: 1, hairColor: 'light_brown', tendencies: { TE: { routeRunningFrequency: 74, seamRouteFrequency: 72, shortRouteFrequency: 85, deepRouteFrequency: 52, contestedCatchFrequency: 78, redZoneTargetPreference: 78, checkdownAvailability: 86, yardsAfterCatchAggression: 72, inlineBlockingPreference: 86, runBlockingAggression: 85, passBlockingPreference: 82, pullingBlockFrequency: 76, secondLevelBlocking: 82, thirdDownTargetPreference: 76, playActionTargetPreference: 84 } }, potential: 81, contract: { totalValue: 18.0, incentiveCap: 19.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 6.5, annualBreakdown: [ { year: 2026, cash: 6.0 }, { year: 2027, cash: 6.2 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×2", desc: "Super Bowl Title Scale Contributor", year: 2024 } ]
      },
      // Real Player: Jake Briningstool (Dynamic Pass-Catching Move Tight End out of Clemson)
      { num: 81, name: 'Jarek Marshall', pos: 'TE', ovr: 77, arch: 'Vertical Threat', role: 'Rotational Receiving Weapon', age: 23, birthday: '2003-03-24', college: 'Clemson', height: 78, weight: 240, experience_years: 1, clutch_factor: 78, draftYear: 2025, draftTeam: 'KC', draftRound: 3, draftPick: 92, spd: 83, acc: 86, agi: 82, str: 75, awr: 74, sta: 88, inj: 92, cat: 81, rte: 77, catchingTraffic: 78, spectacularCatch: 83, release: 73, jump: 86, juke: 74, breakTackle: 70, elusiveness: 73, changeOfDirection: 84, ballCarrying: 77, bsv: 75, blk: 72, leadBlocking: 66, impactBlocking: 70, pbp: 68, rbp: 73, skinTone: 0, faceIdx: 2, hairIdx: 2, hairColor: 'brown', tendencies: { TE: { routeRunningFrequency: 88, seamRouteFrequency: 90, shortRouteFrequency: 80, deepRouteFrequency: 78, contestedCatchFrequency: 80, redZoneTargetPreference: 84, checkdownAvailability: 82, yardsAfterCatchAggression: 82, inlineBlockingPreference: 58, runBlockingAggression: 62, passBlockingPreference: 60, pullingBlockFrequency: 52, secondLevelBlocking: 64, thirdDownTargetPreference: 82, playActionTargetPreference: 86 } }, potential: 86, contract: { totalValue: 5.4, incentiveCap: 5.7, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.3 }, { year: 2028, cash: 1.45 } ] }, awards: []
      },
      // Real Player: Jared Wiley (High-Upside Heavy Structural & Red-Zone Target)
      { num: 80, name: 'Jordan Flint', pos: 'TE', ovr: 74, arch: 'Receiving Asset', role: 'Tight End Depth / Red-Zone Tool', age: 26, birthday: '2000-11-02', college: 'TCU', height: 79, weight: 260, experience_years: 3, clutch_factor: 74, draftYear: 2024, draftTeam: 'KC', draftRound: 4, draftPick: 131, spd: 79, acc: 83, agi: 76, str: 84, awr: 76, sta: 85, inj: 87, cat: 75, rte: 72, catchingTraffic: 78, spectacularCatch: 76, release: 69, jump: 84, juke: 66, breakTackle: 74, elusiveness: 64, changeOfDirection: 74, ballCarrying: 75, bsv: 73, blk: 76, leadBlocking: 73, impactBlocking: 75, pbp: 72, rbp: 77, skinTone: 0, faceIdx: 6, hairIdx: 3, hairColor: 'brown', tendencies: { TE: { routeRunningFrequency: 72, seamRouteFrequency: 76, shortRouteFrequency: 78, deepRouteFrequency: 60, contestedCatchFrequency: 81, redZoneTargetPreference: 85, checkdownAvailability: 78, yardsAfterCatchAggression: 70, inlineBlockingPreference: 76, runBlockingAggression: 78, passBlockingPreference: 74, pullingBlockFrequency: 68, secondLevelBlocking: 74, thirdDownTargetPreference: 72, playActionTargetPreference: 80 } }, potential: 80, contract: { totalValue: 4.4, incentiveCap: 4.7, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.15 } ] }, awards: []
      },
      // ==================== LEFT TACKLES (LT) ====================
      // Real Player: Fred Johnson (Veteran Swing Tackle - Massive Frame & Experienced Blindside/Right Tackle Depth)
      { num: 74, name: 'Fletcher Jennings', pos: 'LT', ovr: 76, arch: 'Pass Protector', role: 'Starting / Veteran Swing Tackle', age: 29, birthday: '1997-06-05', college: 'Florida', height: 79, weight: 326, experience_years: 8, clutch_factor: 76, draftYear: 2019, draftTeam: 'PIT', draftRound: 7, draftPick: 256, spd: 63, acc: 70, agi: 66, str: 90, awr: 80, sta: 88, inj: 89, blk: 77, leadBlocking: 76, impactBlocking: 79, pbp: 79, rbp: 75, pbf: 78, rbf: 74, tendencies: { OL: { passProtectionAggression: 78, anchorPreference: 84, recoveryEffort: 75, pocketProtectionAwareness: 81, stuntRecognition: 79, runBlockingAggression: 78, driveBlockingPreference: 80, reachBlockingPreference: 70, pullBlockingFrequency: 55, secondLevelBlocking: 72, backsideBlocking: 76, powerBlockingPreference: 83, finesseBlockingPreference: 72, doubleTeamFrequency: 80, chipBlockFrequency: 65, penaltyRisk: 46 } }, potential: 76, contract: { totalValue: 2.5, incentiveCap: 3.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: []
      },
      // Real Player: Kahlil Benson (Physical Downhill Drive Blocker & Developmental Swing Tackle out of Colorado / Indiana)
      { num: 79, name: 'Kaelen Flint', pos: 'LT', ovr: 73, arch: 'Run Blocker', role: 'Swing Tackle Depth', age: 25, birthday: '2001-04-18', college: 'Indiana', height: 78, weight: 315, experience_years: 1, clutch_factor: 72, draftYear: 2025, draftTeam: 'KC', draftRound: 5, draftPick: 160, spd: 63, acc: 70, agi: 66, str: 89, awr: 74, sta: 85, inj: 89, blk: 74, leadBlocking: 77, impactBlocking: 76, pbp: 71, rbp: 76, pbf: 69, rbf: 74, tendencies: { OL: { passProtectionAggression: 73, anchorPreference: 79, recoveryEffort: 71, pocketProtectionAwareness: 74, stuntRecognition: 72, runBlockingAggression: 82, driveBlockingPreference: 84, reachBlockingPreference: 69, pullBlockingFrequency: 60, secondLevelBlocking: 73, backsideBlocking: 75, powerBlockingPreference: 85, finesseBlockingPreference: 66, doubleTeamFrequency: 81, chipBlockFrequency: 62, penaltyRisk: 48 } }, potential: 80, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.12 }, { year: 2028, cash: 1.2 } ] }, awards: []
      },
      // ==================== LEFT GUARDS (LG) ====================
      // Real Player: Kingsley Suamataia (High-Aura Hybrid Elite Athlete & Starting Left Guard)
      { num: 74, name: 'Titan Pride', pos: 'LG', ovr: 79, arch: 'Athletic', role: 'Starting Left Guard', age: 23, birthday: '2003-01-18', college: 'BYU', height: 77, weight: 326, experience_years: 3, clutch_factor: 80, draftYear: 2024, draftTeam: 'KC', draftRound: 2, draftPick: 63, spd: 69, acc: 76, agi: 74, str: 91, awr: 81, sta: 90, inj: 91, blk: 81, leadBlocking: 82, impactBlocking: 84, pbp: 82, rbp: 80, pbf: 81, rbf: 78, tendencies: { OL: { passProtectionAggression: 81, anchorPreference: 82, recoveryEffort: 83, pocketProtectionAwareness: 81, stuntRecognition: 79, runBlockingAggression: 84, driveBlockingPreference: 83, reachBlockingPreference: 85, pullBlockingFrequency: 80, secondLevelBlocking: 84, backsideBlocking: 82, powerBlockingPreference: 84, finesseBlockingPreference: 82, doubleTeamFrequency: 85, chipBlockFrequency: 66, penaltyRisk: 42 } }, potential: 88, contract: { totalValue: 6.4, incentiveCap: 6.8, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 3.1, annualBreakdown: [ { year: 2026, cash: 1.45 }, { year: 2027, cash: 1.65 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl Championship Ring Anchor", year: 2024 } ]
      },
      // Real Player: Mike Caliendo (Reliable System Interior Guard & Center Depth)
      { num: 66, name: 'Mitchell Cross', pos: 'LG', ovr: 73, arch: 'Pass Protector', role: 'Backup Left Guard / Interior Swing', age: 29, birthday: '1997-12-14', college: 'Western Michigan', height: 76, weight: 301, experience_years: 4, clutch_factor: 73, draftYear: 2022, draftTeam: 'KC', draftRound: 7, draftPick: 257, spd: 61, acc: 67, agi: 65, str: 85, awr: 76, sta: 85, inj: 89, blk: 74, leadBlocking: 72, impactBlocking: 73, pbp: 76, rbp: 72, pbf: 75, rbf: 70, tendencies: { OL: { passProtectionAggression: 75, anchorPreference: 74, recoveryEffort: 75, pocketProtectionAwareness: 78, stuntRecognition: 79, runBlockingAggression: 72, driveBlockingPreference: 71, reachBlockingPreference: 74, pullBlockingFrequency: 68, secondLevelBlocking: 73, backsideBlocking: 74, powerBlockingPreference: 72, finesseBlockingPreference: 74, doubleTeamFrequency: 80, chipBlockFrequency: 68, penaltyRisk: 38 } }, potential: 74, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×2", desc: "Multi-Time Super Bowl Ring Legacy Holder", year: 2024 } ]
      },
      // ==================== CENTERS (C) ====================
      // Real Player: Creed Humphrey (Elite All-Pro Franchise Pivot & Dominant Interior Anchor)
      { num: 52, name: 'Caleb Holloway', pos: 'C', ovr: 95, arch: 'Athletic', role: 'Franchise Elite Center', age: 27, birthday: '1999-06-28', college: 'Oklahoma', height: 76, weight: 302, experience_years: 6, clutch_factor: 95, draftYear: 2021, draftTeam: 'KC', draftRound: 2, draftPick: 63, spd: 71, acc: 78, agi: 77, str: 94, awr: 96, sta: 96, inj: 94, blk: 96, leadBlocking: 94, impactBlocking: 95, pbp: 95, rbp: 96, pbf: 94, rbf: 95, tendencies: { OL: { passProtectionAggression: 92, anchorPreference: 93, recoveryEffort: 94, pocketProtectionAwareness: 96, stuntRecognition: 97, runBlockingAggression: 95, driveBlockingPreference: 93, reachBlockingPreference: 95, pullBlockingFrequency: 88, secondLevelBlocking: 95, backsideBlocking: 93, powerBlockingPreference: 92, finesseBlockingPreference: 94, doubleTeamFrequency: 95, chipBlockFrequency: 80, penaltyRisk: 20 } }, potential: 96, contract: { totalValue: 72.0, incentiveCap: 75.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 50.35, annualBreakdown: [ { year: 2026, cash: 18.0 }, { year: 2027, cash: 18.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×2", desc: "Two-Time Super Bowl Champion & First-Team All-Pro Center", year: 2024 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×4", desc: "Four-Time Pro Bowl Franchise Pivot", year: 2025 } ]
      },
      // Real Player: Hunter Nourzad (Intelligent Athletic Interior Pivot & Guard Swing Depth out of Penn State)
      { num: 60, name: 'Harrison Navarro', pos: 'C', ovr: 75, arch: 'Athletic', role: 'Backup Center / Interior Swing', age: 26, birthday: '2000-11-26', college: 'Penn State', height: 75, weight: 317, experience_years: 3, clutch_factor: 75, draftYear: 2024, draftTeam: 'KC', draftRound: 5, draftPick: 159, spd: 66, acc: 72, agi: 71, str: 87, awr: 79, sta: 88, inj: 90, blk: 76, leadBlocking: 78, impactBlocking: 76, pbp: 75, rbp: 77, pbf: 74, rbf: 75, tendencies: { OL: { passProtectionAggression: 76, anchorPreference: 77, recoveryEffort: 78, pocketProtectionAwareness: 81, stuntRecognition: 82, runBlockingAggression: 78, driveBlockingPreference: 76, reachBlockingPreference: 80, pullBlockingFrequency: 74, secondLevelBlocking: 79, backsideBlocking: 78, powerBlockingPreference: 77, finesseBlockingPreference: 78, doubleTeamFrequency: 82, chipBlockFrequency: 72, penaltyRisk: 38 } }, potential: 81, contract: { totalValue: 4.35, incentiveCap: 4.6, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.36, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.15 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Championship Roster Interior Lineman", year: 2024 } ]
      },
      // ==================== RIGHT GUARDS (RG) ====================
      // Real Player: Trey Smith (Elite All-Pro Mauling Road-Grater & Franchise Right Guard)
      { num: 65, name: 'Trevor Stafford', pos: 'RG', ovr: 92, arch: 'Power Block', role: 'Franchise Elite Right Guard', age: 27, birthday: '1999-06-16', college: 'Tennessee', height: 78, weight: 321, experience_years: 6, clutch_factor: 92, draftYear: 2021, draftTeam: 'KC', draftRound: 6, draftPick: 226, spd: 67, acc: 75, agi: 72, str: 96, awr: 91, sta: 94, inj: 93, blk: 93, leadBlocking: 94, impactBlocking: 96, pbp: 88, rbp: 95, pbf: 86, rbf: 94, tendencies: { OL: { passProtectionAggression: 89, anchorPreference: 93, recoveryEffort: 84, pocketProtectionAwareness: 90, stuntRecognition: 88, runBlockingAggression: 96, driveBlockingPreference: 97, reachBlockingPreference: 82, pullBlockingFrequency: 84, secondLevelBlocking: 91, backsideBlocking: 89, powerBlockingPreference: 97, finesseBlockingPreference: 74, doubleTeamFrequency: 93, chipBlockFrequency: 72, penaltyRisk: 42 } }, potential: 93, contract: { totalValue: 94.0, incentiveCap: 98.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 70.0, annualBreakdown: [ { year: 2026, cash: 23.0 }, { year: 2027, cash: 23.5 }, { year: 2028, cash: 24.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×2", desc: "Two-Time Super Bowl Champion & Pro Bowl Road-Grater", year: 2024 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×2", desc: "Multi-Time Pro Bowl Interior Power Anchor", year: 2025 } ]
      },
      // Real Player: Matt Waletzko (Towering 6'8" Swing Tackle & Interior Utility Depth)
      { num: 78, name: 'Mason Whitaker', pos: 'RG', ovr: 72, arch: 'Pass Protector', role: 'Backup Guard / Swing Tackle Depth', age: 26, birthday: '1999-12-15', college: 'North Dakota', height: 80, weight: 305, experience_years: 5, clutch_factor: 71, draftYear: 2022, draftTeam: 'DAL', draftRound: 5, draftPick: 155, spd: 67, acc: 73, agi: 70, str: 85, awr: 73, sta: 85, inj: 83, blk: 73, leadBlocking: 71, impactBlocking: 73, pbp: 75, rbp: 71, pbf: 74, rbf: 69, tendencies: { OL: { passProtectionAggression: 75, anchorPreference: 72, recoveryEffort: 77, pocketProtectionAwareness: 74, stuntRecognition: 72, runBlockingAggression: 72, driveBlockingPreference: 71, reachBlockingPreference: 76, pullBlockingFrequency: 62, secondLevelBlocking: 74, backsideBlocking: 73, powerBlockingPreference: 72, finesseBlockingPreference: 76, doubleTeamFrequency: 76, chipBlockFrequency: 64, penaltyRisk: 46 } }, potential: 75, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: []
      },

      // ==================== RIGHT TACKLES (RT) ====================
      // Real Player: Jaylon Moore (Starting Right Tackle & Experienced Blindside/Right Swing Veteran)
      { num: 76, name: 'Julian Marshall', pos: 'RT', ovr: 77, arch: 'Pass Protector', role: 'Starting Right Tackle', age: 28, birthday: '1998-01-09', college: 'Western Michigan', height: 76, weight: 311, experience_years: 6, clutch_factor: 77, draftYear: 2021, draftTeam: 'SF', draftRound: 5, draftPick: 155, spd: 66, acc: 73, agi: 70, str: 88, awr: 81, sta: 88, inj: 88, blk: 78, leadBlocking: 75, impactBlocking: 77, pbp: 80, rbp: 76, pbf: 79, rbf: 74, tendencies: { OL: { passProtectionAggression: 80, anchorPreference: 79, recoveryEffort: 81, pocketProtectionAwareness: 82, stuntRecognition: 80, runBlockingAggression: 76, driveBlockingPreference: 75, reachBlockingPreference: 78, pullBlockingFrequency: 64, secondLevelBlocking: 76, backsideBlocking: 77, powerBlockingPreference: 77, finesseBlockingPreference: 79, doubleTeamFrequency: 78, chipBlockFrequency: 66, penaltyRisk: 40 } }, potential: 78, contract: { totalValue: 30.0, incentiveCap: 32.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 21.24, annualBreakdown: [ { year: 2026, cash: 15.0 } ] }, awards: []
      },
      // Real Player: Joshua Ezeudu (Versatile Inside-Outside Swing Tackle & Guard Reserve)
      { num: 70, name: 'Jarek Savage', pos: 'RT', ovr: 74, arch: 'Run Blocker', role: 'Backup Right Tackle / Swing OL', age: 27, birthday: '1999-09-19', college: 'North Carolina', height: 76, weight: 310, experience_years: 5, clutch_factor: 73, draftYear: 2022, draftTeam: 'NYG', draftRound: 3, draftPick: 67, spd: 66, acc: 72, agi: 69, str: 87, awr: 77, sta: 86, inj: 85, blk: 75, leadBlocking: 77, impactBlocking: 75, pbp: 73, rbp: 76, pbf: 71, rbf: 74, tendencies: { OL: { passProtectionAggression: 74, anchorPreference: 76, recoveryEffort: 74, pocketProtectionAwareness: 76, stuntRecognition: 75, runBlockingAggression: 80, driveBlockingPreference: 81, reachBlockingPreference: 74, pullBlockingFrequency: 68, secondLevelBlocking: 75, backsideBlocking: 76, powerBlockingPreference: 81, finesseBlockingPreference: 71, doubleTeamFrequency: 79, chipBlockFrequency: 64, penaltyRisk: 45 } }, potential: 76, contract: { totalValue: 2.2, incentiveCap: 2.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: []
      },

      { num:55, name:'C. Jones',       pos:'DT',  ovr:96, age: 30, experience_years: 8, arch:'Pass Rusher',    spd:84, str:96, tak:88, psr:96, awr:92, tend:['gap_shoot','bull_rush','two_gap'] },
      { num:99, name:'T. Wharton',     pos:'DT',  ovr:80, age: 26, experience_years: 4, arch:'Pass Rusher',    str:84, psr:84 },
      { num:90, name:'C. Karlaftis',   pos:'LE',  ovr:84, age: 29, experience_years: 7, arch:'Pass Rusher',    spd:84, str:88, psr:88, tend:['bull_rush'] },
      { num:91, name:'M. Anudike-Uzomah',pos:'RE',ovr:78, age: 28, experience_years: 6, arch:'Pass Rusher',    spd:88, psr:82, tend:['edge_speed'] },
      { num:53, name:'N. Bolton',      pos:'MLB', ovr:84, age: 28, experience_years: 6, arch:'Run Stopper',    spd:84, tak:90, awr:84, tend:['big_hitter'] },
      { num:44, name:'L. Cook',        pos:'OLB', ovr:78, age: 25, experience_years: 3, arch:'Hybrid',         spd:84, tak:84, cov:78 },
      { num:5, name:'M. Delane',    pos:'CB',  ovr:76, age: 22, experience_years: 1, arch:'Hybrid',         spd:83, agi:82, cov:80, awr:80, tend:['press_man','jump_routes'] },
      { num:20, name:'J. Watson',      pos:'CB',  ovr:78, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:80 },
      { num:24, name:'B. Cook',        pos:'FS',  ovr:84, age: 25, experience_years: 3, arch:'Hybrid',         spd:88, tak:80, cov:84, awr:84, tend:['big_hitter'] },
      { num:32, name:'J. Reid',        pos:'SS',  ovr:80, age: 25, experience_years: 3, arch:'Run Stopper',    spd:84, tak:86, cov:78, awr:84 },
      { num: 7, name:'H. Butker',      pos:'K',   ovr:96, age: 31, experience_years: 9, arch:'Accuracy',       str:88, awr:96 },
      { num: 8, name:'M. Araiza',      pos:'P',   ovr:80, age: 26, experience_years: 4, arch:'Power Leg',      str:92, awr:78 },
    ],
  },
  LVR: {
    abbr: 'LVR', team: 'Las Vegas R',
    coaching: { hc: 'Klint Kubiak', off: 'Balanced', def: 'Zone Coverage', fourthDownAggression: 60, tempo: 'Average', notes: 'Ricardo-led balanced attack; Maxx Crosby anchors the front' },
    players: [
      // ── QB ──────────────────────────────────────────────────────────────
      { num: 15, name: 'Ricardo Mendez', pos: 'QB', ovr: 84, arch: 'Field General', role: 'Rookie Franchise QB',
        age: 23, birthday: '2003-10-01', college: 'Indiana', height: 77, weight: 225,
        experience_years: 0, clutch_factor: 90, draftYear: 2026, draftTeam: 'LVR', draftRound: 1, draftPick: 1,
        spd: 78, acc: 80, agi: 78, str: 80, awr: 88, sta: 88, inj: 90,
        thp: 86, tha: 92, throwOnRun: 80, throwUnderPressure: 86, breakSack: 74, playAction: 88,
        skinTone: 0, faceIdx: 1, hairIdx: 2, hairColor: 'brown', facialHair: 'none',
        tend: ['pocket_passer', 'safe_decisions', 'play_action', 'quick_release'], potential: 94,
        contract: { totalValue: 57.3, incentiveCap: 57.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 57.3,
          annualBreakdown: [ { year: 2026, cash: 10.2 }, { year: 2027, cash: 12.8 }, { year: 2028, cash: 15.6 }, { year: 2029, cash: 18.7 } ] },
        awards: [ { icon: '🏆', label: 'HEISMAN TROPHY', desc: 'College player of the year', year: 2025 }, { icon: '🏆', label: 'NATIONAL CHAMPION', desc: 'Led Indiana to a title', year: 2025 }, { icon: '🏟️', label: '1ST OVERALL PICK', desc: '2026 NFL Draft', year: 2026 } ] },
      
      { num: 12, name: "Connor O'Connor", pos: 'QB', ovr: 74, arch: 'Field General', role: 'Veteran Backup QB', age: 28, birthday: '1998-09-01', college: 'Purdue', height: 75, weight: 206, experience_years: 4, clutch_factor: 76, draftYear: 2023, draftTeam: 'LVR', draftRound: 4, draftPick: 135, spd: 68, acc: 70, agi: 68, str: 70, awr: 80, sta: 84, inj: 82, thp: 82, tha: 78, throwOnRun: 70, throwUnderPressure: 74, breakSack: 66, playAction: 76, skinTone: 0, faceIdx: 4, hairIdx: 1, hairColor: 'brown', tend: ['pocket_passer', 'safe_decisions', 'check_down'], potential: 74,
        contract: { totalValue: 3.7, incentiveCap: 3.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0, annualBreakdown: [ { year: 2026, cash: 3.67 } ] }, awards: [] 
      },

      // ── RB ──────────────────────────────────────────────────────────────
      { num: 2, name: 'Marcus Jentry', pos: 'RB', ovr: 84, arch: 'Power', role: 'Starting Running Back', age: 22, birthday: '2003-12-02', college: 'Boise State', height: 68, weight: 208, experience_years: 2, clutch_factor: 86, draftYear: 2025, draftTeam: 'LVR', draftRound: 1, draftPick: 6, spd: 88, acc: 90, agi: 88, str: 86, awr: 84, sta: 88, inj: 86, cat: 82, rte: 74, juke: 80, breakTackle: 88, stiffArm: 84, elusiveness: 82, ballCarrying: 80, bsv: 80,
        skinTone: 4, faceIdx: 6, hairIdx: 8, hairColor: 'black',
        tend: ['break_tackles', 'patient_runner', 'pass_catcher'], potential: 92,
        contract: { totalValue: 35.9, incentiveCap: 35.9, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 35.9,
          annualBreakdown: [ { year: 2026, cash: 2.5 }, { year: 2027, cash: 3.4 }, { year: 2028, cash: 4.4 } ] },
        awards: [ { icon: '🏆', label: 'DOAK WALKER AWARD', desc: 'College RB of the year', year: 2024 }, { icon: '🏆', label: 'MAXWELL AWARD', desc: 'College player of the year', year: 2024 }, { icon: '🏟️', label: 'HEISMAN RUNNER-UP', desc: '2,601 rushing yards', year: 2024 } ] },
      
      { num: 4, name: 'Devon Washburn Jr.', pos: 'RB', ovr: 74, arch: 'Power', role: 'Power Back',
        age: 23, birthday: '2003-04-12', college: 'Arkansas', height: 74, weight: 228,
        experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'LVR', draftRound: 5, draftPick: 168,
        spd: 82, acc: 80, agi: 74, str: 88, awr: 72, sta: 84, inj: 86,
        cat: 70, breakTackle: 84, stiffArm: 86, ballCarrying: 78,
        skinTone: 4, faceIdx: 5, hairIdx: 3, hairColor: 'black',
        tend: ['break_tackles', 'goal_line'], potential: 78,
        contract: { totalValue: 4.2, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.4,
          annualBreakdown: [ { year: 2026, cash: 0.9 }, { year: 2027, cash: 1.0 }, { year: 2028, cash: 1.1 }, { year: 2029, cash: 1.2 } ] },
        awards: [] },
      { num: 23, name: 'Jordan Lauber', pos: 'RB', ovr: 72, arch: 'Receiving', role: 'Third-Down Back',
        age: 26, birthday: '2000-06-18', college: 'New Hampshire', height: 69, weight: 204,
        experience_years: 3, clutch_factor: 72, draftYear: 2024, draftTeam: 'LVR', draftRound: 6, draftPick: 208,
        spd: 84, acc: 84, agi: 82, str: 72, awr: 74, sta: 82, inj: 80,
        cat: 78, rte: 70, juke: 74, breakTackle: 68, elusiveness: 76,
        skinTone: 0, faceIdx: 3, hairIdx: 2, hairColor: 'brown',
        tend: ['pass_catcher', 'cutback'], potential: 74,
        contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0,
          annualBreakdown: [ { year: 2026, cash: 1.2 } ] },
        awards: [] },

      // ── WR ──────────────────────────────────────────────────────────────
      { num: 1, name: 'Marcus Tucker', pos: 'WR', ovr: 76, arch: 'Deep Threat', role: 'Lead Wide Receiver',
        age: 25, birthday: '2001-03-08', college: 'Cincinnati', height: 68, weight: 182,
        experience_years: 4, clutch_factor: 76, draftYear: 2023, draftTeam: 'LVR', draftRound: 3, draftPick: 100,
        spd: 96, acc: 94, agi: 92, str: 64, awr: 76, sta: 86, inj: 84,
        cat: 78, rte: 74, catchingTraffic: 70, spectacularCatch: 74, release: 78, jump: 80,
        skinTone: 2, faceIdx: 2, hairIdx: 4, hairColor: 'black',
        tend: ['deep_threat', 'yac_threat'], potential: 80,
        contract: { totalValue: 3.7, incentiveCap: 3.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0,
          annualBreakdown: [ { year: 2026, cash: 3.67 } ] },
        awards: [] },
      { num: 10, name: 'Malik Thornton Jr.', pos: 'WR', ovr: 74, arch: 'Deep Threat', role: 'Size-Speed Receiver',
        age: 23, birthday: '2003-05-20', college: 'Tennessee', height: 77, weight: 205,
        experience_years: 2, clutch_factor: 74, draftYear: 2025, draftTeam: 'LVR', draftRound: 4, draftPick: 120,
        spd: 94, acc: 92, agi: 84, str: 72, awr: 70, sta: 82, inj: 80,
        cat: 74, rte: 70, catchingTraffic: 68, spectacularCatch: 76, release: 72, jump: 88,
        skinTone: 4, faceIdx: 7, hairIdx: 5, hairColor: 'black',
        tend: ['deep_threat', 'jump_ball'], potential: 82,
        contract: { totalValue: 4.8, incentiveCap: 4.8, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.2,
          annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 }, { year: 2028, cash: 1.3 } ] },
        awards: [] },
      { num: 19, name: 'Devin Benton', pos: 'WR', ovr: 72, arch: 'Possession', role: 'Rookie Slot',
        age: 24, birthday: '2002-08-14', college: 'Oregon', height: 73, weight: 195,
        experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'LVR', draftRound: 6, draftPick: 198,
        spd: 88, acc: 88, agi: 86, str: 66, awr: 70, sta: 84, inj: 86,
        cat: 76, rte: 74, catchingTraffic: 70, spectacularCatch: 70, release: 76, jump: 78,
        skinTone: 4, faceIdx: 8, hairIdx: 3, hairColor: 'black',
        tend: ['crisp_routes', 'yac_threat'], potential: 80,
        contract: { totalValue: 4.4, incentiveCap: 4.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.3,
          annualBreakdown: [ { year: 2026, cash: 0.9 }, { year: 2027, cash: 1.0 }, { year: 2028, cash: 1.1 }, { year: 2029, cash: 1.2 } ] },
        awards: [] },
      { num: 9, name: 'Marcus Naylor', pos: 'WR', ovr: 74, arch: 'Deep Threat', role: 'Speed Complement',
        age: 27, birthday: '1999-04-02', college: 'Michigan State', height: 72, weight: 190,
        experience_years: 5, clutch_factor: 74, draftYear: 2022, draftTeam: 'MIN', draftRound: 6, draftPick: 191,
        spd: 92, acc: 90, agi: 88, str: 66, awr: 76, sta: 84, inj: 82,
        cat: 76, rte: 76, catchingTraffic: 68, spectacularCatch: 72, release: 78, jump: 80,
        skinTone: 4, faceIdx: 9, hairIdx: 2, hairColor: 'black',
        tend: ['deep_threat', 'loves_short_shots'], potential: 74,
        contract: { totalValue: 35.0, incentiveCap: 35.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 18.0,
          annualBreakdown: [ { year: 2026, cash: 8.0 }, { year: 2027, cash: 9.0 }, { year: 2028, cash: 9.5 } ] },
        awards: [] },
      { num: 81, name: 'Devin Young', pos: 'WR', ovr: 70, arch: 'Possession', role: 'Special-Teams Receiver',
        age: 27, birthday: '1999-06-11', college: 'Lenoir-Rhyne', height: 74, weight: 224,
        experience_years: 5, clutch_factor: 70, draftYear: 2022, draftTeam: 'SEA', draftRound: 7, draftPick: 233,
        spd: 84, acc: 82, agi: 78, str: 74, awr: 72, sta: 84, inj: 84,
        cat: 72, rte: 68, catchingTraffic: 70, spectacularCatch: 66, release: 68, jump: 74,
        skinTone: 4, faceIdx: 10, hairIdx: 4, hairColor: 'black',
        tend: ['block_tight', 'possession'], potential: 70,
        contract: { totalValue: 1.3, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0,
          annualBreakdown: [ { year: 2026, cash: 1.32 } ] },
        awards: [] },
      { num: 18, name: 'John Beck', pos: 'WR', ovr: 72, arch: 'Possession', role: 'Possession Target',
        age: 23, birthday: '2003-02-16', college: 'TCU', height: 73, weight: 214,
        experience_years: 2, clutch_factor: 72, draftYear: 2025, draftTeam: 'LVR', draftRound: 2, draftPick: 58,
        spd: 84, acc: 84, agi: 80, str: 72, awr: 74, sta: 84, inj: 78,
        cat: 76, rte: 74, catchingTraffic: 74, spectacularCatch: 70, release: 72, jump: 74,
        skinTone: 0, faceIdx: 5, hairIdx: 1, hairColor: 'brown',
        tend: ['crisp_routes', 'possession', 'contested_catch'], potential: 80,
        contract: { totalValue: 6.4, incentiveCap: 6.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 3.2,
          annualBreakdown: [ { year: 2026, cash: 1.18 }, { year: 2027, cash: 1.4 }, { year: 2028, cash: 1.6 } ] },
        awards: [] },
      { num: 82, name: 'Marcus Whitman', pos: 'WR', ovr: 70, arch: 'Possession', role: 'Depth Receiver',
        age: 27, birthday: '1999-11-04', college: 'Michigan State', height: 75, weight: 227,
        experience_years: 6, clutch_factor: 70, draftYear: 2020, draftTeam: 'SEA', draftRound: 0, draftPick: 0,
        spd: 82, acc: 80, agi: 76, str: 74, awr: 72, sta: 82, inj: 80,
        cat: 74, rte: 70, catchingTraffic: 72, spectacularCatch: 68, release: 68, jump: 72,
        skinTone: 0, faceIdx: 6, hairIdx: 2, hairColor: 'brown',
        tend: ['possession', 'red_zone_target'], potential: 70,
        contract: { totalValue: 1.15, incentiveCap: 1.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0,
          annualBreakdown: [ { year: 2026, cash: 1.15 } ] },
        awards: [] },

      // ── TE ──────────────────────────────────────────────────────────────
      { num: 89, name: 'Blake Bowen', pos: 'TE', ovr: 92, arch: 'Receiving', role: 'Franchise Tight End',
        age: 23, birthday: '2002-12-13', college: 'Georgia', height: 76, weight: 235,
        experience_years: 3, clutch_factor: 92, draftYear: 2024, draftTeam: 'LVR', draftRound: 1, draftPick: 13,
        spd: 88, acc: 90, agi: 88, str: 78, awr: 88, sta: 90, inj: 86,
        cat: 94, rte: 92, catchingTraffic: 90, spectacularCatch: 90, release: 86, jump: 88,
        juke: 84, breakTackle: 78, elusiveness: 86, ballCarrying: 82, blk: 70,
        skinTone: 0, faceIdx: 2, hairIdx: 3, hairColor: 'brown',
        tend: ['yac_threat', 'red_zone_target', 'crisp_routes'], potential: 96,
        contract: { totalValue: 18.4, incentiveCap: 18.4, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 18.4,
          annualBreakdown: [ { year: 2026, cash: 2.44 }, { year: 2027, cash: 3.1 } ] },
        awards: [ { icon: '🏆', label: 'ALL-PRO', desc: 'First-team All-Pro', year: 2024 }, { icon: '🏟️', label: 'PRO BOWL', desc: 'Rookie of the Year finalist', year: 2024 } ] },
      { num: 87, name: 'Matthew Maye', pos: 'TE', ovr: 78, arch: 'Receiving', role: 'Starting Tight End',
        age: 25, birthday: '2001-07-06', college: 'Notre Dame', height: 76, weight: 256,
        experience_years: 4, clutch_factor: 78, draftYear: 2023, draftTeam: 'LVR', draftRound: 2, draftPick: 35,
        spd: 80, acc: 80, agi: 76, str: 82, awr: 78, sta: 84, inj: 84,
        cat: 82, rte: 76, catchingTraffic: 80, spectacularCatch: 74, release: 72, jump: 76, blk: 74,
        skinTone: 0, faceIdx: 4, hairIdx: 1, hairColor: 'brown',
        tend: ['possession', 'red_zone_target'], potential: 82,
        contract: { totalValue: 10.7, incentiveCap: 11.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 4.0,
          annualBreakdown: [ { year: 2026, cash: 2.67 }, { year: 2027, cash: 2.8 }, { year: 2028, cash: 3.0 } ] },
        awards: [] },
      { num: 80, name: 'Aaron Thompson', pos: 'TE', ovr: 72, arch: 'Blocking', role: 'Blocking Tight End',
        age: 30, birthday: '1996-06-20', college: 'Indiana', height: 75, weight: 253,
        experience_years: 9, clutch_factor: 72, draftYear: 2018, draftTeam: 'CAR', draftRound: 4, draftPick: 101,
        spd: 74, acc: 74, agi: 70, str: 84, awr: 78, sta: 82, inj: 78,
        cat: 72, rte: 68, catchingTraffic: 70, spectacularCatch: 64, release: 64, jump: 70, blk: 80, leadBlocking: 78, impactBlocking: 80,
        skinTone: 4, faceIdx: 6, hairIdx: 2, hairColor: 'black',
        tend: ['block_tight', 'possession'], potential: 72,
        contract: { totalValue: 1.43, incentiveCap: 1.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0,
          annualBreakdown: [ { year: 2026, cash: 1.43 } ] },
        awards: [] },

      // ── OL ──────────────────────────────────────────────────────────────
      { num: 74, name: 'Kaden Millen', pos: 'LT', ovr: 86, arch: 'Pass Protector', role: 'Starting Left Tackle',
        age: 31, birthday: '1995-10-09', college: 'UCLA', height: 80, weight: 326,
        experience_years: 9, clutch_factor: 84, draftYear: 2018, draftTeam: 'LVR', draftRound: 1, draftPick: 15,
        spd: 66, acc: 72, agi: 70, str: 90, awr: 86, sta: 88, inj: 78,
        blk: 86, leadBlocking: 82, impactBlocking: 84, pbp: 88, rbp: 84, pbf: 86, rbf: 82,
        skinTone: 0, faceIdx: 3, hairIdx: 1, hairColor: 'brown', facialHair: 'beard',
        tend: ['anchor', 'pass_block'], potential: 84,
        contract: { totalValue: 66.0, incentiveCap: 66.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 36.5,
          annualBreakdown: [ { year: 2026, cash: 20.2 }, { year: 2027, cash: 17.6 }, { year: 2028, cash: 17.6 } ] },
        awards: [ { icon: '🏟️', label: 'PRO BOWL', desc: 'Anchor left tackle', year: 2023 } ] },
      { num: 60, name: 'Christopher Granton', pos: 'LT', ovr: 72, arch: 'Pass Protector', role: 'Swing Tackle',
        age: 24, birthday: '2002-03-22', college: 'William & Mary', height: 76, weight: 304,
        experience_years: 2, clutch_factor: 72, draftYear: 2025, draftTeam: 'LVR', draftRound: 3, draftPick: 92,
        spd: 64, acc: 68, agi: 66, str: 84, awr: 70, sta: 84, inj: 86,
        blk: 72, leadBlocking: 70, impactBlocking: 72, pbp: 72, rbp: 70,
        skinTone: 4, faceIdx: 5, hairIdx: 2, hairColor: 'black',
        tend: ['pass_block'], potential: 78,
        contract: { totalValue: 5.2, incentiveCap: 5.2, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.4,
          annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 }, { year: 2028, cash: 1.3 } ] },
        awards: [] },
      { num: 70, name: 'Steven Burfield', pos: 'LG', ovr: 76, arch: 'Run Blocker', role: 'Starting Left Guard',
        age: 26, birthday: '2000-07-19', college: 'UTSA', height: 76, weight: 300,
        experience_years: 5, clutch_factor: 76, draftYear: 2022, draftTeam: 'SFO', draftRound: 4, draftPick: 134,
        spd: 64, acc: 68, agi: 66, str: 86, awr: 78, sta: 86, inj: 84,
        blk: 76, leadBlocking: 78, impactBlocking: 78, pbp: 74, rbp: 78,
        skinTone: 0, faceIdx: 4, hairIdx: 1, hairColor: 'brown',
        tend: ['run_block'], potential: 78,
        contract: { totalValue: 1.76, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0,
          annualBreakdown: [ { year: 2026, cash: 1.76 } ] },
        awards: [] },
      { num: 77, name: 'Brett Cabell', pos: 'LG', ovr: 72, arch: 'Athletic', role: 'Guard Reserve',
        age: 25, birthday: '2001-09-03', college: 'Kansas', height: 76, weight: 308,
        experience_years: 2, clutch_factor: 72, draftYear: 2025, draftTeam: 'LVR', draftRound: 6, draftPick: 196,
        spd: 66, acc: 70, agi: 68, str: 84, awr: 70, sta: 84, inj: 86,
        blk: 72, leadBlocking: 70, impactBlocking: 72, pbp: 70, rbp: 72,
        skinTone: 0, faceIdx: 5, hairIdx: 2, hairColor: 'brown',
        tend: ['run_block'], potential: 76,
        contract: { totalValue: 4.6, incentiveCap: 4.6, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.6,
          annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.1 }, { year: 2028, cash: 1.2 } ] },
        awards: [] },
      { num: 65, name: 'Travis Lindenbaum', pos: 'C', ovr: 90, arch: 'Pass Protector', role: 'Franchise Center',
        age: 26, birthday: '2000-04-07', college: 'Iowa', height: 74, weight: 305,
        experience_years: 5, clutch_factor: 90, draftYear: 2022, draftTeam: 'BAL', draftRound: 1, draftPick: 25,
        spd: 68, acc: 74, agi: 78, str: 88, awr: 92, sta: 92, inj: 90,
        blk: 90, leadBlocking: 88, impactBlocking: 88, pbp: 90, rbp: 88, pbf: 88, rbf: 86,
        skinTone: 0, faceIdx: 2, hairIdx: 1, hairColor: 'brown',
        tend: ['anchor', 'pass_block', 'run_block'], potential: 92,
        contract: { totalValue: 81.0, incentiveCap: 81.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 60.0,
          annualBreakdown: [ { year: 2026, cash: 30.0 }, { year: 2027, cash: 30.0 }, { year: 2028, cash: 21.0 } ] },
        awards: [ { icon: '🏟️', label: 'PRO BOWL', desc: '3x Pro Bowl', year: 2025 }, { icon: '🏆', label: 'ALL-PRO', desc: 'Highest-paid center', year: 2024 } ] },
      { num: 66, name: 'Tyler Zahn III', pos: 'C', ovr: 72, arch: 'Run Blocker', role: 'Interior Reserve',
        age: 24, birthday: '2002-11-28', college: 'Texas A&M', height: 79, weight: 319,
        experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'LVR', draftRound: 3, draftPick: 91,
        spd: 62, acc: 66, agi: 64, str: 88, awr: 70, sta: 86, inj: 90,
        blk: 72, leadBlocking: 74, impactBlocking: 74, pbp: 70, rbp: 74,
        skinTone: 0, faceIdx: 3, hairIdx: 1, hairColor: 'brown',
        tend: ['run_block'], potential: 80,
        contract: { totalValue: 5.6, incentiveCap: 5.6, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.6,
          annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.3 }, { year: 2028, cash: 1.5 }, { year: 2029, cash: 1.7 } ] },
        awards: [] },
      { num: 58, name: 'Jordan Power-Johnson', pos: 'RG', ovr: 78, arch: 'Run Blocker', role: 'Starting Right Guard',
        age: 23, birthday: '2003-01-16', college: 'Oregon', height: 75, weight: 325,
        experience_years: 3, clutch_factor: 78, draftYear: 2024, draftTeam: 'LVR', draftRound: 2, draftPick: 44,
        spd: 64, acc: 70, agi: 68, str: 90, awr: 76, sta: 88, inj: 88,
        blk: 78, leadBlocking: 80, impactBlocking: 82, pbp: 74, rbp: 80,
        skinTone: 0, faceIdx: 4, hairIdx: 2, hairColor: 'brown',
        tend: ['run_block', 'mauler'], potential: 84,
        contract: { totalValue: 7.2, incentiveCap: 7.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 4.0,
          annualBreakdown: [ { year: 2026, cash: 1.59 }, { year: 2027, cash: 1.9 } ] },
        awards: [] },
      { num: 76, name: 'Connor Rodgers', pos: 'RG', ovr: 72, arch: 'Athletic', role: 'Guard Reserve',
        age: 25, birthday: '2001-05-09', college: 'Texas Tech', height: 76, weight: 312,
        experience_years: 2, clutch_factor: 72, draftYear: 2025, draftTeam: 'LVR', draftRound: 5, draftPick: 162,
        spd: 64, acc: 68, agi: 66, str: 86, awr: 70, sta: 84, inj: 86,
        blk: 72, leadBlocking: 72, impactBlocking: 74, pbp: 70, rbp: 74,
        skinTone: 0, faceIdx: 5, hairIdx: 1, hairColor: 'brown',
        tend: ['run_block'], potential: 76,
        contract: { totalValue: 4.4, incentiveCap: 4.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.5,
          annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.1 }, { year: 2028, cash: 1.2 } ] },
        awards: [] },
      { num: 71, name: 'Derek Glazer', pos: 'RT', ovr: 76, arch: 'Run Blocker', role: 'Starting Right Tackle',
        age: 24, birthday: '2002-08-30', college: 'Maryland', height: 76, weight: 331,
        experience_years: 3, clutch_factor: 76, draftYear: 2024, draftTeam: 'LVR', draftRound: 3, draftPick: 77,
        spd: 62, acc: 66, agi: 64, str: 90, awr: 74, sta: 86, inj: 84,
        blk: 76, leadBlocking: 78, impactBlocking: 78, pbp: 72, rbp: 78,
        skinTone: 0, faceIdx: 3, hairIdx: 1, hairColor: 'brown',
        tend: ['run_block', 'anchor'], potential: 82,
        contract: { totalValue: 5.4, incentiveCap: 5.4, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.8,
          annualBreakdown: [ { year: 2026, cash: 1.33 }, { year: 2027, cash: 1.5 } ] },
        awards: [] },

      // ==================== EDGE RUSHERS (EDGE / LE / RE) ====================
      // Real Player: Maxx Crosby (Relentless Franchise Superstar Edge Rusher & 100%-Snap Motor)
      { num: 98, name: 'Maddox Callahan', pos: 'RE', ovr: 96, arch: 'Pass Rusher', role: 'Franchise Elite Edge', age: 29, birthday: '1997-08-22', college: 'Eastern Michigan', height: 77, weight: 255, experience_years: 8, clutch_factor: 96, draftYear: 2019, draftTeam: 'LV', draftRound: 4, draftPick: 106, spd: 86, acc: 91, agi: 89, str: 89, awr: 95, sta: 99, inj: 94, playRecognition: 95, tak: 92, psr: 95, cov: 52, hitPower: 89, zoneCoverage: 50, manCoverage: 35, press: 20, powerMoves: 92, finesseMoves: 96, tendencies: { EDGE: { passRushAggression: 98, speedRushPreference: 92, powerRushPreference: 88, finesseMovePreference: 95, technicalRushPreference: 96, insideCounterFrequency: 91, outsideRushFrequency: 94, stuntRushFrequency: 88, bullRushFrequency: 86, swimMoveFrequency: 88, handSwipeFrequency: 96, speedBendFrequency: 93, gapPenetrationPreference: 94, twoGapDiscipline: 76, edgeContainDiscipline: 95, insideRunDiscipline: 92, tackleAggression: 96, backfieldDisruption: 98, snapJumpFrequency: 90, offensiveFormationAwareness: 95, quarterbackContainDiscipline: 93 } }, potential: 96, contract: { totalValue: 106.5, incentiveCap: 110.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 91.5, annualBreakdown: [ { year: 2026, cash: 35.5 }, { year: 2027, cash: 35.5 }, { year: 2028, cash: 35.5 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×5", desc: "Five-Time Pro Bowl Franchise Edge & All-Pro Disruptor", year: 2025 } ]
      },
      // Real Player: Malcolm Koonce (Explosive Speed-Bend Opposite Edge Rusher)
      { num: 51, name: 'Marcus Kensington', pos: 'LE', ovr: 82, arch: 'Speed Rusher', role: 'Starting Edge Rusher', age: 28, birthday: '1998-06-06', college: 'Buffalo', height: 74, weight: 250, experience_years: 6, clutch_factor: 83, draftYear: 2021, draftTeam: 'LV', draftRound: 3, draftPick: 79, spd: 86, acc: 90, agi: 87, str: 78, awr: 82, sta: 89, inj: 84, playRecognition: 82, tak: 78, psr: 84, cov: 48, hitPower: 80, zoneCoverage: 46, manCoverage: 32, press: 18, powerMoves: 76, finesseMoves: 87, tendencies: { EDGE: { passRushAggression: 91, speedRushPreference: 92, powerRushPreference: 70, finesseMovePreference: 89, technicalRushPreference: 84, insideCounterFrequency: 82, outsideRushFrequency: 93, stuntRushFrequency: 80, bullRushFrequency: 68, swimMoveFrequency: 82, handSwipeFrequency: 88, speedBendFrequency: 91, gapPenetrationPreference: 84, twoGapDiscipline: 54, edgeContainDiscipline: 80, insideRunDiscipline: 76, tackleAggression: 83, backfieldDisruption: 86, snapJumpFrequency: 86, offensiveFormationAwareness: 82, quarterbackContainDiscipline: 82 } }, potential: 84, contract: { totalValue: 12.0, incentiveCap: 14.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 6.5, annualBreakdown: [ { year: 2026, cash: 12.0 } ] }, awards: []
      },
      // Real Player: Keyron Crawford (2026 Rookie High-Motor Edge Rusher Prospect out of Auburn)
      { num: 54, name: 'Kyler Carmichael', pos: 'LE', ovr: 75, arch: 'Speed Rusher', role: 'Rotational Edge Depth', age: 23, birthday: '2003-07-19', college: 'Auburn', height: 76, weight: 245, experience_years: 0, clutch_factor: 76, draftYear: 2026, draftTeam: 'LV', draftRound: 4, draftPick: 118, spd: 85, acc: 89, agi: 85, str: 76, awr: 73, sta: 88, inj: 91, playRecognition: 74, tak: 75, psr: 76, cov: 44, hitPower: 78, zoneCoverage: 42, manCoverage: 28, press: 16, powerMoves: 72, finesseMoves: 79, tendencies: { EDGE: { passRushAggression: 87, speedRushPreference: 86, powerRushPreference: 68, finesseMovePreference: 81, technicalRushPreference: 76, insideCounterFrequency: 74, outsideRushFrequency: 88, stuntRushFrequency: 76, bullRushFrequency: 66, swimMoveFrequency: 76, handSwipeFrequency: 80, speedBendFrequency: 84, gapPenetrationPreference: 80, twoGapDiscipline: 52, edgeContainDiscipline: 76, insideRunDiscipline: 72, tackleAggression: 81, backfieldDisruption: 80, snapJumpFrequency: 82, offensiveFormationAwareness: 73, quarterbackContainDiscipline: 77 } }, potential: 83, contract: { totalValue: 4.48, incentiveCap: 4.8, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.52, annualBreakdown: [ { year: 2026, cash: 0.99 }, { year: 2027, cash: 1.08 }, { year: 2028, cash: 1.16 }, { year: 2029, cash: 1.25 } ] }, awards: []
      },
      { num: 95, name: 'Adam Butler', pos: 'DT', ovr: 78, arch: 'Run Stopper', age: 32, experience_years: 9, str: 88, tak: 80 },
      { num: 54, name: 'Nakobe Dean', pos: 'MLB', ovr: 80, arch: 'Hybrid', age: 26, experience_years: 4, spd: 84, tak: 84, cov: 80, awr: 82 },
      { num: 7, name: 'Quay Walker', pos: 'OLB', ovr: 78, arch: 'Run Stopper', age: 26, experience_years: 4, spd: 84, tak: 82, awr: 78 },
      { num: 26, name: 'Taron Johnson', pos: 'CB', ovr: 82, arch: 'Hybrid', age: 30, experience_years: 8, spd: 88, cov: 84, awr: 84, tend: ['press_man'] },
      { num: 21, name: 'Eric Stokes', pos: 'CB', ovr: 76, arch: 'Hybrid', age: 27, experience_years: 5, spd: 90, cov: 76 },
      { num: 32, name: 'Jeremy Chinn', pos: 'SS', ovr: 80, arch: 'Hybrid', age: 28, experience_years: 6, spd: 86, tak: 84, cov: 78, awr: 82 },
      { num: 6, name: 'Matt Gay', pos: 'K', ovr: 84, arch: 'Accuracy', age: 32, experience_years: 7, str: 80, awr: 88 },
      { num: 4, name: 'AJ Cole', pos: 'P', ovr: 86, arch: 'Directional', age: 30, experience_years: 7, str: 86, awr: 88 },
    ],
  },

  LAS: {
    abbr: 'LAS', team: 'Los Angeles Strikers',
    coaching: { hc: 'Jack Holloway', off: 'West Coast', def:'Hybrid', fourthDownAggression: 60, tempo: 'Fast'},
    players: [
      // ==================== QUARTERBACKS ====================
      // Real Player: Justin Herbert (Cannon-Armed Franchise QB - Experiencing a Tough 2026 Slump)
      { num: 10, name: 'Jonah Hilliard', pos: 'QB', ovr: 82, arch: 'Gunslinger', role: 'Franchise Starting QB', age: 28, birthday: '1998-03-10', college: 'Oregon', height: 78, weight: 236, experience_years: 7, clutch_factor: 82, draftYear: 2020, draftTeam: 'LAC', draftRound: 1, draftPick: 6, spd: 81, acc: 84, agi: 79, str: 80, awr: 81, sta: 93, inj: 88, thp: 97, tha: 81, throwOnRun: 85, throwUnderPressure: 78, breakSack: 79, playAction: 82, juke: 64, breakTackle: 68, elusiveness: 66, changeOfDirection: 76, ballCarrying: 77, bsv: 77, skinTone: 0, faceIdx: 2, hairIdx: 2, hairColor: 'brown', tendencies: { QB: { pocketPresence: 80, pocketPatience: 78, pocketMovement: 82, pressureEscape: 78, scrambleFrequency: 42, throwOnRun: 87, aggression: 88, riskTaking: 82, conservativePlay: 34, checkdownFrequency: 56, throwawayFrequency: 44, adaptiveDecisionMaking: 80, deepPassFrequency: 89, mediumPassFrequency: 84, shortPassFrequency: 76, contestedThrowFrequency: 85, redZoneAggression: 82, playActionFrequency: 83, rpoKeepFrequency: 24, quickReleasePreference: 79, offPlatformPreference: 86, designedRunFrequency: 20, clutchAggression: 83, turnoverAvoidance: 54, pressureDecisionMaking: 75, highVariancePreference: 81 } }, potential: 90, contract: { totalValue: 262.5, incentiveCap: 262.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 193.7, annualBreakdown: [ { year: 2026, cash: 52.5 }, { year: 2027, cash: 52.5 }, { year: 2028, cash: 52.5 } ] }, awards: [ { icon: "🏆", label: "OFFENSIVE ROOKIE OF THE YEAR", desc: "2020 BLF OROY & Pro Bowl Cannon-Armed Franchise Anchor", year: 2020 } ]
      },
      // Real Player: Jake Browning (Experienced Timing-Based Backup Distributor)
      { num: 6, name: 'Julian Brennan', pos: 'QB', ovr: 75, arch: 'Pocket Passer', role: 'Primary Backup QB', age: 30, birthday: '1996-04-11', college: 'Washington', height: 74, weight: 209, experience_years: 7, clutch_factor: 79, draftYear: 2019, draftTeam: 'MIN', draftRound: 7, draftPick: 256, spd: 75, acc: 79, agi: 75, str: 68, awr: 80, sta: 86, inj: 88, thp: 82, tha: 81, throwOnRun: 77, throwUnderPressure: 75, breakSack: 68, playAction: 82, juke: 56, breakTackle: 50, elusiveness: 60, changeOfDirection: 73, ballCarrying: 73, bsv: 72, skinTone: 0, faceIdx: 4, hairIdx: 1, hairColor: 'brown', tendencies: { QB: { pocketPresence: 76, pocketPatience: 81, pocketMovement: 72, pressureEscape: 58, scrambleFrequency: 30, throwOnRun: 72, aggression: 70, riskTaking: 60, conservativePlay: 68, checkdownFrequency: 80, throwawayFrequency: 68, adaptiveDecisionMaking: 79, deepPassFrequency: 64, mediumPassFrequency: 82, shortPassFrequency: 86, contestedThrowFrequency: 62, redZoneAggression: 72, playActionFrequency: 83, rpoKeepFrequency: 18, quickReleasePreference: 84, offPlatformPreference: 62, designedRunFrequency: 14, clutchAggression: 78, turnoverAvoidance: 73, pressureDecisionMaking: 74, highVariancePreference: 50 } }, potential: 76, contract: { totalValue: 3.5, incentiveCap: 4.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 3.5 } ] }, awards: []
      },
      // Real Player: Trey Lance (Athletic Dual-Threat Cannon-Armed Developmental QB)
      { num: 5, name: 'Trevor Langford', pos: 'QB', ovr: 74, arch: 'Dual Threat', role: 'Dynamic / Developmental Backup QB', age: 26, birthday: '2000-05-09', college: 'North Dakota State', height: 76, weight: 226, experience_years: 6, clutch_factor: 75, draftYear: 2021, draftTeam: 'SF', draftRound: 1, draftPick: 3, spd: 86, acc: 88, agi: 84, str: 78, awr: 72, sta: 88, inj: 84, thp: 93, tha: 73, throwOnRun: 80, throwUnderPressure: 71, breakSack: 81, playAction: 81, juke: 74, breakTackle: 76, elusiveness: 72, changeOfDirection: 80, ballCarrying: 78, bsv: 76, skinTone: 2, faceIdx: 6, hairIdx: 3, hairColor: 'black', tendencies: { QB: { pocketPresence: 68, pocketPatience: 64, pocketMovement: 76, pressureEscape: 84, scrambleFrequency: 85, throwOnRun: 79, aggression: 82, riskTaking: 78, conservativePlay: 35, checkdownFrequency: 52, throwawayFrequency: 40, adaptiveDecisionMaking: 71, deepPassFrequency: 85, mediumPassFrequency: 74, shortPassFrequency: 70, contestedThrowFrequency: 74, redZoneAggression: 84, playActionFrequency: 82, rpoKeepFrequency: 88, quickReleasePreference: 66, offPlatformPreference: 76, designedRunFrequency: 86, clutchAggression: 75, turnoverAvoidance: 58, pressureDecisionMaking: 68, highVariancePreference: 82 } }, potential: 81, contract: { totalValue: 2.5, incentiveCap: 3.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: []
      },
      // Real Player: DJ Uiagalelei (Heavy-Framed Power-Arm Developmental QB)
      { num: 7, name: 'Damon Underwood', pos: 'QB', ovr: 71, arch: 'Pocket Passer', role: 'Reserve Developmental QB', age: 25, birthday: '2001-04-17', college: 'Florida State', height: 76, weight: 252, experience_years: 2, clutch_factor: 72, draftYear: 2025, draftTeam: 'LAC', draftRound: 6, draftPick: 204, spd: 76, acc: 79, agi: 72, str: 86, awr: 70, sta: 87, inj: 89, thp: 92, tha: 72, throwOnRun: 74, throwUnderPressure: 70, breakSack: 83, playAction: 79, juke: 56, breakTackle: 78, elusiveness: 54, changeOfDirection: 68, ballCarrying: 76, bsv: 72, skinTone: 2, faceIdx: 8, hairIdx: 4, hairColor: 'black', tendencies: { QB: { pocketPresence: 68, pocketPatience: 74, pocketMovement: 64, pressureEscape: 58, scrambleFrequency: 44, throwOnRun: 72, aggression: 80, riskTaking: 76, conservativePlay: 45, checkdownFrequency: 62, throwawayFrequency: 48, adaptiveDecisionMaking: 70, deepPassFrequency: 84, mediumPassFrequency: 75, shortPassFrequency: 72, contestedThrowFrequency: 76, redZoneAggression: 80, playActionFrequency: 80, rpoKeepFrequency: 58, quickReleasePreference: 68, offPlatformPreference: 66, designedRunFrequency: 52, clutchAggression: 72, turnoverAvoidance: 60, pressureDecisionMaking: 68, highVariancePreference: 78 } }, potential: 77, contract: { totalValue: 4.15, incentiveCap: 4.35, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 0.96 }, { year: 2027, cash: 1.04 }, { year: 2028, cash: 1.12 } ] }, awards: []
      },
      // ==================== RUNNING BACKS ====================
      // Real Player: Omarion Hampton (Physical Workhorse Feature Back & Break-Tackle Threat out of UNC)
      { num: 8, name: 'Owen Halstead', pos: 'RB', ovr: 84, arch: 'Workhorse Power', role: 'Starting Running Back', age: 23, birthday: '2003-03-16', college: 'North Carolina', height: 72, weight: 221, experience_years: 2, clutch_factor: 85, draftYear: 2025, draftTeam: 'LAC', draftRound: 1, draftPick: 22, spd: 90, acc: 92, agi: 87, str: 86, awr: 82, sta: 92, inj: 91, cat: 78, rte: 72, catchingTraffic: 74, release: 68, jump: 85, juke: 83, breakTackle: 90, stiffArm: 88, elusiveness: 79, changeOfDirection: 85, ballCarrying: 86, bsv: 84, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { RB: { patience: 83, downhillRunning: 91, cutbackFrequency: 84, outsideRunPreference: 78, insideRunPreference: 89, bounceOutsideFrequency: 66, tackleBreaking: 91, fallForwardPreference: 92, contactAvoidance: 42, spinMoveFrequency: 58, jukeFrequency: 80, stiffArmFrequency: 87, homeRunSeeking: 82, conservativeBallSecurity: 86, openFieldAggression: 88, routeRunningFrequency: 78, checkdownTargetPreference: 82, passProtectionPreference: 84, blitzPickupAggression: 83, shortYardagePreference: 90, goalLineAggression: 92, thirdDownUsagePreference: 82 } }, potential: 91, contract: { totalValue: 16.05, incentiveCap: 16.05, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 16.05, annualBreakdown: [ { year: 2026, cash: 3.28 }, { year: 2027, cash: 4.01 }, { year: 2028, cash: 4.74 } ] }, awards: []
      },
      // Real Player: Keaton Mitchell (Blazing Home-Run Speedster & Change-of-Pace Scatter Back)
      { num: 34, name: 'Kyler Maddox', pos: 'RB', ovr: 79, arch: 'Elusive', role: 'Change-of-Pace Speed Back', age: 24, birthday: '2002-01-17', college: 'East Carolina', height: 68, weight: 191, experience_years: 4, clutch_factor: 80, draftYear: 2023, draftTeam: 'BAL', draftRound: 7, draftPick: 256, spd: 96, acc: 97, agi: 94, str: 64, awr: 78, sta: 87, inj: 81, cat: 78, rte: 74, catchingTraffic: 70, release: 68, jump: 84, juke: 91, breakTackle: 70, stiffArm: 64, elusiveness: 92, changeOfDirection: 95, ballCarrying: 79, bsv: 80, skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black', tendencies: { RB: { patience: 74, downhillRunning: 75, cutbackFrequency: 88, outsideRunPreference: 94, insideRunPreference: 60, bounceOutsideFrequency: 92, tackleBreaking: 68, fallForwardPreference: 68, contactAvoidance: 90, spinMoveFrequency: 76, jukeFrequency: 92, stiffArmFrequency: 60, homeRunSeeking: 96, conservativeBallSecurity: 78, openFieldAggression: 92, routeRunningFrequency: 80, checkdownTargetPreference: 84, passProtectionPreference: 62, blitzPickupAggression: 60, shortYardagePreference: 50, goalLineAggression: 60, thirdDownUsagePreference: 84 } }, potential: 84, contract: { totalValue: 4.5, incentiveCap: 5.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.8, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: []
      },

      // ==================== WIDE RECEIVERS ====================
      // Real Player: Ladd McConkey (Elite Crisp Route Technician & Chain-Moving Slot/Boundary Weapon)
      { num: 15, name: 'Landon McAllister', pos: 'WR', ovr: 88, arch: 'Route Technician', role: 'Franchise Primary Target', age: 25, birthday: '2001-11-11', college: 'Georgia', height: 72, weight: 185, experience_years: 3, clutch_factor: 90, draftYear: 2024, draftTeam: 'LAC', draftRound: 2, draftPick: 34, spd: 92, acc: 94, agi: 95, str: 62, awr: 89, sta: 93, inj: 89, cat: 90, rte: 93, catchingTraffic: 85, spectacularCatch: 86, release: 90, jump: 85, juke: 91, breakTackle: 78, elusiveness: 92, changeOfDirection: 96, ballCarrying: 84, bsv: 83, skinTone: 0, faceIdx: 2, hairIdx: 1, hairColor: 'brown', tendencies: { WR: { routePrecision: 95, releaseAggression: 90, separationSeeking: 96, deepRouteFrequency: 78, intermediateRouteFrequency: 93, shortRouteFrequency: 92, sidelineRoutePreference: 84, middleFieldRoutePreference: 93, contestedCatchFrequency: 82, spectacularCatchAttempts: 83, possessionCatchPreference: 91, aggressiveCatchAttempts: 80, backShoulderPreference: 85, jumpBallPreference: 74, yardsAfterCatchAggression: 91, tackleBreaking: 76, openFieldJukeFrequency: 91, openFieldSpeedPreference: 89, getOutOfBoundsPreference: 62, blockingEffort: 84, blockingAggression: 80, decoyRouteFrequency: 30, returnUsagePreference: 35 } }, potential: 92, contract: { totalValue: 9.99, incentiveCap: 10.4, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 7.8, annualBreakdown: [ { year: 2026, cash: 2.27 }, { year: 2027, cash: 2.72 } ] }, awards: [ { icon: "🏟️", label: "ALL-ROOKIE SELECTION", desc: "Franchise Rookie Receiving Record Holder", year: 2024 } ]
      },
      // Real Player: Quentin Johnston (Explosive Big-Bodied Vertical & YAC Boundary Weapon)
      { num: 1, name: 'Quentin Jarrett', pos: 'WR', ovr: 81, arch: 'Physical Threat', role: 'Starting Boundary Receiver', age: 25, birthday: '2001-09-06', college: 'TCU', height: 76, weight: 215, experience_years: 4, clutch_factor: 80, draftYear: 2023, draftTeam: 'LAC', draftRound: 1, draftPick: 21, spd: 91, acc: 92, agi: 87, str: 78, awr: 79, sta: 90, inj: 89, cat: 79, rte: 80, catchingTraffic: 78, spectacularCatch: 84, release: 80, jump: 91, juke: 83, breakTackle: 86, stiffArm: 84, elusiveness: 82, changeOfDirection: 86, ballCarrying: 82, bsv: 80, skinTone: 2, faceIdx: 3, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 78, releaseAggression: 82, separationSeeking: 83, deepRouteFrequency: 87, intermediateRouteFrequency: 82, shortRouteFrequency: 78, sidelineRoutePreference: 84, middleFieldRoutePreference: 78, contestedCatchFrequency: 79, spectacularCatchAttempts: 83, possessionCatchPreference: 72, aggressiveCatchAttempts: 85, backShoulderPreference: 78, jumpBallPreference: 86, yardsAfterCatchAggression: 91, tackleBreaking: 87, openFieldJukeFrequency: 80, openFieldSpeedPreference: 88, getOutOfBoundsPreference: 45, blockingEffort: 78, blockingAggression: 76, decoyRouteFrequency: 40, returnUsagePreference: 15 } }, potential: 85, contract: { totalValue: 14.18, incentiveCap: 14.18, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 14.18, annualBreakdown: [ { year: 2026, cash: 3.87 } ] }, awards: []
      },
      // Real Player: Tre' Harris (Physical Contested-Catch & Boundary Red-Zone Weapon out of Ole Miss)
      { num: 80, name: 'Trevor Halstead', pos: 'WR', ovr: 80, arch: 'Possession', role: 'Starting Boundary Target', age: 24, birthday: '2002-02-28', college: 'Ole Miss', height: 75, weight: 210, experience_years: 2, clutch_factor: 83, draftYear: 2025, draftTeam: 'LAC', draftRound: 2, draftPick: 55, spd: 89, acc: 90, agi: 86, str: 79, awr: 81, sta: 90, inj: 89, cat: 85, rte: 82, catchingTraffic: 88, spectacularCatch: 87, release: 83, jump: 89, juke: 76, breakTackle: 83, stiffArm: 80, elusiveness: 75, changeOfDirection: 84, ballCarrying: 81, bsv: 79, skinTone: 2, faceIdx: 4, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 82, releaseAggression: 85, separationSeeking: 82, deepRouteFrequency: 82, intermediateRouteFrequency: 87, shortRouteFrequency: 74, sidelineRoutePreference: 88, middleFieldRoutePreference: 74, contestedCatchFrequency: 91, spectacularCatchAttempts: 87, possessionCatchPreference: 84, aggressiveCatchAttempts: 90, backShoulderPreference: 88, jumpBallPreference: 89, yardsAfterCatchAggression: 83, tackleBreaking: 84, openFieldJukeFrequency: 70, openFieldSpeedPreference: 78, getOutOfBoundsPreference: 58, blockingEffort: 84, blockingAggression: 82, decoyRouteFrequency: 35, returnUsagePreference: 10 } }, potential: 87, contract: { totalValue: 6.72, incentiveCap: 7.1, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 3.3, annualBreakdown: [ { year: 2026, cash: 1.38 }, { year: 2027, cash: 1.58 }, { year: 2028, cash: 1.78 } ] }, awards: []
      },
      // Real Player: Derius Davis (Elite All-Pro Return Specialist & Jet-Sweep Speed Gadget)
      { num: 12, name: 'Damon Dalton', pos: 'WR', ovr: 76, arch: 'Slot Specialist', role: 'Kick/Punt Returner & Gadget Slot', age: 26, birthday: '2000-09-11', college: 'TCU', height: 68, weight: 165, experience_years: 4, clutch_factor: 80, draftYear: 2023, draftTeam: 'LAC', draftRound: 4, draftPick: 125, spd: 96, acc: 97, agi: 95, str: 48, awr: 78, sta: 89, inj: 90, cat: 76, rte: 75, catchingTraffic: 66, spectacularCatch: 72, release: 73, jump: 79, juke: 93, breakTackle: 64, elusiveness: 95, changeOfDirection: 96, ballCarrying: 80, bsv: 86, skinTone: 2, faceIdx: 7, hairIdx: 1, hairColor: 'black', tendencies: { WR: { routePrecision: 75, releaseAggression: 74, separationSeeking: 86, deepRouteFrequency: 76, intermediateRouteFrequency: 70, shortRouteFrequency: 94, sidelineRoutePreference: 72, middleFieldRoutePreference: 86, contestedCatchFrequency: 60, spectacularCatchAttempts: 68, possessionCatchPreference: 80, aggressiveCatchAttempts: 62, backShoulderPreference: 64, jumpBallPreference: 52, yardsAfterCatchAggression: 95, tackleBreaking: 62, openFieldJukeFrequency: 95, openFieldSpeedPreference: 96, getOutOfBoundsPreference: 55, blockingEffort: 70, blockingAggression: 66, decoyRouteFrequency: 55, returnUsagePreference: 98 } }, potential: 78, contract: { totalValue: 4.58, incentiveCap: 4.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.74, annualBreakdown: [ { year: 2026, cash: 1.15 } ] }, awards: [ { icon: "🏆", label: "ALL-PRO RETURNER", desc: "Second-Team All-Pro Punt Return Specialist", year: 2023 } ]
      },
      // Real Player: KeAndre Lambert-Smith (Smooth Vertical Field-Stretcher out of Auburn)
      { num: 84, name: 'Kameron Langford', pos: 'WR', ovr: 75, arch: 'Deep Threat', role: 'Rotational Deep Threat', age: 25, birthday: '2001-11-04', college: 'Auburn', height: 73, weight: 188, experience_years: 2, clutch_factor: 76, draftYear: 2025, draftTeam: 'LAC', draftRound: 5, draftPick: 158, spd: 93, acc: 93, agi: 89, str: 60, awr: 75, sta: 88, inj: 90, cat: 77, rte: 76, catchingTraffic: 73, spectacularCatch: 79, release: 75, jump: 86, juke: 82, breakTackle: 70, elusiveness: 84, changeOfDirection: 88, ballCarrying: 76, bsv: 75, skinTone: 2, faceIdx: 9, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 76, releaseAggression: 78, separationSeeking: 84, deepRouteFrequency: 90, intermediateRouteFrequency: 78, shortRouteFrequency: 70, sidelineRoutePreference: 86, middleFieldRoutePreference: 70, contestedCatchFrequency: 74, spectacularCatchAttempts: 78, possessionCatchPreference: 75, aggressiveCatchAttempts: 80, backShoulderPreference: 78, jumpBallPreference: 78, yardsAfterCatchAggression: 82, tackleBreaking: 68, openFieldJukeFrequency: 80, openFieldSpeedPreference: 91, getOutOfBoundsPreference: 62, blockingEffort: 76, blockingAggression: 72, decoyRouteFrequency: 48, returnUsagePreference: 40 } }, potential: 81, contract: { totalValue: 4.32, incentiveCap: 4.58, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.36, annualBreakdown: [ { year: 2026, cash: 1.02 }, { year: 2027, cash: 1.09 }, { year: 2028, cash: 1.16 } ] }, awards: []
      },
      // Real Player: Brenen Thompson (2026 Rookie Blazing Track-Speed Deep Burner out of Mississippi State)
      { num: 82, name: 'Bryce Thornton', pos: 'WR', ovr: 73, arch: 'Deep Threat', role: 'Rookie Speed & Return Depth', age: 23, birthday: '2003-10-14', college: 'Mississippi State', height: 69, weight: 170, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'LAC', draftRound: 5, draftPick: 162, spd: 96, acc: 96, agi: 92, str: 50, awr: 71, sta: 88, inj: 89, cat: 74, rte: 73, catchingTraffic: 65, spectacularCatch: 74, release: 71, jump: 81, juke: 88, breakTackle: 62, elusiveness: 90, changeOfDirection: 92, ballCarrying: 75, bsv: 78, skinTone: 2, faceIdx: 12, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 72, releaseAggression: 74, separationSeeking: 84, deepRouteFrequency: 93, intermediateRouteFrequency: 72, shortRouteFrequency: 74, sidelineRoutePreference: 82, middleFieldRoutePreference: 74, contestedCatchFrequency: 60, spectacularCatchAttempts: 72, possessionCatchPreference: 72, aggressiveCatchAttempts: 74, backShoulderPreference: 68, jumpBallPreference: 64, yardsAfterCatchAggression: 89, tackleBreaking: 60, openFieldJukeFrequency: 88, openFieldSpeedPreference: 95, getOutOfBoundsPreference: 58, blockingEffort: 68, blockingAggression: 64, decoyRouteFrequency: 55, returnUsagePreference: 86 } }, potential: 81, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.96 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.08 }, { year: 2029, cash: 1.12 } ] }, awards: []
      },
      // ==================== TIGHT ENDS ====================
      // Real Player: David Njoku (Explosive Athletic Seam Threat & YAC Weapon)
      { num: 85, name: 'Damon Navarro', pos: 'TE', ovr: 87, arch: 'Vertical Threat', role: 'Franchise Starting TE', age: 30, birthday: '1996-07-10', college: 'Miami', height: 76, weight: 246, experience_years: 10, clutch_factor: 88, draftYear: 2017, draftTeam: 'CLE', draftRound: 1, draftPick: 29, spd: 86, acc: 89, agi: 85, str: 83, awr: 87, sta: 91, inj: 88, cat: 87, rte: 84, catchingTraffic: 88, spectacularCatch: 91, release: 83, jump: 92, juke: 80, breakTackle: 88, stiffArm: 86, elusiveness: 78, changeOfDirection: 84, ballCarrying: 85, bsv: 82, blk: 76, leadBlocking: 71, impactBlocking: 78, pbp: 73, rbp: 77, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { TE: { routeRunningFrequency: 90, seamRouteFrequency: 92, shortRouteFrequency: 84, deepRouteFrequency: 82, contestedCatchFrequency: 90, redZoneTargetPreference: 92, checkdownAvailability: 84, yardsAfterCatchAggression: 93, inlineBlockingPreference: 66, runBlockingAggression: 72, passBlockingPreference: 68, pullingBlockFrequency: 58, secondLevelBlocking: 70, thirdDownTargetPreference: 88, playActionTargetPreference: 90 } }, potential: 87, contract: { totalValue: 54.75, incentiveCap: 56.75, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 28.0, annualBreakdown: [ { year: 2026, cash: 14.5 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×1", desc: "Pro Bowl Athletic Tight End Anchor", year: 2023 } ]
      },
      // Real Player: Charlie Kolar (Sure-Handed Inline Blocker & Red-Zone Seam Target)
      { num: 88, name: 'Caleb Kensington', pos: 'TE', ovr: 79, arch: 'Inline Blocker', role: 'Starting Inline Tight End', age: 27, birthday: '1999-02-10', college: 'Iowa State', height: 78, weight: 257, experience_years: 5, clutch_factor: 81, draftYear: 2022, draftTeam: 'BAL', draftRound: 4, draftPick: 128, spd: 80, acc: 83, agi: 78, str: 84, awr: 83, sta: 90, inj: 90, cat: 81, rte: 77, catchingTraffic: 83, spectacularCatch: 79, release: 74, jump: 85, juke: 68, breakTackle: 77, elusiveness: 65, changeOfDirection: 76, ballCarrying: 79, bsv: 77, blk: 83, leadBlocking: 81, impactBlocking: 82, pbp: 78, rbp: 84, skinTone: 0, faceIdx: 4, hairIdx: 2, hairColor: 'brown', tendencies: { TE: { routeRunningFrequency: 74, seamRouteFrequency: 78, shortRouteFrequency: 82, deepRouteFrequency: 58, contestedCatchFrequency: 83, redZoneTargetPreference: 84, checkdownAvailability: 85, yardsAfterCatchAggression: 72, inlineBlockingPreference: 88, runBlockingAggression: 89, passBlockingPreference: 84, pullingBlockFrequency: 78, secondLevelBlocking: 85, thirdDownTargetPreference: 80, playActionTargetPreference: 86 } }, potential: 82, contract: { totalValue: 16.5, incentiveCap: 18.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 8.5, annualBreakdown: [ { year: 2026, cash: 5.5 }, { year: 2027, cash: 5.5 } ] }, awards: []
      },

      // ==================== LEFT TACKLES (LT) ====================
      // Real Player: Rashawn Slater (Elite All-Pro Blindside Franchise Anchor)
      { num: 70, name: 'Roderick Sterling', pos: 'LT', ovr: 93, arch: 'Pass Protector', role: 'Franchise Left Tackle', age: 27, birthday: '1999-03-02', college: 'Northwestern', height: 76, weight: 315, experience_years: 6, clutch_factor: 93, draftYear: 2021, draftTeam: 'LAC', draftRound: 1, draftPick: 13, spd: 73, acc: 80, agi: 79, str: 93, awr: 95, sta: 95, inj: 91, blk: 94, leadBlocking: 89, impactBlocking: 90, pbp: 96, rbp: 90, pbf: 95, rbf: 88, tendencies: { OL: { passProtectionAggression: 94, anchorPreference: 93, recoveryEffort: 95, pocketProtectionAwareness: 96, stuntRecognition: 94, runBlockingAggression: 88, driveBlockingPreference: 86, reachBlockingPreference: 92, pullBlockingFrequency: 74, secondLevelBlocking: 89, backsideBlocking: 90, powerBlockingPreference: 88, finesseBlockingPreference: 94, doubleTeamFrequency: 84, chipBlockFrequency: 70, penaltyRisk: 22 } }, potential: 95, contract: { totalValue: 112.0, incentiveCap: 116.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 75.0, annualBreakdown: [ { year: 2026, cash: 26.0 }, { year: 2027, cash: 27.5 }, { year: 2028, cash: 29.0 }, { year: 2029, cash: 29.5 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "Multi-Time All-Pro & Pro Bowl Blindside Anchor", year: 2024 } ]
      },
      // Real Player: Joe Alt (Generational Young Franchise Tackle Anchor out of Notre Dame)
      { num: 76, name: 'Julian Aldridge', pos: 'LT', ovr: 91, arch: 'Pass Protector', role: 'Starting Bookend Tackle', age: 23, birthday: '2003-02-28', college: 'Notre Dame', height: 80, weight: 322, experience_years: 3, clutch_factor: 91, draftYear: 2024, draftTeam: 'LAC', draftRound: 1, draftPick: 5, spd: 71, acc: 78, agi: 76, str: 94, awr: 92, sta: 95, inj: 94, blk: 92, leadBlocking: 88, impactBlocking: 90, pbp: 94, rbp: 89, pbf: 93, rbf: 87, tendencies: { OL: { passProtectionAggression: 92, anchorPreference: 94, recoveryEffort: 93, pocketProtectionAwareness: 93, stuntRecognition: 91, runBlockingAggression: 89, driveBlockingPreference: 88, reachBlockingPreference: 89, pullBlockingFrequency: 68, secondLevelBlocking: 88, backsideBlocking: 89, powerBlockingPreference: 90, finesseBlockingPreference: 91, doubleTeamFrequency: 85, chipBlockFrequency: 68, penaltyRisk: 24 } }, potential: 96, contract: { totalValue: 33.2, incentiveCap: 33.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 33.2, annualBreakdown: [ { year: 2026, cash: 7.55 }, { year: 2027, cash: 9.05 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×2", desc: "Back-to-Back Pro Bowl Bookend Tackle", year: 2025 } ]
      },
      // Real Player: Trey Pipkins III (Experienced Veteran Swing Tackle & Guard Utility)
      { num: 79, name: 'Trevor Paxton', pos: 'LT', ovr: 76, arch: 'Pass Protector', role: 'Swing Tackle Depth', age: 30, birthday: '1996-09-05', college: 'Sioux Falls', height: 78, weight: 307, experience_years: 8, clutch_factor: 76, draftYear: 2019, draftTeam: 'LAC', draftRound: 3, draftPick: 91, spd: 65, acc: 72, agi: 69, str: 87, awr: 80, sta: 88, inj: 89, blk: 77, leadBlocking: 73, impactBlocking: 76, pbp: 79, rbp: 74, pbf: 78, rbf: 72, tendencies: { OL: { passProtectionAggression: 78, anchorPreference: 76, recoveryEffort: 77, pocketProtectionAwareness: 80, stuntRecognition: 78, runBlockingAggression: 74, driveBlockingPreference: 74, reachBlockingPreference: 72, pullBlockingFrequency: 56, secondLevelBlocking: 72, backsideBlocking: 74, powerBlockingPreference: 76, finesseBlockingPreference: 75, doubleTeamFrequency: 76, chipBlockFrequency: 64, penaltyRisk: 45 } }, potential: 76, contract: { totalValue: 21.75, incentiveCap: 23.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 11.5, annualBreakdown: [ { year: 2026, cash: 7.25 } ] }, awards: []
      },

      // ==================== LEFT GUARDS (LG) ====================
      // Real Player: Logan Taylor (2026 Rookie Physical Interior Run Blocker out of Boston College)
      { num: 65, name: 'Landon Thornton', pos: 'LG', ovr: 75, arch: 'Run Blocker', role: 'Starting Left Guard', age: 23, birthday: '2003-04-14', college: 'Boston College', height: 77, weight: 305, experience_years: 0, clutch_factor: 76, draftYear: 2026, draftTeam: 'LAC', draftRound: 3, draftPick: 86, spd: 64, acc: 71, agi: 68, str: 89, awr: 74, sta: 89, inj: 92, blk: 77, leadBlocking: 80, impactBlocking: 79, pbp: 74, rbp: 79, pbf: 72, rbf: 77, tendencies: { OL: { passProtectionAggression: 75, anchorPreference: 78, recoveryEffort: 76, pocketProtectionAwareness: 74, stuntRecognition: 73, runBlockingAggression: 84, driveBlockingPreference: 85, reachBlockingPreference: 76, pullBlockingFrequency: 72, secondLevelBlocking: 78, backsideBlocking: 77, powerBlockingPreference: 85, finesseBlockingPreference: 70, doubleTeamFrequency: 82, chipBlockFrequency: 64, penaltyRisk: 44 } }, potential: 84, contract: { totalValue: 5.55, incentiveCap: 5.9, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.4, annualBreakdown: [ { year: 2026, cash: 1.12 }, { year: 2027, cash: 1.3 }, { year: 2028, cash: 1.48 }, { year: 2029, cash: 1.65 } ] }, awards: []
      },
      // Real Player: Kayode Awosika (Versatile Downhill Interior Guard Swing Depth)
      { num: 74, name: 'Kameron Archer', pos: 'LG', ovr: 74, arch: 'Power Block', role: 'Starting RG / Swing Guard Depth', age: 27, birthday: '1998-10-27', college: 'Buffalo', height: 75, weight: 315, experience_years: 6, clutch_factor: 75, draftYear: 2021, draftTeam: 'PHI', draftRound: 7, draftPick: 256, spd: 61, acc: 68, agi: 65, str: 89, awr: 77, sta: 87, inj: 90, blk: 75, leadBlocking: 78, impactBlocking: 77, pbp: 73, rbp: 77, pbf: 71, rbf: 75, tendencies: { OL: { passProtectionAggression: 74, anchorPreference: 79, recoveryEffort: 73, pocketProtectionAwareness: 76, stuntRecognition: 75, runBlockingAggression: 82, driveBlockingPreference: 84, reachBlockingPreference: 70, pullBlockingFrequency: 64, secondLevelBlocking: 73, backsideBlocking: 75, powerBlockingPreference: 85, finesseBlockingPreference: 66, doubleTeamFrequency: 83, chipBlockFrequency: 62, penaltyRisk: 46 } }, potential: 76, contract: { totalValue: 3.2, incentiveCap: 3.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.1, annualBreakdown: [ { year: 2026, cash: 3.2 } ] }, awards: []
      },
      // ==================== CENTERS (C) ====================
      // Real Player: Jake Slaughter (2026 Rookie All-American Intelligent Pivot out of Florida)
      { num: 66, name: 'Julian Sheppard', pos: 'C', ovr: 78, arch: 'Athletic', role: 'Starting Center', age: 23, birthday: '2003-01-19', college: 'Florida', height: 76, weight: 308, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'LAC', draftRound: 2, draftPick: 54, spd: 67, acc: 74, agi: 72, str: 89, awr: 82, sta: 92, inj: 93, blk: 80, leadBlocking: 82, impactBlocking: 80, pbp: 79, rbp: 81, pbf: 78, rbf: 79, tendencies: { OL: { passProtectionAggression: 80, anchorPreference: 82, recoveryEffort: 81, pocketProtectionAwareness: 85, stuntRecognition: 86, runBlockingAggression: 84, driveBlockingPreference: 82, reachBlockingPreference: 83, pullBlockingFrequency: 74, secondLevelBlocking: 84, backsideBlocking: 82, powerBlockingPreference: 82, finesseBlockingPreference: 80, doubleTeamFrequency: 86, chipBlockFrequency: 72, penaltyRisk: 32 } }, potential: 88, contract: { totalValue: 6.75, incentiveCap: 7.15, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 3.35, annualBreakdown: [ { year: 2026, cash: 1.4 }, { year: 2027, cash: 1.6 }, { year: 2028, cash: 1.78 }, { year: 2029, cash: 1.97 } ] }, awards: []
      },
      // Real Player: Jacob Spomer (2026 Rookie Tough Interior Pivot Depth out of Kansas State)
      { num: 62, name: 'Jarek Stafford', pos: 'C', ovr: 71, arch: 'Run Blocker', role: 'Interior Line Reserve', age: 23, birthday: '2003-06-08', college: 'Kansas State', height: 75, weight: 302, experience_years: 0, clutch_factor: 71, draftYear: 2026, draftTeam: 'LAC', draftRound: 6, draftPick: 194, spd: 62, acc: 68, agi: 66, str: 86, awr: 72, sta: 86, inj: 91, blk: 72, leadBlocking: 74, impactBlocking: 73, pbp: 70, rbp: 74, pbf: 68, rbf: 72, tendencies: { OL: { passProtectionAggression: 72, anchorPreference: 74, recoveryEffort: 72, pocketProtectionAwareness: 74, stuntRecognition: 73, runBlockingAggression: 78, driveBlockingPreference: 78, reachBlockingPreference: 72, pullBlockingFrequency: 64, secondLevelBlocking: 73, backsideBlocking: 74, powerBlockingPreference: 79, finesseBlockingPreference: 68, doubleTeamFrequency: 80, chipBlockFrequency: 65, penaltyRisk: 45 } }, potential: 79, contract: { totalValue: 4.15, incentiveCap: 4.35, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.06 }, { year: 2029, cash: 1.12 } ] }, awards: []
      },
      // ==================== RIGHT GUARDS (RG) ====================
      // Real Player: Cole Strange (Athletic Pull-Blocking Interior Guard)
      { num: 69, name: 'Caleb Stafford', pos: 'RG', ovr: 77, arch: 'Athletic', role: 'Co-Starter / Interior Guard Depth', age: 28, birthday: '1998-07-31', college: 'Chattanooga', height: 77, weight: 307, experience_years: 5, clutch_factor: 76, draftYear: 2022, draftTeam: 'NE', draftRound: 1, draftPick: 29, spd: 68, acc: 75, agi: 73, str: 86, awr: 79, sta: 87, inj: 83, blk: 78, leadBlocking: 82, impactBlocking: 78, pbp: 76, rbp: 79, pbf: 75, rbf: 78, tendencies: { OL: { passProtectionAggression: 75, anchorPreference: 72, recoveryEffort: 79, pocketProtectionAwareness: 78, stuntRecognition: 77, runBlockingAggression: 84, driveBlockingPreference: 78, reachBlockingPreference: 85, pullBlockingFrequency: 88, secondLevelBlocking: 85, backsideBlocking: 81, powerBlockingPreference: 76, finesseBlockingPreference: 84, doubleTeamFrequency: 80, chipBlockFrequency: 65, penaltyRisk: 44 } }, potential: 79, contract: { totalValue: 4.5, incentiveCap: 5.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.0, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: []
      },
      // ==================== RIGHT TACKLES (RT) ====================
      // Real Player: Travis Burke (2026 Rookie Developmental Power Tackle out of Memphis)
      { num: 72, name: 'Tyson Bellamy', pos: 'RT', ovr: 73, arch: 'Power Block', role: 'Starting Right Tackle / Swing Depth', age: 23, birthday: '2003-05-19', college: 'Memphis', height: 78, weight: 315, experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'LAC', draftRound: 4, draftPick: 122, spd: 62, acc: 69, agi: 66, str: 89, awr: 71, sta: 88, inj: 91, blk: 74, leadBlocking: 76, impactBlocking: 76, pbp: 72, rbp: 76, pbf: 70, rbf: 74, tendencies: { OL: { passProtectionAggression: 73, anchorPreference: 78, recoveryEffort: 71, pocketProtectionAwareness: 72, stuntRecognition: 70, runBlockingAggression: 80, driveBlockingPreference: 82, reachBlockingPreference: 70, pullBlockingFrequency: 56, secondLevelBlocking: 72, backsideBlocking: 74, powerBlockingPreference: 83, finesseBlockingPreference: 66, doubleTeamFrequency: 78, chipBlockFrequency: 62, penaltyRisk: 48 } }, potential: 82, contract: { totalValue: 4.45, incentiveCap: 4.75, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.48, annualBreakdown: [ { year: 2026, cash: 0.99 }, { year: 2027, cash: 1.07 }, { year: 2028, cash: 1.15 }, { year: 2029, cash: 1.24 } ] }, awards: []
      },
      // Real Player: Alex Harkey (2026 Rookie Physical Run-Blocking Tackle out of Oregon)
      { num: 78, name: 'Austin Holloway', pos: 'RT', ovr: 72, arch: 'Run Blocker', role: 'Reserve Right Tackle Depth', age: 23, birthday: '2003-03-11', college: 'Oregon', height: 78, weight: 325, experience_years: 0, clutch_factor: 71, draftYear: 2026, draftTeam: 'LAC', draftRound: 5, draftPick: 159, spd: 60, acc: 67, agi: 64, str: 90, awr: 70, sta: 87, inj: 91, blk: 73, leadBlocking: 76, impactBlocking: 75, pbp: 70, rbp: 76, pbf: 68, rbf: 74, tendencies: { OL: { passProtectionAggression: 71, anchorPreference: 79, recoveryEffort: 69, pocketProtectionAwareness: 70, stuntRecognition: 69, runBlockingAggression: 82, driveBlockingPreference: 84, reachBlockingPreference: 68, pullBlockingFrequency: 54, secondLevelBlocking: 71, backsideBlocking: 73, powerBlockingPreference: 85, finesseBlockingPreference: 64, doubleTeamFrequency: 80, chipBlockFrequency: 60, penaltyRisk: 49 } }, potential: 80, contract: { totalValue: 4.22, incentiveCap: 4.45, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 0.96 }, { year: 2027, cash: 1.03 }, { year: 2028, cash: 1.09 }, { year: 2029, cash: 1.14 } ] }, awards: []
      },
      // ==================== OUTSIDE LINEBACKERS / EDGE ====================
      // Real Player: Khalil Mack (Future Hall-of-Fame Power & Technical Edge Anchor)
      { num: 52, name: 'Kameron Maddox', pos: 'LE', ovr: 91, arch: 'Power Rusher', role: 'Starter', age: 35, birthday: '1991-02-22', college: 'Buffalo', height: 75, weight: 269, experience_years: 13, clutch_factor: 94, draftYear: 2014, draftTeam: 'OAK', draftRound: 1, draftPick: 5, spd: 81, acc: 87, agi: 84, str: 93, awr: 96, sta: 91, inj: 91, playRecognition: 96, tak: 90, psr: 91, cov: 58, hitPower: 91, zoneCoverage: 60, manCoverage: 42, press: 22, powerMoves: 95, finesseMoves: 87, tendencies: { EDGE: { passRushAggression: 92, speedRushPreference: 76, powerRushPreference: 96, finesseMovePreference: 84, technicalRushPreference: 95, insideCounterFrequency: 88, outsideRushFrequency: 90, stuntRushFrequency: 84, bullRushFrequency: 96, swimMoveFrequency: 78, handSwipeFrequency: 92, speedBendFrequency: 74, gapPenetrationPreference: 88, twoGapDiscipline: 85, edgeContainDiscipline: 95, insideRunDiscipline: 92, tackleAggression: 92, backfieldDisruption: 93, snapJumpFrequency: 82, offensiveFormationAwareness: 96, quarterbackContainDiscipline: 93 } }, potential: 91, contract: { totalValue: 18.0, incentiveCap: 20.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 18.0, annualBreakdown: [ { year: 2026, cash: 18.0 } ] }, awards: [ { icon: "🏆", label: "DEFENSIVE PLAYER OF THE YEAR", desc: "2016 NFL DPOY & Multi-Time First-Team All-Pro Legend", year: 2016 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×9", desc: "Nine-Time Pro Bowl Franchise Edge Anchor", year: 2024 } ]
      },
      // Real Player: Tuli Tuipulotu (Relentless High-Motor Starting Edge & Interior Disruptor)
      { num: 45, name: 'Titan Taumalolo', pos: 'RE', ovr: 85, arch: 'Power Rusher', role: 'Starter', age: 24, birthday: '2002-09-03', college: 'USC', height: 75, weight: 266, experience_years: 4, clutch_factor: 85, draftYear: 2023, draftTeam: 'LAC', draftRound: 2, draftPick: 54, spd: 82, acc: 87, agi: 83, str: 87, awr: 86, sta: 93, inj: 84, playRecognition: 86, tak: 85, psr: 84, cov: 48, hitPower: 84, zoneCoverage: 46, manCoverage: 32, press: 18, powerMoves: 86, finesseMoves: 80, tendencies: { EDGE: { passRushAggression: 89, speedRushPreference: 74, powerRushPreference: 88, finesseMovePreference: 78, technicalRushPreference: 85, insideCounterFrequency: 84, outsideRushFrequency: 86, stuntRushFrequency: 86, bullRushFrequency: 87, swimMoveFrequency: 74, handSwipeFrequency: 83, speedBendFrequency: 72, gapPenetrationPreference: 86, twoGapDiscipline: 76, edgeContainDiscipline: 90, insideRunDiscipline: 87, tackleAggression: 88, backfieldDisruption: 86, snapJumpFrequency: 78, offensiveFormationAwareness: 85, quarterbackContainDiscipline: 88 } }, potential: 89, contract: { totalValue: 6.55, incentiveCap: 6.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 3.8, annualBreakdown: [ { year: 2026, cash: 1.82 } ] }, awards: []
      },
      // Real Player: Akheem Mesidor (2026 First-Round Rookie Versatile Outside/Inside Disruptor out of Miami)
      { num: 91, name: 'Ashton Mercer', pos: 'LE', ovr: 80, arch: 'Pass Rusher', role: 'Primary Rotational Backup', age: 25, birthday: '2001-04-05', college: 'Miami', height: 75, weight: 280, experience_years: 0, clutch_factor: 81, draftYear: 2026, draftTeam: 'LAC', draftRound: 1, draftPick: 22, spd: 80, acc: 86, agi: 81, str: 88, awr: 78, sta: 89, inj: 83, playRecognition: 79, tak: 81, psr: 81, cov: 42, hitPower: 83, zoneCoverage: 40, manCoverage: 28, press: 16, powerMoves: 83, finesseMoves: 78, tendencies: { EDGE: { passRushAggression: 88, speedRushPreference: 70, powerRushPreference: 87, finesseMovePreference: 77, technicalRushPreference: 82, insideCounterFrequency: 88, outsideRushFrequency: 80, stuntRushFrequency: 89, bullRushFrequency: 86, swimMoveFrequency: 76, handSwipeFrequency: 81, speedBendFrequency: 66, gapPenetrationPreference: 88, twoGapDiscipline: 74, edgeContainDiscipline: 82, insideRunDiscipline: 85, tackleAggression: 84, backfieldDisruption: 85, snapJumpFrequency: 78, offensiveFormationAwareness: 78, quarterbackContainDiscipline: 80 } }, potential: 88, contract: { totalValue: 16.05, incentiveCap: 16.05, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 16.05, annualBreakdown: [ { year: 2026, cash: 2.92 }, { year: 2027, cash: 3.65 }, { year: 2028, cash: 4.38 }, { year: 2029, cash: 5.1 } ] }, awards: []
      },
      // Real Player: Caleb Murphy (High-Motor Rotational Speed Rusher & Core Special Teamer)
      { num: 58, name: 'Cole Manning', pos: 'RE', ovr: 74, arch: 'Speed Rusher', role: 'Rotational Backup', age: 26, birthday: '1999-12-15', college: 'Ferris State', height: 75, weight: 254, experience_years: 4, clutch_factor: 75, draftYear: 2023, draftTeam: 'TEN', draftRound: 7, draftPick: 256, spd: 84, acc: 88, agi: 84, str: 78, awr: 76, sta: 89, inj: 91, playRecognition: 76, tak: 75, psr: 75, cov: 45, hitPower: 78, zoneCoverage: 44, manCoverage: 30, press: 16, powerMoves: 72, finesseMoves: 78, tendencies: { EDGE: { passRushAggression: 85, speedRushPreference: 84, powerRushPreference: 68, finesseMovePreference: 80, technicalRushPreference: 77, insideCounterFrequency: 72, outsideRushFrequency: 86, stuntRushFrequency: 76, bullRushFrequency: 66, swimMoveFrequency: 74, handSwipeFrequency: 79, speedBendFrequency: 82, gapPenetrationPreference: 78, twoGapDiscipline: 58, edgeContainDiscipline: 78, insideRunDiscipline: 72, tackleAggression: 82, backfieldDisruption: 78, snapJumpFrequency: 80, offensiveFormationAwareness: 75, quarterbackContainDiscipline: 78 } }, potential: 78, contract: { totalValue: 2.2, incentiveCap: 2.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: []
      },
      // Real Player: Bud Dupree (Seasoned Veteran Reserve Power Rusher)
      { num: 48, name: 'Barrett Donovan', pos: 'LE', ovr: 74, arch: 'Power Rusher', role: 'Reserve / Backup', age: 33, birthday: '1993-02-12', college: 'Kentucky', height: 76, weight: 269, experience_years: 12, clutch_factor: 78, draftYear: 2015, draftTeam: 'PIT', draftRound: 1, draftPick: 22, spd: 79, acc: 83, agi: 77, str: 84, awr: 82, sta: 82, inj: 84, playRecognition: 82, tak: 76, psr: 74, cov: 46, hitPower: 80, zoneCoverage: 45, manCoverage: 30, press: 16, powerMoves: 78, finesseMoves: 70, tendencies: { EDGE: { passRushAggression: 76, speedRushPreference: 66, powerRushPreference: 82, finesseMovePreference: 66, technicalRushPreference: 76, insideCounterFrequency: 70, outsideRushFrequency: 78, stuntRushFrequency: 72, bullRushFrequency: 81, swimMoveFrequency: 64, handSwipeFrequency: 74, speedBendFrequency: 60, gapPenetrationPreference: 74, twoGapDiscipline: 68, edgeContainDiscipline: 82, insideRunDiscipline: 78, tackleAggression: 79, backfieldDisruption: 74, snapJumpFrequency: 68, offensiveFormationAwareness: 82, quarterbackContainDiscipline: 80 } }, potential: 74, contract: { totalValue: 3.0, incentiveCap: 4.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 3.0 } ] }, awards: []
      },
            // ==================== DEFENSIVE LINE (DT / DE) ====================
      // Real Player: Dalvin Tomlinson (Veteran Two-Gap Nose Tackle & Interior Run-Wall Anchor)
      { num: 94, name: 'Damon Thornton', pos: 'DT', ovr: 82, arch: 'Run Wall', role: 'Starting Nose Tackle', age: 32, birthday: '1994-02-28', college: 'Alabama', height: 75, weight: 325, experience_years: 10, clutch_factor: 83, draftYear: 2017, draftTeam: 'NYG', draftRound: 2, draftPick: 55, spd: 61, acc: 72, agi: 65, str: 94, awr: 88, sta: 88, inj: 91, playRecognition: 89, tak: 86, psr: 76, hitPower: 86, pbp: 84, rbp: 91, powerMoves: 85, finesseMoves: 58, tendencies: { DL: { passRushAggression: 75, speedRushPreference: 40, powerRushPreference: 93, finesseMovePreference: 54, technicalRushPreference: 84, insideCounterFrequency: 78, outsideRushFrequency: 36, stuntRushFrequency: 66, bullRushFrequency: 92, swimMoveFrequency: 56, handSwipeFrequency: 80, speedBendFrequency: 30, gapPenetrationPreference: 74, twoGapDiscipline: 95, edgeContainDiscipline: 60, insideRunDiscipline: 94, tackleAggression: 87, backfieldDisruption: 78, snapJumpFrequency: 66, offensiveFormationAwareness: 89, quarterbackContainDiscipline: 72 } }, potential: 82, contract: { totalValue: 29.0, incentiveCap: 31.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 16.0, annualBreakdown: [ { year: 2026, cash: 9.5 } ] }, awards: []
      },
      // Real Player: Teair Tart (Disruptive Interior Run-Stopper & Quick-Hand Nose Tackle)
      { num: 90, name: 'Trevor Tanner', pos: 'DT', ovr: 80, arch: 'Run Wall', role: 'Starting Defensive Tackle', age: 29, birthday: '1997-02-28', college: 'FIU', height: 74, weight: 304, experience_years: 7, clutch_factor: 81, draftYear: 2020, draftTeam: 'TEN', draftRound: 7, draftPick: 256, spd: 68, acc: 77, agi: 73, str: 91, awr: 83, sta: 87, inj: 88, playRecognition: 85, tak: 83, psr: 76, hitPower: 84, pbp: 79, rbp: 87, powerMoves: 82, finesseMoves: 68, tendencies: { DL: { passRushAggression: 80, speedRushPreference: 58, powerRushPreference: 87, finesseMovePreference: 66, technicalRushPreference: 81, insideCounterFrequency: 82, outsideRushFrequency: 48, stuntRushFrequency: 76, bullRushFrequency: 86, swimMoveFrequency: 68, handSwipeFrequency: 84, speedBendFrequency: 46, gapPenetrationPreference: 85, twoGapDiscipline: 84, edgeContainDiscipline: 64, insideRunDiscipline: 89, tackleAggression: 85, backfieldDisruption: 82, snapJumpFrequency: 78, offensiveFormationAwareness: 84, quarterbackContainDiscipline: 74 } }, potential: 80, contract: { totalValue: 12.0, incentiveCap: 13.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 6.0, annualBreakdown: [ { year: 2026, cash: 6.0 }, { year: 2027, cash: 6.0 } ] }, awards: []
      },
      // Real Player: Jamaree Caldwell (Explosive Low-Center-of-Gravity Nose Tackle out of Oregon)
      { num: 99, name: 'Julian Crawford', pos: 'DT', ovr: 78, arch: 'Run Wall', role: 'Rotational Nose Tackle', age: 25, birthday: '2000-09-21', college: 'Oregon', height: 73, weight: 342, experience_years: 2, clutch_factor: 78, draftYear: 2025, draftTeam: 'LAC', draftRound: 3, draftPick: 86, spd: 62, acc: 74, agi: 69, str: 93, awr: 77, sta: 88, inj: 91, playRecognition: 78, tak: 81, psr: 75, hitPower: 85, pbp: 81, rbp: 87, powerMoves: 83, finesseMoves: 62, tendencies: { DL: { passRushAggression: 81, speedRushPreference: 48, powerRushPreference: 91, finesseMovePreference: 60, technicalRushPreference: 76, insideCounterFrequency: 80, outsideRushFrequency: 42, stuntRushFrequency: 72, bullRushFrequency: 90, swimMoveFrequency: 62, handSwipeFrequency: 76, speedBendFrequency: 38, gapPenetrationPreference: 84, twoGapDiscipline: 88, edgeContainDiscipline: 60, insideRunDiscipline: 89, tackleAggression: 84, backfieldDisruption: 81, snapJumpFrequency: 76, offensiveFormationAwareness: 77, quarterbackContainDiscipline: 72 } }, potential: 85, contract: { totalValue: 6.15, incentiveCap: 6.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.55, annualBreakdown: [ { year: 2026, cash: 1.32 }, { year: 2027, cash: 1.52 }, { year: 2028, cash: 1.72 } ] }, awards: []
      },
      // Real Player: Justin Eboigbe (Physical Two-Gapping Defensive End / Tackle out of Alabama)
      { num: 92, name: 'Jarek Ellington', pos: 'DT', ovr: 76, arch: 'Run Wall', role: 'Rotational DE / DT', age: 25, birthday: '2001-03-19', college: 'Alabama', height: 76, weight: 292, experience_years: 3, clutch_factor: 76, draftYear: 2024, draftTeam: 'LAC', draftRound: 4, draftPick: 105, spd: 71, acc: 78, agi: 73, str: 88, awr: 78, sta: 89, inj: 90, playRecognition: 79, tak: 79, psr: 73, hitPower: 81, pbp: 75, rbp: 82, powerMoves: 79, finesseMoves: 66, tendencies: { DL: { passRushAggression: 76, speedRushPreference: 56, powerRushPreference: 85, finesseMovePreference: 64, technicalRushPreference: 79, insideCounterFrequency: 76, outsideRushFrequency: 64, stuntRushFrequency: 74, bullRushFrequency: 84, swimMoveFrequency: 64, handSwipeFrequency: 76, speedBendFrequency: 46, gapPenetrationPreference: 77, twoGapDiscipline: 86, edgeContainDiscipline: 80, insideRunDiscipline: 85, tackleAggression: 81, backfieldDisruption: 76, snapJumpFrequency: 68, offensiveFormationAwareness: 79, quarterbackContainDiscipline: 78 } }, potential: 82, contract: { totalValue: 4.88, incentiveCap: 5.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.86, annualBreakdown: [ { year: 2026, cash: 1.18 }, { year: 2027, cash: 1.32 } ] }, awards: []
      },
      // Real Player: Nick Barrett (Massive 330-lb Space-Eating Interior Depth out of South Carolina)
      { num: 95, name: 'Nathaniel Bradshaw', pos: 'DT', ovr: 72, arch: 'Run Wall', role: 'Reserve Nose Tackle Depth', age: 23, birthday: '2003-04-14', college: 'South Carolina', height: 75, weight: 330, experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'LAC', draftRound: 6, draftPick: 196, spd: 58, acc: 68, agi: 62, str: 91, awr: 72, sta: 85, inj: 91, playRecognition: 73, tak: 75, psr: 66, hitPower: 81, pbp: 74, rbp: 81, powerMoves: 75, finesseMoves: 48, tendencies: { DL: { passRushAggression: 66, speedRushPreference: 34, powerRushPreference: 89, finesseMovePreference: 44, technicalRushPreference: 70, insideCounterFrequency: 66, outsideRushFrequency: 32, stuntRushFrequency: 58, bullRushFrequency: 88, swimMoveFrequency: 44, handSwipeFrequency: 66, speedBendFrequency: 26, gapPenetrationPreference: 66, twoGapDiscipline: 90, edgeContainDiscipline: 54, insideRunDiscipline: 89, tackleAggression: 79, backfieldDisruption: 70, snapJumpFrequency: 58, offensiveFormationAwareness: 72, quarterbackContainDiscipline: 64 } }, potential: 79, contract: { totalValue: 4.15, incentiveCap: 4.35, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.06 }, { year: 2029, cash: 1.12 } ] }, awards: []
      },
            // ==================== INSIDE LINEBACKERS (MLB / LB) ====================
      // Real Player: Daiyan Henley (Starter - Left / Primary ILB - Sideline-to-Sideline Tackle Machine)
      { num: 0, name: 'Damon Holloway', pos: 'MLB', ovr: 86, arch: 'Field General', role: 'Starter (Left / Primary ILB)', age: 27, birthday: '1999-11-18', college: 'Washington State', height: 73, weight: 225, experience_years: 4, clutch_factor: 87, draftYear: 2023, draftTeam: 'LAC', draftRound: 3, draftPick: 85, spd: 89, acc: 91, agi: 89, str: 78, awr: 87, sta: 93, inj: 82, playRecognition: 88, tak: 90, psr: 76, cov: 84, hitPower: 85, zoneCoverage: 85, manCoverage: 78, press: 50, tendencies: { LB: { downhillAggression: 89, gapShootingFrequency: 86, tackleAggression: 92, runFitDiscipline: 86, blitzFrequency: 82, zoneCoveragePreference: 88, manCoveragePreference: 78, middleFieldAwareness: 89, runningBackCoveragePreference: 88, tightEndCoveragePreference: 83, quarterbackSpyFrequency: 86, routeRecognition: 87, playRecognition: 88, pursuitAggression: 94, bigHitFrequency: 84, forcedFumbleAttempts: 80, overcommitRisk: 42 } }, potential: 89, contract: { totalValue: 5.56, incentiveCap: 5.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.38, annualBreakdown: [ { year: 2026, cash: 1.54 } ] }, awards: []
      },
      // Real Player: Del'Shawn Phillips (Starter - Right / Secondary ILB - High-Motor Pursuit & Core Special Teamer)
      { num: 43, name: 'Derrick Prescott', pos: 'LB', ovr: 76, arch: 'Tackler Strategy', role: 'Starter (Right / Secondary ILB)', age: 30, birthday: '1996-10-09', college: 'Illinois', height: 74, weight: 230, experience_years: 7, clutch_factor: 78, draftYear: 2019, draftTeam: 'ATL', draftRound: 7, draftPick: 256, spd: 85, acc: 87, agi: 84, str: 78, awr: 80, sta: 91, inj: 91, playRecognition: 80, tak: 80, psr: 66, cov: 74, hitPower: 79, zoneCoverage: 76, manCoverage: 66, press: 42, tendencies: { LB: { downhillAggression: 84, gapShootingFrequency: 78, tackleAggression: 85, runFitDiscipline: 81, blitzFrequency: 68, zoneCoveragePreference: 78, manCoveragePreference: 64, middleFieldAwareness: 79, runningBackCoveragePreference: 77, tightEndCoveragePreference: 72, quarterbackSpyFrequency: 70, routeRecognition: 78, playRecognition: 80, pursuitAggression: 88, bigHitFrequency: 78, forcedFumbleAttempts: 72, overcommitRisk: 40 } }, potential: 76, contract: { totalValue: 2.5, incentiveCap: 3.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: []
      },
      // Real Player: Denzel Perryman (Backup - Right / Secondary ILB - Veteran Thumper & Downhill Run Enforcer)
      { num: 6, name: 'Dorian Paxton', pos: 'MLB', ovr: 79, arch: 'Run Stuffer', role: 'Backup (Right / Secondary ILB)', age: 33, birthday: '1992-12-05', college: 'Miami', height: 71, weight: 240, experience_years: 12, clutch_factor: 83, draftYear: 2015, draftTeam: 'SD', draftRound: 2, draftPick: 48, spd: 78, acc: 83, agi: 78, str: 86, awr: 88, sta: 85, inj: 81, playRecognition: 89, tak: 86, psr: 68, cov: 68, hitPower: 91, zoneCoverage: 70, manCoverage: 56, press: 35, tendencies: { LB: { downhillAggression: 94, gapShootingFrequency: 91, tackleAggression: 93, runFitDiscipline: 87, blitzFrequency: 74, zoneCoveragePreference: 72, manCoveragePreference: 54, middleFieldAwareness: 84, runningBackCoveragePreference: 68, tightEndCoveragePreference: 64, quarterbackSpyFrequency: 60, routeRecognition: 82, playRecognition: 89, pursuitAggression: 86, bigHitFrequency: 94, forcedFumbleAttempts: 86, overcommitRisk: 48 } }, potential: 79, contract: { totalValue: 3.5, incentiveCap: 4.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 3.5 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×1", desc: "Pro Bowl Downhill Run-Stuffing Linebacker", year: 2021 } ]
      },
      // Real Player: Troy Dye (Backup - Left / Primary ILB - Long-Limbed Coverage & Pursuit Linebacker)
      { num: 43, name: 'Trevor Davenport', pos: 'LB', ovr: 76, arch: 'Coverage LB', role: 'Backup (Left / Primary ILB)', age: 30, birthday: '1996-09-18', college: 'Oregon', height: 75, weight: 225, experience_years: 7, clutch_factor: 77, draftYear: 2020, draftTeam: 'MIN', draftRound: 4, draftPick: 132, spd: 86, acc: 88, agi: 85, str: 74, awr: 80, sta: 90, inj: 89, playRecognition: 80, tak: 78, psr: 64, cov: 78, hitPower: 75, zoneCoverage: 80, manCoverage: 72, press: 45, tendencies: { LB: { downhillAggression: 76, gapShootingFrequency: 72, tackleAggression: 80, runFitDiscipline: 80, blitzFrequency: 66, zoneCoveragePreference: 85, manCoveragePreference: 72, middleFieldAwareness: 82, runningBackCoveragePreference: 82, tightEndCoveragePreference: 79, quarterbackSpyFrequency: 74, routeRecognition: 81, playRecognition: 80, pursuitAggression: 86, bigHitFrequency: 72, forcedFumbleAttempts: 68, overcommitRisk: 38 } }, potential: 76, contract: { totalValue: 3.2, incentiveCap: 3.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 3.2 } ] }, awards: []
      },
      // Real Player: Marlowe Wax (Third+ ILB - Instinctive Blitz & Pursuit Linebacker out of Syracuse)
      { num: 48, name: 'Mason Whitaker', pos: 'LB', ovr: 73, arch: 'Blitz Threat', role: 'Third+ ILB', age: 24, birthday: '2002-05-14', college: 'Syracuse', height: 73, weight: 236, experience_years: 2, clutch_factor: 75, draftYear: 2025, draftTeam: 'LAC', draftRound: 6, draftPick: 196, spd: 84, acc: 87, agi: 83, str: 79, awr: 74, sta: 89, inj: 90, playRecognition: 75, tak: 77, psr: 74, cov: 70, hitPower: 80, zoneCoverage: 72, manCoverage: 62, press: 38, tendencies: { LB: { downhillAggression: 86, gapShootingFrequency: 84, tackleAggression: 83, runFitDiscipline: 75, blitzFrequency: 85, zoneCoveragePreference: 73, manCoveragePreference: 60, middleFieldAwareness: 74, runningBackCoveragePreference: 72, tightEndCoveragePreference: 68, quarterbackSpyFrequency: 68, routeRecognition: 73, playRecognition: 75, pursuitAggression: 85, bigHitFrequency: 80, forcedFumbleAttempts: 78, overcommitRisk: 50 } }, potential: 80, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.05 }, { year: 2028, cash: 1.12 } ] }, awards: []
      },

    ]
  },

  // ════════════════════════ NFC EAST ════════════════════════
  DAL: {
    abbr: 'DAL', team: 'Dallas Longhorns',
    coaching: { hc: 'Brian Schottenheimer', off: 'Air Raid', def: 'Man Coverage', fourthDownAggression: 70, tempo: 'Fast', notes: 'Dak quick game + Lamb iso routes; Parsons-led pressure' },
    players: [
      // ==================== QUARTERBACKS ====================
      // Real Player: Dak Prescott (Elite Franchise Pocket-Passer & Precision Distributor)
      { num: 4, name: 'Dane Presley', pos: 'QB', ovr: 90, arch: 'Field General', role: 'Franchise Starting QB', age: 33, birthday: '1993-07-29', college: 'Mississippi State', height: 74, weight: 238, experience_years: 11, clutch_factor: 90, draftYear: 2016, draftTeam: 'DAL', draftRound: 4, draftPick: 135, spd: 78, acc: 82, agi: 78, str: 78, awr: 93, sta: 92, inj: 86, thp: 90, tha: 92, throwOnRun: 86, throwUnderPressure: 89, breakSack: 78, playAction: 91, juke: 64, breakTackle: 66, elusiveness: 66, changeOfDirection: 75, ballCarrying: 77, bsv: 78, skinTone: 2, faceIdx: 2, hairIdx: 1, hairColor: 'black', tendencies: { QB: { pocketPresence: 91, pocketPatience: 89, pocketMovement: 86, pressureEscape: 78, scrambleFrequency: 34, throwOnRun: 86, aggression: 85, riskTaking: 68, conservativePlay: 48, checkdownFrequency: 66, throwawayFrequency: 56, adaptiveDecisionMaking: 93, deepPassFrequency: 82, mediumPassFrequency: 92, shortPassFrequency: 88, contestedThrowFrequency: 84, redZoneAggression: 90, playActionFrequency: 90, rpoKeepFrequency: 24, quickReleasePreference: 89, offPlatformPreference: 82, designedRunFrequency: 22, clutchAggression: 90, turnoverAvoidance: 81, pressureDecisionMaking: 88, highVariancePreference: 50 } }, potential: 90, contract: { totalValue: 240.0, incentiveCap: 240.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 231.0, annualBreakdown: [ { year: 2026, cash: 60.0 }, { year: 2027, cash: 60.0 } ] }, awards: [ { icon: "🏆", label: "OFFENSIVE ROOKIE OF THE YEAR", desc: "2016 NFL OROY & Multi-Time Pro Bowl Franchise QB", year: 2016 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×3", desc: "Three-Time Pro Bowl Field General", year: 2023 } ]
      },
      // Real Player: Sam Howell (Strong-Armed Gunslinger Backup QB)
      { num: 14, name: 'Sutton Holloway', pos: 'QB', ovr: 75, arch: 'Gunslinger', role: 'Primary Backup QB', age: 26, birthday: '2000-09-16', college: 'North Carolina', height: 73, weight: 225, experience_years: 5, clutch_factor: 76, draftYear: 2022, draftTeam: 'WAS', draftRound: 5, draftPick: 144, spd: 80, acc: 83, agi: 79, str: 74, awr: 73, sta: 89, inj: 89, thp: 89, tha: 78, throwOnRun: 82, throwUnderPressure: 71, breakSack: 76, playAction: 80, juke: 66, breakTackle: 64, elusiveness: 68, changeOfDirection: 76, ballCarrying: 75, bsv: 74, skinTone: 0, faceIdx: 4, hairIdx: 2, hairColor: 'brown', tendencies: { QB: { pocketPresence: 68, pocketPatience: 64, pocketMovement: 74, pressureEscape: 75, scrambleFrequency: 58, throwOnRun: 83, aggression: 87, riskTaking: 84, conservativePlay: 30, checkdownFrequency: 52, throwawayFrequency: 36, adaptiveDecisionMaking: 72, deepPassFrequency: 86, mediumPassFrequency: 82, shortPassFrequency: 74, contestedThrowFrequency: 82, redZoneAggression: 83, playActionFrequency: 81, rpoKeepFrequency: 35, quickReleasePreference: 72, offPlatformPreference: 81, designedRunFrequency: 32, clutchAggression: 78, turnoverAvoidance: 54, pressureDecisionMaking: 68, highVariancePreference: 83 } }, potential: 79, contract: { totalValue: 3.5, incentiveCap: 4.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 3.5 } ] }, awards: []
      },

      // Real Player: Javonte Williams
      {
        num: 33,
        name: 'Jerome Walton', 
        pos: 'RB',
        ovr: 81, 
        arch: 'Power',
        role: 'Primary Workhorse Back',
        age: 26,
        birthday: '2000-04-25',
        college: 'North Carolina',
        height: 70, 
        weight: 220,
        experience_years: 5, 
        clutch_factor: 83,
        draftYear: 2021,
        draftTeam: 'DEN',
        draftRound: 2,
        draftPick: 35,
        spd: 87, acc: 90, agi: 86, str: 85, awr: 83, sta: 90, inj: 84,
        juke: 80, breakTackle: 92, stiffArm: 87, elusiveness: 74, changeOfDirection: 84, ballCarrying: 88, bsv: 86,
        cat: 75, rte: 70,
        skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black',
        tend: ['break_tackles', 'patient_runner'],
        contract: {
          totalValue: 6.0, incentiveCap: 7.2, yearsRemaining: 1, expiryYear: 2027,
          noTradeClause: false, rollingGuarantee: 3.0,
          annualBreakdown: [ { year: 2026, cash: 6.0 } ]
        },
        awards: []
      },

      // Real Player: Jaydon Blue
      { num: 23, name: 'Jordan Blue', pos: 'RB', ovr: 77, arch: 'Elusive Speedster', role: 'Change of Pace Back', age: 21, birthday: '2005-01-18', college: 'Texas', height: 70, weight: 200, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'DAL', draftRound: 3, draftPick: 88, spd: 94, acc: 93, agi: 91, str: 68, awr: 71, sta: 88, inj: 90, juke: 88, breakTackle: 70, stiffArm: 64, elusiveness: 90, changeOfDirection: 91, ballCarrying: 78, bsv: 76, cat: 72, rte: 68, skinTone: 2, faceIdx: 12, hairIdx: 4, hairColor: 'black', tend: ['home_run_hitter', 'cutback'], contract: { totalValue: 5.4, incentiveCap: 5.9, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.3 }, { year: 2028, cash: 1.4 }, { year: 2029, cash: 1.6 } ] },
        awards: []
      },

      // Real Player: Malik Davis
      { num: 34, name: 'Miles Davis', pos: 'RB', ovr: 72, arch: 'Receiving', role: 'Reserve Back', age: 26, birthday: '1998-11-16', college: 'Florida', height: 71, weight: 202,
        experience_years: 4, 
        clutch_factor: 72,
        draftYear: 2022,
        draftTeam: 'DAL',
        draftRound: 7,
        draftPick: 261,
        spd: 86, acc: 88, agi: 85, str: 66, awr: 74, sta: 84, inj: 85,
        juke: 78, breakTackle: 68, stiffArm: 60, elusiveness: 76, changeOfDirection: 83, ballCarrying: 75, bsv: 74,
        cat: 80, rte: 74,
        skinTone: 2, faceIdx: 3, hairIdx: 1, hairColor: 'black',
        tend: ['pass_catcher'],
        contract: {
          totalValue: 1.1, incentiveCap: 1.2, yearsRemaining: 1, expiryYear: 2027,
          noTradeClause: false, rollingGuarantee: 0.1,
          annualBreakdown: [ { year: 2026, cash: 1.1 } ]
        },
        awards: []
      },

      // Real Player: Hunter Luepke
      { num: 40, name: 'Hudson Lucas', pos: 'FB', ovr: 78, arch: 'Blocking', role: 'Starting Fullback', age: 26, birthday: '2000-02-28',
        college: 'North Dakota State', height: 73, weight: 238,
        experience_years: 4, 
        clutch_factor: 80,
        draftYear: 2023,
        draftTeam: 'DAL',
        draftRound: 7,
        draftPick: 259,
        spd: 74, acc: 82, agi: 75, str: 85, awr: 81, sta: 88, inj: 92,
        juke: 50, breakTackle: 80, stiffArm: 76, ballCarrying: 84, bsv: 84,
        cat: 74, rte: 60, catchingTraffic: 72,
        blk: 82, leadBlocking: 86, impactBlocking: 84, rbp: 82, rbf: 76,
        skinTone: 0, faceIdx: 6, hairIdx: 2, hairColor: 'brown',
        tend: ['block_tight', 'block_inside', 'pass_block'],
        contract: {
          totalValue: 3.2, incentiveCap: 3.5, yearsRemaining: 1, expiryYear: 2027,
          noTradeClause: false, rollingGuarantee: 0.5,
          annualBreakdown: [ { year: 2026, cash: 3.2 } ]
        },
        awards: []
      },

      // Real Player: CeeDee Lamb
      { num: 88, name: 'Christian Lane', pos: 'WR', ovr: 98, arch: 'Route Technician', role: 'Franchise Elite WR', age: 27, birthday: '1999-04-08', college: 'Oklahoma', height: 74,  weight: 200, experience_years: 7, clutch_factor: 97, draftYear: 2020, draftTeam: 'DAL', draftRound: 1, draftPick: 17, spd: 93, acc: 94, agi: 96, str: 72, awr: 97, sta: 96, inj: 94, cat: 97, rte: 98, catchingTraffic: 94, spectacularCatch: 96, release: 92, jump: 90, juke: 94, breakTackle: 82, elusiveness: 94, changeOfDirection: 96, ballCarrying: 85, bsv: 84, skinTone: 2, faceIdx: 1, hairIdx: 6, hairColor: 'black', tend: ['crisp_routes', 'yac_threat', 'loves_medium_shots', 'contested_catch'],
        contract: { totalValue: 136.0, incentiveCap: 140.0, yearsRemaining: 3, expiryYear: 2029,
          noTradeClause: true, rollingGuarantee: 100.0,
          annualBreakdown: [ { year: 2026, cash: 34.0 }, { year: 2027, cash: 34.0 }, { year: 2028, cash: 34.0 } ]
        },
        awards: [ { icon: "🏆", label: "ALL-PRO EXTENSION", desc: "League Leading Production", year: 2024 } ]
      },

      // Real Player: George Pickens
      { num: 3, name: 'Grant Pickens',  pos: 'WR', ovr: 88,  arch: 'Deep Threat', role: 'Primary Wide Receiver', age: 25, birthday: '2001-03-04', college: 'Georgia', height: 75, weight: 200, experience_years: 5, clutch_factor: 90, draftYear: 2022, draftTeam: 'PIT', draftRound: 2, draftPick: 52, spd: 92, acc: 93, agi: 89, str: 75, awr: 88, sta: 92, inj: 91, cat: 90, rte: 86, catchingTraffic: 92, spectacularCatch: 98, release: 87, jump: 96, juke: 80, breakTackle: 78, elusiveness: 82, changeOfDirection: 88, ballCarrying: 81, bsv: 80, skinTone: 2, faceIdx: 8, hairIdx: 3, hairColor: 'black', tend: ['contested_catch', 'deep_threat', 'loves_deep_shots'], contract: { totalValue: 48.0, incentiveCap: 52.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 24.0, annualBreakdown: [ { year: 2026, cash: 15.0 }, { year: 2027, cash: 16.5 }, { year: 2028, cash: 16.5 } ]
        },
        awards: []
      },
      // Real Player: KaVontae Turpin
      { num: 9, name: 'Kevin Turner', pos: 'WR', ovr: 79, arch: 'Slot', role: 'Speed Specialist / Returner', age: 29, birthday: '1996-08-02', college: 'TCU', height: 69, weight: 153, experience_years: 5, clutch_factor: 84, draftYear: 2022, draftTeam: 'DAL', draftRound: 7, draftPick: 260, spd: 97, acc: 96, agi: 95, str: 50, awr: 80, sta: 89, inj: 88, cat: 81, rte: 80, catchingTraffic: 68, spectacularCatch: 75, release: 78, jump: 81, juke: 94, elusiveness: 95, changeOfDirection: 95, ballCarrying: 74, bsv: 72, skinTone: 2, faceIdx: 11, hairIdx: 2, hairColor: 'black',tend: ['yac_threat', 'loves_short_shots', 'home_run_hitter'],contract: {totalValue: 3.5, incentiveCap: 4.1, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 1.2,annualBreakdown: [ { year: 2026, cash: 3.5 } ]},awards: [ { icon: "🏟️", label: "RETURN MVP", desc: "All-Star Return Unit Specialist", year: 2023 } ]},
      // Real Player: Marquez Valdes-Scantling Frame Variant
      {num: 11,name: 'Marcus Valdes',pos: 'WR',ovr: 77,arch: 'Deep Threat',role: 'Vertical Route Depth',age: 31,birthday: '1994-10-10',college: 'South Florida',height: 76,weight: 206,experience_years: 9,clutch_factor: 78,draftYear: 2018,draftTeam: 'GB',draftRound: 5,draftPick: 174,spd: 93, acc: 90, agi: 86, str: 64, awr: 80, sta: 86, inj: 89,cat: 78, rte: 76, catchingTraffic: 72, spectacularCatch: 83, release: 80, jump: 87,juke: 70, elusiveness: 72, changeOfDirection: 84, ballCarrying: 76, bsv: 75,skinTone: 2, faceIdx: 5, hairIdx: 4, hairColor: 'black',tend: ['deep_threat', 'loves_deep_shots'],contract: {totalValue: 2.5, incentiveCap: 3.0, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 0.5,annualBreakdown: [ { year: 2026, cash: 2.5 } ]},awards: []},
      // Real Player: Jonathan Mingo
      {num: 81,name: 'Jordan Miller',pos: 'WR',ovr: 75,arch: 'Possession',role: 'Rotational Receiver',age: 25,birthday: '2001-04-20',college: 'Ole Miss',height: 74,weight: 220,experience_years: 4,clutch_factor: 74,draftYear: 2023,draftTeam: 'CAR',draftRound: 2,draftPick: 39,spd: 89, acc: 91, agi: 86, str: 76, awr: 76, sta: 88, inj: 91,cat: 80, rte: 78, catchingTraffic: 81, spectacularCatch: 79, release: 82, jump: 85,juke: 72, breakTackle: 78, elusiveness: 70, changeOfDirection: 83, ballCarrying: 80, bsv: 78,skinTone: 2, faceIdx: 9, hairIdx: 2, hairColor: 'black',tend: ['contested_catch', 'loves_short_shots'],contract: {totalValue: 4.2, incentiveCap: 4.8, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 1.0,annualBreakdown: [ { year: 2026, cash: 4.2 } ]},awards: []},
      // Real Player: Ryan Flournoy
      {num: 18,name: 'Ryan Fletcher',pos: 'WR',ovr: 74,arch: 'Possession',role: 'Roster Depth Receiver',age: 26,birthday: '1999-10-27',college: 'Southeast Missouri State',height: 73,weight: 200,experience_years: 3,clutch_factor: 75,draftYear: 2024,draftTeam: 'DAL',draftRound: 6,draftPick: 216,spd: 90, acc: 91, agi: 88, str: 70, awr: 74, sta: 87, inj: 88,cat: 82, rte: 77, catchingTraffic: 78, spectacularCatch: 82, release: 75, jump: 88,skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black',tend: ['loves_medium_shots', 'contested_catch'],contract: {totalValue: 2.1, incentiveCap: 2.4, yearsRemaining: 2, expiryYear: 2028,noTradeClause: false, rollingGuarantee: 0.2,annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.1 } ]},awards: []},
      // Real Player: Tyler Johnson
      {num: 84,name: 'Tyler Jackson',pos: 'WR',ovr: 73,arch: 'Slot',role: 'Reserve Receiver',age: 27,birthday: '1998-08-25',college: 'Minnesota',height: 73,weight: 206,experience_years: 6,clutch_factor: 76,draftYear: 2020,draftTeam: 'TB',draftRound: 5,draftPick: 161,spd: 86, acc: 88, agi: 87, str: 65, awr: 79, sta: 85, inj: 84,cat: 83, rte: 80, catchingTraffic: 80, spectacularCatch: 74, release: 70, jump: 81,skinTone: 2, faceIdx: 14, hairIdx: 3, hairColor: 'black',tend: ['loves_short_shots'],contract: {totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 0.1,annualBreakdown: [ { year: 2026, cash: 1.2 } ]},awards: []},
      // ==========================================// 🛡️ TIGHT ENDS (TE)// ==========================================// 
      {num: 87,name: 'Jason Ferguson',pos: 'TE',ovr: 88,arch: 'Receiving',role: 'Elite Tight End',age: 27,birthday: '1999-01-18',college: 'Wisconsin',height: 77,weight: 244,experience_years: 5,clutch_factor: 91,draftYear: 2022,draftTeam: 'DAL',draftRound: 4,draftPick: 129,spd: 84, acc: 88, agi: 85, str: 80, awr: 90, sta: 93, inj: 91,cat: 89, rte: 86, catchingTraffic: 90, spectacularCatch: 85, release: 78, jump: 87,juke: 72, breakTackle: 76, elusiveness: 70, changeOfDirection: 84, ballCarrying: 82, bsv: 82,blk: 76, leadBlocking: 72, impactBlocking: 76, pbp: 71, rbp: 75,skinTone: 0, faceIdx: 3, hairIdx: 2, hairColor: 'brown',tend: ['Vertical_Threat', 'contested_catch', 'loves_medium_shots'],contract: {totalValue: 40.0, incentiveCap: 44.0, yearsRemaining: 3, expiryYear: 2029,noTradeClause: true, rollingGuarantee: 22.0,annualBreakdown: [ { year: 2026, cash: 12.0 }, { year: 2027, cash: 14.0 }, { year: 2028, cash: 14.0 } ]},awards: [ { icon: "🏟️", label: "PRO BOWL TARGET", desc: "Top-Tier Production Asset", year: 2024 } ]},
      // Real Player: Luke Schoonmaker
      {num: 86,name: 'Lucas Schoon',pos: 'TE',ovr: 77,arch: 'Vertical',role: 'Starting Tight End Depth',age: 27,birthday: '1998-09-28',college: 'Michigan',height: 78,weight: 250,experience_years: 4,clutch_factor: 76,draftYear: 2023,draftTeam: 'DAL',draftRound: 2,draftPick: 58,spd: 85, acc: 87, agi: 80, str: 82, awr: 77, sta: 89, inj: 86,cat: 76, rte: 73, catchingTraffic: 74, spectacularCatch: 72, release: 70, jump: 84,blk: 79, leadBlocking: 77, impactBlocking: 81, pbp: 72, rbp: 78,skinTone: 0, faceIdx: 5, hairIdx: 1, hairColor: 'blonde',tend: ['Vertical_Threat', 'Blocking'],contract: {totalValue: 6.2, incentiveCap: 6.8, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 2.0,annualBreakdown: [ { year: 2026, cash: 2.2 } ]},awards: []},
      // ==========================================// 🧱 OFFENSIVE LINE (OL)// ==========================================
// Real Player: Tyler Guyton
      { num: 60, name: 'Tate Guyton', pos: 'LT', ovr: 82, arch: 'Pass Protector', role: 'Starting Left Tackle', age: 24, birthday: '2001-06-11', college: 'Oklahoma', height: 80, weight: 322, experience_years: 3, clutch_factor: 80, draftYear: 2024, draftTeam: 'DAL', draftRound: 1, draftPick: 29, spd: 70, acc: 76, agi: 75, str: 91, awr: 81, sta: 92, inj: 90, blk: 84, leadBlocking: 78, impactBlocking: 85, pbp: 87, rbp: 82, pbf: 86, rbf: 80, potential: 90, contract: { totalValue: 13.2, incentiveCap: 14.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 6.0, annualBreakdown: [ { year: 2026, cash: 4.2 } ] }, awards: []
},

// Real Player: Nate Thomas
{ num: 74, name: 'Nathan Thomas', pos: 'LT', ovr: 70, arch: 'Run Blocker', role: 'Backup Tackle Depth', age: 24, birthday: '2002-05-15', college: 'Louisiana', height: 77, weight: 331,
  experience_years: 2,
  clutch_factor: 70,
  draftYear: 2024,
  draftTeam: 'DAL',
  draftRound: 7,
  draftPick: 233,
  spd: 62, acc: 68, agi: 65, str: 88, awr: 68, sta: 85, inj: 86,
  blk: 72, leadBlocking: 74, impactBlocking: 76, pbp: 68, rbp: 75, pbf: 66, rbf: 73,
  potential: 78,
  contract: {
    totalValue: 1.1, incentiveCap: 1.2, yearsRemaining: 2, expiryYear: 2028,
    noTradeClause: false, rollingGuarantee: 0.1,
    annualBreakdown: [ { year: 2026, cash: 0.5 }, { year: 2027, cash: 0.6 } ]
  },
  awards: []
},

// Real Player: Tyler Smith
{ num: 73, name: 'Tyson Smith', pos: 'LG', ovr: 91,
  arch: 'Run Blocker',
  role: 'Elite Starting Guard',
  age: 25,
  birthday: '2001-04-03',
  college: 'Tulsa',
  height: 77,
  weight: 332,
  experience_years: 5,
  clutch_factor: 88,
  draftYear: 2022,
  draftTeam: 'DAL',
  draftRound: 1,
  draftPick: 24,
  spd: 72, acc: 78, agi: 74, str: 94, awr: 91, sta: 94, inj: 93,
  blk: 92, leadBlocking: 91, impactBlocking: 95, pbp: 88, rbp: 95, pbf: 86, rbf: 93,
  potential: 94,
  contract: {
    totalValue: 11.4, incentiveCap: 12.5, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 5.8,
    annualBreakdown: [ { year: 2026, cash: 3.2 } ]
  },
  awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Anchor", year: 2025 } ]
},

// Real Player: Trevor Keegan
 { num: 63,
  name: 'Trenton Keegan',
  pos: 'LG',
  ovr: 72,
  arch: 'Run Blocker',
  role: 'Interior Line Depth',
  age: 25,
  birthday: '2000-08-30',
  college: 'Michigan',
  height: 77,
  weight: 310,
  experience_years: 3,
  clutch_factor: 73,
  draftYear: 2024,
  draftTeam: 'PHI',
  draftRound: 5,
  draftPick: 172,
  spd: 60, acc: 66, agi: 64, str: 86, awr: 74, sta: 85, inj: 88,
  blk: 74, leadBlocking: 78, impactBlocking: 75, pbp: 68, rbp: 76, pbf: 66, rbf: 74,
  potential: 78,
  contract: {
    totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 2, expiryYear: 2028,
    noTradeClause: false, rollingGuarantee: 0.15,
    annualBreakdown: [ { year: 2026, cash: 0.6 }, { year: 2027, cash: 0.6 } ]
  },
  awards: []
},

// Real Player: Cooper Beebe
{ num: 56, name: 'Carter Beebe', pos: 'C', ovr: 81, arch: 'Athletic', role: 'Starting Center', age: 25, birthday: '2001-01-28', college: 'Kansas State', height: 75, weight: 322, experience_years: 3, clutch_factor: 82, draftYear: 2024, draftTeam: 'DAL', draftRound: 3, draftPick: 73, spd: 66, acc: 72, agi: 71, str: 90, awr: 84, sta: 91, inj: 90, blk: 82, leadBlocking: 84, impactBlocking: 82, pbp: 80, rbp: 83, pbf: 79, rbf: 82, potential: 88, contract: { totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 1.3 }, { year: 2027, cash: 1.5 } ] }, awards: []
},

// Real Player: Nick Leverett
{ num: 61, name: 'Noah Leverett', pos: 'C', ovr: 72, arch: 'Run Blocker',
  role: 'Interior Swing Reserve',
  age: 29,
  birthday: '1997-01-11',
  college: 'Rice',
  height: 76,
  weight: 310,
  experience_years: 6,
  clutch_factor: 74,
  draftYear: 2020,
  draftTeam: 'TB',
  draftRound: 7,
  draftPick: 256,
  spd: 58, acc: 64, agi: 62, str: 85, awr: 78, sta: 84, inj: 82,
  blk: 73, leadBlocking: 72, impactBlocking: 74, pbp: 68, rbp: 75, pbf: 68, rbf: 72,
  potential: 72,
  contract: {
    totalValue: 1.1, incentiveCap: 1.3, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.2,
    annualBreakdown: [ { year: 2026, cash: 1.1 } ]
  },
  awards: []
},

// Real Player: Tyler Booker
{
  num: 65,
  name: 'Trevon Booker',
  pos: 'RG',
  ovr: 80,
  arch: 'Run Blocker',
  role: 'Starting Right Guard',
  age: 21,
  birthday: '2004-12-10',
  college: 'Alabama',
  height: 77,
  weight: 325, experience_years: 0, clutch_factor: 83, draftYear: 2026, draftTeam: 'DAL', draftRound: 1, draftPick: 24, spd: 68, acc: 75, agi: 72, str: 92, awr: 76, sta: 92, inj: 94, blk: 82, leadBlocking: 86, impactBlocking: 88, pbp: 78, rbp: 85, pbf: 77, rbf: 82, potential: 92,
  contract: {
    totalValue: 14.2, incentiveCap: 15.0, yearsRemaining: 4, expiryYear: 2030,
    noTradeClause: false, rollingGuarantee: 14.2,
    annualBreakdown: [
      { year: 2026, cash: 2.6 }, { year: 2027, cash: 3.2 }, { year: 2028, cash: 3.8 }, { year: 2029, cash: 4.6 }
    ]
  },
  awards: []
},

// Real Player: T.J. Bass
{ num: 66, name: 'Trenton Bass', pos: 'RG', ovr: 76, arch: 'Athletic',
  role: 'Interior Line Reserve',
  age: 27,
  birthday: '1999-03-31',
  college: 'Oregon',
  height: 76,
  weight: 317,
  experience_years: 4,
  clutch_factor: 78,
  draftYear: 2023,
  draftTeam: 'DAL',
  draftRound: 7,
  draftPick: 259,
  spd: 63, acc: 68, agi: 68, str: 87, awr: 81, sta: 87, inj: 90,
  blk: 77, leadBlocking: 75, impactBlocking: 79, pbp: 75, rbp: 78, pbf: 74, rbf: 76,
  potential: 80,
  contract: {
    totalValue: 2.6, incentiveCap: 2.9, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.1,
    annualBreakdown: [ { year: 2026, cash: 2.6 } ]
  },
  awards: []
},

// Real Player: Terence Steele
{
  num: 78,
  name: 'Trevon Steele',
  pos: 'RT',
  ovr: 80,
  arch: 'Run Blocker',
  role: 'Starting Right Tackle',
  age: 29,
  birthday: '1997-06-04',
  college: 'Texas Tech',
  height: 78,
  weight: 318,
  experience_years: 7,
  clutch_factor: 80,
  draftYear: 2020,
  draftTeam: 'DAL',
  draftRound: 7,
  draftPick: 258,
  spd: 65, acc: 71, agi: 69, str: 89, awr: 84, sta: 90, inj: 86,
  blk: 81, leadBlocking: 83, impactBlocking: 85, pbp: 76, rbp: 84, pbf: 74, rbf: 81,
  potential: 81,
  contract: {
    totalValue: 82.5, incentiveCap: 86.0, yearsRemaining: 3, expiryYear: 2029,
    noTradeClause: false, rollingGuarantee: 50.0,
    annualBreakdown: [
      { year: 2026, cash: 14.0 }, { year: 2027, cash: 15.0 }, { year: 2028, cash: 16.5 }
    ]
  },
  awards: []
},

// Real Player: Drew Shelton
{
  num: 71,
  name: 'Drake Shelton',
  pos: 'RT',
  ovr: 71,
  arch: 'Pass Protector',
  role: 'Offensive Line Prospect',
  age: 23,
  birthday: '2003-05-18',
  college: 'Penn State',
  height: 77,
  weight: 306,
  experience_years: 0,
  clutch_factor: 71,
  draftYear: 2026,
  draftTeam: 'DAL',
  draftRound: 6,
  draftPick: 195,
  spd: 66, acc: 71, agi: 70, str: 86, awr: 67, sta: 86, inj: 91,
  blk: 72, leadBlocking: 66, impactBlocking: 71, pbp: 75, rbp: 69, pbf: 74, rbf: 67,
  potential: 84,
  contract: {
    totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030,
    noTradeClause: false, rollingGuarantee: 0.15,
    annualBreakdown: [
      { year: 2026, cash: 0.90 }, { year: 2027, cash: 0.98 }, { year: 2028, cash: 1.04 }, { year: 2029, cash: 1.12 }
    ]
  },
  awards: []
},
// Real Player: Quinnen Williams (LDE1)
{
  num: 95,
  name: 'Quentin Williams',
  pos: 'LE',
  ovr: 94,
  arch: 'Run Wall',
  role: 'Franchise Defensive Anchor',
  age: 28,
  birthday: '1997-12-21',
  college: 'Alabama',
  height: 75,
  weight: 303,
  experience_years: 7,
  clutch_factor: 92,
  draftYear: 2019,
  draftTeam: 'NYJ',
  draftRound: 1,
  draftPick: 3,
  spd: 75, acc: 84, agi: 77, str: 95, awr: 94, sta: 89, inj: 91,
  playRecognition: 95, tak: 91, psr: 90, cov: 30, hitPower: 88, zoneCoverage: 25, manCoverage: 15, press: 5,
  pbp: 88, rbp: 94, powerMoves: 93, finesseMoves: 82,
  potential: 95,
  contract: {
    totalValue: 96.0, incentiveCap: 100.0, yearsRemaining: 2, expiryYear: 2028,
    noTradeClause: true, rollingGuarantee: 66.0,
    annualBreakdown: [ { year: 2026, cash: 24.0 }, { year: 2027, cash: 24.0 } ]
  },
  awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro DT", year: 2024 } ]
},

// Real Player: Tyrus Wheat (LDE2)
{
  num: 92,
  name: 'Tyler Wheaton',
  pos: 'LE',
  ovr: 71,
  arch: 'Run Stopper',
  role: 'Defensive Line Depth',
  age: 26,
  birthday: '1999-12-08',
  college: 'Mississippi State',
  height: 74,
  weight: 260,
  experience_years: 3,
  clutch_factor: 70,
  draftYear: 2023,
  draftTeam: 'DAL',
  draftRound: 7,
  draftPick: 257,
  spd: 78, acc: 80, agi: 75, str: 84, awr: 72, sta: 84, inj: 85,
  playRecognition: 70, tak: 74, psr: 72, cov: 45, hitPower: 76,
  powerMoves: 74, finesseMoves: 68,
  potential: 75,
  contract: {
    totalValue: 2.6, incentiveCap: 2.8, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.1,
    annualBreakdown: [ { year: 2026, cash: 2.6 } ]
  },
  awards: []
},

// Real Player: Tommy Dunn Jr. (LDE3)
{
  num: 91,
  name: 'Travis Dunn',
  pos: 'LE',
  ovr: 68,
  arch: 'Interior Penetrator',
  role: 'Defensive Line Depth',
  age: 23,
  birthday: '2003-01-15',
  college: 'Kansas',
  height: 75,
  weight: 310,
  experience_years: 0,
  clutch_factor: 68,
  draftYear: 2026,
  draftTeam: 'DAL',
  draftRound: 6,
  draftPick: 188,
  spd: 66, acc: 72, agi: 68, str: 88, awr: 65, sta: 82, inj: 88,
  playRecognition: 62, tak: 70, psr: 66, cov: 20, hitPower: 72,
  powerMoves: 70, finesseMoves: 58,
  potential: 80,
  contract: {
    totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030,
    noTradeClause: false, rollingGuarantee: 0.15,
    annualBreakdown: [ { year: 2026, cash: 0.90 }, { year: 2027, cash: 0.98 } ]
  },
  awards: []
},


// ── NOSE TACKLE (NT) ────────────────────────────────────────────────────────

// Real Player: D.J. Dale / Withers Frame Variant (NT1)
{
  num: 96,
  name: 'Devon Withers',
  pos: 'DT',
  ovr: 75,
  arch: 'Nose Tackle',
  role: 'Interior Run Blocker',
  age: 25,
  birthday: '2000-10-30',
  college: 'Alabama',
  height: 73,
  weight: 300,
  experience_years: 3,
  clutch_factor: 74,
  draftYear: 2023,
  draftTeam: 'BUF',
  draftRound: 7,
  draftPick: 255,
  spd: 60, acc: 68, agi: 62, str: 90, awr: 76, sta: 82, inj: 86,
  playRecognition: 76, tak: 78, psr: 68, cov: 22, hitPower: 80,
  pbp: 72, rbp: 84, powerMoves: 74, finesseMoves: 52,
  potential: 79,
  contract: {
    totalValue: 2.8, incentiveCap: 3.1, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.2,
    annualBreakdown: [ { year: 2026, cash: 2.8 } ]
  },
  awards: []
},

// Real Player: Otito Ogbonnia (NT2)
{
  num: 93,
  name: 'Owen Ogbonnia',
  pos: 'DT',
  ovr: 74,
  arch: 'Nose Tackle',
  role: 'Interior Line Reserve',
  age: 25,
  birthday: '2000-08-25',
  college: 'UCLA',
  height: 76,
  weight: 320,
  experience_years: 4,
  clutch_factor: 73,
  draftYear: 2022,
  draftTeam: 'LAC',
  draftRound: 5,
  draftPick: 160,
  spd: 58, acc: 66, agi: 60, str: 92, awr: 74, sta: 80, inj: 84,
  playRecognition: 74, tak: 76, psr: 65, cov: 15, hitPower: 82,
  pbp: 70, rbp: 82, powerMoves: 72, finesseMoves: 50,
  potential: 76,
  contract: {
    totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.3,
    annualBreakdown: [ { year: 2026, cash: 1.5 } ]
  },
  awards: []
},

// Real Player: Jay Toia (NT3)
{
  num: 90,
  name: 'Jordan Toia',
  pos: 'DT',
  ovr: 71,
  arch: 'Run Stopper',
  role: 'Offensive Line Prospect',
  age: 23,
  birthday: '2003-02-14',
  college: 'UCLA',
  height: 75,
  weight: 325,
  experience_years: 0,
  clutch_factor: 70,
  draftYear: 2026,
  draftTeam: 'DAL',
  draftRound: 5,
  draftPick: 150,
  spd: 56, acc: 64, agi: 58, str: 91, awr: 68, sta: 84, inj: 90,
  playRecognition: 66, tak: 74, psr: 60, cov: 10, hitPower: 81,
  pbp: 65, rbp: 78, powerMoves: 68, finesseMoves: 48,
  potential: 83,
  contract: {
    totalValue: 4.3, incentiveCap: 4.5, yearsRemaining: 4, expiryYear: 2030,
    noTradeClause: false, rollingGuarantee: 0.25,
    annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.0 } ]
  },
  awards: []
},

// ── RIGHT DEFENSIVE END (RDE) ──────────────────────────────────────────────

// Real Player: Kenny Clark (RDE1)
{ num: 97, name: 'Kendrick Clark', pos: 'RE', ovr: 86, arch: 'Nose Tackle', role: 'Interior Run Anchor', age: 30, birthday: '1995-10-04', college: 'UCLA',
  height: 75,
  weight: 314,
  experience_years: 10,
  clutch_factor: 86,
  draftYear: 2016,
  draftTeam: 'GB',
  draftRound: 1,
  draftPick: 27,
  spd: 66, acc: 75, agi: 68, str: 93, awr: 89, sta: 86, inj: 92,
  playRecognition: 91, tak: 87, psr: 82, cov: 20, hitPower: 84, zoneCoverage: 15, manCoverage: 10, press: 5,
  pbp: 80, rbp: 89, powerMoves: 86, finesseMoves: 68,
  potential: 86,
  contract: {
    totalValue: 64.0, incentiveCap: 68.0, yearsRemaining: 2, expiryYear: 2028,
    noTradeClause: false, rollingGuarantee: 35.5,
    annualBreakdown: [ { year: 2026, cash: 16.5 }, { year: 2027, cash: 17.5 } ]
  },
  awards: [ { icon: "🏟️", label: "PRO BOWL TARGET", desc: "Multi-Year Interior Leader", year: 2025 } ]
},

// Real Player: Jonathan Bullard (RDE2)
{ num: 99, name: 'Julian Bullard', pos: 'RE', ovr: 75, arch: 'Run Stopper', role: 'Defensive Line Rotation', age: 32, birthday: '1993-10-22', college: 'Florida', height: 75, weight: 290, experience_years: 10, clutch_factor: 76, draftYear: 2016, draftTeam: 'CHI', draftRound: 3, draftPick: 72, spd: 68, acc: 74, agi: 70, str: 88, awr: 82, sta: 82, inj: 84, playRecognition: 81, tak: 79, psr: 72, cov: 25, hitPower: 76, powerMoves: 75, finesseMoves: 66, potential: 75, contract: { totalValue: 2.2, incentiveCap: 2.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: []
},

// Real Player: Kelvin Gilliam Jr. (RDE3)
{ num: 94, name: 'Kaleb Gilliam', pos: 'RE', ovr: 67, arch: 'Interior Penetrator', role: 'Defensive Line Depth', age: 23, birthday: '2002-11-12', college: 'Oklahoma', height: 75, weight: 295, experience_years: 0, clutch_factor: 65, draftYear: 2026, draftTeam: 'DAL', draftRound: 7, draftPick: 230, spd: 68, acc: 73, agi: 69, str: 86, awr: 64, sta: 80, inj: 89, playRecognition: 60, tak: 71, psr: 65, cov: 22, hitPower: 73, potential: 81, contract: { totalValue: 2.8, incentiveCap: 3.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.65 }, { year: 2027, cash: 0.70 } ] }, awards: []
},
// ── WEAKSIDE OUTSIDE LINEBACKER (WLB) ───────────────────────────────────────

// Real Player: Rashan Gary (WLB1)
      { num: 52, name: 'Ryan Garrett', pos: 'LB', ovr: 88, arch: 'Pass-Rushing LB', role: 'Primary Edge Threat', age: 28, birthday: '1997-12-03', college: 'Michigan', height: 77, weight: 277, experience_years: 7, clutch_factor: 88, draftYear: 2019, draftTeam: 'GB', draftRound: 1, draftPick: 12, spd: 84, acc: 90, agi: 85, str: 89, awr: 88, sta: 90, inj: 87, playRecognition: 86, tak: 81, psr: 89, cov: 45, hitPower: 84, zoneCoverage: 40, manCoverage: 32, press: 15, powerMoves: 90, finesseMoves: 81, potential: 89, contract: { totalValue: 107.0, incentiveCap: 110.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 34.6, annualBreakdown: [ { year: 2026, cash: 19.5 }, { year: 2027, cash: 21.0 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "Top Tier Pass Rusher", year: 2023 } ] },

// Real Player: James Houston IV (WLB2)
      { num: 59, name: 'Jared Houston', pos: 'LB', ovr: 77, arch: 'Pass-Rushing LB', role: 'Situational Edge Rusher', age: 27, birthday: '1998-11-16', college: 'Jackson State', height: 73, weight: 245, experience_years: 4, clutch_factor: 82, draftYear: 2022, draftTeam: 'DET', draftRound: 6, draftPick: 217, spd: 85, acc: 91, agi: 86, str: 76, awr: 76, sta: 84, inj: 80, playRecognition: 74, tak: 72, psr: 83, cov: 38, hitPower: 78, finesseMoves: 85, powerMoves: 70, potential: 79, contract: { totalValue: 3.4, incentiveCap: 3.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 3.4 } ] }, awards: [] },
      // Real Player: LT Overton (WLB3)
{ num: 45, name: 'Logan Overton', pos: 'LB', ovr: 75, arch: 'Pass-Rushing LB', role: 'Elite Rookie Prospect', age: 22, birthday: '2004-03-10', college: 'Alabama', height: 77, weight: 265, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'DAL', draftRound: 2, draftPick: 54, spd: 82, acc: 86, agi: 80, str: 84, awr: 70, sta: 88, inj: 93, playRecognition: 68, tak: 75, psr: 77, cov: 42, hitPower: 80, zoneCoverage: 45, manCoverage: 35,potential: 91,contract: {totalValue: 6.8, incentiveCap: 7.2, yearsRemaining: 4, expiryYear: 2030,noTradeClause: false, rollingGuarantee: 3.2,annualBreakdown: [ { year: 2026, cash: 1.4 }, { year: 2027, cash: 1.6 } ]},awards: []},
      // ── LEFT INSIDE LINEBACKER (LILB) ───────────────────────────────────────────. // Real Player: Marist Liufau (LILB1)
      {num: 57,name: 'Mason Liufau',pos: 'LB',ovr: 79,arch: 'Versatile Coverage LB',role: 'Starting Inside Linebacker',age: 25,birthday: '2001-02-09',college: 'Notre Dame',height: 74,weight: 234,experience_years: 3,clutch_factor: 78,draftYear: 2024,draftTeam: 'DAL',draftRound: 3,draftPick: 87,spd: 85, acc: 88, agi: 84, str: 76, awr: 79, sta: 89, inj: 88,playRecognition: 78, tak: 80, psr: 71, cov: 77, hitPower: 82, zoneCoverage: 79, manCoverage: 72, press: 45,potential: 85,contract: {totalValue: 5.6, incentiveCap: 6.0, yearsRemaining: 2, expiryYear: 2028,noTradeClause: false, rollingGuarantee: 1.4,annualBreakdown: [ { year: 2026, cash: 1.3 }, { year: 2027, cash: 1.5 } ]},awards: []},
      // Real Player: DeMarvion Overshown (LILB2)
      {num: 13,name: 'Devon Overshown',pos: 'LB',ovr: 81,arch: 'Run-Stuffing LB',role: 'Starting Linebacker Rotation',age: 25,birthday: '2000-08-13',college: 'Texas',height: 76,weight: 220,experience_years: 3,clutch_factor: 82,draftYear: 2023,draftTeam: 'DAL',draftRound: 3,draftPick: 90,spd: 86, acc: 88, agi: 85, str: 78, awr: 81, sta: 89, inj: 84,playRecognition: 81, tak: 82, psr: 72, cov: 74, hitPower: 83, zoneCoverage: 76, manCoverage: 68, press: 40,potential: 87,contract: {totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 1.1,annualBreakdown: [ { year: 2026, cash: 1.4 } ]},awards: []},
      // Real Player: Jaishawn Barham (LILB3)
      {num: 40,name: 'Jalen Barham',pos: 'LB',ovr: 74,arch: 'Run-Stuffing LB',role: 'Rookie WR Prospect',age: 22,birthday: '2004-01-10',college: 'Michigan',height: 75,weight: 248,experience_years: 0,clutch_factor: 75,draftYear: 2026,draftTeam: 'DAL',draftRound: 3,draftPick: 88,spd: 84, acc: 87, agi: 81, str: 82, awr: 68, sta: 86, inj: 91,playRecognition: 70, tak: 78, psr: 68, cov: 65, hitPower: 84, zoneCoverage: 66, manCoverage: 58,potential: 88,contract: {totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 4, expiryYear: 2030,noTradeClause: false, rollingGuarantee: 1.2,annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.3 } ]},awards: []},
      // ── RIGHT INSIDE LINEBACKER (RILB) ──────────────────────────────────────────// Real Player: Justin Barron (RILB1)
      {num: 41,name: 'Jordan Barron',pos: 'LB',ovr: 73,arch: 'Coverage LB',role: 'Interior Line Reserve',age: 24,birthday: '2002-04-12',college: 'Syracuse',height: 76,weight: 230,experience_years: 1,clutch_factor: 72,draftYear: 2025,draftTeam: 'DAL',draftRound: 6,draftPick: 200,spd: 85, acc: 86, agi: 83, str: 73, awr: 72, sta: 85, inj: 89,playRecognition: 70, tak: 74, psr: 62, cov: 75, hitPower: 76, zoneCoverage: 76, manCoverage: 70,potential: 82,contract: {totalValue: 2.4, incentiveCap: 2.6, yearsRemaining: 2, expiryYear: 2028,noTradeClause: false, rollingGuarantee: 0.15,annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.0 } ]},awards: []},
      // Real Player: Dee Winters (RILB2)
      {num: 43,name: 'Dorian Winters',pos: 'LB',ovr: 72,arch: 'Run-Stuffing LB',role: 'Interior Line Reserve',age: 25,birthday: '2001-01-17',college: 'TCU',height: 73,weight: 230,experience_years: 3,clutch_factor: 74,draftYear: 2023,draftTeam: 'DAL',draftRound: 6,draftPick: 178,spd: 84, acc: 86, agi: 82, str: 75, awr: 74, sta: 85, inj: 84,playRecognition: 72, tak: 75, psr: 64, cov: 68, hitPower: 79, zoneCoverage: 69, manCoverage: 62,potential: 76,contract: {totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 0.2,annualBreakdown: [ { year: 2026, cash: 1.2 } ]},awards: []},
      // Real Player: Shemar James (RILB3)
      {num: 46,name: 'Sterling James',pos: 'LB',ovr: 75,arch: 'Versatile Coverage LB',role: 'Rookie WR Prospect',age: 22,birthday: '2004-03-24',college: 'Florida',height: 73,weight: 230,experience_years: 0,clutch_factor: 78,draftYear: 2026,draftTeam: 'DAL',draftRound: 4,draftPick: 112,spd: 86, acc: 88, agi: 84, str: 76, awr: 71, sta: 87, inj: 90,playRecognition: 71, tak: 76, psr: 65, cov: 74, hitPower: 78, zoneCoverage: 76, manCoverage: 68,potential: 86,contract: {totalValue: 4.6, incentiveCap: 4.9, yearsRemaining: 4, expiryYear: 2030,noTradeClause: false, rollingGuarantee: 0.8,annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.1 } ]},awards: []},
      // ── STRONGSIDE OUTSIDE LINEBACKER (SLB) ─────────────────────────────────────// Real Player: Curtis Robinson (SLB1)
      {num: 48,name: 'Carter Robinson',pos: 'LB',ovr: 71,arch: 'Run-Stuffing LB',role: 'Line Backer Reserve',age: 28,birthday: '1998-02-12',college: 'Stanford',height: 75,weight: 236,experience_years: 5,clutch_factor: 72,draftYear: 2021,draftTeam: 'SF',draftRound: 7,draftPick: 258,spd: 81, acc: 83, agi: 80, str: 78, awr: 75, sta: 84, inj: 81,playRecognition: 74, tak: 75, psr: 66, cov: 65, hitPower: 76, zoneCoverage: 65, manCoverage: 58,potential: 71,contract: {totalValue: 1.1, incentiveCap: 1.3, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 0.1,annualBreakdown: [ { year: 2026, cash: 1.1 } ]},awards: []},
      // Real Player: Langston Patterson (SLB2)
      {num: 49,name: 'Logan Patterson',pos: 'LB',ovr: 69,arch: 'Run-Stuffing LB',role: 'Offensive Line Prospect',age: 22,birthday: '2004-05-18',college: 'Vanderbilt',height: 73,weight: 230,experience_years: 0,clutch_factor: 71,draftYear: 2026,draftTeam: 'DAL',draftRound: 6,draftPick: 195,spd: 80, acc: 84, agi: 80, str: 79, awr: 66, sta: 85, inj: 88,playRecognition: 65, tak: 72, psr: 62, cov: 62, hitPower: 76,potential: 81,contract: {totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030,noTradeClause: false, rollingGuarantee: 0.15,annualBreakdown: [ { year: 2026, cash: 0.90 }, { year: 2027, cash: 0.98 } ]},awards: []},
      // ── CORNERBACKS: LCB / RCB / NB ──────────────────────────────────────────────
// 🌟 position: 'LCB' | Starter (Real Player: Cobie Durant)
{
  num: 14,
  name: 'Caleb Durant',
  pos: 'CB',
  ovr: 81,
  arch: 'Zone Coverer',
  role: 'Starting Cornerback',
  age: 28,
  birthday: '1998-02-09',
  college: 'South Carolina State',
  height: 70,
  weight: 180,
  experience_years: 4,
  clutch_factor: 78,
  draftYear: 2022,
  draftTeam: 'LAR',
  draftRound: 4,
  draftPick: 142,
  spd: 92, acc: 93, agi: 91, str: 60, awr: 83, sta: 90, inj: 85,
  cat: 74, rte: 35, spectacularCatch: 70, jump: 86, changeOfDirection: 92, playRecognition: 82, bsv: 70,
  tak: 64, psr: 10, cov: 82, hitPower: 55, zoneCoverage: 84, manCoverage: 76, press: 72,
  potential: 83,
  contract: {
    totalValue: 4.1, incentiveCap: 4.5, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.8,
    annualBreakdown: [ { year: 2026, cash: 4.1 } ]
  },
  awards: []
},

// 🌟 position: 'LCB' | 2nd String (Real Player: Shavon Revel Jr.)
{
  num: 21,
  name: 'Sterling Revel',
  pos: 'CB',
  ovr: 78,
  arch: 'Physical Boundary Back',
  role: 'Sub-Package Corner',
  age: 22,
  birthday: '2003-10-15',
  college: 'East Carolina',
  height: 74,
  weight: 193,
  experience_years: 1,
  clutch_factor: 80,
  draftYear: 2025,
  draftTeam: 'DAL',
  draftRound: 1,
  draftPick: 24,
  spd: 93, acc: 92, agi: 89, str: 68, awr: 75, sta: 89, inj: 91,
  cat: 72, rte: 30, spectacularCatch: 76, jump: 91, changeOfDirection: 88, playRecognition: 74, bsv: 68,
  tak: 68, psr: 10, cov: 77, hitPower: 64, zoneCoverage: 75, manCoverage: 79, press: 81,
  potential: 91,
  contract: {
    totalValue: 14.5, incentiveCap: 15.2, yearsRemaining: 3, expiryYear: 2029,
    noTradeClause: false, rollingGuarantee: 14.5,
    annualBreakdown: [ { year: 2026, cash: 3.2 }, { year: 2027, cash: 3.8 }, { year: 2028, cash: 4.4 } ]
  },
  awards: []
},

// 🌟 position: 'LCB' | 3rd String (Real Player: Caelen Carson)
{
  num: 41,
  name: 'Carter Carson',
  pos: 'CB',
  ovr: 74,
  arch: 'Man Specialist',
  role: 'Cornerback Depth',
  age: 24,
  birthday: '2002-03-03',
  college: 'Wake Forest',
  height: 72,
  weight: 195,
  experience_years: 2,
  clutch_factor: 72,
  draftYear: 2024,
  draftTeam: 'DAL',
  draftRound: 5,
  draftPick: 174,
  spd: 90, acc: 91, agi: 88, str: 64, awr: 72, sta: 86, inj: 84,
  cat: 68, rte: 25, spectacularCatch: 65, jump: 84, changeOfDirection: 87, playRecognition: 70, bsv: 65,
  tak: 65, psr: 10, cov: 74, hitPower: 58, zoneCoverage: 71, manCoverage: 76, press: 74,
  potential: 82,
  contract: {
    totalValue: 4.2, incentiveCap: 4.6, yearsRemaining: 2, expiryYear: 2028,
    noTradeClause: false, rollingGuarantee: 0.4,
    annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.1 } ]
  },
  awards: []
},

// 🌟 position: 'LCB' | 4th String (Real Player: Derion Kendrick)
{
  num: 11,
  name: 'Drake Kendrick',
  pos: 'CB',
  ovr: 78,
  arch: 'Zone Specialist',
  role: 'Cornerback Rotation',
  age: 25,
  birthday: '2000-08-24',
  college: 'Georgia',
  height: 72,
  weight: 190,
  experience_years: 4,
  clutch_factor: 76,
  draftYear: 2022,
  draftTeam: 'LAR',
  draftRound: 6,
  draftPick: 212,
  spd: 89, acc: 90, agi: 88, str: 63, awr: 79, sta: 88, inj: 82,
  cat: 72, rte: 32, changeOfDirection: 89, playRecognition: 78, bsv: 68,
  tak: 66, psr: 10, cov: 77, hitPower: 58, zoneCoverage: 79, manCoverage: 74, press: 71,
  potential: 82,
  contract: {
    totalValue: 3.6, incentiveCap: 4.0, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.4,
    annualBreakdown: [ { year: 2026, cash: 3.6 } ]
  },
  awards: []
},

// 🌟 position: 'RCB' | Starter (Real Player: DaRon Bland)
{ num: 26, name: 'Dorian Bland',
  pos: 'CB',
  ovr: 87,
  arch: 'Zone Coverer',
  role: 'Starting Boundary CB',
  age: 27,
  birthday: '1999-07-12',
  college: 'Fresno State',
  height: 72,
  weight: 197,
  experience_years: 4,
  clutch_factor: 94,
  draftYear: 2022,
  draftTeam: 'DAL',
  draftRound: 5,
  draftPick: 167,
  spd: 91, acc: 93, agi: 90, str: 68, awr: 87, sta: 93, inj: 90,
  cat: 84, rte: 30, catchingTraffic: 68, spectacularCatch: 82, jump: 88,
  juke: 60, changeOfDirection: 90, playRecognition: 91, bsv: 72,
  tak: 72, psr: 12, cov: 88, hitPower: 65, zoneCoverage: 92, manCoverage: 82, press: 80,
  potential: 89,
  contract: {
    totalValue: 4.3, incentiveCap: 4.6, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.8,
    annualBreakdown: [ { year: 2026, cash: 1.2 } ]
  },
  awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "Historic Defensive Touchdown Record", year: 2023 } ]
},

// 🌟 position: 'RCB' | 2nd String (Real Player: Devin Moore)
{ num: 23, name: 'Darian Moore', pos: 'CB', ovr: 75, arch: 'Man Specialist', role: 'Backup Cornerback', age: 23, birthday: '2003-05-24', college: 'Florida', height: 75, weight: 200, experience_years: 1, clutch_factor: 74, draftYear: 2025, draftTeam: 'DAL', draftRound: 4, draftPick: 121, spd: 91, acc: 91, agi: 88, str: 65, awr: 70, sta: 85, inj: 88, cat: 70, rte: 28, spectacularCatch: 68, jump: 85, changeOfDirection: 87, playRecognition: 72, bsv: 66, tak: 62, psr: 10, cov: 75, hitPower: 60, zoneCoverage: 72, manCoverage: 77, press: 78, potential: 84, contract: { totalValue: 4.8, incentiveCap: 5.1, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 }, { year: 2028, cash: 1.3 } ] }, awards: []
},

// 🌟 position: 'RCB' | 3rd String (Real Player: Josh Butler)
{ num: 33, name: 'Justin Butler', pos: 'CB', ovr: 71, arch: 'Zone Coverer', role: 'Cornerback Depth', age: 29, birthday: '1996-11-20',
  college: 'Michigan State',
  height: 72,
  weight: 182,
  experience_years: 2,
  clutch_factor: 70,
  draftYear: 2020,
  draftTeam: 'DAL',
  draftRound: 7,
  draftPick: 255,
  spd: 89, acc: 89, agi: 87, str: 62, awr: 73, sta: 84, inj: 86, cat: 65, rte: 24, changeOfDirection: 86, playRecognition: 73, bsv: 64, tak: 60, psr: 10, cov: 71, hitPower: 52, zoneCoverage: 74, manCoverage: 68, press: 66, potential: 73,
  contract: {
    totalValue: 1.1, incentiveCap: 1.2, yearsRemaining: 1, expiryYear: 2027,
    noTradeClause: false, rollingGuarantee: 0.1,
    annualBreakdown: [ { year: 2026, cash: 1.1 } ]
  }, awards: []
},

// 🌟 position: 'RCB' | 4th String (Real Player: Ameer Speed)
{ num: 38, name: 'Aaron Speed', pos: 'CB', ovr: 69, arch: 'Physical Boundary Back', role: 'Special Teams Gunner', age: 26, birthday: '1999-10-11', college: 'Michigan State', height: 75, weight: 210, experience_years: 3, clutch_factor: 68, draftYear: 2023, draftTeam: 'NE', draftRound: 6, draftPick: 214, spd: 92, acc: 90, agi: 86, str: 70, awr: 66, sta: 85, inj: 89, playRecognition: 65, tak: 72, psr: 10, cov: 68, hitPower: 74, zoneCoverage: 66, manCoverage: 70, press: 75, potential: 74, contract: { totalValue: 1.0, incentiveCap: 1.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.0, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: []
},

// 🌟 position: 'NB' | Starter (Real Player: Jalen Thompson)
{ num: 34, name: 'Jason Thompson', pos: 'CB', ovr: 85, arch: 'Hybrid', role: 'Starting Slot Nickel', age: 27, birthday: '1998-07-18', college: 'Washington State', height: 71, weight: 190, experience_years: 7, clutch_factor: 85, draftYear: 2019, draftTeam: 'ARI', draftRound: 5, draftPick: 160, spd: 89, acc: 91, agi: 89, str: 70, awr: 87, sta: 92, inj: 90, cat: 75, rte: 30, spectacularCatch: 68, jump: 85, playRecognition: 86, tak: 80, psr: 15, cov: 83, hitPower: 75, zoneCoverage: 84, manCoverage: 78, press: 68, potential: 86, contract: { totalValue: 24.0, incentiveCap: 26.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 13.0, annualBreakdown: [ { year: 2026, cash: 11.5 }, { year: 2027, cash: 12.5 } ] }, awards: []
},

// 🌟 position: 'NB' | 2nd String (Real Player: Markquese Bell)
      { num: 15, name: 'Marcus Bell', pos: 'CB', ovr: 79, arch: 'Hybrid', role: 'Nickel Alignment Reserve', age: 27, birthday: '1999-01-07', college: 'Florida A&M', height: 75, weight: 205, experience_years: 4, clutch_factor: 78, draftYear: 2022, draftTeam: 'DAL', draftRound: 7, draftPick: 256, spd: 88, acc: 89, agi: 86, str: 73, awr: 80, sta: 88, inj: 90, cat: 70, spectacularCatch: 65, jump: 84, playRecognition: 80, tak: 78, psr: 18, cov: 77, hitPower: 76, zoneCoverage: 78, manCoverage: 71, press: 60, potential: 82, contract: { totalValue: 3.4, incentiveCap: 3.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [ { year: 2026, cash: 3.4 } ] }, awards: []
},
      // 🌟 position: 'NB' | 3rd String (Real Player: Julius Wood)
      { num: 36, name: 'Julian Wood', pos: 'CB', ovr: 70, arch: 'Hybrid', role: 'Nickel Defensive Depth', age: 25, birthday: '2001-03-10', college: 'East Carolina', height: 74, weight: 193, experience_years: 2, clutch_factor: 71, draftYear: 2024, draftTeam: 'DAL', draftRound: 7, draftPick: 248, spd: 86, acc: 88, agi: 83, str: 75, awr: 68, sta: 85, inj: 89, cat: 62, playRecognition: 71, tak: 76, psr: 12, cov: 68, hitPower: 80, zoneCoverage: 70, manCoverage: 60, press: 40, potential: 77,
  contract: {
    totalValue: 1.8, incentiveCap: 2.1, yearsRemaining: 2, expiryYear: 2028,
    noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.85 }, { year: 2027, cash: 0.95 } ]},awards: []},
      // ── SAFETIES: SS / FS ────// 🌟 position: 'SS' | Starter (Real Player: Malik Hooker)
      {num: 28,name: 'Malcom Hooker',pos: 'SS', ovr: 82, arch: 'Coverage Safety',role: 'Starting Strong Safety',age: 30,birthday: '1996-04-02',college: 'Ohio State',height: 74,weight: 214,experience_years: 9,clutch_factor: 83,draftYear: 2017,draftTeam: 'IND',draftRound: 1,draftPick: 15,spd: 88, acc: 89, agi: 86, str: 66, awr: 86, sta: 88, inj: 80,cat: 78, spectacularCatch: 74, jump: 86,playRecognition: 85, tak: 74, psr: 10, cov: 82, hitPower: 68, zoneCoverage: 84, manCoverage: 72, press: 50,potential: 82,contract: {totalValue: 21.0, incentiveCap: 23.0, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 11.5,annualBreakdown: [ { year: 2026, cash: 7.0 } ]},awards: []},
      // 🌟 position: 'SS' | 2nd String (Real Player: P.J. Locke)
      {num: 18,name: 'Preston Locke',pos: 'SS',ovr: 77,arch: 'Hybrid Safety',role: 'Backup Strong Safety',age: 29,birthday: '1997-02-12',college: 'Texas',height: 70,weight: 202,experience_years: 7,clutch_factor: 76,draftYear: 2019,draftTeam: 'PIT',draftRound: 7,draftPick: 250,spd: 87, acc: 88, agi: 85, str: 68, awr: 79, sta: 87, inj: 84,cat: 72, playRecognition: 78,tak: 73, psr: 14, cov: 76, hitPower: 72, zoneCoverage: 78, manCoverage: 70, press: 55,potential: 77,contract: {totalValue: 7.0, incentiveCap: 8.2, yearsRemaining: 1, expiryYear: 2027,noTradeClause: false, rollingGuarantee: 3.5,annualBreakdown: [ { year: 2026, cash: 7.0 } ]},awards: []},
      // 🌟 position: 'SS' | 3rd String (Real Player: Alijah Clark)
      {num: 39,name: 'Austin Clark',pos: 'SS',ovr: 71,arch: 'Coverage Safety',role: 'Strong Safety Depth',age: 23,birthday: '2003-04-09',college: 'Syracuse',height: 73,weight: 185,experience_years: 0,clutch_factor: 70,draftYear: 2026,draftTeam: 'DAL',draftRound: 6,draftPick: 196,spd: 88, acc: 89, agi: 85, str: 63, awr: 67, sta: 86, inj: 91,cat: 73, playRecognition: 68,tak: 68, psr: 10, cov: 72, hitPower: 64, zoneCoverage: 74, manCoverage: 66, press: 52,potential: 84,contract: {totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030,noTradeClause: false, rollingGuarantee: 0.15,annualBreakdown: [{ year: 2026, cash: 0.90 }, { year: 2027, cash: 0.98 }, { year: 2028, cash: 1.04 }, { year: 2029, cash: 1.12 }]},awards: []},
      // 🌟 position: 'FS' | Starter (Real Player: Caleb Downs)
      {num: 2,name: 'Collin Downs',pos: 'FS',ovr: 83,arch: 'Deep Centerfielder',role: 'Franchise Future DB',age: 21,birthday: '2004-12-30',college: 'Ohio State',height: 72,weight: 205,experience_years: 0,clutch_factor: 88,draftYear: 2026, draftTeam: 'DAL',draftRound: 1,draftPick: 15,spd: 90, acc: 92, agi: 91, str: 72, awr: 80, sta: 94, inj: 96,cat: 82, rte: 40, spectacularCatch: 78, jump: 88, changeOfDirection: 91, playRecognition: 82, bsv: 70,tak: 79, psr: 20, cov: 85, hitPower: 76, zoneCoverage: 87, manCoverage: 80, press: 72,potential: 96,contract: {totalValue: 16.4, incentiveCap: 17.5, yearsRemaining: 4, expiryYear: 2030,noTradeClause: false, rollingGuarantee: 16.4,annualBreakdown: [{ year: 2026, cash: 3.6 }, { year: 2027, cash: 4.0 }, { year: 2028, cash: 4.2 }, { year: 2029, cash: 4.6 }]},awards: []},
      // 🌟 position: 'FS' | 2nd String (Real Player: Reddy Steward)
      {num: 30,name: 'Ray Steward',pos: 'FS',ovr: 73,arch: 'Hybrid Safety',role: 'Backup Free Safety',age: 25,birthday: '2001-05-04',college: 'Troy',height: 71,weight: 180,experience_years: 2,clutch_factor: 73,draftYear: 2024,draftTeam: 'BUF',draftRound: 7,draftPick: 244,spd: 90, acc: 89, agi: 88, str: 60, awr: 71, sta: 85, inj: 88,cat: 64, rte: 26, changeOfDirection: 88, playRecognition: 71, bsv: 65,tak: 61, psr: 10, cov: 73, hitPower: 50, zoneCoverage: 70, manCoverage: 74, press: 72,potential: 79,contract: {totalValue: 2.1, incentiveCap: 2.4, yearsRemaining: 2, expiryYear: 2028,noTradeClause: false, rollingGuarantee: 0.2,annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.1 } ]},awards: []},
      // 🌟 position: 'FS' | 3rd String (Real Player: Zion Childress)
      {num: 31,name: 'Zachary Childress',pos: 'FS',ovr: 72,arch: 'Hybrid Safety',role: 'Safety Roster Depth',age: 24,birthday: '2001-09-18',college: 'Kentucky',height: 72,weight: 195,experience_years: 0,clutch_factor: 72,draftYear: 2026,draftTeam: 'DAL',draftRound: 7,draftPick: 244,spd: 87, acc: 88, agi: 85, str: 68, awr: 68, sta: 85, inj: 90,cat: 68, playRecognition: 70,tak: 72, psr: 12, cov: 71, hitPower: 70, zoneCoverage: 72, manCoverage: 64, press: 50,potential: 81,contract: {totalValue: 2.8, incentiveCap: 3.1, yearsRemaining: 4, expiryYear: 2030,noTradeClause: false, rollingGuarantee: 0.08,annualBreakdown: [ { year: 2026, cash: 0.65 }, { year: 2027, cash: 0.70 }, { year: 2028, cash: 0.72 } ]},awards: [] }
    ],
  },

  NYE: {
    abbr: 'NYE', team: 'New York Empire',
    coaching: { hc: 'John Harbaugh', off: 'Vertical Attack', def: 'Hybrid', fourthDownAggression: 90, tempo: 'Fast', notes: 'Dart-led RPO + Skattebo power; Harbaugh aggressive on 4th down' },
    players: [
      // Real Player: Jaxson Dart (Giants 1st Round Franchise QB Selection)
      { num: 6, name: 'Jason Dart', pos: 'QB', ovr: 81, arch: 'Dual Threat', role: 'Franchise Future QB', age: 23, birthday: '2003-05-13', college: 'Ole Miss', height: 74, weight: 225, experience_years: 1, clutch_factor: 88, draftYear: 2025, draftTeam: 'NYE', draftRound: 1, draftPick: 25, spd: 86, acc: 88, agi: 85, str: 72, awr: 82, sta: 93, inj:86, thp: 90, tha: 84, throwOnRun: 86, throwUnderPressure: 80, breakSack: 82, playAction: 85, juke: 74, breakTackle: 65, stiffArm: 55, elusiveness: 76, changeOfDirection: 84, ballCarrying: 78, playRecognition: 20, bsv: 75, skinTone: 2, faceIdx: 1, hairIdx: 4, hairColor: 'brown', tend: [ 'scramble_often', 'rpo_run', 'aggressive_deep', 'escape_pressure', 'quick_release', 'off_platform' ], potential: 93, contract: { totalValue: 15.6, incentiveCap: 16.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 15.6, annualBreakdown: [ { year: 2026, cash: 3.4 }, { year: 2027, cash: 3.9 }, { year: 2028, cash: 4.5 } ] }, awards: [ ] 
      },

      // Real Player: Jameis Winston (Giants Veteran Backup QB Acquisition)
      { num: 19, name: 'Jordan West', pos: 'QB', ovr: 75, arch: 'Gunslinger', role: 'Primary Backup QB', age: 32, birthday: '1994-01-06', college: 'Florida State', height: 76, weight: 231, experience_years: 11, clutch_factor: 82, draftYear: 2015, draftTeam: 'TB', draftRound: 1, draftPick: 1, spd: 73, acc: 75, agi: 71, str: 74, awr: 76, sta: 88, inj: 86, thp: 92, tha: 78, throwOnRun: 75, throwUnderPressure: 72, breakSack: 76, playAction: 82, juke: 50, breakTackle: 58, stiffArm: 60, elusiveness: 55, changeOfDirection: 70, ballCarrying: 68, playRecognition: 15, bsv: 66, skinTone: 6, faceIdx: 8, hairIdx: 4, hairColor: 'black', tend: [ 'aggressive_deep', 'high_variance', 'loves_deep_shots', 'aggressive' ], potential: 76, contract: { totalValue: 4.0, incentiveCap: 5.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.5, annualBreakdown: [ { year: 2026, cash: 4.0 } ] }, awards: [ { icon: "🏆", label: "HEISMAN TROPHY", desc: "College Football MVP", year: 2013 } ]
      },
      // Real Player: Brandon Allen (Giants Third-String Veteran Depth)
      { num: 12, name: 'Blake Adams', pos: 'QB', ovr: 67, arch: 'Game_Manager', role: 'Reserve QB', age: 33, birthday: '1992-09-05', college: 'Arkansas', height: 74, weight: 209, experience_years: 10, clutch_factor: 73, draftYear: 2016, draftTeam: 'JAX', draftRound: 6, draftPick: 201, spd: 68, acc: 70, agi: 68, str: 62, awr: 73, sta: 82, inj: 85, thp: 83, tha: 76, throwOnRun: 72, throwUnderPressure: 74, breakSack: 65, playAction: 78, juke: 45, breakTackle: 40, stiffArm: 35, elusiveness: 48, changeOfDirection: 65, ballCarrying: 72, playRecognition: 18, bsv: 72, skinTone: 0, faceIdx: 3, hairIdx: 1, hairColor: 'brown', tend: [ 'check_down', 'safe_decisions', 'pocket_passer' ], potential: 67, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: []
      },
      // Real Player: Cam Skattebo (Giants high-impact physical running back)
      { num: 44, name: 'Gage Henderson', pos: 'RB', ovr: 85, arch: 'Power', role: 'Primary Power Back', age: 24, birthday: '2002-02-05', college: 'Arizona State', height: 69, weight: 220, experience_years: 1, clutch_factor: 86, draftYear: 2025, draftTeam: 'NYE', draftRound: 4, draftPick: 105, spd: 84, acc: 89, agi: 85, str: 90, awr: 80, sta: 92, inj: 94, juke: 78, breakTackle: 93, stiffArm: 88, elusiveness: 70, changeOfDirection: 82, ballCarrying: 85, bsv: 84, cat: 78, rte: 64, catchingTraffic: 75, blk: 70, leadBlocking: 65, impactBlocking: 78, skinTone: 4, faceIdx: 2, hairIdx: 0, hairColor: 'black', tend: ['break_tackles', 'patient_runner', 'heavy_hit'], contract: { totalValue: 4.8, incentiveCap: 5.2, yearsRemaining: 2, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.1, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.3 } ] }, awards: []
      },

      // Real Player: Patrick Ricard (Giants powerhouse veteran lead blocker addition)
      { num: 42, name: 'Preston Rickert', pos: 'FB', ovr: 83, arch: 'Blocking', role: 'Starting Lead Blocker', age: 32, birthday: '1994-05-27', college: 'Maine', height: 75, weight: 305, experience_years: 9, clutch_factor: 80, draftYear: 2017, draftTeam: 'BAL', draftRound: 7, draftPick: 257, spd: 70, acc: 75, agi: 68, str: 94, awr: 89, sta: 88, inj: 95, juke: 30, breakTackle: 78, stiffArm: 80, ballCarrying: 82, bsv: 85, cat: 65, rte: 40, catchingTraffic: 72, blk: 89, leadBlocking: 94, impactBlocking: 92, rbp: 90, rbf: 82, skinTone: 0, faceIdx: 5, hairIdx: 1, hairColor: 'brown', tend: ['block_tight', 'block_inside', 'break_tackles'], contract: { totalValue: 4.0, incentiveCap: 4.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.0, annualBreakdown: [ { year: 2026, cash: 4.0 } ] }, awards: [ { icon: "🏆", label: "ALL-CONFERENCE FB", desc: "Elite Pro Bowl Blocker", year: 2023 } ]
      },

      // ==========================================
      // 🏈 WIDE RECEIVERS (WR)
      // ==========================================

      // Real Player: Malik Nabers (Elite Franchise Playmaker)
      { num: 1, name: 'Marcus Chase', pos: 'WR', ovr: 90, arch: 'Deep Threat', role: 'Franchise Primary Weapon', age: 23, birthday: '2003-07-28', college: 'LSU', height: 72, weight: 200, experience_years: 2, clutch_factor: 94, draftYear: 2024, draftTeam: 'NYG', draftRound: 1, draftPick: 6, spd: 94, acc: 95, agi: 93, str: 68, awr: 88, sta: 94, inj: 92, cat: 91, rte: 88, catchingTraffic: 86, spectacularCatch: 93, release: 88, jump: 92, juke: 91, elusiveness: 92, changeOfDirection: 94, ballCarrying: 88, bsv: 84, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tend: ['yac_threat', 'deep_threat', 'loves_deep_shots'], potential: 96, contract: { totalValue: 29.2, incentiveCap: 29.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 29.2, annualBreakdown: [ { year: 2026, cash: 5.1 }, { year: 2027, cash: 6.8 } ] }, awards: [ { icon: "🏆", label: "ALL-ROOKIE SELECTION", desc: "Phenomenal Debut Campaign breakout", year: 2024 } ] },

      // Real Player: Darnell Mooney (Dynamic Speed Burst & Route Technician)
      { num: 11, name: 'Darian Drake', pos: 'WR', ovr: 81, arch: 'Slot Specialist', role: 'Starting Inside Target', age: 28, birthday: '1997-10-29', college: 'Tulane', height: 71, weight: 173, experience_years: 6, clutch_factor: 82, draftYear: 2020, draftTeam: 'CHI', draftRound: 5, draftPick: 173, spd: 91, acc: 92, agi: 90, str: 54, awr: 83, sta: 89, inj: 86, cat: 82, rte: 84, catchingTraffic: 75, spectacularCatch: 81, release: 78, jump: 84, juke: 86, elusiveness: 88, changeOfDirection: 91, ballCarrying: 76, bsv: 74, skinTone: 2, faceIdx: 5, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat', 'crisp_routes'], potential: 81, contract: { totalValue: 39.0, incentiveCap: 41.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 26.0, annualBreakdown: [ { year: 2026, cash: 13.0 } ] }, awards: [] },

      // Real Player: Odell Beckham Jr. (Veteran Master Route Technician)
      { num: 13, name: 'Dorian Moon', pos: 'WR', ovr: 82, arch: 'Route Technician', role: 'Starting Boundary Target', age: 33, birthday: '1992-11-05', college: 'LSU', height: 71, weight: 200, experience_years: 12, clutch_factor: 91, draftYear: 2014, draftTeam: 'NYG', draftRound: 1, draftPick: 12, spd: 87, acc: 89, agi: 90, str: 62, awr: 88, sta: 84, inj: 78, cat: 88, rte: 86, catchingTraffic: 84, spectacularCatch: 94, release: 84, jump: 89, juke: 82, elusiveness: 80, changeOfDirection: 88, ballCarrying: 80, bsv: 78, skinTone: 2, faceIdx: 1, hairIdx: 5, hairColor: 'black', tend: ['crisp_routes', 'loves_medium_shots', 'spectacular_catch_magnet'], potential: 82, contract: { totalValue: 6.5, incentiveCap: 7.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 3.0, annualBreakdown: [ { year: 2026, cash: 6.5 } ] }, awards: [ { icon: "🏟️", label: "GIANTS LEGACY ICON", desc: "Multi-Year Pro Bowl Honors", year: 2016 } ] },

      // Real Player: Gunner Olszewski (Slot Operator & Returning Specialist)
      { num: 3, name: 'Oliver Beckett', pos: 'WR', ovr: 79, arch: 'Slot Specialist', role: 'Starting Inside Target', age: 29, birthday: '1996-11-26', college: 'Bemidji State', height: 70, weight: 190, experience_years: 7, clutch_factor: 83, draftYear: 2019, draftTeam: 'NE', draftRound: 7, draftPick: 257, spd: 89, acc: 91, agi: 91, str: 58, awr: 82, sta: 88, inj: 86, cat: 80, rte: 82, catchingTraffic: 76, release: 72, jump: 80, juke: 86, elusiveness: 88, changeOfDirection: 91, ballCarrying: 82, bsv: 84, skinTone: 0, faceIdx: 4, hairIdx: 1, hairColor: 'brown', tend: ['loves_short_shots', 'yac_threat', 'return_specialist'], potential: 79, contract: { totalValue: 2.2, incentiveCap: 2.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: [ { icon: "🏆", label: "ALL-PRO RETURNER", desc: "League Leading Return Phenom", year: 2020 } ] },

      // Real Player: Calvin Austin III (Dynamic Speed Scatter Element)
      { num: 15, name: 'Carter Austin', pos: 'WR', ovr: 76, arch: 'Deep Threat', role: 'Speed Utility Depth', age: 27, birthday: '1999-03-24', college: 'Memphis', height: 69, weight: 162, experience_years: 4, clutch_factor: 74, draftYear: 2022, draftTeam: 'PIT', draftRound: 4, draftPick: 138, spd: 95, acc: 94, agi: 92, str: 48, awr: 76, sta: 86, inj: 84, cat: 76, rte: 74, catchingTraffic: 68, spectacularCatch: 78, release: 70, jump: 84, juke: 88, elusiveness: 91, changeOfDirection: 93, ballCarrying: 72, bsv: 70, skinTone: 2, faceIdx: 12, hairIdx: 4, hairColor: 'black', tend: ['deep_threat', 'yac_threat', 'loves_deep_shots'], potential: 77, contract: { totalValue: 1.4, incentiveCap: 1.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: [] },

      // Real Player: Malachi Fields (Physical Red-Zone Target Asset)
      { num: 74, name: 'Mason Fields', pos: 'WR', ovr: 75, arch: 'Possession', role: 'Rookie Receiver Prospect', age: 22, birthday: '2004-02-10', college: 'Virginia', height: 76, weight: 220, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'NYG', draftRound: 3, draftPick: 70, spd: 86, acc: 88, agi: 83, str: 78, awr: 72, sta: 86, inj: 91, cat: 79, rte: 73, catchingTraffic: 83, spectacularCatch: 81, release: 75, jump: 88, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tend: ['contested_catch', 'red_zone_target', 'loves_medium_shots'], potential: 86, contract: { totalValue: 5.4, incentiveCap: 5.7, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.25 } ] }, awards: [] },

      // Real Player: Isaiah Likely (Giants major elite tight end signing marquee)
      { num: 18, name: 'Isaac Lane', pos: 'TE', ovr: 86, arch: 'Receiving', role: 'Elite Tight End', age: 26, birthday: '2000-04-18', college: 'Coastal Carolina', height: 76, weight: 247, experience_years: 4, clutch_factor: 89, draftYear: 2022, draftTeam: 'BAL', draftRound: 4, draftPick: 139, spd: 85, acc: 88, agi: 86, str: 78, awr: 87, sta: 92, inj: 90, cat: 86, rte: 84, catchingTraffic: 85, spectacularCatch: 82, release: 76, jump: 88,juke: 74, breakTackle: 70, elusiveness: 72, changeOfDirection: 85, ballCarrying: 78, bsv: 80,blk: 72, leadBlocking: 68, impactBlocking: 74, pbp: 66, rbp: 71,skinTone: 2, faceIdx: 6, hairIdx: 3, hairColor: 'black',tend: ['Vertical_Threat', 'yac_threat', 'loves_medium_shots'],contract: {totalValue: 48.0, incentiveCap: 52.0, yearsRemaining: 3, expiryYear: 2029,noTradeClause: true, rollingGuarantee: 28.5,annualBreakdown: [ { year: 2026, cash: 15.5 }, { year: 2027, cash: 16.0 }, { year: 2028, cash: 16.5 } ] },awards: [] },
      // Real Player: Theo Johnson (Giants elite high-athleticism secondary tight end)
      {num: 84,name: 'Thomas Jennings',pos: 'TE',ovr: 78,arch: 'Vertical',role: 'Starting Tight End Depth',age: 25,birthday: '2001-02-26',college: 'Penn State',height: 78, weight: 264,experience_years: 2,clutch_factor: 78,draftYear: 2024,draftTeam: 'NYE',draftRound: 4,draftPick: 107,spd: 87, acc: 89, agi: 82, str: 82, awr: 78, sta: 90, inj: 91, cat: 78, rte: 74, catchingTraffic: 76, spectacularCatch: 75, release: 68, jump: 90,juke: 60, breakTackle: 68, elusiveness: 62, changeOfDirection: 78, ballCarrying: 74, bsv: 73,blk: 76, leadBlocking: 74, impactBlocking: 79, pbp: 70, rbp: 75,skinTone: 0, faceIdx: 2, hairIdx: 1, hairColor: 'brown',tend: ['Vertical_Threat', 'Blocking', 'loves_medium_shots'],contract: {totalValue: 5.2, incentiveCap: 5.6, yearsRemaining: 2, expiryYear: 2028,noTradeClause: false, rollingGuarantee: 1.8,annualBreakdown: [ { year: 2026, cash: 1.2 }, { year: 2027, cash: 1.4 } ] },awards: [] },
      // Real Player: Andrew Thomas (Elite Franchise Left Tackle)
      { num: 78, name: 'Adrian Thomas', pos: 'LT', ovr: 92, arch: 'Pass Protector', role: 'Franchise Left Tackle', age: 27, birthday: '1999-01-22', college: 'Georgia', height: 77, weight: 315, experience_years: 6, clutch_factor: 91, draftYear: 2020, draftTeam: 'NYE', draftRound: 1, draftPick: 4, spd: 68, acc: 74, agi: 72, str: 93, awr: 94, sta: 95, inj: 88, blk: 93, leadBlocking: 86, impactBlocking: 91, pbp: 95, rbp: 90, pbf: 94, rbf: 88, potential: 94, contract: { totalValue: 117.5, incentiveCap: 120.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 67.0, annualBreakdown: [ { year: 2026, cash: 19.5 }, { year: 2027, cash: 21.0 }, { year: 2028, cash: 22.5 }, { year: 2029, cash: 23.5 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Anchor", year: 2024 } ] },
      // Real Player: Jon Runyan Jr. (Starting Guard Veteran)
      { num: 76, name: 'Jordan Rutherford', pos: 'LG', ovr: 80, arch: 'Pass Protector', role: 'Starting Left Guard', age: 28, birthday: '1997-08-08', college: 'Michigan', height: 76, weight: 307, experience_years: 6, clutch_factor: 84, draftYear: 2020, draftTeam: 'GB', draftRound: 6, draftPick: 192, spd: 64, acc: 71, agi: 70, str: 86, awr: 87, sta: 93, inj: 95, blk: 81, leadBlocking: 76, impactBlocking: 79, pbp: 85, rbp: 78, pbf: 83, rbf: 76, potential: 82, contract: { totalValue: 30.0, incentiveCap: 32.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 17.0, annualBreakdown: [ { year: 2026, cash: 10.0 }, { year: 2027, cash: 10.0 } ] }, awards: []
      },
// Real Player: J.C. Davis (Giants 6th Round Developmental Tackle Option)
      { num: 67, name: 'Jared Dawson', pos: 'LT', ovr: 70, arch: 'Pass Protector', role: 'Offensive Line Prospect', age: 23, birthday: '2003-04-12', college: 'Illinois', height: 76, weight: 322, experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'NYG', draftRound: 6, draftPick: 192, spd: 64, acc: 70, agi: 68, str: 88, awr: 68, sta: 86, inj: 91, blk: 71, leadBlocking: 68, impactBlocking: 73, pbp: 74, rbp: 68, pbf: 75, rbf: 66, potential: 83, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 0.92 }, { year: 2027, cash: 0.98 }, { year: 2028, cash: 1.05 }, { year: 2029, cash: 1.15 } ] }, awards: [] },
      // Real Player: John Michael Schmitz (Starting Center Core)
      { num: 61, name: 'Justin Schmidt', pos: 'C', ovr: 79, arch: 'Athletic', role: 'Starting Center', age: 27, birthday: '1999-03-19', college: 'Minnesota', height: 75, weight: 320, experience_years: 3, clutch_factor: 80, draftYear: 2023, draftTeam: 'NYG', draftRound: 2, draftPick: 57, spd: 65, acc: 70, agi: 73, str: 88, awr: 83, sta: 92, inj: 87, blk: 80, leadBlocking: 83, impactBlocking: 78, pbp: 79, rbp: 81, pbf: 77, rbf: 82, potential: 85, contract: { totalValue: 6.4, incentiveCap: 6.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.6, annualBreakdown: [ { year: 2026, cash: 1.6 } ] },  awards: []  },
      // Real Player: Lucas Patrick (Experienced Multi-Position Interior Anchor)
      { num: 62, name: 'Logan Pace', pos: 'C', ovr: 73, arch: 'Run Blocker', role: 'Interior Swing Reserve', age: 32, birthday: '1993-07-30', college: 'Duke', height: 75, weight: 313, experience_years: 9, clutch_factor: 79, draftYear: 2016, draftTeam: 'GB', draftRound: 7, draftPick: 260, spd: 59, acc: 66, agi: 63, str: 86, awr: 82, sta: 85, inj: 80, blk: 74, leadBlocking: 75, impactBlocking: 72, pbp: 71, rbp: 76, pbf: 72, rbf: 74, potential: 73, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: []
      },
      // Real Player: Aaron Stinnie (Veteran Guard Depth Asset)
      { num: 73, name: 'Austin Stone', pos: 'RG', ovr: 74, arch: 'Run Blocker', role: 'Interior Line Reserve', age: 32, birthday: '1994-02-17', college: 'James Madison', height: 75, weight: 312, experience_years: 8, clutch_factor: 74, draftYear: 2018, draftTeam: 'TEN', draftRound: 7, draftPick: 257, spd: 58, acc: 64, agi: 62, str: 87, awr: 80, sta: 84, inj: 82, blk: 75, leadBlocking: 77, impactBlocking: 76, pbp: 72, rbp: 78, pbf: 70, rbf: 75, potential: 74, contract: { totalValue: 1.5, incentiveCap: 1.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: []
      },
      // Real Player: Francis Mauigoa (Giants Elite 1st Round Rookie Guard)
      { num: 70, name: 'Franklin Maui', pos: 'RG', ovr: 82, arch: 'Run Blocker', role: 'Starting Right Guard', age: 20, birthday: '2006-01-31', college: 'Miami', height: 78, weight: 335, experience_years: 0, clutch_factor: 85, draftYear: 2026, draftTeam: 'NYE', draftRound: 1, draftPick: 10, spd: 71, acc: 80, agi: 76, str: 94, awr: 78, sta: 94, inj: 96, blk: 84, leadBlocking: 88, impactBlocking: 92, pbp: 80, rbp: 89, pbf: 79, rbf: 86, potential: 95, contract: { totalValue: 30.9, incentiveCap: 31.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 30.9, annualBreakdown: [ { year: 2026, cash: 19.8 }, { year: 2027, cash: 3.1 }, { year: 2028, cash: 3.6 }, { year: 2029, cash: 4.4 } ] }, awards: [ { icon: "🏆", label: "JACOBS BLOCKING TROPHY", desc: "ACC Best Lineman Award", year: 2025 } ]
      },
      // Real Player: Jermaine Eluemunor (Versatile Starting Lineman)
      { num: 72, name: 'Julian Elam', pos: 'RT', ovr: 81, arch: 'Run Blocker', role: 'Starting Right Tackle', age: 31, birthday: '1994-11-27', college: 'Texas A&M', height: 76, weight: 330, experience_years: 9, clutch_factor: 82, draftYear: 2017, draftTeam: 'BAL', draftRound: 5, draftPick: 159, spd: 62, acc: 68, agi: 65, str: 91, awr: 85, sta: 90, inj: 91, blk: 82, leadBlocking: 80, impactBlocking: 84, pbp: 80, rbp: 84, pbf: 78, rbf: 83, potential: 81, contract: { totalValue: 14.0, incentiveCap: 15.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 6.75, annualBreakdown: [ { year: 2026, cash: 7.0 } ] }, awards: [] },
      // Real Player: Marcus Mbow (Giants Primary High-Promise Swing Piece)
      { num: 75, name: 'Miles Bowan', pos: 'RT', ovr: 75, arch: 'Athletic', role: 'Primary Swing Tackle', age: 23, birthday: '2003-01-14', college: 'Purdue', height: 77, weight: 305, experience_years: 1, clutch_factor: 78, draftYear: 2025, draftTeam: 'NYE', draftRound: 5, draftPick: 145, spd: 70, acc: 76, agi: 74, str: 89, awr: 75, sta: 88, inj: 89, blk: 76, leadBlocking: 78, impactBlocking: 80, pbp: 74, rbp: 77, pbf: 75, rbf: 76, potential: 86, contract: { totalValue: 4.3, incentiveCap: 4.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.31, annualBreakdown: [ { year: 2026, cash: 1.0 }, { year: 2027, cash: 1.1 }, { year: 2028, cash: 1.2 } ] }, awards: []
      },
      // 🌟 Real Player: Abdul Carter (Giants blue-chip Edge Rookie)
      { num: 3, name: 'Xavier Carter', pos: 'RE', ovr: 81, arch: 'Speed Rusher', role: 'Rising Star Edge', draftPick: 3, draftRound: 1, draftYear: 2025, draftTeam: 'NYE', age: 22, experience_years: 1, inj: 91, sta: 88, clutch_factor: 82, spd: 92, agi: 88, str: 78, awr: 74, thp: 15, tha: 10, throwOnRun: 10, throwUnderPressure: 12, breakSack: 20, playAction: 10, skinTone: 2, faceIdx: 8, hairIdx: 2, hairColor: 'black', facialHair: 'none', tend: ['edge_speed', 'jump_snap', 'pass_rush_finesse'], contract: { totalValue: 38.5, incentiveCap: 40.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 38.5, annualBreakdown: [ { year: 2026, cash: 8.8 }, { year: 2027, cash: 9.6 }, { year: 2028, cash: 10.4 } ] }, awards: [] 
      },
// 🛡️ Real Player: Kayvon Thibodeaux (Giants Edge rusher)
      { num: 5, name: 'Darius Gentry', pos: 'LE', ovr: 80, arch: 'Pass Rusher', role: 'Edge Rotation Anchor',age: 25, birthday: '2000-12-15', college: 'Oregon', height: 77, weight: 258, experience_years: 4, clutch_factor: 84, draftYear: 2022, draftTeam: 'NYE', draftRound: 1, draftPick: 5, spd: 88, acc: 89, agi: 84, str: 82, awr: 80, sta: 88, inj: 90, pbp: 45, rbp: 50, pbf: 40, rbf: 45, powerMoves: 82, finesseMoves: 78, tak: 76, psr: 83, cov: 35, hitPower: 80, zoneCoverage: 32, manCoverage: 25, press: 10, potential: 85, contract: { totalValue: 31.3, incentiveCap: 33.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 31.3, annualBreakdown: [ { year: 2026, cash: 11.8 } ] }, awards: []
      },
      // Real Player: Brian Burns (Giants franchise elite edge star)
      { num: 0, name: 'Marcus Blaze', pos: 'LE', ovr: 91, arch: 'Pass Rusher', role: 'Elite Edge Rusher', draftPick: 16, draftRound: 1, draftYear: 2019, draftTeam: 'CAR', age: 28, experience_years: 7, inj: 89, sta: 92, clutch_factor: 88, spd: 89, agi: 91, str: 82, awr: 89, thp: 20, tha: 15,throwOnRun: 12, throwUnderPressure: 15, breakSack: 25, playAction: 10, skinTone: 2, faceIdx: 3, hairIdx: 6, hairColor: 'black', facialHair: 'goatee', tend: ['swim_move', 'speed_bend', 'edge_speed'], contract: { totalValue: 141.0, incentiveCap: 150.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 87.5, annualBreakdown: [ { year: 2026, cash: 28.2 }, { year: 2027, cash: 29.0 }, { year: 2028, cash: 30.5 } ] }, awards: [ { icon: "🏟️", label: "ALL-IRON SELECTION", desc: "Multi-Year Pro Bowler", year: 2025 } ] 
      },

      // Real Player: Chauncey Golston
      { num: 57, name: 'Charles Griffin', pos: 'RE', ovr: 77, arch: 'Situational Rusher', role: 'Defensive Line Rotation', age: 28, birthday: '1998-02-10', college: 'Iowa', height: 77, weight: 277, experience_years: 6, clutch_factor: 78, draftYear: 2021, draftTeam: 'DAL', draftRound: 3, draftPick: 84, spd: 78, acc: 82, agi: 76, str: 84, awr: 80, sta: 84, inj: 88, pbp: 55, rbp: 65, pbf: 50, rbf: 60, powerMoves: 78, finesseMoves: 74, playRecognition: 82, tak: 79, psr: 77, cov: 40, hitPower: 76, zoneCoverage: 35, manCoverage: 28, press: 15, potential: 80, contract: { totalValue: 3.4, incentiveCap: 3.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 3.4 } ] }, awards: []
      },
      // Real Player: D.J. Reader
      { num: 98, name: 'Devon Anchor', pos: 'DT', ovr: 85, arch: 'Nose Tackle', role: 'Interior Run Anchor', age: 32, birthday: '1994-07-01', college: 'Clemson', height: 75, weight: 335, experience_years: 10, clutch_factor: 87, draftYear: 2016, draftTeam: 'HOU', draftRound: 5, draftPick: 166, spd: 62, acc: 68, agi: 58, str: 96, awr: 92, sta: 85, inj: 82, tak: 88, psr: 72, cov: 20, hitPower: 86, zoneCoverage: 15, manCoverage: 10, press: 5, pbp: 84, rbp: 92, pbf: 70, rbf: 75, powerMoves: 86, finesseMoves: 60, playRecognition: 94, potential: 85, contract: { totalValue: 12.5, incentiveCap: 14.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 6.25, annualBreakdown: [ { year: 2026, cash: 6.25 }, { year: 2027, cash: 6.25 } ] }, awards: [] 
      },
      // 🛡️ Real Player: Shelby Harris (Veteran run wall interior defender)
      { num: 93, name: 'Sterling Harris',  pos: 'DT', ovr: 78,  arch: 'Run Wall', role: 'Defensive Rotation', draftPick: 235, draftRound: 7, draftYear: 2014, draftTeam: 'OAK', age: 34, experience_years: 12, inj: 80, sta: 82, clutch_factor: 80, spd: 65, agi: 60, str: 89, awr: 86, tak:78, hitPower:80, thp: 10, tha: 5, throwOnRun: 5, throwUnderPressure: 5, breakSack: 35, playAction: 5, skinTone: 2, faceIdx: 11, hairIdx: 1, hairColor: 'black', facialHair: 'beard', tend: ['hand_swipe', 'line_contain', 'pass_tipping'], contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: [] 
      },

      // 🛡️ Real Player: Darius Alexander (Giants rising young interior tackle)
      { num: 91, name: 'Zane Alexander', pos: 'DT', ovr: 77, arch: 'Interior Penetrator', role: 'Defensive Rotation', draftPick: 74, draftRound: 3, draftYear: 2025, draftTeam: 'NYG', age: 23, experience_years: 1, inj: 88, sta: 84, clutch_factor: 78, spd: 71, agi: 69, str: 88, awr: 75, tak:81, psr:79, hitPower:83, press:59, thp: 10, tha: 5, throwOnRun: 5, throwUnderPressure: 5, breakSack: 28, playAction: 5, skinTone: 2, faceIdx: 14, hairIdx: 2, hairColor: 'black', facialHair: 'none', tend: ['pocket_push', 'inside_hand_placement'], contract: { totalValue: 5.9, incentiveCap: 6.3, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.8, annualBreakdown: [ { year: 2026, cash: 1.2 }, { year: 2027, cash: 1.4 } ] }, awards: []
      },

      // 🌟 Real Player: Arvell Reese (Giants top-5 draft selection linebacker breakout)
      { num: 52, name: 'Arvell Sterling', pos: 'LB', ovr: 79, arch: 'Run Stuffer', role: 'Elite Rookie Prospect', age: 20, birthday: '2005-11-20', college: 'Ohio State', height: 76, weight: 243, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'NYE', draftRound: 1, draftPick: 5, spd: 88, acc: 90, agi: 84, str: 85, awr: 71, sta: 89, inj: 93, thp: 18, tha: 12, throwOnRun: 10, throwUnderPressure: 11, breakSack: 22, playAction: 10, playRecognition: 74, tak: 82, psr: 76, cov: 68, hitPower: 86, zoneCoverage: 70, manCoverage: 62, press: 45, potential: 94, contract: { totalValue: 47.8, incentiveCap: 49.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 47.8, annualBreakdown: [ { year: 2026, cash: 11.2 }, { year: 2027, cash: 11.8 }, { year: 2028, cash: 12.2 }, { year: 2029, cash: 12.6 } ] }, awards: [] 
      },

      // 🛡️ Real Player: Micah McFadden (Giants starting Inside Linebacker)
    { num: 57, name: 'Luke McFadden', pos: 'MLB', ovr: 80, arch: 'Run Stuffer', role: 'Starting Linebacker', draftPick: 146, draftRound: 5, draftYear: 2022, draftTeam: 'NYE', age: 26, experience_years: 4, inj: 86, sta: 89, clutch_factor: 82, spd: 84, agi: 81, str: 82, awr: 80, thp: 15, tha: 10, throwOnRun: 5, throwUnderPressure: 5, breakSack: 20, playAction: 10, tak: 78, psr: 74, cov: 72, hitPower: 84, zoneCoverage: 76, manCoverage: 68, press: 50, potential: 84, skinTone: 2, faceIdx: 2, hairIdx: 1, hairColor: 'blonde', facialHair: 'none', tend: ['gap_shoot', 'heavy_hit', 'blitz_a_gap'], contract: { totalValue: 4.1, incentiveCap: 4.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: []
      },

      // Real Player: Tremaine Edmunds (Giants free agent middle linebacker)
      { num: 49, name: 'Preston Empire', pos: 'LB', ovr: 86, arch: 'Run-Stuffing LB', role: 'Defensive Captain',
draftPick: 16, draftRound: 1, draftYear: 2018, draftTeam: 'BUF', age: 28, experience_years: 8, inj: 87, sta: 92, clutch_factor: 86, spd: 86, agi: 85, str: 84, awr: 90, thp: 22, tha: 14, throwOnRun: 11, throwUnderPressure: 15, breakSack: 24, playAction: 10, skinTone: 2, faceIdx: 4, hairIdx: 9, hairColor: 'black', facialHair: 'beard', tend: ['zone_drop', 'contain_outside', 'heavy_hit'], 
contract: { totalValue: 36.0, incentiveCap: 39.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 23.7, annualBreakdown: [ 
{ year: 2026, cash: 12.0 }, { year: 2027, cash: 12.0 } ] }, 
awards: [ { icon: "🏆", label: "DEFENSIVE MVP", desc: "All-Pro Honor", year: 2023 } ] },
      // Real Player: Andru "Dru" Phillips
      { num: 22, name: 'Austin Vector', pos: 'CB', ovr: 82, arch: 'Zone Coverer', role: 'Starting Slot DB', age: 24, birthday: '2001-11-30', college: 'Kentucky', height: 71, weight: 180, experience_years: 2, clutch_factor: 78, draftYear: 2024, draftTeam: 'NYE', draftRound: 3, draftPick: 70, spd: 91, acc: 93, agi: 92, str: 72, awr: 82, sta: 91, inj: 90, cat: 75, rte: 35, catchingTraffic: 62, spectacularCatch: 68, release: 50, jump: 85, juke: 62, breakTackle: 45, changeOfDirection: 91, playRecognition: 80, tak:74, bsv: 68, psr: 16, cov: 81, hitPower: 68, zoneCoverage: 83, manCoverage: 81, press: 75, potential: 86, contract: { totalValue: 5.8, incentiveCap: 6.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.4, annualBreakdown: [ 
{ year: 2026, cash: 1.3 }, { year: 2027, cash: 1.5 } ] }, awards: [] 
      },

      // Real Player: Paulson Adebo
      { num: 29, name: 'Preston Adebo', pos: 'CB', ovr: 82, arch: 'Man Specialist', role: 'Primary Cornerback', age: 27, birthday: '1999-07-03', college: 'Stanford', height: 73, weight: 198, experience_years: 5, clutch_factor: 88, draftYear: 2021, draftTeam: 'NO', draftRound: 3, draftPick: 76, spd: 91, acc: 92, agi: 90, str: 70, awr: 86, sta: 92, inj: 89, cat: 80, rte: 35, catchingTraffic: 68, spectacularCatch: 78, release: 55, jump: 88, juke: 58, breakTackle: 48, changeOfDirection: 89, playRecognition: 86, bsv: 72, tak: 72, psr: 12, cov: 82, hitPower: 66, zoneCoverage: 79, manCoverage: 84, press: 85, potential: 88,
        contract: { totalValue: 54.0, incentiveCap: 58.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 34.75, annualBreakdown: [ { year: 2026, cash: 17.5 }, { year: 2027, cash: 18.0 } ] }, awards: []
      },

      // Real Player: Greg Newsome II
      { num: 20, name: 'Gabriel Cross', pos: 'CB', ovr: 83, arch: 'Zone Coverer', role: 'Starting Cornerback', age: 26, birthday: '2000-05-18', college: 'Northwestern', height: 72, weight: 192, experience_years: 5, clutch_factor: 80, draftYear: 2021, draftTeam: 'CLE', draftRound: 1, draftPick: 26, spd: 93, acc: 92, agi: 94, str: 66, awr: 85, sta: 90, inj: 83, cat: 78, rte: 40, catchingTraffic: 60, spectacularCatch: 72, release: 60, jump: 85, juke: 62, breakTackle: 40, changeOfDirection: 93, playRecognition: 84, bsv: 70, tak: 65, psr: 10, cov: 84, hitPower: 60, zoneCoverage: 86, manCoverage: 80, press: 75, potential: 87, contract: { totalValue: 8.0, incentiveCap: 9.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 8.0, annualBreakdown: [ { year: 2026, cash: 8.0 } ] },  awards: [] },

      // 📉 Real Player: Deonte Banks (Giants cornerback entering a vital prove-it final year)
      { num: 2,  name: 'Devon Banks', pos: 'CB', ovr: 75, arch: 'Physical Boundary Back', role: 'Rotational Cornerback', draftPick: 24, draftRound: 1, draftYear: 2023, draftTeam: 'NYG', age: 25, experience_years: 3, inj: 91, sta: 88, clutch_factor: 70, spd: 94, agi: 91, str: 74, awr: 72, thp: 10, tha: 10, throwOnRun: 10, throwUnderPressure: 10, breakSack: 15, playAction: 10, skinTone: 2, faceIdx: 7, hairIdx: 5, hairColor: 'black', facialHair: 'none', tend: ['aggressive_tackle', 'over_commit_double_move', 'boundary_bail'], contract: { totalValue: 13.57, incentiveCap: 13.57, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.6, annualBreakdown: [ { year: 2026, cash: 2.6 } ] }, awards: []
      },

      // 🌟 Real Player: Colton Hood (Giants high-impact 2nd round rookie cornerback)
      { num: 24, name: 'Colby Hamilton', pos: 'CB', ovr: 76, arch: 'Physical Boundary Back', role: 'Rising Rookie DB', draftPick: 37, draftRound: 2, draftYear: 2026, draftTeam: 'NYE', age: 21, experience_years: 0, inj: 90, sta: 87, clutch_factor: 75, spd: 91, agi: 89, str: 72, awr: 70, thp: 10, tha: 10, throwOnRun: 5, throwUnderPressure: 10, breakSack: 12, playAction: 10, skinTone: 1, faceIdx: 4, hairIdx: 3, hairColor: 'brown', facialHair: 'none', tend: ['aggressive_tackle', 'boundary_bail', 'click_and_close'], contract: { totalValue: 9.4, incentiveCap: 10.2, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 4.8, annualBreakdown: [ { year: 2026, cash: 2.1 }, { year: 2027, cash: 2.3 }, { year: 2028, cash: 2.4 }, { year: 2029, cash: 2.6 } ] }, awards: []
      },

      // 🌟 Real Player: Javon Holland (Giants block-buster superstar safety transition)
      { num: 8, name: 'Jace Holland', pos: 'FS', ovr: 89, arch: 'Deep Centerfielder', role: 'Elite Safety Anchor', draftPick: 36, draftRound: 2, draftYear: 2021, draftTeam: 'MIA', age: 26, experience_years: 5, inj: 88, sta: 94, clutch_factor: 90, spd: 90, agi: 91, str: 72, awr: 91, thp: 14, tha: 10, throwOnRun: 12, throwUnderPressure: 11, breakSack: 20, playAction: 10,
skinTone: 3, faceIdx: 6, hairIdx: 3, hairColor: 'brown', facialHair: 'beard', tend: ['ball_track', 'bait_throw', 'disrupt_seam'], contract: { totalValue: 45.3, incentiveCap: 46.8, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 30.3, annualBreakdown: [ { year: 2026, cash: 15.1 }, { year: 2027, cash: 15.1 } ] }, awards: [ { icon: "🏆", label: "ALL-CONFERENCE DB", desc: "Elite Defender Tier", year: 2023 } ]
      },

      // Real Player: Ar'Darious Washington
      { num: 24, name: 'Austin West', pos: 'SS', ovr: 79, arch: 'Hybrid Safety', role: 'Sub-Package Specialist', age: 26, birthday: '1999-11-02', college: 'TCU', height: 68, weight: 180, experience_years: 5, clutch_factor: 82, draftYear: 2021, draftTeam: 'BAL', draftRound: 7, draftPick: 258, spd: 89, acc: 91, agi: 92, str: 62, awr: 81, sta: 88, inj: 85, cat: 76, rte: 50, catchingTraffic: 65, spectacularCatch: 70, release: 45, jump: 82, juke: 65, breakTackle: 45, stiffArm: 30, elusiveness: 72, changeOfDirection: 90, ballCarrying: 68, playRecognition: 82, bsv: 70, tak: 74, psr: 15, cov: 81, hitPower: 68, zoneCoverage: 83, manCoverage: 76, press: 70, potential: 83, contract: {  totalValue: 1.6, incentiveCap: 1.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.6 } ] }, awards: [] },
      // Real Player: Tyler Nubin
      { num: 27, name: 'Talon Nexus', pos: 'FS', ovr: 84, arch: 'Deep Centerfielder', role: 'Starting Free Safety', age: 25, birthday: '2001-06-14', college: 'Minnesota', height: 73, weight: 205, experience_years: 2, clutch_factor: 85, draftYear: 2024, draftTeam: 'NYE', draftRound: 2, draftPick: 47,
spd: 88, acc: 90, agi: 90, str: 68, awr: 87, sta: 93, inj: 90, cat: 81, rte: 45, catchingTraffic: 70, spectacularCatch: 74, release: 30, jump: 85, juke: 55, breakTackle: 40, stiffArm: 35, elusiveness: 60, changeOfDirection: 86, ballCarrying: 72, playRecognition: 88, bsv: 75, tak: 75, psr: 20, cov: 86, hitPower: 72, zoneCoverage: 88, manCoverage: 80, press: 65, potential: 90,
contract: { totalValue: 7.2, incentiveCap: 7.8, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 3.8, annualBreakdown: [ { year: 2026, cash: 1.7 }, { year: 2027, cash: 1.9 } ] 
}, awards: [] 
      },
      // Real Player: Jason Pinnock
      { num: 27, name: 'Justin Pinnock', pos: 'SS', ovr: 79, arch: 'Hybrid Safety', role: 'Defensive Rotation', age: 27, birthday: '1999-06-27', college: 'Pittsburgh', height: 72, weight: 205, experience_years: 5, clutch_factor: 78, draftYear: 2021, draftTeam: 'NYJ', draftRound: 5, draftPick: 175, spd: 88, acc: 89, agi: 86, str: 70, awr: 81, sta: 87, inj: 90, cat: 74, rte: 30, catchingTraffic: 62, spectacularCatch: 68, jump: 86, playRecognition: 80, tak: 76, psr: 15, cov: 78, hitPower: 74, zoneCoverage: 79, manCoverage: 72, press: 55, potential: 82,
contract: { totalValue: 1.21, incentiveCap: 1.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.21, annualBreakdown: [ { year: 2026, cash: 1.21 } ] },
        awards: []
      },
      // 🏈 SPECIAL TEAMS DIVISION (KICKERS & PUNTERS ARRAY)
      // ============================================================================

      // Real Player: Dominic Zvada (Michigan Placekicking Sensation)
      { num: 19, name: 'Dylan Zvada', pos: 'K', ovr: 80, arch: 'Power Leg', role: 'Starting Placekicker', age: 22, birthday: '2004-03-10', college: 'Michigan', height: 75,  weight: 187, experience_years: 0, clutch_factor: 85, draftYear: 2026, draftTeam: 'NYE', draftRound: 7,  draftPick: 259, spd: 70, acc: 72, agi: 68, str: 65, awr: 74, sta: 95, inj: 95, thp: 55, tha: 40, powerMoves: 88, finesseMoves: 20, potential: 91, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.0 }, { year: 2028, cash: 1.05 }, { year: 2029, cash: 1.1 } ] }, awards: [ { icon: "🏆", label: "ALL-AMERICAN KICKER", desc: "Elite College Production", year: 2025 } ]
      },

      // Real Player: Ben Sauls (High-Accuracy Placekicker Option)
      { num: 90, name: 'Brendan Sauls', pos: 'K', ovr: 75, arch: 'Accuracy', role: 'Backup Placekicker', age: 24, birthday: '2001-08-30', college: 'Pittsburgh', height: 70, weight: 185, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'NYE', draftRound: 7, draftPick: 262, spd: 72, acc: 70, agi: 65, str: 60, awr: 70, sta: 92, inj: 94, thp: 45, tha: 35, powerMoves: 82, finesseMoves: 84, potential: 84, contract: { totalValue: 2.8, incentiveCap: 3.1, yearsRemaining: 3, expiryYear: 2029,  noTradeClause: false, rollingGuarantee: 0.05, annualBreakdown: [ { year: 2026, cash: 0.85 }, { year: 2027, cash: 0.95 }, { year: 2028, cash: 1.0 } ] }, awards: []
      },

      // Real Player: Jordan Stout (Giants Dynamic Punting Weapon)
      { num: 15, name: 'Julian Stout', pos: 'P', ovr: 83, arch: 'Directional', role: 'Starting Punter', age: 27, birthday: '1998-08-04', college: 'Penn State', height: 75, weight: 214, experience_years: 5, clutch_factor: 82, draftYear: 2022, draftTeam: 'BAL', draftRound: 4, draftPick: 130, spd: 68, acc: 70, agi: 64, str: 68, awr: 85, sta: 96, inj: 96, thp: 62, tha: 50, throwOnRun: 45, powerMoves: 89, finesseMoves: 86, potential: 86, contract: { totalValue: 4.3, incentiveCap: 4.8, yearsRemaining: 2, expiryYear: 2028,  noTradeClause: false, rollingGuarantee: 2.1,  annualBreakdown: [ { year: 2026, cash: 2.1 }, { year: 2027, cash: 2.2 } ]  }, awards: [ { icon: "🏟️", label: "SPECIAL TEAMS PLAYER OF THE WEEK", desc: "Field Positioning Masterclass", year: 2024 } ]
      },
    ],
  },
  PHI: {
    abbr: 'PHI', team: 'Philadelphia E',
    coaching: { hc: 'Nate Stevens', off: 'Run Heavy', def: 'Blitz Heavy', fourthDownAggression: 92, tempo: 'Fast', notes: 'Tush push + Sincere Barrow explosive runs; very aggressive on 4th down' },
    players: [
      { num: 1, name:'Tyson Brooks', pos:'QB',  ovr:92, age: 30, experience_years: 8, arch:'Scrambler', spd:90, acc:88, agi:90, str:96, awr:88, thp:88, tha:84, sta:92, inj:88, tend:['scramble_often','rpo_run','play_action','escape_pressure'], height:76, weight:233, draftYear:2020, draftPick:2, draftRound:53,},
      { num: 16, name:'Aidan Dalton', pos:'QB',  ovr:71, age: 38, experience_years: 13, arch:'Field General',  spd:45, awr:60, thp:70, tha:72 , draftYear:2011, draftPick:35, draftRound:2, draftTeam:'CIN', height:74, weight:220},
      { num: 16, name:'Tyler Miller',  pos:'QB',  ovr:64, age: 25, experience_years: 3, arch:'Field General',  spd:45, awr:60, thp:70, tha:72 },
      { num:26, name:'Sincere Barrow', pos:'RB',  ovr:96, age: 27, experience_years: 5, arch:'Power', draftYear:2018, draftPick:2, draftRound:1, draftTeam:'NYE', spd:94, acc:94, agi:94, str:92, cat:84, awr:88, sta:90, inj:84, tend:['break_tackles','home_run_hitter','cutback'],
        contract: {
          totalValue: 41.2, incentiveCap: 56.2, yearsRemaining: 3, expiryYear: 2028,
          noTradeClause: false, fullyGuaranteed: 36.0, rollingGuarantee: 2.5, signingBonus: 15.08,
          annualBreakdown: [
            { year: 2026, cash: 2.25 },
            { year: 2027, cash: 16.0 },
            { year: 2028, cash: 19.2 },
          ],
        },
        awards: [
          { icon: '🏆', label: 'OFFENSIVE ROOKIE OF THE YEAR', desc: '2018 league honor', year: 2018 },
          { icon: '🏅', label: 'SIGNED WITH PHILADELPHIA', desc: 'Joined Philadelphia in 2024', year: 2024 },
          { icon: '🏆', label: 'RUSHING CHAMPION', desc: 'Led the league in rushing', year: 2024 },
          { icon: '🏆', label: 'OFFENSIVE PLAYER OF THE YEAR', desc: '2024 league honor', year: 2024 },
          { icon: '🏆', label: 'PIXEL BOWL CHAMPION', desc: 'Philadelphia champion', year: 2024 },
        ],
      },
      { num:30, name:'K. Shipley',     pos:'RB',  ovr:74, age: 24, experience_years: 2, arch:'Receiving',      spd:84, cat:84, agi:84, tend:['pass_catcher'] },
      { num:18, name:'M. Lemon',        pos:'WR',  ovr:76, age: 21, experience_years: 0, arch:'Deep Threat',     spd:91, acc:90, agi:89, str:72, cat:78, rte:76, awr:68, sta:84, inj:82, jump:86, release:78, potential:89, draftYear:2026, draftRound:2, draftPick:48, draftTeam:'PHI', tend:['deep_threat','crisp_routes'] },
      { num: 6, name:'Devin Sanders',       pos:'WR',  ovr:88, age: 29, experience_years: 7, arch:'Route Technician', spd:88, cat:88, rte:92, awr:88, tend:['crisp_routes','deep_threat'] },
      { num:11, name:'J. Wilson',      pos:'WR',  ovr:74, age: 26, experience_years: 4, arch:'Possession',     spd:84, cat:80, rte:74 },
      { num:88, name:'D. Goedert',     pos:'TE',  ovr:84, age: 24, experience_years: 2, arch:'Receiving',      spd:80, str:84, cat:88, rte:84, awr:84, tend:['red_zone_target'] },
      { num:79, name:'J. Mailata',     pos:'LT',  ovr:92, age: 33, experience_years: 11, arch:'Pass Protector', str:96, agi:78, awr:88, tend:['anchor'] },
      { num:62, name:'L. Johnson',     pos:'LG',  ovr:80, age: 29, experience_years: 7, arch:'Run Blocker',    str:88, awr:84, tend:['pull_blocker'] },
      { num:62, name:'C. Jurgens',     pos:'C',   ovr:84, age: 29, experience_years: 7, arch:'Athletic',       str:84, agi:84, awr:84, tend:['pull_blocker','reach_block'] },
      { num:66, name:'M. Steen',       pos:'RG',  ovr:74, age: 25, experience_years: 3, arch:'Run Blocker',    str:84, awr:74 },
      { num:65, name:'L. Johnson',     pos:'RT',  ovr:96, age: 33, experience_years: 11, arch:'Pass Protector', str:90, agi:84, awr:96, tend:['anchor'] },
      { num:91, name:'J. Davis',       pos:'DT',  ovr:80, age: 25, experience_years: 3, arch:'Run Stopper',    str:90, tak:84, awr:80, tend:['two_gap','anchor'] },
      { num:96, name:'M. Williams',    pos:'DT',  ovr:78, age: 29, experience_years: 7, arch:'Pass Rusher',    str:84, psr:84 },
      { num:55, name:'B. Graham',      pos:'LE',  ovr:80, age: 26, experience_years: 4, arch:'Pass Rusher',    spd:80, str:88, psr:84, awr:88, tend:['bull_rush'] },
      { num:56, name:'N. Smith',       pos:'RE',  ovr:84, age: 28, experience_years: 6, arch:'Pass Rusher',    spd:88, psr:88, tend:['edge_speed'] },
      { num:54, name:'Z. Baun',        pos:'MLB', ovr:88, age: 30, experience_years: 8, arch:'Hybrid',         spd:88, tak:90, cov:80, awr:88, tend:['big_hitter','blitz_threat'] },
      { num:22, name:'J. Edwards',     pos:'OLB', ovr:74, age: 25, experience_years: 3, arch:'Hybrid',         spd:84, tak:80, cov:78 },
      { num:31, name:'D. Mitchell',    pos:'CB',  ovr:84, age: 27, experience_years: 5, arch:'Hybrid',         spd:90, cov:86, awr:80, tend:['press_man'] },
      { num:24, name:'Q. Mitchell',    pos:'CB',  ovr:80, age: 25, experience_years: 3, arch:'Hybrid',         spd:88, cov:84, awr:80 },
      { num: 9, name:'C.J. Gardner-Johnson',pos:'FS',ovr:84, age: 27, experience_years: 5, arch:'Hybrid',      spd:84, tak:84, cov:84, awr:88, tend:['big_hitter','jump_routes'] },
      { num:23, name:'R. Blankenship', pos:'SS',  ovr:78, age: 25, experience_years: 3, arch:'Run Stopper',    spd:84, tak:86, cov:74, tend:['big_hitter'] },
      { num: 4, name:'J. Elliott',     pos:'K',   ovr:88, age: 28, experience_years: 6, arch:'Accuracy',       str:84, awr:90 },
      { num: 8, name:'B. Mann',        pos:'P',   ovr:80, age: 29, experience_years: 7, arch:'Directional',    str:84, awr:84 },
    ],
  },
  WAS: {
    abbr: 'WAS', team: 'Washington C',
    coaching: { hc: 'Dan Quinn', off: 'Vertical Attack', def: 'Man Coverage', fourthDownAggression: 74, tempo: 'Fast', notes: 'J. Daniels designed runs + downfield shots' },
    players: [
      { num: 5, name:'J. Daniels',     pos:'QB',  ovr:88, age: 28, experience_years: 6, arch:'Scrambler',      spd:94, agi:92, str:84, awr:84, thp:88, tha:88, sta:88, inj:84, tend:['scramble_often','rpo_run','escape_pressure','aggressive_deep'] },
      { num:11, name:'M. Mariota',     pos:'QB',  ovr:74, age: 26, experience_years: 4, arch:'Mobile Passer',  spd:84, awr:80, thp:84, tha:80, tend:['scramble_often'] },
      { num: 7, name:'B. Robinson',    pos:'RB',  ovr:84, age: 24, experience_years: 2, arch:'Power',          spd:88, str:90, cat:78, awr:80, sta:88, tend:['break_tackles','patient_runner'] },
      { num:25, name:'A. Ekeler',      pos:'RB',  ovr:80, age: 26, experience_years: 4, arch:'Receiving',      spd:88, cat:90, agi:90, awr:84, tend:['pass_catcher'] },
      { num: 3, name:'T. McLaurin',    pos:'WR',  ovr:90, age: 28, experience_years: 6, arch:'Route Technician', spd:92, cat:88, rte:92, awr:88, tend:['crisp_routes','deep_threat'] },
      { num:12, name:'D. Samuel',      pos:'WR',  ovr:84, age: 25, experience_years: 3, arch:'Possession',     spd:88, str:84, cat:84, rte:84, awr:84, tend:['yac_threat'] },
      { num:14, name:'O. Brown',       pos:'WR',  ovr:74, age: 25, experience_years: 3, arch:'Deep Threat',    spd:90, cat:78, rte:74, tend:['deep_threat'] },
      { num:80, name:'B. Sinnott',     pos:'TE',  ovr:74, age: 23, experience_years: 1, arch:'Receiving',      spd:80, cat:82, rte:78 },
      { num:74, name:'L. Coleman',     pos:'LT',  ovr:78, age: 27, experience_years: 5, arch:'Pass Protector', str:84, awr:78 },
      { num:71, name:'N. Allegretti',  pos:'LG',  ovr:74, age: 27, experience_years: 5, arch:'Run Blocker',    str:84, awr:74 },
      { num:55, name:'T. Biadasz',     pos:'C',   ovr:80, age: 29, experience_years: 7, arch:'Pass Protector', str:80, awr:84 },
      { num:73, name:'S. Cosmi',       pos:'RG',  ovr:84, age: 28, experience_years: 6, arch:'Run Blocker',    str:88, awr:84, tend:['pull_blocker'] },
      { num:78, name:'A. Thomas',      pos:'RT',  ovr:74, age: 27, experience_years: 5, arch:'Pass Protector', str:84, awr:74 },
      { num:97, name:'D. Payne',       pos:'DT',  ovr:88, age: 27, experience_years: 5, arch:'Run Stopper',    str:96, tak:88, psr:80, awr:88, tend:['two_gap','anchor'] },
      { num:99, name:'J. Allen',       pos:'DT',  ovr:88, age: 31, experience_years: 9, arch:'Pass Rusher',    spd:80, str:88, psr:90, tak:84, awr:84, tend:['gap_shoot','bull_rush'] },
      { num:55, name:'D. Wise',        pos:'LE',  ovr:74, age: 28, experience_years: 6, arch:'Pass Rusher',    spd:84, psr:80 },
      { num:90, name:'D. Roy',         pos:'RE',  ovr:74, age: 24, experience_years: 2, arch:'Pass Rusher',    spd:80, psr:80 },
      { num:54, name:'B. Wagner',      pos:'MLB', ovr:88, age: 28, experience_years: 6, arch:'Run Stopper',    spd:84, tak:96, cov:80, awr:96, tend:['big_hitter'] },
      { num:42, name:'J. Luvu',        pos:'OLB', ovr:84, age: 25, experience_years: 3, arch:'Hybrid',         spd:84, tak:88, cov:78, awr:80, tend:['blitz_threat'] },
      { num:23, name:'M. Lattimore',   pos:'CB',  ovr:84, age: 23, experience_years: 1, arch:'Hybrid',         spd:88, cov:88, awr:84, tend:['press_man'] },
      { num:24, name:'B. St-Juste',    pos:'CB',  ovr:78, age: 24, experience_years: 2, arch:'Hybrid',         spd:88, cov:80 },
      { num:30, name:'Q. Williams',    pos:'FS',  ovr:80, age: 28, experience_years: 6, arch:'Ball Hawk',      spd:84, cov:84, awr:80 },
      { num:21, name:'J. Forbes',      pos:'SS',  ovr:74, age: 25, experience_years: 3, arch:'Run Stopper',    spd:84, tak:80, cov:74 },
      { num: 7, name:'M. Wright',      pos:'K',   ovr:74, age: 29, experience_years: 7, arch:'Accuracy',       str:78, awr:78 },
      { num: 6, name:'T. Way',         pos:'P',   ovr:88, age: 30, experience_years: 8, arch:'Directional',    str:90, awr:90 },
    ],
  },

  // ════════════════════════ NFC NORTH ════════════════════════
  CHI: {
    abbr: 'CHI', team: 'Chicago B',
    coaching: { hc: 'Ben Johnson', off: 'West Coast', def: 'Hybrid', fourthDownAggression: 78, tempo: 'Fast', notes: 'Creative motion + screens; Williams shot plays off PA' },
    players: [
      { num:18, name:'Marcus Jenkins', pos: 'QB', ovr: 88, arch: 'Dual Threat', role: 'Franchise Future QB', age: 24, birthday: '2001-11-18', college: 'USC', height: 73, weight: 215, experience_years: 2, clutch_factor: 92, draftYear: 2024, draftTeam: 'CHI', draftRound: 1, draftPick: 1, spd: 87, acc: 89, agi: 88, str: 70, awr: 85, sta: 94, inj: 92, thp: 94, tha: 86, throwOnRun: 93, throwUnderPressure: 88, breakSack: 90, playAction: 86, skinTone: 2, faceIdx: 1, hairIdx: 3, hairColor: 'black', tend: ['escape_pressure', 'off_platform', 'aggressive_deep', 'scramble_often'], potential: 96, contract: { totalValue: 39.4, incentiveCap: 39.4, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 39.4, annualBreakdown: [ { year: 2026, cash: 9.8 }, { year: 2027, cash: 11.2 } ] }, awards: [ { icon: "🏆", label: "ALL-ROOKIE SELECTION", desc: "Breakout Debut Campaign", year: 2024 } ] },

        { num: 17, name: 'Barrett Stone', pos: 'QB', ovr: 74, arch: 'Mobile Passer', role: 'Primary Backup QB', age: 26, birthday: '2000-06-08', college: 'Shepherd', height: 75, weight: 213, experience_years: 3, clutch_factor: 82, draftYear: 2023, draftTeam: 'CHI', draftRound: 7, draftPick: 218, spd: 82, acc: 84, agi: 80, str: 68, awr: 76, sta: 86, inj: 88, thp: 86, tha: 77, throwOnRun: 80, throwUnderPressure: 74, breakSack: 78, playAction: 75, skinTone: 0, faceIdx: 3, hairIdx: 2, hairColor: 'brown', tend: ['scramble_often', 'escape_pressure', 'check_down'], potential: 78, contract: { totalValue: 2.8, incentiveCap: 3.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 2.8 } ] }, awards: [] },
        { num: 12, name: 'Kyler Christian', pos: 'QB', ovr: 72, arch: 'Field General', role: 'Veteran Reserve QB', age: 38, birthday: '1988-02-17', college: 'Houston', height: 73, weight: 215, experience_years: 14, clutch_factor: 86, draftYear: 2012, draftTeam: 'HOU', draftRound: 3, draftPick: 88, spd: 66, acc: 68, agi: 65, str: 66, awr: 85, sta: 80, inj: 84, thp: 82, tha: 83, throwOnRun: 70, throwUnderPressure: 84, breakSack: 60, playAction: 85, skinTone: 0, faceIdx: 5, hairIdx: 1, hairColor: 'black', tend: ['pocket_passer', 'safe_decisions', 'check_down'], potential: 72, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.0, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },

        // ── RUNNING BACKS (RB) ───────────────────────────────────────────────────────

        { num: 4, name: 'Xavior Cruz', pos: 'RB', ovr: 84, arch: 'Elusive Speedster', role: 'Starting Rushing Weapon', age: 27, birthday: '1999-01-14', college: 'Georgia', height: 69, weight: 215, experience_years: 6, clutch_factor: 85, draftYear: 2020, draftTeam: 'DET', draftRound: 2, draftPick: 35, spd: 93, acc: 92, agi: 91, str: 74, awr: 84, sta: 89, inj: 84, juke: 90, breakTackle: 72, elusiveness: 89, changeOfDirection: 91, ballCarrying: 80, bsv: 78, cat: 82, rte: 78, skinTone: 2, faceIdx: 6, hairIdx: 4, hairColor: 'black', tend: ['home_run_hitter', 'pass_catcher', 'cutback'], potential: 84, contract: { totalValue: 24.0, incentiveCap: 26.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 14.0, annualBreakdown: [ { year: 2026, cash: 8.0 }, { year: 2027, cash: 8.5 } ] }, awards: [] },
        { num: 21, name: 'Kingston Malik', pos: 'RB', ovr: 78, arch: 'Power', role: 'Rotational Heavy Weapon', age: 23, birthday: '2002-07-02', college: 'Rutgers', height: 70, weight: 220, experience_years: 1, clutch_factor: 78, draftYear: 2025, draftTeam: 'CHI', draftRound: 4, draftPick: 110, spd: 87, acc: 89, agi: 83, str: 86, awr: 76, sta: 86, inj: 90, juke: 74, breakTackle: 86, stiffArm: 84, elusiveness: 68, changeOfDirection: 81, ballCarrying: 82, bsv: 80, skinTone: 2, faceIdx: 9, hairIdx: 2, hairColor: 'black', tend: ['break_tackles', 'patient_runner'], potential: 86, contract: { totalValue: 4.5, incentiveCap: 4.8, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 } ] }, awards: [] },
        { num: 23, name: 'Rocco Jagger', pos: 'RB', ovr: 77, arch: 'Workhorse', role: 'Change-of-Pace Option', age: 25, birthday: '2001-08-09', college: 'Texas', height: 72, weight: 222, experience_years: 3, clutch_factor: 76, draftYear: 2023, draftTeam: 'CHI', draftRound: 4, draftPick: 115, spd: 86, acc: 88, agi: 82, str: 83, awr: 79, sta: 87, inj: 89, juke: 72, breakTackle: 82, stiffArm: 78, elusiveness: 70, changeOfDirection: 80, ballCarrying: 80, bsv: 79, skinTone: 2, faceIdx: 12, hairIdx: 1, hairColor: 'black', tend: ['patient_runner', 'break_tackles'], potential: 81, contract: { totalValue: 4.3, incentiveCap: 4.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 4.3 } ] }, awards: [] },

        // ── WIDE RECEIVERS (WR) ──────────────────────────────────────────────────────

        { num: 15, name: 'Reggie Valdez', pos: 'WR', ovr: 87, arch: 'Deep Threat', role: 'Franchise Primary Target', age: 24, birthday: '2002-06-03', college: 'Washington', height: 75, weight: 215, experience_years: 2, clutch_factor: 89, draftYear: 2024, draftTeam: 'CHI', draftRound: 1, draftPick: 9, spd: 93, acc: 92, agi: 91, str: 72, awr: 86, sta: 92, inj: 90, cat: 87, rte: 88, catchingTraffic: 85, spectacularCatch: 92, release: 84, jump: 93, juke: 82, breakTackle: 75, elusiveness: 84, changeOfDirection: 90, ballCarrying: 80, bsv: 78, skinTone: 2, faceIdx: 4, hairIdx: 3, hairColor: 'black', tend: ['deep_threat', 'contested_catch', 'loves_medium_shots'], potential: 93, contract: { totalValue: 19.2, incentiveCap: 19.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 19.2, annualBreakdown: [ { year: 2026, cash: 4.5 }, { year: 2027, cash: 5.2 } ] }, awards: [] },
        { num: 1, name: 'Zeus Thorne', pos: 'WR', ovr: 76, arch: 'Slot', role: 'Speed & Return Weapon', age: 23, birthday: '2002-11-20', college: 'LSU', height: 70, weight: 175, experience_years: 2, clutch_factor: 78, draftYear: 2024, draftTeam: 'CHI', draftRound: 5, draftPick: 144, spd: 94, acc: 95, agi: 93, str: 50, awr: 77, sta: 86, inj: 85, cat: 78, rte: 79, catchingTraffic: 68, spectacularCatch: 75, release: 78, jump: 82, juke: 86, elusiveness: 89, changeOfDirection: 92, ballCarrying: 72, bsv: 70, skinTone: 2, faceIdx: 2, hairIdx: 5, hairColor: 'black', tend: ['yac_threat', 'loves_short_shots'], potential: 82, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: [] },
        { num: 3, name: 'Lucifer Reign', pos: 'WR', ovr: 82, arch: 'Route Technician', role: 'Elite Dynamic Option', age: 22, birthday: '2003-10-08', college: 'Missouri', height: 71, weight: 190, experience_years: 0, clutch_factor: 86, draftYear: 2026, draftTeam: 'CHI', draftRound: 1, draftPick: 12, spd: 91, acc: 93, agi: 94, str: 62, awr: 78, sta: 91, inj: 94, cat: 85, rte: 87, catchingTraffic: 80, spectacularCatch: 88, release: 82, jump: 86, juke: 88, elusiveness: 90, changeOfDirection: 93, ballCarrying: 78, bsv: 76, skinTone: 2, faceIdx: 5, hairIdx: 6, hairColor: 'black', tend: ['crisp_routes', 'yac_threat', 'loves_medium_shots'], potential: 94, contract: { totalValue: 15.8, incentiveCap: 16.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 15.8, annualBreakdown: [ { year: 2026, cash: 3.2 }, { year: 2027, cash: 3.8 }, { year: 2028, cash: 4.2 } ] }, awards: [] },
        { num: 81, name: 'Jaxson Wolf', pos: 'WR', ovr: 74, arch: 'Possession', role: 'Rotational Boundary Target', age: 24, birthday: '2001-09-15', college: 'Texas A&M', height: 74, weight: 210, experience_years: 1, clutch_factor: 72, draftYear: 2025, draftTeam: 'CHI', draftRound: 6, draftPick: 185, spd: 88, acc: 89, agi: 84, str: 72, awr: 73, sta: 84, inj: 89, cat: 77, rte: 74, catchingTraffic: 78, spectacularCatch: 76, release: 70, jump: 85, skinTone: 2, faceIdx: 15, hairIdx: 1, hairColor: 'black', tend: ['contested_catch', 'loves_medium_shots'], potential: 80, contract: { totalValue: 4.2, incentiveCap: 4.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 1.02 } ] }, awards: [] },
        { num: 11, name: 'Kaelen Rigsby', pos: 'WR', ovr: 79, arch: 'Slot', role: 'Sub-Package Slot Threat', age: 31, birthday: '1994-08-08', college: 'Holy Cross', height: 68, weight: 180, experience_years: 8, clutch_factor: 84, draftYear: 2018, draftTeam: 'LA', draftRound: 7, draftPick: 248, spd: 90, acc: 92, agi: 91, str: 54, awr: 85, sta: 88, inj: 90, cat: 84, rte: 85, catchingTraffic: 76, release: 75, jump: 80, skinTone: 1, faceIdx: 7, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat'], potential: 79, contract: { totalValue: 12.0, incentiveCap: 13.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 6.0 }, { year: 2027, cash: 6.0 } ] }, awards: [] },
      { num:80, name:'C. Kmet',        pos:'TE',  ovr:80, age: 25, experience_years: 3, arch:'Receiving',      spd:80, str:84, cat:86, rte:80, awr:84 },
      { num:75, name:'B. Jones',       pos:'LT',  ovr:78, age: 25, experience_years: 3, arch:'Pass Protector', str:84, awr:78 },
      { num:74, name:'T. Davis',       pos:'LG',  ovr:78, age: 25, experience_years: 3, arch:'Run Blocker',    str:88, awr:78 },
      { num:65, name:'C. Whitehair',   pos:'C',   ovr:80, age: 28, experience_years: 6, arch:'Pass Protector', str:80, awr:84 },
      { num:71, name:'M. Amegadjie',   pos:'RG',  ovr:74, age: 26, experience_years: 4, arch:'Run Blocker',    str:84, awr:74 },
      { num:78, name:'D. Wright',      pos:'RT',  ovr:74, age: 24, experience_years: 2, arch:'Pass Protector', str:84, awr:74 },
      { num:97, name:'A. Billings',    pos:'DT',  ovr:78, age: 28, experience_years: 6, arch:'Run Stopper',    str:90, tak:84, tend:['two_gap'] },
      { num:91, name:'G. Stewart',     pos:'DT',  ovr:74, age: 24, experience_years: 2, arch:'Pass Rusher',    str:84, psr:80 },
      { num:55, name:'M. Edwards',     pos:'LE',  ovr:84, age: 29, experience_years: 7, arch:'Pass Rusher',    spd:88, str:84, psr:88, tend:['edge_speed'] },
      { num:99, name:'D. Sweat',       pos:'RE',  ovr:84, age: 27, experience_years: 5, arch:'Pass Rusher',    spd:84, str:88, psr:88, awr:84, tend:['edge_speed','bull_rush'] },
      { num:54, name:'T.J. Edwards',   pos:'MLB', ovr:84, age: 26, experience_years: 4, arch:'Run Stopper',    spd:84, tak:88, awr:84, tend:['big_hitter'] },
      { num:44, name:'T. Brown',       pos:'OLB', ovr:74, age: 26, experience_years: 4, arch:'Hybrid',         spd:84, tak:80, cov:78 },
      { num:22, name:'J. Stevenson',   pos:'CB',  ovr:80, age: 25, experience_years: 3, arch:'Hybrid',         spd:88, cov:84, awr:80, tend:['press_man'] },
      { num:25, name:'K. Johnson',     pos:'CB',  ovr:74, age: 25, experience_years: 3, arch:'Hybrid',         spd:88, cov:78 },
      { num:39, name:'E. Jackson',     pos:'FS',  ovr:88, age: 27, experience_years: 5, arch:'Ball Hawk',      spd:88, cov:90, awr:88, tend:['jump_routes'] },
      { num:21, name:'K. Byard',       pos:'SS',  ovr:84, age: 26, experience_years: 4, arch:'Hybrid',         spd:84, tak:88, cov:84, awr:88, tend:['big_hitter','jump_routes'] },
      { num: 8, name:'C. Santos',      pos:'K',   ovr:80, age: 28, experience_years: 6, arch:'Accuracy',       str:84, awr:84 },
      { num: 6, name:'T. Gill',        pos:'P',   ovr:78, age: 30, experience_years: 8, arch:'Directional',    str:84, awr:78 },
    ],
  },
  DET: {
    abbr: 'DET', team: 'Detroit L',
    coaching: { hc: 'Donald Cameron', off: 'Balanced', def: 'Hybrid', fourthDownAggression: 96, tempo: 'Fast', notes: 'Most aggressive 4th-down team in the league; Gibson thunder-and-lightning', ocName: 'Mike Solari', dcName: 'Daronte Jones' },
    players: [
// ── QUARTERBACKS (QB) ────────────────────────────────────────────────────────
{ num: 16, name: 'Jason Garrison', pos: 'QB', ovr: 89, arch: 'Field General', role: 'Franchise Starter QB', age: 31, birthday: '1994-10-14', college: 'California', height: 76, weight: 217, experience_years: 10, clutch_factor: 90, draftYear: 2016, draftTeam: 'LA', draftRound: 1, draftPick: 1, spd: 72, acc: 74, agi: 70, str: 70, awr: 91, sta: 94, inj: 95, thp: 88, tha: 93, throwOnRun: 81, throwUnderPressure: 89, breakSack: 74, playAction: 92, juke: 50, breakTackle: 45, changeOfDirection: 72, playRecognition: 20, bsv: 72, skinTone: 0, faceIdx: 2, hairIdx: 1, hairColor: 'light_brown', tend: ['pocket_passer', 'quick_release', 'play_action'], potential: 89, contract: { totalValue: 212.0, incentiveCap: 212.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 170.0, annualBreakdown: [ { year: 2026, cash: 53.0 }, { year: 2027, cash: 53.0 }, { year: 2028, cash: 53.0 } ] }, awards: [ { icon: "🏆", label: "CONFERENCE CHAMPION", desc: "Led Team to Championship Game", year: 2023 } ] },
{ num: 10, name: 'Trevor Bridges', pos: 'QB', ovr: 75, arch: 'Veteran', role: 'Primary Backup QB', age: 33, birthday: '1992-11-10', college: 'Louisville', height: 74, weight: 215, experience_years: 11, clutch_factor: 84, draftYear: 2014, draftTeam: 'MIN', draftRound: 1, draftPick: 32, spd: 73, acc: 76, agi: 74, str: 65, awr: 82, sta: 85, inj: 80, thp: 84, tha: 83, throwOnRun: 76, throwUnderPressure: 80, breakSack: 68, playAction: 82, skinTone: 2, faceIdx: 4, hairIdx: 2, hairColor: 'black', tend: ['pocket_passer', 'safe_decisions', 'check_down'], potential: 75, contract: { totalValue: 3.5, incentiveCap: 4.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 3.5 } ] }, awards: [] },
{ num: 12, name: 'Lucas Avery', pos: 'QB', ovr: 71, arch: 'Mobile Passer', role: 'Rookie Prospect Depth', age: 22, birthday: '2003-10-22', college: 'Illinois', height: 74, weight: 208, experience_years: 0, clutch_factor: 72, draftYear: 2026, draftTeam: 'DET', draftRound: 5, draftPick: 154, spd: 84, acc: 86, agi: 80, str: 62, awr: 68, sta: 84, inj: 88, thp: 86, tha: 76, throwOnRun: 82, throwUnderPressure: 72, breakSack: 78, playAction: 76, skinTone: 0, faceIdx: 6, hairIdx: 1, hairColor: 'brown', tend: ['scramble_often', 'escape_pressure', 'rpo_run'], potential: 84, contract: { totalValue: 4.2, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 1.02 }, { year: 2027, cash: 1.04 } ] }, awards: [] },

// ── RUNNING BACKS (RB) ───────────────────────────────────────────────────────
{ num: 0, name: 'Julian Gibson', pos: 'RB', ovr: 88, arch: 'Elusive Speedster', role: 'Dynamic Playmaker', age: 24, birthday: '2002-03-20', college: 'Alabama', height: 69, weight: 200, experience_years: 3, clutch_factor: 89, draftYear: 2023, draftTeam: 'DET', draftRound: 1, draftPick: 12, spd: 94, acc: 93, agi: 92, str: 72, awr: 84, sta: 90, inj: 88, cat: 85, rte: 80, catchingTraffic: 72, juke: 91, breakTackle: 70, elusiveness: 92, changeOfDirection: 91, ballCarrying: 82, bsv: 80, skinTone: 2, faceIdx: 3, hairIdx: 4, hairColor: 'black', tend: ['home_run_hitter', 'pass_catcher', 'cutback'], potential: 93, contract: { totalValue: 17.8, incentiveCap: 17.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 17.8, annualBreakdown: [ { year: 2026, cash: 4.45 } ] }, awards: [] },
{ num: 11, name: 'Ian Palmer', pos: 'RB', ovr: 86, arch: 'Power', role: 'Starting Heavy Back', age: 27, birthday: '1999-10-11', college: 'Rutgers', height: 70, weight: 216, experience_years: 4, clutch_factor: 91, draftYear: 2022, draftTeam: 'KC', draftRound: 7, draftPick: 251, spd: 90, acc: 92, agi: 86, str: 85, awr: 85, sta: 91, inj: 90, juke: 76, breakTackle: 91, stiffArm: 86, elusiveness: 74, changeOfDirection: 84, ballCarrying: 88, bsv: 86, skinTone: 2, faceIdx: 7, hairIdx: 2, hairColor: 'black', tend: ['break_tackles', 'patient_runner'], potential: 87, contract: { totalValue: 32.0, incentiveCap: 34.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 16.0, annualBreakdown: [ { year: 2026, cash: 7.5 }, { year: 2027, cash: 8.5 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION x2", desc: "Super Bowl Championship Legacy", year: 2024 } ] },
{ num: 33, name: 'Silas Vance', pos: 'RB', ovr: 74, arch: 'Workhorse', role: 'Rotational Roster Depth', age: 24, birthday: '2001-10-29', college: 'Utah', height: 72, weight: 213, experience_years: 2, clutch_factor: 75, draftYear: 2024, draftTeam: 'DET', draftRound: 4, draftPick: 132, spd: 87, acc: 88, agi: 84, str: 80, awr: 74, sta: 86, inj: 88, juke: 74, breakTackle: 78, elusiveness: 72, changeOfDirection: 82, ballCarrying: 78, bsv: 76, skinTone: 1, faceIdx: 4, hairIdx: 1, hairColor: 'black', tend: ['patient_runner', 'break_tackles'], potential: 81, contract: { totalValue: 4.3, incentiveCap: 4.6, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.15 } ] }, awards: [] },

// ── WIDE RECEIVERS (WR) ──────────────────────────────────────────────────────

{ num: 14, name: 'Anubis Knight', pos: 'WR', ovr: 94, arch: 'Route Technician', role: 'Franchise Elite WR', age: 26, birthday: '1999-10-24', college: 'USC', height: 72, weight: 197, experience_years: 5, clutch_factor: 96, draftYear: 2021, draftTeam: 'DET', draftRound: 4, draftPick: 112, spd: 91, acc: 93, agi: 95, str: 68, awr: 95, sta: 94, inj: 94, cat: 95, rte: 97, catchingTraffic: 92, spectacularCatch: 90, release: 91, jump: 88, juke: 90, elusiveness: 91, changeOfDirection: 95, ballCarrying: 86, bsv: 84, skinTone: 1, faceIdx: 3, hairIdx: 6, hairColor: 'brown', tend: ['crisp_routes', 'yac_threat', 'loves_medium_shots'], potential: 95, contract: { totalValue: 120.0, incentiveCap: 120.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 77.0, annualBreakdown: [ { year: 2026, cash: 28.0 }, { year: 2027, cash: 30.0 }, { year: 2028, cash: 31.0 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Pass Catcher", year: 2024 } ] },
{ num: 9, name: 'Gavin Drake', pos: 'WR', ovr: 80, arch: 'Slot', role: 'Starting Inside Target', age: 28, birthday: '1998-05-20', college: 'Wake Forest', height: 67, weight: 175, experience_years: 5, clutch_factor: 82, draftYear: 2021, draftTeam: 'ARI', draftRound: 7, draftPick: 247, spd: 89, acc: 92, agi: 93, str: 52, awr: 83, sta: 88, inj: 85, cat: 85, rte: 86, catchingTraffic: 78, spectacularCatch: 74, release: 78, jump: 80, juke: 88, elusiveness: 89, changeOfDirection: 92, ballCarrying: 76, bsv: 74, skinTone: 2, faceIdx: 8, hairIdx: 2, hairColor: 'black', tend: ['loves_short_shots', 'yac_threat'], potential: 81, contract: { totalValue: 4.5, incentiveCap: 5.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: [] },
{ num: 1, name: 'Jameson West', pos: 'WR', ovr: 83, arch: 'Deep Threat', role: 'Starting Speed Target', age: 25, birthday: '2001-03-26', college: 'Alabama', height: 74, weight: 180, experience_years: 4, clutch_factor: 85, draftYear: 2022, draftTeam: 'DET', draftRound: 1, draftPick: 12, spd: 96, acc: 95, agi: 91, str: 58, awr: 81, sta: 90, inj: 84, cat: 80, rte: 81, catchingTraffic: 72, spectacularCatch: 88, release: 84, jump: 86, juke: 84, elusiveness: 91, changeOfDirection: 90, ballCarrying: 74, bsv: 72, skinTone: 2, faceIdx: 5, hairIdx: 4, hairColor: 'black', tend: ['deep_threat', 'loves_deep_shots', 'yac_threat'], potential: 88, contract: { totalValue: 17.4, incentiveCap: 17.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 17.4, annualBreakdown: [ { year: 2026, cash: 4.35 } ] }, awards: [] },
{ num: 82, name: 'Dorian Love', pos: 'WR', ovr: 74, arch: 'Slot', role: 'Rookie Receiver Prospect', age: 22, birthday: '2004-02-11', college: 'Georgia', height: 70, weight: 187, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'DET', draftRound: 3, draftPick: 92, spd: 90, acc: 92, agi: 90, str: 54, awr: 72, sta: 86, inj: 90, cat: 79, rte: 78, catchingTraffic: 72, spectacularCatch: 76, release: 73, jump: 82, skinTone: 2, faceIdx: 12, hairIdx: 1, hairColor: 'black', tend: ['loves_short_shots', 'crisp_routes'], potential: 85, contract: { totalValue: 5.1, incentiveCap: 5.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.15, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 } ] }, awards: [] },
{ num: 85, name: 'Isaac Taggart', pos: 'WR', ovr: 70, arch: 'Possession', role: 'Reserve Roster Depth', age: 24, birthday: '2002-05-18', college: 'Arkansas', height: 76, weight: 215, experience_years: 1, clutch_factor: 68, draftYear: 2025, draftTeam: 'DET', draftRound: 7, draftPick: 242, spd: 85, acc: 86, agi: 80, str: 72, awr: 68, sta: 82, inj: 88, cat: 76, rte: 70, catchingTraffic: 78, spectacularCatch: 74, release: 68, jump: 86, skinTone: 0, faceIdx: 15, hairIdx: 2, hairColor: 'brown', tend: ['contested_catch', 'loves_medium_shots'], potential: 76, contract: { totalValue: 1.05, incentiveCap: 1.15, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.05, annualBreakdown: [ { year: 2026, cash: 0.52 }, { year: 2027, cash: 0.53 } ] }, awards: [] },

// ── TIGHT ENDS (TE) ──────────────────────────────────────────────────────────
      { num: 87, name: 'Sterling Porter', pos: 'TE', ovr: 89, arch: 'Receiving', role: 'Franchise Elite Tight End', age: 25, birthday: '2001-05-14', college: 'Iowa', height: 75, weight: 245, experience_years: 3, clutch_factor: 92, draftYear: 2023, draftTeam: 'DET', draftRound: 2, draftPick: 34, spd: 84, acc: 88, agi: 86, str: 80, awr: 89, sta: 92, inj: 90, cat: 89, rte: 87, catchingTraffic: 88, spectacularCatch: 84, release: 78, jump: 88, juke: 74, breakTackle: 72, elusiveness: 72, changeOfDirection: 85, ballCarrying: 81, bsv: 80, blk: 76, leadBlocking: 70, impactBlocking: 75, pbp: 68, rbp: 72, skinTone: 0, faceIdx: 1, hairIdx: 2, hairColor: 'brown', tend: ['Vertical_Threat', 'yac_threat', 'loves_medium_shots'], potential: 94, contract: { totalValue: 13.8, incentiveCap: 13.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 13.8, annualBreakdown: [ { year: 2026, cash: 3.45 } ] }, awards: [ { icon: "🏟️", label: "ALL-CONFERENCE SELECTION", desc: "Elite Pro Bowl Target Record", year: 2024 } ] },
      { num: 83, name: 'Cedric Wilson', pos: 'TE', ovr: 76, arch: 'Vertical', role: 'Rotational Tight End Asset', age: 30, birthday: '1995-11-20', college: 'Boise State', height: 74, weight: 200, experience_years: 7, clutch_factor: 79, draftYear: 2018, draftTeam: 'MIA', draftRound: 6, draftPick: 209, spd: 85, acc: 86, agi: 83, str: 68, awr: 82, sta: 86, inj: 84, cat: 80, rte: 78, catchingTraffic: 74, spectacularCatch: 75, release: 72, jump: 82, blk: 64, leadBlocking: 58, impactBlocking: 62, skinTone: 2, faceIdx: 11, hairIdx: 1, hairColor: 'black', tend: ['loves_medium_shots', 'Vertical_Threat'], potential: 76, contract: { totalValue: 12.75, incentiveCap: 14.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.2, annualBreakdown: [ { year: 2026, cash: 5.75 } ] }, awards: [] },
// ── LEFT TACKLES (LT) ────────────────────────────────────────────────────────
{ num: 58, name: 'Tavita Maiva', pos: 'LT', ovr: 96, arch: 'Athletic', role: 'Franchise Left Tackle', age: 25, birthday: '2000-10-09', college: 'Oregon', height: 77, weight: 335, experience_years: 5, clutch_factor: 94, draftYear: 2021, draftTeam: 'DET', draftRound: 1, draftPick: 7, spd: 74, acc: 81, agi: 78, str: 96, awr: 95, sta: 95, inj: 96, blk: 96, leadBlocking: 94, impactBlocking: 97, pbp: 94, rbp: 98, pbf: 92, rbf: 96, potential: 97, contract: { totalValue: 112.0, incentiveCap: 115.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 85.0, annualBreakdown: [ { year: 2026, cash: 24.1 }, { year: 2027, cash: 26.5 }, { year: 2028, cash: 28.0 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Tackle", year: 2024 } ] },
{ num: 75, name: 'Gavin Manu', pos: 'LT', ovr: 71, arch: 'Run Blocker', role: 'Backup Tackle Depth', age: 25, birthday: '2001-01-20', college: 'British Columbia', height: 80, weight: 352, experience_years: 2, clutch_factor: 70, draftYear: 2024, draftTeam: 'DET', draftRound: 4, draftPick: 126, spd: 68, acc: 74, agi: 70, str: 91, awr: 70, sta: 85, inj: 88, blk: 73, leadBlocking: 75, impactBlocking: 78, pbp: 68, rbp: 76, pbf: 65, rbf: 74, potential: 82, contract: { totalValue: 4.4, incentiveCap: 4.7, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.45, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.15 } ] }, awards: [] },

// ── LEFT GUARDS (LG) ────────────────────────────────────────────────────────

{ num: 73, name: 'Christopher Mahogany', pos: 'LG', ovr: 77, arch: 'Run Blocker', role: 'Starting Left Guard', age: 25, birthday: '2000-10-11', college: 'Boston College', height: 75, weight: 322, experience_years: 2, clutch_factor: 76, draftYear: 2024, draftTeam: 'DET', draftRound: 6, draftPick: 210, spd: 63, acc: 70, agi: 68, str: 90, awr: 79, sta: 88, inj: 86, blk: 78, leadBlocking: 82, impactBlocking: 84, pbp: 75, rbp: 82, pbf: 72, rbf: 80, potential: 84, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.02 } ] }, awards: [] },
{ num: 70, name: 'Julian Scruggs', pos: 'LG', ovr: 81, arch: 'Pass Protector', role: 'Interior Swing Starter', age: 25, birthday: '2000-02-09', college: 'Penn State', height: 75, weight: 310, experience_years: 4, clutch_factor: 82, draftYear: 2023, draftTeam: 'HOU', draftRound: 2, draftPick: 62, spd: 65, acc: 71, agi: 72, str: 88, awr: 85, sta: 91, inj: 90, blk: 82, leadBlocking: 80, impactBlocking: 81, pbp: 85, rbp: 80, pbf: 84, rbf: 78, potential: 86, contract: { totalValue: 5.2, incentiveCap: 5.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.8, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: [] },

// ── CENTERS (C) ──────────────────────────────────────────────────────────────

{ num: 63, name: 'Carter Mays', pos: 'C', ovr: 76, arch: 'Athletic', role: 'Starting Center', age: 25, birthday: '2001-02-08', college: 'Tennessee', height: 77, weight: 310, experience_years: 6, clutch_factor: 78, draftYear: 2020, draftTeam: 'CAR', draftRound: 6, draftPick: 212, spd: 64, acc: 71, agi: 72, str: 86, awr: 82, sta: 90, inj: 84, blk: 77, leadBlocking: 79, impactBlocking: 76, pbp: 75, rbp: 78, pbf: 76, rbf: 75, potential: 78, contract: { totalValue: 4.8, incentiveCap: 5.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.6, annualBreakdown: [ { year: 2026, cash: 1.2 }, { year: 2027, cash: 1.3 } ] }, awards: [] },
{ num: 65, name: 'Marcus Niese', pos: 'C', ovr: 72, arch: 'Run Blocker', role: 'Interior Line Backup', age: 28, birthday: '1998-05-14', college: 'Temple', height: 76, weight: 315, experience_years: 3, clutch_factor: 72, draftYear: 2023, draftTeam: 'DET', draftRound: 7, draftPick: 244, spd: 58, acc: 64, agi: 62, str: 85, awr: 75, sta: 85, inj: 88, blk: 73, leadBlocking: 74, impactBlocking: 72, pbp: 68, rbp: 75, pbf: 66, rbf: 72, potential: 74, contract: { totalValue: 2.1, incentiveCap: 2.3, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },

// ── RIGHT GUARDS (RG) ────────────────────────────────────────────────────────

{ num: 66, name: 'Trenton Ratledge', pos: 'RG', ovr: 79, arch: 'Run Blocker', role: 'Starting Right Guard', age: 23, birthday: '2002-12-14', college: 'Georgia', height: 78, weight: 315, experience_years: 0, clutch_factor: 83, draftYear: 2026, draftTeam: 'DET', draftRound: 2, draftPick: 61, spd: 67, acc: 75, agi: 72, str: 91, awr: 76, sta: 92, inj: 94, blk: 80, leadBlocking: 84, impactBlocking: 85, pbp: 76, rbp: 82, pbf: 74, rbf: 81, potential: 90, contract: { totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.25 }, { year: 2028, cash: 1.4 } ] }, awards: [] },
{ num: 74, name: 'Caleb Sorsdal', pos: 'RG', ovr: 74, arch: 'Athletic', role: 'Interior Guard Reserve', age: 25, birthday: '2001-03-01', college: 'William & Mary', height: 78, weight: 305, experience_years: 3, clutch_factor: 73, draftYear: 2023, draftTeam: 'DET', draftRound: 5, draftPick: 152, spd: 64, acc: 70, agi: 69, str: 86, awr: 78, sta: 87, inj: 90, blk: 75, leadBlocking: 76, impactBlocking: 74, pbp: 72, rbp: 76, pbf: 71, rbf: 73, potential: 78, contract: { totalValue: 4.3, incentiveCap: 4.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.3, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },

// ── RIGHT TACKLES (RT) ────────────────────────────────────────────────────────

{ num: 77, name: 'Blake Miller', pos: 'RT', ovr: 80, arch: 'Run Blocker', role: 'Starting Right Tackle', age: 22, birthday: '2004-02-24', college: 'Clemson', height: 78, weight: 315, experience_years: 0, clutch_factor: 80, draftYear: 2026, draftTeam: 'DET', draftRound: 1, draftPick: 29, spd: 66, acc: 73, agi: 71, str: 90, awr: 74, sta: 90, inj: 95, blk: 82, leadBlocking: 84, impactBlocking: 85, pbp: 78, rbp: 84, pbf: 76, rbf: 81, potential: 92, contract: { totalValue: 13.2, incentiveCap: 14.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 13.2, annualBreakdown: [ { year: 2026, cash: 2.6 }, { year: 2027, cash: 3.1 }, { year: 2028, cash: 3.5 } ] }, awards: [] },
{ num: 72, name: 'Lucas Borom', pos: 'RT', ovr: 75, arch: 'Pass Protector', role: 'Swing Tackle Depth', age: 27, birthday: '1999-04-12', college: 'Missouri', height: 77, weight: 322, experience_years: 5, clutch_factor: 76, draftYear: 2021, draftTeam: 'CHI', draftRound: 5, draftPick: 151, spd: 61, acc: 68, agi: 66, str: 88, awr: 82, sta: 86, inj: 84, blk: 76, leadBlocking: 71, impactBlocking: 73, pbp: 79, rbp: 74, pbf: 78, rbf: 72, potential: 76, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 4.2 } ] }, awards: [] },

// ── DEFENSIVE LINE (LDE / DT / RDE) ─────────────────────────────────────────

{ num: 97, name: 'Austin Hunter', pos: 'LE', ovr: 95, arch: 'Pass Rusher', role: 'Franchise Elite Edge', age: 25, birthday: '2000-08-09', college: 'Michigan', height: 79, weight: 268, experience_years: 4, clutch_factor: 93, draftYear: 2022, draftTeam: 'DET', draftRound: 1, draftPick: 2, spd: 87, acc: 92, agi: 88, str: 86, awr: 92, sta: 94, inj: 90, playRecognition: 93, tak: 84, psr: 96, cov: 35, hitPower: 83, zoneCoverage: 25, manCoverage: 18, press: 10, potential: 97, contract: { totalValue: 35.7, incentiveCap: 35.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 35.7, annualBreakdown: [ { year: 2026, cash: 14.5 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Def", year: 2024 } ] },
{ num: 92, name: 'Tyson Lacy', pos: 'LE', ovr: 76, arch: 'Situational Rusher', role: 'Edge Defender Depth', age: 25, birthday: '2000-11-10', college: 'Oklahoma State', height: 76, weight: 285, experience_years: 3, clutch_factor: 74, draftYear: 2023, draftTeam: 'JAX', draftRound: 4, draftPick: 130, spd: 76, acc: 81, agi: 77, str: 84, awr: 77, sta: 84, inj: 88, playRecognition: 74, tak: 73, psr: 75, hitPower: 76, potential: 81, contract: { totalValue: 4.1, incentiveCap: 4.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },

{ num: 54, name: 'Allen Mack', pos: 'DT', ovr: 87, arch: 'Run Wall', role: 'Franchise Interior Anchor', age: 26, birthday: '2000-04-22', college: 'NC State', height: 74, weight: 315, experience_years: 5, clutch_factor: 86, draftYear: 2021, draftTeam: 'DET', draftRound: 3, draftPick: 72, spd: 71, acc: 82, agi: 74, str: 93, awr: 88, sta: 90, inj: 91, playRecognition: 89, tak: 86, psr: 84, cov: 22, hitPower: 85, zoneCoverage: 18, manCoverage: 10, press: 5, potential: 91, contract: { totalValue: 97.0, incentiveCap: 100.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 42.3, annualBreakdown: [ { year: 2026, cash: 15.0 }, { year: 2027, cash: 16.0 }, { year: 2028, cash: 18.0 } ] }, awards: [ { icon: "🏟️", label: "PRO BOWL TARGET", desc: "Elite Defensive Interior Leader", year: 2024 } ] },
{ num: 91, name: 'Tyson Weaver', pos: 'DT', ovr: 79, arch: 'Nose Tackle', role: 'Starting Defensive Tackle', age: 22, birthday: '2003-12-14', college: 'Ohio State', height: 75, weight: 320, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'DET', draftRound: 2, draftPick: 52, spd: 65, acc: 75, agi: 68, str: 91, awr: 72, sta: 87, inj: 93, playRecognition: 74, tak: 78, psr: 76, hitPower: 81, potential: 90, contract: { totalValue: 5.6, incentiveCap: 6.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.25 } ] }, awards: [] },
{ num: 94, name: 'Lucas Owens', pos: 'DT', ovr: 78, arch: 'Interior Penetrator', role: 'Interior Line Rotation', age: 28, birthday: '1998-06-17', college: 'Washington', height: 75, weight: 292, experience_years: 5, clutch_factor: 75, draftYear: 2021, draftTeam: 'DET', draftRound: 2, draftPick: 41, spd: 73, acc: 81, agi: 74, str: 88, awr: 79, sta: 84, inj: 78, playRecognition: 77, tak: 74, psr: 79, hitPower: 76, potential: 81, contract: { totalValue: 4.3, incentiveCap: 4.6, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.35 } ] }, awards: [] },
{ num: 98, name: 'Jordan Tucker', pos: 'DT', ovr: 73, arch: 'Run Wall', role: 'Interior Line Backup', age: 26, birthday: '1999-09-21', college: 'USC', height: 74, weight: 305, experience_years: 4, clutch_factor: 70, draftYear: 2021, draftTeam: 'JAX', draftRound: 4, draftPick: 106, spd: 62, acc: 70, agi: 65, str: 87, awr: 73, sta: 82, inj: 86, playRecognition: 71, tak: 73, psr: 68, hitPower: 75, potential: 75, contract: { totalValue: 1.2, incentiveCap: 1.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.2 } ] }, awards: [] },

{ num: 90, name: 'Darren Wyatt', pos: 'RE', ovr: 81, arch: 'Pass Rusher', role: 'Starting Edge Defender', age: 27, birthday: '1998-10-31', college: 'South Carolina', height: 77, weight: 258, experience_years: 6, clutch_factor: 83, draftYear: 2020, draftTeam: 'MIN', draftRound: 4, draftPick: 117, spd: 83, acc: 88, agi: 82, str: 82, awr: 82, sta: 87, inj: 86, playRecognition: 81, tak: 76, psr: 82, cov: 35, hitPower: 78, potential: 83, contract: { totalValue: 12.5, incentiveCap: 14.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 5.5 }, { year: 2027, cash: 6.5 } ] }, awards: [] },
{ num: 44, name: 'Dorian Moore', pos: 'RE', ovr: 75, arch: 'Speed Rusher', role: 'Edge Defender Depth', age: 23, birthday: '2002-12-05', college: 'Michigan', height: 75, weight: 256, experience_years: 2, clutch_factor: 76, draftYear: 2024, draftTeam: 'BAL', draftRound: 3, draftPick: 86, spd: 85, acc: 89, agi: 83, str: 78, awr: 72, sta: 86, inj: 90, playRecognition: 74, tak: 72, psr: 76, hitPower: 76, potential: 85, contract: { totalValue: 4.8, incentiveCap: 5.1, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 } ] }, awards: [] },

// ── LINEBACKERS (MLB / OLB) ──────────────────────────────────────────────────

{ num: 46, name: 'Jack Crawford', pos: 'MLB', ovr: 85, arch: 'Field General', role: 'Starting Middle Linebacker', age: 24, birthday: '2001-08-22', college: 'Iowa', height: 77, weight: 243, experience_years: 3, clutch_factor: 88, draftYear: 2023, draftTeam: 'DET', draftRound: 1, draftPick: 18, spd: 85, acc: 88, agi: 86, str: 80, awr: 86, sta: 92, inj: 92, playRecognition: 88, tak: 87, psr: 74, cov: 80, hitPower: 84, zoneCoverage: 81, manCoverage: 70, press: 45, potential: 92, contract: { totalValue: 14.7, incentiveCap: 14.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 14.7, annualBreakdown: [ { year: 2026, cash: 3.6 } ] }, awards: [] },
{ num: 49, name: 'Joseph Baker', pos: 'MLB', ovr: 71, arch: 'Run-Stuffing LB', role: 'Linebacker Depth', age: 28, birthday: '1998-02-26', college: 'Michigan State', height: 74, weight: 240, experience_years: 6, clutch_factor: 72, draftYear: 2020, draftTeam: 'DEN', draftRound: 7, draftPick: 252, spd: 80, acc: 82, agi: 79, str: 81, awr: 74, sta: 84, inj: 85, playRecognition: 74, tak: 75, psr: 61, cov: 60, hitPower: 76, potential: 73, contract: { totalValue: 1.1, incentiveCap: 1.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },

{ num: 55, name: 'Derrick Barnes', pos: 'OLB', ovr: 81, arch: 'Run-Stuffing LB', role: 'Starting Weakside LB', age: 26, birthday: '1999-05-29', college: 'Purdue', height: 73, weight: 238, experience_years: 5, clutch_factor: 82, draftYear: 2021, draftTeam: 'DET', draftRound: 4, draftPick: 113, spd: 84, acc: 86, agi: 83, str: 82, awr: 81, sta: 89, inj: 88, playRecognition: 81, tak: 83, psr: 72, cov: 70, hitPower: 83, zoneCoverage: 72, manCoverage: 64, press: 35, potential: 84, contract: { totalValue: 4.4, incentiveCap: 4.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.1, annualBreakdown: [ { year: 2026, cash: 1.35 } ] }, awards: [] },
{ num: 32, name: 'Damone Clark', pos: 'OLB', ovr: 78, arch: 'Run Stuffer', role: 'Linebacker Depth Rotation', age: 26, birthday: '2000-06-28', college: 'LSU', height: 75, weight: 240, experience_years: 4, clutch_factor: 78, draftYear: 2022, draftTeam: 'DAL', draftRound: 5, draftPick: 176, spd: 85, acc: 87, agi: 82, str: 79, awr: 77, sta: 87, inj: 85, playRecognition: 78, tak: 80, psr: 68, cov: 68, hitPower: 81, zoneCoverage: 70, manCoverage: 58, press: 30, potential: 81, contract: { totalValue: 4.2, incentiveCap: 4.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },

{ num: 45, name: 'Marcus Rodriguez', pos: 'OLB', ovr: 77, arch: 'Coverage LB', role: 'Starting Strongside LB', age: 26, birthday: '1999-08-05', college: 'Oklahoma State', height: 71, weight: 230, experience_years: 4, clutch_factor: 80, draftYear: 2022, draftTeam: 'DET', draftRound: 6, draftPick: 188, spd: 83, acc: 85, agi: 84, str: 75, awr: 79, sta: 86, inj: 88, playRecognition: 80, tak: 77, psr: 64, cov: 75, hitPower: 74, zoneCoverage: 75, manCoverage: 66, press: 40, potential: 79, contract: { totalValue: 3.8, incentiveCap: 4.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: [] },
{ num: 51, name: 'James Rolder', pos: 'OLB', ovr: 70, arch: 'Run-Stuffing LB', role: 'Linebacker Depth', age: 22, birthday: '2003-11-15', college: 'Michigan', height: 74, weight: 233, experience_years: 0, clutch_factor: 68, draftYear: 2026, draftTeam: 'DET', draftRound: 6, draftPick: 198, spd: 80, acc: 83, agi: 78, str: 79, awr: 66, sta: 83, inj: 91, playRecognition: 66, tak: 71, psr: 60, cov: 56, hitPower: 76, potential: 83, contract: { totalValue: 4.1, incentiveCap: 4.3, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.0 } ] }, awards: [] },   
// ── CORNERBACKS (CB) ─────────────────────────────────────────────────────────

{ num: 4, name: 'Darnell Rigsby', pos: 'CB', ovr: 86, arch: 'Shutdown Corner', role: 'Starting Boundary Corner', age: 29, birthday: '1996-11-11', college: 'Kansas State', height: 69, weight: 188, experience_years: 8, clutch_factor: 88, draftYear: 2018, draftTeam: 'SF', draftRound: 5, draftPick: 142, spd: 91, acc: 92, agi: 92, str: 62, awr: 88, sta: 92, inj: 90, cat: 75, rte: 32, changeOfDirection: 92, playRecognition: 89, bsv: 70, tak: 68, psr: 10, cov: 87, hitPower: 60, zoneCoverage: 85, manCoverage: 88, press: 86, potential: 86, contract: { totalValue: 33.0, incentiveCap: 35.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 16.5, annualBreakdown: [ { year: 2026, cash: 10.5 }, { year: 2027, cash: 11.0 } ] }, awards: [] },
{ num: 21, name: 'Ryan Young', pos: 'CB', ovr: 77, arch: 'Press Man', role: 'Starting Boundary Corner', age: 30, birthday: '1996-05-23', college: 'Temple', height: 72, weight: 192, experience_years: 7, clutch_factor: 76, draftYear: 2019, draftTeam: 'IND', draftRound: 2, draftPick: 34, spd: 89, acc: 90, agi: 88, str: 68, awr: 81, sta: 87, inj: 84, cat: 70, rte: 28, changeOfDirection: 87, playRecognition: 80, bsv: 66, tak: 64, psr: 10, cov: 77, hitPower: 63, zoneCoverage: 72, manCoverage: 79, press: 84, potential: 77, contract: { totalValue: 6.0, incentiveCap: 6.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.0, annualBreakdown: [ { year: 2026, cash: 3.2 } ] }, awards: [] },
{ num: 24, name: 'Kyler Armstrong', pos: 'CB', ovr: 75, arch: 'Man Coverage Corner', role: 'Nickel CB Rotation', age: 21, birthday: '2004-10-15', college: 'Oregon State', height: 70, weight: 182, experience_years: 0, clutch_factor: 74, draftYear: 2026, draftTeam: 'DET', draftRound: 3, draftPick: 92, spd: 92, acc: 93, agi: 91, str: 60, awr: 71, sta: 89, inj: 91, cat: 72, rte: 30, changeOfDirection: 90, playRecognition: 70, bsv: 65, tak: 62, psr: 10, cov: 75, hitPower: 55, zoneCoverage: 71, manCoverage: 77, press: 76, potential: 87, contract: { totalValue: 5.2, incentiveCap: 5.5, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.2 } ] }, awards: [] },
{ num: 35, name: 'Nolan Winters', pos: 'CB', ovr: 71, arch: 'Zone Specialist', role: 'Cornerback Depth', age: 25, birthday: '2000-11-28', college: 'Saginaw Valley State', height: 73, weight: 197, experience_years: 2, clutch_factor: 68, draftYear: 2024, draftTeam: 'DET', draftRound: 7, draftPick: 245, spd: 90, acc: 90, agi: 86, str: 62, awr: 72, sta: 84, inj: 86, cat: 65, changeOfDirection: 86, playRecognition: 71, bsv: 64, tak: 60, cov: 71, zoneCoverage: 74, manCoverage: 67, press: 65, potential: 75, contract: { totalValue: 1.8, incentiveCap: 2.1, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.85 } ] }, awards: [] },
{ num: 2, name: 'Reece Miller', pos: 'CB', ovr: 82, arch: 'Man Coverage Corner', role: 'Starting Slot Nickel', age: 26, birthday: '2000-01-25', college: 'Auburn', height: 71, weight: 190, experience_years: 4, clutch_factor: 83, draftYear: 2022, draftTeam: 'TEN', draftRound: 2, draftPick: 35, spd: 90, acc: 91, agi: 91, str: 64, awr: 83, sta: 91, inj: 89, cat: 76, rte: 34, changeOfDirection: 91, playRecognition: 83, bsv: 68, tak: 65, psr: 10, cov: 82, hitPower: 58, zoneCoverage: 79, manCoverage: 84, press: 82, potential: 85, contract: { totalValue: 5.4, incentiveCap: 5.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.4, annualBreakdown: [ { year: 2026, cash: 1.4 } ] }, awards: [] },
{ num: 27, name: 'Corey Ingram', pos: 'CB', ovr: 78, arch: 'Zone Coverer', role: 'Nickel CB Depth', age: 28, birthday: '1997-11-29', college: 'Rutgers', height: 69, weight: 187, experience_years: 5, clutch_factor: 79, draftYear: 2021, draftTeam: 'TB', draftRound: 7, draftPick: 251, spd: 89, acc: 91, agi: 90, str: 60, awr: 80, sta: 88, inj: 87, cat: 73, changeOfDirection: 89, playRecognition: 78, bsv: 66, tak: 66, cov: 78, zoneCoverage: 80, manCoverage: 74, press: 73, potential: 79, contract: { totalValue: 4.2, incentiveCap: 4.6, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.3 } ] }, awards: [] },

// ── SAFETIES: SS / FS ───────────────────────────────────────────────────────

{ num: 32, name: 'Blake Bowman', pos: 'SS', ovr: 92, arch: 'Playmaking Safety', role: 'Franchise Elite DB', age: 24, birthday: '2001-10-22', college: 'Alabama', height: 72, weight: 203, experience_years: 3, clutch_factor: 94, draftYear: 2023, draftTeam: 'DET', draftRound: 2, draftPick: 45, spd: 90, acc: 92, agi: 91, str: 73, awr: 92, sta: 94, inj: 92, cat: 84, spectacularCatch: 76, jump: 88, playRecognition: 93, tak: 82, psr: 15, cov: 91, hitPower: 79, zoneCoverage: 92, manCoverage: 86, press: 80, potential: 95, contract: { totalValue: 8.4, incentiveCap: 8.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 8.4, annualBreakdown: [ { year: 2026, cash: 2.1 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Defensive Back", year: 2024 } ] },
{ num: 28, name: 'Aaron Mack', pos: 'SS', ovr: 77, arch: 'Hybrid Safety', role: 'Backup Safety / Slot', age: 29, birthday: '1996-08-31', college: 'Pittsburgh', height: 69, weight: 184, experience_years: 8, clutch_factor: 78, draftYear: 2018, draftTeam: 'PHI', draftRound: 4, draftPick: 125, spd: 87, acc: 88, agi: 89, str: 62, awr: 81, sta: 85, inj: 76, cat: 75, playRecognition: 81, tak: 70, psr: 10, cov: 77, hitPower: 62, zoneCoverage: 76, manCoverage: 78, press: 75, potential: 77, contract: { totalValue: 2.5, incentiveCap: 3.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION x1", desc: "Super Bowl Championship Ring", year: 2018 } ] },
{ num: 31, name: 'Kyle Jenkins', pos: 'FS', ovr: 87, arch: 'Ball Hawk', role: 'Starting Free Safety', age: 25, birthday: '2000-11-14', college: 'Illinois', height: 73, weight: 203, experience_years: 4, clutch_factor: 90, draftYear: 2022, draftTeam: 'DET', draftRound: 3, draftPick: 97, spd: 89, acc: 91, agi: 90, str: 68, awr: 87, sta: 92, inj: 91, cat: 82, spectacularCatch: 80, jump: 89, playRecognition: 88, tak: 75, psr: 10, cov: 86, hitPower: 76, zoneCoverage: 89, manCoverage: 74, press: 60, potential: 90, contract: { totalValue: 5.3, incentiveCap: 5.7, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 1.45 } ] }, awards: [ { icon: "🏟️", label: "PRO BOWL SELECTION", desc: "Elite Interception Campaign", year: 2024 } ] },
{ num: 36, name: 'Colton Cross', pos: 'FS', ovr: 78, arch: 'Run-Stuffing Safety', role: 'Safety Roster Depth', age: 31, birthday: '1995-04-19', college: 'Virginia Tech', height: 74, weight: 209, experience_years: 9, clutch_factor: 80, draftYear: 2017, draftTeam: 'BAL', draftRound: 6, draftPick: 186, spd: 85, acc: 86, agi: 83, str: 78, awr: 83, sta: 86, inj: 84, playRecognition: 83, tak: 78, psr: 12, cov: 75, hitPower: 81, zoneCoverage: 76, manCoverage: 66, press: 55, potential: 78, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: [] },
{ num: 39, name: 'Tyler Henderson', pos: 'FS', ovr: 70, arch: 'Coverage Safety', role: 'Reserve Safety Depth', age: 23, birthday: '2002-11-04', college: 'Notre Dame', height: 71, weight: 195, experience_years: 1, clutch_factor: 68, draftYear: 2025, draftTeam: 'LAC', draftRound: 7, draftPick: 240, spd: 87, acc: 88, agi: 84, str: 64, awr: 68, sta: 84, inj: 89, playRecognition: 68, tak: 69, cov: 69, zoneCoverage: 72, manCoverage: 63, potential: 78, contract: { totalValue: 2.1, incentiveCap: 2.3, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 1.0 } ] }, awards: [] },

// ── SPECIAL TEAMS (ST) ───────────────────────────────────────────────────────

{ num: 34, name: 'Jordan Bates', pos: 'K', ovr: 82, arch: 'Power Leg', role: 'Starting Placekicker', age: 26, birthday: '1999-11-06', college: 'Arkansas', height: 71, weight: 202, experience_years: 2, clutch_factor: 92, draftYear: 2024, draftTeam: 'DET', draftRound: 7, draftPick: 256, spd: 73, acc: 75, agi: 68, str: 68, awr: 81, sta: 95, inj: 96, thp: 45, tha: 35, powerMoves: 91, finesseMoves: 85, potential: 86, contract: { totalValue: 4.8, incentiveCap: 5.2, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 2.2, annualBreakdown: [ { year: 2026, cash: 2.4 } ] }, awards: [ { icon: "🏆", label: "FIELD GOAL RECORD", desc: "64-Yard Arcade Match Winner", year: 2024 } ] },
{ num: 12, name: 'Jonah Fletcher', pos: 'P', ovr: 85, arch: 'Directional', role: 'Starting Punter', age: 29, birthday: '1996-09-01', college: 'Marquette', height: 74, weight: 215, experience_years: 6, clutch_factor: 85, draftYear: 2020, draftTeam: 'DET', draftRound: 7, draftPick: 257, spd: 68, acc: 71, agi: 66, str: 68, awr: 88, sta: 96, inj: 96, thp: 60, tha: 48, powerMoves: 90, finesseMoves: 91, potential: 85, contract: { totalValue: 14.8, incentiveCap: 15.5, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 7.5, annualBreakdown: [ { year: 2026, cash: 3.7 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Punter", year: 2024 } ] }
    ],
  },
  GBP: {
    abbr: 'GBP', team: 'Green Bay P',
    coaching: { hc: 'Matt LaFleur', off: 'West Coast', def: 'Hybrid', fourthDownAggression: 72, tempo: 'Average', notes: 'Outside-zone identity, motion + play-action shots' },
    players: [
      // ── QUARTERBACKS (QB) ────────────────────────────────────────────────────────

      // Real Player: Jordan Love (Elite Gunslinger Franchise Signal-Caller)
      { num: 10, name: 'Jalen Lovett', pos: 'QB', ovr: 90, arch: 'Field General', role: 'Franchise Elite QB', age: 28, birthday: '1998-11-02', college: 'Utah State', height: 76, weight: 219, experience_years: 6, clutch_factor: 92, draftYear: 2020, draftTeam: 'GB', draftRound: 1, draftPick: 26, spd: 80, acc: 84, agi: 81, str: 74, awr: 90, sta: 94, inj: 91, thp: 94, tha: 88, throwOnRun: 91, throwUnderPressure: 89, breakSack: 82, playAction: 88, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tend: ['aggressive_deep', 'off_platform', 'play_action', 'gunslinger_risky', 'loves_deep_shots'], potential: 93, contract: { totalValue: 220.0, incentiveCap: 220.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 160.3, annualBreakdown: [ { year: 2026, cash: 45.0 }, { year: 2027, cash: 55.0 } ] }, awards: [ { icon: "🏟️", label: "ALL-CONFERENCE LEADER", desc: "Top-3 NFL Passing Yardage & Vertical Strike Anchor", year: 2026 } ] },

      // Real Player: Tyrod Taylor (Seasoned Mobile Veteran Backup Asset)
      { num: 2, name: 'Terrence Vance', pos: 'QB', ovr: 74, arch: 'Dual Threat', role: 'Primary Backup QB', age: 37, birthday: '1989-08-03', college: 'Virginia Tech', height: 73, weight: 217, experience_years: 15, clutch_factor: 78, draftYear: 2011, draftTeam: 'BAL', draftRound: 6, draftPick: 180, spd: 82, acc: 85, agi: 81, str: 68, awr: 82, sta: 81, inj: 76, thp: 84, tha: 76, throwOnRun: 83, throwUnderPressure: 75, breakSack: 77, playAction: 79, skinTone: 2, faceIdx: 5, hairIdx: 1, hairColor: 'black', tend: ['scramble_often', 'escape_pressure', 'safe_decisions', 'check_down'], potential: 74, contract: { totalValue: 6.0, incentiveCap: 7.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 3.0, annualBreakdown: [ { year: 2026, cash: 6.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION x1", desc: "Super Bowl Championship Ring Veteran", year: 2012 } ] },

      // ── RUNNING BACKS (RB) ───────────────────────────────────────────────────────

      // Real Player: Josh Jacobs (All-Pro Workhorse Bruiser - Injury-Shortened 2026 Start)
      { num: 8, name: 'Julian Mercer', pos: 'RB', ovr: 87, arch: 'Workhorse Power', role: 'Franchise Starting Back', age: 28, birthday: '1998-02-11', college: 'Alabama', height: 70, weight: 223, experience_years: 7, clutch_factor: 90, draftYear: 2019, draftTeam: 'OAK', draftRound: 1, draftPick: 24, spd: 87, acc: 90, agi: 86, str: 89, awr: 90, sta: 88, inj: 78, juke: 85, breakTackle: 93, stiffArm: 91, elusiveness: 79, changeOfDirection: 85, ballCarrying: 91, bsv: 88, cat: 79, rte: 72, skinTone: 2, faceIdx: 1, hairIdx: 4, hairColor: 'black', tend: ['break_tackles', 'patient_runner', 'short_yardage', 'pass_catcher'], potential: 87, contract: { totalValue: 48.0, incentiveCap: 50.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 12.5, annualBreakdown: [ { year: 2026, cash: 11.5 } ] }, awards: [ { icon: "🏆", label: "RUSHING CHAMPION", desc: "Former NFL Rushing Title & All-Pro Anchor", year: 2022 } ] },

      // Real Player: Kaleb Johnson (Dynamic 2025/2026 High-Upside Power-Speed Back)
      { num: 25, name: 'Kyler Drake', pos: 'RB', ovr: 80, arch: 'Workhorse Power', role: 'Co-Starter / Feature Back', age: 23, birthday: '2003-08-14', college: 'Iowa', height: 72, weight: 225, experience_years: 1, clutch_factor: 81, draftYear: 2025, draftTeam: 'GB', draftRound: 2, draftPick: 54, spd: 90, acc: 91, agi: 86, str: 84, awr: 78, sta: 90, inj: 92, juke: 81, breakTackle: 85, stiffArm: 84, elusiveness: 77, changeOfDirection: 84, ballCarrying: 82, bsv: 81, cat: 73, rte: 66, skinTone: 2, faceIdx: 4, hairIdx: 2, hairColor: 'black', tend: ['break_tackles', 'home_run_hitter', 'cutback'], potential: 88, contract: { totalValue: 6.6, incentiveCap: 7.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 3.1, annualBreakdown: [ { year: 2026, cash: 1.4 }, { year: 2027, cash: 1.6 } ] }, awards: [] },

      // Real Player: MarShawn Lloyd (Explosive One-Cut Scatter & Receiving Weapon)
      { num: 32, name: 'Marcus Cross', pos: 'RB', ovr: 77, arch: 'Elusive Strategy', role: 'Change of Pace Speedster', age: 25, birthday: '2001-01-05', college: 'USC', height: 69, weight: 220, experience_years: 2, clutch_factor: 76, draftYear: 2024, draftTeam: 'GB', draftRound: 3, draftPick: 88, spd: 91, acc: 93, agi: 90, str: 78, awr: 76, sta: 86, inj: 83, juke: 87, breakTackle: 80, stiffArm: 75, elusiveness: 85, changeOfDirection: 89, ballCarrying: 77, bsv: 76, cat: 77, rte: 71, skinTone: 2, faceIdx: 6, hairIdx: 3, hairColor: 'black', tend: ['home_run_hitter', 'ankle_breaker_juke', 'pass_catcher'], potential: 83, contract: { totalValue: 5.5, incentiveCap: 5.8, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.25, annualBreakdown: [ { year: 2026, cash: 1.3 }, { year: 2027, cash: 1.4 } ] }, awards: [] },

      // Real Player: Chris Brooks (Downhill Physical Bruiser & Pass-Protection Specialist)
      { num: 30, name: 'Cameron Flint', pos: 'RB', ovr: 74, arch: 'Power Block', role: 'Third Down / Short Yardage Depth', age: 26, birthday: '2000-01-11', college: 'BYU', height: 73, weight: 219, experience_years: 3, clutch_factor: 75, draftYear: 2023, draftTeam: 'MIA', draftRound: 7, draftPick: 257, spd: 85, acc: 87, agi: 81, str: 84, awr: 77, sta: 86, inj: 88, juke: 72, breakTackle: 82, stiffArm: 81, elusiveness: 66, changeOfDirection: 78, ballCarrying: 78, bsv: 75, cat: 72, rte: 65, skinTone: 2, faceIdx: 9, hairIdx: 1, hairColor: 'black', tend: ['pass_block', 'short_yardage', 'break_tackles'], potential: 76, contract: { totalValue: 2.1, incentiveCap: 2.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.2, annualBreakdown: [ { year: 2026, cash: 1.1 } ] }, awards: [] },

      // ── WIDE RECEIVERS (WR) ──────────────────────────────────────────────────────

      // Real Player: Christian Watson (Elite Vertical Deep-Strike Weapon - Top-3 NFL Production)
      { num: 9, name: 'Cameron Wildfire', pos: 'WR', ovr: 91, arch: 'Deep Threat', role: 'Franchise Primary Target', age: 27, birthday: '1999-05-12', college: 'North Dakota State', height: 76, weight: 208, experience_years: 5, clutch_factor: 90, draftYear: 2022, draftTeam: 'GB', draftRound: 2, draftPick: 34, spd: 96, acc: 96, agi: 91, str: 74, awr: 89, sta: 92, inj: 86, cat: 88, rte: 86, catchingTraffic: 85, spectacularCatch: 91, release: 85, jump: 95, juke: 84, breakTackle: 82, elusiveness: 82, changeOfDirection: 88, ballCarrying: 84, bsv: 82, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tend: ['deep_threat', 'vertical_threat', 'loves_deep_shots', 'red_zone_target'], potential: 93, contract: { totalValue: 64.0, incentiveCap: 68.0, yearsRemaining: 3, expiryYear: 2029, noTradeClause: true, rollingGuarantee: 38.0, annualBreakdown: [ { year: 2026, cash: 18.5 }, { year: 2027, cash: 21.0 }, { year: 2028, cash: 24.5 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "Top-3 NFL Receiving Yards & Touchdown Leader", year: 2026 } ] },

      // Real Player: Matthew Golden (Breakout Young Route & YAC Sensation - Top-5 NFL Yardage)
      { num: 81, name: 'Mason Garrison', pos: 'WR', ovr: 88, arch: 'Route Technician', role: 'Starting Boundary Weapon', age: 23, birthday: '2003-08-01', college: 'Texas', height: 72, weight: 195, experience_years: 1, clutch_factor: 89, draftYear: 2025, draftTeam: 'GB', draftRound: 1, draftPick: 23, spd: 92, acc: 94, agi: 92, str: 66, awr: 86, sta: 93, inj: 92, cat: 89, rte: 89, catchingTraffic: 84, spectacularCatch: 87, release: 86, jump: 88, juke: 89, breakTackle: 80, elusiveness: 90, changeOfDirection: 93, ballCarrying: 85, bsv: 83, skinTone: 2, faceIdx: 4, hairIdx: 2, hairColor: 'black', tend: ['crisp_routes', 'yac_threat', 'loves_medium_shots', 'loves_deep_shots'], potential: 94, contract: { totalValue: 16.8, incentiveCap: 16.8, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 16.8, annualBreakdown: [ { year: 2026, cash: 3.4 }, { year: 2027, cash: 4.1 }, { year: 2028, cash: 4.8 } ] }, awards: [ { icon: "🏟️", label: "PRO BOWL BREAKOUT", desc: "Top-5 NFL Receiving Yardage & Explosive Playmaker", year: 2026 } ] },

      { num: 1, name:'D. Wicks',       pos:'WR',  ovr:78, age: 28, experience_years: 6, arch:'Possession',     spd:84, cat:84, rte:78 },
      { num:80, name:'T. Kraft',       pos:'TE',  ovr:80, age: 25, experience_years: 3, arch:'Receiving',      spd:80, cat:86, rte:80, awr:80 },
      { num:69, name:'R. Tom',         pos:'LT',  ovr:80, age: 29, experience_years: 7, arch:'Pass Protector', str:84, awr:84, tend:['anchor'] },
      { num:73, name:'A. Banks',       pos:'LG',  ovr:78, age: 28, experience_years: 6, arch:'Run Blocker',    str:84, awr:78 },
      { num:63, name:'J. Myers',       pos:'C',   ovr:84, age: 25, experience_years: 3, arch:'Pass Protector', str:84, awr:88 },
      { num:79, name:'S. Jenkins',     pos:'RG',  ovr:80, age: 28, experience_years: 6, arch:'Run Blocker',    str:88, awr:78 },
      { num:78, name:'Z. Tom',         pos:'RT',  ovr:84, age: 27, experience_years: 5, arch:'Pass Protector', str:84, agi:80, awr:82 },
      
      { num: 1, name:'M. Parsons',     pos:'DT',  ovr:99, age: 31, experience_years: 9, arch:'Pass Rusher',    spd:96, str:92, psr:99, tak:88, awr:92, tend:['edge_speed','bull_rush','blitz_threat','gap_shoot'] },
      { num:90, name:'K. Clark',       pos:'DT',  ovr:88, age: 28, experience_years: 6, arch:'Run Stopper',    str:96, tak:88, psr:84, awr:88, tend:['two_gap','anchor'] },
      { num:55, name:'R. Gary',        pos:'LE',  ovr:88, age: 30, experience_years: 8, arch:'Pass Rusher',    spd:90, str:88, psr:90, awr:84, tend:['edge_speed','bull_rush'] },
      { num:91, name:'P. Walker',      pos:'RE',  ovr:78, age: 27, experience_years: 5, arch:'Pass Rusher',    spd:88, psr:82, tend:['edge_speed'] },
      { num:11, name:'A. Carter',      pos:'MLB', ovr:80, age: 27, experience_years: 5, arch:'Hybrid',         spd:88, tak:84, cov:80, tend:['blitz_threat'] },
      { num:43, name:'I. Williams',    pos:'OLB', ovr:74, age: 24, experience_years: 2, arch:'Hybrid',         spd:84, tak:80, cov:78 },
      // ==================== CORNERBACKS (CB) ====================
      // Real Player: Keisean Nixon (Physical Nickel/Boundary Corner & Two-Time All-Pro Returner)
      { num: 25, name: 'Kameron Norris', pos: 'CB', ovr: 82, arch: 'Slot Coverer', role: 'Starting Nickel / Boundary CB', age: 29, birthday: '1997-06-22', college: 'South Carolina', height: 70, weight: 200, experience_years: 8, clutch_factor: 84, draftYear: 2019, draftTeam: 'OAK', draftRound: 7, draftPick: 256, spd: 91, acc: 93, agi: 92, str: 68, awr: 83, sta: 92, inj: 91, cat: 76, changeOfDirection: 91, playRecognition: 83, bsv: 86, tak: 78, cov: 81, hitPower: 77, zoneCoverage: 82, manCoverage: 80, press: 78, tendencies: { CB: { pressCoverageFrequency: 78, manCoveragePreference: 80, zoneCoveragePreference: 82, trailTechniqueFrequency: 76, offCoveragePreference: 68, boundaryCoveragePreference: 78, slotCoveragePreference: 91, interceptionAggression: 80, ballSwatPreference: 82, routeJumpFrequency: 81, baitThrowFrequency: 76, ballTracking: 82, clickAndCloseAggression: 88, recoveryAggression: 86, doubleMoveDiscipline: 74, penaltyRisk: 54, tackleAggression: 86, bigHitFrequency: 78, runSupportAggression: 88 } }, potential: 82, contract: { totalValue: 18.0, incentiveCap: 19.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 6.5, annualBreakdown: [ { year: 2026, cash: 6.0 } ] }, awards: [ { icon: "🏆", label: "ALL-PRO RETURNER ×2", desc: "Two-Time First-Team All-Pro Kick Returner & Starting CB", year: 2023 } ]
      },
      // Real Player: Brandon Cisse (2026 High-Upside Rookie Boundary Corner out of South Carolina)
      { num: 23, name: 'Bryce Calderon', pos: 'CB', ovr: 80, arch: 'Man Coverage Corner', role: 'Starting Boundary Corner', age: 22, birthday: '2004-02-18', college: 'South Carolina', height: 72, weight: 190, experience_years: 0, clutch_factor: 81, draftYear: 2026, draftTeam: 'GB', draftRound: 1, draftPick: 25, spd: 93, acc: 94, agi: 92, str: 64, awr: 78, sta: 92, inj: 92, cat: 76, changeOfDirection: 92, playRecognition: 78, bsv: 70, tak: 71, cov: 81, hitPower: 70, zoneCoverage: 79, manCoverage: 83, press: 82, tendencies: { CB: { pressCoverageFrequency: 84, manCoveragePreference: 86, zoneCoveragePreference: 78, trailTechniqueFrequency: 82, offCoveragePreference: 64, boundaryCoveragePreference: 89, slotCoveragePreference: 72, interceptionAggression: 82, ballSwatPreference: 84, routeJumpFrequency: 80, baitThrowFrequency: 74, ballTracking: 83, clickAndCloseAggression: 86, recoveryAggression: 90, doubleMoveDiscipline: 76, penaltyRisk: 48, tackleAggression: 76, bigHitFrequency: 66, runSupportAggression: 75 } }, potential: 90, contract: { totalValue: 15.2, incentiveCap: 15.2, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 15.2, annualBreakdown: [ { year: 2026, cash: 2.75 }, { year: 2027, cash: 3.45 }, { year: 2028, cash: 4.15 }, { year: 2029, cash: 4.85 } ] }, awards: []
      },
      // Real Player: Carrington Valentine (Competitive Ball-Tracking Boundary Cornerback)
{ num: 24, name: 'Caleb Vance', pos: 'CB', ovr: 79, arch: 'Man Coverage Corner', role: 'Co-Starter Boundary Corner', age: 25, birthday: '2001-09-09', college: 'Kentucky', height: 72, weight: 189, experience_years: 4, clutch_factor: 79, draftYear: 2023, draftTeam: 'GB', draftRound: 7, draftPick: 232, spd: 91, acc: 92, agi: 90, str: 62, awr: 80, sta: 91, inj: 90, cat: 75, changeOfDirection: 89, playRecognition: 80, bsv: 68, tak: 68, cov: 80, hitPower: 66, zoneCoverage: 78, manCoverage: 82, press: 80, tendencies: { CB: { pressCoverageFrequency: 82, manCoveragePreference: 84, zoneCoveragePreference: 76, trailTechniqueFrequency: 80, offCoveragePreference: 66, boundaryCoveragePreference: 88, slotCoveragePreference: 66, interceptionAggression: 81, ballSwatPreference: 86, routeJumpFrequency: 79, baitThrowFrequency: 72, ballTracking: 82, clickAndCloseAggression: 84, recoveryAggression: 88, doubleMoveDiscipline: 75, penaltyRisk: 50, tackleAggression: 74, bigHitFrequency: 62, runSupportAggression: 72 } }, potential: 84, contract: { totalValue: 4.5, incentiveCap: 5.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.8, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: []
},
// Real Player: Benjamin St-Juste (Long-Limbed Press-Man Boundary Cornerback)
{ num: 26, name: 'Barrett Sterling', pos: 'CB', ovr: 77, arch: 'Press Boundary Back', role: 'Rotational Boundary Corner', age: 29, birthday: '1997-09-08', college: 'Minnesota', height: 75, weight: 200, experience_years: 6, clutch_factor: 76, draftYear: 2021, draftTeam: 'WAS', draftRound: 3, draftPick: 74, spd: 89, acc: 90, agi: 86, str: 68, awr: 79, sta: 90, inj: 87, cat: 71, changeOfDirection: 85, playRecognition: 79, bsv: 64, tak: 72, cov: 78, hitPower: 71, zoneCoverage: 75, manCoverage: 80, press: 84, tendencies: { CB: { pressCoverageFrequency: 88, manCoveragePreference: 84, zoneCoveragePreference: 72, trailTechniqueFrequency: 84, offCoveragePreference: 58, boundaryCoveragePreference: 90, slotCoveragePreference: 55, interceptionAggression: 72, ballSwatPreference: 88, routeJumpFrequency: 72, baitThrowFrequency: 65, ballTracking: 76, clickAndCloseAggression: 80, recoveryAggression: 82, doubleMoveDiscipline: 68, penaltyRisk: 62, tackleAggression: 78, bigHitFrequency: 68, runSupportAggression: 78 } }, potential: 78, contract: { totalValue: 4.2, incentiveCap: 5.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.8, annualBreakdown: [ { year: 2026, cash: 4.2 } ] }, awards: []
},
      // Real Player: Kamal Hadden (Physical Press-Man Corner Depth out of Tennessee)
      { num: 31, name: 'Kameron Holloway', pos: 'CB', ovr: 74, arch: 'Press Boundary Back', role: 'Reserve Cornerback Depth', age: 25, birthday: '2001-01-17', college: 'Tennessee', height: 73, weight: 192, experience_years: 3, clutch_factor: 74, draftYear: 2024, draftTeam: 'KC', draftRound: 6, draftPick: 211, spd: 89, acc: 90, agi: 87, str: 64, awr: 74, sta: 88, inj: 88, cat: 72, changeOfDirection: 85, playRecognition: 74, bsv: 64, tak: 67, cov: 75, hitPower: 68, zoneCoverage: 73, manCoverage: 77, press: 79, tendencies: { CB: { pressCoverageFrequency: 83, manCoveragePreference: 80, zoneCoveragePreference: 72, trailTechniqueFrequency: 78, offCoveragePreference: 64, boundaryCoveragePreference: 85, slotCoveragePreference: 60, interceptionAggression: 76, ballSwatPreference: 80, routeJumpFrequency: 76, baitThrowFrequency: 68, ballTracking: 75, clickAndCloseAggression: 78, recoveryAggression: 81, doubleMoveDiscipline: 70, penaltyRisk: 55, tackleAggression: 73, bigHitFrequency: 64, runSupportAggression: 72 } }, potential: 80, contract: { totalValue: 2.15, incentiveCap: 2.4, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.25, annualBreakdown: [ { year: 2026, cash: 1.12 } ] }, awards: []
      },
      // ==================== FREE SAFETIES (FS) ====================
      // Real Player: Xavier McKinney (Elite All-Pro Centerfield Ballhawk & Franchise Secondary Leader)
      { num: 29, name: 'Xander McAllister', pos: 'FS', ovr: 92, arch: 'Deep Centerfielder', role: 'Franchise Free Safety', age: 28, birthday: '1998-08-08', college: 'Alabama', height: 72, weight: 201, experience_years: 7, clutch_factor: 93, draftYear: 2020, draftTeam: 'NYG', draftRound: 2, draftPick: 36, spd: 90, acc: 92, agi: 90, str: 74, awr: 94, sta: 94, inj: 92, cat: 87, changeOfDirection: 90, playRecognition: 94, bsv: 78, tak: 82, cov: 92, hitPower: 81, zoneCoverage: 94, manCoverage: 85, press: 72, tendencies: { S: { deepCoveragePreference: 94, boxAlignmentPreference: 62, slotCoveragePreference: 74, manCoveragePreference: 82, zoneCoveragePreference: 95, interceptionAggression: 96, ballTracking: 96, routeRecognition: 94, baitThrowFrequency: 91, passBreakupPreference: 86, downhillSupportFrequency: 80, tackleAggression: 82, bigHitFrequency: 74, forcedFumbleAttempts: 74, quarterbackSpyFrequency: 65, blitzFrequency: 62, deepSafetyDiscipline: 95 } }, potential: 93, contract: { totalValue: 67.0, incentiveCap: 68.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 42.0, annualBreakdown: [ { year: 2026, cash: 16.75 }, { year: 2027, cash: 16.75 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Ballhawk Safety", year: 2024 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×2", desc: "Multi-Time Pro Bowl Franchise Safety", year: 2025 } ]
      },
      // Real Player: Kitan Oladapo (Physical Downhill Safety & Special Teams Enforcer out of Oregon State)
      { num: 27, name: 'Kyler Okafor', pos: 'FS', ovr: 76, arch: 'Hybrid Safety', role: 'Backup Free / Hybrid Safety', age: 26, birthday: '2000-10-10', college: 'Oregon State', height: 74, weight: 216, experience_years: 3, clutch_factor: 77, draftYear: 2024, draftTeam: 'GB', draftRound: 5, draftPick: 169, spd: 88, acc: 90, agi: 86, str: 78, awr: 78, sta: 90, inj: 91, cat: 73, changeOfDirection: 84, playRecognition: 78, bsv: 68, tak: 81, cov: 75, hitPower: 84, zoneCoverage: 77, manCoverage: 70, press: 64, tendencies: { S: { deepCoveragePreference: 74, boxAlignmentPreference: 82, slotCoveragePreference: 68, manCoveragePreference: 68, zoneCoveragePreference: 78, interceptionAggression: 72, ballTracking: 74, routeRecognition: 77, baitThrowFrequency: 64, passBreakupPreference: 78, downhillSupportFrequency: 85, tackleAggression: 84, bigHitFrequency: 83, forcedFumbleAttempts: 76, quarterbackSpyFrequency: 72, blitzFrequency: 70, deepSafetyDiscipline: 76 } }, potential: 82, contract: { totalValue: 4.35, incentiveCap: 4.6, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.34, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.15 } ] }, awards: []
      },

      // ==================== STRONG SAFETIES (SS) ====================
      // Real Player: Evan Williams (Instinctive Playmaking Strong Safety & Run-Support Enforcer)
      { num: 33, name: 'Ethan Whitaker', pos: 'SS', ovr: 84, arch: 'Playmaking Safety', role: 'Starting Strong Safety', age: 25, birthday: '2001-07-28', college: 'Oregon', height: 71, weight: 200, experience_years: 3, clutch_factor: 85, draftYear: 2024, draftTeam: 'GB', draftRound: 4, draftPick: 111, spd: 89, acc: 91, agi: 89, str: 76, awr: 86, sta: 92, inj: 89, cat: 80, changeOfDirection: 88, playRecognition: 87, bsv: 72, tak: 85, cov: 83, hitPower: 84, zoneCoverage: 85, manCoverage: 78, press: 68, tendencies: { S: { deepCoveragePreference: 78, boxAlignmentPreference: 86, slotCoveragePreference: 78, manCoveragePreference: 76, zoneCoveragePreference: 86, interceptionAggression: 84, ballTracking: 84, routeRecognition: 87, baitThrowFrequency: 80, passBreakupPreference: 84, downhillSupportFrequency: 89, tackleAggression: 88, bigHitFrequency: 84, forcedFumbleAttempts: 80, quarterbackSpyFrequency: 76, blitzFrequency: 74, deepSafetyDiscipline: 84 } }, potential: 89, contract: { totalValue: 4.82, incentiveCap: 5.15, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.82, annualBreakdown: [ { year: 2026, cash: 1.18 }, { year: 2027, cash: 1.32 } ] }, awards: []
      },
      // Real Player: Javon Bullard (Versatile Nickel/Safety Hybrid & Aggressive Downhill Defender)
      { num: 20, name: 'Julian Bradshaw', pos: 'SS', ovr: 82, arch: 'Hybrid Safety', role: 'Starting Slot / Hybrid Safety', age: 24, birthday: '2002-09-05', college: 'Georgia', height: 70, weight: 198, experience_years: 3, clutch_factor: 83, draftYear: 2024, draftTeam: 'GB', draftRound: 2, draftPick: 58, spd: 90, acc: 92, agi: 90, str: 74, awr: 83, sta: 92, inj: 91, cat: 78, changeOfDirection: 90, playRecognition: 84, bsv: 70, tak: 83, cov: 82, hitPower: 83, zoneCoverage: 83, manCoverage: 81, press: 75, tendencies: { S: { deepCoveragePreference: 72, boxAlignmentPreference: 84, slotCoveragePreference: 92, manCoveragePreference: 82, zoneCoveragePreference: 84, interceptionAggression: 80, ballTracking: 80, routeRecognition: 84, baitThrowFrequency: 76, passBreakupPreference: 84, downhillSupportFrequency: 88, tackleAggression: 87, bigHitFrequency: 83, forcedFumbleAttempts: 78, quarterbackSpyFrequency: 75, blitzFrequency: 82, deepSafetyDiscipline: 78 } }, potential: 88, contract: { totalValue: 6.65, incentiveCap: 7.05, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 3.4, annualBreakdown: [ { year: 2026, cash: 1.48 }, { year: 2027, cash: 1.68 } ] }, awards: []
      },
      // Real Player: Johnathan Baldwin II (Physical Rotational Safety & Special Teams Contributor out of UNLV)
      { num: 36, name: 'Jarek Bellamy', pos: 'SS', ovr: 73, arch: 'Run-Stuffing Safety', role: 'Backup Strong Safety', age: 24, birthday: '2002-04-12', college: 'UNLV', height: 73, weight: 205, experience_years: 2, clutch_factor: 73, draftYear: 2025, draftTeam: 'GB', draftRound: 6, draftPick: 194, spd: 87, acc: 89, agi: 85, str: 75, awr: 74, sta: 88, inj: 90, cat: 70, changeOfDirection: 82, playRecognition: 74, bsv: 66, tak: 77, cov: 71, hitPower: 80, zoneCoverage: 73, manCoverage: 66, press: 60, tendencies: { S: { deepCoveragePreference: 66, boxAlignmentPreference: 84, slotCoveragePreference: 66, manCoveragePreference: 65, zoneCoveragePreference: 74, interceptionAggression: 68, ballTracking: 70, routeRecognition: 73, baitThrowFrequency: 60, passBreakupPreference: 75, downhillSupportFrequency: 85, tackleAggression: 82, bigHitFrequency: 80, forcedFumbleAttempts: 72, quarterbackSpyFrequency: 68, blitzFrequency: 68, deepSafetyDiscipline: 70 } }, potential: 79, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.05 }, { year: 2028, cash: 1.12 } ] }, awards: []
      },
      // ==================== SPECIAL TEAMS (ST) ====================
      // Real Player: Trey Smack (Strong-Legged Rookie Placekicker out of Florida)
      { num: 17, name: 'Trevor Stafford', pos: 'K', ovr: 76, arch: 'Power Leg', role: 'Starting Placekicker', age: 23, birthday: '2003-11-12', college: 'Florida', height: 73, weight: 205, experience_years: 0, clutch_factor: 76, draftYear: 2026, draftTeam: 'GB', draftRound: 6, draftPick: 198, spd: 71, acc: 74, agi: 66, str: 68, awr: 75, sta: 92, inj: 94, thp: 36, tha: 34, powerMoves: 90, finesseMoves: 77, tendencies: { K: { kickPowerPreference: 91, kickAccuracyPreference: 77, directionalKickPreference: 70, touchbackPreference: 89, returnAggression: 10, returnFairCatchPreference: 90, puntPlacementPreference: 20, fakeKickFrequency: 20, clutchKickPreference: 76 } }, potential: 84, contract: { totalValue: 4.15, incentiveCap: 4.35, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.18, annualBreakdown: [ { year: 2026, cash: 0.95 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.08 }, { year: 2029, cash: 1.1 } ] }, awards: []
      },
      // Real Player: Daniel Whelan (Booming Leg & Pin-Deep Directional Punter)
      { num: 19, name: 'Damon Whitaker', pos: 'P', ovr: 84, arch: 'Power Leg', role: 'Starting Punter', age: 27, birthday: '1999-02-10', college: 'UC Davis', height: 77, weight: 216, experience_years: 4, clutch_factor: 85, draftYear: 2022, draftTeam: 'NO', draftRound: 7, draftPick: 256, spd: 73, acc: 76, agi: 70, str: 70, awr: 85, sta: 94, inj: 95, thp: 58, tha: 50, powerMoves: 93, finesseMoves: 86, tendencies: { P: { kickPowerPreference: 92, kickAccuracyPreference: 85, directionalKickPreference: 87, touchbackPreference: 22, returnAggression: 10, returnFairCatchPreference: 90, puntPlacementPreference: 88, fakeKickFrequency: 22, clutchKickPreference: 85 } }, potential: 86, contract: { totalValue: 6.2, incentiveCap: 6.8, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 2.8, annualBreakdown: [ { year: 2026, cash: 3.1 }, { year: 2027, cash: 3.1 } ] }, awards: []
      },
    ],
  },
  MIN: {
    abbr: 'MIN', team: 'Minnesota V',
    coaching: { hc: 'Kevin O\'Connell', off: 'Vertical Attack', def: 'Hybrid', fourthDownAggression: 76, tempo: 'Fast', notes: 'Justin Jefferson-led vertical passing; Flores aggressive defense' },
    players: [
      { num: 1, name:'K. Murray',      pos:'QB',  ovr:84, age: 28, experience_years: 6, arch:'Scrambler',      spd:94, agi:94, str:84, awr:80, thp:92, tha:84, sta:90, inj:84, tend:['scramble_often','rpo_run','escape_pressure','off_platform'] },
      { num: 4, name:'S. Mullens',     pos:'QB',  ovr:72, age: 26, experience_years: 4, arch:'Field General',  spd:62, awr:80, thp:78, tha:84 },
      { num:25, name:'A. Jones',       pos:'RB',  ovr:80, age: 27, experience_years: 5, arch:'Receiving',      spd:88, cat:84, agi:88, awr:84, tend:['pass_catcher','cutback'] },
      { num:32, name:'T. Chandler',    pos:'RB',  ovr:74, age: 25, experience_years: 3, arch:'Power',          spd:84, str:84, awr:74 },
      // ==================== WIDE RECEIVERS ====================
      // Real Player: Justin Jefferson (Generational All-Pro Route Technician & Franchise Superstar)
      { num: 18, name: 'Julian Jennings', pos: 'WR', ovr: 95, arch: 'Route Technician', role: 'Franchise Elite WR', age: 27, birthday: '1999-06-16', college: 'LSU', height: 73, weight: 195, experience_years: 7, clutch_factor: 96, draftYear: 2020, draftTeam: 'MIN', draftRound: 1, draftPick: 22, spd: 93, acc: 95, agi: 96, str: 70, awr: 95, sta: 95, inj: 92, cat: 96, rte: 98, catchingTraffic: 93, spectacularCatch: 96, release: 95, jump: 94, juke: 93, breakTackle: 82, elusiveness: 94, changeOfDirection: 97, ballCarrying: 86, bsv: 85, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 98, releaseAggression: 95, separationSeeking: 97, deepRouteFrequency: 89, intermediateRouteFrequency: 96, shortRouteFrequency: 90, sidelineRoutePreference: 92, middleFieldRoutePreference: 91, contestedCatchFrequency: 94, spectacularCatchAttempts: 96, possessionCatchPreference: 92, aggressiveCatchAttempts: 94, backShoulderPreference: 94, jumpBallPreference: 92, yardsAfterCatchAggression: 93, tackleBreaking: 81, openFieldJukeFrequency: 92, openFieldSpeedPreference: 91, getOutOfBoundsPreference: 60, blockingEffort: 82, blockingAggression: 78, decoyRouteFrequency: 25, returnUsagePreference: 15 } }, potential: 97, contract: { totalValue: 140.0, incentiveCap: 145.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: true, rollingGuarantee: 110.0, annualBreakdown: [ { year: 2026, cash: 35.0 }, { year: 2027, cash: 35.0 } ] }, awards: [ { icon: "🏆", label: "OFFENSIVE PLAYER OF THE YEAR", desc: "2022 NFL OPOY & Multi-Time First-Team All-Pro Superstar", year: 2022 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×5", desc: "Five-Time Pro Bowl Franchise Receiver", year: 2025 } ]
      },
      { num: 3, name:'J. Addison',     pos:'WR',  ovr:84, age: 27, experience_years: 5, arch:'Route Technician', spd:88, cat:84, rte:88, awr:80, tend:['crisp_routes'] },
      { num:11, name:'J. Nailor',      pos:'WR',  ovr:74, age: 23, experience_years: 1, arch:'Deep Threat',    spd:92, cat:78, rte:74, tend:['deep_threat'] },
      { num:87, name:'T. Hockenson',   pos:'TE',  ovr:88, age: 29, experience_years: 7, arch:'Receiving',      spd:80, str:80, cat:90, rte:88, awr:88, tend:['red_zone_target','crisp_routes'] },
      { num:75, name:'C. Darrisaw',    pos:'LT',  ovr:90, age: 31, experience_years: 9, arch:'Pass Protector', str:88, agi:84, awr:88, tend:['anchor'] },
      { num:64, name:'B. Ingram',      pos:'LG',  ovr:78, age: 25, experience_years: 3, arch:'Run Blocker',    str:84, awr:78 },
      { num:65, name:'G. Bradbury',    pos:'C',   ovr:80, age: 26, experience_years: 4, arch:'Pass Protector', str:80, awr:84 },
      { num:74, name:'D. Risner',      pos:'RG',  ovr:78, age: 28, experience_years: 6, arch:'Run Blocker',    str:84, awr:80 },
      { num:71, name:'B. O\'Neill',    pos:'RT',  ovr:84, age: 25, experience_years: 3, arch:'Pass Protector', str:84, agi:80, awr:84 },
      { num:99, name:'H. Phillips',    pos:'DT',  ovr:78, age: 27, experience_years: 5, arch:'Pass Rusher',    str:84, psr:84 },
      { num:91, name:'J. Davis',       pos:'DT',  ovr:74, age: 24, experience_years: 2, arch:'Run Stopper',    str:88, tak:80 },
      { num:55, name:'D. Hunter',      pos:'LE',  ovr:88, age: 28, experience_years: 6, arch:'Pass Rusher',    spd:88, str:84, psr:90, awr:84, tend:['edge_speed','bull_rush'] },
      { num:90, name:'J. Greenard',    pos:'RE',  ovr:84, age: 25, experience_years: 3, arch:'Pass Rusher',    spd:88, psr:88, tend:['edge_speed'] },
      { num:54, name:'I. Pace Jr.',    pos:'MLB', ovr:78, age: 29, experience_years: 7, arch:'Run Stopper',    spd:84, tak:84, awr:80 },
      { num:55, name:'B. Cashman',     pos:'OLB', ovr:80, age: 28, experience_years: 6, arch:'Hybrid',         spd:84, tak:84, cov:80, tend:['blitz_threat'] },
      { num:22, name:'B. Murphy II',   pos:'CB',  ovr:78, age: 25, experience_years: 3, arch:'Hybrid',         spd:88, cov:80 },
      { num:24, name:'S. Griffin',     pos:'CB',  ovr:74, age: 22, experience_years: 1, arch:'Hybrid',         spd:84, cov:78 },
      { num: 6, name:'C. Bynum',       pos:'FS',  ovr:84, age: 28, experience_years: 6, arch:'Ball Hawk',      spd:84, cov:84, awr:84, tend:['jump_routes'] },
      { num: 7, name:'H. Smith',       pos:'SS',  ovr:80, age: 27, experience_years: 5, arch:'Hybrid',         spd:80, tak:88, cov:80, awr:88, tend:['big_hitter','blitz_threat'] },
      { num: 3, name:'W. Reichard',    pos:'K',   ovr:78, age: 28, experience_years: 6, arch:'Accuracy',       str:80, awr:80 },
      { num: 4, name:'R. Wright',      pos:'P',   ovr:78, age: 30, experience_years: 8, arch:'Directional',    str:84, awr:78 },
    ],
  },

  // ════════════════════════ NFC SOUTH ════════════════════════
  ATL: {
    abbr: 'ATL', team: 'Atlanta F',
    coaching: { hc: 'Raheem Morris', off: 'West Coast', def: 'Zone Coverage', fourthDownAggression: 70, tempo: 'Average', notes: 'Tua quick game + Bijan Robinson outside zone' },
    players: [
      { num: 1, name:'T. Tagovailoa',  pos:'QB',  ovr:86, age: 30, experience_years: 8, arch:'Field General',  spd:74, awr:90, thp:84, tha:94, sta:78, inj:60, skinTone:5, faceIdx:3, hairIdx:0, hairColor:'black', tend:['quick_release','play_action','safe_decisions','pocket_passer'] },
      { num:14, name:'M. Penix Jr.',   pos:'QB',  ovr:78, age: 27, experience_years: 5, arch:'Gunslinger',     spd:74, awr:80, thp:96, tha:84, tend:['aggressive_deep','pocket_passer'] },
      { num: 7, name:'B. Robinson',    pos:'RB',  ovr:92, age: 28, experience_years: 6, arch:'Power',          spd:90, acc:92, agi:90, str:90, cat:84, awr:84, sta:90, inj:88, tend:['break_tackles','home_run_hitter','cutback','pass_catcher'] },
      { num:24, name:'T. Allgeier',    pos:'RB',  ovr:78, age: 25, experience_years: 3, arch:'Power',          spd:84, str:88, awr:78, tend:['break_tackles'] },
      { num:11, name:'D. London',      pos:'WR',  ovr:88, age: 30, experience_years: 8, arch:'Possession',     spd:84, str:88, cat:90, rte:84, awr:84, tend:['contested_catch','red_zone_target'] },
      { num:13, name:'D. Mooney',      pos:'WR',  ovr:80, age: 26, experience_years: 4, arch:'Deep Threat',    spd:90, cat:80, rte:78, tend:['deep_threat'] },
      { num:18, name:'R. McCloud',     pos:'WR',  ovr:74, age: 27, experience_years: 5, arch:'Possession',     spd:84, cat:80, rte:74 },
      { num: 8, name:'K. Pitts',       pos:'TE',  ovr:84, age: 24, experience_years: 2, arch:'Vertical',       spd:88, cat:88, rte:84, awr:80, tend:['yac_threat','red_zone_target'] },
      { num:74, name:'J. Matthews',    pos:'LT',  ovr:84, age: 27, experience_years: 5, arch:'Pass Protector', str:88, awr:88, tend:['anchor'] },
      { num:71, name:'M. Mahogany',    pos:'LG',  ovr:74, age: 24, experience_years: 2, arch:'Run Blocker',    str:84, awr:74 },
      { num:51, name:'D. Andrews',     pos:'C',   ovr:78, age: 25, experience_years: 3, arch:'Pass Protector', str:80, awr:84 },
      { num:63, name:'C. Lindstrom',   pos:'RG',  ovr:96, age: 30, experience_years: 8, arch:'Athletic',       str:90, agi:88, awr:96, tend:['pull_blocker','reach_block','anchor'] },
      { num:75, name:'K. McGary',      pos:'RT',  ovr:80, age: 27, experience_years: 5, arch:'Pass Protector', str:84, awr:80 },
      { num:96, name:'D. Davis',       pos:'DT',  ovr:78, age: 29, experience_years: 7, arch:'Run Stopper',    str:88, tak:84, tend:['two_gap'] },
      { num:97, name:'G. Jarrett',     pos:'DT',  ovr:84, age: 26, experience_years: 4, arch:'Pass Rusher',    str:88, psr:88, awr:88, tend:['gap_shoot','bull_rush'] },
      { num:90, name:'A. Orhorhoro',   pos:'LE',  ovr:74, age: 24, experience_years: 2, arch:'Pass Rusher',    spd:84, psr:80 },
      { num:98, name:'M. Judon',       pos:'RE',  ovr:84, age: 27, experience_years: 5, arch:'Pass Rusher',    spd:84, str:88, psr:88, awr:84, tend:['edge_speed','bull_rush'] },
      { num:54, name:'K. Elliss',      pos:'MLB', ovr:78, age: 28, experience_years: 6, arch:'Run Stopper',    spd:84, tak:88, awr:80 },
      { num:50, name:'T. Walker',      pos:'OLB', ovr:80, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, tak:84, cov:78, tend:['blitz_threat'] },
      { num:23, name:'A.J. Terrell',   pos:'CB',  ovr:88, age: 28, experience_years: 6, arch:'Hybrid',         spd:90, cov:90, awr:84, tend:['press_man','jump_routes'] },
      { num:24, name:'M. Hufanga',     pos:'CB',  ovr:78, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:80 },
      { num:21, name:'J. Bates III',   pos:'FS',  ovr:88, age: 30, experience_years: 8, arch:'Ball Hawk',      spd:84, cov:90, awr:90, tend:['jump_routes','zone_drop'] },
      { num:25, name:'D. Williams',    pos:'SS',  ovr:80, age: 25, experience_years: 3, arch:'Hybrid',         spd:84, tak:86, cov:80 },
      { num: 5, name:'Y. Koo',         pos:'K',   ovr:88, age: 32, experience_years: 10, arch:'Accuracy',       str:84, awr:90 },
      { num: 4, name:'B. Pinion',      pos:'P',   ovr:80, age: 26, experience_years: 4, arch:'Directional',    str:84, awr:84 },
    ],
  },
  CAP: {
    abbr: 'CAP', team: 'Carolina P',
    coaching: { hc: 'Dave Canales', off: 'West Coast', def: 'Zone Coverage', fourthDownAggression: 64, tempo: 'Average', notes: 'Run-first identity; Bryce Young short-area passing' },
    players: [
      { num: 9, name:'B. Young',       pos:'QB',  ovr:78, age: 29, experience_years: 7, arch:'Mobile Passer',  spd:80, agi:84, str:74, awr:84, thp:80, tha:88, sta:84, inj:80, tend:['quick_release','escape_pressure','check_down'] },
      { num:14, name:'A. Dalton',      pos:'QB',  ovr:72, age: 27, experience_years: 5, arch:'Field General',  spd:60, awr:84, thp:78, tha:84 },
      { num:20, name:'C. Hubbard',     pos:'RB',  ovr:80, age: 24, experience_years: 2, arch:'Power',          spd:84, str:88, awr:80, sta:88, tend:['break_tackles','patient_runner'] },
      { num:24, name:'J. Brooks',      pos:'RB',  ovr:78, age: 24, experience_years: 2, arch:'Receiving',      spd:88, cat:84, agi:88, tend:['pass_catcher'] },
      { num:13, name:'J. Mingo',       pos:'WR',  ovr:74, age: 26, experience_years: 4, arch:'Possession',     spd:84, cat:80, rte:74 },
      { num:19, name:'A. Coker',       pos:'WR',  ovr:74, age: 26, experience_years: 4, arch:'Deep Threat',    spd:92, cat:78, rte:74, tend:['deep_threat'] },
      { num:80, name:'J. Sanders',     pos:'TE',  ovr:74, age: 25, experience_years: 3, arch:'Receiving',      spd:80, cat:82, rte:78 },
      { num:78, name:'I. Ekwonu',      pos:'LT',  ovr:84, age: 29, experience_years: 7, arch:'Pass Protector', str:88, awr:80 },
      { num:65, name:'D. Mays',        pos:'LG',  ovr:74, age: 25, experience_years: 3, arch:'Run Blocker',    str:84, awr:74 },
      { num:55, name:'A. Corbett',     pos:'C',   ovr:78, age: 26, experience_years: 4, arch:'Pass Protector', str:80, awr:80 },
      { num:74, name:'R. Hunt',        pos:'RG',  ovr:78, age: 25, experience_years: 3, arch:'Run Blocker',    str:84, awr:78 },
      { num:73, name:'T. Moton',       pos:'RT',  ovr:88, age: 29, experience_years: 7, arch:'Pass Protector', str:88, agi:80, awr:88, tend:['anchor'] },
      { num:97, name:'D. Jones',       pos:'DT',  ovr:78, age: 27, experience_years: 5, arch:'Pass Rusher',    str:84, psr:84 },
      { num:99, name:'T. Wonnum',      pos:'DT',  ovr:74, age: 25, experience_years: 3, arch:'Run Stopper',    str:88, tak:80 },
      { num:55, name:'J. Wonnum',      pos:'LE',  ovr:74, age: 25, experience_years: 3, arch:'Pass Rusher',    spd:84, psr:80 },
      { num:90, name:'D. Clowney',     pos:'RE',  ovr:80, age: 28, experience_years: 6, arch:'Pass Rusher',    spd:84, str:88, psr:84, awr:84 },
      { num:53, name:'S. Thompson',    pos:'MLB', ovr:78, age: 27, experience_years: 5, arch:'Run Stopper',    spd:84, tak:88, awr:80 },
      { num:42, name:'J. Chinn',       pos:'OLB', ovr:80, age: 28, experience_years: 6, arch:'Hybrid',         spd:88, tak:84, cov:80, tend:['big_hitter'] },
      { num:23, name:'M. Horn',        pos:'CB',  ovr:84, age: 25, experience_years: 3, arch:'Hybrid',         spd:88, cov:86, awr:80, tend:['press_man'] },
      { num:24, name:'D. Jackson',     pos:'CB',  ovr:74, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:78 },
      { num:33, name:'X. Woods',       pos:'FS',  ovr:78, age: 25, experience_years: 3, arch:'Ball Hawk',      spd:84, cov:82, awr:80 },
      { num:31, name:'S. Marshall',    pos:'SS',  ovr:74, age: 25, experience_years: 3, arch:'Run Stopper',    spd:80, tak:84, cov:74 },
      { num: 4, name:'E. Pineiro',     pos:'K',   ovr:78, age: 29, experience_years: 7, arch:'Accuracy',       str:80, awr:80 },
      { num: 8, name:'J. Hekker',      pos:'P',   ovr:78, age: 30, experience_years: 8, arch:'Directional',    str:84, awr:80 },
    ],
  },
  NOS: {
    abbr: 'NOS', team: 'New Orleans S',
    coaching: { hc: 'Kellen Moore', off: 'Air Raid', def: 'Hybrid', fourthDownAggression: 74, tempo: 'Fast', notes: 'Shough-led spread offense; Etienne home-run threat' },
    players: [
      { num: 6, name: 'Truman Cassel', pos: 'QB', ovr: 76, arch: 'Gunslinger', role: 'Bridge Starter QB', age: 26, birthday: '1999-09-28', college: 'Texas Tech', height: 77, weight: 230, experience_years: 1, clutch_factor: 78, draftYear: 2024, draftTeam: 'NOS', draftRound: 5, draftPick: 150, spd: 78, acc: 80, agi: 80, str: 86, awr: 80, sta: 88, inj: 80, thp: 90, tha: 84, throwOnRun: 82, throwUnderPressure: 78, breakSack: 85, playAction: 80, juke: 62, breakTackle: 55, changeOfDirection: 75, playRecognition: 15, bsv: 70, skinTone: 2, faceIdx: 0, hairIdx: 3, hairColor: 'brown', tend: ['aggressive_deep', 'play_action', 'off_platform'], potential: 82, contract: { totalValue: 4.5, incentiveCap: 4.8, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 1.2, annualBreakdown: [ { year: 2026, cash: 2.1 }, { year: 2027, cash: 2.4 } ] }, awards: [] 
      },
      { num: 7, name: 'Garrett Riser', pos: 'QB', ovr: 74, arch: 'Scrambler', role: 'Young Backup QB', age: 25, birthday: '2000-09-28', college: 'South Carolina', height: 73, weight: 215, experience_years: 2, clutch_factor: 82, draftYear: 2024, draftTeam: 'NOS', draftRound: 5, draftPick: 150, spd: 84, acc: 86, agi: 85, str: 72, awr: 75, sta: 86, inj: 84, thp: 88, tha: 80, throwOnRun: 86, throwUnderPressure: 74, breakSack: 80, playAction: 76, juke: 74, breakTackle: 50, changeOfDirection: 84, playRecognition: 10, bsv: 65, skinTone: 2, faceIdx: 3, hairIdx: 13, hairColor: 'dark_brown', tend: ['escape_pressure', 'throw_on_run'], potential: 80, contract: { totalValue: 3.8, incentiveCap: 4.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.8, annualBreakdown: [ { year: 2026, cash: 1.8 }, { year: 2027, cash: 2.0 } ] }, awards: [] 
      },
      { num: 11, name: 'Braxton Vance', pos: 'QB', ovr: 72, arch: 'Gunslinger', role: 'Primary Backup QB', age: 26, birthday: '1999-08-03', college: 'BYU', height: 74, weight: 214, experience_years: 5, clutch_factor: 70, draftYear: 2021, draftTeam: 'NYA', draftRound: 1, draftPick: 2, spd: 80, acc: 82, agi: 82, str: 70, awr: 72, sta: 84, inj: 80, thp: 92, tha: 76, 
        throwOnRun: 80, throwUnderPressure: 70, breakSack: 72, playAction: 78, juke: 65, breakTackle: 48,
        changeOfDirection: 80, playRecognition: 12, bsv: 60, skinTone: 1, faceIdx: 1, hairIdx: 2, hairColor: 'brown',
        tend: ['aggressive_deep', 'gunslinger_risky'], potential: 76,
        contract: { 
          totalValue: 2.5, incentiveCap: 3.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.5, 
          annualBreakdown: [ { year: 2026, cash: 2.5 } ] 
        }, 
        awards: [] 
      },
      { num: 1, name:'T. Etienne',     pos:'RB',  ovr:84, age: 27, experience_years: 5, arch:'Elusive',        spd:96, acc:94, agi:92, str:78, cat:82, awr:80, sta:84, inj:80, tend:['home_run_hitter','cutback','pass_catcher'] },
      { num:41, name:'A. Kamara',      pos:'RB',  ovr:84, age: 25, experience_years: 3, arch:'Receiving',      spd:88, cat:90, agi:90, str:80, awr:88, sta:84, tend:['pass_catcher','cutback'] },
      { num:13, name:'C. Olave',       pos:'WR',  ovr:84, age: 27, experience_years: 5, arch:'Route Technician', spd:90, cat:84, rte:90, awr:84, tend:['crisp_routes','deep_threat'] },
      { num:10, name:'R. Shaheed',     pos:'WR',  ovr:78, age: 24, experience_years: 2, arch:'Deep Threat',    spd:96, cat:78, rte:74, tend:['deep_threat','yac_threat'] },
      { num:11, name:'B. Cooks',       pos:'WR',  ovr:78, age: 24, experience_years: 2, arch:'Deep Threat',    spd:88, cat:84, rte:84, awr:84, tend:['deep_threat'] },
      { num:80, name:'J. Hill',        pos:'TE',  ovr:78, age: 24, experience_years: 2, arch:'Vertical',       spd:84, cat:84, rte:78, awr:78 },
      { num:74, name:'T. Penning',     pos:'LT',  ovr:78, age: 26, experience_years: 4, arch:'Pass Protector', str:88, awr:74 },
      { num:67, name:'L. Jones',       pos:'LG',  ovr:74, age: 24, experience_years: 2, arch:'Run Blocker',    str:84, awr:74 },
      { num:79, name:'E. McCoy',       pos:'C',   ovr:80, age: 27, experience_years: 5, arch:'Pass Protector', str:80, awr:84 },
      { num:71, name:'C. Ruiz',        pos:'RG',  ovr:78, age: 26, experience_years: 4, arch:'Run Blocker',    str:84, awr:80 },
      { num:78, name:'T. Fuaga',       pos:'RT',  ovr:80, age: 26, experience_years: 4, arch:'Pass Protector', str:84, awr:78 },
      { num:96, name:'C. Roy',         pos:'DT',  ovr:74, age: 28, experience_years: 6, arch:'Run Stopper',    str:88, tak:80 },
      { num:99, name:'B. Bresee',      pos:'DT',  ovr:78, age: 27, experience_years: 5, arch:'Pass Rusher',    str:84, psr:84 },
      { num:91, name:'C. Jordan',      pos:'LE',  ovr:80, age: 26, experience_years: 4, arch:'Pass Rusher',    spd:80, str:84, psr:88, awr:88, tend:['bull_rush'] },
      { num:90, name:'C. Granderson',  pos:'RE',  ovr:78, age: 28, experience_years: 6, arch:'Pass Rusher',    spd:88, psr:82, tend:['edge_speed'] },
      { num:42, name:'D. Davis',       pos:'MLB', ovr:74, age: 28, experience_years: 6, arch:'Run Stopper',    spd:80, tak:84, awr:78 },
      { num:54, name:'P. Werner',      pos:'OLB', ovr:78, age: 25, experience_years: 3, arch:'Hybrid',         spd:84, tak:84, cov:78 },
      { num:28, name:'P. Adebo',       pos:'CB',  ovr:80, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:84, awr:80, tend:['press_man'] },
      { num:24, name:'A. Taylor',      pos:'CB',  ovr:78, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:80 },
      { num: 7, name:'T. Mathieu',     pos:'FS',  ovr:84, age: 29, experience_years: 7, arch:'Ball Hawk',      spd:84, cov:88, awr:90, tend:['jump_routes','zone_drop'] },
      { num:23, name:'M. Williams',    pos:'SS',  ovr:80, age: 29, experience_years: 7, arch:'Hybrid',         spd:84, tak:86, cov:80, tend:['big_hitter'] },
      { num: 3, name:'B. Grupe',       pos:'K',   ovr:78, age: 30, experience_years: 8, arch:'Accuracy',       str:80, awr:80 },
      { num: 8, name:'L. Cooke',       pos:'P',   ovr:80, age: 27, experience_years: 5, arch:'Power Leg',      str:88, awr:80 },
    ],
  },
  TAM: {
    abbr: 'TAM', team: 'Tampa Bay B',
    coaching: { hc: 'Todd Bowles', off: 'Vertical Attack', def: 'Blitz Heavy', fourthDownAggression: 70, tempo: 'Average', notes: 'Bowles exotic blitzes; Mayfield aggressive deep ball' },
    players: [
      { num:14, name:'B. Mayfield',    pos:'QB',  ovr:84, age: 25, experience_years: 3, arch:'Gunslinger',     spd:78, agi:80, str:88, awr:84, thp:88, tha:84, sta:88, inj:84, tend:['aggressive_deep','off_platform','escape_pressure'] },
      { num: 9, name:'K. Trask',       pos:'QB',  ovr:72, age: 24, experience_years: 2, arch:'Field General',  spd:62, awr:80, thp:84, tha:80 },
      { num: 7, name:'B. White',       pos:'RB',  ovr:84, age: 25, experience_years: 3, arch:'Receiving',      spd:88, cat:88, agi:88, str:78, awr:84, sta:86, tend:['pass_catcher','cutback'] },
      { num:27, name:'R. White III',   pos:'RB',  ovr:78, age: 27, experience_years: 5, arch:'Power',          spd:84, str:88, awr:78, tend:['break_tackles'] },
      { num: 4, name:'C. Godwin',      pos:'WR',  ovr:88, age: 27, experience_years: 5, arch:'Route Technician', spd:84, cat:88, rte:90, awr:88, tend:['crisp_routes','yac_threat'] },
      { num:10, name:'M. Evans',       pos:'WR',  ovr:90, age: 30, experience_years: 8, arch:'Possession',     spd:88, str:96, cat:90, rte:84, awr:90, tend:['contested_catch','red_zone_target','deep_threat'] },
      { num:18, name:'J. Egbuka',      pos:'WR',  ovr:80, age: 27, experience_years: 5, arch:'Route Technician', spd:88, cat:84, rte:84, awr:80, tend:['crisp_routes'] },
      { num:84, name:'C. Otton',       pos:'TE',  ovr:78, age: 26, experience_years: 4, arch:'Receiving',      spd:80, cat:84, rte:80, awr:78 },
      { num:76, name:'T. Wirfs',       pos:'LT',  ovr:96, age: 29, experience_years: 7, arch:'Pass Protector', str:90, agi:84, awr:96, tend:['anchor'] },
      { num:74, name:'B. Mauch',       pos:'LG',  ovr:74, age: 27, experience_years: 5, arch:'Run Blocker',    str:84, awr:74 },
      { num:55, name:'G. Hainsey',     pos:'C',   ovr:78, age: 25, experience_years: 3, arch:'Pass Protector', str:80, awr:80 },
      { num:67, name:'C. Mauch',       pos:'RG',  ovr:78, age: 29, experience_years: 7, arch:'Run Blocker',    str:84, awr:78 },
      { num:78, name:'L. Goedeke',     pos:'RT',  ovr:80, age: 26, experience_years: 4, arch:'Pass Protector', str:84, awr:78 },
      { num:93, name:'V. Vea',         pos:'DT',  ovr:90, age: 30, experience_years: 8, arch:'Run Stopper',    str:99, tak:88, psr:84, awr:88, tend:['two_gap','anchor','bull_rush'] },
      { num:97, name:'C. Hall',        pos:'DT',  ovr:78, age: 25, experience_years: 3, arch:'Pass Rusher',    str:84, psr:84 },
      { num:90, name:'L. David',       pos:'LE',  ovr:84, age: 27, experience_years: 5, arch:'Run Stopper',    spd:84, str:84, psr:80, tak:90, awr:96 },
      { num:91, name:'Y. Diabate',     pos:'RE',  ovr:78, age: 29, experience_years: 7, arch:'Pass Rusher',    spd:88, psr:82, tend:['edge_speed'] },
      { num:54, name:'L. Wirfs',       pos:'MLB', ovr:78, age: 27, experience_years: 5, arch:'Run Stopper',    spd:84, tak:84, awr:80 },
      { num:50, name:'J. Tryon-Shoyinka',pos:'OLB',ovr:78, age: 25, experience_years: 3,arch:'Pass Rusher',    spd:88, str:84, psr:84, tend:['edge_speed'] },
      { num:24, name:'C. Davis',       pos:'CB',  ovr:78, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:82 },
      { num:23, name:'Z. McCollum',    pos:'CB',  ovr:74, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:78 },
      { num:33, name:'A. Winfield Jr.',pos:'FS',  ovr:88, age: 29, experience_years: 7, arch:'Hybrid',         spd:84, tak:88, cov:88, awr:90, tend:['big_hitter','jump_routes','blitz_threat'] },
      { num:31, name:'M. Edwards',     pos:'SS',  ovr:78, age: 29, experience_years: 7, arch:'Hybrid',         spd:84, tak:84, cov:78 },
      { num: 3, name:'C. McLaughlin',  pos:'K',   ovr:78, age: 27, experience_years: 5, arch:'Accuracy',       str:80, awr:82 },
      { num: 8, name:'J. Camarda',     pos:'P',   ovr:84, age: 29, experience_years: 7, arch:'Power Leg',      str:90, awr:80 },
    ],
  },

  // ════════════════════════ NFC WEST ════════════════════════
  ARC: {
    abbr: 'ARC', team: 'Arizona Vipers',
    coaching: { hc: 'Jonathan Gannon', off: 'Vertical Attack', def: 'Hybrid', fourthDownAggression: 72, tempo: 'Fast', notes: ' Harrison Jr. shot plays' },
    players: [
      { num: 1, name:'Jace Branson',      pos:'QB',  ovr:78, age: 33, experience_years: 11, arch:'Game_Manager',      spd:70, acc:74, agi:73, str:80, awr:88, thp:84, tha:82, sta:86, inj:80, tend:['excellent_pocket_presence', 'conservative'] },
      { num: 15, name:'Grant Manning',      pos:'QB',  ovr:74, age: 30, experience_years: 8, arch:'Gunslinger',      spd:75, acc:77, agi:76, str:80, awr:74, thp:85, tha:82, sta:82, inj:79, tend:['loves_deep_shots','rpo_run','escape_pressure','off_platform'] },
      { num: 19, name:'Carson Blake',      pos:'QB',  ovr:77, age: 23, experience_years: 0, arch:'Field General', spd:78, acc:80, agi:79, str:82, awr:84, thp:83, tha:84, sta:84, inj:81, tend:['accurate_distributor'] },
      { num: 4, name:'Jeremiah Love',      pos:'RB',  ovr:85, age: 21, experience_years: 1, arch:'Elusive Speedster', draftYear:2026, draftRound:1, draftPick:3, draftTeam:'ARC',  spd:94, acc:93, agi:92, str:78, cat:81, awr:84, sta:88, tend:['home_run_hitter'] },
      { num: 6, name:'James Connors',      pos:'RB',  ovr:76, age: 31, experience_years: 7, arch:'Power',          spd:82, str:87, cat:78, awr:84, sta:86, tend:['break_tackles','patient_runner'] },
      { num:34, name:'Tyler Aldridge',      pos:'RB',  ovr:78, age: 23, experience_years: 1, arch:'Power',          spd:86, acc:85, str:88, awr:78 },
            // ==================== WIDE RECEIVERS ====================
      // Real Player: Michael Wilson (Physical Boundary Receiver & Contested-Catch Chain-Mover)
      { num: 14, name: 'Marcus Whitaker', pos: 'WR', ovr: 84, arch: 'Possession', role: 'Starting Boundary Target', age: 26, birthday: '2000-02-23', college: 'Stanford', height: 74, weight: 213, experience_years: 4, clutch_factor: 83, draftYear: 2023, draftTeam: 'ARI', draftRound: 3, draftPick: 94, spd: 88, acc: 90, agi: 87, str: 78, awr: 86, sta: 90, inj: 86, cat: 85, rte: 87, catchingTraffic: 87, spectacularCatch: 84, release: 83, jump: 88, juke: 76, breakTackle: 82, stiffArm: 79, elusiveness: 75, changeOfDirection: 84, ballCarrying: 81, bsv: 80, skinTone: 2, faceIdx: 3, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 84, releaseAggression: 85, separationSeeking: 83, deepRouteFrequency: 76, intermediateRouteFrequency: 89, shortRouteFrequency: 80, sidelineRoutePreference: 86, middleFieldRoutePreference: 82, contestedCatchFrequency: 89, spectacularCatchAttempts: 83, possessionCatchPreference: 88, aggressiveCatchAttempts: 86, backShoulderPreference: 85, jumpBallPreference: 86, yardsAfterCatchAggression: 80, tackleBreaking: 82, openFieldJukeFrequency: 72, openFieldSpeedPreference: 78, getOutOfBoundsPreference: 60, blockingEffort: 88, blockingAggression: 86, decoyRouteFrequency: 35, returnUsagePreference: 10 } }, potential: 85, contract: { totalValue: 5.56, incentiveCap: 5.9, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.38, annualBreakdown: [ { year: 2026, cash: 1.54 } ] }, awards: []
      },
      // Real Player: Kendrick Bourne (Veteran Intermediate Route Technician & Third-Down Separator)
      { num: 84, name: 'Kameron Bradshaw', pos: 'WR', ovr: 79, arch: 'Route Technician', role: 'Starting Slot / Boundary Hybrid', age: 31, birthday: '1995-08-04', college: 'Eastern Washington', height: 73, weight: 205, experience_years: 10, clutch_factor: 84, draftYear: 2017, draftTeam: 'SF', draftRound: 7, draftPick: 256, spd: 86, acc: 89, agi: 89, str: 70, awr: 86, sta: 88, inj: 85, cat: 84, rte: 85, catchingTraffic: 83, spectacularCatch: 82, release: 83, jump: 83, juke: 83, breakTackle: 78, elusiveness: 84, changeOfDirection: 88, ballCarrying: 81, bsv: 80, skinTone: 2, faceIdx: 5, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 87, releaseAggression: 84, separationSeeking: 88, deepRouteFrequency: 66, intermediateRouteFrequency: 90, shortRouteFrequency: 89, sidelineRoutePreference: 78, middleFieldRoutePreference: 90, contestedCatchFrequency: 83, spectacularCatchAttempts: 81, possessionCatchPreference: 89, aggressiveCatchAttempts: 80, backShoulderPreference: 82, jumpBallPreference: 76, yardsAfterCatchAggression: 84, tackleBreaking: 78, openFieldJukeFrequency: 82, openFieldSpeedPreference: 78, getOutOfBoundsPreference: 62, blockingEffort: 86, blockingAggression: 83, decoyRouteFrequency: 38, returnUsagePreference: 15 } }, potential: 79, contract: { totalValue: 19.5, incentiveCap: 22.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 9.5, annualBreakdown: [ { year: 2026, cash: 6.5 } ] }, awards: []
      },
      // Real Player: Devin Duvernay (All-Pro Kick/Punt Returner & Jet-Sweep Speed Gadget)
      { num: 13, name: 'Damon Davenport', pos: 'WR', ovr: 77, arch: 'Slot Specialist', role: 'Kick/Punt Returner & Speed Slot', age: 29, birthday: '1997-09-12', college: 'Texas', height: 71, weight: 200, experience_years: 7, clutch_factor: 80, draftYear: 2020, draftTeam: 'BAL', draftRound: 3, draftPick: 92, spd: 93, acc: 94, agi: 92, str: 72, awr: 79, sta: 90, inj: 89, cat: 79, rte: 77, catchingTraffic: 74, spectacularCatch: 75, release: 76, jump: 83, juke: 89, breakTackle: 79, stiffArm: 75, elusiveness: 90, changeOfDirection: 92, ballCarrying: 83, bsv: 86, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tendencies: { WR: { routePrecision: 77, releaseAggression: 76, separationSeeking: 84, deepRouteFrequency: 78, intermediateRouteFrequency: 74, shortRouteFrequency: 92, sidelineRoutePreference: 74, middleFieldRoutePreference: 86, contestedCatchFrequency: 70, spectacularCatchAttempts: 72, possessionCatchPreference: 82, aggressiveCatchAttempts: 68, backShoulderPreference: 70, jumpBallPreference: 62, yardsAfterCatchAggression: 93, tackleBreaking: 80, openFieldJukeFrequency: 89, openFieldSpeedPreference: 92, getOutOfBoundsPreference: 55, blockingEffort: 78, blockingAggression: 75, decoyRouteFrequency: 50, returnUsagePreference: 97 } }, potential: 77, contract: { totalValue: 8.5, incentiveCap: 10.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.2, annualBreakdown: [ { year: 2026, cash: 4.25 } ] }, awards: [ { icon: "🏆", label: "ALL-PRO RETURNER", desc: "First-Team All-Pro & Two-Time Pro Bowl Returner", year: 2022 } ]
      },
      // Real Player: Harrison Wallace III (2026 Rookie Smooth Route Separator out of Penn State)
      { num: 81, name: 'Hunter Westfall', pos: 'WR', ovr: 76, arch: 'Route Technician', role: 'Rookie Rotational Receiver', age: 23, birthday: '2003-04-28', college: 'Penn State', height: 73, weight: 198, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'ARI', draftRound: 3, draftPick: 88, spd: 90, acc: 92, agi: 90, str: 64, awr: 75, sta: 89, inj: 90, cat: 80, rte: 80, catchingTraffic: 77, spectacularCatch: 80, release: 78, jump: 85, juke: 84, breakTackle: 72, elusiveness: 85, changeOfDirection: 90, ballCarrying: 78, bsv: 77, skinTone: 2, faceIdx: 7, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 82, releaseAggression: 80, separationSeeking: 86, deepRouteFrequency: 78, intermediateRouteFrequency: 86, shortRouteFrequency: 84, sidelineRoutePreference: 82, middleFieldRoutePreference: 84, contestedCatchFrequency: 78, spectacularCatchAttempts: 79, possessionCatchPreference: 84, aggressiveCatchAttempts: 77, backShoulderPreference: 80, jumpBallPreference: 76, yardsAfterCatchAggression: 83, tackleBreaking: 71, openFieldJukeFrequency: 83, openFieldSpeedPreference: 85, getOutOfBoundsPreference: 62, blockingEffort: 78, blockingAggression: 74, decoyRouteFrequency: 40, returnUsagePreference: 35 } }, potential: 85, contract: { totalValue: 5.52, incentiveCap: 5.85, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.32, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.28 }, { year: 2028, cash: 1.46 }, { year: 2029, cash: 1.68 } ] }, awards: []
      },
      // Real Player: Jalen Brooks (Physical Boundary Possession Target & Run Blocker)
      { num: 83, name: 'Julian Bellamy', pos: 'WR', ovr: 74, arch: 'Possession', role: 'Rotational Boundary Depth', age: 26, birthday: '2000-05-07', college: 'South Carolina', height: 74, weight: 205, experience_years: 4, clutch_factor: 75, draftYear: 2023, draftTeam: 'DAL', draftRound: 7, draftPick: 244, spd: 87, acc: 89, agi: 85, str: 74, awr: 76, sta: 88, inj: 90, cat: 77, rte: 75, catchingTraffic: 79, spectacularCatch: 76, release: 74, jump: 84, juke: 74, breakTackle: 76, elusiveness: 73, changeOfDirection: 82, ballCarrying: 76, bsv: 75, skinTone: 2, faceIdx: 9, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 76, releaseAggression: 78, separationSeeking: 78, deepRouteFrequency: 74, intermediateRouteFrequency: 84, shortRouteFrequency: 78, sidelineRoutePreference: 82, middleFieldRoutePreference: 76, contestedCatchFrequency: 81, spectacularCatchAttempts: 75, possessionCatchPreference: 83, aggressiveCatchAttempts: 78, backShoulderPreference: 78, jumpBallPreference: 78, yardsAfterCatchAggression: 75, tackleBreaking: 76, openFieldJukeFrequency: 70, openFieldSpeedPreference: 76, getOutOfBoundsPreference: 64, blockingEffort: 86, blockingAggression: 84, decoyRouteFrequency: 45, returnUsagePreference: 15 } }, potential: 78, contract: { totalValue: 2.2, incentiveCap: 2.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.45, annualBreakdown: [ { year: 2026, cash: 2.2 } ] }, awards: []
      },
      // Real Player: Simi Fehoko (Big-Bodied Vertical Boundary Threat & Special Teams Ace)
      { num: 80, name: 'Sutton Fielding', pos: 'WR', ovr: 73, arch: 'Deep Threat', role: 'Reserve Vertical & ST Depth', age: 29, birthday: '1997-11-05', college: 'Stanford', height: 76, weight: 222, experience_years: 6, clutch_factor: 74, draftYear: 2021, draftTeam: 'DAL', draftRound: 5, draftPick: 179, spd: 91, acc: 90, agi: 83, str: 78, awr: 75, sta: 88, inj: 89, cat: 74, rte: 71, catchingTraffic: 76, spectacularCatch: 77, release: 74, jump: 89, juke: 70, breakTackle: 78, stiffArm: 76, elusiveness: 68, changeOfDirection: 79, ballCarrying: 75, bsv: 73, skinTone: 2, faceIdx: 11, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 70, releaseAggression: 77, separationSeeking: 75, deepRouteFrequency: 88, intermediateRouteFrequency: 74, shortRouteFrequency: 60, sidelineRoutePreference: 86, middleFieldRoutePreference: 64, contestedCatchFrequency: 80, spectacularCatchAttempts: 77, possessionCatchPreference: 72, aggressiveCatchAttempts: 82, backShoulderPreference: 78, jumpBallPreference: 85, yardsAfterCatchAggression: 76, tackleBreaking: 78, openFieldJukeFrequency: 62, openFieldSpeedPreference: 85, getOutOfBoundsPreference: 62, blockingEffort: 89, blockingAggression: 87, decoyRouteFrequency: 52, returnUsagePreference: 15 } }, potential: 74, contract: { totalValue: 1.8, incentiveCap: 2.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.8 } ] }, awards: []
      },
      // Real Player: Reggie Virgil (2026 Rookie Explosive Deep-Threat & YAC Prospect out of Miami OH)
      { num: 86, name: 'Roderick Vaughn', pos: 'WR', ovr: 72, arch: 'Deep Threat', role: 'Rookie Reserve Speed Receiver', age: 22, birthday: '2004-01-14', college: 'Miami (OH)', height: 75, weight: 195, experience_years: 0, clutch_factor: 73, draftYear: 2026, draftTeam: 'ARI', draftRound: 5, draftPick: 164, spd: 92, acc: 92, agi: 88, str: 64, awr: 70, sta: 87, inj: 91, cat: 75, rte: 73, catchingTraffic: 72, spectacularCatch: 78, release: 72, jump: 86, juke: 81, breakTackle: 70, elusiveness: 82, changeOfDirection: 86, ballCarrying: 75, bsv: 74, skinTone: 2, faceIdx: 13, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 73, releaseAggression: 75, separationSeeking: 81, deepRouteFrequency: 88, intermediateRouteFrequency: 76, shortRouteFrequency: 72, sidelineRoutePreference: 84, middleFieldRoutePreference: 70, contestedCatchFrequency: 74, spectacularCatchAttempts: 78, possessionCatchPreference: 74, aggressiveCatchAttempts: 78, backShoulderPreference: 75, jumpBallPreference: 79, yardsAfterCatchAggression: 82, tackleBreaking: 70, openFieldJukeFrequency: 79, openFieldSpeedPreference: 88, getOutOfBoundsPreference: 60, blockingEffort: 74, blockingAggression: 70, decoyRouteFrequency: 50, returnUsagePreference: 45 } }, potential: 81, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.96 }, { year: 2027, cash: 1.02 }, { year: 2028, cash: 1.08 }, { year: 2029, cash: 1.12 } ] }, awards: []
      },
      
      { num:88, name:'Tremaine Bridges', pos:'TE', ovr:99, age: 25, experience_years: 4, college:'Colorado State', height:76, weight:250, draftYear:2022, draftRound:2, draftPick:55, draftTeam:'ARC', arch:'Receiving', role:'Elite Mismatch Tight End', spd:86, acc:88, agi:86, str:88, cat:97, rte:94, awr:92, catchingTraffic:95, spectacularCatch:90, release:88, jump:92, sta:92, inj:86, clutch_factor:90, tend:['red_zone_target','crisp_routes','yac_threat','contested_catch'], contract:{ totalValue:92.0, incentiveCap:102.0, yearsRemaining:4, expiryYear:2030, noTradeClause:true, rollingGuarantee:48.0, annualBreakdown:[{year:2026,cash:18.0},{year:2027,cash:22.0},{year:2028,cash:25.0},{year:2029,cash:27.0}] } },
      { num:78, name:'P. Johnson',     pos:'LT',  ovr:78, age: 28, experience_years: 6, arch:'Pass Protector', str:84, awr:78 },
      { num:71, name:'E. Banks',       pos:'LG',  ovr:74, age: 26, experience_years: 4, arch:'Run Blocker',    str:84, awr:74 },
      { num:55, name:'H. Beachum',     pos:'C',   ovr:78, age: 28, experience_years: 6, arch:'Pass Protector', str:80, awr:80 },
      { num:66, name:'I. Adams',       pos:'RG',  ovr:74, age: 26, experience_years: 4, arch:'Run Blocker',    str:84, awr:74 },
      { num:74, name:'J. Jones',       pos:'RT',  ovr:78, age: 28, experience_years: 6, arch:'Pass Protector', str:84, awr:78 },
      { num:90, name:'D. Robinson',    pos:'DT',  ovr:74, age: 27, experience_years: 5, arch:'Run Stopper',    str:88, tak:80 },
      { num:99, name:'B. Sweat',       pos:'DT',  ovr:78, age: 25, experience_years: 3, arch:'Pass Rusher',    str:84, psr:84 },
      { num:55, name:'B. Williams',    pos:'LE',  ovr:78, age: 28, experience_years: 6, arch:'Pass Rusher',    spd:84, str:80, psr:84, tend:['edge_speed'] },
      { num:91, name:'D. Ojulari',     pos:'RE',  ovr:80, age: 27, experience_years: 5, arch:'Pass Rusher',    spd:88, psr:84, tend:['edge_speed'] },
      { num:54, name:'K. Wilson',      pos:'MLB', ovr:80, age: 29, experience_years: 7, arch:'Hybrid',         spd:88, tak:84, cov:80, tend:['blitz_threat'] },
      { num:47, name:'M. Pace',        pos:'OLB', ovr:74, age: 26, experience_years: 4, arch:'Hybrid',         spd:84, tak:80, cov:78 },
      { num:23, name:'S. Murphy II',   pos:'CB',  ovr:80, age: 27, experience_years: 5, arch:'Hybrid',         spd:88, cov:84, awr:78, tend:['press_man'] },
      { num:24, name:'M. Wilson',      pos:'CB',  ovr:74, age: 23, experience_years: 1, arch:'Hybrid',         spd:88, cov:78 },
      { num:30, name:'B. Baker',       pos:'FS',  ovr:84, age: 29, experience_years: 7, arch:'Hybrid',         spd:84, tak:88, cov:84, awr:84, tend:['big_hitter','jump_routes'] },
      { num:31, name:'J. Thompson',    pos:'SS',  ovr:74, age: 27, experience_years: 5, arch:'Run Stopper',    spd:80, tak:84, cov:74 },
      { num: 8, name:'C. Bauman',      pos:'K',   ovr:78, age: 27, experience_years: 5, arch:'Accuracy',       str:80, awr:82 },
      { num: 6, name:'B. Anger',       pos:'P',   ovr:84, age: 28, experience_years: 6, arch:'Directional',    str:88, awr:88 },
    ],
  },
  LAR: {
    abbr: 'LAR', team: 'Los Angeles R',
    coaching: { hc: 'Sean McVay', off: 'West Coast', def: 'Zone Coverage', fourthDownAggression: 74, tempo: 'Fast', notes: 'Heavy 11-personnel motion; Staffen vertical shots to Adair' },
    players: [
      { num: 9, name:'Mason Staffen',  pos:'QB',  ovr:95, age: 38, college:'Georgia', height:75, weight:220, experience_years:16, arch:'Gunslinger', role:'Franchise MVP Pocket Passer', spd:64, awr:99, thp:96, tha:94, throwUnderPressure:97, breakSack:78, playAction:94, sta:82, inj:78, clutch_factor:96, tend:['aggressive_deep','play_action','pocket_passer','off_platform'], contract:{ totalValue:84.0, incentiveCap:92.0, yearsRemaining:2, expiryYear:2027, noTradeClause:false, fullyGuaranteed:40.0, rollingGuarantee:28.0, annualBreakdown:[{year:2026,cash:42.0,guaranteedCash:40.0,guaranteeType:'full'},{year:2027,cash:42.0,guaranteedCash:28.0,guaranteeType:'rolling'}] }, awards:[{icon:'🏆',label:'MVP',desc:'2025 Most Valuable Player',year:2025}] },
      { num:15, name:'Taye Simms',      pos:'QB',  ovr:78, age: 22, college:'Alabama', height:76, weight:215, experience_years:0, draftYear:2026, draftTeam:'LAR', draftRound:1, draftPick:13, arch:'Mobile Passer', role:'First-Round Quarterback Prospect', spd:82, agi:84, awr:72, thp:92, tha:82, throwOnRun:88, throwUnderPressure:74, breakSack:82, playAction:80, sta:88, inj:88, potential:92, developmentType:'HIGH_POTENTIAL', tend:['escape_pressure','play_action','aggressive_deep'], contract:{ totalValue:18.7, incentiveCap:21.0, yearsRemaining:4, expiryYear:2029, noTradeClause:false, rollingGuarantee:10.2, annualBreakdown:[{year:2026,cash:4.2},{year:2027,cash:4.5},{year:2028,cash:4.8},{year:2029,cash:5.2}] } },
      { num:13, name:'Stellan Benning',pos:'QB',  ovr:72, age: 28, college:'Georgia', height:70, weight:192, experience_years:3, arch:'Field General', spd:74, awr:80, thp:80, tha:78, throwOnRun:74, throwUnderPressure:70, playAction:78, sta:82, inj:82, tend:['quick_release','safe_decisions'], contract:{ totalValue:4.5, incentiveCap:5.0, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.4, annualBreakdown:[{year:2026,cash:1.4}] } },
      { num:23, name:'Kyran Williamson',pos:'RB',  ovr:88, age: 26, college:'Notre Dame', height:69, weight:195, experience_years:4, arch:'Elusive', role:'Starting One-Cut Back', spd:90, acc:92, agi:94, str:78, cat:84, awr:82, sta:84, inj:78, juke:92, breakTackle:84, elusiveness:94, changeOfDirection:95, ballCarrying:82, bsv:84, clutch_factor:82, tend:['cutback','home_run_hitter','patient_runner'], contract:{ totalValue:22.5, incentiveCap:25.0, yearsRemaining:3, expiryYear:2028, noTradeClause:false, rollingGuarantee:11.0, annualBreakdown:[{year:2026,cash:6.5},{year:2027,cash:7.5},{year:2028,cash:8.5}] } },
      { num:24, name:'Blaine Corbin',  pos:'RB',  ovr:78, age: 26, college:'Michigan', height:68, weight:210, experience_years:3, draftYear:2024, draftTeam:'LAR', draftRound:3, draftPick:83, arch:'Power', spd:84, acc:82, agi:80, str:86, awr:78, sta:88, inj:86, cat:78, breakTackle:88, ballCarrying:86, bsv:86, tend:['break_tackles','short_yardage','pass_block'], contract:{ totalValue:6.4, incentiveCap:7.0, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:2.2, annualBreakdown:[{year:2026,cash:1.8},{year:2027,cash:2.1}] } },
      { num:20, name:'Ronnell Rivas',  pos:'RB',  ovr:70, age: 27, college:'Fresno State', height:70, weight:195, experience_years:4, arch:'Receiving', spd:86, acc:88, agi:84, str:72, cat:82, rte:78, awr:74, sta:82, inj:84, juke:84, elusiveness:86, ballCarrying:76, bsv:78, tend:['pass_catcher','third_down_back','cutback'], contract:{ totalValue:1.6, incentiveCap:2.0, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.2, annualBreakdown:[{year:2026,cash:1.1}] } },
      { num:17, name:'Dante Adair',    pos:'WR',  ovr:87, age: 33, college:'Fresno State', height:73, weight:215, experience_years:13, arch:'Route Technician', role:'Veteran Route Technician', spd:86, agi:92, cat:94, rte:98, awr:96, catchingTraffic:94, spectacularCatch:88, release:96, jump:86, sta:82, inj:80, clutch_factor:96, tend:['crisp_routes','contested_catch','red_zone_target','back_shoulder'], contract:{ totalValue:44.5, incentiveCap:49.0, yearsRemaining:1, expiryYear:2026, noTradeClause:true, rollingGuarantee:15.0, annualBreakdown:[{year:2026,cash:20.0}] } },
      { num:12, name:'Koa Nakoa',      pos:'WR',  ovr:97, age: 25, college:'Brigham Young', height:75, weight:205, experience_years:3, draftYear:2023, draftTeam:'LAR', draftRound:5, draftPick:177, arch:'Possession', role:'Elite YAC Possession Receiver', spd:90, acc:92, agi:92, str:86, cat:97, rte:91, awr:90, catchingTraffic:96, spectacularCatch:92, release:88, jump:94, sta:94, inj:88, juke:88, breakTackle:84, elusiveness:90, changeOfDirection:89, ballCarrying:88, bsv:90, clutch_factor:92, tend:['yac_threat','contested_catch','crisp_routes','red_zone_target','deep_threat'], contract:{ totalValue:80.0, incentiveCap:90.0, yearsRemaining:3, expiryYear:2028, noTradeClause:false, rollingGuarantee:42.0, annualBreakdown:[{year:2026,cash:12.0},{year:2027,cash:24.0},{year:2028,cash:28.0}] } },
      { num: 8, name:'Tavi Atwood',     pos:'WR',  ovr:74, age: 27, college:'Louisville', height:69, weight:165, experience_years:5, arch:'Deep Threat', spd:96, acc:97, agi:94, cat:80, rte:78, awr:72, release:82, jump:84, sta:86, inj:78, juke:88, elusiveness:91, tend:['deep_threat','yac_threat'], contract:{ totalValue:2.1, incentiveCap:2.7, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.3, annualBreakdown:[{year:2026,cash:1.4}] } },
      { num:88, name:'Jalen Whitaker', pos:'WR',  ovr:76, age: 25, college:'Texas', height:73, weight:205, experience_years:2, draftYear:2024, draftTeam:'LAR', draftRound:6, draftPick:213, arch:'Possession', spd:86, acc:88, agi:84, str:72, cat:82, rte:80, awr:74, catchingTraffic:84, release:76, jump:88, sta:86, inj:88, tend:['contested_catch','crisp_routes','red_zone_target'], contract:{ totalValue:4.3, incentiveCap:4.8, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:0.9, annualBreakdown:[{year:2026,cash:1.2},{year:2027,cash:1.4}] } },
      { num:19, name:'Xavian Smythe',  pos:'WR',  ovr:68, age: 27, college:'Jackson State', height:69, weight:170, experience_years:3, arch:'Slot', spd:94, acc:95, agi:93, cat:76, rte:74, awr:70, release:78, juke:88, elusiveness:90, sta:84, inj:84, tend:['deep_threat','yac_threat','return_specialist'], contract:{ totalValue:1.3, incentiveCap:1.8, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.1, annualBreakdown:[{year:2026,cash:1.0}] } },
      { num: 4, name:'Konnor Mumford',  pos:'WR',  ovr:73, age: 23, college:'Pittsburgh', height:74, weight:205, experience_years:1, draftYear:2026, draftTeam:'LAR', draftRound:5, draftPick:156, arch:'Route Technician', spd:88, acc:90, agi:88, cat:78, rte:80, awr:68, release:76, jump:86, sta:88, inj:90, potential:82, tend:['crisp_routes','loves_medium_shots','yac_threat'], contract:{ totalValue:3.8, incentiveCap:4.4, yearsRemaining:4, expiryYear:2029, noTradeClause:false, rollingGuarantee:0.8, annualBreakdown:[{year:2026,cash:0.9},{year:2027,cash:1.0},{year:2028,cash:1.1},{year:2029,cash:1.2}] } },
      { num:89, name:'C. Allen',       pos:'TE',  ovr:78, age: 26, experience_years: 4, arch:'Receiving',      spd:80, cat:84, rte:80, awr:80 },
      { num:78, name:'A. Jackson',     pos:'LT',  ovr:80, age: 26, experience_years: 4, arch:'Pass Protector', str:84, awr:80 },
      { num:73, name:'S. Avila',       pos:'LG',  ovr:80, age: 29, experience_years: 7, arch:'Run Blocker',    str:84, awr:80 },
      { num:55, name:'B. Allen',       pos:'C',   ovr:80, age: 26, experience_years: 4, arch:'Pass Protector', str:80, awr:84 },
      { num:65, name:'K. Dotson',      pos:'RG',  ovr:80, age: 29, experience_years: 7, arch:'Run Blocker',    str:84, awr:80 },
      { num:79, name:'R. Havenstein',  pos:'RT',  ovr:80, age: 25, experience_years: 3, arch:'Pass Protector', str:84, awr:84 },
      // ── Base 3–4 defense imported from the LAR depth-chart card ──────────
      { num:92, name:'Caleb Trenton',  pos:'LE',  ovr:87, age: 26, college:'Richmond', experience_years:4, arch:'Pass Rusher', role:'Starting Left Defensive End', spd:82, acc:84, str:88, tak:84, psr:88, awr:82, sta:88, inj:86, tend:['edge_speed','gap_shoot'], contract:{ totalValue:8.4, incentiveCap:9.6, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:3.2, annualBreakdown:[{year:2026,cash:4.0},{year:2027,cash:4.4}] } },
      { num:97, name:'Tariq Dalton',   pos:'LE',  ovr:75, age: 27, college:'Central Michigan', experience_years:5, arch:'Run Stopper', spd:76, str:88, tak:82, psr:72, awr:76, sta:86, inj:88, tend:['two_gap'], contract:{ totalValue:3.0, incentiveCap:3.6, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.5, annualBreakdown:[{year:2026,cash:1.5}] } },
      { num:90, name:'Damon Farris',   pos:'DT',  ovr:83, age: 30, college:'Utah', experience_years:8, arch:'Run Stopper', role:'Starting Nose Tackle', spd:70, str:94, tak:88, psr:80, awr:84, sta:90, inj:84, tend:['two_gap','gap_shoot','bull_rush'], contract:{ totalValue:18.0, incentiveCap:20.0, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:8.0, annualBreakdown:[{year:2026,cash:8.0},{year:2027,cash:8.5}] } },
      { num:93, name:'Tavian Hodge',   pos:'DT',  ovr:76, age: 24, college:'Ohio State', experience_years:2, arch:'Run Stopper', spd:74, str:86, tak:80, psr:74, awr:72, sta:86, inj:90, potential:82, tend:['two_gap'], contract:{ totalValue:5.1, incentiveCap:5.8, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:1.0, annualBreakdown:[{year:2026,cash:1.5},{year:2027,cash:1.8}] } },
      { num:99, name:'Marcus Dorsey',  pos:'RE',  ovr:99, age: 31, college:'Pittsburgh', height:73, weight:285, experience_years:11, draftYear:2011, draftTeam:'STL', draftRound:1, draftPick:14, arch:'Pass Rusher', role:'Defensive Player of the Year / Sack Record Holder', spd:86, acc:90, agi:88, str:98, tak:94, psr:99, awr:99, sta:90, inj:86, powerMoves:99, finesseMoves:98, hitPower:94, clutch_factor:98, tend:['gap_shoot','bull_rush','two_gap','blitz_threat'], contract:{ totalValue:80.0, incentiveCap:88.0, yearsRemaining:3, expiryYear:2028, noTradeClause:true, fullyGuaranteed:42.0, rollingGuarantee:28.0, annualBreakdown:[{year:2026,cash:25.0},{year:2027,cash:26.0},{year:2028,cash:27.0}] }, awards:[{icon:'🏆',label:'DEFENSIVE PLAYER OF THE YEAR',desc:'2023 and 2025',year:2025},{icon:'★',label:'FIRST TEAM ALL-PRO',desc:'2023 and 2025',year:2025},{icon:'◆',label:'SINGLE-SEASON SACK RECORD',desc:'League record — 2025',year:2025}], careerStats:[{year:2025,team:'LAR',gp:17,gs:17,sk:23.5,tck:74,pdef:7}] },
      { num:51, name:'Darius Yates',    pos:'OLB', ovr:84, age: 26, college:'Tennessee', experience_years:4, arch:'Pass Rusher', role:'Starting Will Linebacker', spd:88, acc:90, agi:86, str:82, tak:84, psr:88, cov:70, awr:78, sta:88, inj:86, tend:['edge_speed','blitz_threat'], contract:{ totalValue:7.6, incentiveCap:8.8, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:2.4, annualBreakdown:[{year:2026,cash:3.5},{year:2027,cash:3.9}] } },
      { num:44, name:'Jovanni Stroud',  pos:'OLB', ovr:76, age: 25, college:'North Carolina', experience_years:3, arch:'Hybrid', spd:86, acc:88, agi:84, str:78, tak:80, psr:76, cov:74, awr:74, sta:86, inj:88, tend:['edge_speed','zone_drop'], contract:{ totalValue:4.8, incentiveCap:5.5, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:0.8, annualBreakdown:[{year:2026,cash:1.4},{year:2027,cash:1.7}] } },
      { num:58, name:'Warren Bell',    pos:'OLB', ovr:68, age: 24, college:'Arizona', experience_years:1, arch:'Hybrid', spd:82, acc:84, agi:80, str:74, tak:74, psr:68, cov:70, awr:66, sta:84, inj:90, potential:79, tend:['zone_drop'], contract:{ totalValue:3.0, incentiveCap:3.4, yearsRemaining:3, expiryYear:2028, noTradeClause:false, rollingGuarantee:0.5, annualBreakdown:[{year:2026,cash:0.9},{year:2027,cash:1.0},{year:2028,cash:1.1}] } },
      { num:54, name:'Noah Langston',  pos:'MLB', ovr:80, age: 28, college:'Colorado', experience_years:6, arch:'Run Stopper', role:'Starting Left Inside Linebacker', spd:82, acc:84, agi:80, str:86, tak:90, cov:78, awr:88, sta:90, inj:86, hitPower:88, tend:['big_hitter','zone_drop'], contract:{ totalValue:12.0, incentiveCap:13.4, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:4.6, annualBreakdown:[{year:2026,cash:5.5},{year:2027,cash:6.0}] } },
      { num:52, name:'Gavin Stokes',   pos:'MLB', ovr:73, age: 27, college:'Iowa', experience_years:5, arch:'Run Stopper', spd:78, acc:80, agi:76, str:82, tak:84, cov:70, awr:80, sta:88, inj:88, tend:['big_hitter','zone_drop'], contract:{ totalValue:4.2, incentiveCap:4.8, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.7, annualBreakdown:[{year:2026,cash:1.7}] } },
      { num:48, name:'Owen Spencer',   pos:'MLB', ovr:79, age: 24, college:'UCLA', experience_years:2, arch:'Hybrid', spd:84, acc:86, agi:82, str:80, tak:82, cov:80, awr:75, sta:86, inj:90, potential:84, tend:['zone_drop','blitz_threat'], contract:{ totalValue:5.7, incentiveCap:6.4, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:1.1, annualBreakdown:[{year:2026,cash:1.6},{year:2027,cash:1.9}] } },
      { num:57, name:'Sincere Doyle',   pos:'MLB', ovr:72, age: 25, college:'Buffalo', experience_years:2, arch:'Run Stopper', spd:80, acc:82, agi:76, str:78, tak:80, cov:68, awr:72, sta:84, inj:88, tend:['big_hitter'], contract:{ totalValue:3.4, incentiveCap:4.0, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:0.4, annualBreakdown:[{year:2026,cash:1.1},{year:2027,cash:1.3}] } },
      { num:95, name:'Marcus Granger', pos:'EDGE', ovr:99, age: 30, college:'Texas A&M', height:78, weight:272, experience_years:9, draftYear:2017, draftTeam:'CLE', draftRound:1, draftPick:1, arch:'Pass Rusher', role:'Starting SLB / Defensive End Edge Rusher', spd:91, acc:94, agi:90, str:96, tak:90, psr:99, awr:94, cov:76, sta:92, inj:90, powerMoves:98, finesseMoves:99, hitPower:92, clutch_factor:95, tend:['edge_speed','bull_rush','blitz_threat','pass_rush_power'], contract:{ totalValue:125.0, incentiveCap:138.0, yearsRemaining:4, expiryYear:2029, noTradeClause:true, fullyGuaranteed:58.0, rollingGuarantee:38.0, annualBreakdown:[{year:2026,cash:27.0,guaranteedCash:58.0,guaranteeType:'full'},{year:2027,cash:29.0,guaranteedCash:26.0,guaranteeType:'rolling'},{year:2028,cash:31.0,guaranteedCash:12.0,guaranteeType:'rolling'},{year:2029,cash:32.0,guaranteedCash:0.0,guaranteeType:'conditional'}] }, awards:[{icon:'🏆',label:'DEFENSIVE PLAYER OF THE YEAR',desc:'2023 and 2025',year:2025},{icon:'★',label:'FIRST TEAM ALL-PRO',desc:'2023 and 2025',year:2025},{icon:'◆',label:'SINGLE-SEASON SACK RECORD',desc:'League record — 2025',year:2025},{icon:'✦',label:'SACKS LEADER',desc:'Led the league — 2025',year:2025}] },
      { num:59, name:'Denzel Jefferson',pos:'OLB', ovr:74, age: 25, college:'Toledo', experience_years:3, arch:'Hybrid', spd:84, acc:86, agi:82, str:78, tak:78, psr:74, cov:76, awr:72, sta:86, inj:88, tend:['zone_drop','blitz_threat'], contract:{ totalValue:4.0, incentiveCap:4.6, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.4, annualBreakdown:[{year:2026,cash:1.5}] } },
      { num:49, name:'Kendrick Tatum II',pos:'OLB', ovr:70, age: 27, college:'Florida State', experience_years:4, arch:'Hybrid', spd:82, acc:84, agi:80, str:76, tak:76, psr:70, cov:72, awr:70, sta:84, inj:86, tend:['edge_speed'], contract:{ totalValue:2.2, incentiveCap:2.8, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.2, annualBreakdown:[{year:2026,cash:1.0}] } },
      { num:21, name:'Jamal Whitfield', pos:'CB',  ovr:81, age: 28, college:'Kentucky', experience_years:6, arch:'Hybrid', spd:90, acc:92, agi:90, cov:86, awr:82, tak:76, press:84, manCoverage:86, zoneCoverage:82, sta:88, inj:86, tend:['press_man','jump_routes'], contract:{ totalValue:9.0, incentiveCap:10.4, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:3.2, annualBreakdown:[{year:2026,cash:4.1},{year:2027,cash:4.5}] } },
      { num:25, name:'Khalil Kendrick',pos:'SS',  ovr:80, age: 27, college:'Georgia Tech', experience_years:5, arch:'Ball Hawk', spd:88, acc:90, agi:86, cov:84, awr:82, tak:84, hitPower:86, zoneCoverage:86, sta:88, inj:88, tend:['big_hitter','zone_drop'], contract:{ totalValue:7.2, incentiveCap:8.2, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:2.1, annualBreakdown:[{year:2026,cash:3.2},{year:2027,cash:3.6}] } },
      { num:36, name:'Darius McClain', pos:'SS',  ovr:74, age: 26, college:'Louisiana', experience_years:4, arch:'Run Stopper', spd:84, acc:86, agi:82, cov:76, awr:76, tak:86, hitPower:88, zoneCoverage:76, sta:86, inj:88, tend:['big_hitter','blitz_threat'], contract:{ totalValue:3.8, incentiveCap:4.4, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.5, annualBreakdown:[{year:2026,cash:1.5}] } },
      { num:32, name:'Kendall Cross',  pos:'FS',  ovr:84, age: 30, college:'Utah', experience_years:8, arch:'Ball Hawk', role:'Starting Free Safety', spd:90, acc:92, agi:88, cov:90, awr:92, tak:78, zoneCoverage:92, manCoverage:78, sta:90, inj:86, tend:['zone_drop','jump_routes'], contract:{ totalValue:18.0, incentiveCap:20.0, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:7.5, annualBreakdown:[{year:2026,cash:8.0},{year:2027,cash:8.5}] } },
      { num:30, name:'Elliot James',   pos:'FS',  ovr:72, age: 25, college:'Boston College', experience_years:3, arch:'Ball Hawk', spd:84, acc:86, agi:82, cov:78, awr:78, tak:72, zoneCoverage:80, sta:84, inj:88, tend:['zone_drop'], contract:{ totalValue:3.5, incentiveCap:4.0, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.3, annualBreakdown:[{year:2026,cash:1.2}] } },
      { num:22, name:'Trevon Maxwell',pos:'CB',  ovr:93, age: 26, college:'Washington', experience_years:4, arch:'Hybrid', role:'Starting Right Cornerback', spd:94, acc:95, agi:94, cov:95, awr:88, tak:78, press:94, manCoverage:95, zoneCoverage:88, sta:90, inj:88, tend:['press_man','jump_routes'], contract:{ totalValue:18.5, incentiveCap:21.0, yearsRemaining:3, expiryYear:2028, noTradeClause:false, rollingGuarantee:9.0, annualBreakdown:[{year:2026,cash:6.0},{year:2027,cash:6.3},{year:2028,cash:6.7}] } },
      { num:27, name:'Elijah Foster Jr.',pos:'CB', ovr:78, age: 25, college:'Mississippi State', experience_years:3, arch:'Ball Hawk', spd:92, acc:94, agi:90, cov:82, awr:76, tak:70, press:78, manCoverage:84, zoneCoverage:76, sta:86, inj:84, tend:['jump_routes','bait_throw'], contract:{ totalValue:5.2, incentiveCap:6.0, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:1.0, annualBreakdown:[{year:2026,cash:1.6},{year:2027,cash:1.8}] } },
      { num:38, name:'Zane Mercer',   pos:'CB',  ovr:73, age: 27, college:'Colorado State', experience_years:4, arch:'Hybrid', spd:88, acc:90, agi:86, cov:78, awr:74, tak:74, press:76, manCoverage:78, zoneCoverage:74, sta:84, inj:86, tend:['press_man'], contract:{ totalValue:2.8, incentiveCap:3.4, yearsRemaining:1, expiryYear:2026, noTradeClause:false, rollingGuarantee:0.3, annualBreakdown:[{year:2026,cash:1.1}] } },
      { num:43, name:'Qasim Lawson',  pos:'CB',  ovr:80, age: 24, college:'Penn State', experience_years:2, arch:'Hybrid', spd:90, acc:92, agi:88, cov:84, awr:72, tak:72, press:80, manCoverage:82, zoneCoverage:80, sta:86, inj:90, potential:85, tend:['press_man','jump_routes'], contract:{ totalValue:5.8, incentiveCap:6.6, yearsRemaining:2, expiryYear:2027, noTradeClause:false, rollingGuarantee:1.2, annualBreakdown:[{year:2026,cash:1.7},{year:2027,cash:2.0}] } },
      { num:26, name:'Jordan Wilkes',  pos:'CB',  ovr:72, age: 23, college:'Rutgers', experience_years:1, arch:'Hybrid', spd:86, acc:88, agi:84, cov:76, awr:68, tak:68, press:72, manCoverage:74, zoneCoverage:72, sta:84, inj:90, potential:80, tend:['zone_drop'], contract:{ totalValue:3.2, incentiveCap:3.8, yearsRemaining:3, expiryYear:2028, noTradeClause:false, rollingGuarantee:0.6, annualBreakdown:[{year:2026,cash:0.9},{year:2027,cash:1.0},{year:2028,cash:1.1}] } },
      { num: 2, name:'J. Karty',       pos:'K',   ovr:80, age: 26, experience_years: 4, arch:'Power Leg',      str:88, awr:78 },
      { num: 6, name:'E. Hekker',      pos:'P',   ovr:80, age: 30, experience_years: 8, arch:'Directional',    str:84, awr:84 },
    ],
  },
  SF4: {
    abbr: 'SF4', team: 'San Francisco Miners',
    coaching: { hc: 'Kyle Shanahan', off: 'West Coast', def: 'Hybrid', fourthDownAggression: 74, tempo: 'Average', notes: 'Motion-heavy zone-running scheme; YAC after the catch' },
    players: [
      // ==================== QUARTERBACKS ====================
      // Real Player: Brock Purdy (Elite Franchise Processor & Off-Script Playmaker)
      { num: 13, name: 'Bryce Parker', pos: 'QB', ovr: 91, arch: 'Field General', role: 'Franchise Elite QB', age: 26, birthday: '1999-12-27', college: 'Iowa State', height: 73, weight: 220, experience_years: 5, clutch_factor: 92, draftYear: 2022, draftTeam: 'SF', draftRound: 7, draftPick: 262, spd: 81, acc: 86, agi: 85, str: 70, awr: 93, sta: 93, inj: 90, thp: 87, tha: 93, throwOnRun: 90, throwUnderPressure: 91, breakSack: 81, playAction: 94, juke: 72, breakTackle: 58, elusiveness: 75, changeOfDirection: 84, ballCarrying: 78, bsv: 80, skinTone: 0, faceIdx: 2, hairIdx: 2, hairColor: 'brown', tendencies: { QB: { pocketPresence: 92, pocketPatience: 88, pocketMovement: 91, pressureEscape: 87, scrambleFrequency: 52, throwOnRun: 91, aggression: 84, riskTaking: 68, conservativePlay: 45, checkdownFrequency: 66, throwawayFrequency: 54, adaptiveDecisionMaking: 94, deepPassFrequency: 78, mediumPassFrequency: 93, shortPassFrequency: 86, contestedThrowFrequency: 80, redZoneAggression: 89, playActionFrequency: 94, rpoKeepFrequency: 35, quickReleasePreference: 91, offPlatformPreference: 90, designedRunFrequency: 28, clutchAggression: 93, turnoverAvoidance: 82, pressureDecisionMaking: 90, highVariancePreference: 50 } }, potential: 93, contract: { totalValue: 265.0, incentiveCap: 275.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: true, rollingGuarantee: 181.0, annualBreakdown: [ { year: 2026, cash: 50.0 }, { year: 2027, cash: 52.0 }, { year: 2028, cash: 54.0 }, { year: 2029, cash: 54.0 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×2", desc: "Pro Bowl & NFC Offensive Player of the Week Selection", year: 2026 } ]
      },
      // Real Player: Mac Jones (Accurate Quick-Game Pocket Distributor Backup)
      { num: 10, name: 'Mason Jennings', pos: 'QB', ovr: 76, arch: 'Pocket Passer', role: 'Primary Backup QB', age: 28, birthday: '1998-09-05', college: 'Alabama', height: 75, weight: 217, experience_years: 6, clutch_factor: 75, draftYear: 2021, draftTeam: 'NE', draftRound: 1, draftPick: 15, spd: 70, acc: 74, agi: 70, str: 68, awr: 80, sta: 86, inj: 88, thp: 82, tha: 83, throwOnRun: 68, throwUnderPressure: 71, breakSack: 62, playAction: 83, juke: 48, breakTackle: 46, elusiveness: 52, changeOfDirection: 68, ballCarrying: 72, bsv: 70, skinTone: 0, faceIdx: 4, hairIdx: 1, hairColor: 'brown', tendencies: { QB: { pocketPresence: 72, pocketPatience: 80, pocketMovement: 64, pressureEscape: 44, scrambleFrequency: 18, throwOnRun: 54, aggression: 60, riskTaking: 56, conservativePlay: 76, checkdownFrequency: 85, throwawayFrequency: 72, adaptiveDecisionMaking: 78, deepPassFrequency: 52, mediumPassFrequency: 76, shortPassFrequency: 88, contestedThrowFrequency: 56, redZoneAggression: 66, playActionFrequency: 84, rpoKeepFrequency: 12, quickReleasePreference: 86, offPlatformPreference: 48, designedRunFrequency: 10, clutchAggression: 72, turnoverAvoidance: 74, pressureDecisionMaking: 68, highVariancePreference: 48 } }, potential: 77, contract: { totalValue: 7.0, incentiveCap: 8.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 4.5, annualBreakdown: [ { year: 2026, cash: 3.5 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×1", desc: "2021 Rookie Pro Bowl Selection", year: 2021 } ]
      },
      // Real Player: Kurtis Rourke (Poised Intermediate Pocket Passer Depth out of Indiana)
      { num: 17, name: 'Kyler Reynolds', pos: 'QB', ovr: 72, arch: 'Pocket Passer', role: 'Reserve Developmental QB', age: 26, birthday: '2000-10-25', college: 'Indiana', height: 76, weight: 223, experience_years: 2, clutch_factor: 76, draftYear: 2025, draftTeam: 'SF', draftRound: 6, draftPick: 198, spd: 72, acc: 75, agi: 70, str: 72, awr: 74, sta: 85, inj: 84, thp: 84, tha: 79, throwOnRun: 71, throwUnderPressure: 73, breakSack: 66, playAction: 80, juke: 52, breakTackle: 50, elusiveness: 55, changeOfDirection: 70, ballCarrying: 73, bsv: 71, skinTone: 0, faceIdx: 6, hairIdx: 3, hairColor: 'brown', tendencies: { QB: { pocketPresence: 74, pocketPatience: 79, pocketMovement: 66, pressureEscape: 50, scrambleFrequency: 22, throwOnRun: 62, aggression: 66, riskTaking: 52, conservativePlay: 70, checkdownFrequency: 76, throwawayFrequency: 70, adaptiveDecisionMaking: 75, deepPassFrequency: 62, mediumPassFrequency: 79, shortPassFrequency: 80, contestedThrowFrequency: 64, redZoneAggression: 70, playActionFrequency: 81, rpoKeepFrequency: 18, quickReleasePreference: 76, offPlatformPreference: 55, designedRunFrequency: 14, clutchAggression: 74, turnoverAvoidance: 76, pressureDecisionMaking: 72, highVariancePreference: 44 } }, potential: 79, contract: { totalValue: 4.18, incentiveCap: 4.4, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.22, annualBreakdown: [ { year: 2026, cash: 0.98 }, { year: 2027, cash: 1.05 }, { year: 2028, cash: 1.12 } ] }, awards: []
      },
      // ==================== RUNNING BACKS ====================
      // Real Player: Christian McCaffrey (Elite All-Purpose Offensive Weapon)
      { num: 23, name: 'Cameron McAllister', pos: 'RB', ovr: 97, arch: 'All-Purpose Back', role: 'Franchise Elite RB', age: 30, birthday: '1996-06-07', college: 'Stanford', height: 71, weight: 205, experience_years: 9, clutch_factor: 96, draftYear: 2017, draftTeam: 'CAR', draftRound: 1, draftPick: 8, spd: 93, acc: 95, agi: 96, str: 78, awr: 96, sta: 94, inj: 83, cat: 93, rte: 91, catchingTraffic: 86, spectacularCatch: 85, release: 84, jump: 86, juke: 95, breakTackle: 86, stiffArm: 84, elusiveness: 95, changeOfDirection: 96, ballCarrying: 94, bsv: 96, skinTone: 0, faceIdx: 2, hairIdx: 2, hairColor: 'brown', tendencies: { RB: { patience: 95, downhillRunning: 86, cutbackFrequency: 96, outsideRunPreference: 92, insideRunPreference: 84, bounceOutsideFrequency: 88, tackleBreaking: 84, fallForwardPreference: 86, contactAvoidance: 88, spinMoveFrequency: 82, jukeFrequency: 94, stiffArmFrequency: 80, homeRunSeeking: 93, conservativeBallSecurity: 91, openFieldAggression: 92, routeRunningFrequency: 97, checkdownTargetPreference: 95, passProtectionPreference: 86, blitzPickupAggression: 88, shortYardagePreference: 82, goalLineAggression: 92, thirdDownUsagePreference: 97 } }, potential: 97, contract: { totalValue: 38.0, incentiveCap: 42.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 24.0, annualBreakdown: [ { year: 2026, cash: 19.0 } ] }, awards: [ { icon: "🏆", label: "OFFENSIVE PLAYER OF THE YEAR", desc: "2023 NFL OPOY & Multi-Time All-Pro", year: 2023 }, { icon: "🏟️", label: "GRAND IRON CLASSIC ×3", desc: "Elite All-Purpose Back Selection", year: 2024 } ]
      },
      // Real Player: Kaelon Black (Explosive Relief & Hard-Nosed Cutback Runner)
      { num: 32, name: 'Kyler Blackwell', pos: 'RB', ovr: 78, arch: 'Elusive', role: 'Primary Relief Back', age: 23, birthday: '2003-04-16', college: 'James Madison', height: 70, weight: 210, experience_years: 1, clutch_factor: 80, draftYear: 2025, draftTeam: 'SF', draftRound: 5, draftPick: 162, spd: 90, acc: 92, agi: 90, str: 78, awr: 77, sta: 88, inj: 89, cat: 76, rte: 71, catchingTraffic: 70, release: 65, jump: 82, juke: 86, breakTackle: 84, stiffArm: 80, elusiveness: 85, changeOfDirection: 89, ballCarrying: 81, bsv: 80, skinTone: 2, faceIdx: 5, hairIdx: 3, hairColor: 'black', tendencies: { RB: { patience: 80, downhillRunning: 84, cutbackFrequency: 88, outsideRunPreference: 86, insideRunPreference: 76, bounceOutsideFrequency: 82, tackleBreaking: 84, fallForwardPreference: 85, contactAvoidance: 72, spinMoveFrequency: 68, jukeFrequency: 85, stiffArmFrequency: 78, homeRunSeeking: 84, conservativeBallSecurity: 80, openFieldAggression: 86, routeRunningFrequency: 74, checkdownTargetPreference: 78, passProtectionPreference: 72, blitzPickupAggression: 70, shortYardagePreference: 74, goalLineAggression: 76, thirdDownUsagePreference: 76 } }, potential: 86, contract: { totalValue: 4.25, incentiveCap: 4.5, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.02 }, { year: 2027, cash: 1.08 }, { year: 2028, cash: 1.15 } ] }, awards: []
      },
      // Real Player: Jordan James (Physical One-Cut Zone Runner out of Oregon)
      { num: 28, name: 'Julian Jameson', pos: 'RB', ovr: 77, arch: 'Workhorse Power', role: 'Rotational Zone Back', age: 22, birthday: '2004-03-04', college: 'Oregon', height: 70, weight: 210, experience_years: 1, clutch_factor: 78, draftYear: 2025, draftTeam: 'SF', draftRound: 4, draftPick: 128, spd: 89, acc: 91, agi: 87, str: 81, awr: 76, sta: 89, inj: 90, cat: 75, rte: 70, catchingTraffic: 72, release: 64, jump: 81, juke: 82, breakTackle: 83, stiffArm: 81, elusiveness: 80, changeOfDirection: 86, ballCarrying: 82, bsv: 81, skinTone: 2, faceIdx: 7, hairIdx: 2, hairColor: 'black', tendencies: { RB: { patience: 84, downhillRunning: 86, cutbackFrequency: 87, outsideRunPreference: 85, insideRunPreference: 80, bounceOutsideFrequency: 78, tackleBreaking: 82, fallForwardPreference: 85, contactAvoidance: 65, spinMoveFrequency: 62, jukeFrequency: 80, stiffArmFrequency: 79, homeRunSeeking: 78, conservativeBallSecurity: 86, openFieldAggression: 82, routeRunningFrequency: 72, checkdownTargetPreference: 75, passProtectionPreference: 78, blitzPickupAggression: 76, shortYardagePreference: 82, goalLineAggression: 83, thirdDownUsagePreference: 74 } }, potential: 85, contract: { totalValue: 4.65, incentiveCap: 4.95, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.75, annualBreakdown: [ { year: 2026, cash: 1.1 }, { year: 2027, cash: 1.18 }, { year: 2028, cash: 1.25 } ] }, awards: []
      },
      // Real Player: Isaac Guerendo (Blazing Straight-Line Speed & Home-Run Threat)
      { num: 31, name: 'Isaiah Garrison', pos: 'RB', ovr: 76, arch: 'Elusive', role: 'Change-of-Pace Speedster', age: 26, birthday: '2000-06-28', college: 'Louisville', height: 72, weight: 221, experience_years: 3, clutch_factor: 75, draftYear: 2024, draftTeam: 'SF', draftRound: 4, draftPick: 129, spd: 95, acc: 94, agi: 86, str: 80, awr: 74, sta: 87, inj: 83, cat: 73, rte: 68, catchingTraffic: 68, release: 62, jump: 88, juke: 80, breakTackle: 78, stiffArm: 77, elusiveness: 79, changeOfDirection: 83, ballCarrying: 77, bsv: 76, skinTone: 2, faceIdx: 9, hairIdx: 4, hairColor: 'black', tendencies: { RB: { patience: 72, downhillRunning: 85, cutbackFrequency: 78, outsideRunPreference: 91, insideRunPreference: 70, bounceOutsideFrequency: 88, tackleBreaking: 76, fallForwardPreference: 78, contactAvoidance: 76, spinMoveFrequency: 55, jukeFrequency: 76, stiffArmFrequency: 74, homeRunSeeking: 94, conservativeBallSecurity: 76, openFieldAggression: 88, routeRunningFrequency: 70, checkdownTargetPreference: 72, passProtectionPreference: 70, blitzPickupAggression: 68, shortYardagePreference: 68, goalLineAggression: 70, thirdDownUsagePreference: 72 } }, potential: 82, contract: { totalValue: 4.58, incentiveCap: 4.85, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.65, annualBreakdown: [ { year: 2026, cash: 1.12 }, { year: 2027, cash: 1.2 } ] }, awards: []
      },
            // ==================== WIDE RECEIVERS ====================
      // Real Player: Mike Evans (Hall-of-Fame Caliber Contested-Catch & Red-Zone Dominator)
      { num: 13, name: 'Marcus Ellison', pos: 'WR', ovr: 92, arch: 'Possession', role: 'Franchise Primary Target', age: 33, birthday: '1993-08-21', college: 'Texas A&M', height: 77, weight: 231, experience_years: 13, clutch_factor: 95, draftYear: 2014, draftTeam: 'TB', draftRound: 1, draftPick: 7, spd: 88, acc: 90, agi: 85, str: 84, awr: 95, sta: 92, inj: 88, cat: 94, rte: 89, catchingTraffic: 96, spectacularCatch: 95, release: 91, jump: 94, juke: 72, breakTackle: 86, elusiveness: 70, changeOfDirection: 82, ballCarrying: 85, bsv: 82, skinTone: 2, faceIdx: 2, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 88, releaseAggression: 92, separationSeeking: 84, deepRouteFrequency: 88, intermediateRouteFrequency: 86, shortRouteFrequency: 58, sidelineRoutePreference: 92, middleFieldRoutePreference: 72, contestedCatchFrequency: 98, spectacularCatchAttempts: 95, possessionCatchPreference: 84, aggressiveCatchAttempts: 96, backShoulderPreference: 95, jumpBallPreference: 97, yardsAfterCatchAggression: 76, tackleBreaking: 86, openFieldJukeFrequency: 60, openFieldSpeedPreference: 75, getOutOfBoundsPreference: 74, blockingEffort: 84, blockingAggression: 82, decoyRouteFrequency: 30, returnUsagePreference: 10 } }, potential: 92, contract: { totalValue: 41.0, incentiveCap: 45.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 24.0, annualBreakdown: [ { year: 2026, cash: 20.5 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LV Champion & Multi-Time All-Pro", year: 2020 } ]
      },
      // Real Player: Deebo Samuel (Physical YAC Juggernaut & Hybrid Offensive Weapon)
      { num: 1, name: 'Damon Sterling', pos: 'WR', ovr: 89, arch: 'Physical Threat', role: 'Starting Hybrid Playmaker', age: 30, birthday: '1996-01-15', college: 'South Carolina', height: 72, weight: 215, experience_years: 8, clutch_factor: 90, draftYear: 2019, draftTeam: 'SF', draftRound: 2, draftPick: 36, spd: 90, acc: 93, agi: 91, str: 86, awr: 89, sta: 88, inj: 82, cat: 86, rte: 84, catchingTraffic: 88, spectacularCatch: 85, release: 86, jump: 86, juke: 86, breakTackle: 95, stiffArm: 92, elusiveness: 85, changeOfDirection: 89, ballCarrying: 91, bsv: 90, skinTone: 2, faceIdx: 1, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 82, releaseAggression: 89, separationSeeking: 85, deepRouteFrequency: 72, intermediateRouteFrequency: 88, shortRouteFrequency: 92, sidelineRoutePreference: 76, middleFieldRoutePreference: 90, contestedCatchFrequency: 88, spectacularCatchAttempts: 82, possessionCatchPreference: 76, aggressiveCatchAttempts: 85, backShoulderPreference: 78, jumpBallPreference: 76, yardsAfterCatchAggression: 98, tackleBreaking: 96, openFieldJukeFrequency: 82, openFieldSpeedPreference: 88, getOutOfBoundsPreference: 35, blockingEffort: 92, blockingAggression: 94, decoyRouteFrequency: 45, returnUsagePreference: 60 } }, potential: 89, contract: { totalValue: 71.55, incentiveCap: 73.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 41.0, annualBreakdown: [ { year: 2026, cash: 21.8 } ] }, awards: [ { icon: "🏟️", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Hybrid Weapon", year: 2021 } ]
      },
      // Real Player: Ricky Pearsall (Crisp Route Technician & Sure-Handed Perimeter Separator)
      { num: 14, name: 'Ryan Prescott', pos: 'WR', ovr: 83, arch: 'Route Technician', role: 'Starting Boundary Receiver', age: 26, birthday: '2000-09-09', college: 'Florida', height: 73, weight: 192, experience_years: 3, clutch_factor: 85, draftYear: 2024, draftTeam: 'SF', draftRound: 1, draftPick: 31, spd: 91, acc: 93, agi: 92, str: 66, awr: 84, sta: 92, inj: 88, cat: 88, rte: 88, catchingTraffic: 85, spectacularCatch: 89, release: 85, jump: 90, juke: 84, breakTackle: 74, elusiveness: 85, changeOfDirection: 91, ballCarrying: 80, bsv: 78, skinTone: 0, faceIdx: 4, hairIdx: 2, hairColor: 'brown', tendencies: { WR: { routePrecision: 91, releaseAggression: 85, separationSeeking: 90, deepRouteFrequency: 78, intermediateRouteFrequency: 90, shortRouteFrequency: 86, sidelineRoutePreference: 84, middleFieldRoutePreference: 86, contestedCatchFrequency: 84, spectacularCatchAttempts: 88, possessionCatchPreference: 88, aggressiveCatchAttempts: 82, backShoulderPreference: 85, jumpBallPreference: 82, yardsAfterCatchAggression: 82, tackleBreaking: 72, openFieldJukeFrequency: 84, openFieldSpeedPreference: 86, getOutOfBoundsPreference: 65, blockingEffort: 84, blockingAggression: 80, decoyRouteFrequency: 40, returnUsagePreference: 45 } }, potential: 89, contract: { totalValue: 12.53, incentiveCap: 12.53, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 12.53, annualBreakdown: [ { year: 2026, cash: 2.85 }, { year: 2027, cash: 3.42 } ] }, awards: []
      },
      // Real Player: Keenan Allen (Master Route-Runner & Third-Down Chain-Mover)
      { num: 13, name: 'Kameron Atkins', pos: 'WR', ovr: 83, arch: 'Route Technician', role: 'Starting Slot Receiver', age: 34, birthday: '1992-04-27', college: 'California', height: 74, weight: 211, experience_years: 14, clutch_factor: 92, draftYear: 2013, draftTeam: 'SD', draftRound: 3, draftPick: 76, spd: 83, acc: 87, agi: 89, str: 70, awr: 96, sta: 87, inj: 82, cat: 92, rte: 95, catchingTraffic: 91, spectacularCatch: 86, release: 92, jump: 84, juke: 84, breakTackle: 76, elusiveness: 85, changeOfDirection: 90, ballCarrying: 82, bsv: 80, skinTone: 2, faceIdx: 6, hairIdx: 1, hairColor: 'black', tendencies: { WR: { routePrecision: 97, releaseAggression: 93, separationSeeking: 94, deepRouteFrequency: 56, intermediateRouteFrequency: 94, shortRouteFrequency: 95, sidelineRoutePreference: 86, middleFieldRoutePreference: 93, contestedCatchFrequency: 90, spectacularCatchAttempts: 84, possessionCatchPreference: 95, aggressiveCatchAttempts: 84, backShoulderPreference: 90, jumpBallPreference: 78, yardsAfterCatchAggression: 76, tackleBreaking: 74, openFieldJukeFrequency: 82, openFieldSpeedPreference: 68, getOutOfBoundsPreference: 78, blockingEffort: 78, blockingAggression: 74, decoyRouteFrequency: 35, returnUsagePreference: 10 } }, potential: 83, contract: { totalValue: 14.0, incentiveCap: 16.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 8.5, annualBreakdown: [ { year: 2026, cash: 14.0 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×6", desc: "Six-Time Pro Bowl Route Master", year: 2023 } ]
      },
      // Real Player: Christian Kirk (Explosive Quick-Twitch Slot & Intermediate Separator)
      { num: 13, name: 'Caleb Knox', pos: 'WR', ovr: 82, arch: 'Slot Specialist', role: 'Rotational Slot Target', age: 29, birthday: '1996-11-18', college: 'Texas A&M', height: 71, weight: 200, experience_years: 9, clutch_factor: 85, draftYear: 2018, draftTeam: 'ARI', draftRound: 2, draftPick: 47, spd: 90, acc: 92, agi: 92, str: 64, awr: 87, sta: 89, inj: 84, cat: 86, rte: 87, catchingTraffic: 83, spectacularCatch: 80, release: 84, jump: 83, juke: 87, breakTackle: 74, elusiveness: 88, changeOfDirection: 92, ballCarrying: 80, bsv: 80, skinTone: 2, faceIdx: 7, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 88, releaseAggression: 84, separationSeeking: 90, deepRouteFrequency: 74, intermediateRouteFrequency: 90, shortRouteFrequency: 90, sidelineRoutePreference: 76, middleFieldRoutePreference: 92, contestedCatchFrequency: 80, spectacularCatchAttempts: 78, possessionCatchPreference: 88, aggressiveCatchAttempts: 78, backShoulderPreference: 80, jumpBallPreference: 72, yardsAfterCatchAggression: 86, tackleBreaking: 72, openFieldJukeFrequency: 86, openFieldSpeedPreference: 86, getOutOfBoundsPreference: 66, blockingEffort: 78, blockingAggression: 75, decoyRouteFrequency: 35, returnUsagePreference: 40 } }, potential: 82, contract: { totalValue: 22.0, incentiveCap: 25.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 11.0, annualBreakdown: [ { year: 2026, cash: 11.0 } ] }, awards: []
      },
      // Real Player: Demarcus Robinson (Veteran Red-Zone & Scramble-Drill Boundary Target)
      { num: 15, name: 'Derrick Rollins', pos: 'WR', ovr: 78, arch: 'Deep Threat', role: 'Rotational Boundary Depth', age: 32, birthday: '1994-09-21', college: 'Florida', height: 73, weight: 203, experience_years: 11, clutch_factor: 82, draftYear: 2016, draftTeam: 'KC', draftRound: 4, draftPick: 126, spd: 88, acc: 89, agi: 87, str: 66, awr: 83, sta: 88, inj: 91, cat: 80, rte: 79, catchingTraffic: 80, spectacularCatch: 84, release: 78, jump: 87, juke: 78, breakTackle: 72, elusiveness: 79, changeOfDirection: 85, ballCarrying: 76, bsv: 75, skinTone: 2, faceIdx: 9, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 79, releaseAggression: 78, separationSeeking: 82, deepRouteFrequency: 84, intermediateRouteFrequency: 82, shortRouteFrequency: 72, sidelineRoutePreference: 86, middleFieldRoutePreference: 70, contestedCatchFrequency: 82, spectacularCatchAttempts: 85, possessionCatchPreference: 78, aggressiveCatchAttempts: 84, backShoulderPreference: 82, jumpBallPreference: 84, yardsAfterCatchAggression: 76, tackleBreaking: 70, openFieldJukeFrequency: 76, openFieldSpeedPreference: 80, getOutOfBoundsPreference: 65, blockingEffort: 80, blockingAggression: 78, decoyRouteFrequency: 45, returnUsagePreference: 15 } }, potential: 78, contract: { totalValue: 5.0, incentiveCap: 6.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.5, annualBreakdown: [ { year: 2026, cash: 5.0 } ] }, awards: [ { icon: "🏆", label: "WORLD CHAMPION ×1", desc: "Super Bowl LIV Champion", year: 2019 } ]
      },
      // Real Player: Jacob Cowing (Blazing Slot Speedster & Return Specialist)
      { num: 83, name: 'Jordan Caldwell', pos: 'WR', ovr: 76, arch: 'Slot Specialist', role: 'Speed Slot & Returner', age: 25, birthday: '2001-02-04', college: 'Arizona', height: 68, weight: 168, experience_years: 3, clutch_factor: 77, draftYear: 2024, draftTeam: 'SF', draftRound: 4, draftPick: 135, spd: 94, acc: 95, agi: 94, str: 50, awr: 77, sta: 89, inj: 89, cat: 79, rte: 80, catchingTraffic: 72, spectacularCatch: 75, release: 76, jump: 80, juke: 91, breakTackle: 66, elusiveness: 92, changeOfDirection: 95, ballCarrying: 76, bsv: 80, skinTone: 2, faceIdx: 11, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 81, releaseAggression: 78, separationSeeking: 88, deepRouteFrequency: 78, intermediateRouteFrequency: 76, shortRouteFrequency: 92, sidelineRoutePreference: 72, middleFieldRoutePreference: 88, contestedCatchFrequency: 66, spectacularCatchAttempts: 72, possessionCatchPreference: 84, aggressiveCatchAttempts: 68, backShoulderPreference: 68, jumpBallPreference: 58, yardsAfterCatchAggression: 92, tackleBreaking: 65, openFieldJukeFrequency: 92, openFieldSpeedPreference: 93, getOutOfBoundsPreference: 60, blockingEffort: 72, blockingAggression: 68, decoyRouteFrequency: 45, returnUsagePreference: 92 } }, potential: 83, contract: { totalValue: 4.35, incentiveCap: 4.6, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.35, annualBreakdown: [ { year: 2026, cash: 1.05 }, { year: 2027, cash: 1.15 } ] }, awards: []
      },
      // Real Player: Jordan Watkins (Explosive Young Boundary & YAC Threat out of Ole Miss)
      { num: 81, name: 'Jalen Whitaker', pos: 'WR', ovr: 75, arch: 'Deep Threat', role: 'Reserve Speed Receiver', age: 24, birthday: '2002-05-12', college: 'Ole Miss', height: 71, weight: 196, experience_years: 2, clutch_factor: 75, draftYear: 2025, draftTeam: 'SF', draftRound: 4, draftPick: 138, spd: 92, acc: 93, agi: 90, str: 62, awr: 74, sta: 88, inj: 90, cat: 78, rte: 76, catchingTraffic: 74, spectacularCatch: 78, release: 75, jump: 84, juke: 85, breakTackle: 72, elusiveness: 86, changeOfDirection: 89, ballCarrying: 76, bsv: 76, skinTone: 2, faceIdx: 13, hairIdx: 1, hairColor: 'black', tendencies: { WR: { routePrecision: 77, releaseAggression: 76, separationSeeking: 83, deepRouteFrequency: 85, intermediateRouteFrequency: 78, shortRouteFrequency: 78, sidelineRoutePreference: 80, middleFieldRoutePreference: 76, contestedCatchFrequency: 73, spectacularCatchAttempts: 77, possessionCatchPreference: 78, aggressiveCatchAttempts: 76, backShoulderPreference: 74, jumpBallPreference: 74, yardsAfterCatchAggression: 87, tackleBreaking: 72, openFieldJukeFrequency: 85, openFieldSpeedPreference: 89, getOutOfBoundsPreference: 60, blockingEffort: 74, blockingAggression: 70, decoyRouteFrequency: 45, returnUsagePreference: 65 } }, potential: 83, contract: { totalValue: 4.42, incentiveCap: 4.7, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 0.48, annualBreakdown: [ { year: 2026, cash: 1.02 }, { year: 2027, cash: 1.1 }, { year: 2028, cash: 1.18 } ] }, awards: []
      },
      { num:85, name:'G. Kittle',      pos:'TE',  ovr:96, age: 28, experience_years: 6, arch:'Receiving',      spd:84, str:88, cat:92, rte:90, awr:96, tend:['yac_threat','red_zone_target','contested_catch'] },
      { num:74, name:'T. Williams',    pos:'LT',  ovr:96, age: 30, experience_years: 8, arch:'Pass Protector', str:88, agi:84, awr:96, tend:['anchor'] },
      { num:75, name:'A. Banks',       pos:'LG',  ovr:80, age: 28, experience_years: 6, arch:'Run Blocker',    str:84, awr:80, tend:['pull_blocker'] },
      { num:73, name:'J. Brendel',     pos:'C',   ovr:78, age: 27, experience_years: 5, arch:'Pass Protector', str:80, awr:80 },
      { num:78, name:'D. Burford',     pos:'RG',  ovr:78, age: 25, experience_years: 3, arch:'Run Blocker',    str:84, awr:78 },
      { num:79, name:'C. McKivitz',    pos:'RT',  ovr:78, age: 27, experience_years: 5, arch:'Pass Protector', str:84, awr:78 },
      { num:97, name:'N. Bosa',        pos:'LE',  ovr:96, age: 29, experience_years: 7, arch:'Pass Rusher',    spd:90, str:90, psr:96, tak:88, awr:92, tend:['edge_speed','bull_rush','blitz_threat'] },
      { num:99, name:'J. Hargrave',    pos:'DT',  ovr:84, age: 28, experience_years: 6, arch:'Pass Rusher',    str:88, psr:88, awr:84, tend:['gap_shoot','bull_rush'] },
      { num:55, name:'M. Robinson',    pos:'DT',  ovr:78, age: 27, experience_years: 5, arch:'Run Stopper',    str:88, tak:80 },
      { num:91, name:'L. Floyd',       pos:'RE',  ovr:80, age: 29, experience_years: 7, arch:'Pass Rusher',    spd:88, str:84, psr:84, tend:['edge_speed'] },
      { num:54, name:'F. Warner',      pos:'MLB', ovr:99, age: 30, experience_years: 8, arch:'Hybrid',         spd:90, str:84, tak:96, cov:92, awr:99, tend:['zone_drop','blitz_threat','big_hitter'] },
      { num:57, name:'D. Greenlaw',    pos:'OLB', ovr:88, age: 29, experience_years: 7, arch:'Hybrid',         spd:88, tak:90, cov:84, awr:84, tend:['big_hitter'] },
      { num:21, name:'C. Ward',        pos:'CB',  ovr:84, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:86, awr:80, tend:['press_man'] },
      { num:22, name:'D. Lenoir',      pos:'CB',  ovr:80, age: 26, experience_years: 4, arch:'Hybrid',         spd:88, cov:84, awr:80 },
      { num: 4, name:'T. Hufanga',     pos:'FS',  ovr:84, age: 25, experience_years: 3, arch:'Hybrid',         spd:84, tak:88, cov:84, awr:84, tend:['big_hitter','blitz_threat'] },
      { num:31, name:'J. Mustapha',    pos:'SS',  ovr:78, age: 27, experience_years: 5, arch:'Run Stopper',    spd:84, tak:86, cov:78 },
      { num: 6, name:'J. Moody',       pos:'K',   ovr:80, age: 28, experience_years: 6, arch:'Power Leg',      str:88, awr:80 },
      { num: 2, name:'M. Wishnowsky',  pos:'P',   ovr:84, age: 30, experience_years: 8, arch:'Directional',    str:88, awr:88 },
    ],
  },
  SEA: {
    abbr: 'SEA', team: 'Seattle S',
    coaching: { hc: 'Mike Macdonald', off: 'Vertical Attack', def: 'Hybrid', fourthDownAggression: 74, tempo: 'Average', notes: 'Macdonald disguised pressures; Darnold deep-shot offense' },
    players: [
      // ==================== QUARTERBACKS ====================
      // Real Player: Sam Darnold (Starting Seattle Seahawks Gunslinger)
      { num: 14, name: 'Sam Flash', pos: 'QB', ovr: 83, arch: 'Gunslinger', role: 'Starting Quarterback', age: 29, birthday: '1997-06-05', college: 'USC', height: 75, weight: 225, experience_years: 9, clutch_factor: 82, draftYear: 2018, draftTeam: 'NYJ', draftRound: 1, draftPick: 3, spd: 79, acc: 83, agi: 78, str: 74, awr: 81, sta: 90, inj: 87, thp: 92, tha: 83, throwOnRun: 86, throwUnderPressure: 80, breakSack: 76, playAction: 85, juke: 66, breakTackle: 60, elusiveness: 68, changeOfDirection: 78, ballCarrying: 76, bsv: 76, skinTone: 0, faceIdx: 3, hairIdx: 2, hairColor: 'red', tendencies: { QB: { pocketPresence: 80, pocketPatience: 76, pocketMovement: 81, pressureEscape: 78, scrambleFrequency: 46, throwOnRun: 87, aggression: 86, riskTaking: 81, conservativePlay: 38, checkdownFrequency: 56, throwawayFrequency: 45, adaptiveDecisionMaking: 81, deepPassFrequency: 86, mediumPassFrequency: 85, shortPassFrequency: 74, contestedThrowFrequency: 82, redZoneAggression: 84, playActionFrequency: 86, rpoKeepFrequency: 28, quickReleasePreference: 76, offPlatformPreference: 86, designedRunFrequency: 24, clutchAggression: 83, turnoverAvoidance: 62, pressureDecisionMaking: 78, highVariancePreference: 79 } }, potential: 84, contract: { totalValue: 100.5, incentiveCap: 105.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 55.0, annualBreakdown: [ { year: 2026, cash: 33.5 }, { year: 2027, cash: 33.5 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×1", desc: "Pro Bowl Selection", year: 2024 } ]
      },
      // ==================== QUARTERBACKS ====================
      // Real Player: Drew Lock (Seasoned Veteran Gunslinger & Primary Backup QB)
      { num: 2, name: 'Damon Lawson', pos: 'QB', ovr: 79, arch: 'Gunslinger', role: 'Primary Backup QB', age: 30, birthday: '1996-11-10', college: 'Missouri', height: 76, weight: 228, experience_years: 8, clutch_factor: 82, draftYear: 2019, draftTeam: 'DEN', draftRound: 2, draftPick: 42, spd: 77, acc: 81, agi: 76, str: 73, awr: 82, sta: 87, inj: 87, thp: 90, tha: 81, throwOnRun: 83, throwUnderPressure: 78, breakSack: 73, playAction: 83, juke: 61, breakTackle: 56, elusiveness: 63, changeOfDirection: 74, ballCarrying: 74, bsv: 74, skinTone: 0, faceIdx: 5, hairIdx: 2, hairColor: 'brown', tendencies: { QB: { pocketPresence: 78, pocketPatience: 74, pocketMovement: 79, pressureEscape: 75, scrambleFrequency: 38, throwOnRun: 84, aggression: 86, riskTaking: 80, conservativePlay: 38, checkdownFrequency: 60, throwawayFrequency: 48, adaptiveDecisionMaking: 79, deepPassFrequency: 85, mediumPassFrequency: 84, shortPassFrequency: 76, contestedThrowFrequency: 81, redZoneAggression: 83, playActionFrequency: 84, rpoKeepFrequency: 22, quickReleasePreference: 76, offPlatformPreference: 84, designedRunFrequency: 18, clutchAggression: 82, turnoverAvoidance: 62, pressureDecisionMaking: 76, highVariancePreference: 79 } }, potential: 80, contract: { totalValue: 4.5, incentiveCap: 5.5, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 2.0, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: []
      },
      // Real Player: Jalen Milroe (Explosive Dual-Threat Developmental QB)
      { num: 6, name: 'Jordan Mercer', pos: 'QB', ovr: 75, arch: 'Dual Threat', role: 'Developmental / Dynamic Package QB', age: 23, birthday: '2002-12-13', college: 'Alabama', height: 74, weight: 225, experience_years: 2, clutch_factor: 78, draftYear: 2025, draftTeam: 'SEA', draftRound: 2, draftPick: 50, spd: 93, acc: 94, agi: 90, str: 84, awr: 72, sta: 92, inj: 91, thp: 94, tha: 74, throwOnRun: 85, throwUnderPressure: 73, breakSack: 88, playAction: 82, juke: 86, breakTackle: 82, elusiveness: 84, changeOfDirection: 88, ballCarrying: 84, bsv: 82, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { QB: { pocketPresence: 71, pocketPatience: 64, pocketMovement: 82, pressureEscape: 91, scrambleFrequency: 92, throwOnRun: 86, aggression: 85, riskTaking: 80, conservativePlay: 32, checkdownFrequency: 50, throwawayFrequency: 38, adaptiveDecisionMaking: 73, deepPassFrequency: 88, mediumPassFrequency: 74, shortPassFrequency: 72, contestedThrowFrequency: 75, redZoneAggression: 89, playActionFrequency: 84, rpoKeepFrequency: 95, quickReleasePreference: 69, offPlatformPreference: 82, designedRunFrequency: 93, clutchAggression: 80, turnoverAvoidance: 60, pressureDecisionMaking: 71, highVariancePreference: 84 } }, potential: 88, contract: { totalValue: 7.45, incentiveCap: 7.85, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 4.1, annualBreakdown: [ { year: 2026, cash: 1.55 }, { year: 2027, cash: 1.85 }, { year: 2028, cash: 2.15 } ] }, awards: []
      },
      // ==================== RUNNING BACKS ====================
      // Real Player: Zach Charbonnet (Physical One-Cut Power & Passing-Down Workhorse)
      { num: 26, name: 'Zane Calderon', pos: 'RB', ovr: 82, arch: 'Workhorse Power', role: 'Starting Running Back', age: 25, birthday: '2001-01-08', college: 'UCLA', height: 73, weight: 214, experience_years: 4, clutch_factor: 83, draftYear: 2023, draftTeam: 'SEA', draftRound: 2, draftPick: 52, spd: 88, acc: 90, agi: 85, str: 85, awr: 83, sta: 90, inj: 89, cat: 79, rte: 73, catchingTraffic: 75, release: 68, jump: 84, juke: 81, breakTackle: 88, stiffArm: 86, elusiveness: 75, changeOfDirection: 83, ballCarrying: 86, bsv: 84, skinTone: 2, faceIdx: 3, hairIdx: 2, hairColor: 'black', tendencies: { RB: { patience: 82, downhillRunning: 90, cutbackFrequency: 78, outsideRunPreference: 66, insideRunPreference: 88, bounceOutsideFrequency: 52, tackleBreaking: 89, fallForwardPreference: 91, contactAvoidance: 42, spinMoveFrequency: 54, jukeFrequency: 74, stiffArmFrequency: 86, homeRunSeeking: 70, conservativeBallSecurity: 88, openFieldAggression: 84, routeRunningFrequency: 80, checkdownTargetPreference: 84, passProtectionPreference: 86, blitzPickupAggression: 85, shortYardagePreference: 90, goalLineAggression: 91, thirdDownUsagePreference: 84 } }, potential: 85, contract: { totalValue: 6.72, incentiveCap: 7.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 3.1, annualBreakdown: [ { year: 2026, cash: 1.85 } ] }, awards: []
      },
      // Real Player: Emanuel Wilson (Explosive One-Cut Backfield Leader & Open-Field Playmaker)
      { num: 31, name: 'Evander Whitaker', pos: 'RB', ovr: 80, arch: 'Elusive', role: 'Co-Starter / Change-of-Pace Back', age: 27, birthday: '1999-05-08', college: 'Fort Valley State', height: 70, weight: 226, experience_years: 4, clutch_factor: 80, draftYear: 2023, draftTeam: 'DEN', draftRound: 7, draftPick: 257, spd: 90, acc: 91, agi: 88, str: 81, awr: 80, sta: 88, inj: 88, cat: 76, rte: 70, catchingTraffic: 71, release: 65, jump: 83, juke: 86, breakTackle: 82, stiffArm: 79, elusiveness: 84, changeOfDirection: 88, ballCarrying: 83, bsv: 82, skinTone: 2, faceIdx: 5, hairIdx: 3, hairColor: 'black', tendencies: { RB: { patience: 84, downhillRunning: 82, cutbackFrequency: 89, outsideRunPreference: 85, insideRunPreference: 76, bounceOutsideFrequency: 80, tackleBreaking: 81, fallForwardPreference: 80, contactAvoidance: 72, spinMoveFrequency: 66, jukeFrequency: 86, stiffArmFrequency: 77, homeRunSeeking: 86, conservativeBallSecurity: 82, openFieldAggression: 86, routeRunningFrequency: 74, checkdownTargetPreference: 78, passProtectionPreference: 72, blitzPickupAggression: 70, shortYardagePreference: 72, goalLineAggression: 75, thirdDownUsagePreference: 76 } }, potential: 82, contract: { totalValue: 4.5, incentiveCap: 5.2, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.5, annualBreakdown: [ { year: 2026, cash: 2.25 } ] }, awards: []
      },
      // Real Player: Jadarian Price (2026 Rookie Explosive Home-Run & Kick-Return Threat out of Notre Dame)
      { num: 24, name: 'Jalen Prescott', pos: 'RB', ovr: 77, arch: 'Elusive', role: 'Rookie Speed & Return Back', age: 23, birthday: '2003-08-29', college: 'Notre Dame', height: 71, weight: 206, experience_years: 0, clutch_factor: 78, draftYear: 2026, draftTeam: 'SEA', draftRound: 3, draftPick: 82, spd: 93, acc: 94, agi: 92, str: 74, awr: 74, sta: 89, inj: 91, cat: 77, rte: 72, catchingTraffic: 70, release: 66, jump: 85, juke: 89, breakTackle: 74, stiffArm: 70, elusiveness: 88, changeOfDirection: 92, ballCarrying: 79, bsv: 78, skinTone: 2, faceIdx: 8, hairIdx: 2, hairColor: 'black', tendencies: { RB: { patience: 74, downhillRunning: 78, cutbackFrequency: 86, outsideRunPreference: 90, insideRunPreference: 66, bounceOutsideFrequency: 86, tackleBreaking: 72, fallForwardPreference: 72, contactAvoidance: 84, spinMoveFrequency: 74, jukeFrequency: 90, stiffArmFrequency: 66, homeRunSeeking: 93, conservativeBallSecurity: 78, openFieldAggression: 90, routeRunningFrequency: 78, checkdownTargetPreference: 80, passProtectionPreference: 68, blitzPickupAggression: 66, shortYardagePreference: 58, goalLineAggression: 65, thirdDownUsagePreference: 80 } }, potential: 86, contract: { totalValue: 5.65, incentiveCap: 6.0, yearsRemaining: 4, expiryYear: 2030, noTradeClause: false, rollingGuarantee: 1.45, annualBreakdown: [ { year: 2026, cash: 1.15 }, { year: 2027, cash: 1.32 }, { year: 2028, cash: 1.5 }, { year: 2029, cash: 1.68 } ] }, awards: []
      },
      // Real Player: George Holani (Reliable All-Around Depth & Special Teams Back out of Boise State)
      { num: 36, name: 'Gavin Holloway', pos: 'RB', ovr: 73, arch: 'Receiving', role: 'Reserve Utility & ST Back', age: 26, birthday: '1999-12-18', college: 'Boise State', height: 70, weight: 208, experience_years: 3, clutch_factor: 74, draftYear: 2024, draftTeam: 'SEA', draftRound: 7, draftPick: 257, spd: 86, acc: 88, agi: 84, str: 76, awr: 76, sta: 86, inj: 87, cat: 75, rte: 71, catchingTraffic: 70, release: 64, jump: 80, juke: 78, breakTackle: 74, stiffArm: 72, elusiveness: 76, changeOfDirection: 82, ballCarrying: 77, bsv: 76, skinTone: 2, faceIdx: 11, hairIdx: 4, hairColor: 'black', tendencies: { RB: { patience: 78, downhillRunning: 78, cutbackFrequency: 76, outsideRunPreference: 72, insideRunPreference: 76, bounceOutsideFrequency: 66, tackleBreaking: 72, fallForwardPreference: 75, contactAvoidance: 66, spinMoveFrequency: 56, jukeFrequency: 75, stiffArmFrequency: 68, homeRunSeeking: 66, conservativeBallSecurity: 85, openFieldAggression: 72, routeRunningFrequency: 78, checkdownTargetPreference: 82, passProtectionPreference: 82, blitzPickupAggression: 80, shortYardagePreference: 72, goalLineAggression: 72, thirdDownUsagePreference: 80 } }, potential: 76, contract: { totalValue: 2.1, incentiveCap: 2.35, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.15, annualBreakdown: [ { year: 2026, cash: 1.05 } ] }, awards: []
      },
      // ==================== WIDE RECEIVERS ====================
      // Real Player: Jaxon Smith-Njigba (Elite Franchise Route Technician & Chain-Mover)
      { num: 11, name: 'Julian Sterling', pos: 'WR', ovr: 91, arch: 'Route Technician', role: 'Franchise Primary Target', age: 24, birthday: '2002-02-14', college: 'Ohio State', height: 72, weight: 197, experience_years: 4, clutch_factor: 92, draftYear: 2023, draftTeam: 'SEA', draftRound: 1, draftPick: 20, spd: 89, acc: 93, agi: 95, str: 66, awr: 92, sta: 94, inj: 92, cat: 93, rte: 94, catchingTraffic: 89, spectacularCatch: 88, release: 90, jump: 86, juke: 91, breakTackle: 78, elusiveness: 92, changeOfDirection: 96, ballCarrying: 84, bsv: 82, skinTone: 2, faceIdx: 2, hairIdx: 3, hairColor: 'black', tendencies: { WR: { routePrecision: 96, releaseAggression: 90, separationSeeking: 95, deepRouteFrequency: 72, intermediateRouteFrequency: 93, shortRouteFrequency: 94, sidelineRoutePreference: 82, middleFieldRoutePreference: 94, contestedCatchFrequency: 86, spectacularCatchAttempts: 85, possessionCatchPreference: 93, aggressiveCatchAttempts: 82, backShoulderPreference: 86, jumpBallPreference: 76, yardsAfterCatchAggression: 91, tackleBreaking: 76, openFieldJukeFrequency: 91, openFieldSpeedPreference: 85, getOutOfBoundsPreference: 60, blockingEffort: 82, blockingAggression: 78, decoyRouteFrequency: 30, returnUsagePreference: 25 } }, potential: 94, contract: { totalValue: 14.42, incentiveCap: 14.42, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 14.42, annualBreakdown: [ { year: 2026, cash: 3.9 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×2", desc: "Multi-Year Pro Bowl Route Master", year: 2025 } ]
      },
      // Real Player: Cooper Kupp (Veteran Master Route-Runner & Red-Zone Zone-Beater)
      { num: 10, name: 'Caleb Kensington', pos: 'WR', ovr: 86, arch: 'Slot Specialist', role: 'Starting Slot / Boundary Hybrid', age: 33, birthday: '1993-06-15', college: 'Eastern Washington', height: 74, weight: 208, experience_years: 10, clutch_factor: 94, draftYear: 2017, draftTeam: 'LAR', draftRound: 3, draftPick: 69, spd: 85, acc: 89, agi: 91, str: 74, awr: 97, sta: 87, inj: 80, cat: 93, rte: 96, catchingTraffic: 92, spectacularCatch: 87, release: 93, jump: 85, juke: 86, breakTackle: 82, elusiveness: 87, changeOfDirection: 92, ballCarrying: 85, bsv: 84, skinTone: 0, faceIdx: 3, hairIdx: 2, hairColor: 'brown', tendencies: { WR: { routePrecision: 98, releaseAggression: 92, separationSeeking: 96, deepRouteFrequency: 64, intermediateRouteFrequency: 95, shortRouteFrequency: 96, sidelineRoutePreference: 84, middleFieldRoutePreference: 96, contestedCatchFrequency: 91, spectacularCatchAttempts: 85, possessionCatchPreference: 94, aggressiveCatchAttempts: 84, backShoulderPreference: 90, jumpBallPreference: 80, yardsAfterCatchAggression: 89, tackleBreaking: 82, openFieldJukeFrequency: 85, openFieldSpeedPreference: 74, getOutOfBoundsPreference: 65, blockingEffort: 93, blockingAggression: 90, decoyRouteFrequency: 35, returnUsagePreference: 15 } }, potential: 86, contract: { totalValue: 45.0, incentiveCap: 48.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 27.5, annualBreakdown: [ { year: 2026, cash: 15.0 }, { year: 2027, cash: 15.0 } ] }, awards: [ { icon: "🏆", label: "TRIPLE CROWN MVP", desc: "Super Bowl LVI MVP & Receiving Triple Crown Legend", year: 2021 } ]
      },
      // Real Player: Rashid Shaheed (Blazing Vertical Field-Stretcher & All-Pro Returner)
      { num: 22, name: 'Roderick Sheppard', pos: 'WR', ovr: 84, arch: 'Deep Threat', role: 'Starting Deep Threat & Returner', age: 28, birthday: '1998-08-31', college: 'Weber State', height: 72, weight: 180, experience_years: 5, clutch_factor: 85, draftYear: 2022, draftTeam: 'NO', draftRound: 7, draftPick: 256, spd: 97, acc: 97, agi: 93, str: 56, awr: 83, sta: 90, inj: 85, cat: 83, rte: 82, catchingTraffic: 75, spectacularCatch: 86, release: 81, jump: 87, juke: 90, breakTackle: 70, elusiveness: 92, changeOfDirection: 94, ballCarrying: 80, bsv: 84, skinTone: 2, faceIdx: 5, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 81, releaseAggression: 84, separationSeeking: 91, deepRouteFrequency: 96, intermediateRouteFrequency: 78, shortRouteFrequency: 74, sidelineRoutePreference: 88, middleFieldRoutePreference: 74, contestedCatchFrequency: 74, spectacularCatchAttempts: 86, possessionCatchPreference: 76, aggressiveCatchAttempts: 85, backShoulderPreference: 80, jumpBallPreference: 78, yardsAfterCatchAggression: 92, tackleBreaking: 68, openFieldJukeFrequency: 90, openFieldSpeedPreference: 97, getOutOfBoundsPreference: 58, blockingEffort: 74, blockingAggression: 70, decoyRouteFrequency: 50, returnUsagePreference: 96 } }, potential: 85, contract: { totalValue: 28.0, incentiveCap: 31.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 16.0, annualBreakdown: [ { year: 2026, cash: 13.5 }, { year: 2027, cash: 14.5 } ] }, awards: [ { icon: "🏆", label: "ALL-PRO RETURNER", desc: "First-Team All-Pro Punt Return Specialist", year: 2023 } ]
      },
      // Real Player: Tory Horton (Explosive Young Boundary & YAC Threat out of Colorado State)
      { num: 84, name: 'Trevor Holloway', pos: 'WR', ovr: 78, arch: 'Deep Threat', role: 'Rotational Boundary Receiver', age: 23, birthday: '2002-11-29', college: 'Colorado State', height: 74, weight: 196, experience_years: 2, clutch_factor: 79, draftYear: 2025, draftTeam: 'SEA', draftRound: 3, draftPick: 84, spd: 92, acc: 93, agi: 90, str: 64, awr: 78, sta: 90, inj: 89, cat: 81, rte: 80, catchingTraffic: 77, spectacularCatch: 83, release: 78, jump: 88, juke: 86, breakTackle: 74, elusiveness: 87, changeOfDirection: 90, ballCarrying: 79, bsv: 78, skinTone: 2, faceIdx: 7, hairIdx: 2, hairColor: 'black', tendencies: { WR: { routePrecision: 80, releaseAggression: 79, separationSeeking: 86, deepRouteFrequency: 86, intermediateRouteFrequency: 82, shortRouteFrequency: 78, sidelineRoutePreference: 84, middleFieldRoutePreference: 78, contestedCatchFrequency: 78, spectacularCatchAttempts: 82, possessionCatchPreference: 80, aggressiveCatchAttempts: 81, backShoulderPreference: 78, jumpBallPreference: 80, yardsAfterCatchAggression: 87, tackleBreaking: 73, openFieldJukeFrequency: 85, openFieldSpeedPreference: 90, getOutOfBoundsPreference: 62, blockingEffort: 76, blockingAggression: 72, decoyRouteFrequency: 42, returnUsagePreference: 68 } }, potential: 86, contract: { totalValue: 5.55, incentiveCap: 5.9, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 1.35, annualBreakdown: [ { year: 2026, cash: 1.25 }, { year: 2027, cash: 1.42 }, { year: 2028, cash: 1.6 } ] }, awards: []
      },
      // Real Player: Jake Bobo (Big-Bodied Red-Zone Specialist & Elite Run-Blocking WR)
      { num: 19, name: 'Jarred Beckett', pos: 'WR', ovr: 76, arch: 'Possession', role: 'Red-Zone & Run-Block Specialist', age: 28, birthday: '1998-08-04', college: 'UCLA', height: 76, weight: 206, experience_years: 4, clutch_factor: 82, draftYear: 2023, draftTeam: 'SEA', draftRound: 7, draftPick: 256, spd: 82, acc: 85, agi: 84, str: 76, awr: 84, sta: 89, inj: 91, cat: 82, rte: 81, catchingTraffic: 85, spectacularCatch: 84, release: 78, jump: 86, juke: 72, breakTackle: 76, elusiveness: 70, changeOfDirection: 81, ballCarrying: 78, bsv: 76, skinTone: 0, faceIdx: 9, hairIdx: 1, hairColor: 'brown', tendencies: { WR: { routePrecision: 83, releaseAggression: 78, separationSeeking: 76, deepRouteFrequency: 52, intermediateRouteFrequency: 84, shortRouteFrequency: 88, sidelineRoutePreference: 82, middleFieldRoutePreference: 80, contestedCatchFrequency: 89, spectacularCatchAttempts: 82, possessionCatchPreference: 92, aggressiveCatchAttempts: 86, backShoulderPreference: 88, jumpBallPreference: 85, yardsAfterCatchAggression: 70, tackleBreaking: 75, openFieldJukeFrequency: 62, openFieldSpeedPreference: 62, getOutOfBoundsPreference: 72, blockingEffort: 96, blockingAggression: 94, decoyRouteFrequency: 48, returnUsagePreference: 10 } }, potential: 78, contract: { totalValue: 4.5, incentiveCap: 5.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.8, annualBreakdown: [ { year: 2026, cash: 4.5 } ] }, awards: []
      },
      // Real Player: Irv Charles (Physical Boundary Depth & All-Pro Gunner / Special Teams Ace)
      { num: 82, name: 'Isaac Chambers', pos: 'WR', ovr: 72, arch: 'Possession', role: 'Reserve Boundary & ST Gunner Ace', age: 29, birthday: '1997-04-27', college: 'IUP', height: 76, weight: 219, experience_years: 4, clutch_factor: 75, draftYear: 2022, draftTeam: 'NYJ', draftRound: 7, draftPick: 257, spd: 89, acc: 89, agi: 82, str: 78, awr: 75, sta: 88, inj: 89, cat: 73, rte: 69, catchingTraffic: 75, spectacularCatch: 74, release: 72, jump: 87, juke: 68, breakTackle: 76, elusiveness: 66, changeOfDirection: 78, ballCarrying: 74, bsv: 72, skinTone: 2, faceIdx: 12, hairIdx: 4, hairColor: 'black', tendencies: { WR: { routePrecision: 68, releaseAggression: 76, separationSeeking: 72, deepRouteFrequency: 80, intermediateRouteFrequency: 70, shortRouteFrequency: 62, sidelineRoutePreference: 82, middleFieldRoutePreference: 64, contestedCatchFrequency: 78, spectacularCatchAttempts: 74, possessionCatchPreference: 72, aggressiveCatchAttempts: 78, backShoulderPreference: 74, jumpBallPreference: 80, yardsAfterCatchAggression: 74, tackleBreaking: 76, openFieldJukeFrequency: 60, openFieldSpeedPreference: 80, getOutOfBoundsPreference: 65, blockingEffort: 92, blockingAggression: 90, decoyRouteFrequency: 55, returnUsagePreference: 15 } }, potential: 73, contract: { totalValue: 1.8, incentiveCap: 2.1, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 1.8 } ] }, awards: [ { icon: "🏆", label: "ALL-PRO SPECIAL TEAMER", desc: "Elite Coverage Gunner & Special Teams Captain", year: 2024 } ]
      },
      // ==================== TIGHT ENDS ====================
      // Real Player: AJ Barner (Starting All-Around Inline & Seam Tight End)
      { num: 88, name: 'Austin Bellamy', pos: 'TE', ovr: 81, arch: 'Inline Blocker', role: 'Starting Tight End', age: 24, birthday: '2002-05-03', college: 'Michigan', height: 78, weight: 251, experience_years: 3, clutch_factor: 83, draftYear: 2024, draftTeam: 'SEA', draftRound: 4, draftPick: 121, spd: 81, acc: 84, agi: 79, str: 84, awr: 84, sta: 90, inj: 92, cat: 81, rte: 77, catchingTraffic: 82, spectacularCatch: 78, release: 74, jump: 84, juke: 70, breakTackle: 78, elusiveness: 66, changeOfDirection: 78, ballCarrying: 80, bsv: 78, blk: 84, leadBlocking: 82, impactBlocking: 83, pbp: 78, rbp: 85, skinTone: 0, faceIdx: 2, hairIdx: 1, hairColor: 'brown', tendencies: { TE: { routeRunningFrequency: 78, seamRouteFrequency: 76, shortRouteFrequency: 86, deepRouteFrequency: 56, contestedCatchFrequency: 82, redZoneTargetPreference: 84, checkdownAvailability: 88, yardsAfterCatchAggression: 76, inlineBlockingPreference: 88, runBlockingAggression: 89, passBlockingPreference: 84, pullingBlockFrequency: 78, secondLevelBlocking: 86, thirdDownTargetPreference: 82, playActionTargetPreference: 85 } }, potential: 86, contract: { totalValue: 4.65, incentiveCap: 5.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.78, annualBreakdown: [ { year: 2026, cash: 1.12 }, { year: 2027, cash: 1.25 } ] }, awards: []
      },
      // Real Player: Elijah Arroyo (Athletic Move Tight End & Vertical Seam Threat out of Miami)
      { num: 85, name: 'EvanderAlvarez', pos: 'TE', ovr: 79, arch: 'Vertical Threat', role: 'Receiving / Move Tight End', age: 23, birthday: '2003-04-05', college: 'Miami', height: 76, weight: 245, experience_years: 2, clutch_factor: 81, draftYear: 2025, draftTeam: 'SEA', draftRound: 2, draftPick: 52, spd: 85, acc: 88, agi: 85, str: 76, awr: 79, sta: 89, inj: 87, cat: 83, rte: 81, catchingTraffic: 80, spectacularCatch: 84, release: 78, jump: 87, juke: 78, breakTackle: 76, elusiveness: 77, changeOfDirection: 84, ballCarrying: 80, bsv: 78, blk: 70, leadBlocking: 65, impactBlocking: 71, pbp: 68, rbp: 72, skinTone: 2, faceIdx: 4, hairIdx: 3, hairColor: 'black', tendencies: { TE: { routeRunningFrequency: 89, seamRouteFrequency: 91, shortRouteFrequency: 82, deepRouteFrequency: 80, contestedCatchFrequency: 81, redZoneTargetPreference: 85, checkdownAvailability: 84, yardsAfterCatchAggression: 86, inlineBlockingPreference: 56, runBlockingAggression: 62, passBlockingPreference: 60, pullingBlockFrequency: 52, secondLevelBlocking: 64, thirdDownTargetPreference: 85, playActionTargetPreference: 88 } }, potential: 87, contract: { totalValue: 7.35, incentiveCap: 7.75, yearsRemaining: 3, expiryYear: 2029, noTradeClause: false, rollingGuarantee: 3.9, annualBreakdown: [ { year: 2026, cash: 1.5 }, { year: 2027, cash: 1.8 }, { year: 2028, cash: 2.1 } ] }, awards: []
      },
      // Real Player: Eric Saubert (Seasoned Veteran Inline Run-Blocking Tight End)
      { num: 87, name: 'Ethan Saunders', pos: 'TE', ovr: 74, arch: 'Inline Blocker', role: 'Veteran Blocking TE Depth', age: 32, birthday: '1994-05-09', college: 'Drake', height: 77, weight: 253, experience_years: 10, clutch_factor: 75, draftYear: 2017, draftTeam: 'ATL', draftRound: 5, draftPick: 174, spd: 76, acc: 79, agi: 74, str: 83, awr: 81, sta: 85, inj: 87, cat: 73, rte: 68, catchingTraffic: 74, spectacularCatch: 70, release: 65, jump: 77, juke: 60, breakTackle: 70, elusiveness: 58, changeOfDirection: 71, ballCarrying: 73, bsv: 71, blk: 81, leadBlocking: 79, impactBlocking: 80, pbp: 75, rbp: 82, skinTone: 0, faceIdx: 6, hairIdx: 2, hairColor: 'brown', tendencies: { TE: { routeRunningFrequency: 46, seamRouteFrequency: 40, shortRouteFrequency: 74, deepRouteFrequency: 28, contestedCatchFrequency: 68, redZoneTargetPreference: 62, checkdownAvailability: 78, yardsAfterCatchAggression: 56, inlineBlockingPreference: 91, runBlockingAggression: 89, passBlockingPreference: 84, pullingBlockFrequency: 74, secondLevelBlocking: 82, thirdDownTargetPreference: 48, playActionTargetPreference: 72 } }, potential: 74, contract: { totalValue: 1.5, incentiveCap: 1.8, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 0.4, annualBreakdown: [ { year: 2026, cash: 1.5 } ] }, awards: []
      },
      // Real Player: Nick Kallerup (Heavy Physical Blocking & Special Teams Tight End)
      { num: 89, name: 'Nathaniel Kensington', pos: 'TE', ovr: 71, arch: 'Blocking', role: 'Reserve Blocking TE / ST Depth', age: 25, birthday: '2001-06-14', college: 'Minnesota', height: 77, weight: 262, experience_years: 2, clutch_factor: 70, draftYear: 2025, draftTeam: 'SEA', draftRound: 7, draftPick: 256, spd: 74, acc: 78, agi: 72, str: 85, awr: 72, sta: 84, inj: 89, cat: 68, rte: 62, catchingTraffic: 69, spectacularCatch: 64, release: 60, jump: 74, juke: 56, breakTackle: 72, elusiveness: 54, changeOfDirection: 68, ballCarrying: 72, bsv: 70, blk: 79, leadBlocking: 80, impactBlocking: 81, pbp: 73, rbp: 80, skinTone: 0, faceIdx: 9, hairIdx: 1, hairColor: 'light_brown', tendencies: { TE: { routeRunningFrequency: 36, seamRouteFrequency: 30, shortRouteFrequency: 66, deepRouteFrequency: 18, contestedCatchFrequency: 60, redZoneTargetPreference: 50, checkdownAvailability: 70, yardsAfterCatchAggression: 52, inlineBlockingPreference: 90, runBlockingAggression: 91, passBlockingPreference: 82, pullingBlockFrequency: 84, secondLevelBlocking: 83, thirdDownTargetPreference: 38, playActionTargetPreference: 64 } }, potential: 76, contract: { totalValue: 1.85, incentiveCap: 2.05, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 0.1, annualBreakdown: [ { year: 2026, cash: 0.92 }, { year: 2027, cash: 0.98 } ] }, awards: []
      },
      // ==================== LEFT TACKLES (LT) ====================
      // Real Player: Charles Cross (Franchise Blindside Pass-Protector Anchor)
      { num: 67, name: 'Cameron Caldwell', pos: 'LT', ovr: 87, arch: 'Pass Protector', role: 'Franchise Left Tackle', age: 26, birthday: '2000-11-25', college: 'Mississippi State', height: 77, weight: 311, experience_years: 5, clutch_factor: 87, draftYear: 2022, draftTeam: 'SEA', draftRound: 1, draftPick: 9, spd: 72, acc: 78, agi: 76, str: 90, awr: 89, sta: 93, inj: 91, blk: 88, leadBlocking: 82, impactBlocking: 85, pbp: 91, rbp: 83, pbf: 90, rbf: 81, tendencies: { OL: { passProtectionAggression: 88, anchorPreference: 86, recoveryEffort: 91, pocketProtectionAwareness: 90, stuntRecognition: 88, runBlockingAggression: 80, driveBlockingPreference: 78, reachBlockingPreference: 85, pullBlockingFrequency: 64, secondLevelBlocking: 82, backsideBlocking: 84, powerBlockingPreference: 79, finesseBlockingPreference: 88, doubleTeamFrequency: 78, chipBlockFrequency: 65, penaltyRisk: 30 } }, potential: 90, contract: { totalValue: 17.56, incentiveCap: 17.56, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 17.56, annualBreakdown: [ { year: 2026, cash: 17.56 } ] }, awards: []
      },
      // Real Player: Josh Jones (Experienced Veteran Swing Tackle Depth)
      { num: 74, name: 'Jordan Jenkins', pos: 'LT', ovr: 75, arch: 'Pass Protector', role: 'Swing Tackle Depth', age: 29, birthday: '1997-06-21', college: 'Houston', height: 77, weight: 319, experience_years: 7, clutch_factor: 74, draftYear: 2020, draftTeam: 'ARI', draftRound: 3, draftPick: 72, spd: 65, acc: 71, agi: 68, str: 88, awr: 78, sta: 86, inj: 86, blk: 76, leadBlocking: 73, impactBlocking: 76, pbp: 77, rbp: 74, pbf: 76, rbf: 72, tendencies: { OL: { passProtectionAggression: 76, anchorPreference: 75, recoveryEffort: 74, pocketProtectionAwareness: 77, stuntRecognition: 74, runBlockingAggression: 75, driveBlockingPreference: 76, reachBlockingPreference: 70, pullBlockingFrequency: 56, secondLevelBlocking: 71, backsideBlocking: 73, powerBlockingPreference: 78, finesseBlockingPreference: 71, doubleTeamFrequency: 76, chipBlockFrequency: 62, penaltyRisk: 48 } }, potential: 76, contract: { totalValue: 2.5, incentiveCap: 3.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: false, rollingGuarantee: 1.0, annualBreakdown: [ { year: 2026, cash: 2.5 } ] }, awards: []
      },
{ num: 56, name: 'Quinn Nelson', pos: 'LG', ovr: 94, arch: 'Run Blocker', role: 'Franchise Elite Anchor', age: 30, birthday: '1996-03-19', college: 'Notre Dame', height: 77, weight: 330, experience_years: 8, clutch_factor: 96, draftYear: 2018, draftTeam: 'IND', draftRound: 1, draftPick: 6, spd: 64, acc: 72, agi: 70, str: 97, awr: 96, sta: 94, inj: 93, blk: 95, leadBlocking: 96, impactBlocking: 97, pbp: 91, rbp: 96, pbf: 90, rbf: 94, potential: 94, contract: { totalValue: 80.0, incentiveCap: 84.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 60.0, annualBreakdown: [ { year: 2026, cash: 20.0 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "First-Team All-Pro Dominator", year: 2024 } ] },
      { num:55, name:'O. Oluwatimi',   pos:'C',   ovr:78, age: 27, experience_years: 5, arch:'Pass Protector', str:80, awr:80 },
      { num:67, name:'A. Lucas',       pos:'RG',  ovr:74, age: 26, experience_years: 4, arch:'Run Blocker',    str:84, awr:74 },
      { num:68, name:'G. Fant',        pos:'RT',  ovr:78, age: 27, experience_years: 5, arch:'Pass Protector', str:84, awr:78 },
      // ==================== DEFENSIVE LINE / EDGE ====================
      // Real Player: DeMarcus Lawrence (Veteran All-Pro Edge Setter & Technical Pass Rusher)
      { num: 90, name: 'Dorian Langford', pos: 'LE', ovr: 87, arch: 'Pass Rusher', role: 'Starting Left Edge Anchor', age: 34, birthday: '1992-04-28', college: 'Boise State', height: 75, weight: 254, experience_years: 13, clutch_factor: 89, draftYear: 2014, draftTeam: 'DAL', draftRound: 2, draftPick: 34, spd: 80, acc: 86, agi: 84, str: 86, awr: 93, sta: 87, inj: 86, playRecognition: 94, tak: 87, psr: 86, cov: 42, hitPower: 83, zoneCoverage: 40, manCoverage: 28, press: 18, powerMoves: 85, finesseMoves: 88, tendencies: { EDGE: { passRushAggression: 85, speedRushPreference: 74, powerRushPreference: 84, finesseMovePreference: 89, technicalRushPreference: 94, insideCounterFrequency: 86, outsideRushFrequency: 82, stuntRushFrequency: 80, bullRushFrequency: 82, swimMoveFrequency: 84, handSwipeFrequency: 92, speedBendFrequency: 76, gapPenetrationPreference: 84, twoGapDiscipline: 82, edgeContainDiscipline: 95, insideRunDiscipline: 90, tackleAggression: 88, backfieldDisruption: 87, snapJumpFrequency: 75, offensiveFormationAwareness: 94, quarterbackContainDiscipline: 90 } }, potential: 87, contract: { totalValue: 42.0, incentiveCap: 45.0, yearsRemaining: 2, expiryYear: 2028, noTradeClause: false, rollingGuarantee: 24.0, annualBreakdown: [ { year: 2026, cash: 14.0 }, { year: 2027, cash: 14.0 } ] }, awards: [ { icon: "🏟️", label: "GRAND IRON CLASSIC ×4", desc: "Four-Time Pro Bowl Edge Contain & Pass Rush Specialist", year: 2023 } ]
      },
      // Real Player: Leonard Williams (Elite Interior Penetrator & All-Pro Disruptor)
      { num: 99, name: 'Landon Whitaker', pos: 'DT', ovr: 90, arch: 'Interior Penetrator', role: 'Franchise Interior Anchor', age: 32, birthday: '1994-06-20', college: 'USC', height: 77, weight: 300, experience_years: 12, clutch_factor: 91, draftYear: 2015, draftTeam: 'NYJ', draftRound: 1, draftPick: 6, spd: 74, acc: 82, agi: 76, str: 93, awr: 93, sta: 90, inj: 91, playRecognition: 93, tak: 88, psr: 89, hitPower: 85, pbp: 84, rbp: 90, powerMoves: 90, finesseMoves: 84, tendencies: { DL: { passRushAggression: 89, speedRushPreference: 66, powerRushPreference: 91, finesseMovePreference: 82, technicalRushPreference: 92, insideCounterFrequency: 88, outsideRushFrequency: 62, stuntRushFrequency: 85, bullRushFrequency: 89, swimMoveFrequency: 84, handSwipeFrequency: 88, speedBendFrequency: 56, gapPenetrationPreference: 90, twoGapDiscipline: 86, edgeContainDiscipline: 78, insideRunDiscipline: 91, tackleAggression: 88, backfieldDisruption: 91, snapJumpFrequency: 74, offensiveFormationAwareness: 92, quarterbackContainDiscipline: 82 } }, potential: 90, contract: { totalValue: 64.5, incentiveCap: 68.0, yearsRemaining: 1, expiryYear: 2027, noTradeClause: true, rollingGuarantee: 43.85, annualBreakdown: [ { year: 2026, cash: 21.5 } ] }, awards: [ { icon: "🏆", label: "ALL-IRON SELECTION", desc: "Multi-Time Pro Bowl & Elite Interior Lineman", year: 2024 } ]
      },
      { num:91, name:'L. Murphy',      pos:'DT',  ovr:80, age: 29, experience_years: 7, arch:'Pass Rusher',    str:84, psr:84, tend:['gap_shoot'] },
      { num:55, name:'B. Mafe',        pos:'LE',  ovr:84, age: 26, experience_years: 4, arch:'Pass Rusher',    spd:88, str:84, psr:88, tend:['edge_speed'] },
      { num:52, name:'D. Hall',        pos:'RE',  ovr:78, age: 26, experience_years: 4, arch:'Pass Rusher',    spd:88, psr:84, tend:['edge_speed'] },
      { num:54, name:'B. Wagner',      pos:'MLB', ovr:88, age: 28, experience_years: 6, arch:'Run Stopper',    spd:84, tak:96, cov:80, awr:96, tend:['big_hitter'] },
      { num:42, name:'T. Knight',      pos:'OLB', ovr:78, age: 25, experience_years: 3, arch:'Hybrid',         spd:84, tak:84, cov:78 },
      { num:21, name:'Dev Spoon', pos:'CB',  ovr:87, age: 25, experience_years: 3, arch:'Hybrid',         spd:89, cov:88, awr:83, tend:['press_man'] },
      { num:23, name:'R. Bryant',      pos:'CB',  ovr:78, age: 27, experience_years: 5, arch:'Hybrid',         spd:88, cov:80 },
      { num: 3, name:'Jules Love',        pos:'FS',  ovr:80, age: 28, experience_years: 6, arch:'Ball Hawk',      spd:86, cov:84, awr:80 },
      { num: 6, name:'Nick Emman',       pos:'SS',  ovr:89, age: 24, experience_years: 2, arch:'Run Stopper',    spd:87, tak:89, cov:88 },
      { num: 6, name:'C. Nwosu',       pos:'SS',  ovr:74, age: 24, experience_years: 2, arch:'Run Stopper',    spd:80, tak:84, cov:74 },
      { num: 5, name:'J. Myers',       pos:'K',   ovr:84, age: 26, experience_years: 4, arch:'Accuracy',       str:84, awr:88 },
      { num: 9, name:'M. Dickson',     pos:'P',   ovr:96, age: 30, experience_years: 8, arch:'Power Leg',      str:96, awr:90 },
    ],
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Convenience accessors
// ─────────────────────────────────────────────────────────────────────────────

// Keep the authored 2026 roster compatible with the editor's full defensive
// OVR contract without changing any authored OVR values.
backfillAuthoredDefensiveRatings(
  Object.values(ROSTER_DB_2026).flatMap(team => team.players),
);

/** All teams as an array (stable order). */
export const ALL_ROSTERS_2026: TeamRoster2026[] = Object.values(ROSTER_DB_2026);

/** Look up a team's full roster + coaching by 3-letter abbreviation. */
export function getTeamRoster(abbr: string): TeamRoster2026 | undefined {
  return ROSTER_DB_2026[abbr];
}

/** Pull the depth chart at a given position for a team, sorted by overall (desc). */
export function getDepthChart(abbr: string, pos: Position): RatedPlayer[] {
  const team = ROSTER_DB_2026[abbr];
  if (!team) return [];
  return team.players.filter(p => p.pos === pos).sort((a, b) => b.ovr - a.ovr);
}

/** First non-injured starter at a position — used by injury auto-substitution.
 * Accepts either the persisted player-key array or a Set so callers can pass
 * `fr.injuries.map(i => i.playerKey)` without losing the lookup guarantee. */
export function getStarter(
  abbr: string,
  pos: Position,
  injuredKeys: ReadonlySet<string> | readonly string[] = [],
): RatedPlayer | undefined {
  const unavailable = injuredKeys instanceof Set ? injuredKeys : new Set(injuredKeys);
  return getDepthChart(abbr, pos).find(p => !unavailable.has(`${abbr}|${p.num}|${p.pos}`));
}


// Invoke canon overrides now that ROSTER_DB_2026 is fully initialized.
// Note: ALL_ROSTERS_2026 holds the same object refs, so its entries see the patch too.
const _POSITION_ARCHETYPE_REPAIRS: ReadonlyArray<
  readonly [teamAbbr: string, playerName: string, position: Position, archetype: Archetype]
> = [
  ['MIA', 'Gavin Dunlap', 'TE', 'Vertical'],
  ['MIA', 'Wyatt Kendrick', 'TE', 'Blocking'],
  ['NEP', 'Malik Hawthorne', 'WR', 'Possession'],
  ['HOU', 'Derrick Meadows', 'QB', 'Game_Manager'],
  ['HOU', 'Devon Moncreif', 'RB', 'Power'],
  ['HOU', 'Felix Newton', 'RG', 'Run Blocker'],
  ['HOU', 'Austin Sterling', 'MLB', 'Coverage LB'],
  ['HOU', 'Jared Stanford', 'CB', 'Man Specialist'],
  ['HOU', 'Jordan Pierce', 'CB', 'Man Specialist'],
  ['IND', 'Marcus Clement', 'RE', 'Run Stopper'],
  ['IND', 'Jordan Tuim', 'LE', 'Run Stopper'],
  ['IND', 'Christian Adams', 'MLB', 'Coverage LB'],
  ['TEN', 'Gavin Sterling', 'TE', 'Vertical'],
  ['TEN', 'Darian Blackwood', 'TE', 'Blocking'],
  ['DET', 'Jack Crawford', 'MLB', 'Coverage LB'],
];

function _applyPositionArchetypeRepairs(): void {
  for (const [teamAbbr, playerName, position, archetype] of _POSITION_ARCHETYPE_REPAIRS) {
    const player = ROSTER_DB_2026[teamAbbr]?.players.find(
      entry => entry.name === playerName && entry.pos === position,
    );
    if (!player) {
      throw new Error(`Missing roster archetype repair target: ${teamAbbr} ${playerName} (${position})`);
    }
    player.arch = archetype;
  }
}

_applyPositionArchetypeRepairs();
_applyCoachingCanon();
_ensureCompleteCoachingStaff();

/** Fill numerical tendencies from tags so every player has a profile. */
function _hydrateTendencies(): void {
  for (const team of Object.values(ROSTER_DB_2026)) {
    for (const p of team.players) {
      if (!p.tendencies) {
        const built = tendenciesFromTags(p.pos, p.tend ?? []);
        if (Object.keys(built).length) p.tendencies = built;
      }
    }
  }
}
_hydrateTendencies();

