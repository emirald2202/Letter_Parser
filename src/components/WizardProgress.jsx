import { CheckCircle2 } from "lucide-react";

export function WizardProgress({ steps, currentStep, maxStepReached, onStepClick }) {
  return (
    <div className="w-full max-w-5xl mx-auto mb-8">
      <div className="flex items-center justify-between relative">
        {/* Active Line (Progress) */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 rounded-full z-0"></div>
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 rounded-full z-0 transition-all duration-300" 
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        ></div>

        {/* Steps */}
        {steps.map((step, index) => {
          const stepNum = index + 1;
          const isActive = stepNum === currentStep;
          const isCompleted = stepNum < currentStep;
          const isClickable = stepNum <= maxStepReached && !isActive;

          return (
            <div key={step.title} className="relative z-10 flex flex-col items-center">
              <button 
                onClick={() => {
                  if (isClickable) onStepClick(index);
                }}
                disabled={!isClickable && !isActive}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 outline-none ${
                  isActive 
                    ? "bg-blue-600 text-white ring-4 ring-blue-100 cursor-default shadow-md" 
                    : isCompleted 
                      ? "bg-blue-600 text-white cursor-pointer hover:bg-blue-700 shadow-md hover:ring-2 ring-blue-200" 
                      : isClickable
                        ? "bg-white text-gray-700 border-2 border-blue-400 cursor-pointer hover:bg-blue-50"
                        : "bg-white text-gray-400 border-2 border-gray-200 cursor-not-allowed"
                }`}
              >
                {isCompleted ? <CheckCircle2 size={20} /> : <span className="font-semibold">{stepNum}</span>}
              </button>
              <button 
                onClick={() => {
                  if (isClickable) onStepClick(index);
                }}
                disabled={!isClickable && !isActive}
                className={`mt-3 text-sm font-medium transition-colors outline-none hidden md:block w-24 text-center ${
                  isActive 
                    ? 'text-blue-700 cursor-default' 
                    : isCompleted || isClickable
                      ? 'text-gray-800 cursor-pointer hover:text-blue-600' 
                      : 'text-gray-400 cursor-not-allowed'
                }`}
              >
                {step.title}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
