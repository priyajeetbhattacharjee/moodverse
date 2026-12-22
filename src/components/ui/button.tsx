import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-[var(--border-focus)] focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer border border-transparent',
  {
    variants: {
      variant: {
        default: 'bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] shadow-xs',
        secondary: 'bg-[var(--bg-surface-low)] text-[var(--text-main)] border-[var(--border-light)] hover:bg-[var(--bg-surface-container)]',
        outline: 'bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-light)] hover:bg-[var(--bg-surface-low)]',
        ghost: 'bg-transparent text-[var(--text-muted)] hover:bg-[var(--bg-surface-low)] hover:text-[var(--text-main)]',
        destructive: 'bg-[var(--color-tertiary)] text-[var(--color-on-tertiary)] hover:bg-[var(--color-tertiary-hover)] shadow-xs',
        link: 'bg-transparent text-[var(--color-primary)] underline-offset-4 hover:underline p-0 h-auto'
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-8 px-3.5 text-xs',
        lg: 'h-12 px-7 text-base',
        icon: 'h-9 w-9 p-0'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';

export { Button, buttonVariants };
