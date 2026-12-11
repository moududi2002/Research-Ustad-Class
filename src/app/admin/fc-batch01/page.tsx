// src/app/admin/fc-batch01/page.tsx
//
// Admin control for the Research Foundation Course — Batch 01 live ice-breaker.
'use client';

import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import AdminHeader from '@/components/admin/AdminHeader';
import IcebreakerAdmin from '@/components/fc-batch01/admin/IcebreakerAdmin';
import { CLASS01_ICEBREAKER_SLUG, CLASS01_JOIN_PATH, class01Slides } from '@/data/fc-batch01';

const slideNo = class01Slides.findIndex((s) => s.kind === 'icebreaker') + 1;

export default function AdminFcBatch01Page() {
  return (
    <AdminAuthGuard>
      <AdminHeader />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/admin"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-foreground-muted hover:text-accent"
        >
          <FiArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>
        <IcebreakerAdmin
          slug={CLASS01_ICEBREAKER_SLUG}
          title="Class 01 · Let’s Break the Ice!"
          slideHref={`/fc-batch01/class-01#${slideNo}`}
          joinPath={CLASS01_JOIN_PATH}
        />
      </main>
    </AdminAuthGuard>
  );
}
