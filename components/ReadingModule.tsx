import React, { useState, useEffect, useCallback } from 'react';
import { generateReading } from '../services/gemini';
import { ExamLevel, EXAM_LEVELS, ReadingExercise, ReadingPart } from '../types';

interface Props {
  level: ExamLevel;
  onDone?: () => void;
  onOpenApiSettings?: () => void;
}

export const ReadingModule: React.FC<Props> = ({ level, onDone, onOpenApiSettings }) => {
  const [selectedPart, setSelectedPart] = useState<ReadingPart>('multiple_choice');
  const [exercise, setExercise] = useState<ReadingExercise | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const levelInfo = EXAM_LEVELS[level];

  const loadExercise = useCallback(
    async (partToLoad: ReadingPart = selectedPart) => {
      setLoading(true);
      setShowResults(false);
      setSelectedAnswers({});
      setError(null);
      try {
        const data = await generateReading(level, partToLoad);
        setExercise(data);
      } catch (e) {
        console.error(e);
        setExercise(null);
        setError(e instanceof Error ? e.message : 'Failed to load reading exercise.');
      } finally {
        setLoading(false);
      }
    },
    [level, selectedPart]
  );

  useEffect(() => {
    loadExercise(selectedPart);
  }, [level, selectedPart, loadExercise]);

  const handleSelect = (qId: number, optionIdx: number) => {
    if (showResults) return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const correctCount = exercise
    ? exercise.questions.filter(q => selectedAnswers[q.id] === q.correctAnswerIndex).length
    : 0;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Reading Part Selector */}
      {!onDone && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap gap-2">
            {levelInfo.readingParts.map(part => {
              const active = selectedPart === part.id;
              return (
                <button
                  key={part.id}
                  onClick={() => setSelectedPart(part.id)}
                  disabled={loading}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                    active
                      ? 'theme-accent-bg text-white border-transparent shadow-sm'
                      : 'bg-white text-slate-600 theme-card-border hover:bg-slate-50'
                  }`}
                >
                  {part.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md theme-accent-soft-bg">
            {levelInfo.shortName} Reading
          </span>
        </div>
      )}

      {loading && (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <div className="animate-spin h-10 w-10 border-4 theme-spinner rounded-full"></div>
          <p className="text-sm text-slate-500">Preparing {levelInfo.shortName} passage...</p>
        </div>
      )}

      {!loading && error && (
        <div className="max-w-lg mx-auto my-auto bg-white border border-red-200 rounded-2xl p-6 text-center shadow-sm space-y-4">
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0 pb-12 overflow-hidden">
          {/* Left Column: Passage / Sections / Candidate Sentences */}
          <div className="lg:h-full overflow-y-auto bg-white p-6 rounded-xl shadow-sm border theme-card-border space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-800 font-serif">{exercise.title}</h2>
              {exercise.instructions && (
                <p className="text-xs text-slate-500 mt-1 italic">{exercise.instructions}</p>
              )}
            </div>

            {exercise.text && (
              <p className="text-slate-700 leading-8 text-base md:text-lg font-serif whitespace-pre-wrap">
                {exercise.text}
              </p>
            )}

            {/* Gapped Text Candidate Sentences/Paragraphs */}
            {exercise.part === 'gapped_text' &&
              exercise.candidateSentences &&
              exercise.candidateSentences.length > 0 && (
                <div className="pt-4 border-t theme-card-border space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider theme-accent-text">
                    Removed {level === 'B2' ? 'Sentences' : 'Paragraphs'} (1 extra option)
                  </h3>
                  {exercise.candidateSentences.map(item => (
                    <div
                      key={item.label}
                      className="p-3.5 rounded-lg bg-slate-50 border theme-card-border text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-md theme-accent-bg text-white font-bold text-xs mr-2.5">
                        {item.label}
                      </span>
                      {item.text}
                    </div>
                  ))}
                </div>
              )}

            {/* Multiple Matching Sections A-D */}
            {exercise.part === 'multiple_matching' &&
              exercise.sections &&
              exercise.sections.length > 0 && (
                <div className="space-y-4">
                  {exercise.sections.map(sec => (
                    <div
                      key={sec.label}
                      className="p-4 rounded-xl bg-slate-50 border theme-card-border"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg theme-accent-bg text-white font-bold text-sm">
                          {sec.label}
                        </span>
                        {sec.title && (
                          <h3 className="font-bold text-slate-800 text-base">{sec.title}</h3>
                        )}
                      </div>
                      <p className="text-slate-700 text-sm md:text-base leading-relaxed font-serif whitespace-pre-wrap">
                        {sec.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
          </div>

          {/* Right Column: Questions */}
          <div className="lg:h-full overflow-y-auto space-y-5 pr-1">
            {exercise.questions.map((q, idx) => {
              const isCorrect = selectedAnswers[q.id] === q.correctAnswerIndex;
              const userSelection = selectedAnswers[q.id];
              const isCompactOptions =
                exercise.part === 'gapped_text' || exercise.part === 'multiple_matching';

              return (
                <div
                  key={q.id}
                  className="bg-white p-5 rounded-xl shadow-sm border theme-card-border"
                >
                  <h3 className="font-semibold text-slate-800 mb-3">
                    {idx + 1}. {q.questionText}
                  </h3>

                  <div className={isCompactOptions ? 'flex flex-wrap gap-2' : 'space-y-2'}>
                    {q.options.map((opt, optIdx) => {
                      let btnClass = isCompactOptions
                        ? 'min-w-[48px] px-4 py-2.5 rounded-lg border font-bold text-sm transition-all '
                        : 'w-full text-left p-3 rounded-lg border transition-all text-sm ';

                      if (showResults) {
                        if (optIdx === q.correctAnswerIndex) {
                          btnClass += 'bg-green-100 border-green-500 text-green-800 font-bold';
                        } else if (optIdx === userSelection && optIdx !== q.correctAnswerIndex) {
                          btnClass += 'bg-red-100 border-red-500 text-red-800 opacity-75';
                        } else {
                          btnClass += 'bg-slate-50 border-slate-200 opacity-50';
                        }
                      } else if (userSelection === optIdx) {
                        btnClass += 'theme-accent-soft-bg theme-accent-border font-semibold';
                      } else {
                        btnClass += 'bg-white border-slate-200 hover:bg-slate-50';
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelect(q.id, optIdx)}
                          disabled={showResults}
                          className={btnClass}
                        >
                          {isCompactOptions
                            ? opt
                            : `${String.fromCharCode(65 + optIdx)}. ${opt}`}
                        </button>
                      );
                    })}
                  </div>

                  {showResults && !isCorrect && (
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                  {showResults && isCorrect && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
                      <strong>Correct!</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-2 pb-10 space-y-3">
              {showResults && (
                <div className="text-center py-2.5 rounded-xl theme-accent-soft-bg font-bold text-sm">
                  Result: {correctCount} / {exercise.questions.length} correct
                </div>
              )}

              {!showResults ? (
                <button
                  onClick={() => setShowResults(true)}
                  className="w-full py-4 theme-accent-bg text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95"
                >
                  Check Reading
                </button>
              ) : (
                <div className="flex gap-4">
                  <button
                    onClick={() => loadExercise(selectedPart)}
                    className="flex-1 py-4 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-colors"
                  >
                    Next Text
                  </button>
                  {onDone && (
                    <button
                      onClick={onDone}
                      className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition-colors"
                    >
                      Finish Quick Drill
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
