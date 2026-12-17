import { ExternalLink, MessageSquarePlus } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

const FALLBACK_FEEDBACK_MAILTO =
  'mailto:pdpa@dbcgroup.asia?subject=%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B9%80%E0%B8%AA%E0%B8%99%E0%B8%AD%E0%B9%81%E0%B8%99%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9B%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%9B%E0%B8%A3%E0%B8%B8%E0%B8%87%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%20PDPA%20Self-Assessment';

function isSafeHttpsUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^https:\/\/[^\s]+$/i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function getFeedbackFormUrl() {
  const runtimeRaw =
    typeof window !== 'undefined' ? window.__APP_CONFIG__?.FEEDBACK_FORM_URL : undefined;
  const envRaw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_FEEDBACK_FORM_URL
      : undefined;

  const candidate =
    typeof runtimeRaw === 'string' && runtimeRaw.trim() !== ''
      ? runtimeRaw.trim()
      : typeof envRaw === 'string' && envRaw.trim() !== ''
      ? envRaw.trim()
      : '';

  if (candidate && isSafeHttpsUrl(candidate)) {
    return { href: candidate, isExternalForm: true };
  }
  return { href: FALLBACK_FEEDBACK_MAILTO, isExternalForm: false };
}

export function FeedbackLink({ className = '' }) {
  const { href, isExternalForm } = getFeedbackFormUrl();
  return (
    <a
      href={href}
      target={isExternalForm ? '_blank' : undefined}
      rel={isExternalForm ? 'noopener noreferrer' : undefined}
      onClick={() => trackEvent('feedback_click', { location: 'footer' })}
      className={
        className ||
        'font-medium text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800'
      }
    >
      ส่งข้อเสนอแนะเพื่อปรับปรุงระบบ
    </a>
  );
}

export default function FeedbackCard({ className = '' }) {
  const { href, isExternalForm } = getFeedbackFormUrl();

  return (
    <section
      aria-label="ส่งข้อเสนอแนะเพื่อปรับปรุงแบบประเมิน"
      className={`rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 via-white to-brand-50/40 p-4 shadow-sm sm:p-5 no-print ${className}`}
    >
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
            <MessageSquarePlus className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              มีข้อเสนอแนะเพื่อปรับปรุงแบบประเมินหรือคำถามเพิ่มเติมหรือไม่?
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              ความคิดเห็นของคุณจะช่วยให้ทีมพัฒนาปรับปรุงเกณฑ์และประสบการณ์ใช้งานให้ดียิ่งขึ้น
            </p>
          </div>
        </div>

        <a
          href={href}
          target={isExternalForm ? '_blank' : undefined}
          rel={isExternalForm ? 'noopener noreferrer' : undefined}
          onClick={() => trackEvent('feedback_click', { location: 'card' })}
          className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-brand-600 bg-white px-4 py-2 text-xs font-bold text-brand-700 shadow-sm transition hover:bg-brand-600 hover:text-white active:scale-[0.98] sm:w-auto sm:text-sm"
        >
          <MessageSquarePlus className="h-4 w-4 shrink-0" />
          <span>ส่งข้อเสนอแนะในการปรับปรุง</span>
          {isExternalForm && <ExternalLink className="h-3.5 w-3.5 shrink-0" />}
        </a>
      </div>
    </section>
  );
}
