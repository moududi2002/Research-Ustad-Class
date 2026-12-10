// src/app/fc-batch01/class-01/print/page.tsx

import type { Metadata } from 'next';
import FcPrintDeck from '@/components/fc-batch01/deck/FcPrintDeck';
import { class01Meta, class01Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class01Meta.session} (PDF): ${class01Meta.title}`,
  robots: { index: false },
};

export default function FcBatch01Class01PrintPage() {
  return <FcPrintDeck meta={class01Meta} slides={class01Slides} />;
}
