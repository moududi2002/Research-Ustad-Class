// src/app/fc-batch01/class-04/print/page.tsx

import type { Metadata } from 'next';
import FcPrintDeck from '@/components/fc-batch01/deck/FcPrintDeck';
import { class04Meta, class04Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class04Meta.session} (PDF): ${class04Meta.title}`,
  robots: { index: false },
};

export default function FcBatch01Class04PrintPage() {
  return <FcPrintDeck meta={class04Meta} slides={class04Slides} />;
}
