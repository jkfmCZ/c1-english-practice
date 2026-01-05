import React, { useState, useEffect } from 'react';
import { generateVocabCards } from '../services/gemini';
import { VocabCard } from '../types';

interface Props {
  initialTopic?: string;
  onDone?: () => void;
}

const RANDOM_TOPICS = [
  "Advanced Technology & AI",
  "Environmental Sustainability",
  "Global Economics",
  "Social Psychology",
  "Urban Development",
  "Legal Systems",
  "Art & Aesthetics",
  "Media & Censorship",
  "Education Systems",
  "Workplace Ethics"
];

export const VocabModule: React.FC<Props> = ({ initialTopic = "", onDone }) => {
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [unknownWords, setUnknownWords] = useState<Set<string>>(new Set());

  const generateRandomTopic = () => RANDOM_TOPICS[Math.floor(Math.random() * RANDOM_TOPICS.length)];

  const handleGenerate = async (searchTopic: string) => {
    setLoading(true);
    try {
      const newCards = await generateVocabCards(searchTopic);
      setCards(newCards);
      setUnknownWords(new Set()); // Reset on new batch
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Auto-load on mount
  useEffect(() => {
    const topic = initialTopic || generateRandomTopic();
    handleGenerate(topic);
  }, []); // Run once on mount

  const toggleUnknown = (word: string) => {
    const newSet = new Set(unknownWords);
    if (newSet.has(word)) {
      newSet.delete(word);
    } else {
      newSet.add(word);
    }
    setUnknownWords(newSet);
  };

  return (
    <div className="max-w-4xl mx-auto h-full overflow-y-auto pb-20 custom-scrollbar">
      <div className="text-center mb-6 flex flex-col items-center">
        <h2 className="text-xl font-bold text-slate-800 mb-1">High-Yield C1 Vocabulary</h2>
        <p className="text-slate-500 text-sm mb-4">Mark words you don't know to emphasize them.</p>
        
        {!initialTopic && (
          <button
            onClick={() => handleGenerate(generateRandomTopic())}
            disabled={loading}
            className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full font-semibold text-sm hover:bg-indigo-200 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            Shuffle New Words
          </button>
        )}
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
        {cards.map((card, idx) => {
          const isUnknown = unknownWords.has(card.word);
          return (
            <div 
              key={idx} 
              className={`bg-white rounded-xl p-6 shadow-md border transition-all duration-300 flex flex-col group relative overflow-hidden ${isUnknown ? 'border-red-400 ring-2 ring-red-100' : 'border-slate-100 hover:shadow-xl'}`}
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-slate-50 rounded-bl-full -mr-8 -mt-8"></div>
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-2">
                   <h3 className={`text-xl font-bold ${isUnknown ? 'text-red-600' : 'text-slate-800'}`}>{card.word}</h3>
                   <button 
                    onClick={() => toggleUnknown(card.word)}
                    className={`p-2 rounded-full ${isUnknown ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                    title="Mark as unknown"
                   >
                     {isUnknown ? (
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                     ) : (
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                     )}
                   </button>
                </div>
                
                <p className="text-slate-600 text-sm mb-4 leading-snug">{card.definition}</p>
                
                <div className="bg-slate-50 p-3 rounded-md mb-3 border-l-4 border-indigo-400">
                  <p className="text-slate-700 text-sm italic">"{card.example}"</p>
                </div>

                <div className="space-y-2 mt-4 pt-4 border-t border-slate-100">
                  <div>
                     <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide">Memory Aid</span>
                     <p className="text-sm text-slate-600">{card.memoryAid}</p>
                  </div>
                  <div>
                     <span className="text-xs font-bold text-purple-600 uppercase tracking-wide">Usage</span>
                     <p className="text-sm text-slate-600">{card.usageContext}</p>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                      <span className="text-xs font-bold text-slate-400 uppercase">Czech</span>
                      <span className="text-sm font-medium text-slate-700">{card.czechTranslation}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {onDone && cards.length > 0 && (
         <div className="flex justify-center mt-8">
            <button onClick={onDone} className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-green-700 hover:scale-105 transition-all">
               Next Exercise &rarr;
            </button>
         </div>
      )}
    </div>
  );
};