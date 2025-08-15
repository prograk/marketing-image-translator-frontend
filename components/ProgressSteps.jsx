// src/components/ProgressSteps.jsx
import React from 'react';
import { Check } from 'lucide-react';
import clsx from 'clsx';

const ProgressSteps = ({ steps, currentStep }) => {
  return (
    <div className="w-full">
      {/* Mobile Progress Bar */}
      <div className="block sm:hidden">
        <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
          <span>Step {currentStep} of {steps.length}</span>
          <span>{Math.round((currentStep / steps.length) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          />
        </div>
        <div className="mt-2 text-center">
          <p className="font-medium text-gray-900 dark:text-white text-sm">
            {steps.find(s => s.id === currentStep)?.name}
          </p>
        </div>
      </div>

      {/* Desktop Step Indicator */}
      <div className="hidden sm:flex items-center justify-between">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          const isLast = index === steps.length - 1;

          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center group">
                <div
                  className={clsx(
                    'w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300',
                    isCompleted
                      ? 'bg-emerald-500 text-white'
                      : isActive
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white ring-2 ring-blue-200 dark:ring-blue-800'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                
                <div className="mt-1.5 text-center">
                  <p
                    className={clsx(
                      'text-xs font-medium',
                      isActive
                        ? 'text-blue-600 dark:text-blue-400'
                        : isCompleted
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-gray-500 dark:text-gray-400'
                    )}
                  >
                    {step.name}
                  </p>
                </div>
              </div>

              {!isLast && (
                <div className="flex-1 h-0.5 mx-3 relative">
                  <div className="h-full bg-gray-200 dark:bg-gray-700 rounded-full" />
                  <div
                    className={clsx(
                      'absolute top-0 left-0 h-full rounded-full transition-all duration-500',
                      isCompleted || (step.id < currentStep)
                        ? 'bg-emerald-500 w-full'
                        : 'bg-gradient-to-r from-blue-500 to-purple-600 w-0'
                    )}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressSteps;