"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

/** The dramatic full-screen splash that fires before a Daily Double clue. */
export default function DailyDoubleReveal({ onDone }: { onDone: () => void }) {
  // Let the fanfare land, then move on by itself — clicking skips ahead.
  useEffect(() => {
    const id = setTimeout(onDone, 3400);
    return () => clearTimeout(id);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex cursor-pointer items-center justify-center overflow-hidden bg-jeopardy-navy"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.15 }}
      onClick={onDone}
    >
      {/* rotating starburst */}
      <motion.div
        className="absolute h-[200vmax] w-[200vmax]"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, #0A1F9E 0deg 12deg, #1739D6 12deg 24deg)",
        }}
        initial={{ rotate: 0, scale: 0.2 }}
        animate={{ rotate: 360, scale: 1 }}
        transition={{ rotate: { duration: 12, repeat: Infinity, ease: "linear" }, scale: { duration: 1 } }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-jeopardy-navy/70 via-transparent to-jeopardy-navy/90" />

      <motion.div
        className="relative text-center"
        initial={{ scale: 0.2, rotate: -12, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.15 }}
      >
        <motion.div
          className="mb-4 text-7xl sm:text-8xl"
          animate={{ y: [0, -14, 0], rotate: [0, 8, -8, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        >
          💰
        </motion.div>
        <h1 className="font-display text-6xl leading-[0.9] text-shadow-hard sm:text-8xl md:text-9xl">
          <span className="block gold-text">DAILY</span>
          <span className="block text-jeopardy-electric">DOUBLE!</span>
        </h1>
        <motion.p
          className="mt-6 text-sm uppercase tracking-[0.3em] text-white/70"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        >
          Click to place your wager
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
