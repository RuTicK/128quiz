import { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Clock,
  Layers,
  ArrowRight,
  PlayCircle,
  RotateCcw,
  Building2,
  Users,
  Briefcase,
  Network,
  CheckCircle2,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import {
  BUSINESS_TYPES,
  BUSINESS_TYPE_GROUPS,
  TSIC_CATEGORIES,
  ORG_SIZES,
  JOB_LEVELS,
  DEPARTMENTS,
} from '../data/demographics';
import { formatThaiDateTime } from '../utils/storage';
import PrivacyNoticeLink from './PrivacyNoticeLink';
import SocialBar from './SocialBar';
import FeedbackCard from './FeedbackCard';

const VALID_ORG_SIZE_VALUES = new Set(ORG_SIZES.map((item) => item.value));

export default function WelcomeScreen({
  initialDemographics,
  hasSavedProgress,
  savedAnsweredCount,
  totalQuestions,
  lastSavedAt,
  domains,
  onStart,
  onResume,
  onClearSaved,
}) {
  const [form, setForm] = useState({
    businessType: BUSINESS_TYPES.includes(initialDemographics?.businessType)
      ? initialDemographics.businessType
      : '',
    tsicCategory: TSIC_CATEGORIES.includes(initialDemographics?.tsicCategory)
      ? initialDemographics.tsicCategory
      : '',
    orgSize: VALID_ORG_SIZE_VALUES.has(initialDemographics?.orgSize)
      ? initialDemographics.orgSize
      : '',
    department: DEPARTMENTS.includes(initialDemographics?.department)
      ? initialDemographics.department
      : '',
    jobLevel: JOB_LEVELS.includes(initialDemographics?.jobLevel)
      ? initialDemographics.jobLevel
      : '',
  });
  const [touched, setTouched] = useState(false);

  const isValid =
    form.businessType &&
    form.tsicCategory &&
    form.orgSize &&
    form.jobLevel &&
    form.department;

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onStart(form);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-12">
      {/* Resume Banner if saved progress exists */}
      {hasSavedProgress && savedAnsweredCount > 0 && (
        <div className="mb-6 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-50 via-white to-emerald-50 p-4 shadow-sm sm:mb-8 sm:p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm sm:h-11 sm:w-11">
                <PlayCircle className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                  พบแบบประเมินที่คุณทำค้างไว้ในเครื่องนี้
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                  ตอบไปแล้ว{' '}
                  <span className="font-bold text-brand-700">
                    {savedAnsweredCount} / {totalQuestions} ข้อ
                  </span>{' '}
                  ({Math.round((savedAnsweredCount / totalQuestions) * 100)}%)
                  {lastSavedAt && (
                    <span className="block text-slate-500 sm:inline">
                      <span className="hidden sm:inline"> • </span>
                      บันทึกล่าสุด {formatThaiDateTime(lastSavedAt)}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99] sm:w-auto"
              >
                <PlayCircle className="h-4 w-4" />
                ทำต่อจากจุดเดิม
              </button>
              <button
                type="button"
                onClick={onClearSaved}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 active:scale-[0.99] sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" />
                ล้างข้อมูลเริ่มใหม่
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Hero Intro (Top on Mobile, Top-Left on Desktop) */}
        <div className="space-y-4 lg:col-span-7">
          <a
            href="https://pdpathailand.com/knowledge/prnews/pdpc-certification-mark-guide/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-800 transition hover:border-brand-400 hover:bg-brand-100 sm:px-3.5 sm:text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-brand-600" />
            <span className="underline decoration-brand-300 underline-offset-2">
              อ้างอิงประกาศ สคส. พ.ศ. 2569 • เกณฑ์ 4 กลุ่ม 10 ด้าน 128 ข้อ
            </span>
            <ExternalLink className="h-3 w-3 shrink-0 text-brand-600" />
          </a>

          <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            ประเมินความพร้อมมาตรฐาน{' '}
            <span className="bg-gradient-to-r from-brand-700 to-brand-500 bg-clip-text text-transparent">
              การคุ้มครองข้อมูลส่วนบุคคล (PDPA)
            </span>
          </h1>

          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            เครื่องมือประเมินตนเอง (Self-Assessment) สำหรับองค์กรและผู้ปฏิบัติงาน
            เพื่อตรวจสอบช่องว่างทางกฎหมาย (Gap Analysis) และรับรายงานวิเคราะห์คะแนนพร้อมกราฟ
            Radar Chart แยก 10 ด้านทันทีหลังทำครบทุกข้อ
          </p>
        </div>

        {/* Registration Form Card (Immediately below Hero on Mobile, Right Column on Desktop) */}
        <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 sm:p-7"
          >
            <div className="mb-5 border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                ระบุข้อมูลบริบทองค์กรก่อนเริ่มทำ
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                ข้อมูลบริบทองค์กรด้านล่างใช้เพื่อการวิเคราะห์ภาพรวมเชิงสถิติเท่านั้น{' '}
                <strong className="text-slate-700">ไม่เก็บชื่อ อีเมล หรือข้อมูลติดต่อ</strong>
              </p>
            </div>

            <div className="space-y-4">
              {/* Business Type (PDPC Criteria) */}
              <div>
                <label
                  htmlFor="businessType"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  <Building2 className="h-4 w-4 text-brand-600" />
                  ประเภทธุรกิจ / กิจการ (ตามเกณฑ์ สคส.) <span className="text-rose-500">*</span>
                </label>
                <select
                  id="businessType"
                  value={form.businessType}
                  onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                  className={`min-h-[46px] w-full max-w-full truncate rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-base text-slate-900 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 sm:text-sm ${
                    touched && !form.businessType
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-300 focus:border-brand-500'
                  }`}
                >
                  <option value="">-- เลือกประเภทธุรกิจตามเกณฑ์ สคส. --</option>
                  {BUSINESS_TYPE_GROUPS.map((group) => (
                    <optgroup key={group.groupLabel} label={group.groupLabel}>
                      {group.items.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {touched && !form.businessType && (
                  <p className="mt-1 text-xs text-rose-600">กรุณาเลือกประเภทธุรกิจ / กิจการ</p>
                )}
              </div>

              {/* TSIC Industry Classification */}
              <div>
                <label
                  htmlFor="tsicCategory"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  <Layers className="h-4 w-4 text-brand-600" />
                  ประเภทธุรกิจ / อุตสาหกรรม (ตามมาตรฐาน TSIC) <span className="text-rose-500">*</span>
                </label>
                <select
                  id="tsicCategory"
                  value={form.tsicCategory}
                  onChange={(e) => setForm({ ...form, tsicCategory: e.target.value })}
                  className={`min-h-[46px] w-full max-w-full truncate rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-base text-slate-900 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 sm:text-sm ${
                    touched && !form.tsicCategory
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-300 focus:border-brand-500'
                  }`}
                >
                  <option value="">-- เลือกหมวดอุตสาหกรรมตามมาตรฐาน TSIC --</option>
                  {TSIC_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-500">
                  การจัดประเภทมาตรฐานอุตสาหกรรมประเทศไทย (TSIC 2009 หมวด A–U)
                </p>
                {touched && !form.tsicCategory && (
                  <p className="mt-1 text-xs text-rose-600">
                    กรุณาเลือกประเภทธุรกิจตามมาตรฐาน TSIC
                  </p>
                )}
              </div>

              {/* Organization Size (SME Criteria only) */}
              <div>
                <label
                  htmlFor="orgSize"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  <Users className="h-4 w-4 text-brand-600" />
                  ขนาดองค์กร (ตามเกณฑ์ SME) <span className="text-rose-500">*</span>
                </label>
                <select
                  id="orgSize"
                  value={form.orgSize}
                  onChange={(e) => setForm({ ...form, orgSize: e.target.value })}
                  className={`min-h-[46px] w-full max-w-full truncate rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-base text-slate-900 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 sm:text-sm ${
                    touched && !form.orgSize
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-300 focus:border-brand-500'
                  }`}
                >
                  <option value="">-- เลือกขนาดองค์กรตามเกณฑ์ SME --</option>
                  {ORG_SIZES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-500">
                  อ้างอิงเกณฑ์รายได้ต่อปีของวิสาหกิจขนาดกลางและขนาดย่อม (SME / สสว.)
                </p>
                {touched && !form.orgSize && (
                  <p className="mt-1 text-xs text-rose-600">กรุณาเลือกขนาดองค์กร</p>
                )}
              </div>

              {/* Department (Top of Job/Dept pair) */}
              <div>
                <label
                  htmlFor="department"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  <Network className="h-4 w-4 text-brand-600" />
                  ฝ่าย / สายงาน <span className="text-rose-500">*</span>
                </label>
                <select
                  id="department"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className={`min-h-[46px] w-full max-w-full truncate rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-base text-slate-900 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 sm:text-sm ${
                    touched && !form.department
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-300 focus:border-brand-500'
                  }`}
                >
                  <option value="">-- เลือกฝ่าย / สายงาน --</option>
                  {DEPARTMENTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {touched && !form.department && (
                  <p className="mt-1 text-xs text-rose-600">กรุณาเลือกฝ่ายหรือสายงาน</p>
                )}
              </div>

              {/* Job Level (Bottom of Job/Dept pair) */}
              <div>
                <label
                  htmlFor="jobLevel"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  <Briefcase className="h-4 w-4 text-brand-600" />
                  ระดับตำแหน่งงาน <span className="text-rose-500">*</span>
                </label>
                <select
                  id="jobLevel"
                  value={form.jobLevel}
                  onChange={(e) => setForm({ ...form, jobLevel: e.target.value })}
                  className={`min-h-[46px] w-full max-w-full truncate rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-base text-slate-900 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 sm:text-sm ${
                    touched && !form.jobLevel
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-300 focus:border-brand-500'
                  }`}
                >
                  <option value="">-- เลือกระดับตำแหน่ง --</option>
                  {JOB_LEVELS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {touched && !form.jobLevel && (
                  <p className="mt-1 text-xs text-rose-600">กรุณาเลือกระดับตำแหน่ง</p>
                )}
              </div>
            </div>

            {/* Privacy assurance box + small Privacy Notice link */}
            <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div className="space-y-1">
                <p>
                  ระบบจะบันทึกเฉพาะคะแนนและข้อมูลบริบทองค์กรข้างต้นเพื่อวิเคราะห์เชิงสถิติ โดยสามารถประเมินแยกทีละด้านได้ทันที
                </p>
                <p className="text-[11px] text-slate-500">
                  <PrivacyNoticeLink prefixText="ศึกษารายละเอียดเพิ่มเติมได้ที่ " />
                </p>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-brand-600/20 transition hover:bg-brand-700 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              <span>เริ่มทำแบบประเมิน 128 ข้อ</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Features + 10 Domains Preview (Below Form on Mobile, Bottom-Left on Desktop) */}
        <div className="space-y-5 lg:col-span-7">
          {/* 3 Feature Highlight Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-3.5">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:block">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 sm:mb-2">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">ไม่เก็บชื่อหรือข้อมูลติดต่อ</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  ไม่ต้องสมัครสมาชิก ไม่เก็บชื่อ อีเมล หรือเบอร์โทร เก็บเฉพาะบริบทองค์กร 5 รายการและคะแนนเชิงสถิติ
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:block">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 sm:mb-2">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">ทำค้างไว้ กลับมาทำต่อได้เสมอ</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  สามารถหยุดพักแล้วกลับมาทำต่อจากข้อเดิมได้ทันทีโดยไม่ต้องเริ่มใหม่
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:block">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 sm:mb-2">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">106 ข้อกฎหมาย + 22 แนวปฏิบัติ</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  คำนวณระดับการรับรองตามเกณฑ์จริง สคส. พร้อมพิมพ์รายงาน PDF ได้ทันที
                </p>
              </div>
            </div>
          </div>

          {/* 10 Domains Preview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" />
              โครงสร้างแบบประเมินทั้ง 10 ด้าน (ใช้เวลาประมาณ 15–20 นาที)
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {domains.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-slate-700">
                    <span className="mr-1.5 font-bold text-brand-700">{d.id}.</span>
                    {d.shortTh}
                  </span>
                  <span className="ml-2 shrink-0 rounded-md bg-white px-2 py-0.5 font-semibold text-slate-500 ring-1 ring-slate-200">
                    {d.questionCount} ข้อ
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Privacy-First Social Share & DBC Group Follow Bar */}
      <SocialBar className="mt-8" />

      {/* User Feedback Google Form CTA Card */}
      <FeedbackCard className="mt-4" />
    </div>
  );
}
