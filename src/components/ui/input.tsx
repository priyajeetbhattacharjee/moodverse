import * as React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-subtle)] transition-colors focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] focus-visible:outline-3 focus-visible:outline-[var(--border-focus)] focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'flex min-h-[110px] w-full rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-subtle)] transition-colors focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] focus-visible:outline-3 focus-visible:outline-[var(--border-focus)] focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-50 resize-y',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn('text-sm font-semibold leading-none text-[var(--text-main)]', className)}
      {...props}
    />
  )
);
Label.displayName = 'Label';

const Separator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="separator"
      className={cn('h-px w-full bg-[var(--border-light)]', className)}
      {...props}
    />
  )
);
Separator.displayName = 'Separator';

export { Input, Textarea, Label, Separator };
