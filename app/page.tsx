"use client";

import { AnimatePresence, motion } from "framer-motion";
import SetupScreen from "@/components/Setup/SetupScreen";
import GameScreen from "@/components/Board/GameScreen";
import WinnerScreen from "@/components/Final/WinnerScreen";
import { useGame } from "@/lib/store";

export default function Home() {
  const phase = useGame((s) => s.phase);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={phase}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.25 }}
      >
        {phase === "setup" && <SetupScreen />}
        {phase === "board" && <GameScreen />}
        {phase === "final" && <WinnerScreen />}
      </motion.div>
    </AnimatePresence>
  );
}
