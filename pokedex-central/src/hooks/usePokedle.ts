import { useState, useEffect, useCallback } from 'react';
import gen1Data from '../data/gen1Pokedle.json';
import { useAuth } from '@/lib/AuthContext';
import { pokedleApi } from '@/lib/api';

// Type definitions
export interface PokedlePokemon {
  id: number;
  name: string;
  type1: string;
  type2: string | null;
  color: string;
  stage: number;
  height: number;
  weight: number;
}

export type MatchResult = 'correct' | 'partial' | 'wrong';
export type NumericMatch = 'up' | 'down' | 'exact';

export interface GuessFeedback {
  pokemon: PokedlePokemon;
  stage: MatchResult;
  type1: MatchResult;
  type2: MatchResult;
  color: MatchResult;
  height: NumericMatch;
  weight: NumericMatch;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface StreakData {
  current: number;
  best: number;
}

const MAX_ATTEMPTS = 8;
const POKEDLE_DATA = gen1Data as PokedlePokemon[];

// ── Date helpers ─────────────────────────────────────────────────────
function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

// Simple hash from string to number (to seed daily)
function hashCode(str: string) {
  let hash = 0;
  for (let i = 0, len = str.length; i < len; i++) {
    const chr = str.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0;
  }
  return hash;
}

function getDailyTarget(dateStr: string): PokedlePokemon {
  const hash = Math.abs(hashCode(dateStr));
  const index = hash % POKEDLE_DATA.length;
  return POKEDLE_DATA[index];
}

// ── Streak helpers ────────────────────────────────────────────────────
// Key pattern: pokedle-streak-current-{userId} / pokedle-streak-best-{userId} / pokedle-streak-lastwin-{userId}
function loadStreak(userId: string): StreakData {
  return {
    current: parseInt(localStorage.getItem(`pokedle-streak-current-${userId}`) || '0', 10),
    best: parseInt(localStorage.getItem(`pokedle-streak-best-${userId}`) || '0', 10),
  };
}

function saveStreak(userId: string, streak: StreakData) {
  localStorage.setItem(`pokedle-streak-current-${userId}`, String(streak.current));
  localStorage.setItem(`pokedle-streak-best-${userId}`, String(streak.best));
}

function updateStreakOnWin(userId: string): StreakData {
  const lastWin = localStorage.getItem(`pokedle-streak-lastwin-${userId}`);
  const yKey = yesterdayKey();
  const tKey = todayKey();
  const streak = loadStreak(userId);

  if (lastWin === tKey) {
    return streak;
  }

  let newCurrent: number;
  if (lastWin === yKey) {
    newCurrent = streak.current + 1;
  } else {
    newCurrent = 1;
  }

  const newBest = Math.max(newCurrent, streak.best);
  const newStreak = { current: newCurrent, best: newBest };

  saveStreak(userId, newStreak);
  localStorage.setItem(`pokedle-streak-lastwin-${userId}`, tKey);
  return newStreak;
}

function updateStreakOnLoss(userId: string): StreakData {
  const streak = loadStreak(userId);
  const lastWin = localStorage.getItem(`pokedle-streak-lastwin-${userId}`);
  if (lastWin === todayKey()) return streak; // Won today, no reset
  const newStreak = { current: 0, best: streak.best };
  saveStreak(userId, newStreak);
  return newStreak;
}

// ── Hook ──────────────────────────────────────────────────────────────
export function usePokedle() {
  const { user, token } = useAuth();
  const userId = user ? user.username : 'guest';
  const [activeUserId, setActiveUserId] = useState(userId);

  const [currentTodayKey, setCurrentTodayKey] = useState(todayKey());
  const [target, setTarget] = useState(() => getDailyTarget(todayKey()));

  const [guesses, setGuesses] = useState<GuessFeedback[]>(() => {
    const saved = localStorage.getItem(`pokedle-${todayKey()}-${userId}`);
    return saved ? JSON.parse(saved) : [];
  });

  const [status, setStatus] = useState<GameStatus>(() => {
    const savedStatus = localStorage.getItem(`pokedle-status-${todayKey()}-${userId}`);
    return (savedStatus as GameStatus) || 'playing';
  });

  const [streak, setStreak] = useState<StreakData>(() => loadStreak(userId));

  // Sync state if user changes
  if (userId !== activeUserId) {
    setActiveUserId(userId);
    const saved = localStorage.getItem(`pokedle-${currentTodayKey}-${userId}`);
    setGuesses(saved ? JSON.parse(saved) : []);
    const savedStatus = localStorage.getItem(`pokedle-status-${currentTodayKey}-${userId}`);
    setStatus((savedStatus as GameStatus) || 'playing');
    setStreak(loadStreak(userId));
  }

  // Load stats from backend when logged in
  useEffect(() => {
    if (!token) return;
    pokedleApi(token).getStats().then((remote) => {
      const local = loadStreak(userId);
      const merged: StreakData = {
        current: Math.max(remote.currentStreak, local.current),
        best: Math.max(remote.bestStreak, local.best),
      };
      setStreak(merged);
      saveStreak(userId, merged);
    }).catch(() => {});
  }, [token, userId]);

  // Persist guesses & status
  useEffect(() => {
    localStorage.setItem(`pokedle-${currentTodayKey}-${userId}`, JSON.stringify(guesses));
    localStorage.setItem(`pokedle-status-${currentTodayKey}-${userId}`, status);
  }, [guesses, status, currentTodayKey, userId]);

  // Auto-reset at midnight
  useEffect(() => {
    const scheduleReset = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const msUntilMidnight = midnight.getTime() - now.getTime();

      return setTimeout(() => {
        const newKey = todayKey();
        const newTarget = getDailyTarget(newKey);

        setTarget(newTarget);
        setCurrentTodayKey(newKey);

        const saved = localStorage.getItem(`pokedle-${newKey}-${userId}`);
        setGuesses(saved ? JSON.parse(saved) : []);

        const savedStatus = localStorage.getItem(`pokedle-status-${newKey}-${userId}`);
        setStatus((savedStatus as GameStatus) || 'playing');

        setStreak(loadStreak(userId));
        scheduleReset();
      }, msUntilMidnight + 1000);
    };

    const timer = scheduleReset();
    return () => clearTimeout(timer);
  }, [userId]);

  const evaluateGuess = (guess: PokedlePokemon): GuessFeedback => {
    // Stage
    const stageMatch: MatchResult = guess.stage === target.stage ? 'correct' : 'wrong';

    // Color
    const colorMatch: MatchResult = guess.color === target.color ? 'correct' : 'wrong';

    // Types
    let type1Match: MatchResult = 'wrong';
    let type2Match: MatchResult = 'wrong';

    const targetTypes = [target.type1];
    if (target.type2) targetTypes.push(target.type2);

    if (guess.type1 === target.type1) {
      type1Match = 'correct';
    } else if (targetTypes.includes(guess.type1)) {
      type1Match = 'partial';
    }

    if (guess.type2 === target.type2) {
      type1Match = guess.type2 === target.type1 ? 'partial' : type1Match;
      type2Match = 'correct';
    } else if (guess.type2 && targetTypes.includes(guess.type2)) {
      type2Match = 'partial';
    }

    if (!guess.type2 && !target.type2) {
      type2Match = 'correct';
    }

    const heightMatch: NumericMatch =
      guess.height === target.height ? 'exact' : target.height > guess.height ? 'up' : 'down';
    const weightMatch: NumericMatch =
      guess.weight === target.weight ? 'exact' : target.weight > guess.weight ? 'up' : 'down';

    return {
      pokemon: guess,
      stage: stageMatch,
      type1: type1Match,
      type2: type2Match,
      color: colorMatch,
      height: heightMatch,
      weight: weightMatch,
    };
  };

  const submitGuess = (pokemon: PokedlePokemon) => {
    if (status !== 'playing') return;
    if (guesses.some((g) => g.pokemon.id === pokemon.id)) return;

    const feedback = evaluateGuess(pokemon);
    const newGuesses = [...guesses, feedback];
    setGuesses(newGuesses);

    if (pokemon.id === target.id) {
      setStatus('won');
      const newStreak = updateStreakOnWin(userId);
      setStreak(newStreak);
      if (token) {
        pokedleApi(token).reportResult(true, todayKey()).then((remote) => {
          const merged: StreakData = { current: Math.max(remote.currentStreak, newStreak.current), best: Math.max(remote.bestStreak, newStreak.best) };
          setStreak(merged);
          saveStreak(userId, merged);
        }).catch(() => {});
      }
    } else if (newGuesses.length >= MAX_ATTEMPTS) {
      setStatus('lost');
      const newStreak = updateStreakOnLoss(userId);
      setStreak(newStreak);
      if (token) {
        pokedleApi(token).reportResult(false, todayKey()).then((remote) => {
          const merged: StreakData = { current: remote.currentStreak, best: Math.max(remote.bestStreak, newStreak.best) };
          setStreak(merged);
          saveStreak(userId, merged);
        }).catch(() => {});
      }
    }
  };

  return {
    target,
    guesses,
    status,
    submitGuess,
    maxAttempts: MAX_ATTEMPTS,
    streak,
    availablePokemon: POKEDLE_DATA.filter((p) => !guesses.some((g) => g.pokemon.id === p.id)),
  };
}
