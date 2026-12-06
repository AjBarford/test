
/**
 * Franchise Hub — responsive 2D pixel-art franchise dashboard.
 * GameEngine calls hubRects() for hitboxes and drawFranchiseHub() to render.
 */

export type HubTab = 'home' | 'frontoffice' | 'team' | 'league' | 'owner';

export interface HubRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}


export interface HubView {
  teamName: string;
  abbr: string;
  primary: string;
  secondary: string;
  textColor: string;
  season: number;
  weekLabel: string;
  dateLabel: string;
  wins: number;
  losses: number;
  cap: number;
  coins: number;
  oppAbbr?: string;
  oppName?: string;
  oppPrimary?: string;
  role?: string;
  morale?: number;
  oppWins?: number;
  oppLosses?: number;
  stadium?: string;
  standings: { abbr: string; wins: number; losses: number; mine: boolean }[];
  news: string[];
  tab: HubTab;
  hovered?: string | null;

  isPixelBowlComplete?: boolean;
  isChampion?: boolean;
  seasonComplete?: boolean;
  madePlayoffs?: boolean;
  offseasonStep?: 'awards' | 'retirements' | 'free_agency' | 'draft' | 'roster_cuts' | 'training_camp' | 'done';
  offseasonStepLabel?: string;
  offseasonNextLabel?: string;
  statusMessage?: string;
  divisionName?: string;
  playerLeaders?: HubPlayerLeader[];

  // Optional franchise context.
  playoffStatus?: 'pending' | 'clinched' | 'in_playoffs' | 'eliminated';
  tradeDeadlinePassed?: boolean;
  pinnedAction?: string;
}

export interface HubPlayerLeader {
  label: string;
  name: string;
  value: number;
  pos?: string;
}

const ACTIONS = [
  { id: 'play', label: 'PLAY GAME' },
  { id: 'sim', label: 'SIM WEEK' },
  { id: 'practice', label: 'PRACTICE' },
];

// Keep the home screen focused: four shortcuts maximum.
const SHORTS = [
  { id: 'depthchart', label: 'DEPTH CHART' },
  { id: 'trades', label: 'TRADE CENTER' },
  { id: 'schedule', label: 'SCHEDULE' },
  { id: 'news', label: 'NEWS CENTER' },
];

function getHomeShortcuts(v: HubView) {
  let shortcuts = SHORTS.filter(
    item => !(item.id === 'trades' && v.tradeDeadlinePassed),
  );

  // A pinned shortcut moves to the front without adding another button.
  if (v.pinnedAction) {
    const pinned = [
      ...SHORTS,
      { id: 'roster', label: 'TEAM ROSTER' },
      { id: 'scouting', label: 'SCOUTING' },
      { id: 'staff', label: 'COACHING STAFF' },
      { id: 'training', label: 'PLAYER TRAINING' },
    ].find(item => item.id === v.pinnedAction);

    if (pinned) {
      shortcuts = [
        pinned,
        ...shortcuts.filter(item => item.id !== pinned.id),
      ].slice(0, 4);
    }
  }

  return shortcuts.slice(0, 4);
}

const TAB_ACTIONS: Record<
  Exclude<HubTab, 'home'>,
  { id: string; label: string }[]
> = {
  frontoffice: [
    { id: 'freeagency', label: 'FREE AGENCY' },
    { id: 'trades', label: 'TRADE CENTER' },
    { id: 'draft', label: 'ROOKIE DRAFT' },
    { id: 'scouting', label: 'SCOUTING REPORTS' },
    { id: 'contracts', label: 'CONTRACTS' },
    { id: 'staff', label: 'COACHING STAFF' },
  ],
  team: [
    { id: 'roster', label: 'TEAM ROSTER' },
    { id: 'depthchart', label: 'DEPTH CHART' },
    { id: 'training', label: 'PLAYER TRAINING' },
    { id: 'injured_list', label: 'INJURY REPORT' },
    { id: 'playerdev', label: 'PLAYER DEVELOPMENT' },
    { id: 'teamstats', label: 'TEAM STATISTICS' },
  ],
  league: [
    { id: 'standings', label: 'DIVISION RACE' },
    { id: 'schedule', label: 'LEAGUE SCHEDULE' },
    { id: 'stats', label: 'LEAGUE LEADERS' },
    { id: 'news', label: 'LEAGUE NEWS' },
    { id: 'awards', label: 'AWARDS WATCH' },
    { id: 'records', label: 'LEAGUE RECORDS' },
  ],
  owner: [
    { id: 'finances', label: 'TEAM FINANCES' },
    { id: 'stadium', label: 'STADIUM UPGRADES' },
    { id: 'promotions', label: 'FAN PROMOTIONS' },
    { id: 'tickets', label: 'TICKET PRICES' },
    { id: 'facilities', label: 'TRAINING FACILITIES' },
    { id: 'staff', label: 'STAFF MANAGEMENT' },
  ],
};

const COLORS = {
  background: '#080e16',
  panel: '#111b29',
  panelAlt: '#172437',
  border: '#34465d',
  muted: '#91a1b5',
  white: '#f3f6fc',
  green: '#65df91',
  red: '#f07878',
  gold: '#f0c65a',
  blue: '#6bb9ff',
};

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

function isNarrow(W: number) {
  return W < 680;
}

function getTabs(role?: string): HubTab[] {
  return role === 'owner'
    ? ['home', 'frontoffice', 'team', 'league', 'owner']
    : ['home', 'frontoffice', 'team', 'league'];
}

function getTabLabels(role?: string) {
  return role === 'owner'
    ? ['HOME', 'FRONT OFFICE', 'TEAM', 'LEAGUE', 'OWNER']
    : ['HOME', 'FRONT OFFICE', 'TEAM', 'LEAGUE'];
}


function getHomeLayout(W: number, H: number) {
  const narrow = isNarrow(W);
  const pad = narrow ? 12 : 16;
  const top = 96;
  const gap = narrow ? 8 : 12;
  const footerTop = H - 68;
  const available = Math.max(120, footerTop - top - 8);
  const contentW = Math.max(1, W - pad * 2);

  if (narrow) {
    const usable = Math.max(96, available - gap * 2);

    const mainH = Math.floor(usable * 0.40);
    const standingsH = Math.floor(usable * 0.34);
    const shortcutsH = Math.max(
      48,
      usable - mainH - standingsH,
    );

    return {
      narrow,
      compact: available < 360,
      main: {
        x: pad,
        y: top,
        w: contentW,
        h: mainH,
      },
      standings: {
        x: pad,
        y: top + mainH + gap,
        w: contentW,
        h: standingsH,
      },
      shortcuts: {
        x: pad,
        y: top + mainH + gap + standingsH + gap,
        w: contentW,
        h: shortcutsH,
      },
    };
  }

  const mainW = Math.floor((contentW - gap) * 0.54);
  const sideW = contentW - mainW - gap;

  const shortcutsMinH = 96;
  const topH = Math.max(
    150,
    Math.min(270, available - gap - shortcutsMinH, available * 0.66),
  );

  const shortcutsH = Math.max(64, available - topH - gap);

  return {
    narrow,
    compact: available < 250,
    main: {
      x: pad,
      y: top,
      w: mainW,
      h: topH,
    },
    standings: {
      x: pad + mainW + gap,
      y: top,
      w: sideW,
      h: topH,
    },
    shortcuts: {
      x: pad,
      y: top + topH + gap,
      w: contentW,
      h: shortcutsH,
    },
  };
}

/**
 * Returns the main dashboard actions based on franchise progress.
 * Existing action IDs are preserved for GameEngine compatibility.
 */
function getHomeActions(v: HubView) {
  // Championship/season completed: switch to offseason.
  if (v.isPixelBowlComplete || v.seasonComplete) {
    return [
      {
        id: 'offseason_next',
        label: v.offseasonStep === 'done'
          ? 'START NEXT SEASON'
          : v.offseasonStep
            ? `NEXT: ${v.offseasonNextLabel || 'OFFSEASON'}`
            : 'ENTER OFFSEASON',
        color: '#d4a017',
      },
    ];
  }

  const hasOpponent = Boolean(v.oppAbbr);

  const actions = [
    {
      id: 'play',
      label: 'PLAY GAME',
      color: '#d4a017',
    },
    {
      id: 'sim',
      label: hasOpponent ? 'SIM WEEK' : 'ADVANCE WEEK',
      color: '#2c5282',
    },
    {
      id: 'practice',
      label: 'PLAYER TRAINING',
      color: '#276749',
    },
  ];

  // Don't offer Play Game when the team has no opponent.
  return hasOpponent
    ? actions
    : actions.filter(action => action.id !== 'play');
}


function getNavigationLayout(W: number, role?: string) {
  const narrow = isNarrow(W);
  const tabs = getTabs(role);
  const pad = narrow ? 12 : 16;
  const gap = narrow ? 3 : 5;
  const y = 52;
  const h = 32;
  const w = (W - pad * 2 - gap * (tabs.length - 1)) / tabs.length;

  return { tabs, pad, gap, y, h, w };
}

export function hubRects(
  W: number,
  H: number,
  tab: HubTab = 'home',
  isOwner = false,
  view?: HubView,
): HubRect[] {
  const rects: HubRect[] = [];
  const width = Math.max(320, W);
  const height = Math.max(400, H);
  const narrow = isNarrow(width);
  const role = isOwner ? 'owner' : undefined;

  const add = (
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
  ) => {
    const left = Math.max(0, x);
    const top = Math.max(0, y);
    const right = Math.min(width, x + w);
    const bottom = Math.min(height, y + h);

    if (right > left && bottom > top) {
      rects.push({
        id,
        x: left,
        y: top,
        w: right - left,
        h: bottom - top,
      });
    }
  };

  // Navigation hitboxes use the same layout as drawNavigation().
  const nav = getNavigationLayout(width, role);

  nav.tabs.forEach((id, i) => {
    add(
      `tab_${id === 'frontoffice' ? 'front' : id}`,
      nav.pad + i * (nav.w + nav.gap),
      nav.y,
      nav.w,
      nav.h,
    );
  });

  add('exit', width - 66, 7, 54, 32);

  if (tab === 'home') {
    const layout = getHomeLayout(width, height);
    const safeView = view ?? {
      teamName: '',
      abbr: '',
      primary: '#234',
      secondary: '#fff',
      textColor: '#fff',
      season: 1,
      weekLabel: '',
      dateLabel: '',
      wins: 0,
      losses: 0,
      cap: 0,
      coins: 0,
      standings: [],
      news: [],
      tab: 'home' as HubTab,
    };

    const actions = getHomeActions(safeView);
    const buttonGap = narrow ? 6 : 8;
    const buttonY = layout.main.y + layout.main.h - 46;
    const buttonH = 36;
    const buttonW = Math.max(
      1,
      (layout.main.w - 24 - buttonGap * (actions.length - 1)) /
        Math.max(1, actions.length),
    );

    actions.forEach((action, i) => {
      add(
        action.id,
        layout.main.x + 12 + i * (buttonW + buttonGap),
        buttonY,
        buttonW,
        buttonH,
      );
    });

    const shortcuts = getHomeShortcuts(safeView);
    const cols = narrow ? 2 : 4;
    const shortcutGap = 8;
    const cellW =
      (layout.shortcuts.w - 24 - shortcutGap * (cols - 1)) / cols;
    const cellH = 40;
    const startY = layout.shortcuts.y + 30;

    shortcuts.forEach((shortcut, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);

      add(
        shortcut.id,
        layout.shortcuts.x + 12 + col * (cellW + shortcutGap),
        startY + row * (cellH + 6),
        cellW,
        cellH,
      );
    });

    return rects;
  }

  const items = TAB_ACTIONS[tab] ?? [];
  const cols = narrow ? 1 : 2;
  const panelPad = narrow ? 16 : 28;
  const itemGap = narrow ? 8 : 12;
  const itemW =
    (width - panelPad * 2 - itemGap * (cols - 1)) / cols;
  const itemH = narrow ? 48 : 54;
  const startY = narrow ? 126 : 142;
  const rowGap = 10;

  items.forEach((item, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);

    add(
      item.id,
      panelPad + col * (itemW + itemGap),
      startY + row * (itemH + rowGap),
      itemW,
      itemH,
    );
  });

  return rects;
}

function pixelPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, w, 3);
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size = 11,
  color = COLORS.white,
  align: CanvasTextAlign = 'left',
  bold = false,
) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px "Courier New", monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

function drawButton(
  ctx: CanvasRenderingContext2D,
  rect: HubRect,
  label: string,
  accent: string,
  hovered: boolean,
  primary = false,
) {
  ctx.fillStyle = hovered ? accent : primary ? '#1c3a5c' : '#162433';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  if (hovered) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  }
  ctx.fillStyle = hovered ? '#fff' : accent;
  ctx.fillRect(rect.x, rect.y, 3, rect.h);
  ctx.strokeStyle = hovered ? '#fff' : COLORS.border;
  ctx.lineWidth = hovered ? 2 : 1;
  ctx.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1);
  drawText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 4, rect.w < 130 ? 10 : 11, '#fff', 'center', true);
}

function findRect(rects: HubRect[], id: string) {
  return rects.find((r) => r.id === id);
}

/** Main franchise hub renderer. */
export function drawFranchiseHub(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  v: HubView,
) {
  const safeW = Math.max(320, W);
  const safeH = Math.max(400, H);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, safeW, safeH);

  // Subtle pixel grid.
  ctx.fillStyle = '#0d1723';
  for (let x = 0; x < safeW; x += 24) {
    ctx.fillRect(x, 44, 1, safeH - 44);
  }
  for (let y = 44; y < safeH; y += 24) {
    ctx.fillRect(0, y, safeW, 1);
  }

  drawHeader(ctx, safeW, v);
  drawNavigation(ctx, safeW, v);

  const rects = hubRects(safeW, safeH, v.tab, v.role === 'owner', v);

  if (v.tab === 'home') {
    drawHome(ctx, safeW, safeH, v, rects);
  } else {
    drawTabPanel(ctx, safeW, safeH, v, rects);
  }

  drawNewsTicker(ctx, safeW, safeH, v);
  ctx.restore();
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  W: number,
  v: HubView,
) {
  ctx.fillStyle = '#101a28';
  ctx.fillRect(0, 0, W, 44);
  ctx.fillStyle = v.primary;
  ctx.fillRect(0, 0, 5, 44);
  ctx.fillStyle = v.secondary;
  ctx.fillRect(0, 42, W, 2);

  const narrow = isNarrow(W);
  drawText(
    ctx,
    (v.teamName || 'MY TEAM').toUpperCase().slice(0, narrow ? 15 : 22),
    14,
    19,
    narrow ? 12 : 15,
    COLORS.white,
    'left',
    true,
  );

  drawText(
    ctx,
    `S${v.season}  ${v.wins}-${v.losses}`,
    14,
    35,
    9,
    COLORS.muted,
  );

  if (!narrow) {
    drawText(ctx, `CAP $${v.cap}M`, W * 0.49, 27, 10, COLORS.green);
    drawText(
      ctx,
      `COINS ${Number(v.coins || 0).toLocaleString()}`,
      W * 0.68,
      27,
      10,
      v.secondary,
    );
  } else {
    drawText(
      ctx,
      `${v.coins} COINS`,
      W - 76,
      27,
      8,
      v.secondary,
      'right',
    );
  }

  const exit = { x: W - 66, y: 7, w: 54, h: 32 };
  ctx.fillStyle = '#632b36';
  ctx.fillRect(exit.x, exit.y, exit.w, exit.h);
  ctx.strokeStyle = '#e47b83';
  ctx.strokeRect(exit.x + 0.5, exit.y + 0.5, exit.w - 1, exit.h - 1);
  drawText(ctx, 'EXIT', exit.x + exit.w / 2, 27, 10, '#fff', 'center', true);
}


function drawNavigation(
  ctx: CanvasRenderingContext2D,
  W: number,
  v: HubView,
) {
  const nav = getNavigationLayout(W, v.role);
  const labels = getTabLabels(v.role);

  nav.tabs.forEach((tab, i) => {
    const x = nav.pad + i * (nav.w + nav.gap);
    const active = v.tab === tab;

    ctx.fillStyle = active ? '#203a57' : '#152235';
    ctx.fillRect(x, nav.y, nav.w, nav.h);

    if (active) {
      ctx.fillStyle = v.secondary;
      ctx.fillRect(x, nav.y, nav.w, 3);
      ctx.fillRect(x, nav.y + nav.h - 3, nav.w, 3);
    }

    ctx.strokeStyle = active ? v.secondary : COLORS.border;
    ctx.strokeRect(x + 0.5, nav.y + 0.5, nav.w - 1, nav.h - 1);

    drawText(
      ctx,
      labels[i],
      x + nav.w / 2,
      nav.y + 21,
      nav.w < 80 ? 8 : 10,
      active ? '#ffffff' : '#c0ccdc',
      'center',
      active,
    );
  });
}

function drawHome(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  v: HubView,
  rects: HubRect[],
) {
  const layout = getHomeLayout(W, H);
  drawMainDashboard(ctx, layout.main, v, rects);
  drawStandings(ctx, layout.standings, v);
  drawShortcuts(ctx, layout.shortcuts, v, rects);
}


function drawMainDashboard(
  ctx: CanvasRenderingContext2D,
  r: { x: number; y: number; w: number; h: number },
  v: HubView,
  rects: HubRect[],
) {
  pixelPanel(ctx, r.x, r.y, r.w, r.h, v.primary);

  const center = r.x + r.w / 2;
  const narrow = r.w < 440;
  const compact = r.h < 210;
  const postseasonComplete = !!v.isPixelBowlComplete;
  const seasonMissedPlayoffs =
    !!v.seasonComplete && !v.madePlayoffs && !postseasonComplete;

  const textY = (offset: number) => r.y + offset;

  // Small status strip at the top of the dashboard.
  const status =
    postseasonComplete
      ? v.isChampion ? 'PIXEL BOWL CHAMPIONS' : 'SEASON COMPLETE'
      : seasonMissedPlayoffs
        ? 'SEASON ELIMINATED'
        : v.playoffStatus === 'clinched'
          ? 'PLAYOFFS CLINCHED'
          : v.playoffStatus === 'in_playoffs'
            ? 'PLAYOFFS UNDERWAY'
            : v.playoffStatus === 'eliminated'
              ? 'PLAYOFFS ELIMINATED'
              : 'PLAYOFF STATUS: PENDING';

  const statusColor =
    status.includes('CHAMPIONS') || status.includes('CLINCHED')
      ? COLORS.green
      : status.includes('ELIMINATED') || status.includes('COMPLETE')
        ? COLORS.gold
        : COLORS.blue;

  ctx.fillStyle = '#17283c';
  ctx.fillRect(r.x + 10, r.y + 9, r.w - 20, 22);

  ctx.fillStyle = statusColor;
  ctx.fillRect(r.x + 10, r.y + 9, 3, 22);

  drawText(
    ctx,
    status,
    r.x + 20,
    textY(24),
    narrow ? 8 : 9,
    statusColor,
    'left',
    true,
  );

  // Season-complete dashboard.
  if (postseasonComplete || seasonMissedPlayoffs) {
    const title = postseasonComplete
      ? v.isChampion ? 'PIXEL BOWL WINNERS!' : 'SEASON COMPLETE'
      : 'SEASON REVIEW';

    drawText(
      ctx,
      title,
      center,
      textY(compact ? 57 : 70),
      narrow ? 13 : 16,
      postseasonComplete && v.isChampion ? COLORS.gold : COLORS.white,
      'center',
      true,
    );

    drawText(
      ctx,
      postseasonComplete
        ? v.isChampion
          ? 'YOU ARE THE CHAMPIONS.'
          : 'YOUR SEASON HAS COME TO AN END.'
        : 'YOUR TEAM DID NOT REACH THE PLAYOFFS.',
      center,
      textY(compact ? 78 : 94),
      narrow ? 8 : 10,
      postseasonComplete && v.isChampion ? COLORS.green : COLORS.muted,
      'center',
      true,
    );

    drawText(
      ctx,
      (v.statusMessage ||
        v.offseasonStepLabel ||
        'Review your roster and prepare for next season.').toUpperCase().slice(0, 58),
      center,
      textY(compact ? 96 : 116),
      8,
      COLORS.muted,
      'center',
    );
  } else {
    // Regular season / playoff matchup.
    drawText(
      ctx,
      (v.weekLabel || 'FRANCHISE DASHBOARD').toUpperCase(),
      center,
      textY(compact ? 52 : 59),
      narrow ? 12 : 15,
      COLORS.white,
      'center',
      true,
    );

    drawText(
      ctx,
      v.dateLabel || '',
      center,
      textY(compact ? 67 : 77),
      9,
      COLORS.muted,
      'center',
    );

    if (v.stadium && !compact) {
      drawText(
        ctx,
        v.stadium.toUpperCase().slice(0, 32),
        center,
        textY(94),
        8,
        COLORS.gold,
        'center',
      );
    }

    const badgeSize = Math.max(
      30,
      Math.min(narrow ? 40 : 48, r.w * 0.13),
    );

    const matchupY = textY(
      compact ? 83 : v.stadium ? 112 : 99,
    );

    const leftCenter = r.x + r.w * 0.25;
    const rightCenter = r.x + r.w * 0.75;

    // Your team.
    drawTeamBadge(
      ctx,
      leftCenter - badgeSize / 2,
      matchupY,
      badgeSize,
      v.primary,
      v.secondary,
      v.textColor,
      v.abbr,
    );

    // Opponent.
    if (v.oppAbbr) {
      drawTeamBadge(
        ctx,
        rightCenter - badgeSize / 2,
        matchupY,
        badgeSize,
        v.oppPrimary || '#334455',
        v.secondary,
        '#ffffff',
        v.oppAbbr,
      );
    }

    drawText(
      ctx,
      'VS',
      center,
      matchupY + badgeSize / 2 + 5,
      narrow ? 12 : 16,
      v.secondary,
      'center',
      true,
    );

    const teamNameY = matchupY + badgeSize + 15;

    drawText(
      ctx,
      (v.teamName || 'YOUR TEAM').toUpperCase().slice(0, narrow ? 12 : 17),
      leftCenter,
      teamNameY,
      narrow ? 8 : 10,
      COLORS.white,
      'center',
      true,
    );

    drawText(
      ctx,
      `${v.wins}-${v.losses}`,
      leftCenter,
      teamNameY + 14,
      9,
      COLORS.green,
      'center',
      true,
    );

    if (v.oppAbbr) {
      drawText(
        ctx,
        (v.oppName || v.oppAbbr).toUpperCase().slice(0, narrow ? 12 : 17),
        rightCenter,
        teamNameY,
        narrow ? 8 : 10,
        COLORS.white,
        'center',
        true,
      );

      drawText(
        ctx,
        `${v.oppWins ?? 0}-${v.oppLosses ?? 0}`,
        rightCenter,
        teamNameY + 14,
        9,
        COLORS.muted,
        'center',
        true,
      );
    } else {
      drawText(
        ctx,
        'BYE WEEK',
        rightCenter,
        teamNameY,
        10,
        COLORS.gold,
        'center',
        true,
      );
    }

    // Team morale / game status.
    if (v.morale !== undefined && !compact) {
      const morale = clamp(v.morale, 0, 100);
      const moraleColor =
        morale >= 70 ? COLORS.green
          : morale >= 45 ? COLORS.gold
            : COLORS.red;

      drawText(
        ctx,
        `MORALE ${morale}`,
        leftCenter,
        teamNameY + 28,
        8,
        moraleColor,
        'center',
      );
    }
  }

  // Main actions: draw the exact rectangles generated by hubRects().
  // This keeps visible buttons and clickable areas aligned.
  const actions = getHomeActions(v);

  actions.forEach(action => {
    const rect = findRect(rects, action.id);
    if (!rect) return;

    drawButton(
      ctx,
      rect,
      action.label,
      action.id === 'offseason_next'
        ? COLORS.green
        : action.id === 'practice'
          ? COLORS.blue
          : v.secondary,
      v.hovered === action.id,
      true,
    );
  });
}

function drawTeamBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  primary: string,
  secondary: string,
  textColor: string,
  abbr: string,
) {
  ctx.fillStyle = '#050a10';
  ctx.fillRect(x - 3, y - 3, size + 6, size + 6);
  ctx.fillStyle = primary;
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = secondary;
  ctx.fillRect(x, y, size, 4);
  drawText(ctx, (abbr || 'TEAM').slice(0, 4), x + size / 2, y + size / 2 + 5, 10, textColor || '#fff', 'center', true);
}

function drawStandings(
  ctx: CanvasRenderingContext2D,
  r: { x: number; y: number; w: number; h: number },
  v: HubView,
) {
  pixelPanel(ctx, r.x, r.y, r.w, r.h, v.secondary);

  const pad = 14;
  const narrowPanel = r.w < 380;
  const compact = r.h < 230;

  drawText(
    ctx,
    (v.divisionName || 'DIVISION RACE').toUpperCase(),
    r.x + pad,
    r.y + 23,
    narrowPanel ? 10 : 12,
    v.secondary,
    'left',
    true,
  );

  const status = v.playoffStatus === 'clinched'
    ? 'PLAYOFFS CLINCHED'
    : v.playoffStatus === 'in_playoffs'
      ? 'IN PLAYOFFS'
      : v.playoffStatus === 'eliminated'
        ? 'ELIMINATED'
        : v.playoffStatus === 'pending'
          ? 'PLAYOFF STATUS: PENDING'
          : v.madePlayoffs
            ? 'PLAYOFFS CLINCHED'
            : 'PLAYOFF RACE';

  const statusColor =
    status.includes('CLINCHED') || status === 'IN PLAYOFFS'
      ? COLORS.green
      : status === 'ELIMINATED'
        ? COLORS.red
        : COLORS.gold;

  drawText(
    ctx,
    status,
    r.x + r.w - pad,
    r.y + 23,
    narrowPanel ? 7 : 8,
    statusColor,
    'right',
    true,
  );

  const rowStart = r.y + 51;
  const rowH = compact ? 15 : 18;
  const teams = (v.standings || []).slice(0, 4);

  drawText(ctx, 'TEAM', r.x + pad, rowStart - 8, 8, COLORS.muted);
  drawText(
    ctx,
    'W-L',
    r.x + r.w - pad,
    rowStart - 8,
    8,
    COLORS.muted,
    'right',
  );

  teams.forEach((team, i) => {
    const y = rowStart + i * rowH;

    if (team.mine) {
      ctx.fillStyle = '#294a6b';
      ctx.fillRect(r.x + 8, y - 11, r.w - 16, rowH);
      ctx.fillStyle = v.secondary;
      ctx.fillRect(r.x + 8, y - 11, 3, rowH);
    }

    drawText(
      ctx,
      `${i + 1}. ${team.abbr}${team.mine ? '  YOUR TEAM' : ''}`,
      r.x + pad,
      y,
      narrowPanel ? 8 : 9,
      team.mine ? '#ffffff' : '#cbd5e1',
      'left',
      !!team.mine,
    );

    drawText(
      ctx,
      `${team.wins}-${team.losses}`,
      r.x + r.w - pad,
      y,
      9,
      team.mine ? COLORS.green : COLORS.muted,
      'right',
      !!team.mine,
    );
  });

  const dividerY = rowStart + 4 * rowH + 2;

  ctx.fillStyle = COLORS.border;
  ctx.fillRect(r.x + pad, dividerY, r.w - pad * 2, 1);

  drawText(
    ctx,
    'YOUR TEAM LEADERS',
    r.x + pad,
    dividerY + 17,
    9,
    v.secondary,
    'left',
    true,
  );

  const leaders = (v.playerLeaders || []).slice(0, 3);
  const leaderStart = dividerY + 34;
  const leaderGap = compact ? 13 : 16;

  leaders.forEach((leader, i) => {
    const y = leaderStart + i * leaderGap;
    const playerName = `${leader.name}${leader.pos ? ` (${leader.pos})` : ''}`;
    const maxNameLength = narrowPanel ? 16 : 23;

    drawText(
      ctx,
      leader.label.toUpperCase(),
      r.x + pad,
      y,
      7,
      COLORS.muted,
    );

    drawText(
      ctx,
      playerName.slice(0, maxNameLength),
      r.x + r.w * 0.43,
      y,
      8,
      COLORS.white,
    );

    drawText(
      ctx,
      String(leader.value),
      r.x + r.w - pad,
      y,
      9,
      COLORS.green,
      'right',
      true,
    );
  });

  if (!leaders.length) {
    drawText(
      ctx,
      'PLAYER LEADERS WILL APPEAR HERE',
      r.x + pad,
      leaderStart,
      8,
      COLORS.muted,
    );
  }
}

function drawShortcuts(
  ctx: CanvasRenderingContext2D,
  r: { x: number; y: number; w: number; h: number },
  v: HubView,
  rects: HubRect[],
) {
  pixelPanel(ctx, r.x, r.y, r.w, r.h, v.primary);

  drawText(
    ctx,
    'QUICK ACCESS',
    r.x + 12,
    r.y + 19,
    10,
    v.secondary,
    'left',
    true,
  );

  const shortcuts = getHomeShortcuts(v);

  shortcuts.forEach(shortcut => {
    const rect = findRect(rects, shortcut.id);
    if (!rect) return;

    drawButton(
      ctx,
      rect,
      shortcut.label,
      shortcut.id === v.pinnedAction ? COLORS.gold : v.primary,
      v.hovered === shortcut.id,
    );
  });
}

function drawTabPanel(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  v: HubView,
  rects: HubRect[],
) {
  if (v.tab === 'home') return;
  const panel = { x: 16, y: 96, w: W - 32, h: Math.max(180, H - 172) };
  pixelPanel(ctx, panel.x, panel.y, panel.w, panel.h, v.primary);

  const title =
    v.tab === 'frontoffice' ? 'FRONT OFFICE'
    : v.tab === 'team' ? 'TEAM MANAGEMENT'
    : v.tab === 'league' ? 'LEAGUE CENTER'
    : 'OWNER OPERATIONS';

  drawText(ctx, title, panel.x + 16, panel.y + 25, 13, v.secondary, 'left', true);
  drawText(
    ctx,
    'Choose a section to manage your franchise.',
    panel.x + 16,
    panel.y + 43,
    9,
    COLORS.muted,
  );

  const items = TAB_ACTIONS[v.tab];
  items.forEach((item) => {
    const rect = findRect(rects, item.id);
    if (!rect) return;
    drawButton(ctx, rect, item.label, v.primary, v.hovered === item.id);
  });
}

function drawNewsTicker(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  v: HubView,
) {
  const y = H - 62;
  ctx.fillStyle = '#101a27';
  ctx.fillRect(16, y, W - 32, 50);
  ctx.fillStyle = v.secondary;
  ctx.fillRect(16, y, 4, 50);
  ctx.strokeStyle = COLORS.border;
  ctx.strokeRect(16.5, y + 0.5, W - 33, 49);

  drawText(ctx, 'FRANCHISE FEED', 28, y + 15, 8, v.secondary, 'left', true);

  const news = (v.news || []).slice(0, 2);
  if (!news.length) {
    drawText(ctx, 'No new updates.', 28, y + 34, 9, COLORS.muted);
    return;
  }

  news.forEach((item, i) => {
    const tag = item.includes('RETIR') ? 'RETIREMENT'
      : item.includes('TRADE') ? 'TRADE'
      : item.includes('INJURY') ? 'INJURY'
      : 'UPDATE';

    const color = tag === 'RETIREMENT' ? COLORS.red
      : tag === 'TRADE' ? COLORS.blue
      : tag === 'INJURY' ? COLORS.gold
      : v.secondary;

    drawText(ctx, tag, 28, y + 29 + i * 12, 7, color, 'left', true);
    drawText(ctx, item.slice(0, Math.max(20, Math.floor((W - 150) / 6))), 100, y + 29 + i * 12, 8, '#c8d2df');
  });
}
