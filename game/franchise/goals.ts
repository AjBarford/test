import type { FranchiseState } from '../franchise';
import { TEAMS } from '../teams';
import { ROSTER_DB_2026 } from '../roster2026';

export interface Goal {
  id: string;
  type: 'player' | 'team' | 'owner';
  title: string;
  desc: string;
  xp: number;
  done: boolean;
  playerKey?: string;
}

export function ensureGoals(fr: FranchiseState): Goal[] {
  if (!fr.goals) fr.goals = defaultGoals(fr);
  return fr.goals;
}

function defaultGoals(fr: FranchiseState): Goal[] {
  const abbr = TEAMS[fr.userTeamIdx]?.abbr ?? '';
  return [
    { id: 'win10', type: 'team', title: 'Win 10 games', desc: 'Finish with 10+ wins', xp: 500, done: false },
    { id: 'playoffs', type: 'team', title: 'Make playoffs', desc: 'Reach the postseason', xp: 750, done: false },
    { id: 'sb', type: 'team', title: 'Win Super Bowl', desc: 'Become champions', xp: 2000, done: false },
    { id: 'profit', type: 'owner', title: 'Turn a profit', desc: 'End season in the black', xp: 400, done: false },
    { id: 'sellout', type: 'owner', title: 'Sell out 8 games', desc: 'Fill the stadium', xp: 300, done: false },
  ];
}

export function assignPlayerGoal(fr: FranchiseState, playerKey: string, title: string, xp = 200): void {
  const goals = ensureGoals(fr);
  goals.push({ id: `pg_${Date.now()}`, type: 'player', title, desc: `Assigned to ${playerKey}`, xp, done: false, playerKey });
}

export function checkGoals(fr: FranchiseState): string[] {
  const goals = ensureGoals(fr);
  const wins = (fr.schedule ?? []).filter(m => m.played && ((m.homeIdx === fr.userTeamIdx && (m.homeScore ?? 0) > (m.awayScore ?? 0)) || (m.awayIdx === fr.userTeamIdx && (m.awayScore ?? 0) > (m.homeScore ?? 0)))).length;
  const notes: string[] = [];
  for (const g of goals) {
    if (g.done) continue;
    if (g.id === 'win10' && wins >= 10) { g.done = true; notes.push(g.title); }
    if (g.id === 'playoffs' && fr.week >= 18 && (fr.playoffs ?? []).some((m: any) => m.homeIdx === fr.userTeamIdx || m.awayIdx === fr.userTeamIdx)) { g.done = true; notes.push(g.title); }
    if (g.id === 'sb' && fr.champion === fr.userTeamIdx) { g.done = true; notes.push(g.title); }
  }
  return notes;
}

export function completeGoal(fr: FranchiseState, id: string): number {
  const goals = ensureGoals(fr);
  const g = goals.find(x => x.id === id);
  if (!g || g.done) return 0;
  g.done = true;
  if (!fr.xp) fr.xp = {};
  const key = g.playerKey ?? 'team';
  fr.xp[key] = (fr.xp[key] ?? 0) + g.xp;
  return g.xp;
}

export function playerLevel(fr: FranchiseState, key: string): number {
  const xp = fr.xp?.[key] ?? 0;
  return Math.floor(xp / 500) + 1;
}

export function trainingBoost(fr: FranchiseState, teamAbbr: string): number {
  const facility = fr.trainingLevel ?? 1;
  return 1 + facility * 0.05;
}

export function trainPlayer(fr: FranchiseState, playerKey: string): { xp: number; level: number } {
  const boost = trainingBoost(fr, TEAMS[fr.userTeamIdx]?.abbr ?? '');
  const gain = Math.round(25 * boost);
  if (!fr.xp) fr.xp = {};
  fr.xp[playerKey] = (fr.xp[playerKey] ?? 0) + gain;
  return { xp: gain, level: playerLevel(fr, playerKey) };
}

export function upgradeTraining(fr: FranchiseState): boolean {
  const level = fr.trainingLevel ?? 1;
  if (level >= 5) return false;
  const cost = level * 50;
  if ((fr.gridironCoins ?? 0) < cost) return false;
  fr.gridironCoins = (fr.gridironCoins ?? 0) - cost;
  fr.trainingLevel = level + 1;
  return true;
}
