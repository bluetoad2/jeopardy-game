"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { RotateCcw, Upload } from "lucide-react";
import { money, useGame } from "@/lib/store";
import { playSound } from "@/lib/sounds";
import type { Player } from "@/lib/types";

const MEDALS = ["🥇", "🥈", "🥉"];
const PODIUM_H = ["h-24 sm:h-56", "h-16 sm:h-40", "h-11 sm:h-28"];

function fireConfetti() {
  const end = Date.now() + 2500;
  const colors = ["#FFD700", "#3FC7FF", "#FF5FA2", "#5BFF9B", "#FFFFFF"];
  confetti({ particleCount: 160, spread: 100, origin: { y: 0.6 }, colors });
  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 70,
      origin: { x: 0, y: 0.7 },
      colors,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.7 },
      colors,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}

export default function WinnerScreen() {
  const { players, playAgain, backToSetup } = useGame();
  const [revealed, setRevealed] = useState(false);

  const ranked = useMemo(
    () => [...players].sort((a, b) => b.score - a.score),
    [players],
  );
  const top = ranked[0]?.score ?? 0;
  const winners = ranked.filter((p) => p.score === top);
  const tie = winners.length > 1;

  useEffect(() => {
    const id = setTimeout(() => {
      setRevealed(true);
      fireConfetti();
      playSound("victory");
    }, 1700);
    return () => clearTimeout(id);
    // soundOn is captured by the sound module; this only ever runs once.
  }, []);

  // Podium order: silver, gold, bronze — gold in the middle and tallest. With
  // only two players there is no middle, so the winner simply leads.
  const podium: Array<{ player: Player; place: number }> = [];
  if (ranked.length === 2) {
    podium.push({ player: ranked[0], place: 0 }, { player: ranked[1], place: 1 });
  } else {
    if (ranked[1]) podium.push({ player: ranked[1], place: 1 });
    if (ranked[0]) podium.push({ player: ranked[0], place: 0 });
    if (ranked[2]) podium.push({ player: ranked[2], place: 2 });
  }
  const rest = ranked.slice(3);

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-3 py-6 sm:px-4 sm:py-10">
      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div
            key="suspense"
            className="text-center"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5, filter: "blur(8px)" }}
          >
            <motion.div
              className="mb-6 text-8xl"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 1.6, ease: "easeInOut" }}
            >
              🏆
            </motion.div>
            <h1 className="font-display text-4xl uppercase tracking-[0.2em] text-white/80 sm:text-6xl">
              Final Results
            </h1>
            <motion.div
              className="mx-auto mt-6 h-1.5 w-64 overflow-hidden rounded-full bg-white/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="h-full bg-gradient-to-r from-jeopardy-gold to-jeopardy-electric"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.6, ease: "linear" }}
              />
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            className="w-full max-w-4xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Winner banner */}
            <motion.div
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="mb-8 text-center"
            >
              <motion.div
                className="mb-2 text-6xl sm:text-7xl"
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                👑
              </motion.div>
              <h1 className="text-balance font-display text-3xl leading-none text-shadow-hard xs:text-4xl sm:text-6xl">
                {tie ? (
                  <span className="text-jeopardy-electric">IT&apos;S A TIE!</span>
                ) : (
                  <>
                    <span className="gold-text">{winners[0]?.name}</span>{" "}
                    <span className="text-white">WINS!</span>
                  </>
                )}
              </h1>
              <p className="mt-3 text-lg text-white/60">
                {tie
                  ? `${winners.map((w) => `${w.emoji} ${w.name}`).join(" & ")} — ${money(top)} each 🎉`
                  : `${winners[0]?.emoji} takes it with ${money(top)} 🎉`}
              </p>
            </motion.div>

            {/* Podium */}
            <div className="mb-8 flex items-end justify-center gap-2 sm:gap-6">
              {podium.map(({ player, place }, i) => (
                <motion.div
                  key={player.id}
                  initial={{ y: 120, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 0.25 + i * 0.18,
                    type: "spring",
                    stiffness: 160,
                    damping: 16,
                  }}
                  className="flex w-[6.5rem] flex-col items-center xs:w-28 sm:w-40"
                >
                  <div className="mb-1 text-2xl sm:text-4xl">{MEDALS[place]}</div>
                  <div
                    className={`mb-1.5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-2xl shadow-glow sm:mb-2 sm:h-20 sm:w-20 sm:rounded-2xl sm:text-5xl ${player.color}`}
                  >
                    {player.emoji}
                  </div>
                  <p className="max-w-full truncate text-center text-xs font-semibold sm:text-lg">
                    {player.name}
                  </p>
                  <p className="font-display text-base gold-text sm:text-2xl">
                    {money(player.score)}
                  </p>
                  <div
                    className={`mt-2 w-full rounded-t-xl border-x border-t border-white/15 bg-gradient-to-b ${
                      place === 0
                        ? "from-jeopardy-gold/40 to-jeopardy-gold/5"
                        : "from-white/15 to-white/[0.02]"
                    } ${PODIUM_H[place]}`}
                  >
                    <div className="pt-3 text-center font-display text-3xl text-white/30 sm:text-5xl">
                      {place + 1}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Everyone else */}
            {rest.length > 0 && (
              <div className="panel mx-auto mb-8 max-w-md divide-y divide-white/5 p-2">
                {rest.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-3 px-3 py-2">
                    <span className="w-6 text-center font-display text-white/40">
                      {i + 4}
                    </span>
                    <span className="text-2xl">{p.emoji}</span>
                    <span className="flex-1 truncate font-semibold">{p.name}</span>
                    <span
                      className={`font-display text-lg ${p.score < 0 ? "text-red-400" : "text-white/70"}`}
                    >
                      {money(p.score)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3">
              <button
                className="btn-gold flex-1 whitespace-nowrap px-3 py-3.5 font-display text-base sm:flex-none sm:px-8 sm:py-4 sm:text-xl"
                onClick={() => {
                  playSound("cardOpen");
                  playAgain();
                }}
              >
                <RotateCcw size={20} /> Play Again
              </button>
              <button
                className="btn-blue flex-1 whitespace-nowrap px-3 py-3.5 font-display text-base sm:flex-none sm:px-8 sm:py-4 sm:text-xl"
                onClick={backToSetup}
              >
                <Upload size={20} /> Load New Pack
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
