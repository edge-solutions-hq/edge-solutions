import type {ReactNode} from 'react';

import {FeatureSplit, FeatureStepCard, type FeatureStep} from './FeatureSplit';

type PrototypeSignal = {
  label: string;
  value: string;
};

type PrototypeSignalsProps = {
  eyebrow?: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  signals: PrototypeSignal[];
  phases: FeatureStep[];
  className?: string;
  children: ReactNode;
};

export function PrototypeSignals({signals, phases, ...props}: PrototypeSignalsProps) {
  return (
    <FeatureSplit
      {...props}
      gridClassName="xl:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)]"
      contentClassName="max-w-xl"
      aside={
        <div className="mt-8 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          {signals.map((signal) => (
            <div
              key={`${signal.label}-${signal.value}`}
              className="rounded-md border border-border bg-surface px-4 py-4"
            >
              <p className="font-mono text-xs text-syn-cyan">
                {signal.label}
              </p>
              <p className="mt-2 font-mono text-base font-bold text-heading">
                {signal.value}
              </p>
            </div>
          ))}
        </div>
      }
      below={
        <div className="mt-6 space-y-4">
          {phases.map((phase) => (
            <FeatureStepCard key={`${phase.label}-${phase.title}`} step={phase} />
          ))}
        </div>
      }
    />
  );
}
