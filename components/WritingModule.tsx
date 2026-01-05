import React, { useState, useEffect, useRef } from 'react';
import { analyzeWriting, generateWritingTopic } from '../services/gemini';
import { WritingFeedback } from '../types';

const WRITING_TYPES = [
  "Essay",
  "Report",
  "Proposal",
  "Review",
  "Formal Letter",
  "Informal Letter"
];

export const WritingModule: React.FC = () => {
  const [writingType, setWritingType] = useState(WRITING_TYPES[0]);
  const [topic, setTopic] = useState("The impact of remote work on city centers");
  const [essay, setEssay] = useState("");
  const [loading, setLoading] = useState(false);
  const [topicLoading, setTopicLoading] = useState(false);
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);

  // Stav pro čas a slova
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Výpočet slov
  const wordCount = essay.trim() ? essay.trim().split(/\s+/).length : 0;

  // Formátování času na MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Logika stopek
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setEssay(text);
    
    // Spustit časovač při prvním napsaném znaku
    if (text.length > 0 && !isActive) {
      setIsActive(true);
    }
    // Zastavit, pokud se vše smaže (volitelné)
    if (text.length === 0) {
      setIsActive(false);
    }
  };

  const handleGenerateTopic = async () => {
    setTopicLoading(true);
    try {
      const newTopic = await generateWritingTopic(writingType);
      setTopic(newTopic);
      // Resetovat psaní a čas při novém tématu
      setEssay("");
      setSeconds(0);
      setIsActive(false);
    } catch (error) {
      console.error(error);
      alert("Failed to generate topic");
    } finally {
      setTopicLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!essay.trim()) return;
    setIsActive(false); // Zastavit čas při odeslání
    setLoading(true);
    try {
      const result = await analyzeWriting(essay, topic, writingType);
      setFeedback(result);
    } catch (error) {
      console.error(error);
      alert("Error analyzing text.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full overflow-y-auto pb-10">
      {/* Input Section */}
      <div className="space-y-4">
        
        {/* Type Selection */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
           <label className="block text-sm font-medium text-slate-700 mb-2">Writing task type</label>
           <select
             value={writingType}
             onChange={(e) => setWritingType(e.target.value)}
             className="w-full p-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
             style={{ backgroundColor: 'white', color: '#0f172a' }}
           >
             {WRITING_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
           </select>
        </div>

        {/* Topic Input */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <label className="block text-sm font-medium text-slate-700 mb-2">Topic / Question Prompt</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="flex-1 p-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Enter or generate a topic..."
              style={{ backgroundColor: 'white', color: '#0f172a' }}
            />
            <button
              onClick={handleGenerateTopic}
              disabled={topicLoading}
              className="bg-indigo-100 text-indigo-700 px-4 rounded-md font-semibold hover:bg-indigo-200 transition-colors flex items-center justify-center min-w-[100px]"
            >
              {topicLoading ? (
                <div className="animate-spin h-4 w-4 border-2 border-indigo-700 rounded-full border-t-transparent"></div>
              ) : (
                "Generate"
              )}
            </button>
          </div>
        </div>

        {/* Essay Input */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-slate-700">Your Answer</label>
            <div className="flex gap-4 text-xs font-mono text-slate-500">
              <span className="bg-slate-100 px-2 py-1 rounded">WORDS: <b className="text-indigo-600">{wordCount}</b></span>
              <span className="bg-slate-100 px-2 py-1 rounded">TIME: <b className="text-indigo-600">{formatTime(seconds)}</b></span>
            </div>
          </div>
          <textarea
            value={essay}
            onChange={handleTextChange}
            className="w-full flex-1 p-4 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none resize-none min-h-[300px]"
            placeholder="Start writing here..."
            style={{ backgroundColor: 'white', color: '#0f172a' }}
          />
          <div className="mt-4 flex justify-between items-center">
            <button 
              onClick={() => { setSeconds(0); setEssay(""); setIsActive(false); }}
              className="text-slate-400 hover:text-red-500 text-sm transition-colors"
            >
              Reset draft
            </button>
            <button
              onClick={handleAnalyze}
              disabled={loading || !essay.trim()}
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? "Analyzing..." : "Analyze Writing"}
              {!loading && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Section */}
      <div className="space-y-6">
        {feedback ? (
          <div className="bg-white rounded-xl shadow-lg border border-indigo-100 overflow-hidden">
            <div className="bg-indigo-600 p-6 text-white flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold">Analysis Result</h3>
                <p className="opacity-80 text-sm">Target Level: C1 Advanced</p>
              </div>
              <div className="flex flex-wrap gap-3 w-full md:w-auto">
                {/* Band sekce - nyní širší pro detailní skóre */}
                <div className="flex-1 md:flex-none flex flex-col items-center bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm border border-white/20">
                  <span className="text-sm font-bold text-center leading-tight">{feedback.bandScore}</span>
                  <span className="text-[10px] font-medium uppercase opacity-60 mt-1">Detailed Band</span>
                </div>
                {/* Zobrazení bodů 0-100 */}
                <div className="flex flex-col items-center bg-white text-indigo-600 px-4 py-2 rounded-lg shadow-inner">
                  <span className="text-2xl font-black">{feedback.score}</span>
                  <span className="text-[10px] font-medium uppercase text-indigo-400">Score</span>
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
                    <h4 className="font-bold text-slate-700 mb-2 text-sm uppercase">Coherence</h4>
                    <p className="text-sm text-slate-600">{feedback.coherence}</p>
                 </div>
              </div>

              <div>
                <h4 className="font-bold text-indigo-600 mb-2 text-lg">Improved Version</h4>
                <div className="bg-indigo-50 p-6 rounded-xl text-slate-700 leading-relaxed border-l-4 border-indigo-400 italic">
                   {feedback.improvedVersion}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
            <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            <p className="text-lg font-medium">Your feedback will appear here</p>
            <p className="text-sm mt-2 max-w-xs text-center">Select a task type, write your response, and get instant C1-level grading.</p>
          </div>
        )}
      </div>
    </div>
  );
};