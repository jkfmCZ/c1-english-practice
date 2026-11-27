import React, { useState } from 'react';
import { VocabModule } from './VocabModule';
import { UseOfEnglishModule } from './UseOfEnglishModule';
import { ReadingModule } from './ReadingModule';
import { ExamLevel, EXAM_LEVELS } from '../types';

interface Props {
  level: ExamLevel;
  onExit: () => void;
  onOpenApiSettings?: () => void;
}

export const QuickSession: React.FC<Props> = ({ level, onExit, onOpenApiSettings }) => {
  const [step, setStep] = useState(0);
  const levelInfo = EXAM_LEVELS[level];

  const steps = [
    {
      name: 'Vocabulary Injection',
      component: (
        <VocabModule
          level={level}
          initialTopic={`Essential ${levelInfo.shortName} Exam Topic`}
          onDone={() => setStep(1)}
          onOpenApiSettings={onOpenApiSettings}
        />
      )
    },
    {
      name: 'Use of English Drill',
      component: (
        <UseOfEnglishModule
          level={level}
          onDone={() => setStep(2)}
          onOpenApiSettings={onOpenApiSettings}
        />
      )
    },
    {
      name: 'Speed Reading',
      component: (
        <ReadingModule
          level={level}
          onDone={onExit}
          onOpenApiSettings={onOpenApiSettings}
        />
      )
    }
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-800">Quick 20m Drill</h2>
            <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-md theme-accent-soft-bg">
              {levelInfo.shortName}
            </span>
          </div>
          <span className="text-sm font-semibold text-slate-500">
            Step {step + 1} of 3: {steps[step].name}
          </span>
        </div>
        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full theme-accent-bg transition-all duration-500 ease-out"
            style={{ width: `${((step + 1) / 3) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative bg-white/60 rounded-2xl border theme-card-border p-2 md:p-4">
        {steps[step].component}
      </div>
    </div>
  );
};
