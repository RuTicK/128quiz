import { useEffect, useMemo, useState, useCallback, useRef, lazy, Suspense } from 'react';
import questionBank from './data/questions.json';
import Header from './components/Header';
import AdBanner from './components/AdBanner';
import WelcomeScreen from './components/WelcomeScreen';
import AssessmentWizard from './components/AssessmentWizard';
import AboutUs from './components/AboutUs';
import CookieConsent from './components/CookieConsent';
import FloatingSocial from './components/FloatingSocial';
import PrivacyNoticeLink from './components/PrivacyNoticeLink';
import { FeedbackLink } from './components/FeedbackCard';
import { loadConsent, saveConsent } from './utils/consent';
import { applyConsentToTrackers, trackEvent } from './utils/analytics';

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
  const [previousStep, setPreviousStep] = useState('welcome');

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
  const [sheetSyncError, setSheetSyncError] = useState('');
  const [cookieConsent, setCookieConsent] = useState(() => loadConsent());
  const [isCookieModalOpen, setIsCookieModalOpen] = useState(false);
  const lastSubmittedSignatureRef = useRef(initialSaved?.lastSubmittedSignature || '');

  // Apply stored or updated cookie consent strictly (Opt-In: zero scripts before consent)
  useEffect(() => {
    if (cookieConsent !== null) {
      applyConsentToTrackers(cookieConsent);
    }
  }, [cookieConsent]);

  const handleSaveCookieConsent = useCallback((prefs) => {
    const saved = saveConsent(prefs);
    setCookieConsent(saved);
    applyConsentToTrackers(saved);
  }, []);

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
      step: step === 'about' ? previousStep : step,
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
    previousStep,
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
    trackEvent('assessment_start');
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
      setSheetSyncError('');
      const payload = buildSubmissionPayload({
        submissionId: subId,
        demographics,
        answers,
      });
      const res = await submitToGoogleSheet(payload);
      setSheetSyncStatus(res.status);
      setSheetSyncError(res.status === 'error' ? res.message || '' : '');
      if (res.status === 'sent') {
        lastSubmittedSignatureRef.current = signature;
      }
    },
    [demographics, answers, sheetSyncStatus]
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
      trackEvent(
        domainIdOrNull === null && results.isFullAssessment
          ? 'assessment_complete'
          : 'domain_evaluated',
        { completed_domains: results.completedDomainsCount }
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });

      await sendPayloadToSheet(subId);
      setIsSubmitting(false);
    },
    [
      results.totalAnswered,
      results.isFullAssessment,
      results.completedDomainsCount,
      submissionId,
      sendPayloadToSheet,
    ]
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
    setSheetSyncError('');
    lastSubmittedSignatureRef.current = '';
    setStep('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAbout = useCallback(() => {
    if (step !== 'about') {
      setPreviousStep(step);
      setStep('about');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [step]);

  const handleCloseAbout = useCallback(() => {
    setStep(previousStep === 'about' ? 'welcome' : previousStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [previousStep]);

  const handleClearSavedFromWelcome = useCallback(() => {
    clearSavedState();
    setAnswers({});
    setCurrentDomainId(1);
    setResultScope(null);
    setSubmissionId(generateSubmissionId());
    setSubmittedAt(null);
    setLastSavedAt(null);
    setSheetSyncStatus('idle');
    setSheetSyncError('');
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
          onGoHome={() => {
            setStep('welcome');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAbout={handleOpenAbout}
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

        {step === 'about' && (
          <AboutUs
            onBack={handleCloseAbout}
            hasSavedProgress={results.totalAnswered > 0}
            previousStep={previousStep}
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
              sheetSyncError={sheetSyncError}
              onRetrySync={() => sendPayloadToSheet(submissionId, true)}
              onBackToEdit={() => {
                if (resultScope !== null) {
                  setCurrentDomainId(resultScope);
                }
                setStep('assessment');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenAbout={handleOpenAbout}
              onOpenCookieSettings={() => setIsCookieModalOpen(true)}
              onReset={handleReset}
            />
          </Suspense>
        )}
      </div>

      {/* Subtle Site Footer with About Us & Privacy Notice links (hidden in print & avoids fixed mobile bar during assessment) */}
      {step !== 'result' && (
        <footer
          className={`border-t border-slate-200/70 bg-white/70 px-4 py-3 text-center text-[11px] text-slate-500 no-print ${
            step === 'assessment' ? 'mb-20 lg:mb-0' : ''
          }`}
        >
          <span>แบบประเมินความพร้อมมาตรฐาน PDPA (128 ข้อ) โดย DBC Group • </span>
          {step !== 'about' && (
            <>
              <button
                type="button"
                onClick={handleOpenAbout}
                className="font-medium text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800"
              >
                เกี่ยวกับเรา
              </button>
              <span> • </span>
            </>
          )}
          <PrivacyNoticeLink />
          <span> • </span>
          <FeedbackLink />
          <span> • </span>
          <button
            type="button"
            onClick={() => setIsCookieModalOpen(true)}
            className="font-medium text-slate-600 underline decoration-slate-300 underline-offset-2 hover:text-brand-700"
          >
            ตั้งค่าคุกกี้
          </button>
        </footer>
      )}

      {/* Floating Bottom-Right Privacy-First Social Buttons (hidden while first-visit Cookie Banner is open or when printing) */}
      <FloatingSocial
        step={step}
        hidden={cookieConsent === null && !isCookieModalOpen}
      />

      {/* PDPA Opt-In Cookie Banner & Settings Modal */}
      <CookieConsent
        consent={cookieConsent}
        isSettingsOpen={isCookieModalOpen}
        onOpenSettings={() => setIsCookieModalOpen(true)}
        onCloseSettings={() => setIsCookieModalOpen(false)}
        onSaveConsent={handleSaveCookieConsent}
      />
    </div>
  );
}
