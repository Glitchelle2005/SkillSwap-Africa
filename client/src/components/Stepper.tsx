import { Check } from 'lucide-react';

interface StepperProps {
  steps: string[];
  currentStep: number; // 0-indexed
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center justify-between gap-2">
        {steps.map((title, idx) => {
          const isCompleted = idx < currentStep;
          const isCurrent = idx === currentStep;
          return (
            <li key={title} className="flex-1 flex items-center gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    isCompleted
                      ? 'bg-secondary-700 text-white'
                      : isCurrent
                        ? 'bg-primary-600 text-white ring-4 ring-primary-100'
                        : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : idx + 1}
                </span>
                <span
                  className={`text-xs sm:text-sm font-semibold truncate ${
                    isCurrent
                      ? 'text-slate-900'
                      : isCompleted
                        ? 'text-secondary-800'
                        : 'text-slate-500'
                  }`}
                >
                  {title}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`hidden sm:block h-0.5 flex-1 rounded-full ${
                    isCompleted ? 'bg-secondary-600' : 'bg-slate-200'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
