// The club's campaign for the bar at the top of every page. It shows up to and including `until` (Irbid time) and then
// disappears by itself. A bar written in the admin (Appearance → Announcement bar) replaces it.
import type { Bi } from '@/lib/services';

export const campaign: { text: Bi; href: string; until: string } = {
  text: ['A full year for 360 JD · offer ends 31 December', 'سنة كاملة بـ 360 ديناراً · العرض حتى 31 ديسمبر'],
  href: '/prices',
  until: '2026-12-31',
};
