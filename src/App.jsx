import { useEffect, useMemo, useState, useCallback, useRef, lazy, Suspense } from 'react';
import questionBank from './data/questions.json';
import { PRIVACY_NOTICE_URL } from './data/demographics';
import Header from './components/Header';
import AdBanner from './components/AdBanner';
import WelcomeScreen from './components/WelcomeScreen';
import AssessmentWizard from './components/AssessmentWizard';

const ResultDashboard = lazy(() => import('./components/ResultDashboard'));
import {
  loadSavedState,
  saveState,
  clearSavedState,
  generateSubmissionId,
} from './utils/storage';
import { calculateAssessmentResults } from './utils/scoring';
import { buildSubmissionPayload, submitToGoogleSheet } from './utils/submitToSheet';

const { domains, questions } = questionBank;

export default function App() {
  const initialSaved = useMemo(() => loadSavedState(), []);

  const [step, setStep] = useState(() => {
    if (initialSaved?.step === 'result' && initialSaved?.demographics) {
      return 'result';
    }
    return 'welcome';
  });

  const [demographics, setDemographics] = useState(
    () =>
      initialSaved?.demographics || {
        businessType: '',
        tsicCategory: '',
        orgSize: '',
        jobLevel: '',
        department: '',
      }
  );

  const [answers, setAnswers] = useState(() => initialSaved?.answers || {});
  const [currentDomainId, setCurrentDomainId] = useState(
    () => initialSaved?.currentDomainId || 1
  );
  const [submissionId, setSubmissionId] = useState(
    () => initialSaved?.submissionId || generateSubmissionId()
  );
  const [submittedAt, setSubmittedAt] = useState(() => initialSaved?.submittedAt || null);
  const [lastSavedAt, setLastSavedAt] = useState(() => initialSaved?.lastSavedAt || null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultScope, setResultScope] = useState(() => initialSaved?.resultScope ?? null);
  const [sheetSyncStatus, setSheetSyncStatus] = useState(
    () => initialSaved?.sheetSyncStatus || 'idle'
  );
  const lastSubmittedSignatureRef = useRef(initialSaved?.lastSubmittedSignature || '');

  const results = useMemo(
    () => calculateAssessmentResults(domains, questions, answers),
    [answers]
  );

  // Auto-save whenever demographics, answers, currentDomainId, or step changes
  useEffect(() => {
    const hasMeaningfulData =
      Object.keys(answers).length > 0 ||
      Boolean(demographics.businessType) ||
      step !== 'welcome';

    if (!hasMeaningfulData) return;

    const ts = saveState({
      step,
      demographics,
      answers,
      currentDomainId,
      resultScope,
      submissionId,
      submittedAt,
      sheetSyncStatus,
      lastSubmittedSignature: lastSubmittedSignatureRef.current,
    });
    if (ts) setLastSavedAt(ts);
  }, [
    step,
    demographics,
    answers,
    currentDomainId,
    resultScope,
    submissionId,
    submittedAt,
    sheetSyncStatus,
  ]);

  const handleStart = useCallback((formData) => {
    setDemographics(formData);
    setStep('assessment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResume = useCallback(() => {
    if (!demographics.businessType) {
      setStep('welcome');
      return;
    }
    setStep('assessment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [demographics.businessType]);

  const handleAnswer = useCallback((questionId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  }, []);

  const sendPayloadToSheet = useCallback(
    async (subId, forceSend = false) => {
      const signature = JSON.stringify({ demographics, answers });
      if (!forceSend && signature === lastSubmittedSignatureRef.current && sheetSyncStatus === 'sent') {
        return;
      }
      setSheetSyncStatus('sending');
      const payload = buildSubmissionPayload({
        submissionId: subId,
        demographics,
        results,
        answers,
      });
      const res = await submitToGoogleSheet(payload);
      setSheetSyncStatus(res.status);
      if (res.status === 'sent') {
        lastSubmittedSignatureRef.current = signature;
      }
    },
    [demographics, results, answers, sheetSyncStatus]
  );

  const openResultView = useCallback(
    async (domainIdOrNull = null) => {
      if (results.totalAnswered === 0) return;
      setIsSubmitting(true);
      const nowIso = new Date().toISOString();
      const subId = submissionId || generateSubmissionId();
      setSubmissionId(subId);
      setSubmittedAt(nowIso);
      setResultScope(domainIdOrNull);
      setStep('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      await sendPayloadToSheet(subId);
      setIsSubmitting(false);
    },
    [results.totalAnswered, submissionId, sendPayloadToSheet]
  );

  const handleSubmitAssessment = useCallback(async () => {
    if (results.unansweredCount > 0) return;
    await openResultView(null);
  }, [results.unansweredCount, openResultView]);

  const handleReset = useCallback(() => {
    const confirmed = window.confirm(
      'คุณต้องการล้างคำตอบทั้งหมดและเริ่มทำแบบประเมินใหม่หรือไม่?'
    );
    if (!confirmed) return;
    clearSavedState();
    setAnswers({});
    setDemographics({
      businessType: '',
      tsicCategory: '',
      orgSize: '',
      jobLevel: '',
      department: '',
    });
    setCurrentDomainId(1);
    setResultScope(null);
    setSubmissionId(generateSubmissionId());
    setSubmittedAt(null);
    setLastSavedAt(null);
    setSheetSyncStatus('idle');
    lastSubmittedSignatureRef.current = '';
    setStep('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleClearSavedFromWelcome = useCallback(() => {
    clearSavedState();
    setAnswers({});
    setCurrentDomainId(1);
    setResultScope(null);
    setSubmissionId(generateSubmissionId());
    setSubmittedAt(null);
    setLastSavedAt(null);
    setSheetSyncStatus('idle');
    lastSubmittedSignatureRef.current = '';
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Sticky Top Banner (1920x200) + Header */}
      <div className="sticky top-0 z-40 shadow-sm no-print">
        <AdBanner slot="top" />
        <Header
          step={step}
          totalAnswered={results.totalAnswered}
          totalQuestions={results.totalQuestions}
          onReset={handleReset}
          onGoHome={() => setStep('welcome')}
        />
      </div>

      <div className="flex-1">
        {step === 'welcome' && (
          <WelcomeScreen
            initialDemographics={demographics}
            hasSavedProgress={results.totalAnswered > 0}
            savedAnsweredCount={results.totalAnswered}
            totalQuestions={results.totalQuestions}
            lastSavedAt={lastSavedAt}
            domains={domains}
            onStart={handleStart}
            onResume={handleResume}
            onClearSaved={handleClearSavedFromWelcome}
          />
        )}

        {step === 'assessment' && (
          <AssessmentWizard
            domains={domains}
            questions={questions}
            answers={answers}
            currentDomainId={currentDomainId}
            onSelectDomain={setCurrentDomainId}
            onAnswer={handleAnswer}
            onSubmitAssessment={handleSubmitAssessment}
            onViewDomainResult={openResultView}
            isSubmitting={isSubmitting}
          />
        )}

        {step === 'result' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm font-medium text-slate-500">
                กำลังจัดทำรายงานสรุปผลและกราฟ Radar Chart...
              </div>
            }
          >
            <ResultDashboard
              submissionId={submissionId}
              submittedAt={submittedAt}
              demographics={demographics}
              results={results}
              selectedDomainId={resultScope}
              onSelectResultScope={setResultScope}
              sheetSyncStatus={sheetSyncStatus}
              onRetrySync={() => sendPayloadToSheet(submissionId, true)}
              onBackToEdit={() => {
                if (resultScope !== null) {
                  setCurrentDomainId(resultScope);
                }
                setStep('assessment');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onReset={handleReset}
            />
          </Suspense>
        )}
      </div>

      {/* Subtle Site Footer with Privacy Notice link (hidden in print & avoids fixed mobile bar during assessment) */}
      {step !== 'result' && (
        <footer
          className={`border-t border-slate-200/70 bg-white/70 px-4 py-3 text-center text-[11px] text-slate-500 no-print ${
            step === 'assessment' ? 'mb-20 lg:mb-0' : ''
          }`}
        >
          <span>แบบประเมินความพร้อมมาตรฐาน PDPA (128 ข้อ) • </span>
          <a
            href={PRIVACY_NOTICE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800"
          >
            ประกาศความเป็นส่วนตัว (Privacy Notice)
          </a>
        </footer>
      )}
    </div>
  );
}
