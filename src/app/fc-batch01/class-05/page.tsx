// src/app/fc-batch01/class-05/page.tsx

import type { Metadata } from 'next';
import FcDeck from '@/components/fc-batch01/deck/FcDeck';
import { class05Meta, class05Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class05Meta.session}: ${class05Meta.title}`,
  description: `${class05Meta.course} · ${class05Meta.batch} — ${class05Meta.title}`,
};

export default function FcBatch01Class05Page() {
  return <FcDeck meta={class05Meta} slides={class05Slides} />;
}
