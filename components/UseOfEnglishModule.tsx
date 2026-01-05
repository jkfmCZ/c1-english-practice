import React, { useState, useEffect } from 'react';
import { generateUseOfEnglish } from '../services/gemini';
import { UseOfEnglishExercise } from '../types';

interface Props {
  onDone?: () => void;
}

export const UseOfEnglishModule: React.FC<Props> = ({ onDone }) => {
  const [exercise, setExercise] = useState<UseOfEnglishExercise | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadExercise = async () => {
    setLoading(true);
    setSubmitted(false);
    setUserAnswers({});
    try {
      const data = await generateUseOfEnglish();
      setExercise(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExercise();
  }, []);

  const handleAnswer = (id: number, value: string) => {
    setUserAnswers(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  if (loading) return <div className="flex items-center justify-center h-full"><div className="animate-spin h-10 w-10 border-4 border-indigo-500 rounded-full border-t-transparent"></div></div>;
  if (!exercise) return <div className="text-center p-10">Failed to load exercise. <button onClick={loadExercise} className="text-indigo-600 underline">Retry</button></div>;

  const isMultipleChoice = exercise.type === 'multiple_choice_cloze';

  return (
    <div className="max-w-3xl mx-auto p-4 pb-20 overflow-y-auto h-full">
      <div className="mb-6 flex justify-between items-center">
        <div>
           <span className="text-xs font-bold text-indigo-500 tracking-wider uppercase bg-indigo-50 px-2 py-1 rounded">Part: {exercise.type.replace(/_/g, ' ')}</span>
           <h2 className="text-2xl font-bold text-slate-800 mt-2">{exercise.title}</h2>
        </div>
        {!onDone && (
           <button onClick={loadExercise} className="text-sm text-slate-500 hover:text-indigo-600 flex items-center gap-1">
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
             New Exercise
           </button>
        )}
      </div>

      {exercise.text && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6 font-serif text-lg leading-relaxed text-slate-700 whitespace-pre-wrap">
          {exercise.text}
        </div>
      )}

      <div className="space-y-4">
        {exercise.items.map((item) => {
          const isCorrect = userAnswers[item.id]?.trim().toLowerCase() === item.correctAnswer.toLowerCase();
          
          return (
            <div key={item.id} className={`p-4 rounded-xl border transition-colors ${submitted ? (isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200') : 'bg-white border-slate-200'}`}>
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="flex-1">
                  <div className="font-medium text-slate-800 mb-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-bold mr-2">{item.id}</span>
                    {item.question}
                  </div>
                  
                  {submitted && !isCorrect && (
                    <div className="text-sm text-red-600 mt-1">
                      Correct: <span className="font-bold">{item.correctAnswer}</span>
                    </div>
                  )}
                  
                  {submitted && (
                     <p className="text-xs text-slate-500 mt-2 italic">{item.explanation}</p>
                  )}
                </div>

                <div className="w-full md:w-48">
                  {isMultipleChoice && item.options ? (
                    <select
                      disabled={submitted}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                      onChange={(e) => handleAnswer(item.id, e.target.value)}
                      value={userAnswers[item.id] || ''}
                      style={{ backgroundColor: 'white', color: '#0f172a' }}
                    >
                      <option value="">Select...</option>
                      {item.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text"
                      disabled={submitted}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="Answer..."
                      value={userAnswers[item.id] || ''}
                      onChange={(e) => handleAnswer(item.id, e.target.value)}
                      style={{ backgroundColor: 'white', color: '#0f172a' }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-end gap-4">
        {!submitted ? (
          <button 
            onClick={handleSubmit} 
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95"
          >
            Check Answers
          </button>
        ) : (
            onDone && (
                <button onClick={onDone} className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg transition-transform active:scale-95">
                    Next Section &rarr;
                </button>
            )
        )}
      </div>
    </div>
  );
};