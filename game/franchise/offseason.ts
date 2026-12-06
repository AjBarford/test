/**
 * Offseason flow — steps the user walks after the Super Bowl.
 */

import { TEAMS } from '../teams';
import { ROSTER_DB_2026 } from '../roster2026';
import { staffAssignmentsForTeam, type FranchiseState } from '../franchise';

export type OffseasonStep =
  | 'awards'
  | 'retirements'
  | 'free_agency'
  | 'draft'
  | 'roster_cuts'
  | 'training_camp'
  | 'done';

export const OFFSEASON_STEPS: { id: OffseasonStep; label: string; hint: string }[] = [
  { id: 'awards', label: 'Awards', hint: 'Hand out season awards and morale bumps' },
  { id: 'retirements', label: 'Retirements', hint: 'Veterans hang it up' },
  { id: 'free_agency', label: 'Free Agency', hint: 'Sign and lose players' },
  { id: 'draft', label: 'Draft', hint: 'Pick the next class' },
  { id: 'roster_cuts', label: 'Roster Cuts', hint: 'Trim to the limit' },
  { id: 'training_camp', label: 'Training Camp', hint: 'Morale and chemistry settle' },
  { id: 'done', label: 'Ready', hint: 'New season is set' },
];

export function runTrainingCamp(fr: FranchiseState): string[] {
  const abbr = TEAMS[fr.userTeamIdx]?.abbr ?? '';
  if (!abbr) return [];
  const roster = ROSTER_DB_2026[abbr]?.players ?? [];
  const facility = fr.facilitiesTraining ?? 1;
  const staff = staffAssignmentsForTeam(fr, abbr);
  const notes: string[] = [];
  for (const p of roster) {
    const age = p.age ?? 26;
    if (age > 28) continue;
    const coachBoost = (staff as any)?.[p.pos.toLowerCase()] ? 0.05 : 0.02;
    const facilityBoost = facility * 0.02;
    const chance = 0.15 + coachBoost + facilityBoost;
    if (Math.random() < chance) {
      p.ovr = Math.min(99, (p.ovr ?? 70) + 1);
      notes.push(`${p.name} improved at camp`);
    }
  }
  return notes.slice(0, 5);
}

export function nextOffseasonStep(current: OffseasonStep): OffseasonStep {
  const i = OFFSEASON_STEPS.findIndex(s => s.id === current);
  return OFFSEASON_STEPS[Math.min(i + 1, OFFSEASON_STEPS.length - 1)]!.id;
}

export function offseasonProgress(current: OffseasonStep): number {
  const i = OFFSEASON_STEPS.findIndex(s => s.id === current);
  return Math.round((i / (OFFSEASON_STEPS.length - 1)) * 100);
}
