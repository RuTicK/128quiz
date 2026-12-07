import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FileText,
  Scale,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { ANSWER_CHOICES } from '../data/demographics';

export default function QuestionCard({ question, value, onSelect }) {
  const [showEvidence, setShowEvidence] = useState(false);
  const isAnswered = value !== undefined && value !== null && value !== '';

  return (
    <article
      id={`question-${question.id}`}
      className={`scroll-mt-[125px] rounded-2xl border bg-white p-4 transition-all sm:scroll-mt-[190px] sm:p-6 lg:scroll-mt-[260px] ${
        isAnswered
          ? 'border-slate-200 shadow-sm'
          : 'border-slate-200/90 shadow-sm ring-1 ring-transparent hover:border-brand-200'
      }`}
    >
      {/* Question Top Meta */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="inline-flex items-center rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
            ข้อที่ {question.id}
          </span>

          {question.isMandatory ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200 sm:text-xs">
              <Scale className="h-3 w-3 shrink-0" />
              ข้อที่กฎหมายกำหนด
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200 sm:text-xs">
              <Sparkles className="h-3 w-3 shrink-0" />
              แนวปฏิบัติที่ดี
            </span>
          )}

          {question.lawRef && question.lawRef !== 'แนวปฏิบัติที่ดี' && (
            <span className="max-w-full break-words rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 sm:text-xs">
              {question.lawRef}
            </span>
          )}
        </div>

        {isAnswered && (
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
            ตอบแล้ว
          </span>
        )}
      </div>

      {/* Question Text */}
      <h3 className="text-[15px] font-semibold leading-relaxed text-slate-900 sm:text-[17px]">
        {question.question}
      </h3>

      {/* Evidence Hint Accordion */}
      {question.evidence && question.evidence.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowEvidence((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>
              {showEvidence ? 'ซ่อนตัวอย่างหลักฐานและแนวทางตรวจ' : 'ดูตัวอย่างหลักฐานที่ควรแสดง'}
            </span>
            {showEvidence ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {showEvidence && (
            <div className="mt-2 rounded-xl border border-brand-100 bg-brand-50/50 p-3.5 text-xs leading-relaxed text-slate-700">
              <p className="mb-1.5 font-bold text-brand-900">
                ตัวอย่างหลักฐานและข้อพิจารณาตามแนวปฏิบัติ สคส.:
              </p>
              <ul className="list-disc space-y-1 pl-4">
                {question.evidence.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* 4 Answer Choices */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {ANSWER_CHOICES.map((choice) => {
          const isSelected = value === choice.value;
          const specificHint = question.scoringGuide?.[choice.key];
          const hintText = specificHint || choice.defaultHint;

          return (
            <button
              key={choice.key}
              type="button"
              onClick={() => onSelect(question.id, choice.value)}
              aria-pressed={isSelected}
              className={`group flex min-h-[54px] flex-col items-start rounded-xl border p-3.5 text-left transition-all active:scale-[0.99] ${
                isSelected
                  ? choice.activeClass
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/70'
              }`}
            >
              <div className="flex w-full items-center gap-2">
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                    isSelected
                      ? `border-transparent ${choice.dotClass}`
                      : 'border-slate-300 bg-white group-hover:border-slate-400'
                  }`}
                >
                  {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                <span className="text-sm font-bold">{choice.label}</span>
              </div>
              <p
                className={`mt-1.5 pl-6 text-xs leading-relaxed ${
                  isSelected ? 'opacity-90' : 'text-slate-500'
                }`}
              >
                {hintText}
              </p>
            </button>
          );
        })}
      </div>
    </article>
  );
}
