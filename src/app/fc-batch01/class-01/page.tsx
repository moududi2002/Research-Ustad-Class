// src/app/fc-batch01/class-01/page.tsx

import type { Metadata } from 'next';
import FcDeck from '@/components/fc-batch01/deck/FcDeck';
import { class01Meta, class01Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class01Meta.session}: ${class01Meta.title}`,
  description: `${class01Meta.course} · ${class01Meta.batch} — ${class01Meta.title}`,
};

export default function FcBatch01Class01Page() {
  return <FcDeck meta={class01Meta} slides={class01Slides} />;
}
