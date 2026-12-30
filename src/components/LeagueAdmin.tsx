"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  computeLeague,
  createEmptyLeague,
  createSampleLeague,
  isLeagueData,
  nextPlayerId,
  type LeagueData,
  type MatchEntry,
  type PairingGame,
  type Player,
  type PlayerStatus,
} from "@/lib/league";

const STORAGE_KEY = "gpp-league-v1";

type Tab = "ladder" | "tables" | "matches" | "players" | "data";
type Phase = "checking" | "locked" | "open";

interface MatchDraft {
  week: string;
  date: string;
  table: string;
  game: string;
  a1: string;
  a2: string;
  b1: string;
  b2: string;
  scoreA: string;
  scoreB: string;
}

function todayISO(): string {
  const d = new Date();
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

function emptyDraft(week = 1): MatchDraft {
  return {
    week: String(week),
    date: "",
    table: "1",
    game: "1",
    a1: "",
    a2: "",
    b1: "",
    b2: "",
    scoreA: "",
    scoreB: "",
  };
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatRating(n: number): string {
  return n.toFixed(0);
}

export default function LeagueAdmin() {
  const [phase, setPhase] = useState<Phase>("checking");
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState<LeagueData>(() => createEmptyLeague());
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>("ladder");

  const [addName, setAddName] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addRating, setAddRating] = useState("");
  const [playerError, setPlayerError] = useState("");

  const [draft, setDraft] = useState<MatchDraft>(() => emptyDraft());
  const [matchError, setMatchError] = useState("");
  const [copied, setCopied] = useState(false);
  const [dataMessage, setDataMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/session")
      .then((r) => r.json())
      .then((d: { authenticated?: boolean; configured?: boolean }) => {
        if (cancelled) return;
        setConfigured(d.configured !== false);
        setPhase(d.authenticated ? "open" : "locked");
      })
      .catch(() => {
        if (!cancelled) setPhase("locked");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (phase !== "open" || loaded) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isLeagueData(parsed)) setData(parsed);
        }
      } catch {
        // ignore corrupt local data
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [phase, loaded]);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage failures
    }
  }, [data, loaded]);

  const computed = useMemo(() => computeLeague(data), [data]);
  const nameById = useMemo(() => {
    const map = new Map<string, string>();
    data.players.forEach((p) => map.set(p.id, p.name || p.id));
    return map;
  }, [data.players]);

  async function submitLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && body.ok) {
        setPassword("");
        setPhase("open");
      } else {
        setLoginError(body.error || "Login failed.");
      }
    } catch {
      setLoginError("Could not reach the server. Try again.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function logout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setPhase("locked");
    setLoaded(false);
    setTab("ladder");
  }

  function addPlayer(e: FormEvent) {
    e.preventDefault();
    setPlayerError("");
    const name = addName.trim();
    if (!name) {
      setPlayerError("Enter a name first.");
      return;
    }
    const rating = Number(addRating);
    const startRating =
      addRating.trim() !== "" && Number.isFinite(rating) && rating > 0
        ? rating
        : data.settings.defaultRating;
    const player: Player = {
      id: nextPlayerId(data.players),
      name,
      email: addEmail.trim(),
      startRating,
      status: "active",
      notes: "",
    };
    setData((prev) => ({ ...prev, players: [...prev.players, player] }));
    setAddName("");
    setAddEmail("");
    setAddRating("");
  }

  function updatePlayer(id: string, patch: Partial<Player>) {
    setData((prev) => ({
      ...prev,
      players: prev.players.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }

  function removePlayer(id: string) {
    const name = nameById.get(id) || id;
    if (!window.confirm(`Remove ${name} and any games involving them?`)) return;
    setData((prev) => ({
      ...prev,
      players: prev.players.filter((p) => p.id !== id),
      matches: prev.matches.filter((m) => !([m.a1, m.a2, m.b1, m.b2] as string[]).includes(id)),
    }));
  }

  function addMatch(e: FormEvent) {
    e.preventDefault();
    setMatchError("");
    const ids = [draft.a1, draft.a2, draft.b1, draft.b2];
    if (ids.some((id) => !id) || new Set(ids).size < 4) {
      setMatchError("Pick four different players (two per team).");
      return;
    }
    const week = Number(draft.week);
    const table = Number(draft.table);
    const game = Number(draft.game);
    const scoreA = Number(draft.scoreA);
    const scoreB = Number(draft.scoreB);
    if (!Number.isInteger(week) || week < 1) {
      setMatchError("Week must be a whole number of 1 or more.");
      return;
    }
    if (!Number.isInteger(table) || table < 1) {
      setMatchError("Table must be a whole number of 1 or more.");
      return;
    }
    if (![1, 2, 3].includes(game)) {
      setMatchError("Game must be 1, 2 or 3.");
      return;
    }
    if (
      draft.scoreA.trim() === "" ||
      draft.scoreB.trim() === "" ||
      !Number.isInteger(scoreA) ||
      !Number.isInteger(scoreB) ||
      scoreA < 0 ||
      scoreB < 0
    ) {
      setMatchError("Enter both scores as whole numbers.");
      return;
    }
    if (scoreA === scoreB) {
      setMatchError("A game cannot end in a tie.");
      return;
    }
    const match: MatchEntry = {
      id: newId(),
      week,
      date: draft.date,
      table,
      game,
      a1: draft.a1,
      a2: draft.a2,
      b1: draft.b1,
      b2: draft.b2,
      scoreA,
      scoreB,
    };
    setData((prev) => ({ ...prev, matches: [...prev.matches, match] }));
    setDraft((prev) => ({
      ...prev,
      game: String(game < 3 ? game + 1 : 1),
      a1: "",
      a2: "",
      b1: "",
      b2: "",
      scoreA: "",
      scoreB: "",
    }));
  }

  function removeMatch(id: string) {
    if (!window.confirm("Delete this game? Ratings will be recalculated.")) return;
    setData((prev) => ({ ...prev, matches: prev.matches.filter((m) => m.id !== id) }));
  }

  function prefillFromTable(table: number, game: PairingGame) {
    setDraft((prev) => ({
      ...prev,
      week: prev.week,
      table: String(table),
      game: String(game.game),
      a1: game.teamA[0],
      a2: game.teamA[1],
      b1: game.teamB[0],
      b2: game.teamB[1],
      scoreA: "",
      scoreB: "",
    }));
    setMatchError("");
    setTab("matches");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `greenville-ping-pong-league-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJson(file: File) {
    setDataMessage("");
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!isLeagueData(parsed)) {
        throw new Error("That file does not look like a league export.");
      }
      setData({
        version: 1,
        players: parsed.players.map((p) => ({
          ...p,
          email: typeof p.email === "string" ? p.email : "",
          notes: typeof p.notes === "string" ? p.notes : "",
          status: p.status === "inactive" ? "inactive" : "active",
        })),
        matches: parsed.matches.map((m) => ({
          ...m,
          week: Number(m.week) || 1,
          table: Number(m.table) || 1,
          game: Number(m.game) || 1,
          date: typeof m.date === "string" ? m.date : "",
        })),
        settings: { ...data.settings, ...parsed.settings },
      });
      setDataMessage("Imported. Check the Ladder and Players tabs.");
    } catch (err) {
      setDataMessage(err instanceof Error ? err.message : "Import failed.");
    }
  }

  function loadSample() {
    if (!window.confirm("Replace current data with the 8-player example?")) return;
    setData(createSampleLeague());
    setDataMessage("");
  }

  function clearAll() {
    if (!window.confirm("Delete all players and games from this browser?")) return;
    setData(createEmptyLeague());
    setDataMessage("");
  }

  async function copyLadder() {
    const text = computed.ladder
      .map(
        (p) =>
          `${p.rank}. ${p.name} — ${formatRating(p.currentRating)} (${p.wins}-${p.losses})`
      )
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setDataMessage("Could not copy to clipboard.");
    }
  }

  if (phase === "checking") {
    return (
      <main className="admin admin-gate">
        <div className="card admin-login">
          <p>Checking your session…</p>
        </div>
      </main>
    );
  }

  if (phase === "locked") {
    return (
      <main className="admin admin-gate">
        <form className="card admin-login" onSubmit={submitLogin}>
          <h1>League admin</h1>
          <p className="admin-muted">
            Organizer tools for the Greenville Ping Pong pilot: roster, scores,
            automatic ratings and next-night tables.
          </p>
          {!configured && (
            <p className="admin-error">
              No admin password is set on the server yet. Add{" "}
              <code>LEAGUE_ADMIN_PASSWORD</code> to <code>.env.local</code> (and
              to Vercel) and reload.
            </p>
          )}
          <label className="admin-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              autoFocus
              required
            />
          </label>
          {loginError && <p className="admin-error">{loginError}</p>}
          <button className="admin-btn" type="submit" disabled={loggingIn}>
            {loggingIn ? "Checking…" : "Log in"}
          </button>
          <Link className="admin-small-link" href="/">
            ← Back to the site
          </Link>
        </form>
      </main>
    );
  }

  return (
    <div className="admin">
      <header className="admin-bar">
        <Link className="admin-brand" href="/">
          Greenville Ping Pong <span>League admin</span>
        </Link>
        <div className="admin-bar-actions">
          <Link className="admin-link" href="/">
            View site
          </Link>
          <button className="admin-btn ghost" type="button" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <main className="admin-main">
        <nav className="admin-tabs" aria-label="League admin sections">
          {(
            [
              ["ladder", "Ladder"],
              ["tables", "Weekly Tables"],
              ["matches", "Matches"],
              ["players", "Players"],
              ["data", "Data & Settings"],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={tab === id ? "active" : ""}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        {tab === "ladder" && (
          <section className="card">
            <div className="admin-section-head">
              <div>
                <h2>Current ladder</h2>
                <p className="admin-muted">
                  Auto-sorted by Elo rating. Active players only.
                </p>
              </div>
              <button
                type="button"
                className="admin-btn ghost"
                onClick={copyLadder}
                disabled={computed.ladder.length === 0}
              >
                {copied ? "Copied!" : "Copy for Meetup"}
              </button>
            </div>
            {computed.ladder.length === 0 ? (
              <EmptyState onGoPlayers={() => setTab("players")} />
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Player</th>
                      <th>Rating</th>
                      <th>Games</th>
                      <th>W–L</th>
                      <th>Win %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {computed.ladder.map((p) => (
                      <tr key={p.id}>
                        <td>{p.rank}</td>
                        <td>{p.name}</td>
                        <td>{formatRating(p.currentRating)}</td>
                        <td>{p.games}</td>
                        <td>
                          {p.wins}–{p.losses}
                        </td>
                        <td>
                          {p.winPct === null ? "—" : `${Math.round(p.winPct * 100)}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === "tables" && (
          <section className="card">
            <div className="admin-section-head">
              <div>
                <h2>Next rotation</h2>
                <p className="admin-muted">
                  Built from the current ladder. Each full table plays the
                  three-game partner rotation — re-seeds after scores are entered.
                </p>
              </div>
              <div className="admin-pill-row">
                <span className="admin-pill">
                  {computed.ladder.length} active
                </span>
                <span className="admin-pill">
                  {computed.tables.filter((t) => t.full).length} full tables
                </span>
                {computed.extraPlayers > 0 && (
                  <span className="admin-pill warn">
                    {computed.extraPlayers} extra — floater needed
                  </span>
                )}
              </div>
            </div>
            {computed.tables.length === 0 ? (
              <EmptyState onGoPlayers={() => setTab("players")} />
            ) : (
              <div className="admin-tables-grid">
                {computed.tables.map((table) => (
                  <article className="admin-table-card" key={table.table}>
                    <h3>Table {table.table}</h3>
                    {table.full ? (
                      <>
                        <ul className="admin-seat-list">
                          {table.players.map((p, i) => (
                            <li key={p.id}>
                              <span>
                                {i + 1}. {p.name}
                              </span>
                              <b>{formatRating(p.currentRating)}</b>
                            </li>
                          ))}
                        </ul>
                        <ol className="admin-games-list">
                          {table.games.map((g) => (
                            <li key={g.game}>
                              <div>
                                <small>Game {g.game}</small>
                                <span>
                                  {nameById.get(g.teamA[0])} + {nameById.get(g.teamA[1])}{" "}
                                  <em>vs</em>{" "}
                                  {nameById.get(g.teamB[0])} + {nameById.get(g.teamB[1])}
                                </span>
                              </div>
                              <button
                                type="button"
                                className="admin-btn small"
                                onClick={() => prefillFromTable(table.table, g)}
                              >
                                Enter score
                              </button>
                            </li>
                          ))}
                        </ol>
                      </>
                    ) : (
                      <>
                        <ul className="admin-seat-list">
                          {table.players.map((p, i) => (
                            <li key={p.id}>
                              <span>
                                {i + 1}. {p.name}
                              </span>
                              <b>{formatRating(p.currentRating)}</b>
                            </li>
                          ))}
                        </ul>
                        <p className="admin-note warn">
                          Needs {4 - table.players.length} more player
                          {4 - table.players.length === 1 ? "" : "s"} — add a
                          floater or keep signups at a multiple of 4.
                        </p>
                      </>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "matches" && (
          <section className="card">
            <h2>Record a game</h2>
            <p className="admin-muted">
              Enter one row per game. Ratings, ladder and weekly tables update
              automatically. Games are processed in the order they appear below.
            </p>
            <form className="admin-match-form" onSubmit={addMatch}>
              <label className="admin-field">
                <span>Week</span>
                <input
                  type="number"
                  min={1}
                  value={draft.week}
                  onChange={(e) => setDraft({ ...draft, week: e.target.value })}
                  required
                />
              </label>
              <label className="admin-field">
                <span>Date</span>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span>Table</span>
                <input
                  type="number"
                  min={1}
                  value={draft.table}
                  onChange={(e) => setDraft({ ...draft, table: e.target.value })}
                  required
                />
              </label>
              <label className="admin-field">
                <span>Game</span>
                <select
                  value={draft.game}
                  onChange={(e) => setDraft({ ...draft, game: e.target.value })}
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </select>
              </label>
              <label className="admin-field">
                <span>Team A — player 1</span>
                <PlayerSelect
                  value={draft.a1}
                  onChange={(v) => setDraft({ ...draft, a1: v })}
                  players={data.players}
                />
              </label>
              <label className="admin-field">
                <span>Team A — player 2</span>
                <PlayerSelect
                  value={draft.a2}
                  onChange={(v) => setDraft({ ...draft, a2: v })}
                  players={data.players}
                />
              </label>
              <label className="admin-field">
                <span>Team B — player 1</span>
                <PlayerSelect
                  value={draft.b1}
                  onChange={(v) => setDraft({ ...draft, b1: v })}
                  players={data.players}
                />
              </label>
              <label className="admin-field">
                <span>Team B — player 2</span>
                <PlayerSelect
                  value={draft.b2}
                  onChange={(v) => setDraft({ ...draft, b2: v })}
                  players={data.players}
                />
              </label>
              <label className="admin-field">
                <span>Score A</span>
                <input
                  type="number"
                  min={0}
                  value={draft.scoreA}
                  onChange={(e) => setDraft({ ...draft, scoreA: e.target.value })}
                  required
                />
              </label>
              <label className="admin-field">
                <span>Score B</span>
                <input
                  type="number"
                  min={0}
                  value={draft.scoreB}
                  onChange={(e) => setDraft({ ...draft, scoreB: e.target.value })}
                  required
                />
              </label>
              <div className="admin-form-actions">
                <button type="submit" className="admin-btn">
                  Add game
                </button>
              </div>
            </form>
            {matchError && <p className="admin-error">{matchError}</p>}
            {data.matches.length === 0 ? (
              <p className="admin-muted admin-empty">
                No games recorded yet. Pick players and enter your first score above.
              </p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Wk</th>
                      <th>Date</th>
                      <th>Table</th>
                      <th>Game</th>
                      <th>Team A</th>
                      <th>Score</th>
                      <th>Team B</th>
                      <th>Δ rating</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {computed.matches.map((m) => (
                      <tr key={m.id} className={m.valid ? "" : "invalid"}>
                        <td>{m.week}</td>
                        <td>{m.date || "—"}</td>
                        <td>{m.table}</td>
                        <td>{m.game}</td>
                        <td>
                          {nameById.get(m.a1) || m.a1} + {nameById.get(m.a2) || m.a2}
                        </td>
                        <td className="admin-score">
                          {m.scoreA}–{m.scoreB}
                        </td>
                        <td>
                          {nameById.get(m.b1) || m.b1} + {nameById.get(m.b2) || m.b2}
                        </td>
                        <td>
                          {m.valid
                            ? `${m.deltaA >= 0 ? "+" : ""}${m.deltaA.toFixed(1)}`
                            : "—"}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="admin-btn small ghost"
                            onClick={() => removeMatch(m.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === "players" && (
          <section className="card">
            <h2>Players</h2>
            <p className="admin-muted">
              Add the roster here. IDs are assigned automatically (P01, P02…).
              Only Active players appear on the ladder and weekly tables.
            </p>
            <form className="admin-player-form" onSubmit={addPlayer}>
              <label className="admin-field">
                <span>Name</span>
                <input
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  placeholder="Full name"
                />
              </label>
              <label className="admin-field">
                <span>Email / phone (optional)</span>
                <input
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </label>
              <label className="admin-field">
                <span>Start rating</span>
                <input
                  type="number"
                  min={1}
                  value={addRating}
                  onChange={(e) => setAddRating(e.target.value)}
                  placeholder={String(data.settings.defaultRating)}
                />
              </label>
              <div className="admin-form-actions">
                <button type="submit" className="admin-btn">
                  Add player
                </button>
              </div>
            </form>
            {playerError && <p className="admin-error">{playerError}</p>}
            {data.players.length === 0 ? (
              <p className="admin-muted admin-empty">
                No players yet. Add your first player above, or load the example
                data on the Data &amp; Settings tab.
              </p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table admin-players-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email / phone</th>
                      <th>Start rating</th>
                      <th>Status</th>
                      <th>Rating</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {computed.players.map((p) => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td>
                          <input
                            aria-label={`Name for ${p.id}`}
                            value={p.name}
                            onChange={(e) => updatePlayer(p.id, { name: e.target.value })}
                          />
                        </td>
                        <td>
                          <input
                            aria-label={`Contact for ${p.id}`}
                            value={p.email}
                            onChange={(e) => updatePlayer(p.id, { email: e.target.value })}
                          />
                        </td>
                        <td>
                          <input
                            aria-label={`Start rating for ${p.id}`}
                            type="number"
                            min={1}
                            value={p.startRating}
                            onChange={(e) =>
                              updatePlayer(p.id, {
                                startRating: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                          />
                        </td>
                        <td>
                          <select
                            aria-label={`Status for ${p.id}`}
                            value={p.status}
                            onChange={(e) =>
                              updatePlayer(p.id, {
                                status: e.target.value as PlayerStatus,
                              })
                            }
                          >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </td>
                        <td>{formatRating(p.currentRating)}</td>
                        <td>
                          <button
                            type="button"
                            className="admin-btn small ghost"
                            onClick={() => removePlayer(p.id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === "data" && (
          <section className="card">
            <h2>Data &amp; Settings</h2>
            <p className="admin-muted">
              Data is stored in this browser (localStorage) on this device. Export
              a backup before clearing your browser; use Import to move it to
              another device.
            </p>
            <div className="admin-data-grid">
              <div className="admin-subcard">
                <h3>Ratings</h3>
                <div className="admin-player-form">
                  <label className="admin-field">
                    <span>K-factor</span>
                    <input
                      type="number"
                      min={1}
                      value={data.settings.kFactor}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          settings: {
                            ...prev.settings,
                            kFactor: Math.max(1, Number(e.target.value) || 1),
                          },
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Default starting rating</span>
                    <input
                      type="number"
                      min={1}
                      value={data.settings.defaultRating}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          settings: {
                            ...prev.settings,
                            defaultRating: Math.max(1, Number(e.target.value) || 1),
                          },
                        }))
                      }
                    />
                  </label>
                </div>
                <p className="admin-note">
                  Typical K: 24 steadier, 32 standard recreational, 40 faster
                  movement. New players start at the default rating unless you
                  set their start rating on the Players tab.
                </p>
              </div>
              <div className="admin-subcard">
                <h3>Backup &amp; transfer</h3>
                <div className="admin-button-row">
                  <button type="button" className="admin-btn" onClick={exportJson}>
                    Export JSON
                  </button>
                  <label className="admin-btn ghost admin-file-btn">
                    Import JSON
                    <input
                      type="file"
                      accept="application/json,.json"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void importJson(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                {dataMessage && <p className="admin-note">{dataMessage}</p>}
                <div className="admin-button-row">
                  <button type="button" className="admin-btn ghost" onClick={loadSample}>
                    Load example data
                  </button>
                  <button type="button" className="admin-btn danger" onClick={clearAll}>
                    Clear all data
                  </button>
                </div>
                <p className="admin-note">
                  {data.players.length} players · {data.matches.length} games ·
                  saved locally in this browser.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function PlayerSelect({
  value,
  onChange,
  players,
}: {
  value: string;
  onChange: (value: string) => void;
  players: Player[];
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} required>
      <option value="">Choose player…</option>
      {players.map((p) => (
        <option key={p.id} value={p.id}>
          {p.id} · {p.name}
        </option>
      ))}
    </select>
  );
}

function EmptyState({ onGoPlayers }: { onGoPlayers: () => void }) {
  return (
    <div className="admin-empty">
      <p>No active players yet.</p>
      <button type="button" className="admin-btn" onClick={onGoPlayers}>
        Add players
      </button>
    </div>
  );
}
