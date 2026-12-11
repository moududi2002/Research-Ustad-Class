// src/app/fc-batch01/class-02/print/page.tsx

import type { Metadata } from 'next';
import FcPrintDeck from '@/components/fc-batch01/deck/FcPrintDeck';
import { class02Meta, class02Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class02Meta.session} (PDF): ${class02Meta.title}`,
  robots: { index: false },
};

export default function FcBatch01Class02PrintPage() {
  return <FcPrintDeck meta={class02Meta} slides={class02Slides} />;
}
