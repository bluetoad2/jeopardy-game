export type Clue = {
  value: number;
  question: string;
  answer: string;
};

export type Category = {
  name: string;
  clues: Clue[];
};

export type Pack = {
  title: string;
  categories: Category[];
};

export type Player = {
  id: string;
  name: string;
  emoji: string;
  /** Uppercased single character used as this player's buzzer key. */
  key: string;
  score: number;
  color: string;
};

/** Position of a clue on the board. */
export type ClueRef = {
  cat: number;
  row: number;
};

export type ClueState = {
  completed: boolean;
  dailyDouble: boolean;
};

/** Stages a clue card moves through while it is open. */
export type ClueStage =
  | "daily-double" // dramatic DD reveal animation
  | "wager" // DD wager entry
  | "question" // clue visible, buzzers live
  | "answer"; // answer revealed, host awards points

export type GamePhase = "setup" | "board" | "final";
