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
          className="relative w-full overflow-hidden rounded-2xl border-2 border-jeopardy-gold bg-jeopardy-gold/10 p-4"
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

          <div className="relative flex items-center gap-4">
            <motion.div
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 14 }}
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-4xl shadow-glow ${buzzed.color}`}
            >
              {buzzed.emoji}
            </motion.div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-jeopardy-gold">
                <Zap size={16} className="fill-current" />
                <span className="text-xs font-bold uppercase tracking-[0.2em]">
                  Buzzed in
                </span>
              </div>
              <div className="truncate font-display text-2xl sm:text-3xl">
                {buzzed.name}
              </div>
            </div>

            <div
              className={`font-display text-4xl tabular-nums sm:text-5xl ${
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
          className="w-full rounded-2xl border border-white/10 bg-black/25 p-4"
        >
          <div className="mb-3 flex items-center justify-center gap-2 text-white/60">
            <Hand size={16} />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">
              Buzz in — hit your key
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {players.map((p) => {
              const out = lockedOut.includes(p.id);
              return (
                <button
                  key={p.id}
                  disabled={out}
                  onClick={() => buzz(p.id)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 transition ${
                    out
                      ? "border-white/5 bg-black/40 opacity-35"
                      : "border-white/15 bg-white/5 hover:-translate-y-0.5 hover:border-jeopardy-gold hover:bg-jeopardy-gold/15 active:scale-95"
                  }`}
                >
                  <span className="text-xl">{p.emoji}</span>
                  <span className="hidden text-sm font-semibold sm:inline">
                    {p.name}
                  </span>
                  <span className="keycap h-6 min-w-[1.5rem] text-xs">{p.key}</span>
                  {out && <span className="text-xs text-red-300">out</span>}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </>
  );
}
