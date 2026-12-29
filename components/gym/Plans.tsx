'use client';
// Plans & prices page, the "choose a plan" dialog and the member's "My membership" panel.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, BadgeCheck, Banknote, CalendarDays, Check, CircleAlert, Clock3, Copy, MessageCircle, Phone, RefreshCw, Smartphone, Sparkles, Tag, X } from 'lucide-react';
import { useGymLanguage } from './SiteShell';
import { useAllPlans, usePlans, useSiteInfo } from '@/lib/admin/overrides';
import { arCount, fmtDate } from '@/lib/fmt-date';
import { addMonths, nextDay } from '@/lib/plan-dates';
import { isPreviewHost } from '@/lib/preview-api';
import { MEMBER_EVENT, memberChanged } from '@/lib/member-events';
import type { Plan, PlanCategory } from '@/lib/plans';
import type { Bi } from '@/lib/services';
import './plans.css';

const noSub = () => () => {};
const fmtJD = (n: number, lang: 'en' | 'ar') => (lang === 'ar' ? `${n.toLocaleString('ar-u-nu-latn')} د.أ` : `${n.toLocaleString('en-US')} JD`);
export const todayAmman = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Amman' }).format(new Date());

function perMonth(cat: PlanCategory, p: Plan) {
  if (!p.months || p.months < 2) return null;
  const base = cat.plans.find((x) => x.months === 1 && !x.unit);
  const each = Math.round(p.price / p.months);
  const save = base ? base.price * p.months - p.price : 0;
  return { each, save: save > 0 ? save : 0 };
}

// ---------------------------------------------------------------- payment
type Pay = 'cash' | 'cliq';
// CliQ details: who to send the money to and what to write in the note.
function CliqBox({ price, reference }: { price: number; reference?: string }) {
  const { t, lang } = useGymLanguage();
  const { contact } = useSiteInfo();
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(contact.cliq.alias); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked */ } };
  return (
    <div className="pl-cliq">
      <p className="pl-cliq-lead"><Smartphone size={17} />{t('After our call, send', 'بعد اتصالنا بك، حوِّل')} <b>{fmtJD(price, lang)}</b> {t('by CliQ to:', 'عن طريق CliQ على:')}</p>
      <div className="pl-cliq-alias"><span dir="ltr">{contact.cliq.alias}</span><button type="button" onClick={() => void copy()}><Copy size={15} />{copied ? t('Copied', 'تم النسخ') : t('Copy', 'نسخ')}</button></div>
      <p className="pl-cliq-name">{contact.cliq.name}{contact.cliq.example && <em>{t('Example alias — the team gives you the exact one', 'اسم تجريبي — سيزوّدك الفريق بالاسم الصحيح')}</em>}</p>
      {reference && <p className="pl-cliq-ref">{t('Write your reference in the transfer note:', 'اكتب رقم طلبك في ملاحظة التحويل:')} <b dir="ltr">{reference}</b></p>}
    </div>
  );
}

// ---------------------------------------------------------------- choose dialog
export type Choice = { cat: PlanCategory; plan: Plan };
// One form for a new plan and for a renewal. A renewal starts the day after the running plan ends, so no paid day is lost.
export function ChooseDialog({ choice, onClose, renewing = false }: { choice: Choice | null; onClose: () => void; renewing?: boolean }) {
  const { t, lang } = useGymLanguage();
  const { contact } = useSiteInfo();
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<{ busy?: boolean; error?: string; done?: string; offline?: boolean }>({});
  const [form, setForm] = useState<{ name: string; phone: string; startDate: string; consent: boolean; pay: Pay }>({ name: '', phone: '', startDate: '', consent: false, pay: 'cash' });
  const [mine, setMine] = useState<Sub | null>(null);
  const [chosen, setKind] = useState<'new' | 'renew' | null>(null);
  const kind = chosen ?? (renewing || mine ? 'renew' : 'new');
  const L = (b: Bi) => t(b[0], b[1]);
  // On opening: is this person already on this kind of plan? Then it is a renewal, with the name and phone we already have.
  useEffect(() => {
    if (!choice) return;
    let alive = true;
    void fetchSubscription().then((r) => {
      if (!alive || r.kind !== 'ok') return;
      const now = r.data.subscription; const on = now?.status === 'active' && !!now.endDate && now.categoryName === choice.cat.name[0] ? now : null;
      setMine(on);
      const c = r.data.contact; if (c) setForm((f) => ({ ...f, name: f.name || c.name, phone: f.phone || c.phone }));
    });
    return () => { alive = false; };
  }, [choice]);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (choice && !d.open) { d.showModal(); d?.focus(); }
    if (!choice && d.open) d.close();
  }, [choice]);
  if (!choice) return <dialog tabIndex={-1} ref={ref} className="pl-dialog" onClose={onClose} />;
  const { cat, plan } = choice;
  const renewal = kind === 'renew' && !!plan.months;
  const earliest = renewal && mine?.endDate ? nextDay(mine.endDate) : todayAmman();
  const start = form.startDate > earliest ? form.startDate : earliest;
  const planName = `${cat.name[0]} · ${plan.label[0]}`;
  const waText = encodeURIComponent(`Hello Hydrogen Plus, I would like ${renewal ? 'to renew:' : 'the'} ${planName} plan (${plan.price} JD), paying ${form.pay === 'cliq' ? 'by CliQ' : 'cash at the club'}.${state.done ? ` Reference ${state.done}.` : ''}`);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consent) { setState({ error: t('Please agree to the Privacy Policy and Terms to continue.', 'يُرجى الموافقة على سياسة الخصوصية والشروط للمتابعة.') }); return; }
    setState({ busy: true });
    try {
      const r = await fetch('/api/subscription', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ planId: plan.id, planName, categoryName: cat.name[0], price: plan.price, months: plan.months ?? null, days: plan.days ?? null, payment: form.pay, startDate: start, name: form.name, phone: form.phone, renewal, example: !!plan.example, consent: true }) });
      if (r.status === 404 || r.status === 405) { setState({ offline: true }); return; }
      const data = (await r.json().catch(() => ({}))) as { error?: string; reference?: string };
      if (!r.ok) { setState({ error: data.error ?? t('We couldn’t send your request. Please try again.', 'تعذّر إرسال طلبك. حاول مجدداً.') }); return; }
      setState({ done: data.reference }); memberChanged();
    } catch { setState({ offline: true }); }
  }
  return (
    <dialog tabIndex={-1} ref={ref} className="pl-dialog" onClose={() => { setState({}); setKind(null); setMine(null); setForm((f) => ({ ...f, startDate: '', consent: false })); onClose(); }} aria-labelledby="pl-dialog-title">
      <div className="pl-dialog-card">
        <button type="button" className="pl-dialog-x" aria-label={t('Close', 'إغلاق')} onClick={() => ref.current?.close()}><X size={18} /></button>
        <span className="pl-kicker">{L(cat.name)}</span>
        <h2 id="pl-dialog-title">{L(plan.label)}</h2>
        <p className="pl-dialog-price"><b>{fmtJD(plan.price, lang)}</b>{plan.was && <s>{fmtJD(plan.was, lang)}</s>}{plan.unit && <span>{L(plan.unit)}</span>}{plan.until && <span>{t('Offer until', 'عرض حتى')} {fmtDate(plan.until, lang)}</span>}{plan.example && <em>{t('Example price — the team confirms it with you', 'سعر تقريبي — يؤكده الفريق معك')}</em>}</p>
        {state.done ? (
          <div className="pl-done">
            <BadgeCheck size={34} />
            <h3>{renewal ? t('Renewal request sent', 'تم إرسال طلب التجديد') : t('Request sent', 'تم إرسال الطلب')}</h3>
            <p>{t('Your reference is', 'رقم طلبك')} <b dir="ltr">{state.done}</b>. {t('The team will call you to confirm.', 'سيتصل بك الفريق للتأكيد.')} {form.pay === 'cash' ? (renewal ? t('Then pay cash at reception to confirm the renewal.', 'بعد ذلك ادفع نقداً في الاستقبال لتأكيد التجديد.') : t('Then pay cash at reception and your plan starts.', 'بعد ذلك ادفع نقداً في الاستقبال ليبدأ اشتراكك.')) : (renewal ? t('The renewal is confirmed once the CliQ transfer arrives.', 'ويتأكد التجديد عند وصول تحويل CliQ.') : t('Your plan starts once the CliQ transfer arrives.', 'ويبدأ اشتراكك عند وصول تحويل CliQ.'))} {t('Follow it any time in My training → My membership.', 'تابعه في أي وقت من «تدريبي ← اشتراكي».')}</p>
            {form.pay === 'cliq' && <CliqBox price={plan.price} reference={state.done} />}
            <div className="pl-actions"><a className="hp3-button hp3-red" href="/member?tab=membership" onClick={(e) => { if (/\/member\/?$/.test(location.pathname)) { e.preventDefault(); ref.current?.close(); } }}>{t('See my membership', 'شاهد اشتراكي')}<ArrowUpRight size={17} /></a><a className="hp3-button hp3-outline" href={`https://wa.me/${contact.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} />WhatsApp</a></div>
          </div>
        ) : state.offline ? (
          <div className="pl-done">
            <Phone size={30} />
            <h3>{t('Book this plan by phone or WhatsApp', 'احجز هذا الاشتراك بالهاتف أو واتساب')}</h3>
            <p>{t('Online requests are not available right now. Send us the plan name and we’ll confirm it with you.', 'الطلبات عبر الموقع غير متاحة حالياً. أرسل لنا اسم الاشتراك وسنؤكده معك.')}</p>
            <div className="pl-actions"><a className="hp3-button hp3-red" href={`https://wa.me/${contact.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} />WhatsApp</a><a className="hp3-button hp3-outline" href={`tel:${contact.phones[0].tel}`} dir="ltr"><Phone size={16} />{contact.phones[0].display}</a></div>
          </div>
        ) : (
          <form className="pl-form" onSubmit={submit}>
            {plan.months ? (
              <fieldset className="pl-kind">
                <legend className="pl-sr">{t('New plan or renewal', 'اشتراك جديد أو تجديد')}</legend>
                {([['new', 'New plan', 'اشتراك جديد'], ['renew', 'Renewal', 'تجديد اشتراكي']] as const).map(([v, en, ar]) => (
                  <label key={v} className={kind === v ? 'is-on' : ''}><input type="radio" name="pl-kind" value={v} checked={kind === v} onChange={() => { setKind(v); setForm({ ...form, startDate: '' }); }} />{t(en, ar)}</label>
                ))}
              </fieldset>
            ) : null}
            <ol className="pl-mini-steps"><li>{t('Send this request', 'أرسل الطلب')}</li><li>{t('We call to confirm', 'نتصل بك للتأكيد')}</li><li>{renewal ? t('Pay by CliQ or cash — renewal confirmed', 'ادفع عبر CliQ أو نقداً — يتأكد التجديد') : t('Pay by CliQ or cash — your plan starts', 'ادفع عبر CliQ أو نقداً — يبدأ اشتراكك')}</li></ol>
            {renewal && <p className="pl-renew-note"><RefreshCw size={16} />{mine?.endDate ? t(`Your plan runs until ${fmtDate(mine.endDate, 'en')}. The renewal starts the day after, so you lose no days.`, `اشتراكك الحالي حتى ${fmtDate(mine.endDate, 'ar')}، ويبدأ التجديد في اليوم التالي فلا تخسر أي يوم.`) : t('Choose the day after your current plan ends. The team finds your membership by your phone number.', 'اختر اليوم التالي لانتهاء اشتراكك الحالي. سيجد الفريق اشتراكك من رقم هاتفك.')}</p>}
            <label><span>{t('Full name', 'الاسم الكامل')}</span><input required minLength={2} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label><span>{t('Phone', 'رقم الهاتف')}</span><input required type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="07X XXX XXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            {plan.months ? <label><span>{renewal ? t('Renewal starts', 'يبدأ التجديد في') : t('Start date', 'تاريخ البدء')}</span><input type="date" min={earliest} value={start} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /><small className="pl-until">{t('Ends', 'وينتهي في')} {fmtDate(addMonths(start, plan.months), lang)}</small></label> : null}
            <fieldset className="pl-pay">
              <legend>{t('How will you pay?', 'كيف تفضّل الدفع؟')}</legend>
              {([['cliq', Smartphone, 'CliQ', 'CliQ', 'Instant transfer from your bank app', 'تحويل فوري من تطبيق البنك'], ['cash', Banknote, 'Cash at the club', 'نقداً في النادي', 'Pay at reception', 'الدفع في الاستقبال']] as const).map(([v, Icon, en, ar, den, dar]) => (
                <label key={v} className={form.pay === v ? 'is-on' : ''}>
                  <input type="radio" name="pl-pay" value={v} checked={form.pay === v} onChange={() => setForm({ ...form, pay: v })} />
                  <Icon size={20} /><span><b>{t(en, ar)}</b><small>{t(den, dar)}</small></span>
                </label>
              ))}
            </fieldset>
            <label className="pl-consent"><input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} /><span>{t('I agree to the', 'أوافق على')} <a href={lang === 'ar' ? '/ar/privacy' : '/privacy'} target="_blank">{t('Privacy Policy', 'سياسة الخصوصية')}</a> {t('and', 'و')} <a href={lang === 'ar' ? '/ar/terms' : '/terms'} target="_blank">{t('Terms', 'الشروط')}</a></span></label>
            {state.error && <p className="pl-error" role="alert"><CircleAlert size={16} />{state.error}</p>}
            <button className="hp3-button hp3-red pl-submit" disabled={state.busy}>{state.busy ? t('Sending…', 'جارٍ الإرسال…') : renewal ? t('Send renewal request', 'أرسل طلب التجديد') : t('Request this plan', 'اطلب هذا الاشتراك')}<ArrowUpRight size={17} /></button>
          </form>
        )}
      </div>
    </dialog>
  );
}

// ---------------------------------------------------------------- the running offer, over the cards it applies to
function OfferLine({ cat, both }: { cat: PlanCategory; both?: boolean }) {
  const { t, lang } = useGymLanguage();
  const on = cat.plans.find((p) => p.until);
  if (!on?.until) return null;
  const left = daysBetween(todayAmman(), on.until);
  const src = on.offer?.source;
  return (
    <p className="pl-offer-line"><Tag size={17} /><span><b>{t('Offer prices until', 'أسعار العرض حتى')} {fmtDate(on.until, lang)}</b>{' · '}{left === 0 ? t('last day', 'اليوم الأخير') : left === 1 ? t('1 day left', 'بقي يوم واحد') : left === 2 ? t('2 days left', 'بقي يومان') : lang === 'ar' ? `بقي ${left} ${left <= 10 ? 'أيام' : 'يوماً'}` : `${left} days left`}{both && <>{' · '}{t('men’s and ladies’ gym', 'لجيم الرجال ونادي السيدات')}</>}</span>{src && <a href={src} target="_blank" rel="noopener noreferrer">{t('See the post', 'شاهد المنشور')}<ArrowUpRight size={14} /></a>}</p>
  );
}

// ---------------------------------------------------------------- plan card
function PlanCard({ cat, plan, onChoose }: { cat: PlanCategory; plan: Plan; onChoose: () => void }) {
  const { t, lang } = useGymLanguage();
  const { contact } = useSiteInfo();
  const wa = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(lang === 'ar' ? `مرحباً، أودّ الاستفسار عن اشتراك ${cat.name[1]} – ${plan.label[1]} (${plan.price} د.أ).` : `Hello, I'd like to ask about the ${cat.name[0]} – ${plan.label[0]} plan (${plan.price} JD).`)}`;
  const L = (b: Bi) => t(b[0], b[1]);
  const pm = perMonth(cat, plan);
  return (
    <article className={`pl-card${plan.popular ? ' is-popular' : ''}${plan.until ? ' is-offer' : ''}`}>
      {plan.until ? <span className="pl-badge"><Tag size={12} />{plan.popular ? t('Offer · most popular', 'عرض · الأكثر طلباً') : t('Offer', 'عرض')}</span> : plan.popular && <span className="pl-badge"><Sparkles size={13} />{t('Most popular', 'الأكثر طلباً')}</span>}
      <h3 className="pl-plan-name">{L(plan.label)}</h3>
      <p className="pl-price"><b>{fmtJD(plan.price, lang)}</b>{plan.was && <s title={t('Usual price', 'السعر المعتاد')}>{fmtJD(plan.was, lang)}</s>}{plan.example && <sup title={t('Example price', 'سعر تقريبي')}>*</sup>}</p>
      <p className="pl-sub">{plan.unit ? L(plan.unit) : pm ? `${t('≈', '≈')} ${fmtJD(pm.each, lang)} ${t('a month', 'بالشهر')}` : plan.months === 1 ? t('one month', 'لمدة شهر') : ' '}</p>
      {pm && pm.save > 0 ? <p className="pl-save">{t('Save', 'وفّر')} {fmtJD(pm.save, lang)}</p> : plan.note ? <p className="pl-note">{L(plan.note)}</p> : <p className="pl-note">&nbsp;</p>}
      <button type="button" className={`pl-choose${plan.popular ? ' is-red' : ''}`} onClick={onChoose}>{t('Choose', 'اختر')}<ArrowUpRight size={16} /></button>
      <a className="pl-wa" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} />{t('Ask on WhatsApp', 'اسأل على واتساب')}</a>
    </article>
  );
}

// ---------------------------------------------------------------- /prices
const subHash = (cb: () => void) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb); };
const readHash = () => decodeURIComponent(window.location.hash.slice(1));

export function PricesPage() {
  const { t, lang } = useGymLanguage();
  const cats = usePlans();
  const [choice, setChoice] = useState<Choice | null>(null);
  const hash = useSyncExternalStore(subHash, readHash, () => '');
  const cat = cats.find((c) => c.id === hash) ?? cats[0];
  const tabsRef = useRef<HTMLDivElement>(null);
  const L = (b: Bi) => t(b[0], b[1]);
  const from = (c: PlanCategory) => Math.min(...c.plans.map((p) => p.price));
  const sub = (c: PlanCategory) => { const m = c.plans.find((p) => p.months === 1 && !p.unit); return m ? `${t('1 month', 'شهر')} · ${fmtJD(m.price, lang)}` : `${t('from', 'من')} ${fmtJD(from(c), lang)}`; };
  // Arriving from a link like /prices#day-pass: jump straight to that section's plans.
  useEffect(() => {
    if (!window.location.hash) return;
    const id = setTimeout(() => { const el = document.getElementById('pl-panel'); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 12 }); }, 60);
    return () => clearTimeout(id);
  }, []);
  function pick(id: string) {
    if (id === cat?.id) return;
    history.replaceState(history.state, '', `#${id}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    // Bring the section buttons to the top so the chosen plans show right under them.
    const bar = tabsRef.current?.parentElement;
    if (bar) { const top = bar.getBoundingClientRect().top - 8; if (Math.abs(top) > 24) window.scrollBy({ top, behavior: 'smooth' }); }
  }
  function onKey(e: React.KeyboardEvent, i: number) {
    const dir = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (lang === 'ar' ? -1 : 1);
    if (!dir) return;
    e.preventDefault();
    const next = cats[(i + dir + cats.length) % cats.length];
    pick(next.id);
    tabsRef.current?.querySelector<HTMLElement>(`#tab-${next.id}`)?.focus();
  }
  if (!cat) return null;
  return (
    <div className="pl">
      <header className="hp3-container pl-head">
        <span className="hp3-kicker">{t('PLANS & PRICES', 'الأسعار والاشتراكات')}</span>
        <h1>{t('CLEAR PRICES.', 'أسعار واضحة.')}<br /><em>{t('NO SURPRISES.', 'بدون مفاجآت.')}</em></h1>
        <p>{t('Pick a section to see only its plans. Prices are in Jordanian dinars. Choose a plan and send the request — we call you to confirm, then you pay by CliQ or cash at the club.', 'اختر القسم لعرض اشتراكاته فقط. الأسعار بالدينار الأردني. اختر اشتراكك وأرسل الطلب — سنتصل بك للتأكيد، ثم تدفع عبر CliQ أو نقداً في النادي.')}</p>
        <ol className="pl-steps">
          <li><span>1</span><div><b>{t('Choose a plan', 'اختر اشتراكك')}</b><small>{t('Pick a section below', 'اختر القسم أدناه')}</small></div></li>
          <li><span>2</span><div><b>{t('Send the request', 'أرسل الطلب')}</b><small>{t('We call you to confirm', 'نتصل بك للتأكيد')}</small></div></li>
          <li><span>3</span><div><b>{t('Pay by CliQ or cash', 'ادفع عبر CliQ أو نقداً')}</b><small>{t('Follow it in My training', 'تابعه من «تدريبي»')}</small></div></li>
        </ol>
      </header>
      <nav className="hp3-container pl-chips" aria-label={t('Plan sections', 'أقسام الاشتراكات')}>
        <p className="pl-chips-title">{t('Choose a section', 'اختر القسم')}</p>
        <div ref={tabsRef} role="tablist" className="pl-tabs">
          {cats.map((c, i) => {
            const on = c.id === cat.id;
            return (
              <button key={c.id} id={`tab-${c.id}`} type="button" role="tab" aria-selected={on} aria-controls="pl-panel" tabIndex={on ? 0 : -1} className={on ? 'is-active' : ''} onClick={() => pick(c.id)} onKeyDown={(e) => onKey(e, i)}>
                <span>{L(c.name)}</span><small>{sub(c)}{c.for === 'women' && <i className="pl-tab-for"> · {t('Ladies', 'للسيدات')}</i>}</small>
              </button>
            );
          })}
        </div>
      </nav>
      <div className="hp3-container pl-list">
        <section key={cat.id} id="pl-panel" role="tabpanel" aria-labelledby={`tab-${cat.id}`} className="pl-cat">
          <div className="pl-cat-head">
            <div><h2>{L(cat.name)}{cat.for && <span className={`pl-for pl-for-${cat.for}`}>{cat.for === 'women' ? t('Ladies only', 'للسيدات فقط') : t('Men only', 'للرجال فقط')}</span>}</h2><p>{L(cat.audience)}</p></div>
            {cat.service && <a href={cat.service === 'gym' ? '/services/gym' : `/services/${cat.service}`} className="pl-more">{t('About this service', 'عن هذه الخدمة')}<ArrowUpRight size={15} /></a>}
          </div>
          <OfferLine cat={cat} />
          {cat.includes.length > 0 && <ul className="pl-includes">{cat.includes.map((x, i) => <li key={i}><Check size={15} />{L(x)}</li>)}</ul>}
          <div className="pl-grid">{cat.plans.map((p) => <PlanCard key={p.id} cat={cat} plan={p} onChoose={() => setChoice({ cat, plan: p })} />)}</div>
          {cat.plans.some((p) => p.example) && <p className="pl-note"><sup>*</sup> {t('Example price — the team confirms the exact price when they call you.', 'سعر تقريبي — يؤكد الفريق السعر النهائي عند الاتصال بك.')}</p>}
        </section>
        <aside className="pl-foot">
          <div className="pl-foot-links">
            <a href="/memberships"><Tag size={16} />{t('Not sure? Take the 1-minute plan finder', 'لست متأكداً؟ جرّب دليل الاشتراك في دقيقة')}<ArrowUpRight size={15} /></a>
            <a href="/offers"><Sparkles size={16} />{t('See the latest offers', 'شاهد آخر العروض')}<ArrowUpRight size={15} /></a>
          </div>
        </aside>
      </div>
      <ChooseDialog choice={choice} onClose={() => setChoice(null)} />
    </div>
  );
}

// ---------------------------------------------------------------- home teaser
export function PricesTeaser() {
  const { t, lang } = useGymLanguage();
  const cats = usePlans();
  const men = cats.find((c) => c.id === 'gym-men') ?? cats[0];
  const [choice, setChoice] = useState<Choice | null>(null);
  if (!men) return null;
  const others = cats.filter((c) => c !== men).slice(0, 6);
  const from = (c: PlanCategory) => Math.min(...c.plans.map((p) => p.price));
  return (
    <section className="hp3-container hp3-section pl-teaser">
      <div className="pl-teaser-head"><div><span className="hp3-kicker">{t('PLANS & PRICES', 'الأسعار والاشتراكات')}</span><h2>{t('Simple plans. Clear prices.', 'اشتراكات بسيطة. أسعار واضحة.')}</h2></div><a href="/prices" className="hp3-button hp3-outline">{t('See all prices', 'كل الأسعار')}<ArrowUpRight size={17} /></a></div>
      <OfferLine cat={men} both />
      {!men.plans.some((p) => p.until) && <h3 className="pl-teaser-sub">{t(men.name[0], men.name[1])}</h3>}
      <div className="pl-grid">{men.plans.slice(0, 3).map((p) => <PlanCard key={p.id} cat={men} plan={p} onChoose={() => setChoice({ cat: men, plan: p })} />)}</div>
      <div className="pl-teaser-others">{others.map((c) => <a key={c.id} href={`/prices#${c.id}`}><span>{t(c.name[0], c.name[1])}</span><b>{t('from', 'من')} {fmtJD(from(c), lang)}</b><ArrowUpRight size={15} /></a>)}</div>
      <ChooseDialog choice={choice} onClose={() => setChoice(null)} />
    </section>
  );
}

// ---------------------------------------------------------------- My membership
export type Sub = { id: string; reference: string; planName: string; categoryName: string; price: number; months: number | null; days?: number | null; payment?: Pay; startDate: string; endDate: string | null; status: string; renewal?: boolean; example?: boolean; createdAt: string };
export type SubData = { subscription: Sub | null; next?: Sub | null; contact?: { name: string; phone: string } | null; history: Sub[] };
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

export async function fetchSubscription(): Promise<{ kind: 'ok'; data: SubData } | { kind: 'offline' | 'load' }> {
  try {
    const r = await fetch('/api/subscription', { cache: 'no-store' });
    if (r.status === 404 || r.status === 405) return { kind: 'offline' };
    if (!r.ok) return { kind: 'load' };
    return { kind: 'ok', data: await r.json() };
  } catch { return { kind: 'load' }; }
}

/** The lengths a member can renew for, in the section of their plan; each opens the request form as a renewal. */
function RenewList({ cat, current, ended, onPick }: { cat: PlanCategory; current?: Sub | null; ended?: boolean; onPick: (c: Choice) => void }) {
  const { t, lang } = useGymLanguage();
  const lengths = cat.plans.filter((p) => p.months);
  const plans = lengths.length ? lengths : cat.plans;
  return (
    <ul className="pl-renew-list">{plans.map((p) => (
      <li key={p.id}><button type="button" onClick={() => onPick({ cat, plan: p })}>
        <span><b>{t(p.label[0], p.label[1])}</b>{current?.planName === `${cat.name[0]} · ${p.label[0]}` ? <small>{ended ? t('Your last plan', 'اشتراكك السابق') : t('Your current plan', 'اشتراكك الحالي')}</small> : p.until ? <small>{t('Offer until', 'عرض حتى')} {fmtDate(p.until, lang)?.replace(/ \d{4}$/, '')}</small> : null}</span>
        <em>{fmtJD(p.price, lang)}{p.example && <sup>*</sup>}{p.was && <s>{fmtJD(p.was, lang)}</s>}</em><ArrowUpRight size={16} />
      </button></li>))}</ul>
  );
}

export function MyMembership({ renewAsk = 0 }: { renewAsk?: number }) {
  const { t, lang } = useGymLanguage();
  const cats = usePlans();
  const all = useAllPlans();
  const preview = useSyncExternalStore(noSub, isPreviewHost, () => false);
  const [data, setData] = useState<SubData | null>(null);
  const [renewOpen, setRenewOpen] = useState(false);
  const [renewCat, setRenewCat] = useState('');
  const [choice, setChoice] = useState<Choice | null>(null);
  const renewRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<'offline' | 'load' | ''>('');
  const [busy, setBusy] = useState(false);
  const apply = (res: Awaited<ReturnType<typeof fetchSubscription>>) => { if (res.kind === 'ok') { setData(res.data); setError(''); } else setError(res.kind); };
  const load = async () => apply(await fetchSubscription());
  // Also reloads when something else in My training changes (a deleted account record, a request sent elsewhere).
  useEffect(() => { let alive = true; const go = () => { fetchSubscription().then((res) => { if (alive) apply(res); }); }; go(); window.addEventListener(MEMBER_EVENT, go); return () => { alive = false; window.removeEventListener(MEMBER_EVENT, go); }; }, []);
  // «جدّد الاشتراك» in the head, or a link with ?renew=1, opens the renewal part and brings it into view.
  const ready = !!data;
  useEffect(() => { if (!renewAsk || !ready) return; const id = requestAnimationFrame(() => { setRenewOpen(true); requestAnimationFrame(() => renewRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })); }); return () => cancelAnimationFrame(id); }, [renewAsk, ready]);
  const longDate = (d: string) => fmtDate(d, lang, { long: true }) ?? d;
  const planLabel = (s: Sub) => { for (const c of all) for (const p of c.plans) if (`${c.name[0]} · ${p.label[0]}` === s.planName) return `${t(c.name[0], c.name[1])} · ${t(p.label[0], p.label[1])}`; return s.planName; };
  async function act(kind: 'cancel' | 'activate', sub: Sub) {
    setBusy(true);
    try { await fetch(kind === 'cancel' ? `/api/subscription?id=${sub.id}` : '/api/subscription', kind === 'cancel' ? { method: 'DELETE' } : { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: sub.id, action: 'activate-demo' }) }); memberChanged(); }
    finally { setBusy(false); }
  }
  const popular = useMemo(() => cats.flatMap((c) => c.plans.filter((p) => p.popular).map((p) => ({ c, p }))).slice(0, 3), [cats]);
  if (error === 'offline') return <section className="pl-me"><div className="pl-me-card"><CircleAlert size={22} /><div><h3>{t('Your membership is managed at reception.', 'اشتراكك يُدار من الاستقبال.')}</h3><p>{t('Ask the team about your plan dates, or see all plans and prices.', 'اسأل الفريق عن مواعيد اشتراكك، أو شاهد كل الأسعار.')}</p></div><a className="hp3-button hp3-red" href="/prices">{t('Plans & prices', 'الأسعار والاشتراكات')}<ArrowUpRight size={17} /></a></div></section>;
  if (error === 'load') return <section className="pl-me"><p className="pl-error"><CircleAlert size={16} />{t('We couldn’t load your membership.', 'تعذّر تحميل اشتراكك.')}</p><button className="hp3-button hp3-outline" onClick={() => void load()}>{t('Try again', 'حاول مجدداً')}</button></section>;
  if (!data) return <section className="pl-me"><p className="pl-loading">{t('Loading your membership…', 'جارٍ تحميل اشتراكك…')}</p></section>;
  const s = data.subscription;
  const next = data.next ?? null;
  const today = todayAmman();
  // The plan a renewal continues: the running one, or the last one that ended.
  const last = s ? null : data.history.find((h) => h.status === 'active' && !!h.endDate && h.endDate < today) ?? null;
  const past = data.history.filter((h) => h.id !== s?.id && h.id !== next?.id && h.id !== last?.id && h.status !== 'replaced').slice(0, 5);
  const from = s?.status === 'active' ? s : last;
  const cat = cats.find((c) => c.name[0] === from?.categoryName);
  const monthly = cats.filter((c) => c.plans.some((p) => p.months));
  const picked = cat ?? monthly.find((c) => c.id === renewCat) ?? monthly[0];
  const lengthOf = (x: Sub) => (x.months ? `${x.months} ${t(x.months === 1 ? 'month' : 'months', arCount(x.months, ['شهر', 'شهران', 'أشهر', 'شهراً']))}` : x.days ? (x.days === 1 ? t('1 day', 'يوم واحد') : `${x.days} ${t('days', arCount(x.days, ['يوم', 'يومان', 'أيام', 'يوماً']))}`) : '');
  const waiting = (x: Sub, beside: boolean) => (
    <div className="pl-me-card is-pending">
      <div className="pl-me-top"><span className="pl-status is-pending"><Clock3 size={14} />{x.renewal ? t('Renewal · waiting for payment', 'طلب تجديد · بانتظار الدفع') : t('Waiting for payment', 'بانتظار الدفع')}</span><span className="pl-ref" dir="ltr">{x.reference}</span></div>
      <h3>{planLabel(x)}</h3>
      <p className="pl-me-price">{fmtJD(x.price, lang)}{x.example && <sup>*</sup>}</p>
      <dl><div><dt>{x.renewal ? t('Renewal starts', 'يبدأ التجديد') : t('Requested start', 'تاريخ البدء المطلوب')}</dt><dd>{longDate(x.startDate)}</dd></div>{lengthOf(x) && <div><dt>{t('Length', 'المدة')}</dt><dd>{lengthOf(x)}</dd></div>}<div><dt>{t('Payment', 'الدفع')}</dt><dd>{x.payment === 'cliq' ? 'CliQ' : t('Cash at the club', 'نقداً في النادي')}</dd></div></dl>
      <p className="pl-me-hint"><BadgeCheck size={16} />{beside ? (x.payment === 'cliq' ? t('The team will call you to confirm. Your current plan goes on as it is until then.', 'سيتصل بك الفريق للتأكيد، ويستمر اشتراكك الحالي كما هو.') : t('The team will call you to confirm, then you pay at reception. Your current plan goes on as it is.', 'سيتصل بك الفريق للتأكيد ثم تدفع في الاستقبال، ويستمر اشتراكك الحالي كما هو.')) : x.payment === 'cliq' ? t('The team will call you to confirm. Your plan starts once the CliQ transfer arrives.', 'سيتصل بك الفريق للتأكيد، ويبدأ اشتراكك عند وصول تحويل CliQ.') : t('The team will call you to confirm. Pay cash at reception and your plan starts.', 'سيتصل بك الفريق للتأكيد. ادفع نقداً في الاستقبال ليبدأ اشتراكك.')}</p>
      {x.payment === 'cliq' && <CliqBox price={x.price} reference={x.reference} />}
      <div className="pl-actions">
        {preview && <button type="button" className="hp3-button hp3-red" disabled={busy} onClick={() => act('activate', x)}>{t('Mark as paid (demo)', 'تأكيد الدفع (تجريبي)')}</button>}
        <button type="button" className="hp3-button hp3-outline" disabled={busy} onClick={() => act('cancel', x)}>{t('Cancel request', 'إلغاء الطلب')}</button>
      </div>
    </div>
  );
  return (
    <section className="pl-me">
      {!s && last && (
        <div className="pl-me-card is-ended" ref={renewRef}>
          <div className="pl-me-top"><span className="pl-status is-ended"><CalendarDays size={14} />{t('Ended', 'انتهى')}</span><span className="pl-ref" dir="ltr">{last.reference}</span></div>
          <h3>{planLabel(last)}</h3>
          <p className="pl-renew-lead">{t(`Your plan ended on ${longDate(last.endDate!)}. Renew it here; the team calls you to confirm.`, `انتهى اشتراكك في ${longDate(last.endDate!)}. جدّده من هنا، وسيتصل بك الفريق للتأكيد.`)}</p>
          {picked && <RenewList cat={picked} current={last} ended onPick={setChoice} />}
          <a className="hp3-text-link pl-renew-other" href="/prices">{t('Choose a different plan', 'اختر اشتراكاً آخر')}<ArrowUpRight size={15} /></a>
        </div>
      )}
      {!s && !last && (
        <>
          <div className="pl-me-empty">
            <h3>{t('You don’t have a plan yet.', 'لا يوجد لديك اشتراك بعد.')}</h3>
            <p>{t('Choose a plan, send the request and pay at reception. It will show here with its start and end dates.', 'اختر اشتراكك وأرسل الطلب ثم ادفع. سيظهر هنا مع تاريخَي البداية والنهاية.')}</p>
            <div className="pl-me-quick">{popular.map(({ c, p }) => <a key={p.id} href={`/prices#${c.id}`}><span>{t(c.name[0], c.name[1])} · {t(p.label[0], p.label[1])}</span><b>{fmtJD(p.price, lang)}</b></a>)}</div>
            <a className="hp3-button hp3-red" href="/prices">{t('See all plans & prices', 'شاهد كل الأسعار')}<ArrowUpRight size={17} /></a>
          </div>
          {picked && <div className="pl-me-card pl-renew-card" ref={renewRef}>
            <h3><RefreshCw size={18} />{t('Already a member at the club?', 'مشترك في النادي من قبل؟')}</h3>
            <p className="pl-renew-lead">{t('Renew here. Choose your section and how long; the team finds your membership by your phone number.', 'جدّد من هنا. اختر قسمك والمدة، وسيجد الفريق اشتراكك من رقم هاتفك.')}</p>
            <label className="pl-renew-cat"><span>{t('Section', 'القسم')}</span><select value={picked.id} onChange={(e) => setRenewCat(e.target.value)}>{monthly.map((c) => <option key={c.id} value={c.id}>{t(c.name[0], c.name[1])}</option>)}</select></label>
            <RenewList cat={picked} onPick={setChoice} />
          </div>}
        </>
      )}
      {s && s.status === 'pending' && waiting(s, false)}
      {s && s.status === 'active' && (() => {
        const total = s.endDate ? daysBetween(s.startDate, s.endDate) + 1 : 0;
        const left = s.endDate ? Math.max(0, daysBetween(today, s.endDate) + 1) : 0;
        const used = total ? Math.min(100, Math.max(0, Math.round(((total - left) / total) * 100))) : 0;
        const soon = s.endDate && left <= 7 && !(s.days && !s.months) && !next;
        return (
          <div className={`pl-me-card is-active${soon ? ' is-soon' : ''}`}>
            <div className="pl-me-top"><span className="pl-status is-active"><BadgeCheck size={14} />{t('Active', 'فعّال')}</span><span className="pl-ref" dir="ltr">{s.reference}</span></div>
            <h3>{planLabel(s)}</h3>
            {s.endDate ? (
              <>
                <div className="pl-days"><b>{left.toLocaleString(lang === 'ar' ? 'ar-u-nu-latn' : 'en-US')}</b><span>{t(left === 1 ? 'day left' : 'days left', arCount(left, ['يوم متبقٍ', 'يومان متبقيان', 'أيام متبقية', 'يوماً متبقياً']))}</span></div>
                <div className="pl-bar" role="progressbar" aria-valuenow={used} aria-valuemin={0} aria-valuemax={100} aria-label={t('Plan used', 'المستخدم من الاشتراك')}><span style={{ width: `${used}%` }} /></div>
                <dl><div><dt>{t('Started', 'بدأ')}</dt><dd>{longDate(s.startDate)}</dd></div><div><dt>{t('Ends', 'ينتهي')}</dt><dd>{longDate(s.endDate)}</dd></div><div><dt>{t('Paid', 'المدفوع')}</dt><dd>{fmtJD(s.price, lang)}</dd></div></dl>
                {soon && <p className="pl-me-hint is-warn"><CalendarDays size={16} />{t('Your plan ends soon — renew to keep training without a break.', 'اشتراكك على وشك الانتهاء — جدّده لتواصل تمرينك دون انقطاع.')}</p>}
              </>
            ) : <dl><div><dt>{t('Started', 'بدأ')}</dt><dd>{longDate(s.startDate)}</dd></div><div><dt>{t('Paid', 'المدفوع')}</dt><dd>{fmtJD(s.price, lang)}</dd></div></dl>}
            {!next && cat && <div className="pl-renew" ref={renewRef}>
              <button type="button" className="hp3-button hp3-red" aria-expanded={renewOpen} aria-controls="pl-renew-body" onClick={() => setRenewOpen((v) => !v)}><RefreshCw size={17} />{t('Renew my plan', 'جدّد الاشتراك')}</button>
              {renewOpen && <div id="pl-renew-body">
                <p className="pl-renew-lead">{s.endDate ? t(`Choose how long. The renewal starts on ${longDate(nextDay(s.endDate))}, right after this plan, so you lose no days.`, `اختر المدة. يبدأ التجديد في ${longDate(nextDay(s.endDate))} بعد انتهاء اشتراكك الحالي مباشرة، فلا تخسر أي يوم.`) : t('Choose what to renew; the team calls you to confirm.', 'اختر ما تريد تجديده، وسيتصل بك الفريق للتأكيد.')}</p>
                <RenewList cat={cat} current={s} onPick={setChoice} />
              </div>}
            </div>}
            {!next && <a className="hp3-text-link pl-renew-other" href={`/prices${cat ? `#${cat.id}` : ''}`}>{t('Change to a different plan', 'غيّر إلى اشتراك آخر')}<ArrowUpRight size={15} /></a>}
          </div>
        );
      })()}
      {next?.status === 'pending' && waiting(next, true)}
      {next?.status === 'active' && (
        <div className="pl-me-card is-next">
          <div className="pl-me-top"><span className="pl-status is-active"><BadgeCheck size={14} />{next.renewal ? t('Renewed', 'تم التجديد') : t('Starts later', 'يبدأ لاحقاً')}</span><span className="pl-ref" dir="ltr">{next.reference}</span></div>
          <h3>{planLabel(next)}</h3>
          <dl><div><dt>{t('Starts', 'يبدأ')}</dt><dd>{longDate(next.startDate)}</dd></div>{next.endDate && <div><dt>{t('Ends', 'ينتهي')}</dt><dd>{longDate(next.endDate)}</dd></div>}<div><dt>{t('Paid', 'المدفوع')}</dt><dd>{fmtJD(next.price, lang)}</dd></div></dl>
        </div>
      )}
      {past.length > 0 && <div className="pl-me-history"><h4>{t('Previous plans', 'اشتراكات سابقة')}</h4>{past.map((h) => <div key={h.id}><span>{planLabel(h)}</span><small>{h.status === 'cancelled' ? t('Cancelled', 'ملغى') : h.endDate ? `${longDate(h.startDate)} → ${longDate(h.endDate)}` : longDate(h.startDate)}</small></div>)}</div>}
      <ChooseDialog choice={choice} renewing onClose={() => setChoice(null)} />
    </section>
  );
}
