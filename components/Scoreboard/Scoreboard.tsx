"use client";

import { motion } from "framer-motion";
import { Crown, Minus, Plus } from "lucide-react";
import { money, useGame } from "@/lib/store";

const ADJUST_STEP = 100;

export default function Scoreboard() {
  const {
    players,
    buzzedPlayerId,
    lockedOut,
    controlPlayerId,
    active,
    stage,
    clueStates,
    adjustScore,
    buzz,
    setControl,
  } = useGame();

  const isDailyDouble = active
    ? (clueStates[active.cat]?.[active.row]?.dailyDouble ?? false)
    : false;
  const buzzersLive =
    !!active && stage === "question" && !isDailyDouble && !buzzedPlayerId;

  return (
    <div className="sticky bottom-0 z-30 w-full border-t border-white/10 bg-jeopardy-navy/85 px-2 py-2.5 backdrop-blur-md sm:px-4 sm:py-3">
      {/* Cards flex to fill the bar and wrap on narrow screens. */}
      <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-2">
        {players.map((p) => {
          const isBuzzed = buzzedPlayerId === p.id;
          const isOut = lockedOut.includes(p.id);
          const hasControl = controlPlayerId === p.id;

          return (
            <motion.div
              key={p.id}
              layout
              animate={
                isBuzzed
                  ? { scale: 1.04, y: -4 }
                  : { scale: 1, y: 0 }
              }
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              onClick={() => {
                if (buzzersLive && !isOut) buzz(p.id);
                else if (!active) setControl(p.id);
              }}
              className={`relative flex min-w-[150px] flex-1 basis-[calc(50%-0.5rem)] items-center gap-2 rounded-xl border p-2 transition-colors sm:basis-52 sm:gap-3 sm:p-3 ${
                isBuzzed
                  ? "border-jeopardy-gold bg-jeopardy-gold/15 shadow-glow"
                  : isOut
                    ? "border-white/5 bg-black/40 opacity-40"
                    : "border-white/10 bg-black/30"
              } ${buzzersLive && !isOut ? "cursor-pointer hover:border-jeopardy-electric" : !active ? "cursor-pointer hover:border-white/25" : ""}`}
            >
              {hasControl && (
                <span
                  className="absolute -top-2 left-2 rounded-full bg-jeopardy-gold px-1.5 py-0.5 text-[10px] font-bold text-jeopardy-navy"
                  title="Picks the next clue"
                >
                  <Crown size={11} className="inline" />
                </span>
              )}

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-2xl sm:h-12 sm:w-12 sm:text-3xl ${p.color} ${
                  isBuzzed ? "animate-pulseRing" : ""
                }`}
              >
                {p.emoji}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-semibold sm:text-base">
                    {p.name}
                  </span>
                  <span className="keycap h-5 min-w-[1.25rem] px-1 text-[10px] leading-none">
                    {p.key}
                  </span>
                </div>
                <div
                  className={`font-display text-lg leading-tight sm:text-2xl ${
                    p.score < 0 ? "text-red-400" : "gold-text"
                  }`}
                >
                  {money(p.score)}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    adjustScore(p.id, ADJUST_STEP);
                  }}
                  className="rounded-md border border-white/10 bg-white/5 p-1 text-white/50 transition hover:bg-emerald-500/25 hover:text-emerald-200"
                  title={`+$${ADJUST_STEP} (host correction)`}
                >
                  <Plus size={13} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    adjustScore(p.id, -ADJUST_STEP);
                  }}
                  className="rounded-md border border-white/10 bg-white/5 p-1 text-white/50 transition hover:bg-red-500/25 hover:text-red-200"
                  title={`-$${ADJUST_STEP} (host correction)`}
                >
                  <Minus size={13} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
