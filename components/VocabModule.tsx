import React, { useState, useEffect, useCallback } from 'react';
import { generateVocabCards } from '../services/gemini';
import { ExamLevel, EXAM_LEVELS, VocabCard } from '../types';

interface Props {
  level: ExamLevel;
  initialTopic?: string;
  onDone?: () => void;
  onOpenApiSettings?: () => void;
}

export const VocabModule: React.FC<Props> = ({
  level,
  initialTopic = '',
  onDone,
  onOpenApiSettings
}) => {
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [currentTopic, setCurrentTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unknownWords, setUnknownWords] = useState<Set<string>>(new Set());

  const levelInfo = EXAM_LEVELS[level];

  const pickRandomTopic = useCallback(() => {
    const topics = EXAM_LEVELS[level].vocabTopics;
    return topics[Math.floor(Math.random() * topics.length)];
  }, [level]);

  const handleGenerate = useCallback(
    async (searchTopic: string) => {
      setLoading(true);
      setError(null);
      setCurrentTopic(searchTopic);
      try {
        const newCards = await generateVocabCards(searchTopic, level);
        setCards(newCards);
        setUnknownWords(new Set());
      } catch (e) {
        console.error(e);
        setCards([]);
        setError(e instanceof Error ? e.message : 'Failed to generate vocabulary cards.');
      } finally {
        setLoading(false);
      }
    },
    [level]
  );

  useEffect(() => {
    const topic = initialTopic || pickRandomTopic();
    handleGenerate(topic);
  }, [level, initialTopic, pickRandomTopic, handleGenerate]);

  const toggleUnknown = (word: string) => {
    const newSet = new Set(unknownWords);
    if (newSet.has(word)) {
      newSet.delete(word);
    } else {
      newSet.add(word);
    }
    setUnknownWords(newSet);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopic.trim()) return;
    handleGenerate(customTopic.trim());
    setCustomTopic('');
  };

  return (
    <div className="max-w-4xl mx-auto h-full overflow-y-auto pb-20 custom-scrollbar">
      <div className="text-center mb-6 flex flex-col items-center px-4">
        <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md theme-accent-soft-bg mb-2">
          {levelInfo.examName}
        </span>
        <h2 className="text-xl font-bold text-slate-800 mb-1">
          High-Yield {levelInfo.shortName} Vocabulary
        </h2>
        <p className="text-slate-500 text-sm mb-4">
          Topic: <strong className="text-slate-700">{currentTopic}</strong> — mark words you want
          to review.
        </p>

        {!initialTopic && (
          <div className="flex flex-wrap items-center justify-center gap-2 w-full max-w-lg">
            <form onSubmit={handleCustomSubmit} className="flex gap-2 flex-1 min-w-[220px]">
              <input
                type="text"
                value={customTopic}
                onChange={e => setCustomTopic(e.target.value)}
                placeholder="Custom topic (e.g. Travel)..."
                className="flex-1 px-3 py-2 text-sm rounded-full border border-slate-300 outline-none"
              />
              <button
                type="submit"
                disabled={loading || !customTopic.trim()}
                className="theme-accent-bg text-white px-4 py-2 rounded-full font-semibold text-sm disabled:opacity-50"
              >
                Go
              </button>
            </form>
            <button
              onClick={() => handleGenerate(pickRandomTopic())}
              disabled={loading}
              className="theme-accent-soft-btn px-4 py-2 rounded-full font-semibold text-sm transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Shuffle
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-4 theme-spinner"></div>
          <p className="text-sm text-slate-500">Curating {levelInfo.shortName} vocabulary...</p>
        </div>
      )}

      {!loading && error && (
        <div className="max-w-lg mx-auto bg-white border border-red-200 rounded-2xl p-6 text-center shadow-sm space-y-4">
          <p className="text-red-600 font-semibold">{error}</p>
          <div className="flex justify-center gap-3 flex-wrap">
            <button
              onClick={() => handleGenerate(currentTopic || pickRandomTopic())}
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

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
          {cards.map((card, idx) => {
            const isUnknown = unknownWords.has(card.word);
            return (
              <div
                key={idx}
                className={`bg-white rounded-xl p-6 shadow-md border transition-all duration-300 flex flex-col group relative overflow-hidden ${
                  isUnknown
                    ? 'border-red-400 ring-2 ring-red-100'
                    : 'theme-card-border hover:shadow-xl'
                }`}
              >
                <div className="absolute top-0 right-0 w-16 h-16 bg-slate-50 rounded-bl-full -mr-8 -mt-8"></div>

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-2">
                    <h3
                      className={`text-xl font-bold ${isUnknown ? 'text-red-600' : 'text-slate-800'}`}
                    >
                      {card.word}
                    </h3>
                    <button
                      onClick={() => toggleUnknown(card.word)}
                      className={`p-2 rounded-full ${
                        isUnknown
                          ? 'bg-red-100 text-red-600'
                          : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                      }`}
                      title="Mark as unknown"
                    >
                      {isUnknown ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                          />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      )}
                    </button>
                  </div>

                  <p className="text-slate-600 text-sm mb-4 leading-snug">{card.definition}</p>

                  <div className="bg-slate-50 p-3 rounded-md mb-3 border-l-4 theme-accent-border">
                    <p className="text-slate-700 text-sm italic">"{card.example}"</p>
                  </div>

                  <div className="space-y-2 mt-4 pt-4 border-t border-slate-100">
                    <div>
                      <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide">
                        Memory Aid
                      </span>
                      <p className="text-sm text-slate-600">{card.memoryAid}</p>
                    </div>
                    <div>
                      <span className="text-xs font-bold theme-accent-text uppercase tracking-wide">
                        Usage
                      </span>
                      <p className="text-sm text-slate-600">{card.usageContext}</p>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs font-bold text-slate-400 uppercase">Czech</span>
                      <span className="text-sm font-medium text-slate-700">
                        {card.czechTranslation}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {onDone && cards.length > 0 && (
        <div className="flex justify-center mt-8">
          <button
            onClick={onDone}
            className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-green-700 hover:scale-105 transition-all"
          >
            Next Exercise &rarr;
          </button>
        </div>
      )}
    </div>
  );
};
