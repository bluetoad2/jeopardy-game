# 🎉 Jeopardy Night!

A playful, local-multiplayer Jeopardy game show for phones, laptops, iPads, and TVs you cast a browser to. Upload your own question packs, buzz in on the keyboard (or by tapping), hunt for Daily Doubles, and crown a champion with confetti.

Built with Next.js 15 (App Router) + TypeScript + Tailwind + Framer Motion. No backend, no database, no API keys — it deploys to Vercel as a static page.

## Quick start

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

## How a game runs

1. **Setup** — pick 2–6 players, name them, give each an emoji and a buzzer key (defaults: `A S D F J K`), set the answer timer (5–15s), and load a pack. The built-in *Fun Trivia Night* pack is ready to go.
2. **The board** — the player wearing the 👑 picks a tile. Click it and the clue takes over the screen.
3. **Buzzing** — everyone races to hit their key (or taps their card at the bottom on a touchscreen). First to lock in gets a spotlight and the countdown. Mark them **Correct** or **Wrong**; a wrong answer costs them the clue's value and reopens the buzzers for everyone else. Running out the clock counts as wrong.
4. **Daily Doubles** — 1–2 tiles are secretly flagged at the start of every game. Whoever picks one gets the fanfare, then wagers alone: up to their score, or up to $1,000 if they're below that. Buzzers stay off.
5. **Finale** — clear the last tile and the Final Round screen fires automatically: standings, podium, medals, and confetti. Then **Play Again** (reshuffles the Daily Doubles) or **Load New Pack**.

Host controls live in the header: mute sounds, open the how-to-play card, end the game early (🏆), or quit to setup. Every player card has small `+`/`−` buttons that nudge a score by $100 for corrections.

## Writing your own pack

A pack is one JSON file. Drop it on the upload screen — it's validated before you can start, with messages that point at the exact category and clue that's wrong.

```json
{
  "title": "Fun Trivia Night",
  "categories": [
    {
      "name": "Pop Culture",
      "clues": [
        {
          "value": 200,
          "question": "This famous cartoon cat loves lasagna.",
          "answer": "Who is Garfield?"
        },
        { "value": 400, "question": "...", "answer": "..." }
      ]
    }
  ]
}
```

- `question` is what the board shows; `answer` is the response revealed afterwards (phrase it as a question for full game-show credit).
- Values are yours to choose — $200–$1000 is traditional, but any positive numbers work.
- Up to 8 categories render comfortably. Categories may have different numbers of clues; short columns just leave a gap.

[`public/sample-pack.json`](public/sample-pack.json) is the working example, and the **Template** button in the upload dialog downloads it.

## Deploying to Vercel

Push the repo and import it at [vercel.com/new](https://vercel.com/new) — the defaults are correct (Next.js preset, `npm run build`, zero environment variables). Or from the CLI:

```bash
npx vercel --prod
```

## Project layout

```
app/                     App Router entry, global styles
components/
  Board/                 Board grid, tiles, in-game screen shell
  BuzzerOverlay/         Buzz-in prompt, spotlight, countdown
  ClueModal/             Clue card, Daily Double splash, wager panel
  Scoreboard/            Sticky player bar with scores and manual adjust
  Setup/                 Player/pack/options setup
  Final/                 Podium, winner reveal, confetti
  UploadModal/           Pack upload, paste, and validation UI
lib/
  store.ts               Zustand game state — the whole rulebook
  sounds.ts              Web Audio effects, synthesised (no audio files)
  validate.ts            Pack validation with friendly errors
  types.ts               Shared types
public/sample-pack.json  Built-in pack, also the downloadable template
```

## On a phone

The full 6×5 board fits on a phone screen in both orientations — no pinching, no side-scrolling. A few things change automatically below the `sm` breakpoint:

- **Tapping replaces the keyboard.** Buzzer keys are hidden (a phone has none) and everyone buzzes by tapping their own card in the bottom bar, or the big buttons on the clue card.
- **Rows get a fixed height** instead of an aspect ratio, so six columns at 375px don't collapse into unreadably thin slivers.
- **Held sideways**, a phone is wide enough to match `sm:` but only ~390px tall, so a `short:` variant (`max-height: 500px`) compacts the header, tiles, and scoreboard to keep the board on one screen.
- Layout respects notch and home-indicator safe areas, and taps skip the 300ms delay.

## Notes

- **Sound** is generated live with the Web Audio API — card open, buzzer, Daily Double fanfare, correct/wrong stings, countdown ticks, and a victory theme. Browsers only allow audio after a user gesture, so the first click on the setup screen unlocks it.
- **State is in memory.** Refreshing the page starts over, which keeps the app dependency-free; don't reload mid-game.
