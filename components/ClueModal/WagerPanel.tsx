"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Coins } from "lucide-react";
import { money, useGame } from "@/lib/store";
import { playSound } from "@/lib/sounds";

export default function WagerPanel() {
  const { players, buzzedPlayerId, setBuzzedPlayer, submitWager } = useGame();
  const player = players.find((p) => p.id === buzzedPlayerId) ?? players[0];

  // House rule from the show: you can always wager up to $1,000, even broke.
  const max = Math.max(player?.score ?? 0, 1000);
  const [amount, setAmount] = useState(Math.min(500, max));

  useEffect(() => {
    setAmount((a) => Math.min(a, max));
  }, [max]);

  if (!player) return null;

  const commit = () => {
    playSound("select");
    submitWager(Math.max(0, Math.min(amount, max)));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-xl text-center"
    >
      <div className="mb-6 flex flex-col items-center gap-2">
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-3xl shadow-glow sm:h-20 sm:w-20 sm:text-5xl ${player.color}`}
        >
          {player.emoji}
        </motion.div>
        <h2 className="font-display text-xl sm:text-4xl">
          <span className="gold-text">{player.name}</span>, what&apos;s your wager?
        </h2>
        <p className="text-sm text-white/50">
          Current score {money(player.score)} · max wager {money(max)}
        </p>
      </div>

      <div className="panel p-5">
        <div className="mb-4 flex items-center justify-center gap-3">
          <Coins className="text-jeopardy-gold" size={28} />
          <input
            type="number"
            value={amount}
            min={0}
            max={max}
            step={100}
            autoFocus
            onChange={(e) => setAmount(Number(e.target.value))}
            onKeyDown={(e) => e.key === "Enter" && commit()}
            inputMode="numeric"
            className="w-36 rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-center font-display text-3xl text-jeopardy-gold outline-none focus:border-jeopardy-gold sm:w-48 sm:px-4 sm:py-3 sm:text-4xl"
          />
        </div>

        <input
          type="range"
          min={0}
          max={max}
          step={Math.max(50, Math.round(max / 40 / 50) * 50)}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="mb-4 w-full accent-jeopardy-gold"
        />

        <div className="flex flex-wrap justify-center gap-2">
          {[200, 500, 1000].map(
            (v) =>
              v <= max && (
                <button
                  key={v}
                  onClick={() => setAmount(v)}
                  className="btn-ghost px-4 py-2 text-sm"
                >
                  {money(v)}
                </button>
              ),
          )}
          <button onClick={() => setAmount(max)} className="btn-ghost px-4 py-2 text-sm">
            All in · {money(max)}
          </button>
        </div>
      </div>

      {players.length > 1 && (
        <div className="mt-4">
          <p className="mb-2 text-xs uppercase tracking-widest text-white/35">
            Wrong player? Tap who landed on it
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {players.map((p) => (
              <button
                key={p.id}
                onClick={() => setBuzzedPlayer(p.id)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm transition ${
                  p.id === player.id
                    ? "border-jeopardy-gold bg-jeopardy-gold/15"
                    : "border-white/10 bg-white/5 hover:border-white/30"
                }`}
              >
                <span className="text-lg">{p.emoji}</span> {p.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={commit}
        className="btn-gold mt-4 w-full px-6 py-3.5 font-display text-lg sm:mt-6 sm:w-auto sm:px-10 sm:py-4 sm:text-xl"
      >
        Lock In {money(Math.max(0, Math.min(amount, max)))}
      </button>
    </motion.div>
  );
}
