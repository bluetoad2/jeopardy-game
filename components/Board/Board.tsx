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
        className="grid gap-1 sm:gap-2"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {/* Category headers */}
        {pack.categories.map((cat, ci) => (
          <motion.div
            key={`h-${ci}`}
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: ci * 0.05 }}
            className="flex min-h-[2.75rem] items-center justify-center rounded-md
                       bg-gradient-to-b from-jeopardy-purple to-jeopardy-blue px-1 py-1.5
                       text-center shadow-tile sm:min-h-[4.5rem] sm:rounded-lg sm:px-1.5 sm:py-2
                       short:!min-h-[1.6rem] short:!py-0.5"
          >
            <h2 className="hyphens-auto break-words font-display text-[9px] uppercase leading-[1.15] tracking-tight text-white text-shadow-hard xs:text-[10px] sm:text-sm sm:tracking-wide md:text-base lg:text-lg short:!text-[9px] short:!leading-none">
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
                // Phones: fixed row height, because a 6-column aspect ratio at
                // 375px collapses tiles to ~32px tall. Larger screens go back
                // to aspect ratios, flatter as they grow, so a full board fits
                // a laptop or a cast TV without scrolling.
                className="h-[3.25rem] xs:h-[3.75rem] sm:h-auto sm:aspect-[16/7] lg:aspect-[16/6] short:!aspect-auto short:!h-[1.95rem]"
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
