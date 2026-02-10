export interface Question {
  id: string;
  category: string;
  points: 1 | 2 | 3;
  question: string;
  options: string[];
  answer: string;
}

export interface Player {
  id: number;
  name: string;
  score: number;
}

export interface CategoryColor {
  category: string;
  color: string; // Tailwind class partial or hex
  hex: string;
  textColor: string;
}

export type GamePhase = 'setup' | 'instructions' | 'game' | 'turn_transition' | 'game_over';

export interface GameState {
  phase: GamePhase;
  players: Player[];
  currentPlayerIndex: number;
  timeLeft: number; // in seconds
  currentCategory: string | null; // Result of the spin
  activeQuestion: Question | null;
  usedQuestionIds: string[];
  isSpinning: boolean;
  isTimerRunning: boolean;
}
