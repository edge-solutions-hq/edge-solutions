import type {StaticImageData} from 'next/image';
import type {ReactNode} from 'react';

import {FeatureSplit, FeatureStepCard, type FeatureStep} from './FeatureSplit';

type WorkflowSnapshotProps = {
  eyebrow?: string;
  title: string;
  imageSrc: string | StaticImageData;
  imageAlt: string;
  steps: FeatureStep[];
  reviewTitle: string;
  reviewPoints: string[];
  className?: string;
  children: ReactNode;
};

export function WorkflowSnapshot({steps, reviewTitle, reviewPoints, ...props}: WorkflowSnapshotProps) {
  return (
    <FeatureSplit
      {...props}
      gridClassName="xl:grid-cols-[minmax(0,0.9fr)_minmax(24rem,1.1fr)]"
      aside={
        <div className="mt-8 rounded-md border border-primary/60 bg-primary/5 p-5">
          <p className="font-mono text-xs text-syn-green">
            {reviewTitle}
          </p>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
            {reviewPoints.map((point) => (
              <li key={point} className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-[2px] bg-primary" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      }
      below={
        <div className="relative mt-8">
          <div className="absolute left-[0.42rem] top-2 bottom-2 w-px bg-border" aria-hidden="true" />
          <ol className="space-y-4 pl-5">
            {steps.map((step) => (
              <li key={`${step.label}-${step.title}`} className="relative pl-6">
                <span className="absolute left-0 top-2.5 h-3.5 w-3.5 rounded-full border-2 border-surface bg-primary" aria-hidden="true" />
                <FeatureStepCard step={step} />
              </li>
            ))}
          </ol>
        </div>
      }
    />
  );
}
