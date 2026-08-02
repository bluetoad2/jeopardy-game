"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Eye, SkipForward, X } from "lucide-react";
import BuzzerOverlay from "@/components/BuzzerOverlay/BuzzerOverlay";
import DailyDoubleReveal from "./DailyDoubleReveal";
import WagerPanel from "./WagerPanel";
import { activeClue, money, useGame } from "@/lib/store";

export default function ClueModal() {
  const {
    pack,
    active,
    stage,
    clueStates,
    players,
    buzzedPlayerId,
    lockedOut,
    wager,
    lastResult,
    timerRunning,
    tick,
    buzz,
    judge,
    revealAnswer,
    awardTo,
    closeClue,
    revealDailyDoubleWager,
  } = useGame();

  const clue = activeClue(pack, active);
  const isDD = active
    ? (clueStates[active.cat]?.[active.row]?.dailyDouble ?? false)
    : false;
  const buzzed = players.find((p) => p.id === buzzedPlayerId) ?? null;
  const stake = isDD ? wager : (clue?.value ?? 0);
  // Before the wager is locked in there is nothing to show but the tile's value.
  const wagerLockedIn = stage === "question" || stage === "answer";
  const headerAmount =
    isDD && wagerLockedIn ? wager : (clue?.value ?? 0);

  // Global buzzer keys — live only while a normal clue is on screen and unclaimed.
  useEffect(() => {
    if (!active || stage !== "question" || isDD || buzzedPlayerId) return;
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const pressed = e.key.toUpperCase();
      const player = players.find((p) => p.key === pressed);
      if (!player || lockedOut.includes(player.id)) return;
      e.preventDefault();
      buzz(player.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, stage, isDD, buzzedPlayerId, players, lockedOut, buzz]);

  // Answer countdown.
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [timerRunning, tick]);

  return (
    <AnimatePresence>
      {active && clue && (
        <motion.div
          key="clue"
          // Split padding rather than `p-*` so pb-safe isn't overridden — the
          // judging buttons would otherwise sit under the home indicator.
          className="no-select pb-safe fixed inset-0 z-40 flex flex-col bg-black/80 px-1.5 pt-1.5 backdrop-blur-sm sm:px-6 sm:pb-6 sm:pt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-xl border-2 border-jeopardy-electric/30 bg-gradient-to-b from-jeopardy-tile to-[#050f6b] shadow-2xl sm:rounded-3xl"
            initial={{ scale: 0.35, opacity: 0, rotateX: 45 }}
            animate={{ scale: 1, opacity: 1, rotateX: 0 }}
            exit={{ scale: 0.4, opacity: 0, rotateX: 25 }}
            transition={{ type: "spring", stiffness: 210, damping: 24 }}
            style={{ transformPerspective: 1400 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-black/25 px-3 py-2 sm:gap-3 sm:px-6 sm:py-3">
              <div className="min-w-0">
                <p className="truncate font-display text-sm uppercase tracking-wide text-jeopardy-electric sm:text-xl">
                  {clue.category}
                </p>
                {isDD && (
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-jeopardy-gold">
                    💰 Daily Double
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display text-xl gold-text sm:text-4xl">
                  {money(headerAmount)}
                </span>
                <button
                  onClick={closeClue}
                  title="Close clue (marks it used)"
                  className="rounded-lg p-2 text-white/40 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-3 py-4 sm:px-10 sm:py-6">
              {stage === "wager" ? (
                <WagerPanel />
              ) : (
                <div className="w-full">
                  <motion.p
                    key={stage === "answer" ? "q-small" : "q-big"}
                    className={`mx-auto max-w-4xl text-center font-display uppercase leading-tight text-shadow-hard transition-all ${
                      stage === "answer"
                        ? "text-sm text-white/55 sm:text-2xl"
                        : "text-xl xs:text-2xl sm:text-4xl md:text-5xl short:!text-xl"
                    }`}
                  >
                    {clue.question}
                  </motion.p>

                  {stage === "answer" && (
                    <motion.div
                      initial={{ opacity: 0, rotateX: -90, y: 20 }}
                      animate={{ opacity: 1, rotateX: 0, y: 0 }}
                      transition={{ type: "spring", stiffness: 180, damping: 18 }}
                      style={{ transformPerspective: 1000 }}
                      className="mx-auto mt-4 max-w-4xl rounded-xl border-2 border-jeopardy-gold/60 bg-jeopardy-gold/10 p-3 text-center sm:mt-8 sm:rounded-2xl sm:p-6"
                    >
                      <p className="mb-1.5 text-[10px] uppercase tracking-[0.25em] text-jeopardy-gold/70 sm:mb-2 sm:text-xs sm:tracking-[0.3em]">
                        Correct response
                      </p>
                      <p className="font-display text-xl uppercase leading-tight gold-text sm:text-4xl">
                        {clue.answer}
                      </p>
                    </motion.div>
                  )}

                  {/* Result flash */}
                  {lastResult && (
                    <motion.div
                      key={lastResult + String(buzzedPlayerId)}
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-4 text-center font-display text-2xl sm:mt-6 sm:text-4xl"
                    >
                      {lastResult === "correct" && (
                        <span className="text-emerald-400">✅ Correct!</span>
                      )}
                      {lastResult === "wrong" && (
                        <span className="text-red-400">❌ Nope!</span>
                      )}
                      {lastResult === "timeUp" && (
                        <span className="text-amber-400">⏰ Time&apos;s up!</span>
                      )}
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            {/* Controls */}
            {stage !== "wager" && stage !== "daily-double" && (
              <div className="border-t border-white/10 bg-black/30 p-2 sm:p-4">
                {stage === "question" && (
                  <div className="space-y-3">
                    {isDD ? (
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        {buzzed && (
                          <span className="flex items-center gap-2 rounded-xl border border-jeopardy-gold/50 bg-jeopardy-gold/10 px-4 py-2">
                            <span className="text-2xl">{buzzed.emoji}</span>
                            <span className="font-semibold">{buzzed.name}</span>
                            <span className="text-white/50">wagered</span>
                            <span className="font-display text-xl gold-text">
                              {money(wager)}
                            </span>
                          </span>
                        )}
                      </div>
                    ) : (
                      <BuzzerOverlay />
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                      {buzzed ? (
                        <>
                          <button
                            className="btn-green flex-1 px-3 sm:flex-none sm:px-5"
                            onClick={() => judge(true)}
                          >
                            <Check size={18} /> Correct {money(stake)}
                          </button>
                          <button
                            className="btn-red flex-1 px-3 sm:flex-none sm:px-5"
                            onClick={() => judge(false)}
                          >
                            <X size={18} /> Wrong −{money(stake)}
                          </button>
                        </>
                      ) : (
                        <button className="btn-ghost w-full sm:w-auto" onClick={revealAnswer}>
                          <Eye size={18} /> Reveal Answer
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {stage === "answer" && (
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                    {lastResult !== "correct" && (
                      <>
                        <span className="w-full text-center text-[10px] uppercase tracking-widest text-white/35 sm:w-auto sm:text-xs">
                          Award anyway:
                        </span>
                        {players.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => awardTo(p.id)}
                            className="btn-ghost px-2.5 py-2 text-xs sm:px-3 sm:text-sm"
                            title={`Give ${money(stake)} to ${p.name}`}
                          >
                            <span className="text-base sm:text-lg">{p.emoji}</span>
                            <span className="max-w-[5rem] truncate sm:max-w-none">{p.name}</span>
                          </button>
                        ))}
                      </>
                    )}
                    <button
                      className="btn-gold w-full sm:ml-auto sm:w-auto"
                      onClick={closeClue}
                    >
                      {lastResult === "correct" ? (
                        <>
                          Next Clue <ArrowRight size={18} />
                        </>
                      ) : (
                        <>
                          <SkipForward size={18} /> No One Got It
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {stage === "daily-double" && (
            <DailyDoubleReveal onDone={revealDailyDoubleWager} />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
