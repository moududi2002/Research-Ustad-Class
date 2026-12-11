// src/app/fc-batch01/class-02/page.tsx

import type { Metadata } from 'next';
import FcDeck from '@/components/fc-batch01/deck/FcDeck';
import { class02Meta, class02Slides } from '@/data/fc-batch01';

export const metadata: Metadata = {
  title: `${class02Meta.session}: ${class02Meta.title}`,
  description: `${class02Meta.course} · ${class02Meta.batch} — ${class02Meta.title}`,
};

export default function FcBatch01Class02Page() {
  return <FcDeck meta={class02Meta} slides={class02Slides} />;
}
