// Deterministic date labels. Intl month names differ between Node and Safari (e.g. "Sept" vs "Sep"),
// which breaks hydration of server-rendered pages on iPhone, so dates shown at first paint use fixed names.
const EN_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const EN_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Arabic: international month names and Latin digits (the owner's choice), e.g. 22 نوفمبر 2026.
const AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

/** Parts of a date in Amman (UTC+3 all year). Accepts YYYY-MM-DD or any Date-parsable string. */
function parts(input: string): [number, number, number] | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (m) return [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
  const t = Date.parse(input);
  if (Number.isNaN(t)) return null;
  const d = new Date(t + 3 * 3600 * 1000);
  return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()];
}

export function fmtDate(input: string | null | undefined, lang: 'en' | 'ar', opts: { day?: boolean; long?: boolean } = {}): string | null {
  if (!input) return null;
  const p = parts(input);
  if (!p) return null;
  const [y, mo, d] = p;
  const { day = true, long = false } = opts;
  if (lang === 'ar') return `${day ? d + ' ' : ''}${AR[mo]} ${y}`;
  return `${day ? d + ' ' : ''}${(long ? EN_LONG : EN_SHORT)[mo]} ${y}`;
}

/** The Arabic noun that goes with a count: 1 منشور · 2 منشوران · 3–10 منشورات · 11–99 منشوراً · 100 منشور. */
export function arCount(n: number, [one, two, few, many]: [string, string, string, string]) {
  const r = n % 100;
  return n === 2 ? two : r >= 3 && r <= 10 ? few : r >= 11 ? many : one;
}
export const AR_POSTS: [string, string, string, string] = ['منشور', 'منشوران', 'منشورات', 'منشوراً'];
export const AR_PHOTOS: [string, string, string, string] = ['صورة', 'صورتان', 'صور', 'صورة'];
export const AR_VIDEOS: [string, string, string, string] = ['فيديو', 'فيديو', 'فيديوهات', 'فيديو'];
