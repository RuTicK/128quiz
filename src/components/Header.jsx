import { ShieldCheck, Save, RotateCcw, FileBarChart2 } from 'lucide-react';
import { formatThaiDateTime } from '../utils/storage';

export default function Header({
  step,
  totalAnswered,
  totalQuestions,
  lastSavedAt,
  onReset,
  onGoHome,
}) {
  const pct = totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-3 text-left transition-opacity hover:opacity-85"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-500 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                PDPA 128 Self-Assessment
              </span>
              <span className="hidden rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 sm:inline-block">
                เกณฑ์ สคส. 2569
              </span>
            </div>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              แบบประเมินความพร้อมมาตรฐานการคุ้มครองข้อมูลส่วนบุคคล 10 ด้าน 128 ข้อ
            </p>
          </div>
        </button>

        {/* Status & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {step === 'assessment' && (
            <>
              <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 md:flex">
                <Save className="h-3.5 w-3.5 shrink-0" />
                <span>
                  บันทึกอัตโนมัติแล้ว
                  {lastSavedAt ? ` (${formatThaiDateTime(lastSavedAt).split(' ').pop()})` : ''}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                <FileBarChart2 className="h-3.5 w-3.5 text-brand-600" />
                <span>
                  {totalAnswered}/{totalQuestions} ข้อ ({pct}%)
                </span>
              </div>
            </>
          )}

          {(step === 'assessment' || step === 'result') && (
            <button
              type="button"
              onClick={onReset}
              title="เริ่มทำแบบประเมินใหม่ทั้งหมด"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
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
