import { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, X, Check } from 'lucide-react';
import PrivacyNoticeLink from './PrivacyNoticeLink';
import { formatThaiDateTime } from '../utils/storage';

function ToggleSwitch({ id, checked, disabled = false, onChange, label }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 ${
        disabled
          ? 'cursor-not-allowed bg-emerald-500/80'
          : checked
          ? 'cursor-pointer bg-brand-600'
          : 'cursor-pointer bg-slate-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function CookieConsent({
  consent,
  isSettingsOpen,
  onOpenSettings,
  onCloseSettings,
  onSaveConsent,
}) {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(Boolean(consent?.analytics));
  const [marketingEnabled, setMarketingEnabled] = useState(Boolean(consent?.marketing));

  useEffect(() => {
    if (isSettingsOpen) {
      setAnalyticsEnabled(Boolean(consent?.analytics));
      setMarketingEnabled(Boolean(consent?.marketing));
    }
  }, [isSettingsOpen, consent]);

  useEffect(() => {
    if (!isSettingsOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCloseSettings();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsOpen, onCloseSettings]);

  const handleAcceptAll = () => {
    onSaveConsent({ analytics: true, marketing: true });
    onCloseSettings();
  };

  const handleRejectNonEssential = () => {
    onSaveConsent({ analytics: false, marketing: false });
    onCloseSettings();
  };

  const handleSaveCustom = () => {
    onSaveConsent({ analytics: analyticsEnabled, marketing: marketingEnabled });
    onCloseSettings();
  };

  const showBanner = consent === null && !isSettingsOpen;

  return (
    <>
      {/* Opt-In Cookie Banner (Bottom Sheet, equal-prominence PDPA buttons, hidden in print) */}
      {showBanner && (
        <div
          role="region"
          aria-label="การตั้งค่าคุกกี้และความยินยอม"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 p-4 shadow-2xl shadow-slate-900/15 backdrop-blur-md pb-safe sm:p-5 no-print"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Cookie className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-slate-900">
                  เว็บไซต์นี้ใช้คุกกี้เพื่อพัฒนาประสบการณ์การใช้งาน
                </h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  ระบบจะ<strong>ไม่จัดเก็บคุกกี้เพื่อการวิเคราะห์และการตลาด</strong> (Google Consent Mode v2 สำหรับ GTM / GA4 และ Meta Pixel)
                  จนกว่าคุณจะให้ความยินยอม คุณสามารถเลือกตั้งค่าหรือถอนความยินยอมได้ตลอดเวลา{' '}
                  <PrivacyNoticeLink prefixText="อ่านเพิ่มเติมที่ " />
                </p>
              </div>
            </div>

            {/* Equal-prominence action buttons (No dark patterns per PDPA) */}
            <div className="grid grid-cols-1 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.99]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>ตั้งค่าคุกกี้</span>
              </button>
              <button
                type="button"
                onClick={handleRejectNonEssential}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-200 active:scale-[0.99]"
              >
                ปฏิเสธคุกกี้ที่ไม่จำเป็น
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>ยอมรับทั้งหมด</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Granular Cookie Preferences Modal */}
      {isSettingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4 no-print"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseSettings();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-modal-title"
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 id="cookie-modal-title" className="text-base font-bold text-slate-900">
                    การตั้งค่าความเป็นส่วนตัวและคุกกี้
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    จัดการความยินยอมแยกตามประเภทคุกกี้ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseSettings}
                aria-label="ปิดหน้าต่างตั้งค่าคุกกี้"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-3.5 overflow-y-auto px-5 py-4 text-xs sm:px-6">
              <p className="leading-relaxed text-slate-600">
                คุณสามารถเลือกเปิดหรือปิดการใช้งานคุกกี้แต่ละประเภทได้อย่างอิสระ
                ระบบจะไม่โหลดสคริปต์วิเคราะห์หรือการตลาดใดๆ หากคุณไม่ได้เปิดความยินยอม{' '}
                <PrivacyNoticeLink prefixText="ศึกษารายละเอียดได้ที่ " />
              </p>

              {/* Category 1: Necessary */}
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      1. คุกกี้ที่จำเป็นอย่างยิ่ง (Strictly Necessary)
                    </h3>
                    <span className="inline-block text-[11px] font-semibold text-emerald-700">
                      เปิดใช้งานเสมอ
                    </span>
                  </div>
                  <ToggleSwitch
                    id="cookie-necessary"
                    checked
                    disabled
                    onChange={() => {}}
                    label="คุกกี้ที่จำเป็นอย่างยิ่ง"
                  />
                </div>
                <p className="mt-2 leading-relaxed text-slate-600">
                  จำเป็นสำหรับการทำงานพื้นฐานของแบบประเมิน เช่น การบันทึกความคืบหน้าในเบราว์เซอร์
                  (LocalStorage), การจดจำการตั้งค่าคุกกี้ของคุณ และระบบป้องกันบอท (Cloudflare Turnstile)
                </p>
              </div>

              {/* Category 2: Analytics */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      2. คุกกี้เพื่อการวิเคราะห์ (Analytics Cookies)
                    </h3>
                    <span className="inline-block text-[11px] text-slate-500">
                      Google Analytics 4 (GA4), Google Tag Manager (GTM)
                    </span>
                  </div>
                  <ToggleSwitch
                    id="cookie-analytics"
                    checked={analyticsEnabled}
                    onChange={setAnalyticsEnabled}
                    label="อนุญาตคุกกี้เพื่อการวิเคราะห์"
                  />
                </div>
                <p className="mt-2 leading-relaxed text-slate-600">
                  ช่วยให้เราเข้าใจสถิติการใช้งานแบบภาพรวม (ไม่ระบุตัวตน) เพื่อนำไปปรับปรุงโครงสร้างคำถามและประสบการณ์ใช้งานให้ดียิ่งขึ้น
                </p>
              </div>

              {/* Category 3: Marketing */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      3. คุกกี้เพื่อการตลาด (Marketing Cookies)
                    </h3>
                    <span className="inline-block text-[11px] text-slate-500">
                      Meta Pixel (Facebook Pixel)
                    </span>
                  </div>
                  <ToggleSwitch
                    id="cookie-marketing"
                    checked={marketingEnabled}
                    onChange={setMarketingEnabled}
                    label="อนุญาตคุกกี้เพื่อการตลาด"
                  />
                </div>
                <p className="mt-2 leading-relaxed text-slate-600">
                  ใช้สำหรับวัดประสิทธิภาพการประชาสัมพันธ์หลักสูตรและบริการที่เกี่ยวข้องด้าน PDPA
                  (ปุ่มแชร์โซเชียลบนเว็บทำงานแบบไม่ฝังคุกกี้ติดตามก่อนคลิก)
                </p>
              </div>

              {consent?.updatedAt && (
                <p className="text-[11px] text-slate-400">
                  บันทึกการตั้งค่าล่าสุดเมื่อ: {formatThaiDateTime(consent.updatedAt)}
                </p>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 pb-safe sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <button
                type="button"
                onClick={handleRejectNonEssential}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                ปฏิเสธทั้งหมด
              </button>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleSaveCustom}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-brand-600 bg-white px-4 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
                >
                  บันทึกการตั้งค่า
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>ยอมรับทั้งหมด</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
