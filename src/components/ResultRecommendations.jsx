import {
  Award,
  Briefcase,
  ClipboardCheck,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  getResultRecommendation,
  LINE_CONTACT_CALLOUT,
  resolveCtaUrl,
  SERVICE_RECOMMENDATION_CARDS,
} from '../data/recommendations';
import { trackEvent } from '../utils/analytics';

const RANK_TONE_STYLES = {
  rose: {
    card: 'border-rose-200 bg-gradient-to-r from-rose-50/90 via-white to-orange-50/50',
    iconWrap: 'bg-rose-600 text-white',
    badge: 'bg-rose-100 text-rose-800',
    primaryBtn: 'bg-rose-600 text-white hover:bg-rose-700',
    secondaryBtn: 'border-rose-300 bg-white text-rose-800 hover:bg-rose-50',
    Icon: ShieldAlert,
  },
  amber: {
    card: 'border-amber-200 bg-gradient-to-r from-amber-50/90 via-white to-orange-50/50',
    iconWrap: 'bg-amber-500 text-white',
    badge: 'bg-amber-100 text-amber-900',
    primaryBtn: 'bg-brand-600 text-white hover:bg-brand-700',
    secondaryBtn: 'border-amber-300 bg-white text-amber-900 hover:bg-amber-50',
    Icon: ShieldAlert,
  },
  brand: {
    card: 'border-brand-200 bg-gradient-to-r from-brand-50/90 via-white to-indigo-50/50',
    iconWrap: 'bg-brand-600 text-white',
    badge: 'bg-brand-100 text-brand-800',
    primaryBtn: 'bg-brand-600 text-white hover:bg-brand-700',
    secondaryBtn: 'border-brand-300 bg-white text-brand-800 hover:bg-brand-50',
    Icon: Lightbulb,
  },
  blue: {
    card: 'border-sky-200 bg-gradient-to-r from-sky-50/90 via-white to-brand-50/50',
    iconWrap: 'bg-brand-600 text-white',
    badge: 'bg-sky-100 text-sky-900',
    primaryBtn: 'bg-brand-600 text-white hover:bg-brand-700',
    secondaryBtn: 'border-sky-300 bg-white text-sky-900 hover:bg-sky-50',
    Icon: Lightbulb,
  },
  emerald: {
    card: 'border-emerald-200 bg-gradient-to-r from-emerald-50/90 via-white to-teal-50/50',
    iconWrap: 'bg-emerald-600 text-white',
    badge: 'bg-emerald-100 text-emerald-800',
    primaryBtn: 'bg-emerald-600 text-white hover:bg-emerald-700',
    secondaryBtn: 'border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50',
    Icon: Award,
  },
};

const SERVICE_ICONS = {
  briefcase: {
    Icon: Briefcase,
    iconBg: 'bg-brand-50 text-brand-600',
    btn: 'bg-brand-600 text-white hover:bg-brand-700',
  },
  clipboard: {
    Icon: ClipboardCheck,
    iconBg: 'bg-indigo-50 text-indigo-600',
    btn: 'bg-indigo-600 text-white hover:bg-indigo-700',
  },
  userCheck: {
    Icon: UserCheck,
    iconBg: 'bg-sky-50 text-sky-600',
    btn: 'bg-sky-600 text-white hover:bg-sky-700',
  },
  graduation: {
    Icon: GraduationCap,
    iconBg: 'bg-emerald-50 text-emerald-600',
    btn: 'bg-emerald-600 text-white hover:bg-emerald-700',
  },
};

export function RankRecommendationCard({ percentage, mandatoryUnpassed, maxScore }) {
  const rec = getResultRecommendation({ percentage, mandatoryUnpassed, maxScore });
  if (!rec) return null;

  const style = RANK_TONE_STYLES[rec.tone] || RANK_TONE_STYLES.brand;
  const Icon = style.Icon;

  return (
    <section
      aria-label="คำแนะนำเชิงปฏิบัติจากผลประเมิน"
      className={`rounded-2xl border p-4 shadow-sm sm:p-6 print-break-inside-avoid ${style.card}`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm ${style.iconWrap}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}
            >
              <Sparkles className="h-3 w-3" />
              {rec.badge}
            </span>
            <p className="text-sm font-medium leading-relaxed text-slate-800 sm:text-[15px]">
              {rec.message}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
          {rec.ctas.map((cta) => {
            const href = resolveCtaUrl(cta.urlKey);
            if (!href) return null;
            return (
              <a
                key={cta.id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('cta_click', {
                    source: `rank_${rec.rank}`,
                    target: cta.urlKey,
                  })
                }
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm transition active:scale-[0.98] sm:text-sm ${
                  cta.variant === 'primary'
                    ? style.primaryBtn
                    : `border ${style.secondaryBtn}`
                }`}
              >
                <span>{cta.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ServiceRecommendationsSection() {
  const lineHref = resolveCtaUrl(LINE_CONTACT_CALLOUT.urlKey);

  return (
    <section
      aria-labelledby="service-recommendations-heading"
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 print-break-inside-avoid"
    >
      <div className="border-b border-slate-100 pb-3.5">
        <h3
          id="service-recommendations-heading"
          className="text-base font-bold text-slate-900 sm:text-lg"
        >
          บริการและแนวทางพัฒนาด้าน PDPA สำหรับองค์กรของคุณ
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          เลือกแนวทางที่เหมาะกับระดับความพร้อมขององค์กร เพื่อยกระดับการคุ้มครองข้อมูลส่วนบุคคลอย่างเป็นระบบ
        </p>
      </div>

      {/* 2x2 Service Cards Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 print:grid-cols-2">
        {SERVICE_RECOMMENDATION_CARDS.map((card) => {
          const visuals = SERVICE_ICONS[card.iconName] || SERVICE_ICONS.briefcase;
          const Icon = visuals.Icon;
          const href = resolveCtaUrl(card.urlKey);
          return (
            <div
              key={card.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 transition hover:border-brand-200 hover:bg-white sm:p-5 print-break-inside-avoid"
            >
              <div>
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${visuals.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="text-sm font-bold leading-snug text-slate-900 sm:text-[15px]">
                    {card.title}
                  </h4>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {card.description}
                </p>
              </div>

              {href && (
                <div className="mt-4 pt-1">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('cta_click', {
                        source: 'service_directory',
                        target: card.urlKey,
                      })
                    }
                    className={`inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold shadow-sm transition active:scale-[0.98] sm:w-auto ${visuals.btn}`}
                  >
                    <span>{card.ctaLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Full-Width LINE Official Contact Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-brand-50/70 p-4 text-center sm:p-6 print-break-inside-avoid">
        <h4 className="text-sm font-bold text-slate-900 sm:text-base">
          {LINE_CONTACT_CALLOUT.title}
        </h4>
        <p className="mx-auto mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
          {LINE_CONTACT_CALLOUT.description}
        </p>
        {lineHref && (
          <div className="mt-4 flex justify-center">
            <a
              href={lineHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('cta_click', {
                  source: 'service_directory_line',
                  target: 'lineOfficial',
                })
              }
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#06C755] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-[0.98] sm:text-sm"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>{LINE_CONTACT_CALLOUT.ctaLabel}</span>
              <span className="rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-semibold">
                {LINE_CONTACT_CALLOUT.ctaSubLabel}
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
