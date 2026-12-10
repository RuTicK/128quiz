import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  AlertCircle,
  Filter,
  Send,
  Sparkles,
  Clock,
  BarChart3,
} from 'lucide-react';
import QuestionCard from './QuestionCard';

export default function AssessmentWizard({
  domains,
  questions,
  answers,
  currentDomainId,
  onSelectDomain,
  onAnswer,
  onSubmitAssessment,
  onViewDomainResult,
  isSubmitting,
}) {
  const [showUnansweredOnly, setShowUnansweredOnly] = useState(false);
  const mobilePillRefs = useRef({});

  const currentDomain = useMemo(
    () => domains.find((d) => d.id === currentDomainId) || domains[0],
    [domains, currentDomainId]
  );

  // Auto-center active domain pill in horizontal mobile strip
  useEffect(() => {
    const el = mobilePillRefs.current[currentDomain.id];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [currentDomain.id]);

  const domainStats = useMemo(() => {
    const stats = {};
    for (const d of domains) {
      const qs = questions.filter((q) => q.domainId === d.id);
      const answered = qs.filter(
        (q) => answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== ''
      ).length;
      stats[d.id] = {
        total: qs.length,
        answered,
        isComplete: answered === qs.length,
      };
    }
    return stats;
  }, [domains, questions, answers]);

  const currentQuestions = useMemo(() => {
    const list = questions.filter((q) => q.domainId === currentDomain.id);
    if (!showUnansweredOnly) return list;
    return list.filter(
      (q) => answers[q.id] === undefined || answers[q.id] === null || answers[q.id] === ''
    );
  }, [questions, currentDomain.id, showUnansweredOnly, answers]);

  const totalAnswered = useMemo(
    () =>
      questions.filter(
        (q) => answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== ''
      ).length,
    [questions, answers]
  );

  const totalUnanswered = questions.length - totalAnswered;
  const completedDomainsCount = domains.filter((d) => domainStats[d.id]?.isComplete).length;
  const remainingMinutes = Math.max(1, Math.ceil((totalUnanswered * 9) / 60));

  const currentStat = domainStats[currentDomain.id];
  const currentIdx = domains.findIndex((d) => d.id === currentDomain.id);
  const isFirst = currentIdx === 0;
  const isLast = currentIdx === domains.length - 1;

  const jumpToFirstUnanswered = () => {
    const firstMissing = questions.find(
      (q) => answers[q.id] === undefined || answers[q.id] === null || answers[q.id] === ''
    );
    if (!firstMissing) return;
    setShowUnansweredOnly(false);
    if (firstMissing.domainId !== currentDomain.id) {
      onSelectDomain(firstMissing.domainId);
      setTimeout(() => {
        document.getElementById(`question-${firstMissing.id}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 150);
    } else {
      document.getElementById(`question-${firstMissing.id}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  };

  const handleDomainChange = (newDomainId) => {
    setShowUnansweredOnly(false);
    onSelectDomain(newDomainId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-7xl px-3 pb-28 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pb-8">
      {/* Mobile horizontal domain selector + quick jump */}
      <div className="mb-4 space-y-2.5 lg:hidden">
        <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1">
          {domains.map((d) => {
            const st = domainStats[d.id];
            const active = d.id === currentDomain.id;
            return (
              <button
                key={d.id}
                ref={(el) => {
                  mobilePillRefs.current[d.id] = el;
                }}
                type="button"
                onClick={() => handleDomainChange(d.id)}
                className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-95 ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                    : st.isComplete
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                {st.isComplete ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <span>{d.id}.</span>
                )}
                <span>{d.shortTh}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {st.answered}/{st.total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile Quick Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
          <span className="text-slate-600">
            เสร็จแล้ว <strong className="text-slate-900">{completedDomainsCount}/10</strong> ด้าน
            {totalUnanswered > 0 && (
              <span className="ml-1.5 text-slate-400">• ~{remainingMinutes} นาที</span>
            )}
          </span>
          <div className="flex items-center gap-1.5">
            {totalUnanswered === 0 ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onSubmitAssessment}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <Send className="h-3.5 w-3.5" />
                ดูสรุปผลรวม
              </button>
            ) : (
              <>
                {completedDomainsCount > 0 && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onViewDomainResult(null)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white"
                  >
                    <BarChart3 className="h-3.5 w-3.5 shrink-0" />
                    ดูผล ({completedDomainsCount} ด้าน)
                  </button>
                )}
                <button
                  type="button"
                  onClick={jumpToFirstUnanswered}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  ข้อที่ขาด ({totalUnanswered})
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Desktop Left Sidebar: 10-Domain Stepper */}
        <aside className="hidden lg:sticky lg:top-[calc(min(10.42vw,200px)+76px)] lg:col-span-3 lg:block lg:max-h-[calc(100vh-min(10.42vw,200px)-92px)] lg:overflow-y-auto thin-scrollbar">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">หมวดหมู่ 10 ด้าน</h2>
                <p className="text-xs text-slate-500">
                  เสร็จสิ้นแล้ว {completedDomainsCount}/10 ด้าน
                </p>
              </div>
              {totalUnanswered > 0 && (
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                  <Clock className="h-3 w-3" />~{remainingMinutes} นาที
                </div>
              )}
            </div>

            <nav className="space-y-1">
              {domains.map((d) => {
                const st = domainStats[d.id];
                const active = d.id === currentDomain.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleDomainChange(d.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition ${
                      active
                        ? 'bg-brand-600 font-bold text-white shadow-sm'
                        : st.isComplete
                        ? 'bg-emerald-50/70 font-medium text-emerald-900 hover:bg-emerald-50'
                        : 'font-medium text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {st.isComplete ? (
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-emerald-200' : 'text-emerald-600'
                          }`}
                        />
                      ) : (
                        <Circle
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-brand-200' : 'text-slate-300'
                          }`}
                        />
                      )}
                      <span className="truncate">
                        {d.id}. {d.shortTh}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                        active
                          ? 'bg-white/20 text-white'
                          : st.isComplete
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {st.answered}/{st.total}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Quick Summary / Submit Box in Sidebar */}
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
              {totalUnanswered === 0 ? (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onSubmitAssessment}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? 'กำลังประมวลผล...' : 'ส่งแบบประเมินและดูคะแนน'}
                </button>
              ) : (
                <>
                  {completedDomainsCount > 0 && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => onViewDomainResult(null)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <BarChart3 className="h-4 w-4 shrink-0" />
                      <span>ดูผลคะแนนที่ประเมินแล้ว ({completedDomainsCount}/10 ด้าน)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={jumpToFirstUnanswered}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>ไปยังข้อที่ยังไม่ได้ตอบ ({totalUnanswered} ข้อ)</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content: Active Domain Questions */}
        <main className="space-y-5 lg:col-span-9">
          {/* Milestone Celebration Banner */}
          {completedDomainsCount > 0 && completedDomainsCount < 10 && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-medium text-emerald-800">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  เยี่ยมมาก! คุณทำครบแล้ว <strong>{completedDomainsCount} จาก 10 ด้าน</strong> (
                  {totalAnswered}/{questions.length} ข้อ) สามารถพักแล้วกลับมาทำต่อเมื่อไรก็ได้
                </span>
              </div>
            </div>
          )}

          {/* Domain Header Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start sm:gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-bold text-white">
                    ด้านที่ {currentDomain.id} / 10
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {currentDomain.group}
                  </span>
                </div>
                <h1 className="mt-2 text-lg font-bold text-slate-900 sm:text-2xl">
                  {currentDomain.nameTh}
                </h1>
                <p className="text-xs font-medium text-slate-500 sm:text-sm">
                  {currentDomain.nameEn}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
                <div className="text-xs font-semibold text-slate-700">
                  ตอบแล้ว:{' '}
                  <span className="text-brand-700">
                    {currentStat.answered}/{currentStat.total} ข้อ
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowUnansweredOnly((prev) => !prev)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    showUnansweredOnly
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Filter className="h-3.5 w-3.5" />
                  {showUnansweredOnly ? 'แสดงทุกข้อ' : 'เฉพาะข้อที่ยังไม่ตอบ'}
                </button>
              </div>
            </div>

            {/* Domain Progress Bar */}
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  currentStat.isComplete ? 'bg-emerald-500' : 'bg-brand-600'
                }`}
                style={{
                  width: `${Math.round((currentStat.answered / currentStat.total) * 100)}%`,
                }}
              />
            </div>

            {/* Instant Per-Domain Result CTA when this domain is complete */}
            {currentStat.isComplete && (
              <div className="mt-4 flex flex-col justify-between gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    ตอบครบทั้ง {currentStat.total} ข้อในด้านที่ {currentDomain.id} แล้ว!
                    สามารถดูผลคะแนนของด้านนี้ได้ทันที
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => onViewDomainResult(currentDomain.id)}
                  className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  ดูผลคะแนนด้านที่ {currentDomain.id}
                </button>
              </div>
            )}
          </div>

          {/* Question Cards List */}
          {currentQuestions.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="mt-2 text-base font-bold text-emerald-900">
                ตอบครบทุกข้อในด้านที่ {currentDomain.id} แล้ว!
              </h3>
              <p className="mt-1 text-sm text-emerald-700">
                คุณสามารถกดปุ่มด้านล่างเพื่อไปยังด้านถัดไป หรือยกเลิกตัวกรองเพื่อทบทวนคำตอบ
              </p>
              <button
                type="button"
                onClick={() => setShowUnansweredOnly(false)}
                className="mt-4 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-emerald-800 shadow-sm ring-1 ring-emerald-200 hover:bg-emerald-100"
              >
                แสดงทุกข้อในด้านนี้
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {currentQuestions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  value={answers[q.id]}
                  onSelect={onAnswer}
                />
              ))}
            </div>
          )}

          {/* Bottom Navigation Bar (Fixed at bottom on Mobile, Sticky card on Desktop) */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3 pt-2.5 pb-safe shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur lg:sticky lg:inset-x-auto lg:bottom-3 lg:rounded-2xl lg:border lg:p-4 lg:shadow-lg lg:shadow-slate-900/5">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 sm:gap-3">
              <button
                type="button"
                disabled={isFirst}
                onClick={() => handleDomainChange(domains[currentIdx - 1].id)}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:gap-1.5 sm:px-4"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="sm:hidden">ก่อนหน้า</span>
                <span className="hidden sm:inline">ด้านก่อนหน้า</span>
              </button>

              <div className="hidden text-center text-xs text-slate-500 md:block">
                ความคืบหน้ารวม:{' '}
                <strong className="text-slate-900">
                  {totalAnswered} / {questions.length} ข้อ
                </strong>
                {totalUnanswered > 0 && (
                  <span className="ml-1 text-amber-600">(เหลือ {totalUnanswered} ข้อ)</span>
                )}
              </div>

              {!isLast ? (
                <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
                  {currentStat.isComplete && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => onViewDomainResult(currentDomain.id)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] sm:px-4 sm:text-sm"
                    >
                      <BarChart3 className="h-4 w-4 shrink-0" />
                      <span>ดูผลด้านนี้</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDomainChange(domains[currentIdx + 1].id)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.98] sm:flex-initial sm:px-5"
                  >
                    <span className="truncate sm:hidden">
                      ถัดไป ({domains[currentIdx + 1].id}/10)
                    </span>
                    <span className="hidden sm:inline">
                      ด้านถัดไป ({domains[currentIdx + 1].id}. {domains[currentIdx + 1].shortTh})
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              ) : totalUnanswered === 0 ? (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onSubmitAssessment}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60 sm:flex-initial sm:px-6"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>
                    {isSubmitting ? 'กำลังประมวลผล...' : 'ส่งแบบประเมิน'}
                    <span className="hidden sm:inline">และดูสรุปผล</span>
                  </span>
                </button>
              ) : (
                <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
                  {completedDomainsCount > 0 && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() =>
                        onViewDomainResult(currentStat.isComplete ? currentDomain.id : null)
                      }
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] sm:px-4 sm:text-sm"
                    >
                      <BarChart3 className="h-4 w-4 shrink-0" />
                      <span>
                        {currentStat.isComplete
                          ? 'ดูผลด้านนี้'
                          : `ดูผล (${completedDomainsCount} ด้าน)`}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={jumpToFirstUnanswered}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-[0.98] sm:flex-initial sm:px-5 sm:text-sm"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      เหลือ {totalUnanswered} ข้อ — ไปข้อที่ขาด
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
