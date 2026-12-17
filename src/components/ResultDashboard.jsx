import { useState } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Award,
  AlertTriangle,
  CheckCircle2,
  Printer,
  ArrowLeft,
  RotateCcw,
  TrendingUp,
  Target,
  Scale,
  Database,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Building2,
  Layers,
  Users,
  Briefcase,
  Network,
} from 'lucide-react';
import { formatThaiDateTime } from '../utils/storage';
import { trackEvent } from '../utils/analytics';
import AdBanner from './AdBanner';
import PrivacyNoticeLink from './PrivacyNoticeLink';
import SocialBar from './SocialBar';
import FeedbackCard, { FeedbackLink } from './FeedbackCard';
import {
  RankRecommendationCard,
  ServiceRecommendationsSection,
} from './ResultRecommendations';

const TIER_STYLES = {
  emerald: {
    border: 'border-emerald-200',
    bg: 'bg-gradient-to-br from-emerald-50 via-white to-teal-50',
    badge: 'bg-emerald-600 text-white',
    text: 'text-emerald-900',
    score: 'text-emerald-600',
    Icon: Award,
  },
  blue: {
    border: 'border-brand-200',
    bg: 'bg-gradient-to-br from-brand-50 via-white to-sky-50',
    badge: 'bg-brand-600 text-white',
    text: 'text-brand-950',
    score: 'text-brand-600',
    Icon: ShieldCheck,
  },
  amber: {
    border: 'border-amber-200',
    bg: 'bg-gradient-to-br from-amber-50 via-white to-orange-50',
    badge: 'bg-amber-500 text-white',
    text: 'text-amber-950',
    score: 'text-amber-600',
    Icon: AlertTriangle,
  },
  rose: {
    border: 'border-rose-200',
    bg: 'bg-gradient-to-br from-rose-50 via-white to-orange-50/40',
    badge: 'bg-rose-600 text-white',
    text: 'text-rose-950',
    score: 'text-rose-600',
    Icon: AlertTriangle,
  },
  slate: {
    border: 'border-slate-200',
    bg: 'bg-slate-50',
    badge: 'bg-slate-600 text-white',
    text: 'text-slate-900',
    score: 'text-slate-700',
    Icon: ShieldCheck,
  },
};

export default function ResultDashboard({
  submissionId,
  submittedAt,
  demographics,
  results,
  selectedDomainId,
  onSelectResultScope,
  sheetSyncStatus,
  sheetSyncError,
  onRetrySync,
  onBackToEdit,
  onOpenAbout,
  onOpenCookieSettings,
  onReset,
}) {
  const [showAllGaps, setShowAllGaps] = useState(false);
  const [gapFilter, setGapFilter] = useState('all'); // 'all' | 'mandatory' | 'best_practice'

  const activeDomain =
    selectedDomainId !== null && selectedDomainId !== undefined
      ? results.domainResults.find((d) => d.id === selectedDomainId) || null
      : null;

  const isSingleDomain = Boolean(activeDomain);

  const viewTier = isSingleDomain ? activeDomain.tier : results.tier;
  const viewPercentage = isSingleDomain
    ? activeDomain.percentage ?? 0
    : results.overallPercentage;
  const viewScore = isSingleDomain ? activeDomain.score : results.totalScore;
  const viewMaxScore = isSingleDomain ? activeDomain.maxScore : results.maxPossibleScore;
  const viewCounts = isSingleDomain
    ? {
        conformity: activeDomain.conformity,
        partial: activeDomain.partial,
        nonConformity: activeDomain.nonConformity,
        na: activeDomain.na,
      }
    : results.counts;
  const viewMandatory = isSingleDomain
    ? {
        total: activeDomain.mandatoryTotal,
        passed: activeDomain.mandatoryPassed,
        unpassed: activeDomain.mandatoryUnpassed,
      }
    : {
        total: results.isFullAssessment
          ? results.mandatory.total
          : results.mandatory.evaluated,
        passed: results.mandatory.passed,
        unpassed: results.mandatory.unpassed,
      };

  const style = TIER_STYLES[viewTier.color] || TIER_STYLES.slate;
  const TierIcon = style.Icon;

  const radarData = results.domainResults.map((d) => ({
    domain: `ด้าน ${d.id}`,
    fullName: `${d.id}. ${d.nameTh}`,
    score: d.hasAnyAnswer ? d.chartScore : 0,
    evaluated: d.hasAnyAnswer,
    target: 90,
  }));

  const allGaps = isSingleDomain
    ? activeDomain.allGapItems || []
    : results.allGapItems || [];
  const unpassedMandatory = isSingleDomain
    ? activeDomain.unpassedMandatoryItems
    : results.mandatory.unpassedItems;
  const bestPracticeGaps = isSingleDomain
    ? activeDomain.gapBestPracticeItems || []
    : results.gapBestPracticeItems || [];

  const filteredGaps =
    gapFilter === 'mandatory'
      ? unpassedMandatory
      : gapFilter === 'best_practice'
      ? bestPracticeGaps
      : allGaps;

  const nonConformityGapCount = allGaps.filter((item) => item.answer === 0).length;
  const partialGapCount = allGaps.filter((item) => item.answer === 1).length;
  const displayedGaps = showAllGaps ? filteredGaps : filteredGaps.slice(0, 10);

  const evaluatedDomains = results.domainResults.filter((d) => d.hasAnyAnswer);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-5 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8 print:max-w-none print:space-y-4 print:px-0 print:py-0">
      {/* Top Action Bar (hidden when printing) */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between no-print">
        <button
          type="button"
          onClick={onBackToEdit}
          className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-sm transition active:scale-[0.99] sm:w-auto ${
            isSingleDomain || !results.isFullAssessment
              ? 'bg-indigo-600 text-white shadow-indigo-600/20 hover:bg-indigo-700'
              : 'border-2 border-brand-600 bg-brand-50 text-brand-800 hover:bg-brand-100'
          }`}
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          {isSingleDomain
            ? 'ย้อนกลับไปทำแบบทดสอบ / ประเมินด้านอื่นต่อ'
            : results.isFullAssessment
            ? 'กลับไปดู / แก้ไขคำตอบ'
            : 'ย้อนกลับไปทำแบบทดสอบด้านที่เหลือต่อ'}
        </button>

        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
          <button
            type="button"
            onClick={() => {
              trackEvent('pdf_print', { scope: isSingleDomain ? `domain_${activeDomain.id}` : 'overall' });
              window.print();
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99] sm:w-auto"
          >
            <Printer className="h-4 w-4" />
            {isSingleDomain
              ? `พิมพ์ / PDF ด้านที่ ${activeDomain.id}`
              : 'พิมพ์รายงาน / บันทึกเป็น PDF'}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 active:scale-[0.99] sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            ทำแบบประเมินใหม่
          </button>
        </div>
      </div>

      {/* Scope Switcher: Toggle between Overall Summary & Individual Domains (hidden when printing) */}
      {evaluatedDomains.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 no-print">
          <div className="mb-2 text-xs font-bold text-slate-600">
            เลือกดูผลคะแนน (ภาพรวม หรือ แยกรายด้าน):
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
            <button
              type="button"
              onClick={() => {
                setShowAllGaps(false);
                setGapFilter('all');
                onSelectResultScope(null);
              }}
              className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                !isSingleDomain
                  ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              ภาพรวม ({results.completedDomainsCount}/10 ด้าน)
            </button>
            {evaluatedDomains.map((d) => {
              const isSelected = activeDomain?.id === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setShowAllGaps(false);
                    setGapFilter('all');
                    onSelectResultScope(d.id);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>
                    ด้าน {d.id}: {d.shortTh}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {d.percentage !== null ? `${d.percentage}%` : 'N/A'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Prominent Return-to-Quiz Callout when viewing Single-Domain result (hidden when printing) */}
      {isSingleDomain && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-brand-50 p-4 shadow-sm sm:flex-row sm:items-center no-print">
          <div className="text-xs sm:text-sm">
            <div className="font-bold text-indigo-950">
              กำลังดูผลประเมินเฉพาะด้านที่ {activeDomain.id}: {activeDomain.nameTh}
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              {results.isFullAssessment
                ? 'คุณสามารถกดปุ่มด้านขวาเพื่อย้อนกลับไปแก้ไขคำตอบในด้านนี้ หรือสลับดูภาพรวมด้านบนได้ทันที'
                : `ประเมินครบแล้ว ${results.completedDomainsCount}/10 ด้าน — กดปุ่มด้านขวาเพื่อกลับไปทำแบบทดสอบในด้านอื่นต่อ`}
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToEdit}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98] sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>ย้อนกลับไปทำแบบทดสอบ</span>
          </button>
        </div>
      )}

      {/* Submission Sync Banner (hidden when printing) */}
      <div className="no-print">
        {sheetSyncStatus === 'sending' && (
          <div className="flex items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs font-medium text-brand-800">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>กำลังบันทึกผลการประเมิน...</span>
          </div>
        )}
        {sheetSyncStatus === 'sent' && (
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <Database className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              บันทึกผลการประเมินเรียบร้อยแล้ว (รหัสอ้างอิง:{' '}
              <strong>{submissionId}</strong>) — ไม่เก็บชื่อหรือข้อมูลติดต่อของผู้ทำแบบประเมิน
            </span>
          </div>
        )}
        {sheetSyncStatus === 'error' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                {sheetSyncError ||
                  'ไม่สามารถบันทึกผลการประเมินเข้าระบบได้ชั่วคราว แต่คุณสามารถดูและพิมพ์รายงานได้ทันที'}
              </span>
            </div>
            <button
              type="button"
              onClick={onRetrySync}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              ลองส่งอีกครั้ง
            </button>
          </div>
        )}
      </div>

      {/* Top PDF Banner (shown at top of printed PDF without duplicating sticky web top banner) */}
      <AdBanner slot="pdfTop" className="hidden print:block" />

      {/* Report Document Header (Visible both on screen & print) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 print-break-inside-avoid">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 sm:text-xs">
              {isSingleDomain
                ? `PDPA Domain ${activeDomain.id} Self-Assessment Report`
                : 'PDPA 128-Criteria Self-Assessment Report'}
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              {isSingleDomain
                ? `รายงานผลประเมินรายด้าน — ด้านที่ ${activeDomain.id}: ${activeDomain.nameTh}`
                : 'รายงานสรุปผลการประเมินความพร้อมมาตรฐาน PDPA'}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              {isSingleDomain
                ? `${activeDomain.nameEn} (${activeDomain.answered}/${activeDomain.questionCount} ข้อ)`
                : `อ้างอิงประกาศ สคส. พ.ศ. 2569 (ประเมินแล้ว ${results.completedDomainsCount}/10 ด้าน • ${results.totalAnswered}/${results.totalQuestions} ข้อ)`}
            </p>
          </div>
          <div className="text-left text-xs text-slate-500 sm:text-right">
            <div>
              รหัสอ้างอิง: <strong className="font-mono text-slate-800">{submissionId}</strong>
            </div>
            {submittedAt && (
              <div className="mt-0.5">วันที่ประเมิน: {formatThaiDateTime(submittedAt)}</div>
            )}
          </div>
        </div>

        {/* Demographics Summary Pills */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3 print:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-500">
                ประเภทธุรกิจ / กิจการ (สคส.)
              </div>
              <div className="break-words text-xs font-bold leading-snug text-slate-800">
                {demographics.businessType}
              </div>
            </div>
          </div>
          {demographics.tsicCategory && (
            <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-500">
                  ประเภทอุตสาหกรรม (TSIC)
                </div>
                <div className="break-words text-xs font-bold leading-snug text-slate-800">
                  {demographics.tsicCategory}
                </div>
              </div>
            </div>
          )}
          <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-500">ขนาดองค์กร</div>
              <div className="break-words text-xs font-bold leading-snug text-slate-800">
                {demographics.orgSize}
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
            <Network className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-500">ฝ่าย / สายงาน</div>
              <div className="break-words text-xs font-bold leading-snug text-slate-800">
                {demographics.department}
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
            <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-500">ระดับตำแหน่ง</div>
              <div className="break-words text-xs font-bold leading-snug text-slate-800">
                {demographics.jobLevel}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Score & Certification Tier Card */}
      <div
        className={`rounded-2xl border p-4 shadow-sm sm:p-6 print-break-inside-avoid ${style.border} ${style.bg}`}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Score Circle / Big Number */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white/90 p-6 text-center shadow-sm ring-1 ring-slate-200/70 lg:col-span-4">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {isSingleDomain
                ? `คะแนนความสอดคล้องด้านที่ ${activeDomain.id}`
                : 'คะแนนรวมความสอดคล้อง'}
            </span>
            <div className={`mt-1 text-5xl font-extrabold tracking-tight ${style.score}`}>
              {viewMaxScore > 0 ? `${viewPercentage}%` : 'N/A'}
            </div>
            <p className="mt-1.5 text-xs font-medium text-slate-600">
              ได้ <strong>{viewScore}</strong> จากคะแนนเต็ม{' '}
              <strong>{viewMaxScore}</strong> คะแนน
              {viewCounts.na > 0 && ` (หัก N/A ${viewCounts.na} ข้อ)`}
            </p>
            <div className="mt-4 flex w-full justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
              <span>เกณฑ์ผ่าน: 80%</span>
              <span>เครื่องหมายรับรอง: 90%</span>
            </div>
          </div>

          {/* Tier Explanation + Mandatory Status */}
          <div className="space-y-4 lg:col-span-8">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm ${style.badge}`}
              >
                <TierIcon className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {isSingleDomain
                    ? `ผลการประเมินด้านที่ ${activeDomain.id}`
                    : 'ผลการพิจารณาตามเกณฑ์ประกาศ สคส. ข้อ 7'}
                </span>
                <h2 className={`text-lg font-bold sm:text-xl ${style.text}`}>
                  {viewTier.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {viewTier.subtitle}
                </p>
              </div>
            </div>

            {/* 4-Stat Counters */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl bg-white/90 p-3 ring-1 ring-slate-200/70">
                <div className="text-[11px] font-medium text-slate-500">ปฏิบัติครบถ้วน</div>
                <div className="mt-0.5 text-xl font-bold text-emerald-600">
                  {viewCounts.conformity}{' '}
                  <span className="text-xs font-normal text-slate-400">ข้อ</span>
                </div>
              </div>
              <div className="rounded-xl bg-white/90 p-3 ring-1 ring-slate-200/70">
                <div className="text-[11px] font-medium text-slate-500">ปฏิบัติบางส่วน</div>
                <div className="mt-0.5 text-xl font-bold text-amber-600">
                  {viewCounts.partial}{' '}
                  <span className="text-xs font-normal text-slate-400">ข้อ</span>
                </div>
              </div>
              <div className="rounded-xl bg-white/90 p-3 ring-1 ring-slate-200/70">
                <div className="text-[11px] font-medium text-slate-500">ยังไม่ปฏิบัติ</div>
                <div className="mt-0.5 text-xl font-bold text-rose-600">
                  {viewCounts.nonConformity}{' '}
                  <span className="text-xs font-normal text-slate-400">ข้อ</span>
                </div>
              </div>
              <div className="rounded-xl bg-white/90 p-3 ring-1 ring-slate-200/70">
                <div className="text-[11px] font-medium text-slate-500">ไม่เกี่ยวข้อง (N/A)</div>
                <div className="mt-0.5 text-xl font-bold text-slate-600">
                  {viewCounts.na}{' '}
                  <span className="text-xs font-normal text-slate-400">ข้อ</span>
                </div>
              </div>
            </div>

            {/* Mandatory Legal Checklist Progress */}
            <div className="rounded-xl bg-white/90 p-3.5 ring-1 ring-slate-200/70">
              <div className="flex flex-col gap-1 text-xs font-bold sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-center gap-1.5 text-slate-800">
                  <Scale className="h-4 w-4 shrink-0 text-brand-600" />
                  ข้อบังคับที่กฎหมายกำหนด (Mandatory Legal Compliance)
                </span>
                <span
                  className={
                    viewMandatory.unpassed === 0 ? 'text-emerald-600' : 'text-rose-600'
                  }
                >
                  ผ่าน {viewMandatory.passed} / {viewMandatory.total} ข้อ
                  {viewMandatory.unpassed > 0 &&
                    ` (ยังไม่ผ่าน ${viewMandatory.unpassed} ข้อ)`}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${
                    viewMandatory.unpassed === 0 ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  style={{
                    width: `${
                      viewMandatory.total > 0
                        ? Math.round((viewMandatory.passed / viewMandatory.total) * 100)
                        : 100
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Conditional Recommendation & CTA Card (Rank 1–4) */}
      <RankRecommendationCard
        percentage={viewPercentage}
        mandatoryUnpassed={viewMandatory.unpassed}
        maxScore={viewMaxScore}
      />

      {/* Radar Chart + Strengths & Priority Gaps (Overall View only) */}
      {!isSingleDomain && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print-break-inside-avoid">
          {/* Radar Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-span-7">
            <div className="mb-2">
              <h3 className="text-base font-bold text-slate-900">
                กราฟเรดาร์วิเคราะห์ความพร้อมรายด้าน (10 ด้าน)
              </h3>
              <p className="text-xs text-slate-500">
                เปรียบเทียบคะแนนรายด้านของคุณ (สีน้ำเงิน) กับเกณฑ์มาตรฐานเครื่องหมายรับรอง 90% (เส้นประสีเขียว)
              </p>
            </div>
            <div className="h-[270px] w-full sm:h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="64%" data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis
                    dataKey="domain"
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 600 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Radar
                    name="เกณฑ์มาตรฐาน (90%)"
                    dataKey="target"
                    stroke="#10b981"
                    strokeDasharray="4 4"
                    fill="none"
                    strokeWidth={1.5}
                  />
                  <Radar
                    name="คะแนนองค์กรของคุณ (%)"
                    dataKey="score"
                    stroke="#1c60f1"
                    fill="#3380fc"
                    fillOpacity={0.28}
                    strokeWidth={2.5}
                  />
                  <Tooltip
                    formatter={(value, name, props) => {
                      if (name === 'คะแนนองค์กรของคุณ (%)' && !props?.payload?.evaluated) {
                        return ['ยังไม่ได้ประเมิน', name];
                      }
                      return [`${value}%`, name];
                    }}
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Strengths & Priority Gaps */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Top 3 Strengths */}
            <div className="flex-1 rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-sm">
              <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                จุดแข็งขององค์กร (คะแนนสูงสุด)
              </h3>
              <div className="mt-3 space-y-2.5">
                {results.strongestDomains.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50/70 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900 print:whitespace-normal print:overflow-visible">
                        ด้าน {d.id}: {d.nameTh}
                      </div>
                      <div className="text-[11px] text-slate-500">{d.nameEn}</div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">
                      {d.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top 3 Priority Gaps */}
            <div className="flex-1 rounded-2xl border border-rose-200/80 bg-white p-5 shadow-sm">
              <h3 className="flex items-center gap-2 text-sm font-bold text-rose-900">
                <Target className="h-4 w-4 text-rose-600" />
                ด้านที่ควรเร่งปรับปรุง (Priority Gaps)
              </h3>
              <div className="mt-3 space-y-2.5">
                {results.weakestDomains.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-rose-50/70 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900 print:whitespace-normal print:overflow-visible">
                        ด้าน {d.id}: {d.nameTh}
                      </div>
                      <div className="text-[11px] text-rose-700">
                        {d.mandatoryUnpassed > 0
                          ? `มีข้อกฎหมายยังไม่ผ่าน ${d.mandatoryUnpassed} ข้อ`
                          : 'ผ่านข้อกฎหมายครบ (ควรเพิ่มแนวปฏิบัติที่ดี)'}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white">
                      {d.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 10-Domain Detailed Breakdown (Overall View only — Mobile Cards + Desktop/Print Table) */}
      {!isSingleDomain && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 print:p-4 print-break-inside-avoid">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">
              สรุปคะแนนและสถานะแยกตาม 10 ด้าน
            </h3>
            <span className="text-xs text-slate-500 no-print">
              คลิกที่ด้านที่ประเมินแล้วเพื่อดูรายงานเจาะลึกรายด้าน
            </span>
          </div>

          {/* Mobile Card List (hidden on md+ and when printing) */}
          <div className="mt-4 space-y-3 md:hidden print:hidden">
            {results.domainResults.map((d) => {
              const pct = d.percentage ?? 0;
              const barColor = !d.hasAnyAnswer
                ? 'bg-slate-300'
                : pct >= 90
                ? 'bg-emerald-500'
                : pct >= 80
                ? 'bg-brand-500'
                : pct >= 60
                ? 'bg-amber-500'
                : 'bg-rose-500';
              return (
                <div
                  key={d.id}
                  onClick={d.hasAnyAnswer ? () => onSelectResultScope(d.id) : undefined}
                  className={`rounded-xl border border-slate-200 p-3.5 ${
                    d.hasAnyAnswer
                      ? 'cursor-pointer bg-slate-50/70 active:bg-slate-100'
                      : 'bg-slate-50/40 opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900">
                        {d.id}. {d.nameTh}
                      </div>
                      <div className="text-[11px] text-slate-500">{d.nameEn}</div>
                    </div>
                    <span className="shrink-0 text-sm font-extrabold text-slate-900">
                      {!d.hasAnyAnswer
                        ? 'ยังไม่ประเมิน'
                        : d.percentage !== null
                        ? `${d.percentage}%`
                        : 'N/A'}
                    </span>
                  </div>

                  {d.hasAnyAnswer && (
                    <>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-2 text-[11px]">
                          <span className="font-semibold text-emerald-700">
                            ครบ {d.conformity}
                          </span>
                          <span className="font-semibold text-amber-600">
                            บางส่วน {d.partial}
                          </span>
                          <span className="font-semibold text-rose-600">
                            ไม่ทำ {d.nonConformity}
                          </span>
                          {d.na > 0 && (
                            <span className="text-slate-500">N/A {d.na}</span>
                          )}
                        </div>
                        {!d.isComplete ? (
                          <span className="inline-flex shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                            ทำแล้ว {d.answered}/{d.questionCount}
                          </span>
                        ) : d.mandatoryUnpassed === 0 ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" /> กฎหมายผ่านครบ
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                            ขาดข้อกฎหมาย {d.mandatoryUnpassed}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop & Print Table (No horizontal overflow in PDF) */}
          <div className="mt-4 hidden overflow-x-auto md:block print:block print:overflow-visible">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs print:min-w-0 print:table-fixed print:text-[11px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="rounded-tl-lg px-3 py-2.5 font-bold print:w-[34%] print:px-2 print:py-2">
                    ด้าน
                  </th>
                  <th className="px-2 py-2.5 text-center font-bold print:w-[8%] print:px-1 print:py-2">
                    ครบถ้วน
                  </th>
                  <th className="px-2 py-2.5 text-center font-bold print:w-[8%] print:px-1 print:py-2">
                    บางส่วน
                  </th>
                  <th className="px-2 py-2.5 text-center font-bold print:w-[10%] print:px-1 print:py-2">
                    ยังไม่ปฏิบัติ
                  </th>
                  <th className="px-2 py-2.5 text-center font-bold print:w-[6%] print:px-1 print:py-2">
                    N/A
                  </th>
                  <th className="px-2 py-2.5 text-center font-bold print:w-[14%] print:px-1 print:py-2">
                    ข้อกฎหมายไม่ผ่าน
                  </th>
                  <th className="w-40 rounded-tr-lg px-3 py-2.5 text-right font-bold print:w-[20%] print:px-2 print:py-2">
                    ร้อยละคะแนน
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.domainResults.map((d) => {
                  const pct = d.percentage ?? 0;
                  const barColor =
                    pct >= 90
                      ? 'bg-emerald-500'
                      : pct >= 80
                      ? 'bg-brand-500'
                      : pct >= 60
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                  return (
                    <tr
                      key={d.id}
                      onClick={d.hasAnyAnswer ? () => onSelectResultScope(d.id) : undefined}
                      className={
                        d.hasAnyAnswer
                          ? 'cursor-pointer hover:bg-brand-50/40'
                          : 'bg-slate-50/40 text-slate-400'
                      }
                    >
                      <td className="px-3 py-3 print:px-2 print:py-2">
                        <div className="font-bold text-slate-900">
                          {d.id}. {d.nameTh}
                        </div>
                        <div className="text-[11px] text-slate-500 print:text-[10px]">
                          {d.nameEn}
                        </div>
                      </td>
                      <td className="px-2 py-3 text-center font-semibold text-emerald-700 print:px-1 print:py-2">
                        {d.hasAnyAnswer ? d.conformity : '-'}
                      </td>
                      <td className="px-2 py-3 text-center font-semibold text-amber-600 print:px-1 print:py-2">
                        {d.hasAnyAnswer ? d.partial : '-'}
                      </td>
                      <td className="px-2 py-3 text-center font-semibold text-rose-600 print:px-1 print:py-2">
                        {d.hasAnyAnswer ? d.nonConformity : '-'}
                      </td>
                      <td className="px-2 py-3 text-center text-slate-500 print:px-1 print:py-2">
                        {d.hasAnyAnswer ? d.na : '-'}
                      </td>
                      <td className="px-2 py-3 text-center print:px-1 print:py-2">
                        {!d.hasAnyAnswer ? (
                          <span className="inline-flex whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 print:text-[10px]">
                            ยังไม่ประเมิน
                          </span>
                        ) : !d.isComplete ? (
                          <span className="inline-flex whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 print:text-[10px]">
                            ทำแล้ว {d.answered}/{d.questionCount}
                          </span>
                        ) : d.mandatoryUnpassed === 0 ? (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 print:px-1.5 print:text-[10px]">
                            <CheckCircle2 className="h-3 w-3 shrink-0" /> ผ่านครบ
                          </span>
                        ) : (
                          <span className="inline-flex whitespace-nowrap rounded-full bg-rose-50 px-2 py-0.5 font-bold text-rose-700 print:px-1.5 print:text-[10px]">
                            {d.mandatoryUnpassed} ข้อ
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 print:px-2 print:py-2">
                        {!d.hasAnyAnswer ? (
                          <div className="text-right text-xs text-slate-400">-</div>
                        ) : (
                          <div className="flex items-center justify-end gap-2 print:gap-1.5">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100 print:w-12">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: `${Math.min(100, pct)}%` }}
                              />
                            </div>
                            <span className="w-12 shrink-0 text-right font-bold text-slate-900 print:w-11">
                              {d.percentage !== null ? `${d.percentage}%` : 'N/A'}
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Middle Banner (Result page & middle of downloadable PDF) */}
      <AdBanner slot="pdfMiddle" />

      {/* Single-Domain Passed All Mandatory Celebration */}
      {isSingleDomain && unpassedMandatory.length === 0 && activeDomain.isComplete && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-900 shadow-sm print-break-inside-avoid">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              ผ่านข้อบังคับที่กฎหมายกำหนดครบทุกข้อในด้านที่ {activeDomain.id} แล้ว!
            </span>
          </div>
          <p className="mt-1 text-xs text-emerald-800">
            {bestPracticeGaps.length > 0
              ? `เหลือเพียงประเด็นแนวปฏิบัติที่ดีเพิ่มเติมอีก ${bestPracticeGaps.length} ข้อด้านล่าง หรือกดย้อนกลับเพื่อประเมินด้านที่เหลือต่อได้ทันที`
              : 'คุณสามารถพิมพ์รายงานเฉพาะด้านนี้ หรือกดปุ่มย้อนกลับไปทำแบบทดสอบเพื่อประเมินด้านที่เหลือได้ทันที'}
          </p>
        </div>
      )}

      {/* Actionable Gaps Section (100% aligned with Partial + Non-Conformity counts, sorted by Risk Priority) */}
      {allGaps.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-white p-4 shadow-sm sm:p-6 print-break-before">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <h3 className="flex items-center gap-2 text-base font-bold text-rose-900">
                <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
                รายการประเด็นที่ต้องเร่งแก้ไขและควรปรับปรุง ({allGaps.length} ข้อ)
              </h3>
              <p className="text-xs text-slate-600">
                เรียงลำดับตามความเสี่ยง: แสดงข้อที่<strong>ยังไม่ได้ปฏิบัติ</strong>ก่อน แล้วตามด้วย<strong>ปฏิบัติบางส่วน</strong> (โดยจัดข้อบังคับกฎหมายขึ้นก่อนแนวปฏิบัติที่ดี)
              </p>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px] font-semibold">
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-rose-800">
                  ยังไม่ปฏิบัติ: {nonConformityGapCount} ข้อ
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-800">
                  ปฏิบัติบางส่วน: {partialGapCount} ข้อ
                </span>
                <span className="text-slate-300">|</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                  ข้อบังคับกฎหมาย: {unpassedMandatory.length} ข้อ
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700">
                  แนวปฏิบัติที่ดี: {bestPracticeGaps.length} ข้อ
                </span>
              </div>
            </div>

            {filteredGaps.length > 10 && (
              <button
                type="button"
                onClick={() => setShowAllGaps((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 no-print"
              >
                {showAllGaps ? (
                  <>
                    ย่อรายการ <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    แสดงครบทั้งหมด {filteredGaps.length} ข้อ{' '}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}
          </div>

          {/* Filter Tabs (hidden in print) */}
          {bestPracticeGaps.length > 0 && unpassedMandatory.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-2 border-b border-slate-100 pb-3 no-print">
              <button
                type="button"
                onClick={() => {
                  setGapFilter('all');
                  setShowAllGaps(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  gapFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                ทั้งหมด ({allGaps.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setGapFilter('mandatory');
                  setShowAllGaps(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  gapFilter === 'mandatory'
                    ? 'bg-rose-600 text-white'
                    : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                }`}
              >
                ข้อบังคับกฎหมาย ({unpassedMandatory.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setGapFilter('best_practice');
                  setShowAllGaps(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  gapFilter === 'best_practice'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
              >
                แนวปฏิบัติที่ดี ({bestPracticeGaps.length})
              </button>
            </div>
          )}

          <div className="mt-4 space-y-2.5">
            {displayedGaps.map((item) => {
              const isNonConformity = item.answer === 0;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3.5 text-xs print-break-inside-avoid ${
                    isNonConformity
                      ? 'border-rose-200 bg-rose-50/40'
                      : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-slate-900 px-2 py-0.5 font-bold text-white">
                        ข้อ {item.id}
                      </span>
                      <span className="rounded bg-slate-200 px-2 py-0.5 font-semibold text-slate-700">
                        ด้านที่ {item.domainId}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 font-semibold ${
                          item.isMandatory
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {item.isMandatory ? 'ข้อบังคับกฎหมาย' : 'แนวปฏิบัติที่ดี'}
                      </span>
                      {item.lawRef && (
                        <span className="rounded bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">
                          {item.lawRef}
                        </span>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        isNonConformity
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isNonConformity ? 'ยังไม่ได้ปฏิบัติ (เร่งด่วน)' : 'ปฏิบัติบางส่วน'}
                    </span>
                  </div>
                  <p className="mt-2 font-medium leading-relaxed text-slate-800">
                    {item.question}
                  </p>
                  {item.scoringGuide?.['3'] && (
                    <p className="mt-1.5 text-[11px] text-emerald-800">
                      <strong>เป้าหมายเพื่อให้ผ่านครบถ้วน:</strong> {item.scoringGuide['3']}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Banner (Result page & bottom of downloadable PDF) */}
      <AdBanner slot="pdfBottom" />

      {/* Service Directory & LINE Official Contact Card */}
      <ServiceRecommendationsSection />

      {/* Bottom Return-to-Quiz Action Bar (especially handy on mobile / single-domain view) */}
      {(isSingleDomain || !results.isFullAssessment) && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 sm:flex-row sm:p-5 no-print">
          <div className="text-center sm:text-left">
            <div className="text-sm font-bold text-indigo-950">
              ต้องการทำแบบทดสอบด้านอื่นต่อ หรือแก้ไขคำตอบ?
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              คำตอบเดิมของคุณถูกบันทึกไว้แล้ว สามารถกลับไปทำต่อจากจุดเดิมได้ทันที
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToEdit}
            className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98] sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>ย้อนกลับไปทำแบบทดสอบ</span>
          </button>
        </div>
      )}

      {/* Privacy-First Social Share & DBC Group Follow Bar (hidden in print) */}
      <SocialBar
        title="ชวนเพื่อนหรือองค์กรอื่นร่วมประเมินความพร้อม PDPA"
        subtitle="ปุ่มแชร์แบบ Privacy-First ไม่เปิดเผยคะแนนของคุณ และไม่ฝังคุกกี้ติดตามก่อนคลิก"
      />

      {/* User Feedback Google Form CTA Card (hidden in print) */}
      <FeedbackCard />

      {/* Footer Note + Shared-computer notice + Privacy Notice & Cookie Settings links */}
      <footer className="border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
        <p>
          แบบประเมินนี้จัดทำขึ้นเพื่อการประเมินความพร้อมเบื้องต้น (Self-Assessment) ตามเกณฑ์ประกาศ สคส. พ.ศ. 2569 •
          ไม่เก็บชื่อหรือข้อมูลติดต่อของผู้ทำแบบประเมิน
        </p>
        <p className="mt-1 text-[11px] text-slate-500 no-print">
          หากใช้งานบนเครื่องสาธารณะหรือเครื่องที่ใช้ร่วมกัน แนะนำกดปุ่ม &quot;ทำแบบประเมินใหม่&quot; เพื่อล้างข้อมูลค้างในเบราว์เซอร์
        </p>
        <p className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          {onOpenAbout && (
            <>
              <button
                type="button"
                onClick={onOpenAbout}
                className="text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-brand-700 no-print"
              >
                เกี่ยวกับเรา (DBC Group)
              </button>
              <span className="no-print">•</span>
            </>
          )}
          <PrivacyNoticeLink
            linkClassName="text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-brand-700"
          />
          <span className="no-print">•</span>
          <FeedbackLink className="text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-brand-700 no-print" />
          {onOpenCookieSettings && (
            <>
              <span className="no-print">•</span>
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-brand-700 no-print"
              >
                ตั้งค่าคุกกี้
              </button>
            </>
          )}
        </p>
      </footer>
    </div>
  );
}
