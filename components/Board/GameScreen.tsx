"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HelpCircle, LogOut, Trophy, Volume2, VolumeX, X } from "lucide-react";
import Board from "./Board";
import ClueModal from "@/components/ClueModal/ClueModal";
import Scoreboard from "@/components/Scoreboard/Scoreboard";
import { useGame } from "@/lib/store";

export default function GameScreen() {
  const { pack, clueStates, soundOn, setSoundOn, backToSetup, goToFinal } =
    useGame();
  const [help, setHelp] = useState(false);

  const tiles = clueStates.flat();
  const left = tiles.filter((s) => !s.completed).length;
  const total = tiles.length;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center gap-3 px-3 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl leading-none sm:text-3xl">
            <span className="gold-text">{pack.title}</span>
          </h1>
          <p className="text-xs text-white/40">
            {left > 0 ? `${left} of ${total} clues left` : "Board complete!"}
          </p>
        </div>

        <button
          onClick={() => setHelp(true)}
          className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
          title="How to play"
        >
          <HelpCircle size={20} />
        </button>
        <button
          onClick={() => setSoundOn(!soundOn)}
          className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
          title={soundOn ? "Mute sounds" : "Unmute sounds"}
        >
          {soundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
        <button
          onClick={goToFinal}
          className="rounded-lg p-2 text-white/50 transition hover:bg-jeopardy-gold/20 hover:text-jeopardy-gold"
          title="End game and show final standings"
        >
          <Trophy size={20} />
        </button>
        <button
          onClick={backToSetup}
          className="rounded-lg p-2 text-white/50 transition hover:bg-red-500/20 hover:text-red-300"
          title="Quit to setup"
        >
          <LogOut size={20} />
        </button>
      </header>

      <main className="flex flex-1 items-center px-2 pb-4 sm:px-4">
        <Board />
      </main>

      <Scoreboard />
      <ClueModal />

      <AnimatePresence>
        {help && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setHelp(false)}
          >
            <motion.div
              className="panel w-full max-w-lg bg-jeopardy-plum/95 p-6"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-2xl gold-text">How to Play</h2>
                <button
                  onClick={() => setHelp(false)}
                  className="rounded-lg p-2 text-white/50 hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>
              <ul className="space-y-3 text-sm text-white/75">
                <li>
                  👑 The player with the crown picks the next clue. Click any tile
                  to open it.
                </li>
                <li>
                  ⌨️ Once a clue is up, everyone races to hit their buzzer key — or
                  taps their card at the bottom on a touchscreen.
                </li>
                <li>
                  ⏱️ The first to buzz gets the countdown. Mark them{" "}
                  <span className="text-emerald-300">Correct</span> or{" "}
                  <span className="text-red-300">Wrong</span>; a wrong answer
                  reopens the buzzers for everyone else.
                </li>
                <li>
                  💰 Daily Doubles are hidden on the board. Whoever picks one
                  wagers alone — no buzzers, no competition.
                </li>
                <li>
                  ➕➖ Need to fix a score? Use the small +/− buttons on any player
                  card ($100 a tap).
                </li>
                <li>
                  🏆 Clear the board and the champion is crowned automatically.
                </li>
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
