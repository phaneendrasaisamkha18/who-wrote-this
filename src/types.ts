export type Source = 'human' | 'ai';

export type Format = 'email' | 'review' | 'chat' | 'commit' | 'literary' | 'letter';

export type Clue = {
  quote: string;
  note: string;
};

export type Sample = {
  id: string;
  format: Format;
  source: Source;
  meta?: {
    from?: string;
    subject?: string;
  };
  text: string;
  clues: Clue[];
  explanation: string;
  origin: string;
};

export type Screen = 'cover' | 'round' | 'results';

export type RoundRecord = {
  sample: Sample;
  guess: Source;
  isCorrect: boolean;
};

export type GameStats = {
  score: number;
  total: number;
  accuracyPct: number;
  verdict: string;
  humanCorrect: number;
  humanTotal: number;
  aiCorrect: number;
  aiTotal: number;
  aiGuesses: number;
  biasTitle: string;
  biasLine: string;
  bestStreak: number;
};
