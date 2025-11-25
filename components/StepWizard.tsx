import React from 'react';
import { SetupStep } from '../types';
import { STEPS } from '../constants';

interface StepWizardProps {
  currentStep: SetupStep;
  setStep: (step: SetupStep) => void;
}

const StepWizard: React.FC<StepWizardProps> = ({ currentStep, setStep }) => {
  return (
    <nav className="flex overflow-x-auto pb-2 gap-2 mb-6 md:mb-8 p-2 md:p-4 bg-slate-900 rounded-xl border border-slate-800 scrollbar-hide">
      {STEPS.map((step) => {
        const isActive = currentStep === step.id;
        return (
          <button
            key={step.id}
            onClick={() => setStep(step.id as SetupStep)}
            className={`
              whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex-shrink-0
              ${isActive 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/50' 
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'}
            `}
          >
            {step.label}
          </button>
        );
      })}
    </nav>
  );
};

export default StepWizard;