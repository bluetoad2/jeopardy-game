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
    <div className="no-select pb-safe sticky bottom-0 z-30 w-full border-t border-white/10 bg-jeopardy-navy/85 px-1.5 pt-2 backdrop-blur-md sm:px-4 sm:pb-3 sm:pt-3 short:!pt-1.5">
      {/* Cards flex to fill the bar and wrap on narrow screens. */}
      <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-1.5 sm:gap-2">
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
              // grow-0 on phones so a leftover odd player stays half-width
              // instead of stretching across the whole bar.
              className={`relative flex min-w-0 grow-0 basis-[calc(50%-0.375rem)] items-center gap-1.5 rounded-lg border p-1.5 transition-colors xs:gap-2 sm:min-w-[150px] sm:grow sm:basis-52 sm:gap-3 sm:rounded-xl sm:p-3 short:!p-1.5 ${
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
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-xl sm:h-12 sm:w-12 sm:text-3xl short:!h-8 short:!w-8 short:!text-lg ${p.color} ${
                  isBuzzed ? "animate-pulseRing" : ""
                }`}
              >
                {p.emoji}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-semibold sm:text-base">
                    {p.name}
                  </span>
                  {/* No physical keyboard on a phone — the card itself is the buzzer. */}
                  <span className="keycap hidden h-5 min-w-[1.25rem] px-1 text-[10px] leading-none sm:inline-flex">
                    {p.key}
                  </span>
                </div>
                <div
                  className={`font-display text-base leading-tight sm:text-2xl short:!text-base ${
                    p.score < 0 ? "text-red-400" : "gold-text"
                  }`}
                >
                  {money(p.score)}
                </div>
              </div>

              {/* Host corrections. Kept a comfortable thumb size on phones
                  even though the surrounding card is compact. */}
              <div className="flex shrink-0 flex-col gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    adjustScore(p.id, ADJUST_STEP);
                  }}
                  className="flex h-[30px] w-[30px] items-center justify-center rounded-md border border-white/10 bg-white/5 text-white/50 transition hover:bg-emerald-500/25 hover:text-emerald-200"
                  title={`+$${ADJUST_STEP} (host correction)`}
                >
                  <Plus size={13} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    adjustScore(p.id, -ADJUST_STEP);
                  }}
                  className="flex h-[30px] w-[30px] items-center justify-center rounded-md border border-white/10 bg-white/5 text-white/50 transition hover:bg-red-500/25 hover:text-red-200"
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
