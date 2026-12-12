// src/app/fc-batch01/class-05/print/page.tsx

import type { Metadata } from 'next';
import FcPrintDeck from '@/components/fc-batch01/deck/FcPrintDeck';
import { class05Meta, class05Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class05Meta.session} (PDF): ${class05Meta.title}`,
  robots: { index: false },
};

export default function FcBatch01Class05PrintPage() {
  return <FcPrintDeck meta={class05Meta} slides={class05Slides} />;
}
