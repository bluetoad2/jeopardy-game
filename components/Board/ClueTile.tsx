"use client";

import { motion } from "framer-motion";
import { money } from "@/lib/store";

type Props = {
  value: number | null;
  completed: boolean;
  delay: number;
  onClick: () => void;
};

export default function ClueTile({ value, completed, delay, onClick }: Props) {
  // Rows that a short category doesn't reach render as a quiet placeholder.
  if (value === null) {
    return <div className="h-full w-full rounded-lg bg-white/[0.02]" />;
  }

  if (completed) {
    return (
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 1 }}
        className="flex h-full w-full items-center justify-center rounded-md border border-white/5 bg-black/30 sm:rounded-lg"
      >
        <span className="text-lg opacity-15 sm:text-3xl">✔</span>
      </motion.div>
    );
  }

  return (
    <motion.button
      initial={{ opacity: 0, y: 18, rotateX: -35 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay, type: "spring", stiffness: 220, damping: 20 }}
      whileHover={{ scale: 1.04, y: -3 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="group no-select relative flex h-full w-full items-center justify-center overflow-hidden rounded-md
                 bg-gradient-to-b from-jeopardy-tile to-[#061589] shadow-tile
                 transition-colors hover:from-jeopardy-tileHover hover:to-[#0d29b8] sm:rounded-lg"
    >
      {/* sheen sweep on hover */}
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      <span className="font-display text-[13px] leading-none gold-text xs:text-base sm:text-3xl md:text-4xl lg:text-5xl short:!text-base">
        {money(value)}
      </span>
    </motion.button>
  );
}
