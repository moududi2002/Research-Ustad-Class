// src/data/fc-batch01/live/activity-types.ts
//
// Mirrors backend/src/fc-batch01/activities/activities.views.ts.

export type ActivityStatus = 'idle' | 'live' | 'ended';
export type FinerKey = 'F' | 'I' | 'N' | 'E' | 'R';
export type FinerChoice = 'yes' | 'no' | 'unsure';

export interface QuizItemView {
  id: string;
  text: string;
  hasResponses: boolean;
  percents: Record<string, number>;
  answer?: string;
  why?: string;
}

export interface FinerItemView {
  id: string;
  question: string;
  opened: boolean;
  submitted: number;
  tally: Record<FinerKey, Record<FinerChoice, number>>;
  reveal?: {
    expected: Record<FinerKey, { pass: boolean; why: string; depends?: boolean }>;
    verdict: string;
  };
}

export interface GoalCardView {
  id: string;
  name: string;
  values: Record<string, string>;
  createdAt: string;
}

export interface GapCardView extends GoalCardView {
  verified: boolean;
}

export interface GapModelAnswer {
  gap: string;
  type: string;
  evidence: string;
}

export interface ActivityPublicView {
  slug: string;
  kind: 'quiz' | 'finer' | 'goal-card' | 'gap-matrix';
  title: string;
  status: ActivityStatus;
  currentIndex: number;
  accepting: boolean;
  durationSec: number;
  windowEndsAt: string | null;
  serverNow: string;
  revealed: string[];
  stats: { joined: number; submitted: number; pending: number };
  quiz?: { options: { id: string; label: string; hint: string }[]; items: QuizItemView[] };
  finer?: { items: FinerItemView[] };
  goal?: { fields: { key: string; label: string; maxLength: number }[]; cards: GoalCardView[] };
  gap?: {
    papers: { id: string; label: string }[];
    fields: { key: string; label: string; maxLength: number; evidence?: boolean }[];
    cards: GapCardView[];
    modelAnswer?: GapModelAnswer[];
  };
  mine?: Record<string, Record<string, string>>;
}

export interface ActivityAdminView extends ActivityPublicView {
  admin: {
    participants: number;
    quizCounts?: Record<string, Record<string, number>>;
    cards?: (GoalCardView & { hidden: boolean; verified?: boolean })[];
  };
}

export const FINER_KEYS: FinerKey[] = ['F', 'I', 'N', 'E', 'R'];
export const FINER_WORDS: Record<FinerKey, string> = {
  F: 'Feasible',
  I: 'Interesting',
  N: 'Novel',
  E: 'Ethical',
  R: 'Relevant',
};
export const FINER_CHOICES: { id: FinerChoice; label: string }[] = [
  { id: 'yes', label: 'Yes' },
  { id: 'no', label: 'No' },
  { id: 'unsure', label: 'Unsure' },
];
