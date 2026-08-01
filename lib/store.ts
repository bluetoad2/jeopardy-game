"use client";

import { create } from "zustand";
import samplePackJson from "@/public/sample-pack.json";
import { playSound, setSoundEnabled } from "./sounds";
import type {
  Clue,
  ClueRef,
  ClueStage,
  ClueState,
  GamePhase,
  Pack,
  Player,
} from "./types";

export const SAMPLE_PACK = samplePackJson as Pack;

export const PLAYER_COLORS = [
  "from-[#FFD700] to-[#FF8A00]",
  "from-[#3FC7FF] to-[#1E5CFF]",
  "from-[#FF5FA2] to-[#B02BFF]",
  "from-[#5BFF9B] to-[#00B87C]",
  "from-[#FF7A5A] to-[#E4262B]",
  "from-[#C6A2FF] to-[#6E37FF]",
];

export const DEFAULT_KEYS = ["A", "S", "D", "F", "J", "K"];
export const EMOJI_CHOICES = [
  "🦊","🐼","🐸","🦄","🐙","🐝","🦁","🐨","🐧","🦖","🐢","🦩",
  "👑","🚀","🍕","🌮","👾","🎸","🧠","⚡","🔥","🌈","🍩","🎯",
];

const uid = () => Math.random().toString(36).slice(2, 9);

export function makePlayer(index: number): Player {
  return {
    id: uid(),
    name: `Player ${index + 1}`,
    emoji: EMOJI_CHOICES[index % EMOJI_CHOICES.length],
    key: DEFAULT_KEYS[index] ?? String(index + 1),
    score: 0,
    color: PLAYER_COLORS[index % PLAYER_COLORS.length],
  };
}

/** Board geometry: rows = the longest category, so ragged packs still render. */
export function boardRows(pack: Pack): number {
  return pack.categories.reduce((m, c) => Math.max(m, c.clues.length), 0);
}

function emptyClueStates(pack: Pack): ClueState[][] {
  const rows = boardRows(pack);
  return pack.categories.map((cat) =>
    Array.from({ length: rows }, (_, row) => ({
      // Rows past the end of a short category aren't real clues, so they start
      // "completed" — they render as empty space and never block the finale.
      completed: row >= cat.clues.length,
      dailyDouble: false,
    })),
  );
}

/**
 * Sprinkles Daily Doubles across the board, weighted toward the higher-value
 * rows the way the real show does, and never twice in the same category.
 */
function assignDailyDoubles(pack: Pack, states: ClueState[][]): ClueState[][] {
  const candidates: Array<{ ref: ClueRef; weight: number }> = [];
  pack.categories.forEach((cat, ci) => {
    cat.clues.forEach((_, ri) => {
      candidates.push({ ref: { cat: ci, row: ri }, weight: 1 + ri * 1.5 });
    });
  });
  if (candidates.length === 0) return states;

  const total = pack.categories.reduce((n, c) => n + c.clues.length, 0);
  const count = total >= 20 ? 2 : 1;
  const usedCats = new Set<number>();
  const next = states.map((col) => col.map((s) => ({ ...s })));

  for (let picked = 0; picked < count; picked++) {
    const pool = candidates.filter((c) => !usedCats.has(c.ref.cat));
    if (pool.length === 0) break;
    const sum = pool.reduce((n, c) => n + c.weight, 0);
    let roll = Math.random() * sum;
    let chosen = pool[pool.length - 1];
    for (const c of pool) {
      roll -= c.weight;
      if (roll <= 0) {
        chosen = c;
        break;
      }
    }
    usedCats.add(chosen.ref.cat);
    next[chosen.ref.cat][chosen.ref.row].dailyDouble = true;
  }
  return next;
}

type GameState = {
  phase: GamePhase;
  pack: Pack;
  players: Player[];
  soundOn: boolean;
  answerSeconds: number;

  clueStates: ClueState[][];
  active: ClueRef | null;
  stage: ClueStage;

  /** Player currently holding the buzzer (or the Daily Double player). */
  buzzedPlayerId: string | null;
  lockedOut: string[];
  timerRunning: boolean;
  timeLeft: number;

  /** Player who picks clues; gains control by answering correctly. */
  controlPlayerId: string | null;
  wager: number;
  lastResult: "correct" | "wrong" | "timeUp" | null;

  // ---- actions ----
  setPack: (pack: Pack) => void;
  setPlayers: (players: Player[]) => void;
  setSoundOn: (on: boolean) => void;
  setAnswerSeconds: (n: number) => void;
  startGame: () => void;

  openClue: (ref: ClueRef) => void;
  revealDailyDoubleWager: () => void;
  submitWager: (amount: number) => void;
  buzz: (playerId: string) => void;
  /** Host override for who is taking the Daily Double. */
  setBuzzedPlayer: (playerId: string) => void;
  tick: () => void;
  judge: (correct: boolean) => void;
  revealAnswer: () => void;
  awardTo: (playerId: string) => void;
  closeClue: () => void;

  adjustScore: (playerId: string, delta: number) => void;
  setControl: (playerId: string) => void;
  goToFinal: () => void;
  playAgain: () => void;
  backToSetup: () => void;
};

export const useGame = create<GameState>((set, get) => ({
  phase: "setup",
  pack: SAMPLE_PACK,
  players: [makePlayer(0), makePlayer(1)],
  soundOn: true,
  answerSeconds: 8,

  clueStates: [],
  active: null,
  stage: "question",
  buzzedPlayerId: null,
  lockedOut: [],
  timerRunning: false,
  timeLeft: 0,
  controlPlayerId: null,
  wager: 0,
  lastResult: null,

  setPack: (pack) => set({ pack }),
  setPlayers: (players) => set({ players }),
  setSoundOn: (on) => {
    setSoundEnabled(on);
    set({ soundOn: on });
  },
  setAnswerSeconds: (n) => set({ answerSeconds: n }),

  startGame: () => {
    const { pack, players, soundOn } = get();
    setSoundEnabled(soundOn);
    const states = assignDailyDoubles(pack, emptyClueStates(pack));
    set({
      phase: "board",
      clueStates: states,
      players: players.map((p) => ({ ...p, score: 0 })),
      controlPlayerId: players[0]?.id ?? null,
      active: null,
      buzzedPlayerId: null,
      lockedOut: [],
      timerRunning: false,
      lastResult: null,
    });
  },

  openClue: (ref) => {
    const { clueStates, controlPlayerId, players } = get();
    const state = clueStates[ref.cat]?.[ref.row];
    if (!state || state.completed) return;

    if (state.dailyDouble) {
      playSound("dailyDouble");
      set({
        active: ref,
        stage: "daily-double",
        buzzedPlayerId: controlPlayerId ?? players[0]?.id ?? null,
        lockedOut: [],
        timerRunning: false,
        timeLeft: 0,
        wager: 0,
        lastResult: null,
      });
    } else {
      playSound("cardOpen");
      set({
        active: ref,
        stage: "question",
        buzzedPlayerId: null,
        lockedOut: [],
        timerRunning: false,
        timeLeft: 0,
        wager: 0,
        lastResult: null,
      });
    }
  },

  revealDailyDoubleWager: () => set({ stage: "wager" }),

  submitWager: (amount) => {
    const { answerSeconds } = get();
    playSound("cardOpen");
    set({
      wager: amount,
      stage: "question",
      timerRunning: true,
      timeLeft: answerSeconds,
    });
  },

  buzz: (playerId) => {
    const { stage, buzzedPlayerId, lockedOut, answerSeconds, active, clueStates } =
      get();
    if (stage !== "question" || buzzedPlayerId || !active) return;
    if (clueStates[active.cat]?.[active.row]?.dailyDouble) return;
    if (lockedOut.includes(playerId)) return;
    playSound("buzzer");
    set({ buzzedPlayerId: playerId, timerRunning: true, timeLeft: answerSeconds });
  },

  setBuzzedPlayer: (playerId) =>
    set({ buzzedPlayerId: playerId, controlPlayerId: playerId }),

  tick: () => {
    const { timerRunning, timeLeft } = get();
    if (!timerRunning) return;
    const next = Math.max(0, +(timeLeft - 0.1).toFixed(1));
    if (next <= 0) {
      set({ timeLeft: 0, timerRunning: false });
      playSound("timeUp");
      get().judge(false);
      set({ lastResult: "timeUp" });
      return;
    }
    if (Math.ceil(next) !== Math.ceil(timeLeft) && next <= 3) playSound("tick");
    set({ timeLeft: next });
  },

  /** Scores the currently buzzed-in player and either closes out or reopens buzzers. */
  judge: (correct) => {
    const { active, clueStates, buzzedPlayerId, players, wager, lockedOut } = get();
    if (!active || !buzzedPlayerId) return;
    const isDD = clueStates[active.cat]?.[active.row]?.dailyDouble ?? false;
    const clue = get().pack.categories[active.cat]?.clues[active.row];
    const amount = isDD ? wager : (clue?.value ?? 0);

    const scored = players.map((p) =>
      p.id === buzzedPlayerId
        ? { ...p, score: p.score + (correct ? amount : -amount) }
        : p,
    );

    if (correct) {
      playSound("correct");
      set({
        players: scored,
        controlPlayerId: buzzedPlayerId,
        stage: "answer",
        timerRunning: false,
        lastResult: "correct",
      });
      return;
    }

    playSound("wrong");
    const nextLocked = [...lockedOut, buzzedPlayerId];
    const everyoneOut = nextLocked.length >= players.length;
    set({
      players: scored,
      lockedOut: nextLocked,
      buzzedPlayerId: null,
      timerRunning: false,
      timeLeft: 0,
      lastResult: "wrong",
      // Daily Double is a solo shot, and once everyone has missed there is
      // nobody left to buzz — either way, show the answer.
      stage: isDD || everyoneOut ? "answer" : "question",
    });
  },

  revealAnswer: () =>
    set({ stage: "answer", timerRunning: false, buzzedPlayerId: null }),

  /** Host correction from the answer screen: hand the clue's value to anyone. */
  awardTo: (playerId) => {
    const { active, players, clueStates, wager } = get();
    if (!active) return;
    const isDD = clueStates[active.cat]?.[active.row]?.dailyDouble ?? false;
    const clue = get().pack.categories[active.cat]?.clues[active.row];
    const amount = isDD ? wager : (clue?.value ?? 0);
    playSound("correct");
    set({
      players: players.map((p) =>
        p.id === playerId ? { ...p, score: p.score + amount } : p,
      ),
      controlPlayerId: playerId,
      lastResult: "correct",
    });
  },

  closeClue: () => {
    const { active, clueStates } = get();
    if (!active) return;
    const next = clueStates.map((col) => col.map((s) => ({ ...s })));
    next[active.cat][active.row].completed = true;
    const allDone = next.every((col) => col.every((s) => s.completed));
    set({
      clueStates: next,
      active: null,
      buzzedPlayerId: null,
      lockedOut: [],
      timerRunning: false,
      timeLeft: 0,
      lastResult: null,
      stage: "question",
    });
    if (allDone) {
      setTimeout(() => get().goToFinal(), 450);
    }
  },

  adjustScore: (playerId, delta) =>
    set({
      players: get().players.map((p) =>
        p.id === playerId ? { ...p, score: p.score + delta } : p,
      ),
    }),

  setControl: (playerId) => set({ controlPlayerId: playerId }),

  // The victory fanfare is fired by the winner screen so it lands with the confetti.
  goToFinal: () => set({ phase: "final" }),

  playAgain: () => {
    const { pack, players } = get();
    set({
      phase: "board",
      clueStates: assignDailyDoubles(pack, emptyClueStates(pack)),
      players: players.map((p) => ({ ...p, score: 0 })),
      controlPlayerId: players[0]?.id ?? null,
      active: null,
      buzzedPlayerId: null,
      lockedOut: [],
      timerRunning: false,
      timeLeft: 0,
      lastResult: null,
      stage: "question",
    });
  },

  backToSetup: () => set({ phase: "setup", active: null }),
}));

/** Convenience selector for the clue behind the currently open card. */
export function activeClue(
  pack: Pack,
  ref: ClueRef | null,
): (Clue & { category: string }) | null {
  if (!ref) return null;
  const cat = pack.categories[ref.cat];
  const clue = cat?.clues[ref.row];
  if (!cat || !clue) return null;
  return { ...clue, category: cat.name };
}

export const money = (n: number) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US")}`;
