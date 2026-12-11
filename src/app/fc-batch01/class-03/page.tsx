// src/app/fc-batch01/class-03/page.tsx

import type { Metadata } from 'next';
import FcDeck from '@/components/fc-batch01/deck/FcDeck';
import { class03Meta, class03Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class03Meta.session}: ${class03Meta.title}`,
  description: `${class03Meta.course} · ${class03Meta.batch} — ${class03Meta.title}`,
};

export default function FcBatch01Class03Page() {
  return <FcDeck meta={class03Meta} slides={class03Slides} />;
}
