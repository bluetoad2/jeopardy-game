"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileJson,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { parseAndValidate } from "@/lib/validate";
import { SAMPLE_PACK } from "@/lib/store";
import { playSound } from "@/lib/sounds";
import type { Pack } from "@/lib/types";

type Props = {
  open: boolean;
  onClose: () => void;
  onLoad: (pack: Pack) => void;
};

const TEMPLATE = `{
  "title": "My Trivia Night",
  "categories": [
    {
      "name": "Pop Culture",
      "clues": [
        { "value": 200, "question": "This cartoon cat loves lasagna.", "answer": "Who is Garfield?" },
        { "value": 400, "question": "...", "answer": "..." }
      ]
    }
  ]
}`;

export default function UploadModal({ open, onClose, onLoad }: Props) {
  const [text, setText] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [ready, setReady] = useState<Pack | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const check = useCallback((raw: string) => {
    setText(raw);
    setReady(null);
    setErrors([]);
    setWarnings([]);
    if (raw.trim() === "") return;

    const result = parseAndValidate(raw);
    if (result.ok) {
      setReady(result.pack);
      setWarnings(result.warnings);
      playSound("select");
    } else {
      setErrors(result.errors);
    }
  }, []);

  const readFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => check(String(reader.result ?? ""));
      reader.onerror = () => setErrors(["Could not read that file. Try again?"]);
      reader.readAsText(file);
    },
    [check],
  );

  const clueCount = ready
    ? ready.categories.reduce((n, c) => n + c.clues.length, 0)
    : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="panel my-auto w-full max-w-2xl overflow-hidden bg-jeopardy-plum/90 p-4 shadow-2xl sm:p-6"
            initial={{ scale: 0.92, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl gold-text sm:text-3xl">Load a Game Pack</h2>
                <p className="mt-1 text-sm text-white/60">
                  Drop a JSON file, or paste it below. We&apos;ll check it before you play.
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {/* Drop zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) readFile(file);
              }}
              onClick={() => fileInput.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-5 text-center transition sm:p-8 ${
                dragging
                  ? "border-jeopardy-gold bg-jeopardy-gold/10"
                  : "border-white/20 hover:border-jeopardy-electric hover:bg-white/5"
              }`}
            >
              <UploadCloud
                className={dragging ? "text-jeopardy-gold" : "text-jeopardy-electric"}
                size={36}
              />
              <p className="font-semibold">Drop your <code>.json</code> pack here</p>
              <p className="text-sm text-white/50">or click to browse</p>
              <input
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readFile(file);
                  e.target.value = "";
                }}
              />
            </div>

            <div className="my-4 flex items-center gap-3 text-xs uppercase tracking-widest text-white/35">
              <span className="h-px flex-1 bg-white/10" />
              or paste JSON
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <textarea
              value={text}
              onChange={(e) => check(e.target.value)}
              spellCheck={false}
              placeholder={TEMPLATE}
              className="field h-40 resize-y font-mono text-xs leading-relaxed"
            />

            {/* Validation feedback */}
            <AnimatePresence mode="popLayout">
              {errors.length > 0 && (
                <motion.div
                  key="err"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 overflow-hidden"
                >
                  <div className="rounded-xl border border-red-400/40 bg-red-500/10 p-4">
                    <div className="mb-2 flex items-center gap-2 font-bold text-red-300">
                      <AlertTriangle size={18} /> {errors.length} problem
                      {errors.length > 1 ? "s" : ""} found
                    </div>
                    <ul className="space-y-1.5 text-sm text-red-100/90">
                      {errors.slice(0, 8).map((e, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-red-400">•</span>
                          <span>{e}</span>
                        </li>
                      ))}
                      {errors.length > 8 && (
                        <li className="text-red-200/60">
                          …and {errors.length - 8} more.
                        </li>
                      )}
                    </ul>
                  </div>
                </motion.div>
              )}

              {ready && (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 overflow-hidden"
                >
                  <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4">
                    <div className="flex items-center gap-2 font-bold text-emerald-300">
                      <CheckCircle2 size={18} /> Looks great!
                    </div>
                    <p className="mt-1 text-sm text-emerald-100/80">
                      <strong>{ready.title}</strong> — {ready.categories.length}{" "}
                      categories, {clueCount} clues.
                    </p>
                    {warnings.map((w, i) => (
                      <p key={i} className="mt-2 text-xs text-amber-200/80">
                        ⚠️ {w}
                      </p>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                className="btn-gold flex-1 sm:flex-none"
                disabled={!ready}
                onClick={() => {
                  if (ready) {
                    onLoad(ready);
                    onClose();
                  }
                }}
              >
                <FileJson size={18} /> Use This Pack
              </button>
              <button
                className="btn-blue"
                onClick={() => {
                  onLoad(SAMPLE_PACK);
                  playSound("select");
                  onClose();
                }}
              >
                <Sparkles size={18} /> Use Sample Pack
              </button>
              <a
                href="/sample-pack.json"
                download="sample-pack.json"
                className="btn-ghost ml-auto text-sm"
              >
                <Download size={16} /> Template
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
