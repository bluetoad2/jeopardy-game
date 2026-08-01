"use client";

import { motion } from "framer-motion";
import ClueTile from "./ClueTile";
import { boardRows, useGame } from "@/lib/store";

export default function Board() {
  const { pack, clueStates, openClue } = useGame();
  const rows = boardRows(pack);
  const cols = pack.categories.length;

  return (
    <div className="w-full">
      <div
        className="grid gap-1.5 sm:gap-2"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {/* Category headers */}
        {pack.categories.map((cat, ci) => (
          <motion.div
            key={`h-${ci}`}
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: ci * 0.05 }}
            className="flex min-h-[3.5rem] items-center justify-center rounded-lg
                       bg-gradient-to-b from-jeopardy-purple to-jeopardy-blue px-1.5 py-2
                       text-center shadow-tile sm:min-h-[4.5rem]"
          >
            <h2 className="font-display text-[10px] uppercase leading-tight tracking-wide text-white text-shadow-hard sm:text-sm md:text-base lg:text-lg">
              {cat.name}
            </h2>
          </motion.div>
        ))}

        {/* Clue tiles, laid out row-major so values line up across categories */}
        {Array.from({ length: rows }).map((_, row) =>
          pack.categories.map((cat, ci) => {
            const clue = cat.clues[row];
            const state = clueStates[ci]?.[row];
            return (
              <div
                key={`${ci}-${row}`}
                // Flatter tiles on bigger screens so a full board fits a laptop
                // or a cast TV without scrolling.
                className="aspect-[16/9] min-h-[52px] sm:aspect-[16/7] lg:aspect-[16/6]"
              >
                <ClueTile
                  value={clue ? clue.value : null}
                  completed={state?.completed ?? false}
                  delay={0.12 + (row * cols + ci) * 0.012}
                  onClick={() => openClue({ cat: ci, row })}
                />
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
