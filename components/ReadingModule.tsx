import React, { useState, useEffect } from 'react';
import { generateReading } from '../services/gemini';
import { ReadingExercise } from '../types';

interface Props {
  onDone?: () => void;
}

export const ReadingModule: React.FC<Props> = ({ onDone }) => {
  const [exercise, setExercise] = useState<ReadingExercise | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadExercise = async () => {
    setLoading(true);
    setShowResults(false);
    setSelectedAnswers({});
    try {
      const data = await generateReading();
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

  const handleSelect = (qId: number, optionIdx: number) => {
    if (showResults) return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  if (loading) return <div className="flex items-center justify-center h-full"><div className="animate-spin h-10 w-10 border-4 border-teal-500 rounded-full border-t-transparent"></div></div>;
  if (!exercise) return <div>Failed to load.</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full pb-20 overflow-hidden">
      {/* Text Column */}
      <div className="lg:h-full overflow-y-auto bg-white p-6 rounded-xl shadow-sm border border-slate-200">
         <h2 className="text-xl font-bold text-slate-800 mb-4 font-serif">{exercise.title}</h2>
         <p className="text-slate-700 leading-8 text-lg font-serif whitespace-pre-wrap">
           {exercise.text}
         </p>
      </div>

      {/* Questions Column */}
      <div className="lg:h-full overflow-y-auto space-y-6 p-2">
         {exercise.questions.map((q, idx) => {
           const isCorrect = selectedAnswers[q.id] === q.correctAnswerIndex;
           const userSelection = selectedAnswers[q.id];

           return (
             <div key={q.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
               <h3 className="font-semibold text-slate-800 mb-3">{idx + 1}. {q.questionText}</h3>
               <div className="space-y-2">
                 {q.options.map((opt, optIdx) => {
                   let btnClass = "w-full text-left p-3 rounded-lg border transition-all text-sm ";
                   
                   if (showResults) {
                      if (optIdx === q.correctAnswerIndex) btnClass += "bg-green-100 border-green-500 text-green-800 font-bold";
                      else if (optIdx === userSelection && optIdx !== q.correctAnswerIndex) btnClass += "bg-red-100 border-red-500 text-red-800 opacity-60";
                      else btnClass += "bg-slate-50 border-slate-200 opacity-50";
                   } else {
                      if (userSelection === optIdx) btnClass += "bg-indigo-50 border-indigo-500 text-indigo-700";
                      else btnClass += "bg-white border-slate-200 hover:bg-slate-50";
                   }

                   return (
                     <button
                       key={optIdx}
                       onClick={() => handleSelect(q.id, optIdx)}
                       disabled={showResults}
                       className={btnClass}
                     >
                       {String.fromCharCode(65 + optIdx)}. {opt}
                     </button>
                   );
                 })}
               </div>
               
               {showResults && !isCorrect && (
                 <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
                   <strong>Why this is wrong:</strong> {q.explanation}
                 </div>
               )}
                {showResults && isCorrect && (
                 <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
                   <strong>Analysis:</strong> {q.explanation}
                 </div>
               )}
             </div>
           );
         })}

         <div className="pt-4 pb-10">
           {!showResults ? (
             <button
               onClick={() => setShowResults(true)}
               className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg"
             >
               Check Reading
             </button>
           ) : (
             <div className="flex gap-4">
                 <button onClick={loadExercise} className="flex-1 py-4 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold">
                    Next Text
                 </button>
                 {onDone && (
                    <button onClick={onDone} className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold">
                       Finish Quick Drill
                    </button>
                 )}
             </div>
           )}
         </div>
      </div>
    </div>
  );
};
