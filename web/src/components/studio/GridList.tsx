import type {ReactNode} from 'react';
import {cn} from '@/lib/cn';

export function GridList({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div>
      <ul
        role="list"
        className={cn(
          'not-prose grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3',
          className
        )}
      >
        {children}
      </ul>
    </div>
  );
}

export function GridListItem({
  title,
  children,
  className
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <li
      className={cn(
        'text-sm leading-relaxed text-muted-foreground',
        className
      )}
    >
      <div className="h-full rounded-md border border-border bg-surface p-5">
        <strong
          className="mb-2 flex items-baseline gap-2 font-mono text-[0.8125rem] font-bold text-heading"
        >
          <span className="text-primary" aria-hidden="true">
            &gt;
          </span>
          <span>{title}.</span>
        </strong>{' '}
        {children}
      </div>
    </li>
  );
}


