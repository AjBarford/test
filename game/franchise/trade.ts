import { TEAMS } from '../teams';
import { ROSTER_DB_2026 } from '../roster2026';
import { computeStandings, saveFranchise, type FranchiseState } from '../franchise';
import { tradePlayerValue } from './rosterContracts';

export interface TradeState {
  step: 0 | 1;
  targetIdx: number;
  offering: number[];
  wanting: number[];
  offerPicks: number[];
  wantPicks: number[];
  result: 'accepted' | 'rejected' | null;
  resultTimer: number;
  scroll: number;
  selecting: 'offer' | 'want' | null;
}

export function createTradeState(): TradeState {
  return { step: 0, targetIdx: -1, offering: [], wanting: [], offerPicks: [], wantPicks: [], result: null, resultTimer: 0, scroll: 0, selecting: null };
}

const PICK_VALS = [220, 95, 55, 32, 18, 10, 6];
const PICK_LABELS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'];

function assetValue(players: any[], indices: number[], picks: number[], fr: FranchiseState, teamAbbr: string): number {
  let total = 0;
  const roster = ROSTER_DB_2026[teamAbbr]?.players ?? [];
  const need = (pos: string) => {
    const count = roster.filter(p => p.pos === pos && p.ovr >= 75).length;
    if (count === 0) return 1.35;
    if (count === 1) return 1.2;
    return 1;
  };
  for (const i of indices) {
    const p = players[i];
    if (!p) continue;
    let val = tradePlayerValue(p, fr) * need(p.pos);
    if (p.pos === 'QB' && p.ovr >= 95) val *= 1.6;
    if (p.pos === 'QB' && p.ovr >= 99) val *= 1.3;
    total += val;
  }
  for (const r of picks) total += PICK_VALS[r - 1] ?? 0;
  return Math.round(total);
}

export function drawTradeScreen(ctx: CanvasRenderingContext2D, CW: number, CH: number, fr: FranchiseState, ts: TradeState) {
  const userIdx = fr.userTeamIdx;
  const userAbbr = TEAMS[userIdx]?.abbr ?? '';
  const isMobile = CW < 768;
  const pad = isMobile ? 8 : 16;

  ctx.fillStyle = '#0a1424'; ctx.fillRect(0, 0, CW, CH);
  ctx.fillStyle = '#d4af37'; ctx.fillRect(0, 0, CW, 3);

  ctx.fillStyle = '#1e2d4a'; ctx.beginPath(); ctx.roundRect(pad, 12, 85, 26, 6); ctx.fill();
  ctx.strokeStyle = '#d4af37'; ctx.strokeRect(pad + 0.5, 12.5, 84, 25);
  ctx.fillStyle = '#aac8ff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('◄ BACK', pad + 42.5, 29);

  if (ts.step === 0) {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif';
    ctx.fillText('SELECT TRADE PARTNER', CW / 2, 30);
    const cols = isMobile ? 4 : 8;
    const gap = 6;
    const tw = Math.floor((CW - pad * 2 - gap * (cols - 1)) / cols);
    const th = isMobile ? 32 : 38;
    TEAMS.forEach((team, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const bx = pad + col * (tw + gap), by = 56 + row * (th + gap);
      const isUser = i === userIdx;
      ctx.fillStyle = isUser ? 'rgba(255,255,255,0.04)' : '#142035';
      ctx.beginPath(); ctx.roundRect(bx, by, tw, th, 4); ctx.fill();
      ctx.strokeStyle = isUser ? 'rgba(255,255,255,0.1)' : team.primary;
      ctx.strokeRect(bx + 0.75, by + 0.75, tw - 1.5, th - 1.5);
      ctx.fillStyle = isUser ? 'rgba(255,255,255,0.25)' : '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(team.abbr, bx + tw / 2, by + th / 2 + 4);
    });
    return;
  }

  const target = TEAMS[ts.targetIdx];
  const targetAbbr = target?.abbr ?? '';
  const uSorted = [...(ROSTER_DB_2026[userAbbr]?.players ?? [])].sort((a, b) => b.ovr - a.ovr);
  const tSorted = [...(ROSTER_DB_2026[targetAbbr]?.players ?? [])].sort((a, b) => b.ovr - a.ovr);

  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`TRADE WITH ${target?.city?.toUpperCase() ?? ''} (${targetAbbr})`, CW / 2, 30);

  const sideW = 160;
  const drawSide = (x: number, abbr: string, team: any, roster: any[]) => {
    ctx.fillStyle = team?.primary ?? '#2244aa';
    ctx.fillRect(x, 50, sideW, CH - 110);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(abbr, x + sideW / 2, 70);
    ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('TEAM NEEDS', x + 10, 95);
    const needs = ['QB','RB','WR','TE','LT','CB','S'].filter(pos =>
      roster.filter(p => p.pos === pos && p.ovr >= 75).length < 2).slice(0, 5);
    needs.forEach((n, i) => {
      ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif';
      ctx.fillText(`${i + 1}. ${n}`, x + 10, 112 + i * 14);
    });
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px sans-serif';
    ctx.fillText('ROSTER', x + 10, 200);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`${roster.length} / 53`, x + 10, 218);
  };
  drawSide(pad, userAbbr, TEAMS[userIdx], uSorted);
  drawSide(CW - pad - sideW, targetAbbr, target, tSorted);

  const slotX = pad + sideW + 16;
  const centerW = CW - pad * 2 - sideW * 2 - 32;
  const colW = Math.floor((centerW - 12) / 2);
  const slotH = 28;
  const drawCol = (items: {label: string}[], x: number, color: string, title: string) => {
    ctx.fillStyle = color; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(title, x, 56);
    for (let i = 0; i < 7; i++) {
      const sy = 64 + i * (slotH + 3);
      const item = items[i];
      ctx.fillStyle = item ? '#1a2840' : '#121820';
      ctx.fillRect(x, sy, colW, slotH);
      ctx.strokeStyle = item ? color : '#2a3a50';
      ctx.strokeRect(x + 0.5, sy + 0.5, colW - 1, slotH - 1);
      ctx.fillStyle = item ? '#fff' : '#5a6a80';
      ctx.font = '10px sans-serif';
      ctx.fillText(item?.label ?? '+ ADD', x + 8, sy + 18);
    }
  };
  const offerItems = [
    ...ts.offering.map(i => ({ label: `${uSorted[i]?.pos} ${uSorted[i]?.name} (${uSorted[i]?.ovr})` })),
    ...ts.offerPicks.map(r => ({ label: `${PICK_LABELS[r-1]} Pick` })),
  ];
  const wantItems = [
    ...ts.wanting.map(i => ({ label: `${tSorted[i]?.pos} ${tSorted[i]?.name} (${tSorted[i]?.ovr})` })),
    ...ts.wantPicks.map(r => ({ label: `${PICK_LABELS[r-1]} Pick` })),
  ];
  drawCol(offerItems, slotX, '#40e080', `YOU SEND (${offerItems.length}/7)`);
  drawCol(wantItems, slotX + colW + 12, '#f08080', `YOU GET (${wantItems.length}/7)`);

  const offerVal = assetValue(uSorted, ts.offering, ts.offerPicks, fr, userAbbr);
  const wantVal = assetValue(tSorted, ts.wanting, ts.wantPicks, fr, targetAbbr);
  const delta = offerVal - wantVal;
  const status = delta >= 15 ? 'EXCELLENT' : delta >= -20 ? 'FAIR' : 'UNFAVORABLE';
  const sumY = CH - 38;
  ctx.fillStyle = '#060d18'; ctx.fillRect(0, sumY - 4, CW, 42);
  ctx.fillStyle = delta >= -20 ? '#40e080' : '#f08080';
  ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`OFFER ${offerVal} | WANT ${wantVal} [${status}]`, CW / 2, sumY + 10);

  const canPropose = ts.offering.length + ts.wanting.length + ts.offerPicks.length + ts.wantPicks.length > 0;
  const propW = 140, propX = CW / 2 - propW / 2, propY = sumY + 16;
  ctx.fillStyle = canPropose ? '#d4af37' : '#223048';
  ctx.beginPath(); ctx.roundRect(propX, propY, propW, 22, 4); ctx.fill();
  ctx.fillStyle = canPropose ? '#000' : 'rgba(255,255,255,0.2)';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('PROPOSE TRADE', CW / 2, propY + 15);

  if (ts.selecting) {
    const roster = ts.selecting === 'offer' ? uSorted : tSorted;
    const already = ts.selecting === 'offer' ? ts.offering : ts.wanting;
    const px = CW / 2 - 180, py = 60, pw = 360, ph = CH - 140;
    ctx.fillStyle = 'rgba(5,11,22,0.95)'; ctx.fillRect(0, 0, CW, CH);
    ctx.fillStyle = '#142035'; ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#d4af37'; ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(ts.selecting === 'offer' ? 'YOUR ROSTER' : 'THEIR ROSTER', CW / 2, py + 20);
    const rowH = 22, visible = Math.floor((ph - 40) / rowH);
    const start = Math.max(0, Math.min(ts.scroll, roster.length - visible));
    roster.slice(start, start + visible).forEach((p, i) => {
      const ry = py + 32 + i * rowH;
      const taken = already.includes(start + i);
      ctx.fillStyle = taken ? 'rgba(255,255,255,0.05)' : i % 2 ? 'transparent' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(px + 4, ry, pw - 8, rowH);
      ctx.fillStyle = taken ? '#5a6a80' : '#fff';
      ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`${p.pos}  ${p.name}`, px + 12, ry + 15);
      ctx.fillStyle = p.ovr >= 90 ? '#7ef0a0' : p.ovr >= 78 ? '#FFE500' : '#fff';
      ctx.textAlign = 'right';
      ctx.fillText(String(p.ovr), px + pw - 12, ry + 15);
    });
    ctx.fillStyle = '#d4af37'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('▲', px + pw - 20, py + 16);
    ctx.fillText('▼', px + pw - 20, py + ph - 8);
  }

  if (ts.result) {
    ctx.fillStyle = 'rgba(5,11,22,0.92)'; ctx.fillRect(0, 0, CW, CH);
    const ok = ts.result === 'accepted';
    ctx.fillStyle = ok ? '#40e080' : '#f06060';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(ok ? 'TRADE APPROVED' : 'TRADE DECLINED', CW / 2, CH / 2);
  }
}

export function handleTradeClick(mx: number, my: number, CW: number, CH: number, fr: FranchiseState, ts: TradeState): 'back' | 'hub' | null {
  const userIdx = fr.userTeamIdx;
  const isMobile = CW < 768;
  const pad = isMobile ? 8 : 16;
  if (mx > pad && mx < pad + 85 && my > 12 && my < 38) {
    if (ts.step === 1) { Object.assign(ts, createTradeState()); return null; }
    return 'hub';
  }
  if (ts.result) return null;
  if (ts.step === 0) {
    const cols = isMobile ? 4 : 8;
    const gap = 6;
    const tw = Math.floor((CW - pad * 2 - gap * (cols - 1)) / cols);
    const th = isMobile ? 32 : 38;
    for (let i = 0; i < TEAMS.length; i++) {
      if (i === userIdx) continue;
      const col = i % cols, row = Math.floor(i / cols);
      const bx = pad + col * (tw + gap), by = 56 + row * (th + gap);
      if (mx > bx && mx < bx + tw && my > by && my < by + th) {
        ts.targetIdx = i; ts.step = 1;
        ts.offering = []; ts.wanting = []; ts.offerPicks = []; ts.wantPicks = [];
        return null;
      }
    }
    return null;
  }
  const userAbbr = TEAMS[userIdx]?.abbr ?? '';
  const targetAbbr = TEAMS[ts.targetIdx]?.abbr ?? '';
  const uSorted = [...(ROSTER_DB_2026[userAbbr]?.players ?? [])].sort((a, b) => b.ovr - a.ovr);
  const tSorted = [...(ROSTER_DB_2026[targetAbbr]?.players ?? [])].sort((a, b) => b.ovr - a.ovr);
  const sideW = 160;
  const slotX = pad + sideW + 16;
  const centerW = CW - pad * 2 - sideW * 2 - 32;
  const colW = Math.floor((centerW - 12) / 2);
  const slotH = 28;

  if (ts.selecting) {
    const roster = ts.selecting === 'offer' ? uSorted : tSorted;
    const list = ts.selecting === 'offer' ? ts.offering : ts.wanting;
    const px = CW / 2 - 180, py = 60, pw = 360, ph = CH - 140;
    const rowH = 22, visible = Math.floor((ph - 40) / rowH);
    const start = Math.max(0, Math.min(ts.scroll, roster.length - visible));
    if (mx > px + pw - 30 && mx < px + pw && my > py && my < py + 24) { ts.scroll = Math.max(0, ts.scroll - 1); return null; }
    if (mx > px + pw - 30 && mx < px + pw && my > py + ph - 24 && my < py + ph) { ts.scroll = Math.min(roster.length - visible, ts.scroll + 1); return null; }
    if (mx > px && mx < px + pw && my > py + 32 && my < py + 32 + visible * rowH) {
      const i = start + Math.floor((my - py - 32) / rowH);
      if (i >= 0 && i < roster.length && !list.includes(i) && list.length + (ts.selecting === 'offer' ? ts.offerPicks : ts.wantPicks).length < 7) list.push(i);
      ts.selecting = null;
      return null;
    }
    if (mx < px || mx > px + pw || my < py || my > py + ph) { ts.selecting = null; return null; }
    return null;
  }

  const handleCol = (items: number[], picks: number[], x: number, isOffer: boolean) => {
    for (let i = 0; i < 7; i++) {
      const sy = 64 + i * (slotH + 3);
      if (mx > x && mx < x + colW && my > sy && my < sy + slotH) {
        const total = items.length + picks.length;
        if (i < items.length) items.splice(i, 1);
        else if (i < total) picks.splice(i - items.length, 1);
        else if (total < 7) { ts.selecting = isOffer ? 'offer' : 'want'; ts.scroll = 0; }
        return true;
      }
    }
    return false;
  };
  if (handleCol(ts.offering, ts.offerPicks, slotX, true)) return null;
  if (handleCol(ts.wanting, ts.wantPicks, slotX + colW + 12, false)) return null;

  const propW = 140, propX = CW / 2 - propW / 2, propY = CH - 38;
  if (mx > propX && mx < propX + propW && my > propY && my < propY + 22) {
    if (!ts.offering.length && !ts.offerPicks.length) return null;
    if (!ts.wanting.length && !ts.wantPicks.length) return null;
    const delta = assetValue(uSorted, ts.offering, ts.offerPicks, fr, userAbbr) - assetValue(tSorted, ts.wanting, ts.wantPicks, fr, targetAbbr);
    const accepted = delta >= -20 && Math.random() < 0.8 + delta * 0.004;
    if (accepted) executeTrade(fr, userAbbr, targetAbbr, uSorted, tSorted, ts);
    ts.result = accepted ? 'accepted' : 'rejected';
    ts.resultTimer = 2.5;
  }
  return null;
}

function executeTrade(fr: FranchiseState, userAbbr: string, targetAbbr: string, uSorted: any[], tSorted: any[], ts: TradeState) {
  const fromDB = ROSTER_DB_2026[userAbbr], toDB = ROSTER_DB_2026[targetAbbr];
  if (!fromDB || !toDB) return;
  const move = (src: any[], dst: any[], sorted: any[], indices: number[], from: string, to: string) => {
    for (const i of [...indices].sort((a, b) => b - a)) {
      const p = sorted[i]; if (!p) continue;
      const ri = src.findIndex((x: any) => x.num === p.num && x.pos === p.pos && x.name === p.name);
      if (ri >= 0) {
        const [removed] = src.splice(ri, 1);
        if (removed) {
          dst.push(removed);
          if (!fr.completedTrades) fr.completedTrades = [];
          fr.completedTrades.push({ fromAbbr: from, toAbbr: to, playerNum: removed.num, playerPos: removed.pos, playerName: removed.name, playerOvr: removed.ovr });
        }
      }
    }
  };
  move(fromDB.players, toDB.players, uSorted, ts.offering, userAbbr, targetAbbr);
  move(toDB.players, fromDB.players, tSorted, ts.wanting, targetAbbr, userAbbr);
  if (!fr.draftPicksOwed) fr.draftPicksOwed = [];
  for (const r of ts.offerPicks) fr.draftPicksOwed.push({ fromAbbr: userAbbr, toAbbr: targetAbbr, round: r as 1|2|3|4|5|6|7, season: fr.season });
  for (const r of ts.wantPicks) fr.draftPicksOwed.push({ fromAbbr: targetAbbr, toAbbr: userAbbr, round: r as 1|2|3|4|5|6|7, season: fr.season });
  fr.depthChartOrder = undefined;
  saveFranchise(fr);
}

export function drawTradeMenu(ctx: CanvasRenderingContext2D, CW: number, CH: number, fr?: FranchiseState) {
  ctx.fillStyle = '#0a1424'; ctx.fillRect(0, 0, CW, CH);
  ctx.fillStyle = '#1e2d4a'; ctx.beginPath(); ctx.roundRect(14, 12, 85, 26, 6); ctx.fill();
  ctx.fillStyle = '#aac8ff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('◄ BACK', 56, 29);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif';
  ctx.fillText('TRADE CENTER', CW / 2, 50);
  if (fr) {
    const team = TEAMS[fr.userTeamIdx];
    const st = computeStandings(fr).find(s => s.teamIdx === fr.userTeamIdx);
    const roster = ROSTER_DB_2026[team?.abbr ?? '']?.players ?? [];
    const ovr = roster.length ? Math.round(roster.reduce((a, p) => a + p.ovr, 0) / roster.length) : 0;
    ctx.font = '12px sans-serif'; ctx.fillStyle = '#d4af37';
    ctx.fillText(`${team?.abbr ?? ''}  ${st?.wins ?? 0}-${st?.losses ?? 0}  OVR ${ovr}`, CW / 2, 75);
  }
  const opts = ['PROPOSE TRADE', 'SET TRADE BLOCK', 'VIEW LEAGUE BLOCK', 'TRADE RUMORS'];
  opts.forEach((o, i) => {
    const y = 110 + i * 55;
    ctx.fillStyle = '#1e2d4a'; ctx.beginPath(); ctx.roundRect(CW / 2 - 140, y, 280, 46, 6); ctx.fill();
    ctx.strokeStyle = '#d4af37'; ctx.strokeRect(CW / 2 - 139.5, y + 0.5, 279, 45);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
    ctx.fillText(o, CW / 2, y + 28);
  });
}

export function drawTradeBlock(ctx: CanvasRenderingContext2D, CW: number, CH: number, fr: FranchiseState) {
  const team = TEAMS[fr.userTeamIdx];
  const roster = ROSTER_DB_2026[team.abbr]?.players ?? [];
  ctx.fillStyle = '#0a1424'; ctx.fillRect(0, 0, CW, CH);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('TRADE BLOCK', CW / 2, 40);
  ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
  const block = fr.tradeBlock ?? [];
  roster.slice(0, 12).forEach((p, i) => {
    const y = 70 + i * 28;
    const on = block.includes(`${p.num}|${p.pos}`);
    ctx.fillStyle = on ? '#2a5a3a' : '#142035';
    ctx.fillRect(40, y, CW - 80, 24);
    ctx.fillStyle = '#fff';
    ctx.fillText(`${p.pos} ${p.name} (${p.ovr})`, 50, y + 16);
    ctx.fillStyle = on ? '#40e080' : '#5a6a80';
    ctx.fillText(on ? 'ON BLOCK' : 'ADD', CW - 100, y + 16);
  });
}

export function handleTradeBlockClick(mx: number, my: number, CW: number, fr: FranchiseState): boolean {
  const roster = ROSTER_DB_2026[TEAMS[fr.userTeamIdx].abbr]?.players ?? [];
  if (!fr.tradeBlock) fr.tradeBlock = [];
  for (let i = 0; i < Math.min(12, roster.length); i++) {
    const y = 70 + i * 28;
    if (mx > 40 && mx < CW - 40 && my > y && my < y + 24) {
      const p = roster[i];
      const key = `${p.num}|${p.pos}`;
      const idx = fr.tradeBlock.indexOf(key);
      if (idx >= 0) fr.tradeBlock.splice(idx, 1);
      else fr.tradeBlock.push(key);
      saveFranchise(fr);
      return true;
    }
  }
  return false;
}
