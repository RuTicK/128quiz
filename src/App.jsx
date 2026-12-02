import { useEffect, useMemo, useState, useCallback, lazy, Suspense } from 'react';
import questionBank from './data/questions.json';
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
  const [sheetSyncStatus, setSheetSyncStatus] = useState(
    () => initialSaved?.sheetSyncStatus || 'idle'
  );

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
      submissionId,
      submittedAt,
      sheetSyncStatus,
    });
    if (ts) setLastSavedAt(ts);
  }, [step, demographics, answers, currentDomainId, submissionId, submittedAt, sheetSyncStatus]);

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
    async (subId) => {
      setSheetSyncStatus('sending');
      const payload = buildSubmissionPayload({
        submissionId: subId,
        demographics,
        results,
        answers,
      });
      const res = await submitToGoogleSheet(payload);
      setSheetSyncStatus(res.status);
    },
    [demographics, results, answers]
  );

  const handleSubmitAssessment = useCallback(async () => {
    if (results.unansweredCount > 0) return;
    setIsSubmitting(true);
    const nowIso = new Date().toISOString();
    const subId = submissionId || generateSubmissionId();
    setSubmissionId(subId);
    setSubmittedAt(nowIso);
    setStep('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    await sendPayloadToSheet(subId);
    setIsSubmitting(false);
  }, [results.unansweredCount, submissionId, sendPayloadToSheet]);

  const handleReset = useCallback(() => {
    const confirmed = window.confirm(
      'คุณต้องการล้างคำตอบทั้งหมดและเริ่มทำแบบประเมินใหม่หรือไม่?'
    );
    if (!confirmed) return;
    clearSavedState();
    setAnswers({});
    setDemographics({
      businessType: '',
      orgSize: '',
      jobLevel: '',
      department: '',
    });
    setCurrentDomainId(1);
    setSubmissionId(generateSubmissionId());
    setSubmittedAt(null);
    setLastSavedAt(null);
    setSheetSyncStatus('idle');
    setStep('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleClearSavedFromWelcome = useCallback(() => {
    clearSavedState();
    setAnswers({});
    setCurrentDomainId(1);
    setSubmissionId(generateSubmissionId());
    setSubmittedAt(null);
    setLastSavedAt(null);
    setSheetSyncStatus('idle');
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Top Ad Banner */}
      <AdBanner slot="top" />

      <Header
        step={step}
        totalAnswered={results.totalAnswered}
        totalQuestions={results.totalQuestions}
        onReset={handleReset}
        onGoHome={() => setStep('welcome')}
      />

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
              sheetSyncStatus={sheetSyncStatus}
              onRetrySync={() => sendPayloadToSheet(submissionId)}
              onBackToEdit={() => {
                setStep('assessment');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onReset={handleReset}
            />
          </Suspense>
        )}
      </div>

      {/* Bottom Ad Banner (Extra bottom clearance on mobile during assessment to avoid fixed nav overlap) */}
      <div className={step === 'assessment' ? 'pb-20 lg:pb-0' : ''}>
        <AdBanner slot="bottom" />
      </div>
    </div>
  );
}
