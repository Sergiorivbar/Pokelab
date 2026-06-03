const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

// ── Helper ──────────────────────────────────────────────
async function apiFetch<T>(
  path: string,
  token: string | null,
  opts: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...opts, headers });
  if (res.status === 204) return undefined as unknown as T;
  if (!res.ok) {
    // Stale / invalid token → clear auth so UI reverts to logged-out
    if ((res.status === 401 || res.status === 403) && token) {
      localStorage.removeItem("auth");
      window.location.reload();
    }
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? body?.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

// ── Teams ───────────────────────────────────────────────
export interface TeamResponse {
  id: number;
  userId?: number;
  username?: string;
  name: string;
  format: string | null;
  membersJson: string;
  createdAt: string;
  updatedAt: string;
}

export function teamsApi(token: string | null) {
  return {
    list: () => apiFetch<TeamResponse[]>("/api/teams", token),
    get: (id: number) => apiFetch<TeamResponse>(`/api/teams/${id}`, token),
    create: (name: string, membersJson: string, format?: string) =>
      apiFetch<TeamResponse>("/api/teams", token, {
        method: "POST",
        body: JSON.stringify({ name, membersJson, format }),
      }),
    update: (id: number, name: string, membersJson: string, format?: string) =>
      apiFetch<TeamResponse>(`/api/teams/${id}`, token, {
        method: "PUT",
        body: JSON.stringify({ name, membersJson, format }),
      }),
    delete: (id: number) =>
      apiFetch<void>(`/api/teams/${id}`, token, { method: "DELETE" }),
  };
}

// ── Dr. Slowpoke Chat ──────────────────────────────────
export function slowpokeApi(token: string | null) {
  return {
    chat: (messages: { role: string; content: string }[], lang: string) =>
      apiFetch<{ reply: string }>("/api/slowpoke/chat", token, {
        method: "POST",
        body: JSON.stringify({ messages, lang }),
      }),
    getHistory: () =>
      apiFetch<{ role: string; content: string }[]>("/api/slowpoke/history", token),
    clearHistory: () =>
      apiFetch<void>("/api/slowpoke/history", token, { method: "DELETE" }),
  };
}

// ── Pokédle Stats ──────────────────────────────────────
export interface PokedleStatsResponse {
  userId?: number;
  username?: string;
  currentStreak: number;
  bestStreak: number;
  totalWins: number;
  totalGames: number;
  lastWinDate: string | null;
}

export function pokedleApi(token: string | null) {
  return {
    getStats: () =>
      apiFetch<PokedleStatsResponse>("/api/pokedle/stats", token),
    reportResult: (won: boolean, dateKey: string) =>
      apiFetch<PokedleStatsResponse>("/api/pokedle/result", token, {
        method: "POST",
        body: JSON.stringify({ won, dateKey }),
      }),
  };
}

// ── Profile ─────────────────────────────────────────────
export interface ProfileResponse {
  gradientId: string;
  bio: string;
  avatarImg: string;
}

export function profileApi(token: string | null) {
  return {
    get: () => apiFetch<ProfileResponse>("/api/profile", token),
    update: (data: ProfileResponse) =>
      apiFetch<ProfileResponse>("/api/profile", token, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
  };
}
