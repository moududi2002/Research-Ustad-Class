// src/app/admin/fc-batch01/page.tsx
//
// Admin control for Research Foundation Course — Batch 01, Class 01:
// the live ice-breaker and the three live activities.
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FiArrowLeft } from 'react-icons/fi';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import AdminHeader from '@/components/admin/AdminHeader';
import IcebreakerAdmin from '@/components/fc-batch01/admin/IcebreakerAdmin';
import ActivityAdmin from '@/components/fc-batch01/admin/ActivityAdmin';
import { CLASS01_ICEBREAKER_SLUG, CLASS01_JOIN_PATH, class01Slides } from '@/data/fc-batch01';
import {
  CLASS01_ACTIVITY1,
  CLASS01_ACTIVITY2,
  CLASS01_ACTIVITY3,
} from '@/data/fc-batch01/class-01/activities';
import { cn } from '@/lib/utils';

const slideNo = (pred: (k: string, id: string) => boolean) =>
  class01Slides.findIndex((s) => pred(s.kind, s.id)) + 1;

const TABS = [
  { id: 'ice', label: 'Ice-breaker' },
  { id: 'a1', label: 'Activity 01' },
  { id: 'a2', label: 'Activity 02' },
  { id: 'a3', label: 'Activity 03' },
] as const;

export default function AdminFcBatch01Page() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('ice');

  return (
    <AdminAuthGuard>
      <AdminHeader />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/admin" className="mb-5 inline-flex items-center gap-1.5 text-sm text-foreground-muted hover:text-accent">
          <FiArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>

        <div role="tablist" className="mb-6 flex flex-wrap gap-1.5 rounded-2xl border border-border bg-surface p-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-colors',
                tab === t.id ? 'bg-accent text-white shadow-sm' : 'text-foreground-muted hover:bg-surface-muted',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'ice' && (
          <IcebreakerAdmin
            slug={CLASS01_ICEBREAKER_SLUG}
            title="Class 01 · Let’s Break the Ice!"
            slideHref={`/fc-batch01/class-01#${slideNo((k) => k === 'icebreaker')}`}
            joinPath={CLASS01_JOIN_PATH}
          />
        )}
        {tab === 'a1' && (
          <ActivityAdmin
            key="a1"
            slug={CLASS01_ACTIVITY1.slug}
            title="Activity 01 · Search or Research?"
            slideHref={`/fc-batch01/class-01#${slideNo((k) => k === 'activity-sort')}`}
            joinPath={CLASS01_ACTIVITY1.joinPath}
          />
        )}
        {tab === 'a2' && (
          <ActivityAdmin
            key="a2"
            slug={CLASS01_ACTIVITY2.slug}
            title="Activity 02 · FINER Check"
            slideHref={`/fc-batch01/class-01#${slideNo((k) => k === 'activity-finer')}`}
            joinPath={CLASS01_ACTIVITY2.joinPath}
          />
        )}
        {tab === 'a3' && (
          <ActivityAdmin
            key="a3"
            slug={CLASS01_ACTIVITY3.slug}
            title="Activity 03 · Map Your Research Goal"
            slideHref={`/fc-batch01/class-01#${slideNo((k) => k === 'activity-goal')}`}
            joinPath={CLASS01_ACTIVITY3.joinPath}
          />
        )}
      </main>
    </AdminAuthGuard>
  );
}
