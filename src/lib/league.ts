export type PlayerStatus = "active" | "inactive";

export interface Player {
  id: string;
  name: string;
  email: string;
  startRating: number;
  status: PlayerStatus;
  notes: string;
}

export interface MatchEntry {
  id: string;
  week: number;
  date: string;
  table: number;
  game: number;
  a1: string;
  a2: string;
  b1: string;
  b2: string;
  scoreA: number;
  scoreB: number;
}

export interface LeagueSettings {
  kFactor: number;
  defaultRating: number;
}

export interface LeagueData {
  version: 1;
  players: Player[];
  matches: MatchEntry[];
  settings: LeagueSettings;
}

export type Winner = "A" | "B" | null;

export interface ComputedMatch extends MatchEntry {
  valid: boolean;
  winner: Winner;
  ratingBefore: Record<string, number>;
  teamARating: number | null;
  teamBRating: number | null;
  expectedA: number | null;
  actualA: number | null;
  deltaA: number;
  deltaB: number;
}

export interface PlayerStats extends Player {
  currentRating: number;
  games: number;
  wins: number;
  losses: number;
  winPct: number | null;
  rank: number | null;
}

export interface PairingGame {
  game: number;
  teamA: [string, string];
  teamB: [string, string];
}

export interface TableGroup {
  table: number;
  players: PlayerStats[];
  full: boolean;
  games: PairingGame[];
}

export interface LeagueComputed {
  matches: ComputedMatch[];
  players: PlayerStats[];
  ladder: PlayerStats[];
  tables: TableGroup[];
  extraPlayers: number;
}

export const DEFAULT_SETTINGS: LeagueSettings = {
  kFactor: 32,
  defaultRating: 1200,
};

export function createEmptyLeague(): LeagueData {
  return {
    version: 1,
    players: [],
    matches: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

const SAMPLE_PLAYERS = [
  ["P01", "Alex Rivera", "alex@example.com"],
  ["P02", "Jordan Lee", "jordan@example.com"],
  ["P03", "Sam Patel", "sam@example.com"],
  ["P04", "Casey Morgan", "casey@example.com"],
  ["P05", "Taylor Brooks", "taylor@example.com"],
  ["P06", "Morgan Diaz", "morgan@example.com"],
  ["P07", "Riley Chen", "riley@example.com"],
  ["P08", "Jamie Kim", "jamie@example.com"],
] as const;

export function createSampleLeague(): LeagueData {
  const base = createEmptyLeague();
  base.players = SAMPLE_PLAYERS.map(([id, name, email]) => ({
    id,
    name,
    email,
    startRating: 1200,
    status: "active" as const,
    notes: "Example — replace",
  }));
  base.matches = [
    { id: "sample-1", week: 1, date: "2027-01-14", table: 1, game: 1, a1: "P01", a2: "P02", b1: "P03", b2: "P04", scoreA: 11, scoreB: 8 },
    { id: "sample-2", week: 1, date: "2027-01-14", table: 1, game: 2, a1: "P01", a2: "P03", b1: "P02", b2: "P04", scoreA: 9, scoreB: 11 },
    { id: "sample-3", week: 1, date: "2027-01-14", table: 1, game: 3, a1: "P01", a2: "P04", b1: "P02", b2: "P03", scoreA: 11, scoreB: 6 },
  ];
  return base;
}

export function nextPlayerId(players: Player[]): string {
  let max = 0;
  for (const p of players) {
    const m = /^P(\d+)$/i.exec(p.id.trim());
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `P${String(max + 1).padStart(2, "0")}`;
}

export function computeLeague(data: LeagueData): LeagueComputed {
  const kFactor = Number.isFinite(data.settings.kFactor) && data.settings.kFactor > 0 ? data.settings.kFactor : DEFAULT_SETTINGS.kFactor;
  const defaultRating = Number.isFinite(data.settings.defaultRating) ? data.settings.defaultRating : DEFAULT_SETTINGS.defaultRating;

  const playerById = new Map<string, Player>();
  const order = new Map<string, number>();
  data.players.forEach((p, i) => {
    playerById.set(p.id, p);
    order.set(p.id, i);
  });

  const ratings = new Map<string, number>();
  const stats = new Map<string, { games: number; wins: number; losses: number }>();
  for (const p of data.players) {
    ratings.set(p.id, Number.isFinite(p.startRating) ? p.startRating : defaultRating);
    stats.set(p.id, { games: 0, wins: 0, losses: 0 });
  }

  const computedMatches: ComputedMatch[] = data.matches.map((m) => {
    const ids = [m.a1, m.a2, m.b1, m.b2];
    const distinct = new Set(ids);
    const allKnown = ids.every((id) => playerById.has(id));
    const distinctPlayers = distinct.size === 4 && allKnown;
    const scoreA = Number(m.scoreA);
    const scoreB = Number(m.scoreB);
    const scoresEntered = Number.isFinite(scoreA) && Number.isFinite(scoreB) && scoreA >= 0 && scoreB >= 0;
    const tie = scoresEntered && scoreA === scoreB;

    if (!distinctPlayers || !scoresEntered || tie) {
      return {
        ...m,
        valid: false,
        winner: null,
        ratingBefore: {},
        teamARating: null,
        teamBRating: null,
        expectedA: null,
        actualA: null,
        deltaA: 0,
        deltaB: 0,
      };
    }

    const ratingBefore: Record<string, number> = {};
    for (const id of ids) ratingBefore[id] = ratings.get(id) as number;

    const teamARating = (ratingBefore[m.a1] + ratingBefore[m.a2]) / 2;
    const teamBRating = (ratingBefore[m.b1] + ratingBefore[m.b2]) / 2;
    const expectedA = 1 / (1 + 10 ** ((teamBRating - teamARating) / 400));
    const actualA = scoreA > scoreB ? 1 : 0;
    const deltaA = kFactor * (actualA - expectedA);
    const deltaB = -deltaA;

    ratings.set(m.a1, ratingBefore[m.a1] + deltaA);
    ratings.set(m.a2, ratingBefore[m.a2] + deltaA);
    ratings.set(m.b1, ratingBefore[m.b1] + deltaB);
    ratings.set(m.b2, ratingBefore[m.b2] + deltaB);

    const teamA = [m.a1, m.a2];
    const teamB = [m.b1, m.b2];
    for (const id of teamA) {
      const s = stats.get(id)!;
      s.games += 1;
      if (actualA === 1) s.wins += 1;
      else s.losses += 1;
    }
    for (const id of teamB) {
      const s = stats.get(id)!;
      s.games += 1;
      if (actualA === 0) s.wins += 1;
      else s.losses += 1;
    }

    return {
      ...m,
      valid: true,
      winner: actualA === 1 ? "A" : "B",
      ratingBefore,
      teamARating,
      teamBRating,
      expectedA,
      actualA,
      deltaA,
      deltaB,
    };
  });

  const playerStats: PlayerStats[] = data.players.map((p) => {
    const s = stats.get(p.id)!;
    const currentRating = ratings.get(p.id) ?? defaultRating;
    return {
      ...p,
      currentRating,
      games: s.games,
      wins: s.wins,
      losses: s.losses,
      winPct: s.games > 0 ? s.wins / s.games : null,
      rank: null,
    };
  });

  const ladder = playerStats
    .filter((p) => p.status === "active")
    .sort(
      (a, b) =>
        b.currentRating - a.currentRating ||
        (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0)
    );
  ladder.forEach((p, i) => {
    p.rank = i + 1;
  });

  const tables: TableGroup[] = [];
  for (let i = 0; i < ladder.length; i += 4) {
    const group = ladder.slice(i, i + 4);
    const full = group.length === 4;
    const games: PairingGame[] = full
      ? [
          { game: 1, teamA: [group[0].id, group[1].id], teamB: [group[2].id, group[3].id] },
          { game: 2, teamA: [group[0].id, group[2].id], teamB: [group[1].id, group[3].id] },
          { game: 3, teamA: [group[0].id, group[3].id], teamB: [group[1].id, group[2].id] },
        ]
      : [];
    tables.push({ table: tables.length + 1, players: group, full, games });
  }

  return {
    matches: computedMatches,
    players: playerStats,
    ladder,
    tables,
    extraPlayers: ladder.length % 4,
  };
}

export function isLeagueData(value: unknown): value is LeagueData {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<LeagueData>;
  if (v.version !== 1) return false;
  if (!Array.isArray(v.players) || !Array.isArray(v.matches)) return false;
  if (!v.settings || typeof v.settings !== "object") return false;
  if (typeof v.settings.kFactor !== "number" || typeof v.settings.defaultRating !== "number") return false;
  for (const p of v.players) {
    if (!p || typeof p !== "object") return false;
    const pl = p as Partial<Player>;
    if (typeof pl.id !== "string" || typeof pl.name !== "string") return false;
    if (pl.status !== "active" && pl.status !== "inactive") return false;
    if (typeof pl.startRating !== "number") return false;
  }
  for (const m of v.matches) {
    if (!m || typeof m !== "object") return false;
    const mt = m as Partial<MatchEntry>;
    if (
      typeof mt.id !== "string" ||
      typeof mt.a1 !== "string" ||
      typeof mt.a2 !== "string" ||
      typeof mt.b1 !== "string" ||
      typeof mt.b2 !== "string" ||
      typeof mt.scoreA !== "number" ||
      typeof mt.scoreB !== "number"
    ) {
      return false;
    }
  }
  return true;
}
