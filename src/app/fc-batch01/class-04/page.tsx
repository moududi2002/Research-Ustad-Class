// src/app/fc-batch01/class-04/page.tsx

import type { Metadata } from 'next';
import FcDeck from '@/components/fc-batch01/deck/FcDeck';
import { class04Meta, class04Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class04Meta.session}: ${class04Meta.title}`,
  description: `${class04Meta.course} · ${class04Meta.batch} — ${class04Meta.title}`,
};

export default function FcBatch01Class04Page() {
  return <FcDeck meta={class04Meta} slides={class04Slides} />;
}
