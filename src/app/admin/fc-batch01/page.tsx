// src/app/admin/fc-batch01/page.tsx
//
// Admin control for Research Foundation Course — Batch 01:
// each class's live ice-breaker and live activities.
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FiArrowLeft } from 'react-icons/fi';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import AdminHeader from '@/components/admin/AdminHeader';
import IcebreakerAdmin from '@/components/fc-batch01/admin/IcebreakerAdmin';
import ActivityAdmin from '@/components/fc-batch01/admin/ActivityAdmin';
import {
  CLASS01_ICEBREAKER_SLUG,
  CLASS01_JOIN_PATH,
  CLASS02_ACTIVITY1,
  CLASS02_ACTIVITY2,
  CLASS02_ACTIVITY3,
  CLASS02_ICEBREAKER,
  CLASS03_ACTIVITY1,
  CLASS03_ACTIVITY2,
  CLASS03_ACTIVITY3,
  CLASS03_ICEBREAKER,
  CLASS04_ACTIVITY1,
  CLASS04_ACTIVITY2,
  CLASS04_ICEBREAKER,
  CLASS05_ACTIVITY1,
  CLASS05_ACTIVITY2,
  CLASS05_ACTIVITY3,
  CLASS05_ICEBREAKER,
  class01Slides,
  class02Slides,
  class03Slides,
  class04Slides,
  class05Slides,
} from '@/data/fc-batch01';
import type { FcSlide } from '@/data/fc-batch01';
import { CLASS01_ACTIVITY1, CLASS01_ACTIVITY2, CLASS01_ACTIVITY3 } from '@/data/fc-batch01/class-01/activities';
import { cn } from '@/lib/utils';

interface Tab {
  id: string;
  label: string;
  type: 'icebreaker' | 'activity';
  slug: string;
  title: string;
  joinPath: string;
  slideHref: string;
}

const slideNo = (slides: FcSlide[], id: string) => slides.findIndex((s) => s.id === id || s.kind === id) + 1;

const CLASSES: { id: string; label: string; tabs: Tab[] }[] = [
  {
    id: 'c1',
    label: 'Class 01 · Research Overview',
    tabs: [
      { id: 'ice', label: 'Ice-breaker', type: 'icebreaker', slug: CLASS01_ICEBREAKER_SLUG, title: 'Class 01 · Let’s Break the Ice!', joinPath: CLASS01_JOIN_PATH, slideHref: `/fc-batch01/class-01#${slideNo(class01Slides, 'icebreaker')}` },
      { id: 'a1', label: 'Activity 01', type: 'activity', slug: CLASS01_ACTIVITY1.slug, title: 'Activity 01 · Search or Research?', joinPath: CLASS01_ACTIVITY1.joinPath, slideHref: `/fc-batch01/class-01#${slideNo(class01Slides, 'activity-sort')}` },
      { id: 'a2', label: 'Activity 02', type: 'activity', slug: CLASS01_ACTIVITY2.slug, title: 'Activity 02 · FINER Check', joinPath: CLASS01_ACTIVITY2.joinPath, slideHref: `/fc-batch01/class-01#${slideNo(class01Slides, 'activity-finer')}` },
      { id: 'a3', label: 'Activity 03', type: 'activity', slug: CLASS01_ACTIVITY3.slug, title: 'Activity 03 · Map Your Research Goal', joinPath: CLASS01_ACTIVITY3.joinPath, slideHref: `/fc-batch01/class-01#${slideNo(class01Slides, 'activity-goal')}` },
    ],
  },
  {
    id: 'c2',
    label: 'Class 02 · Topic Selection & LR',
    tabs: [
      { id: 'ice', label: 'Ice-breaker', type: 'icebreaker', slug: CLASS02_ICEBREAKER.slug, title: 'Class 02 · What’s Your Research Interest?', joinPath: CLASS02_ICEBREAKER.joinPath, slideHref: `/fc-batch01/class-02#${slideNo(class02Slides, 'icebreaker')}` },
      { id: 'a1', label: 'Activity 01', type: 'activity', slug: CLASS02_ACTIVITY1.slug, title: 'Activity 01 · Area, Problem or Topic?', joinPath: CLASS02_ACTIVITY1.joinPath, slideHref: `/fc-batch01/class-02#${slideNo(class02Slides, 'activity-1')}` },
      { id: 'a2', label: 'Activity 02', type: 'activity', slug: CLASS02_ACTIVITY2.slug, title: 'Activity 02 · Name That Gap', joinPath: CLASS02_ACTIVITY2.joinPath, slideHref: `/fc-batch01/class-02#${slideNo(class02Slides, 'activity-2')}` },
      { id: 'a3', label: 'Activity 03', type: 'activity', slug: CLASS02_ACTIVITY3.slug, title: 'Activity 03 · Research Detective', joinPath: CLASS02_ACTIVITY3.joinPath, slideHref: `/fc-batch01/class-02#${slideNo(class02Slides, 'activity-3')}` },
    ],
  },
  {
    id: 'c3',
    label: 'Class 03 · Methodology',
    tabs: [
      { id: 'ice', label: 'Ice-breaker', type: 'activity', slug: CLASS03_ICEBREAKER.slug, title: 'Class 03 · How Would You Investigate This?', joinPath: CLASS03_ICEBREAKER.joinPath, slideHref: `/fc-batch01/class-03#${slideNo(class03Slides, 'icebreaker')}` },
      { id: 'a1', label: 'Activity 01', type: 'activity', slug: CLASS03_ACTIVITY1.slug, title: 'Activity 01 · Design Match (speed round)', joinPath: CLASS03_ACTIVITY1.joinPath, slideHref: `/fc-batch01/class-03#${slideNo(class03Slides, 'activity-1')}` },
      { id: 'a2', label: 'Activity 02', type: 'activity', slug: CLASS03_ACTIVITY2.slug, title: 'Activity 02 · Fix the Questionnaire', joinPath: CLASS03_ACTIVITY2.joinPath, slideHref: `/fc-batch01/class-03#${slideNo(class03Slides, 'activity-2')}` },
      { id: 'a3', label: 'Activity 03', type: 'activity', slug: CLASS03_ACTIVITY3.slug, title: 'Activity 03 · Research Designer — Swap & Review', joinPath: CLASS03_ACTIVITY3.joinPath, slideHref: `/fc-batch01/class-03#${slideNo(class03Slides, 'activity-3')}` },
    ],
  },
  {
    id: 'c4',
    label: 'Class 04 · AI, ML & Experiments',
    tabs: [
      { id: 'ice', label: 'Ice-breaker', type: 'activity', slug: CLASS04_ICEBREAKER.slug, title: 'Class 04 · Can Machines Think and Learn?', joinPath: CLASS04_ICEBREAKER.joinPath, slideHref: `/fc-batch01/class-04#${slideNo(class04Slides, 'icebreaker')}` },
      { id: 'a1', label: 'Activity 01', type: 'activity', slug: CLASS04_ACTIVITY1.slug, title: 'Activity 01 · You Are the Model', joinPath: CLASS04_ACTIVITY1.joinPath, slideHref: `/fc-batch01/class-04#${slideNo(class04Slides, 'activity-1')}` },
      { id: 'a2', label: 'Activity 02', type: 'activity', slug: CLASS04_ACTIVITY2.slug, title: 'Activity 02 · From Dataset to Experimental Evaluation', joinPath: CLASS04_ACTIVITY2.joinPath, slideHref: `/fc-batch01/class-04#${slideNo(class04Slides, 'activity-2')}` },
    ],
  },
  {
    id: 'c5',
    label: 'Class 05 · AI-Powered Workflow',
    tabs: [
      { id: 'ice', label: 'Ice-breaker', type: 'activity', slug: CLASS05_ICEBREAKER.slug, title: 'Class 05 · Can AI Help You Become a Better Researcher?', joinPath: CLASS05_ICEBREAKER.joinPath, slideHref: `/fc-batch01/class-05#${slideNo(class05Slides, 'icebreaker')}` },
      { id: 'a1', label: 'Activity 01', type: 'activity', slug: CLASS05_ACTIVITY1.slug, title: 'Activity 01 · Prompt Lab', joinPath: CLASS05_ACTIVITY1.joinPath, slideHref: `/fc-batch01/class-05#${slideNo(class05Slides, 'activity-1')}` },
      { id: 'a2', label: 'Activity 02', type: 'activity', slug: CLASS05_ACTIVITY2.slug, title: 'Activity 02 · Citation Detective', joinPath: CLASS05_ACTIVITY2.joinPath, slideHref: `/fc-batch01/class-05#${slideNo(class05Slides, 'activity-2')}` },
      { id: 'a3', label: 'Activity 03', type: 'activity', slug: CLASS05_ACTIVITY3.slug, title: 'Activity 03 · Build an AI-Assisted Workflow', joinPath: CLASS05_ACTIVITY3.joinPath, slideHref: `/fc-batch01/class-05#${slideNo(class05Slides, 'activity-3')}` },
    ],
  },
];

export default function AdminFcBatch01Page() {
  const [cls, setCls] = useState(CLASSES[CLASSES.length - 1].id);
  const [tab, setTab] = useState('ice');
  const current = CLASSES.find((c) => c.id === cls)!;
  const t = current.tabs.find((x) => x.id === tab) ?? current.tabs[0];

  return (
    <AdminAuthGuard>
      <AdminHeader />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/admin" className="mb-5 inline-flex items-center gap-1.5 text-sm text-foreground-muted hover:text-accent">
          <FiArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>

        <div className="mb-3 flex flex-wrap gap-2">
          {CLASSES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCls(c.id)}
              className={cn(
                'rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors',
                cls === c.id ? 'border-accent! bg-accent-soft text-accent' : 'border-border text-foreground-muted hover:border-accent!',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div role="tablist" className="mb-6 flex flex-wrap gap-1.5 rounded-2xl border border-border bg-surface p-1.5">
          {current.tabs.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={t.id === x.id}
              onClick={() => setTab(x.id)}
              className={cn(
                'flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-colors',
                t.id === x.id ? 'bg-accent text-white shadow-sm' : 'text-foreground-muted hover:bg-surface-muted',
              )}
            >
              {x.label}
            </button>
          ))}
        </div>

        {t.type === 'icebreaker' ? (
          <IcebreakerAdmin key={t.slug} slug={t.slug} title={t.title} slideHref={t.slideHref} joinPath={t.joinPath} />
        ) : (
          <ActivityAdmin key={t.slug} slug={t.slug} title={t.title} slideHref={t.slideHref} joinPath={t.joinPath} />
        )}
      </main>
    </AdminAuthGuard>
  );
}
