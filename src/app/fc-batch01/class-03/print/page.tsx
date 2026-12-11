// src/app/fc-batch01/class-03/print/page.tsx

import type { Metadata } from 'next';
import FcPrintDeck from '@/components/fc-batch01/deck/FcPrintDeck';
import { class03Meta, class03Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class03Meta.session} (PDF): ${class03Meta.title}`,
  robots: { index: false },
};

export default function FcBatch01Class03PrintPage() {
  return <FcPrintDeck meta={class03Meta} slides={class03Slides} />;
}
