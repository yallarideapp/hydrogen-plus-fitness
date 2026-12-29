// Plans & prices shown on /prices, editable in the admin (Prices & offers → Plans & prices).
// `example: true` marks a price that has not been confirmed by the club yet; the site shows it with a *
// and a note to confirm at reception. Replace it in the admin and untick "Example".
import type { Bi } from '@/lib/services';

export type Plan = {
  id: string;
  label: Bi;            // "1 month", "10 sessions"
  price: number;        // JD
  unit?: Bi;            // shown after the price, e.g. "per course"
  months?: number;      // length of a subscription; used for "per month" and the end date
  days?: number;        // for short passes (e.g. a 1-day pass): the end date is start + days − 1
  note?: Bi;
  example?: boolean;
  popular?: boolean;
  offer?: PlanOffer;    // the club's dated offer on this plan
  offerOnly?: boolean;  // sold only while its offer runs (no usual price has been published)
  was?: number;         // set by livePlans while an offer runs: the usual price, when the club has published one
  until?: string;       // set by livePlans while an offer runs: its last day
};
/** A dated price. The site shows it up to and including `until` (Irbid time); then the usual price comes back by itself. */
export type PlanOffer = { price: number; until: string; source?: string };
export type PlanCategory = {
  id: string;
  name: Bi;
  audience: Bi;
  service?: string;     // service page slug
  for?: 'men' | 'women'; // only for men or only for women (shown as a badge; the plan finder filters on it)
  includes: Bi[];
  plans: Plan[];
};

// End-of-2026 offer, posted 23 and 28 December 2026 without naming the men's or the ladies' club, so it is on both.
const newYear = (price: number): PlanOffer => ({ price, until: '2026-12-31', source: 'https://www.instagram.com/hydrogenplusfitness/p/DhTK7yRRW51/' });

const month = (n: number): Bi => [n === 1 ? '1 month' : `${n} months`, n === 1 ? 'شهر' : n === 2 ? 'شهرين' : n <= 10 ? `${n} أشهر` : `${n} شهراً`];

export const planCategories: PlanCategory[] = [
  {
    id: 'gym-men', for: 'men', name: ['Men’s gym', 'جيم الرجال'], audience: ['Men · 16 years and over', 'للرجال · 16 سنة فما فوق'], service: 'gym',
    includes: [['Full gym floor, 6 AM to midnight', 'كامل صالة الجيم من 6 صباحاً حتى منتصف الليل'], ['Cardio, free weights and machines', 'كارديو وأوزان حرة وأجهزة'], ['Lockers and changing rooms', 'خزائن وغرف تبديل'], ['Free first assessment with a coach', 'تقييم أول مجاني مع مدرب']],
    plans: [
      { id: 'gym-men-1', label: month(1), price: 50, months: 1, offer: newYear(40) },
      { id: 'gym-men-2', label: month(2), price: 90, months: 2 },
      { id: 'gym-men-3', label: month(3), price: 120, months: 3, popular: true, offer: newYear(100) },
      { id: 'gym-men-6', label: month(6), price: 210, months: 6, example: true },
      { id: 'gym-men-12', label: month(12), price: 380, months: 12, example: true, offer: newYear(360) },
    ],
  },
  {
    id: 'gym-ladies', for: 'women', name: ['Ladies’ club', 'نادي السيدات'], audience: ['Women only · separate floor', 'للسيدات فقط · طابق مستقل'], service: 'ladies',
    includes: [['Private ladies’ gym, 8 AM to 11 PM', 'جيم خاص بالسيدات من 8 صباحاً حتى 11 ليلاً'], ['Women’s group classes timetable', 'جدول الحصص الجماعية للسيدات'], ['Female coaches', 'مدربات'], ['Lockers and changing rooms', 'خزائن وغرف تبديل']],
    plans: [
      { id: 'ladies-1', label: month(1), price: 45, months: 1, example: true, offer: newYear(40) },
      { id: 'ladies-2', label: month(2), price: 80, months: 2, example: true },
      { id: 'ladies-3', label: month(3), price: 110, months: 3, popular: true, example: true, offer: newYear(100) },
      { id: 'ladies-6', label: month(6), price: 195, months: 6, example: true },
      { id: 'ladies-12', label: month(12), price: 360, months: 12, offerOnly: true, offer: newYear(360) },
    ],
  },
  {
    id: 'day-pass', name: ['Day pass', 'دخول يومي'], audience: ['One day of training, no subscription', 'يوم تمرين واحد بدون اشتراك'], service: 'gym',
    includes: [['Full gym floor for the day', 'صالة الجيم كاملة لليوم'], ['Lockers and changing rooms', 'خزائن وغرف تبديل'], ['Pay by CliQ or cash at reception', 'الدفع عبر CliQ أو نقداً في الاستقبال']],
    plans: [
      { id: 'gym-men-day', label: ['Men’s gym · 1 day', 'جيم الرجال · يوم'], price: 5, unit: ['one day', 'ليوم واحد'], days: 1, example: true },
      { id: 'ladies-day', label: ['Ladies’ club · 1 day', 'نادي السيدات · يوم'], price: 5, unit: ['one day', 'ليوم واحد'], days: 1, example: true },
    ],
  },
  {
    id: 'boxing', name: ['Boxing & martial arts', 'الملاكمة والفنون القتالية'], audience: ['Young men and men · groups for young girls', 'للشباب والرجال · ومجموعات للبنات الصغيرات'], service: 'martial-arts',
    includes: [['3 sessions a week with a coach', '3 حصص أسبوعياً مع مدرب'], ['Boxing, kickboxing and self-defence', 'ملاكمة وكيك بوكسينغ ودفاع عن النفس'], ['Gloves available at the club', 'القفازات متوفرة في النادي']],
    plans: [
      { id: 'boxing-1', label: month(1), price: 50, months: 1 },
      { id: 'boxing-3', label: month(3), price: 135, months: 3, popular: true, example: true },
      { id: 'boxing-pt', label: ['Private session', 'حصة خاصة'], price: 20, unit: ['per session', 'للحصة'], example: true },
    ],
  },
  {
    id: 'group-classes', for: 'women', name: ['Group classes', 'الحصص الجماعية'], audience: ['Ladies only · women coaches · all levels', 'للسيدات فقط · بإشراف مدرّبات · لكل المستويات'], service: 'group-classes',
    includes: [['Zumba, step, core, Pilates mat and more', 'زومبا وستيب وكور وبيلاتس مات وغيرها'], ['Book your place on the Classes page', 'احجزي مكانك من صفحة الحصص']],
    plans: [
      { id: 'classes-1', label: month(1), price: 35, months: 1, example: true },
      { id: 'classes-3', label: month(3), price: 90, months: 3, popular: true, example: true },
      { id: 'classes-drop', label: ['Single class', 'حصة واحدة'], price: 5, unit: ['per class', 'للحصة'], example: true },
    ],
  },
  {
    id: 'pilates', for: 'women', name: ['Reformer Pilates', 'بيلاتس ريفورمر'], audience: ['Ladies only · private and small-group sessions', 'للسيدات فقط · حصص خاصة ومجموعات صغيرة'], service: 'pilates',
    includes: [['Reformer machines with a certified coach', 'أجهزة ريفورمر مع مدربة معتمدة'], ['Book times that suit you', 'احجزي الأوقات المناسبة لك']],
    plans: [
      { id: 'pilates-trial', label: ['Trial session', 'حصة تجريبية'], price: 15, note: ['20 JD for non-members', '20 ديناراً لغير الأعضاء'], example: true },
      { id: 'pilates-12', label: ['12 private sessions', '12 حصة خاصة'], price: 160, unit: ['per month', 'شهرياً'], months: 1, popular: true, example: true },
      { id: 'pilates-8', label: ['8 group sessions', '8 حصص جماعية'], price: 80, unit: ['per month', 'شهرياً'], months: 1, example: true },
    ],
  },
  {
    id: 'pool-spa', name: ['Pool & spa', 'المسبح والسبا'], audience: ['Summer season · separate times for men and women', 'الموسم الصيفي · أوقات منفصلة للرجال والسيدات'], service: 'pool-spa',
    includes: [['Outdoor rooftop pool with sun loungers', 'مسبح خارجي على السطح مع كراسي استرخاء'], ['Spa sessions for recovery', 'جلسات سبا للاسترخاء'], ['Ask the team when the pool is open', 'اسأل الفريق عن موعد فتح المسبح']],
    plans: [
      { id: 'pool-day-member', label: ['Day entry · members', 'دخول يومي · للأعضاء'], price: 5, example: true },
      { id: 'pool-day', label: ['Day entry · non-members', 'دخول يومي · لغير الأعضاء'], price: 10, example: true },
      { id: 'pool-1', label: ['Pool & spa · 1 month', 'المسبح والسبا · شهر'], price: 40, months: 1, popular: true, example: true },
      { id: 'gym-pool-1', label: ['Gym + pool · 1 month', 'جيم + مسبح · شهر'], price: 75, months: 1, example: true },
    ],
  },
  {
    id: 'swimming', name: ['Swimming lessons', 'دورات السباحة'], audience: ['Kids and adults · all levels', 'أطفال وكبار · لكل المستويات'], service: 'pool-spa',
    includes: [['Certified swimming coaches', 'مدربو سباحة معتمدون'], ['Small groups by level', 'مجموعات صغيرة حسب المستوى']],
    plans: [
      { id: 'swim-group', label: ['Group course · 10 sessions', 'دورة جماعية · 10 حصص'], price: 70, note: ['6–8 swimmers per group', '6–8 سبّاحين في المجموعة'], popular: true, example: true },
      { id: 'swim-private', label: ['Private · 10 sessions', 'خاص · 10 حصص'], price: 180, example: true },
      { id: 'swim-therapy', label: ['Therapy swimming · 12 sessions', 'سباحة علاجية · 12 حصة'], price: 200, example: true },
    ],
  },
  {
    id: 'kids', name: ['Kids', 'الأطفال'], audience: ['Ages 5 to 14', 'من 5 إلى 14 سنة'], service: 'kids',
    includes: [['Kids’ swimming, martial arts and fitness', 'سباحة وفنون قتالية ولياقة للأطفال'], ['Coaches experienced with children', 'مدربون أصحاب خبرة مع الأطفال']],
    plans: [
      { id: 'kids-1', label: month(1), price: 35, months: 1, example: true },
      { id: 'kids-3', label: month(3), price: 90, months: 3, popular: true, example: true },
    ],
  },
  {
    id: 'personal-training', name: ['Personal training', 'التدريب الشخصي'], audience: ['One-to-one with a coach', 'تدريب فردي مع مدرب'], service: 'personal-training',
    includes: [['Programme built around your goal', 'برنامج مبني على هدفك'], ['Progress check every month', 'متابعة التقدم كل شهر']],
    plans: [
      { id: 'pt-1', label: ['Single session', 'حصة واحدة'], price: 20, example: true },
      { id: 'pt-12', label: ['12 sessions', '12 حصة'], price: 180, popular: true, example: true },
      { id: 'pt-24', label: ['24 sessions', '24 حصة'], price: 320, example: true },
    ],
  },
  {
    id: 'meal-plans', name: ['Hydro Rest meal plans', 'وجبات هايدرو ريست'], audience: ['Healthy meals, daily except Friday', 'وجبات صحية يومياً عدا الجمعة'], service: 'hydro-rest',
    includes: [['Fresh meals prepared at the club', 'وجبات طازجة تُحضّر في النادي'], ['Pick up after your workout', 'استلمها بعد تمرينك']],
    plans: [
      { id: 'meal-salad', label: ['Salad plates', 'أطباق السلطة'], price: 75, unit: ['per month', 'شهرياً'], months: 1 },
      { id: 'meal-eco', label: ['Eco+ · chicken', 'Eco+ · دجاج'], price: 100, unit: ['per month', 'شهرياً'], months: 1 },
      { id: 'meal-pro', label: ['Pro+ · chicken or meat', 'Pro+ · دجاج أو لحم'], price: 110, unit: ['per month', 'شهرياً'], months: 1 },
      { id: 'meal-mix', label: ['Mix+ · chicken, meat or fish', 'Mix+ · دجاج أو لحم أو سمك'], price: 120, unit: ['per month', 'شهرياً'], months: 1, popular: true },
      { id: 'meal-hydro', label: ['Hydro+ · your choice', 'Hydro+ · على اختيارك'], price: 180, unit: ['per month', 'شهرياً'], months: 1 },
    ],
  },
];

export const findPlan = (cats: PlanCategory[], id: string) => {
  for (const c of cats) { const p = c.plans.find((x) => x.id === id); if (p) return { category: c, plan: p }; }
  return null;
};

const offerOn = (p: Plan, today: string) => !!p.offer && !!today && today <= p.offer.until;
/**
 * The plans as they stand on `today` (YYYY-MM-DD in Irbid; '' on the server, where offers stay off).
 * While a section has an offer running it shows the offer's own lengths at the offer price, as the club posts them; the
 * other monthly lengths, which would cost more than the offer, come back with the usual prices the day after it ends.
 */
export function livePlans(cats: PlanCategory[], today: string): PlanCategory[] {
  return cats.map((c) => {
    if (!c.plans.some((p) => p.offer || p.offerOnly)) return c;
    const offered = c.plans.filter((p) => offerOn(p, today));
    if (!offered.length) return { ...c, plans: c.plans.filter((p) => !p.offerOnly) };
    return { ...c, plans: [
      ...offered.map((p) => { const { price, until } = p.offer!; return { ...p, price, until, example: undefined, was: !p.example && !p.offerOnly && p.price > price ? p.price : undefined }; }),
      ...c.plans.filter((p) => !offerOn(p, today) && !p.offerOnly && !p.months),
    ] };
  });
}
