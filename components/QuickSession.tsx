import React, { useState } from 'react';
import { VocabModule } from './VocabModule';
import { UseOfEnglishModule } from './UseOfEnglishModule';
import { ReadingModule } from './ReadingModule';

export const QuickSession: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [step, setStep] = useState(0);

  const steps = [
    { name: "Vocabulary Injection", component: <VocabModule initialTopic="Random C1 Topic" onDone={() => setStep(1)} /> },
    { name: "Use of English Drill", component: <UseOfEnglishModule onDone={() => setStep(2)} /> },
    { name: "Speed Reading", component: <ReadingModule onDone={onExit} /> }
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
            <h2 className="text-xl font-bold text-slate-800">Quick 20m Drill</h2>
            <span className="text-sm font-semibold text-slate-500">Step {step + 1} of 3: {steps[step].name}</span>
        </div>
        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
                className="h-full bg-indigo-600 transition-all duration-500 ease-out"
                style={{ width: `${((step + 1) / 3) * 100}%` }}
            />
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative bg-white/50 rounded-2xl border border-slate-200">
         {steps[step].component}
      </div>
    </div>
  );
};
