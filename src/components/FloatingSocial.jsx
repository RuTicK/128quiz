import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Globe, Share2, X } from 'lucide-react';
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

function FacebookIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
    </svg>
  );
}

function LineIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}

export default function FloatingSocial({ step = 'welcome', hidden = false }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapperRef = useRef(null);

  const socialLinks = getSocialLinks();

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://dbcgroup.asia/';
  const encodedUrl = encodeURIComponent(shareUrl);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (hidden) return null;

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

  // Shift up on mobile during assessment to clear the fixed bottom action bar
  const positionClass =
    step === 'assessment'
      ? 'bottom-24 right-3.5 sm:right-5 lg:bottom-6 lg:right-6'
      : 'bottom-5 right-3.5 sm:bottom-6 sm:right-6';

  return (
    <div
      ref={wrapperRef}
      aria-label="เมนูปุ่มโซเชียลลอย"
      className={`fixed z-40 flex flex-col items-end gap-2.5 no-print ${positionClass}`}
    >
      {/* Expandable Share & Channels Popover */}
      {open && (
        <div
          role="dialog"
          aria-label="แชร์แบบประเมินและติดตาม DBC Group"
          className="mb-1 w-64 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-2xl shadow-slate-900/15 backdrop-blur-md"
        >
          <div className="mb-2.5 flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <div className="text-xs font-bold text-slate-900">แชร์แบบประเมิน / ติดต่อเรา</div>
              <div className="text-[10px] text-slate-500">Privacy-First ไม่ฝังคุกกี้ก่อนคลิก</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="ปิดเมนูโซเชียล"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Share Section */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              แชร์เว็บแบบประเมิน
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('social_share', { network: 'facebook' })}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-[#1877F2] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <FacebookIcon className="h-3.5 w-3.5" />
                <span>Facebook</span>
              </a>
              <a
                href={`https://social-plugins.line.me/lineit/share?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('social_share', { network: 'line' })}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-[#06C755] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <LineIcon className="h-3.5 w-3.5" />
                <span>LINE</span>
              </a>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className={`flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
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
                  <span>คัดลอกลิงก์แบบประเมิน</span>
                </>
              )}
            </button>
          </div>

          {/* Follow DBC Group Section */}
          <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              ติดตาม DBC Group / PDPA Thailand
            </div>
            <a
              href={socialLinks.line}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('social_follow', { network: 'line_oa' })}
              className="flex min-h-[36px] items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#06C755]/50 hover:bg-emerald-50/60 hover:text-emerald-700"
            >
              <span className="inline-flex items-center gap-2">
                <LineIcon className="h-4 w-4 text-[#06C755]" />
                <span>LINE OA @pdpathailand</span>
              </span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
            <a
              href={socialLinks.facebook}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('social_follow', { network: 'facebook_pdpa_thailand' })}
              className="flex min-h-[36px] items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#1877F2]/50 hover:bg-blue-50/60 hover:text-[#1877F2]"
            >
              <span className="inline-flex items-center gap-2">
                <FacebookIcon className="h-4 w-4 text-[#1877F2]" />
                <span>Facebook PDPA Thailand</span>
              </span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
            <a
              href={socialLinks.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('social_follow', { network: 'website' })}
              className="flex min-h-[36px] items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50/60 hover:text-brand-700"
            >
              <span className="inline-flex items-center gap-2">
                <Globe className="h-4 w-4 text-brand-600" />
                <span>เว็บไซต์ dbcgroup.asia</span>
              </span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </div>
        </div>
      )}

      {/* Floating Vertical Action Buttons (LINE OA + Facebook + Share Toggle) */}
      <a
        href={socialLinks.line}
        target="_blank"
        rel="noopener noreferrer"
        title="ติดต่อ LINE Official @pdpathailand"
        aria-label="ติดต่อ LINE Official @pdpathailand"
        onClick={() => trackEvent('social_follow', { network: 'line_oa_fab' })}
        className="group relative flex h-11 w-11 items-center justify-center rounded-full bg-[#06C755] text-white shadow-lg shadow-emerald-600/25 ring-2 ring-white transition hover:scale-105 active:scale-95 sm:h-12 sm:w-12"
      >
        <LineIcon className="h-5 w-5 sm:h-6 sm:w-6" />
        <span className="pointer-events-none absolute right-14 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition group-hover:opacity-100 sm:block">
          LINE OA @pdpathailand
        </span>
      </a>

      <a
        href={socialLinks.facebook}
        target="_blank"
        rel="noopener noreferrer"
        title="Facebook PDPA Thailand"
        aria-label="Facebook PDPA Thailand"
        onClick={() => trackEvent('social_follow', { network: 'facebook_fab' })}
        className="group relative flex h-11 w-11 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-lg shadow-blue-600/25 ring-2 ring-white transition hover:scale-105 active:scale-95 sm:h-12 sm:w-12"
      >
        <FacebookIcon className="h-5 w-5 sm:h-6 sm:w-6" />
        <span className="pointer-events-none absolute right-14 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition group-hover:opacity-100 sm:block">
          Facebook PDPA Thailand
        </span>
      </a>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="แชร์แบบประเมินและช่องทางติดต่อ"
        aria-label="แชร์แบบประเมินและช่องทางติดต่อ"
        aria-expanded={open}
        className={`group relative flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lg ring-2 ring-white transition hover:scale-105 active:scale-95 sm:h-12 sm:w-12 ${
          open
            ? 'bg-slate-800 shadow-slate-900/25'
            : 'bg-brand-600 shadow-brand-600/30 hover:bg-brand-700'
        }`}
      >
        {open ? <X className="h-5 w-5" /> : <Share2 className="h-5 w-5" />}
        <span className="pointer-events-none absolute right-14 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition group-hover:opacity-100 sm:block">
          {open ? 'ปิดเมนู' : 'แชร์แบบประเมิน'}
        </span>
      </button>
    </div>
  );
}
