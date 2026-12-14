import { RotateCcw, FileBarChart2, Info } from 'lucide-react';

export default function Header({
  step,
  totalAnswered,
  totalQuestions,
  onReset,
  onGoHome,
  onOpenAbout,
}) {
  const pct = totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0;

  return (
    <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-w-0 items-center gap-2.5 text-left transition-opacity hover:opacity-85 sm:gap-3.5"
        >
          <img
            src="./DPO%20Online%20-%20bg%20e-learning.png"
            alt="DBC Group — PDPA Thailand"
            className="h-8 w-auto max-w-[130px] shrink-0 object-contain sm:h-10 sm:max-w-[165px]"
          />
          <div className="hidden h-7 w-px shrink-0 bg-slate-200 sm:block" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-xs font-bold tracking-tight text-slate-900 sm:text-base">
                PDPA 128
                <span className="hidden md:inline"> Self-Assessment</span>
              </span>
              <span className="hidden rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 lg:inline-block">
                เกณฑ์ สคส. 2569
              </span>
            </div>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              แบบประเมินความพร้อมมาตรฐานการคุ้มครองข้อมูลส่วนบุคคล 10 ด้าน 128 ข้อ
            </p>
          </div>
        </button>

        {/* Status & Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {step === 'assessment' && (
            <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 sm:gap-2 sm:px-3">
              <FileBarChart2 className="h-3.5 w-3.5 text-brand-600" />
              <span>
                {totalAnswered}/{totalQuestions}
                <span className="hidden sm:inline"> ข้อ</span> ({pct}%)
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenAbout}
            aria-current={step === 'about' ? 'page' : undefined}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
              step === 'about'
                ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700'
            }`}
          >
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>เกี่ยวกับเรา</span>
          </button>

          {(step === 'assessment' || step === 'result') && (
            <button
              type="button"
              onClick={onReset}
              title="เริ่มทำแบบประเมินใหม่ทั้งหมด"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">เริ่มใหม่</span>
            </button>
          )}
        </div>
      </div>

      {/* Top thin progress indicator during assessment */}
      {step === 'assessment' && (
        <div className="h-1 w-full bg-slate-100">
          <div
            className="h-full bg-gradient-to-r from-brand-600 to-emerald-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </header>
  );
}
