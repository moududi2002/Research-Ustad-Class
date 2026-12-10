// src/data/workshops.ts

export interface WorkshopCard {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  duration?: string;
  level?: string;
  status: 'active' | 'disabled';
  badge?: string;   // e.g. "New" or "Coming Soon"
  href?: string;    // only present for active items
  accent: 'emerald' | 'amber' | 'indigo';
}

export const workshops: WorkshopCard[] = [

{
  slug: 'introduction',
  title: 'Introduction',
  subtitle: 'Discover Research Ustad, our team, impact and success stories',
  date: 'About Us',
  duration: '5 Slides',
  level: 'Introduction',
  status: 'active',
  badge: 'Start Here',
  href: '/presentation/introduction',
  accent: 'emerald',
},

  {
    slug: 'fc-batch01',
    title: 'Research Foundation Course - Batch-01',
    subtitle:
      '5 live classes — from research mindset to an AI-powered research workflow',
    date: 'Dec 2026 – Jan 2027',
    duration: '5 Classes',
    level: 'UG & MSc',
    status: 'active',
    badge: 'New Course',
    href: '/fc-batch01',
    accent: 'indigo',
  },

  {
    slug: 'workshop-one',
    title: 'Workshop One',
    subtitle:
      'Research: What, Why and Its Importance in Higher Study',
    date: 'October 2026',
    duration: '120 Minutes',
    level: 'Beginner',
    status: 'active',
    badge: 'Available',
    href: '/presentation/workshop-one',
    accent: 'emerald',
  },
  {
    slug: 'workshop-two',
    title: 'Workshop Two',
    subtitle: 'Advanced Methodology and Publication Strategy',
    date: 'Coming Soon',
    status: 'disabled',
    badge: 'Coming Soon',
    accent: 'amber',
  },
  {
    slug: 'class-one',
    title: 'Class One',
    subtitle: 'Foundations of Scientific Writing',
    date: 'Coming Soon',
    status: 'disabled',
    badge: 'Coming Soon',
    accent: 'indigo',
  },
];