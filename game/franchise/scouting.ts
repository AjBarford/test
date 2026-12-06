import { TEAMS } from '../teams';
import { saveFranchise, scoutProspect, generatePersonality, type FranchiseState, type DraftClass } from '../franchise';

export interface CombineResult {
  prospectId: string;
  name: string;
  pos: string;
  forty: number;
  bench: number;
  vertical: number;
  grade: string;
}

export function runCombine(fr: FranchiseState): CombineResult[] {
  const dc = fr.draftClass;
  if (!dc) return [];
  const results: CombineResult[] = [];
  for (const p of (dc.prospects ?? []).slice(0, 30)) {
    const spd = (p as any).spd ?? 70;
    results.push({
      prospectId: p.id,
      name: p.name ?? 'Prospect',
      pos: p.pos,
      forty: +(4.3 + (100 - spd) * 0.012).toFixed(2),
      bench: Math.floor(10 + ((p as any).str ?? 70) / 5),
      vertical: Math.floor(28 + (spd - 50) * 0.3),
      grade: gradeFromOvr((p as any).scoutedOvr ?? 50),
    });
  }
  (fr as any).combineResults = results;
  return results;
}

export function scoutingReport(fr: FranchiseState, prospectId: string): string {
  const p = fr.draftClass?.prospects?.find(x => x.id === prospectId);
  if (!p) return 'No report.';
  const era = (fr as any).eraId ?? 'modern';
  const bio = generatePersonality(p.college ?? 'FA', (p as any).num ?? 1, p.pos);
  const budget = (fr as any).scoutBudget ?? 100;
  const depth = budget > 50 ? 'full' : 'basic';
  if (era === 'retro' || era === 'classic') {
    return `${p.name}: ${p.pos} from ${p.college ?? 'college'}. ${depth === 'full' ? bio.trait + '. ' : ''}Grade ${gradeFromOvr((p as any).scoutedOvr ?? 50)}.`;
  }
  return `${p.name} (${p.pos}): ${bio.trait}, motivated by ${bio.motivation}. ${depth === 'full' ? 'Interests: ' + (bio.interests ?? []).join(', ') + '. ' : ''}Projected ${gradeFromOvr((p as any).scoutedOvr ?? 50)}.`;
}

export interface ScoutState {
  scroll: number;
  selectedId: string | null;
  posFilter: string;
  autoScout: boolean;
}

export function drawScoutLobby(
  ctx: CanvasRenderingContext2D,
  CW: number,
  CH: number,
  fr: FranchiseState,
  st: ScoutState,
): void {
  const dc = fr.draftClass;
  if (!dc) return;
  ctx.fillStyle = '#0a1628';
  ctx.fillRect(0, 0, CW, CH);
  ctx.fillStyle = '#1a2e4a';
  ctx.fillRect(0, 0, CW, 56);
  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${dc.year} SCOUTING`, 18, 36);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(`Points: ${dc.scoutPoints}`, 280, 36);
  const autoOn = st.autoScout;
  ctx.fillStyle = autoOn ? '#1a4a2a' : '#1e2d4a';
  ctx.fillRect(400, 14, 90, 28);
  ctx.fillStyle = autoOn ? '#7ef0a0' : '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(autoOn ? 'AUTO ON' : 'AUTO OFF', 445, 33);
  ctx.fillStyle = '#3a1a1a';
  ctx.fillRect(CW - 100, 14, 84, 28);
  ctx.fillStyle = '#ff8a8a';
  ctx.fillText('BACK', CW - 58, 33);
  const filters = ['ALL', 'QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB'];
  filters.forEach((f, i) => {
    const x = 20 + i * 70;
    ctx.fillStyle = st.posFilter === f ? '#d4af37' : '#1e2d4a';
    ctx.fillRect(x, 64, 64, 20);
    ctx.fillStyle = st.posFilter === f ? '#000' : '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText(f, x + 32, 78);
  });
  const list = filterProspects(dc, st.posFilter);
  const start = Math.max(0, Math.min(st.scroll, Math.max(0, list.length - 16)));
  list.slice(start, start + 16).forEach((p, i) => {
    const y = 100 + i * 24;
    const sel = st.selectedId === p.id;
    if (sel) { ctx.fillStyle = 'rgba(212,175,55,0.18)'; ctx.fillRect(20, y, CW - 40, 24); }
    ctx.fillStyle = '#fff';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${p.name ?? 'Prospect'}  ${p.pos}  OVR ${p.scoutedOvr ?? '?'}`, 30, y + 16);
    ctx.fillStyle = '#d4af37';
    ctx.textAlign = 'right';
    ctx.fillText('SCOUT', CW - 30, y + 16);
  });
  if (st.selectedId) {
    const p = (dc.prospects ?? []).find(x => x.id === st.selectedId);
    if (p) drawProspectCard(ctx, CW, CH, p);
  }
}

function gradeFromOvr(ovr: number): string {
  if (ovr >= 85) return 'Elite';
  if (ovr >= 75) return '1st Round';
  if (ovr >= 65) return 'Day 2';
  return 'Late';
}

function drawProspectCard(ctx: CanvasRenderingContext2D, CW: number, CH: number, p: any) {
  const x = CW - 280, y = 100, w = 250, h = 200;
  ctx.fillStyle = '#0d1e34';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#d4af37';
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(p.name ?? 'Prospect', x + 12, y + 24);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#d4af37';
  ctx.fillText(`${p.pos}  ·  Age ${p.age ?? '?'}`, x + 12, y + 42);
  ctx.fillStyle = '#fff';
  const rows = [
    ['OVR', p.scoutedOvr ?? '?'],
    ['SPD', p.spd ?? '?'],
    ['AWR', p.awr ?? '?'],
    ['College', p.college ?? '—'],
    ['Grade', gradeFromOvr(p.scoutedOvr ?? 50)],
  ];
  rows.forEach((r, i) => {
    ctx.fillText(`${r[0]}: ${r[1]}`, x + 12, y + 70 + i * 22);
  });
  ctx.fillStyle = '#5a6a80';
  ctx.font = '10px sans-serif';
  ctx.fillText('Click SCOUT to reveal more', x + 12, y + 180);
  ctx.fillStyle = '#aac';
  ctx.font = '9px sans-serif';
  const report = scoutingReport({ draftClass: { prospects: [p] } } as any, p.id);
  ctx.fillText(report.slice(0, 40), x + 12, y + 195);
}

export function handleScoutLobbyClick(
  mx: number,
  my: number,
  CW: number,
  fr: FranchiseState,
  st: ScoutState,
): 'back' | 'scouted' | null {
  if (mx > CW - 100 && mx < CW - 16 && my > 14 && my < 42) return 'back';
  if (mx > 400 && mx < 490 && my > 14 && my < 42) { st.autoScout = !st.autoScout; return null; }
  if (my > 64 && my < 84) {
    const filters = ['ALL', 'QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB'];
    const idx = Math.floor((mx - 20) / 70);
    if (idx >= 0 && idx < filters.length) { st.posFilter = filters[idx]; st.scroll = 0; }
    return null;
  }
  const dc = fr.draftClass;
  if (!dc) return null;
  const list = filterProspects(dc, st.posFilter);
  const start = Math.max(0, Math.min(st.scroll, Math.max(0, list.length - 16)));
  for (let i = 0; i < 16 && start + i < list.length; i++) {
    const y = 100 + i * 24;
    if (my > y && my < y + 24) {
      const p = list[start + i];
      st.selectedId = p.id;
      if (mx > CW - 100 && scoutProspect(dc, p.id, 5)) { saveFranchise(fr); return 'scouted'; }
      return null;
    }
  }
  return null;
}

function filterProspects(dc: DraftClass, filter: string) {
  return (dc.prospects ?? [])
    .filter(p => p.pickedBy === undefined)
    .filter(p => {
      if (filter === 'ALL') return true;
      if (filter === 'OL') return ['LT', 'LG', 'C', 'RG', 'RT'].includes(p.pos);
      if (filter === 'DL') return ['LE', 'DT', 'RE'].includes(p.pos);
      if (filter === 'DB') return ['CB', 'FS', 'SS'].includes(p.pos);
      return p.pos === filter;
    })
    .sort((a, b) => (b.scoutedOvr ?? 0) - (a.scoutedOvr ?? 0));
}

export function runAutoScout(fr: FranchiseState): void {
  const dc = fr.draftClass;
  if (!dc || !fr.autoScout) return;
  const list = filterProspects(dc, 'ALL').slice(0, 5);
  for (const p of list) {
    if ((dc.scoutPoints ?? 0) < 5) break;
    scoutProspect(dc, p.id, 5);
  }
}
