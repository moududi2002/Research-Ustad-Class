// backend/src/fc-batch01/activities/activities.views.ts

import type { ActivityStatus } from './schemas/activity.schemas';
import type { FinerChoice, FinerKey } from './activities.definition';

export interface QuizItemView {
  id: string;
  text: string;
  hasResponses: boolean;
  /** optionId → whole-number percentage */
  percents: Record<string, number>;
  /** only after the presenter reveals this item */
  answer?: string;
  why?: string;
}

export interface FinerItemView {
  id: string;
  question: string;
  opened: boolean;
  submitted: number;
  /** counts per letter — the FINER board shows them on the slide */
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

export interface ActivityPublicView {
  slug: string;
  kind: 'quiz' | 'finer' | 'goal-card';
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
  /** this browser's own answers (only with clientToken) */
  mine?: Record<string, Record<string, string>>;
}

export interface ActivityAdminView extends ActivityPublicView {
  admin: {
    participants: number;
    quizCounts?: Record<string, Record<string, number>>;
    cards?: (GoalCardView & { hidden: boolean })[];
  };
}

/** Largest-remainder rounding so percentages always add up to 100. */
export function toPercents(ids: string[], counts: Record<string, number>): Record<string, number> {
  const total = ids.reduce((s, id) => s + (counts[id] ?? 0), 0);
  const out: Record<string, number> = {};
  if (!total) {
    ids.forEach((id) => (out[id] = 0));
    return out;
  }
  const raw = ids.map((id) => {
    const exact = ((counts[id] ?? 0) * 100) / total;
    return { id, floor: Math.floor(exact), rem: exact - Math.floor(exact) };
  });
  let left = 100 - raw.reduce((s, r) => s + r.floor, 0);
  raw.forEach((r) => (out[r.id] = r.floor));
  [...raw]
    .sort((a, b) => b.rem - a.rem)
    .forEach((r) => {
      if (left > 0) {
        out[r.id] += 1;
        left -= 1;
      }
    });
  return out;
}
