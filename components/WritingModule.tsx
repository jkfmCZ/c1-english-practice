import React, { useState, useEffect, useRef } from 'react';
import { analyzeWriting, generateWritingTopic } from '../services/gemini';
import { ExamLevel, EXAM_LEVELS, WritingFeedback } from '../types';

interface Props {
  level: ExamLevel;
  onOpenApiSettings?: () => void;
}

export const WritingModule: React.FC<Props> = ({ level, onOpenApiSettings }) => {
  const levelInfo = EXAM_LEVELS[level];
  const [minWords, maxWords] = levelInfo.writingWordRange;

  const [writingType, setWritingType] = useState(levelInfo.writingTypes[0]);
  const [topic, setTopic] = useState(levelInfo.defaultWritingTopic);
  const [essay, setEssay] = useState('');
  const [loading, setLoading] = useState(false);
  const [topicLoading, setTopicLoading] = useState(false);
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync writing task types and default prompt when level changes
  useEffect(() => {
    const info = EXAM_LEVELS[level];
    setWritingType(info.writingTypes[0]);
    setTopic(info.defaultWritingTopic);
    setFeedback(null);
    setError(null);
  }, [level]);

  const wordCount = essay.trim() ? essay.trim().split(/\s+/).length : 0;
  const isInWordRange = wordCount >= minWords && wordCount <= maxWords;

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setEssay(text);

    if (text.length > 0 && !isActive) {
      setIsActive(true);
    }
    if (text.length === 0) {
      setIsActive(false);
    }
  };

  const handleGenerateTopic = async () => {
    setTopicLoading(true);
    setError(null);
    try {
      const newTopic = await generateWritingTopic(writingType, level);
      setTopic(newTopic);
      setEssay('');
      setFeedback(null);
      setSeconds(0);
      setIsActive(false);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Failed to generate topic.');
    } finally {
      setTopicLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!essay.trim()) return;
    setIsActive(false);
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeWriting(essay, topic, writingType, level);
      setFeedback(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Error analyzing text.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full overflow-y-auto pb-10">
      {/* Input Section */}
      <div className="space-y-4 flex flex-col">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm flex flex-wrap items-center justify-between gap-2">
            <span>{error}</span>
            {onOpenApiSettings && (
              <button
                onClick={onOpenApiSettings}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold text-xs hover:bg-red-700"
              >
                API Key Settings
              </button>
            )}
          </div>
        )}

        {/* Type Selection */}
        <div className="bg-white p-4 rounded-xl shadow-sm border theme-card-border">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-slate-700">
              Writing Task Type ({levelInfo.shortName})
            </label>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md theme-accent-soft-bg">
              Target: {minWords}–{maxWords} words
            </span>
          </div>
          <select
            value={writingType}
            onChange={e => setWritingType(e.target.value)}
            className="w-full p-2.5 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none"
          >
            {levelInfo.writingTypes.map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Topic Input */}
        <div className="bg-white p-4 rounded-xl shadow-sm border theme-card-border">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-slate-700">
              Topic / Question Prompt
            </label>
            <button
              onClick={handleGenerateTopic}
              disabled={topicLoading}
              className="theme-accent-soft-btn px-3.5 py-1.5 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center min-w-[115px]"
            >
              {topicLoading ? (
                <div className="animate-spin h-4 w-4 border-2 theme-spinner rounded-full"></div>
              ) : (
                `Generate ${level} Prompt`
              )}
            </button>
          </div>
          <textarea
            value={topic}
            onChange={e => setTopic(e.target.value)}
            rows={4}
            className="w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none text-sm leading-relaxed"
            placeholder="Enter or generate an exam prompt..."
          />
        </div>

        {/* Essay Input */}
        <div className="bg-white p-4 rounded-xl shadow-sm border theme-card-border flex-1 flex flex-col">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
            <label className="block text-sm font-medium text-slate-700">Your Answer</label>
            <div className="flex gap-2 text-xs font-mono text-slate-600">
              <span
                className={`px-2.5 py-1 rounded-md font-semibold ${
                  wordCount === 0
                    ? 'bg-slate-100 text-slate-500'
                    : isInWordRange
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                }`}
              >
                WORDS: {wordCount} / {minWords}–{maxWords}
              </span>
              <span className="bg-slate-100 px-2.5 py-1 rounded-md">
                TIME: <b className="theme-accent-text">{formatTime(seconds)}</b>
              </span>
            </div>
          </div>
          <textarea
            value={essay}
            onChange={handleTextChange}
            className="w-full flex-1 p-4 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none resize-none min-h-[260px]"
            placeholder={`Start writing your ${levelInfo.shortName} ${writingType} here...`}
          />
          <div className="mt-4 flex justify-between items-center">
            <button
              onClick={() => {
                setSeconds(0);
                setEssay('');
                setIsActive(false);
              }}
              className="text-slate-400 hover:text-red-500 text-sm transition-colors"
            >
              Reset draft
            </button>
            <button
              onClick={handleAnalyze}
              disabled={loading || !essay.trim()}
              className="theme-accent-bg text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? 'Analyzing...' : `Analyze (${level})`}
              {!loading && (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Section */}
      <div className="space-y-6">
        {feedback ? (
          <div className="bg-white rounded-xl shadow-lg border theme-card-border overflow-hidden">
            <div className="theme-gradient p-6 text-white flex flex-wrap justify-between items-center gap-4">
              <div>
                <h3 className="text-2xl font-bold">Analysis Result</h3>
                <p className="opacity-90 text-sm">Target Level: {levelInfo.examName}</p>
              </div>
              <div className="flex flex-wrap gap-3 w-full md:w-auto">
                <div className="flex-1 md:flex-none flex flex-col items-center bg-white/15 px-4 py-2 rounded-lg backdrop-blur-sm border border-white/25">
                  <span className="text-xs md:text-sm font-bold text-center leading-tight">
                    {feedback.bandScore}
                  </span>
                  <span className="text-[10px] font-medium uppercase opacity-80 mt-1">
                    Cambridge Band
                  </span>
                </div>
                <div className="flex flex-col items-center bg-white theme-accent-text px-4 py-2 rounded-lg shadow-inner">
                  <span className="text-2xl font-black">{feedback.score}</span>
                  <span className="text-[10px] font-semibold uppercase opacity-75">Score</span>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-lg">
                  <h4 className="font-bold text-slate-700 mb-2 text-sm uppercase">Grammar</h4>
                  <p className="text-sm text-slate-600">{feedback.grammar}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <h4 className="font-bold text-slate-700 mb-2 text-sm uppercase">Vocabulary</h4>
                  <p className="text-sm text-slate-600">{feedback.vocabulary}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <h4 className="font-bold text-slate-700 mb-2 text-sm uppercase">
                    Content &amp; Coherence
                  </h4>
                  <p className="text-sm text-slate-600">{feedback.coherence}</p>
                </div>
              </div>

              <div>
                <h4 className="font-bold theme-accent-text mb-2 text-lg">
                  Improved {levelInfo.shortName} Model Version
                </h4>
                <div className="theme-accent-soft-bg p-6 rounded-xl text-slate-800 leading-relaxed border-l-4 theme-accent-border italic whitespace-pre-wrap">
                  {feedback.improvedVersion}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-slate-400 p-8 border-2 border-dashed theme-card-border rounded-xl bg-white/70">
            <svg
              className="w-16 h-16 mb-4 opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-lg font-medium text-slate-600">Your feedback will appear here</p>
            <p className="text-sm mt-2 max-w-xs text-center">
              Select a {levelInfo.shortName} task type, write {minWords}–{maxWords} words, and get
              instant Cambridge-style examiner grading.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
