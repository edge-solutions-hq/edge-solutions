import type {StaticImageData} from 'next/image';
import type {ReactNode} from 'react';

import {cn} from '@/lib/cn';
import {MediaFrame} from '@/components/ui/MediaFrame';
import {surfaceClass} from '@/components/ui/Surface';
import {unwrapMdxParagraphs} from '@/lib/unwrap-mdx-paragraphs';

export type FeatureStep = {
  label: string;
  title: string;
  detail: string;
};

type FeatureSplitProps = {
  eyebrow?: string;
  title: string;
  imageSrc: string | StaticImageData;
  imageAlt: string;
  gridClassName: string;
  contentClassName?: string;
  className?: string;
  children: ReactNode;
  aside: ReactNode;
  below: ReactNode;
};

export function FeatureSplit({
  eyebrow,
  title,
  imageSrc,
  imageAlt,
  gridClassName,
  contentClassName,
  className,
  children,
  aside,
  below,
}: FeatureSplitProps) {
  return (
    <section
      className={cn(
        surfaceClass('feature', 'not-prose overflow-hidden'),
        className,
      )}
    >
      <div className={cn('grid gap-px bg-border', gridClassName)}>
        <div className="bg-secondary px-6 py-7 text-secondary-foreground md:px-8 md:py-8">
          <div className="xl:sticky xl:top-24">
          {eyebrow ? (
            <p className="font-mono text-xs text-syn-green">
              <span aria-hidden="true">{'// '}</span>
              {eyebrow}
            </p>
          ) : null}

          <h2 className="mt-3 max-w-xl text-balance font-display text-xl font-bold tracking-tight text-heading sm:text-2xl">
            {title}
          </h2>

          <div
            className={cn(
              'mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground [&_strong]:font-semibold [&_strong]:text-secondary-foreground',
              contentClassName,
            )}
          >
            {unwrapMdxParagraphs(children)}
          </div>

          {aside}
          </div>
        </div>

        <div className="bg-surface px-6 py-7 text-foreground md:px-8 md:py-8">
          <MediaFrame
            imageSrc={imageSrc}
            imageAlt={imageAlt}
            outerClassName={surfaceClass('media', 'overflow-hidden')}
            chromeClassName="border-b border-border px-4 py-3"
          />

          {below}
        </div>
      </div>
    </section>
  );
}

export function FeatureStepCard({step}: {step: FeatureStep}) {
  return (
    <div className={surfaceClass('inset', 'p-5')}>
      <p className="font-mono text-xs text-syn-cyan">
        {step.label}
      </p>
      <h3 className="mt-2 font-mono text-sm font-bold text-heading">
        {step.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {step.detail}
      </p>
    </div>
  );
}
