// src/components/fc-batch01/slides/layouts/ActivitySlides.tsx
'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiCheck,
  FiEye,
  FiRefreshCw,
  FiSearch,
  FiStar,
  FiX,
  FiZap,
} from 'react-icons/fi';
import type {
  ActivityFinerSlide,
  ActivityGoalSlide,
  ActivitySortSlide,
} from '@/data/fc-batch01/types';
import SlideFrame from '../primitives/SlideFrame';
import Reveal from '../primitives/Reveal';
import ActivityHeader from '../primitives/ActivityHeader';
import { useIsPrint } from '../primitives/DeckMode';
import { cn } from '@/lib/utils';

/* ================================================================== */
/* Activity 1 — Search or Research?                                    */
/* ================================================================== */

export function ActivitySort({ slide }: { slide: ActivitySortSlide }) {
  const isPrint = useIsPrint();
  const [open, setOpen] = useState<boolean[]>(() => slide.items.map(() => false));
  const revealed = isPrint ? slide.items.length : open.filter(Boolean).length;

  const toggle = (i: number) =>
    setOpen((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <SlideFrame bodyClassName="pt-11">
      <ActivityHeader
        activity={slide.activity}
        title={slide.title}
        instruction={slide.instruction}
        minutes={slide.minutes}
      />

      <div className="mt-6 grid grid-cols-3 gap-4">
        {slide.items.map((it, i) => {
          const isOpen = isPrint || open[i];
          const isResearch = it.answer === 'research';
          return (
            <Reveal key={it.text} delay={0.15 + i * 0.07} from="scale">
              <button
                type="button"
                onClick={() => toggle(i)}
                disabled={isPrint}
                aria-pressed={isOpen}
                className={cn(
                  'relative flex h-[178px] w-full flex-col overflow-hidden rounded-2xl border p-4 text-left shadow-sm transition-all duration-300',
                  isOpen
                    ? isResearch
                      ? 'border-accent! bg-accent-soft'
                      : 'border-highlight/50! bg-highlight/[0.07]'
                    : 'border-border bg-surface hover:-translate-y-0.5 hover:border-accent/50! hover:shadow-md',
                )}
              >
                <span className="font-mono text-[12px] text-foreground-subtle">Q{i + 1}</span>
                <p className="mt-1 text-[15px] font-semibold leading-snug text-foreground">{it.text}</p>

                <div className="mt-auto">
                  <AnimatePresence mode="wait" initial={false}>
                    {isOpen ? (
                      <motion.div
                        key="answer"
                        initial={isPrint ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider',
                            isResearch ? 'bg-accent text-white' : 'bg-highlight text-white',
                          )}
                        >
                          {isResearch ? <FiZap className="h-3 w-3" /> : <FiSearch className="h-3 w-3" />}
                          {isResearch ? 'Research' : 'Search'}
                        </span>
                        <p className="mt-1.5 text-[12.5px] leading-snug text-foreground-muted">{it.why}</p>
                      </motion.div>
                    ) : (
                      <motion.p
                        key="hint"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-1.5 text-[12.5px] font-medium text-foreground-subtle"
                      >
                        <FiEye className="h-3.5 w-3.5" /> Click to reveal
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </button>
            </Reveal>
          );
        })}
      </div>

      {!isPrint && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-[13px] text-foreground-subtle">
            Revealed <span className="font-mono font-semibold text-foreground">{revealed}</span> / {slide.items.length}
          </p>
          <div className="flex gap-2">
            <SmallButton onClick={() => setOpen(slide.items.map(() => true))} icon={<FiEye />}>
              Reveal all
            </SmallButton>
            <SmallButton onClick={() => setOpen(slide.items.map(() => false))} icon={<FiRefreshCw />}>
              Reset
            </SmallButton>
          </div>
        </div>
      )}
    </SlideFrame>
  );
}

/* ================================================================== */
/* Activity 2 — FINER Check                                            */
/* ================================================================== */

const LETTERS = ['F', 'I', 'N', 'E', 'R'] as const;
const WORDS: Record<(typeof LETTERS)[number], string> = {
  F: 'Feasible',
  I: 'Interesting',
  N: 'Novel',
  E: 'Ethical',
  R: 'Relevant',
};

export function ActivityFiner({ slide }: { slide: ActivityFinerSlide }) {
  const isPrint = useIsPrint();
  const [active, setActive] = useState(0);
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [shown, setShown] = useState(false);

  const cand = slide.candidates[active];

  const choose = (i: number) => {
    setActive(i);
    setTicks({});
    setShown(false);
  };

  if (isPrint) {
    return (
      <SlideFrame bodyClassName="pt-11">
        <ActivityHeader activity={slide.activity} title={slide.title} instruction={slide.instruction} minutes={slide.minutes} />
        <div className="mt-5 space-y-3">
          {slide.candidates.map((c, i) => (
            <div key={c.question} className="grid grid-cols-[1fr_260px] items-center gap-5 rounded-2xl border border-border bg-surface p-4">
              <div>
                <p className="text-[15.5px] font-semibold leading-snug">
                  <span className="mr-2 font-mono text-[12px] text-foreground-subtle">Q{i + 1}</span>
                  {c.question}
                </p>
                <p className="mt-1 text-[13px] leading-snug text-foreground-muted">{c.verdict}</p>
              </div>
              <div className="flex justify-end gap-1.5">
                {LETTERS.map((l) => (
                  <LetterChip key={l} letter={l} on={c.scores[l]} verdict />
                ))}
              </div>
            </div>
          ))}
        </div>
      </SlideFrame>
    );
  }

  const score = LETTERS.filter((l) => cand.scores[l]).length;
  const matches = LETTERS.filter((l) => Boolean(ticks[l]) === cand.scores[l]).length;

  return (
    <SlideFrame bodyClassName="pt-11">
      <ActivityHeader activity={slide.activity} title={slide.title} instruction={slide.instruction} minutes={slide.minutes} />

      <div className="mt-5 grid grid-cols-[300px_1fr] gap-6">
        {/* Question picker */}
        <div className="space-y-2.5">
          {slide.candidates.map((c, i) => (
            <button
              key={c.question}
              type="button"
              onClick={() => choose(i)}
              className={cn(
                'w-full rounded-2xl border p-3.5 text-left text-[14px] leading-snug transition-all',
                i === active
                  ? 'border-accent! bg-accent text-white shadow-md'
                  : 'border-border bg-surface text-foreground hover:border-accent/50!',
              )}
            >
              <span className={cn('mr-1.5 font-mono text-[11px]', i === active ? 'text-white/70' : 'text-foreground-subtle')}>
                Q{i + 1}
              </span>
              {c.question}
            </button>
          ))}
          <div className="rounded-2xl border border-dashed border-highlight/40! bg-highlight/5 p-3.5 text-[12.5px] leading-snug text-foreground-muted">
            <p className="font-bold text-highlight">How to play</p>
            <p className="mt-1">1 · Discuss for one minute</p>
            <p>2 · Tick the letters it passes</p>
            <p>3 · Reveal — then debate any mismatch</p>
          </div>
        </div>

        {/* Scoring board */}
        <div className="rounded-3xl border border-border bg-surface p-5 shadow-sm">
          <p className="font-serif text-[20px] leading-snug">“{cand.question}”</p>

          <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.16em] text-foreground-subtle">
            Your group’s ticks
          </p>
          <div className="mt-2 grid grid-cols-5 gap-2.5">
            {LETTERS.map((l) => {
              const on = Boolean(ticks[l]);
              const agree = shown && on === cand.scores[l];
              return (
                <button
                  key={l}
                  type="button"
                  onClick={() => setTicks((t) => ({ ...t, [l]: !t[l] }))}
                  className={cn(
                    'relative flex flex-col items-center rounded-2xl border-2 py-2.5 transition-all',
                    on ? 'border-accent! bg-accent-soft' : 'border-border bg-background hover:border-accent/40!',
                  )}
                >
                  <span className={cn('font-serif text-[30px] font-bold leading-none', on ? 'text-accent' : 'text-foreground-subtle')}>
                    {l}
                  </span>
                  <span className="mt-1 text-[11.5px] font-semibold text-foreground-muted">{WORDS[l]}</span>
                  {shown && (
                    <span
                      className={cn(
                        'absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full text-white shadow',
                        agree ? 'bg-accent' : 'bg-highlight',
                      )}
                      title={agree ? 'Matches our verdict' : 'Different from our verdict'}
                    >
                      {agree ? <FiCheck className="h-3.5 w-3.5" /> : <FiX className="h-3.5 w-3.5" />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {shown ? (
              <motion.div
                key="verdict"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 rounded-2xl bg-background/80 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    {LETTERS.map((l) => (
                      <LetterChip key={l} letter={l} on={cand.scores[l]} verdict />
                    ))}
                  </div>
                  <span className="text-[13px] font-semibold text-foreground-muted">
                    Our verdict: {score}/5 · you matched {matches}/5
                  </span>
                </div>
                <p className="mt-2 text-[14.5px] leading-snug text-foreground">{cand.verdict}</p>
              </motion.div>
            ) : (
              <motion.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 flex justify-end">
                <SmallButton onClick={() => setShown(true)} icon={<FiEye />} primary>
                  Reveal our verdict
                </SmallButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </SlideFrame>
  );
}

function LetterChip({ letter, on, verdict }: { letter: string; on: boolean; verdict?: boolean }) {
  return (
    <span
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-lg font-serif text-[16px] font-bold',
        on ? 'bg-accent text-white' : verdict ? 'bg-danger/10 text-danger line-through' : 'bg-surface-muted text-foreground-subtle',
      )}
    >
      {letter}
    </span>
  );
}

/* ================================================================== */
/* Activity 3 — Map Your Research Goal                                 */
/* ================================================================== */

const STORE_KEY = 'fc-batch01:class-01:research-goal';

export function ActivityGoal({ slide }: { slide: ActivityGoalSlide }) {
  const isPrint = useIsPrint();
  /* Restore answers the viewer typed earlier in this browser tab. */
  const [saved] = useState(readSavedGoal);
  const [values, setValues] = useState<Record<string, string>>(saved.values);
  const [name, setName] = useState(saved.name);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ values, name }));
    } catch {
      /* ignore */
    }
  }, [values, name]);

  const data = isPrint ? slide.example : values;
  const filled = slide.fields.filter((f) => (data[f.key] ?? '').trim()).length;

  return (
    <SlideFrame bodyClassName="pt-11">
      <ActivityHeader activity={slide.activity} title={slide.title} instruction={slide.instruction} minutes={slide.minutes} />

      <div className="mt-5 grid grid-cols-[1fr_420px] gap-6">
        {/* Questions */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          {slide.fields.map((f, i) => (
            <Reveal key={f.key} delay={0.15 + i * 0.06}>
              <label className="block">
                <span className="text-[13px] font-semibold leading-snug text-foreground">
                  <span className="mr-1.5 font-mono text-[11px] text-accent">{i + 1}.</span>
                  {f.question}
                </span>
                {isPrint ? (
                  <span className="mt-1.5 block rounded-xl border border-border bg-surface px-3 py-2 text-[13.5px] text-foreground-muted">
                    {slide.example[f.key]}
                  </span>
                ) : (
                  <input
                    value={values[f.key] ?? ''}
                    onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface px-3 py-2 text-[13.5px] text-foreground outline-none transition placeholder:text-foreground-subtle/70 focus:border-accent! focus:ring-2 focus:ring-accent/20"
                  />
                )}
              </label>
            </Reveal>
          ))}
          {!isPrint && (
            <div className="col-span-2 mt-1 flex items-center gap-2">
              <SmallButton onClick={() => setValues(slide.example)} icon={<FiStar />}>
                Load example
              </SmallButton>
              <SmallButton
                onClick={() => {
                  setValues({});
                  setName('');
                }}
                icon={<FiRefreshCw />}
              >
                Clear
              </SmallButton>
            </div>
          )}
        </div>

        {/* Live goal card */}
        <Reveal delay={0.3} from="right">
          <div className="relative h-[372px] overflow-hidden rounded-3xl bg-gradient-to-br from-accent to-teal-950 p-6 text-white shadow-xl">
            <div aria-hidden className="absolute -right-16 -top-16 h-48 w-48 rounded-full border-[18px] border-white/10!" />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">My research goal card</p>
            {isPrint ? (
              <p className="mt-1 font-serif text-[22px]">Example researcher</p>
            ) : (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Type your name"
                className="mt-1 w-full border-b border-white/25! bg-transparent font-serif text-[22px] text-white outline-none placeholder:text-white/40 focus:border-white/70!"
              />
            )}

            <dl className="mt-4 space-y-2.5 text-[13.5px]">
              <GoalRow label="Field" value={data.area} />
              <GoalRow label="Problem" value={data.problem} />
              <GoalRow label="Why it matters" value={data.why} />
              <GoalRow label="Who benefits" value={data.who} />
              <GoalRow label="Skills to build" value={data.skills} />
              <GoalRow label="I want to achieve" value={data.achieve} />
            </dl>

            <div className="absolute inset-x-6 bottom-5">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                <motion.div
                  className="h-full rounded-full bg-amber-300"
                  animate={{ width: `${(filled / slide.fields.length) * 100}%` }}
                  initial={false}
                  transition={{ duration: 0.4 }}
                />
              </div>
              <p className="mt-1.5 text-[11.5px] text-white/70">
                {filled === slide.fields.length ? '🎉 Complete — take a screenshot!' : `${filled} of ${slide.fields.length} answered`}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
      <Reveal delay={0.6}>
        <p className="mt-3 text-[13px] font-semibold text-highlight">Outcome: {slide.outcome}</p>
      </Reveal>
    </SlideFrame>
  );
}

function readSavedGoal(): { values: Record<string, string>; name: string } {
  if (typeof window === 'undefined') return { values: {}, name: '' };
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    if (!raw) return { values: {}, name: '' };
    const parsed = JSON.parse(raw) as { values?: Record<string, string>; name?: string };
    return { values: parsed.values ?? {}, name: parsed.name ?? '' };
  } catch {
    return { values: {}, name: '' };
  }
}

function GoalRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="grid grid-cols-[118px_1fr] gap-3">
      <dt className="text-white/60">{label}</dt>
      <dd className={cn('font-medium leading-snug', value?.trim() ? 'text-white' : 'text-white/30')}>
        {value?.trim() || '…'}
      </dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function SmallButton({
  children,
  onClick,
  icon,
  primary,
}: {
  children: React.ReactNode;
  onClick: () => void;
  icon?: React.ReactNode;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors [&_svg]:h-3.5 [&_svg]:w-3.5',
        primary
          ? 'bg-accent text-white hover:bg-accent-hover'
          : 'border border-border bg-surface text-foreground-muted hover:border-accent! hover:text-accent',
      )}
    >
      {icon}
      {children}
    </button>
  );
}
