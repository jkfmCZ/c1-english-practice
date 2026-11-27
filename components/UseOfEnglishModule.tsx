import React, { useState, useEffect, useCallback } from 'react';
import { generateUseOfEnglish } from '../services/gemini';
import { ExamLevel, EXAM_LEVELS, UseOfEnglishExercise, UseOfEnglishPart } from '../types';

interface Props {
  level: ExamLevel;
  onDone?: () => void;
  onOpenApiSettings?: () => void;
}

const PART_OPTIONS: { id: 'random' | UseOfEnglishPart; label: string }[] = [
  { id: 'random', label: 'Random Part' },
  { id: 'multiple_choice_cloze', label: 'Part 1: Cloze' },
  { id: 'open_cloze', label: 'Part 2: Open Cloze' },
  { id: 'word_formation', label: 'Part 3: Word Form.' },
  { id: 'key_word_transformation', label: 'Part 4: Key Word' }
];

const PART_LABELS: Record<UseOfEnglishPart, string> = {
  multiple_choice_cloze: 'Part 1: Multiple-Choice Cloze',
  open_cloze: 'Part 2: Open Cloze',
  word_formation: 'Part 3: Word Formation',
  key_word_transformation: 'Part 4: Key Word Transformation'
};

export const UseOfEnglishModule: React.FC<Props> = ({ level, onDone, onOpenApiSettings }) => {
  const [selectedPart, setSelectedPart] = useState<'random' | UseOfEnglishPart>('random');
  const [exercise, setExercise] = useState<UseOfEnglishExercise | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const levelInfo = EXAM_LEVELS[level];

  const loadExercise = useCallback(
    async (partChoice: 'random' | UseOfEnglishPart = selectedPart) => {
      setLoading(true);
      setSubmitted(false);
      setUserAnswers({});
      setError(null);
      try {
        const forcedPart = partChoice === 'random' ? undefined : partChoice;
        const data = await generateUseOfEnglish(level, forcedPart);
        setExercise(data);
      } catch (e) {
        console.error(e);
        setExercise(null);
        setError(e instanceof Error ? e.message : 'Failed to load exercise.');
      } finally {
        setLoading(false);
      }
    },
    [level, selectedPart]
  );

  useEffect(() => {
    loadExercise(selectedPart);
  }, [level, selectedPart, loadExercise]);

  const handleAnswer = (id: number, value: string) => {
    setUserAnswers(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const normalize = (val: string) => val.trim().replace(/\s+/g, ' ').toLowerCase();

  const correctCount = exercise
    ? exercise.items.filter(
        item => normalize(userAnswers[item.id] || '') === normalize(item.correctAnswer)
      ).length
    : 0;

  return (
    <div className="max-w-3xl mx-auto p-2 md:p-4 pb-20 overflow-y-auto h-full">
      {!onDone && (
        <div className="mb-5 flex flex-wrap gap-2">
          {PART_OPTIONS.map(opt => {
            const active = selectedPart === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setSelectedPart(opt.id)}
                disabled={loading}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  active
                    ? 'theme-accent-bg text-white border-transparent shadow-sm'
                    : 'bg-white text-slate-600 theme-card-border hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <div className="animate-spin h-10 w-10 border-4 theme-spinner rounded-full"></div>
          <p className="text-sm text-slate-500">Generating {levelInfo.shortName} exercise...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-center shadow-sm space-y-4">
          <p className="text-red-600 font-semibold">{error}</p>
          <div className="flex justify-center gap-3 flex-wrap">
            <button
              onClick={() => loadExercise(selectedPart)}
              className="px-4 py-2 rounded-lg theme-accent-bg text-white font-semibold text-sm"
            >
              Retry
            </button>
            {onOpenApiSettings && (
              <button
                onClick={onOpenApiSettings}
                className="px-4 py-2 rounded-lg theme-accent-soft-btn font-semibold text-sm"
              >
                API Key Settings
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && exercise && (
        <>
          <div className="mb-6 flex flex-wrap justify-between items-start gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold tracking-wider uppercase theme-accent-soft-bg px-2.5 py-1 rounded-md">
                  {levelInfo.shortName}
                </span>
                <span className="text-xs font-bold text-slate-600 tracking-wider uppercase bg-slate-100 px-2.5 py-1 rounded-md">
                  {PART_LABELS[exercise.type] || exercise.type.replace(/_/g, ' ')}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mt-2">{exercise.title}</h2>
            </div>
            {!onDone && (
              <button
                onClick={() => loadExercise(selectedPart)}
                className="text-sm text-slate-500 hover:text-slate-800 flex items-center gap-1.5 bg-white px-3 py-2 rounded-lg border theme-card-border shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                New Exercise
              </button>
            )}
          </div>

          {exercise.type === 'key_word_transformation' && (
            <div className="mb-5 p-3.5 rounded-xl theme-accent-soft-bg border theme-accent-border text-sm">
              <strong>{levelInfo.shortName} Part 4 Rule:</strong> Complete the second sentence so it
              has a similar meaning to the first sentence, using <strong>{levelInfo.keyWordRange}</strong>{' '}
              including the given KEY WORD (do not change the key word).
            </div>
          )}

          {exercise.text && (
            <div className="bg-white p-6 rounded-xl shadow-sm border theme-card-border mb-6 font-serif text-lg leading-relaxed text-slate-700 whitespace-pre-wrap">
              {exercise.text}
            </div>
          )}

          <div className="space-y-4">
            {exercise.items.map(item => {
              const isCorrect =
                normalize(userAnswers[item.id] || '') === normalize(item.correctAnswer);
              const isMultipleChoice = exercise.type === 'multiple_choice_cloze';

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition-colors ${
                    submitted
                      ? isCorrect
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                      : 'bg-white theme-card-border'
                  }`}
                >
                  <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-slate-800 mb-1 flex items-start gap-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-bold shrink-0 mt-0.5">
                          {item.id}
                        </span>
                        <span className="whitespace-pre-line">{item.question}</span>
                      </div>

                      {submitted && !isCorrect && (
                        <div className="text-sm text-red-600 mt-2 ml-8">
                          Correct answer: <span className="font-bold">{item.correctAnswer}</span>
                        </div>
                      )}

                      {submitted && (
                        <p className="text-xs text-slate-600 mt-2 ml-8 italic">{item.explanation}</p>
                      )}
                    </div>

                    <div className="w-full md:w-56 shrink-0">
                      {isMultipleChoice && item.options ? (
                        <select
                          disabled={submitted}
                          className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 outline-none"
                          onChange={e => handleAnswer(item.id, e.target.value)}
                          value={userAnswers[item.id] || ''}
                        >
                          <option value="">Select...</option>
                          {item.options.map(opt => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          disabled={submitted}
                          className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 outline-none"
                          placeholder={
                            exercise.type === 'key_word_transformation'
                              ? `Type ${levelInfo.keyWordRange}...`
                              : 'Type your answer...'
                          }
                          value={userAnswers[item.id] || ''}
                          onChange={e => handleAnswer(item.id, e.target.value)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap justify-between items-center gap-4">
            {submitted ? (
              <div className="text-sm font-bold px-4 py-2 rounded-xl theme-accent-soft-bg">
                Score: {correctCount} / {exercise.items.length} correct
              </div>
            ) : (
              <div />
            )}

            <div className="flex gap-3">
              {!submitted ? (
                <button
                  onClick={handleSubmit}
                  className="px-6 py-3 theme-accent-bg text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95"
                >
                  Check Answers
                </button>
              ) : (
                <>
                  {!onDone && (
                    <button
                      onClick={() => loadExercise(selectedPart)}
                      className="px-6 py-3 theme-accent-bg text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95"
                    >
                      Next Exercise &rarr;
                    </button>
                  )}
                  {onDone && (
                    <button
                      onClick={onDone}
                      className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95"
                    >
                      Next Section &rarr;
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
