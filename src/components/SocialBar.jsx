import { useState } from 'react';
import { Check, Copy, ExternalLink, Globe, Share2 } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

const DEFAULT_SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/PDPAThailand',
  line: 'https://line.me/R/ti/p/@pdpathailand',
  website: 'https://dbcgroup.asia/',
};

function isSafeHttps(url) {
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

function getSocialLinks() {
  const runtime =
    typeof window !== 'undefined' && window.__APP_CONFIG__?.SOCIAL_LINKS
      ? window.__APP_CONFIG__.SOCIAL_LINKS
      : {};

  return {
    facebook: isSafeHttps(runtime.facebook) ? runtime.facebook.trim() : DEFAULT_SOCIAL_LINKS.facebook,
    line: isSafeHttps(runtime.line) ? runtime.line.trim() : DEFAULT_SOCIAL_LINKS.line,
    website: isSafeHttps(runtime.website) ? runtime.website.trim() : DEFAULT_SOCIAL_LINKS.website,
  };
}

function FacebookIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
    </svg>
  );
}

function LineIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}

function LinkedInIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
    </svg>
  );
}

export default function SocialBar({
  title = 'แชร์แบบประเมินและติดตาม DBC Group',
  subtitle = 'ปุ่มแชร์ทำงานแบบ Privacy-First ไม่ฝังคุกกี้ติดตามก่อนคลิก',
  className = '',
}) {
  const [copied, setCopied] = useState(false);
  const socialLinks = getSocialLinks();

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://dbcgroup.asia/';

  const encodedUrl = encodeURIComponent(shareUrl);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      trackEvent('social_share', { network: 'copy_link' });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section
      aria-label="แชร์แบบประเมินและติดตามโซเชียลมีเดีย DBC Group"
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 no-print ${className}`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Share Buttons (Privacy-First) */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-brand-600" />
            <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          </div>
          <p className="text-[11px] text-slate-500">{subtitle}</p>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('social_share', { network: 'facebook' })}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1877F2] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98]"
            >
              <FacebookIcon className="h-3.5 w-3.5" />
              <span>แชร์ Facebook</span>
            </a>

            <a
              href={`https://social-plugins.line.me/lineit/share?url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('social_share', { network: 'line' })}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#06C755] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98]"
            >
              <LineIcon className="h-3.5 w-3.5" />
              <span>แชร์ LINE</span>
            </a>

            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('social_share', { network: 'linkedin' })}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0A66C2] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98]"
            >
              <LinkedInIcon className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                copied
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>คัดลอกลิงก์แล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>คัดลอกลิงก์</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* DBC Group / PDPA Thailand Follow Strip */}
        <div className="border-t border-slate-100 pt-3.5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div className="mb-2 text-xs font-bold text-slate-700">
            ติดตามข่าวสารและหลักสูตรจาก DBC Group
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={socialLinks.facebook}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('social_follow', { network: 'facebook_pdpa_thailand' })}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#1877F2]/40 hover:bg-blue-50/50 hover:text-[#1877F2]"
            >
              <FacebookIcon className="h-3.5 w-3.5 text-[#1877F2]" />
              <span>PDPA Thailand</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>

            <a
              href={socialLinks.line}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('social_follow', { network: 'line_oa' })}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#06C755]/40 hover:bg-emerald-50/50 hover:text-emerald-700"
            >
              <LineIcon className="h-3.5 w-3.5 text-[#06C755]" />
              <span>@pdpathailand</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>

            <a
              href={socialLinks.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('social_follow', { network: 'website' })}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-700"
            >
              <Globe className="h-3.5 w-3.5 text-brand-600" />
              <span>dbcgroup.asia</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
