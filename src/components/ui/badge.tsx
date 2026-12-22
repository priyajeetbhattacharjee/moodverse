import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide border border-transparent',
  {
    variants: {
      variant: {
        default: 'bg-[var(--color-primary-wash)] text-[var(--color-primary)]',
        secondary: 'bg-[var(--color-secondary-wash)] text-[var(--color-secondary)]',
        destructive: 'bg-[var(--color-tertiary-wash)] text-[var(--color-tertiary)] border-[rgba(145,62,71,0.2)]',
        outline: 'bg-transparent text-[var(--text-muted)] border-[var(--border-light)]'
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
