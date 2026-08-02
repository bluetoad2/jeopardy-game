"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Keyboard,
  Layers,
  Minus,
  Play,
  Plus,
  Timer,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import UploadModal from "@/components/UploadModal/UploadModal";
import {
  DEFAULT_KEYS,
  EMOJI_CHOICES,
  PLAYER_COLORS,
  makePlayer,
  useGame,
} from "@/lib/store";
import { playSound, primeAudio } from "@/lib/sounds";
import type { Player } from "@/lib/types";

export default function SetupScreen() {
  const {
    pack,
    players,
    soundOn,
    answerSeconds,
    setPack,
    setPlayers,
    setSoundOn,
    setAnswerSeconds,
    startGame,
  } = useGame();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [emojiFor, setEmojiFor] = useState<string | null>(null);
  const [listeningFor, setListeningFor] = useState<string | null>(null);

  const clueCount = useMemo(
    () => pack.categories.reduce((n, c) => n + c.clues.length, 0),
    [pack],
  );

  const dupKeys = useMemo(() => {
    const seen = new Map<string, number>();
    players.forEach((p) => seen.set(p.key, (seen.get(p.key) ?? 0) + 1));
    return new Set([...seen.entries()].filter(([, n]) => n > 1).map(([k]) => k));
  }, [players]);

  const namesOk = players.every((p) => p.name.trim() !== "");
  const canStart = dupKeys.size === 0 && namesOk && pack.categories.length > 0;

  const update = (id: string, patch: Partial<Player>) =>
    setPlayers(players.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const setCount = (n: number) => {
    primeAudio();
    playSound("select");
    if (n > players.length) {
      const extra = Array.from({ length: n - players.length }, (_, i) =>
        makePlayer(players.length + i),
      );
      setPlayers([...players, ...extra]);
    } else {
      setPlayers(players.slice(0, n));
    }
  };

  const captureKey = (id: string, e: React.KeyboardEvent) => {
    e.preventDefault();
    if (e.key === "Escape" || e.key === "Tab") {
      setListeningFor(null);
      return;
    }
    if (e.key.length !== 1) return;
    update(id, { key: e.key.toUpperCase() });
    setListeningFor(null);
    playSound("select");
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-3 py-6 sm:px-4 sm:py-12">
      {/* Hero */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 text-center"
      >
        <motion.div
          className="mb-3 inline-block text-6xl"
          animate={{ rotate: [0, -8, 8, -4, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2.5 }}
        >
          🎉
        </motion.div>
        <h1 className="font-display text-4xl leading-none text-shadow-hard xs:text-5xl sm:text-7xl">
          <span className="gold-text">JEOPARDY</span>{" "}
          <span className="text-jeopardy-electric">NIGHT</span>
        </h1>
        <p className="mt-3 text-white/60">
          Grab your friends, pick your buzzer keys, and let&apos;s play.
        </p>
      </motion.header>

      {/* Pack */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="panel mb-6 p-5"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-jeopardy-gold to-jeopardy-amber text-jeopardy-navy">
            <Layers size={26} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-widest text-white/40">
              Game Pack
            </p>
            <h2 className="truncate font-display text-2xl">{pack.title}</h2>
            <p className="text-sm text-white/50">
              {pack.categories.length} categories · {clueCount} clues
            </p>
          </div>
          <button className="btn-blue" onClick={() => setUploadOpen(true)}>
            <Upload size={18} /> Load Pack
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {pack.categories.map((c, i) => (
            <span
              key={i}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70"
            >
              {c.name}
            </span>
          ))}
        </div>
      </motion.section>

      {/* Players */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="panel mb-6 p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl">Players & Teams</h2>
            <p className="text-sm text-white/50">
              <span className="hidden sm:inline">
                Name them, pick an emoji, claim a buzzer key.
              </span>
              <span className="sm:hidden">
                Name them and pick an emoji. On a phone, everyone taps to buzz —
                the keys only matter on a computer.
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/25 p-1.5">
            <button
              className="btn-ghost h-9 w-9 rounded-lg p-0"
              onClick={() => setCount(players.length - 1)}
              disabled={players.length <= 2}
              aria-label="Fewer players"
            >
              <Minus size={16} />
            </button>
            <span className="w-16 text-center font-display text-xl">
              {players.length}
            </span>
            <button
              className="btn-ghost h-9 w-9 rounded-lg p-0"
              onClick={() => setCount(players.length + 1)}
              disabled={players.length >= 6}
              aria-label="More players"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {players.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                className="relative rounded-2xl border border-white/10 bg-black/25 p-3"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() =>
                      setEmojiFor(emojiFor === p.id ? null : p.id)
                    }
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-3xl transition hover:scale-105 ${
                      PLAYER_COLORS[i % PLAYER_COLORS.length]
                    }`}
                    title="Change emoji"
                  >
                    {p.emoji}
                  </button>

                  <div className="min-w-0 flex-1">
                    <input
                      value={p.name}
                      onChange={(e) => update(p.id, { name: e.target.value })}
                      maxLength={18}
                      placeholder={`Player ${i + 1}`}
                      className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1.5 font-semibold outline-none transition focus:border-white/20 focus:bg-black/30"
                    />
                    <div className="mt-1 flex items-center gap-2 px-2">
                      <Keyboard size={14} className="text-white/40" />
                      <button
                        onClick={() => {
                          setListeningFor(p.id);
                          primeAudio();
                        }}
                        onKeyDown={(e) =>
                          listeningFor === p.id && captureKey(p.id, e)
                        }
                        onBlur={() =>
                          listeningFor === p.id && setListeningFor(null)
                        }
                        className={`keycap transition ${
                          listeningFor === p.id
                            ? "animate-pulse border-jeopardy-gold bg-jeopardy-gold/25 text-jeopardy-gold"
                            : dupKeys.has(p.key)
                              ? "border-red-400 bg-red-500/25 text-red-200"
                              : "hover:bg-white/20"
                        }`}
                      >
                        {listeningFor === p.id ? "press…" : p.key}
                      </button>
                      {dupKeys.has(p.key) && (
                        <span className="text-xs text-red-300">
                          key already taken
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {emojiFor === p.id && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="mt-3 grid grid-cols-6 gap-1 rounded-xl border border-white/10 bg-jeopardy-plum/95 p-2 xs:grid-cols-8"
                    >
                      {EMOJI_CHOICES.map((e) => (
                        <button
                          key={e}
                          onClick={() => {
                            update(p.id, { emoji: e });
                            setEmojiFor(null);
                            playSound("select");
                          }}
                          className="rounded-lg p-1.5 text-2xl transition hover:scale-125 hover:bg-white/10 sm:p-1 sm:text-xl"
                        >
                          {e}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <button
          onClick={() => {
            setPlayers(
              players.map((p, i) => ({ ...p, key: DEFAULT_KEYS[i] ?? String(i + 1) })),
            );
            playSound("select");
          }}
          // Buzzer keys are a desktop-only concern, so this shortcut is too.
          className="mt-1 hidden py-2 text-xs text-white/40 underline underline-offset-4 transition hover:text-white/70 sm:inline-block"
        >
          Reset buzzer keys to {DEFAULT_KEYS.slice(0, players.length).join(" · ")}
        </button>
      </motion.section>

      {/* Options */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="panel mb-8 grid gap-4 p-5 sm:grid-cols-2"
      >
        <button
          onClick={() => {
            primeAudio();
            setSoundOn(!soundOn);
            if (!soundOn) playSound("select");
          }}
          className="flex items-center justify-between rounded-xl border border-white/10 bg-black/25 p-4 transition hover:bg-black/40"
        >
          <span className="flex items-center gap-3">
            {soundOn ? (
              <Volume2 className="text-jeopardy-gold" />
            ) : (
              <VolumeX className="text-white/40" />
            )}
            <span className="font-semibold">Sound Effects</span>
          </span>
          <span
            className={`relative h-7 w-[52px] rounded-full transition ${
              soundOn ? "bg-jeopardy-gold" : "bg-white/15"
            }`}
          >
            <motion.span
              layout
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow ${
                soundOn ? "left-[26px]" : "left-1"
              }`}
            />
          </span>
        </button>

        <div className="rounded-xl border border-white/10 bg-black/25 p-4">
          <div className="mb-3 flex items-center gap-3">
            <Timer className="text-jeopardy-electric" />
            <span className="font-semibold">Answer Timer</span>
            <span className="ml-auto font-display text-xl text-jeopardy-gold">
              {answerSeconds}s
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={15}
            step={1}
            value={answerSeconds}
            onChange={(e) => setAnswerSeconds(Number(e.target.value))}
            className="w-full accent-jeopardy-gold"
          />
        </div>
      </motion.section>

      <div className="flex flex-col items-center gap-3">
        <motion.button
          whileHover={{ scale: canStart ? 1.04 : 1 }}
          whileTap={{ scale: canStart ? 0.97 : 1 }}
          className="btn-gold px-12 py-5 font-display text-2xl tracking-wide"
          disabled={!canStart}
          onClick={() => {
            primeAudio();
            playSound("cardOpen");
            startGame();
          }}
        >
          <Play size={24} /> START THE GAME
        </motion.button>
        {!canStart && (
          <p className="text-sm text-red-300">
            {dupKeys.size > 0
              ? "Every player needs a unique buzzer key."
              : "Give every player a name first."}
          </p>
        )}
      </div>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onLoad={setPack}
      />
    </div>
  );
}
