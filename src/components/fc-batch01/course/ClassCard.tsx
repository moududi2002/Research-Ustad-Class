// src/components/fc-batch01/course/ClassCard.tsx
'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FiArrowUpRight,
  FiCalendar,
  FiCheck,
  FiDownload,
  FiLock,
  FiMic,
} from 'react-icons/fi';
import type { FcClassCard } from '@/data/fc-batch01/types';
import { cn } from '@/lib/utils';

export default function ClassCard({ item, index }: { item: FcClassCard; index: number }) {
  const available = item.status === 'available' && item.href;

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl font-serif leading-none',
            available ? 'bg-accent text-white shadow-md' : 'bg-surface-muted text-foreground-subtle',
          )}
        >
          <span className="text-[9px] font-sans font-bold uppercase tracking-wider opacity-80">Class</span>
          <span className="text-xl font-semibold">{String(item.number).padStart(2, '0')}</span>
        </span>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider',
            available
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
          )}
        >
          {available ? <FiCheck className="h-3 w-3" aria-hidden /> : <FiLock className="h-3 w-3" aria-hidden />}
          {available ? 'Slides ready' : 'Coming soon'}
        </span>
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">{item.shortTitle}</p>
      <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-foreground">{item.title}</h3>

      <ul className="mt-4 space-y-1.5">
        {item.topics.map((t) => (
          <li key={t} className="flex items-start gap-2 text-sm leading-snug text-foreground-muted">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/60" />
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-auto space-y-1.5 border-t border-border pt-4 text-xs text-foreground-subtle">
        <p className="flex items-center gap-1.5">
          <FiCalendar className="h-3.5 w-3.5" aria-hidden />
          {item.date} · 8:00 PM (BST)
        </p>
        <p className="flex items-start gap-1.5">
          <FiMic className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>
            <span className="font-medium text-foreground-muted">{item.keynote}</span> (keynote) ·{' '}
            {item.guest} (guest)
          </span>
        </p>
      </div>
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.25 + index * 0.08 }}
      className="flex flex-col"
    >
      {available ? (
        <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border-2 border-accent/40! bg-surface p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-accent! hover:shadow-xl">
          <Link href={item.href!} className="absolute inset-0 z-10" aria-label={`Open Class ${item.number} slides`} />
          {body}
          <div className="relative z-20 mt-5 flex items-center gap-2">
            <Link
              href={item.href!}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              Open slides
              <FiArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <a
              href={`${item.href}/print`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2.5 text-sm font-medium text-foreground-muted transition-colors hover:border-accent! hover:text-accent"
              aria-label={`Class ${item.number} printable PDF view`}
            >
              <FiDownload className="h-4 w-4" aria-hidden />
              PDF
            </a>
          </div>
        </div>
      ) : (
        <div
          aria-disabled
          className="relative flex h-full flex-col rounded-3xl border border-dashed border-border bg-surface/60 p-6"
        >
          {body}
          <div className="mt-5 rounded-full border border-dashed border-border py-2.5 text-center text-sm font-medium text-foreground-subtle">
            Slides will be published before the class
          </div>
        </div>
      )}
    </motion.div>
  );
}
