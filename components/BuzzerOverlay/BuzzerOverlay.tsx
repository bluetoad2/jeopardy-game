"use client";

import { motion } from "framer-motion";
import { Hand, Zap } from "lucide-react";
import { useGame } from "@/lib/store";

/**
 * Lives inside the clue card. Shows either the "everyone can buzz" prompt or a
 * spotlight on whoever locked in first, with their countdown.
 */
export default function BuzzerOverlay() {
  const { players, buzzedPlayerId, lockedOut, timeLeft, answerSeconds, buzz } =
    useGame();

  const buzzed = players.find((p) => p.id === buzzedPlayerId) ?? null;
  const pct = answerSeconds > 0 ? Math.max(0, timeLeft / answerSeconds) : 0;
  const urgent = timeLeft <= 3;

  // Deliberately no AnimatePresence here: this lives inside the clue overlay's
  // own exit animation, and a nested presence swap can deadlock the unmount,
  // leaving an invisible full-screen div that eats every click on the board.
  return (
    <>
      {buzzed ? (
        <motion.div
          key="buzzed"
          initial={{ opacity: 0, scale: 0.85, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="relative w-full overflow-hidden rounded-xl border-2 border-jeopardy-gold bg-jeopardy-gold/10 p-2.5 sm:rounded-2xl sm:p-4"
        >
          {/* spotlight wash */}
          <motion.div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 0%, rgba(255,215,0,0.35), transparent 65%)",
            }}
            animate={{ opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />

          <div className="relative flex items-center gap-2.5 sm:gap-4">
            <motion.div
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 14 }}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-2xl shadow-glow sm:h-16 sm:w-16 sm:rounded-2xl sm:text-4xl ${buzzed.color}`}
            >
              {buzzed.emoji}
            </motion.div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-jeopardy-gold sm:gap-2">
                <Zap size={13} className="fill-current" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] sm:text-xs">
                  Buzzed in
                </span>
              </div>
              <div className="truncate font-display text-lg sm:text-3xl">
                {buzzed.name}
              </div>
            </div>

            <div
              className={`font-display text-3xl tabular-nums sm:text-5xl ${
                urgent ? "text-red-400" : "text-white"
              }`}
            >
              <motion.span
                key={Math.ceil(timeLeft)}
                initial={{ scale: 1.5, opacity: 0.4 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                {Math.ceil(timeLeft)}
              </motion.span>
            </div>
          </div>

          {/* countdown bar */}
          <div className="relative mt-3 h-2 w-full overflow-hidden rounded-full bg-black/40">
            <motion.div
              className={`h-full rounded-full ${
                urgent ? "bg-red-500" : "bg-gradient-to-r from-jeopardy-gold to-jeopardy-amber"
              }`}
              animate={{ width: `${pct * 100}%` }}
              transition={{ ease: "linear", duration: 0.1 }}
            />
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="waiting"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full rounded-xl border border-white/10 bg-black/25 p-2.5 sm:rounded-2xl sm:p-4"
        >
          <div className="mb-2 flex items-center justify-center gap-2 text-white/60 sm:mb-3">
            <Hand size={14} />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] sm:text-xs">
              <span className="hidden sm:inline">Buzz in — hit your key</span>
              <span className="sm:hidden">Tap to buzz in</span>
            </span>
          </div>
          {/* On a phone these buttons are the buzzers, so they get equal width
              and a full-height tap target instead of being chips. */}
          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
            {players.map((p) => {
              const out = lockedOut.includes(p.id);
              return (
                <button
                  key={p.id}
                  disabled={out}
                  onClick={() => buzz(p.id)}
                  className={`flex min-w-0 flex-1 basis-[calc(33.333%-0.5rem)] flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5 transition sm:flex-none sm:basis-auto sm:flex-row sm:gap-2 sm:px-3 sm:py-2 ${
                    out
                      ? "border-white/5 bg-black/40 opacity-35"
                      : "border-white/15 bg-white/5 hover:-translate-y-0.5 hover:border-jeopardy-gold hover:bg-jeopardy-gold/15 active:scale-95"
                  }`}
                >
                  <span className="text-2xl leading-none sm:text-xl">{p.emoji}</span>
                  <span className="max-w-full truncate text-[11px] font-semibold sm:text-sm">
                    {p.name}
                  </span>
                  <span className="keycap hidden h-6 min-w-[1.5rem] text-xs sm:inline-flex">
                    {p.key}
                  </span>
                  {out && <span className="text-[10px] text-red-300 sm:text-xs">out</span>}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </>
  );
}
