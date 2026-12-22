import * as React from 'react';
import {
  Tabs as AriaTabs,
  TabList as AriaTabList,
  Tab as AriaTab,
  TabPanel as AriaTabPanel,
  Switch as AriaSwitch,
  type TabsProps,
  type TabListProps,
  type TabProps,
  type TabPanelProps,
  type SwitchProps
} from 'react-aria-components';
import { cn } from '@/lib/utils';

export function Tabs({ className, ...props }: TabsProps & { className?: string }) {
  return <AriaTabs className={cn('flex flex-col gap-4', className)} {...props} />;
}

export function TabList<T extends object>({ className, ...props }: TabListProps<T> & { className?: string }) {
  return (
    <AriaTabList
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-light)] p-1',
        className
      )}
      {...props}
    />
  );
}

export function Tab({ className, ...props }: TabProps & { className?: string }) {
  return (
    <AriaTab
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-[var(--text-muted)] cursor-pointer transition-colors outline-none',
        'data-[hovered]:text-[var(--text-main)] data-[hovered]:bg-white/60',
        'data-[selected]:bg-[var(--bg-surface)] data-[selected]:text-[var(--color-primary)] data-[selected]:shadow-xs',
        'data-[focus-visible]:outline-3 data-[focus-visible]:outline-[var(--border-focus)] data-[focus-visible]:outline-offset-2',
        className
      )}
      {...props}
    />
  );
}

export function TabPanel({ className, ...props }: TabPanelProps & { className?: string }) {
  return (
    <AriaTabPanel
      className={cn(
        'outline-none data-[focus-visible]:outline-3 data-[focus-visible]:outline-[var(--border-focus)] data-[focus-visible]:outline-offset-2 rounded-2xl',
        className
      )}
      {...props}
    />
  );
}

interface AccessibleSwitchProps extends Omit<SwitchProps, 'children'> {
  label: string;
  description?: string;
}

export function AccessibleSwitch({ label, description, className, ...props }: AccessibleSwitchProps) {
  return (
    <AriaSwitch
      className={cn(
        'group flex items-center justify-between gap-4 w-full py-3 cursor-pointer outline-none',
        'data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed',
        className
      )}
      {...props}
    >
      <span className="flex flex-col gap-0.5 text-left">
        <span className="text-sm font-semibold text-[var(--text-main)]">{label}</span>
        {description && <span className="text-xs text-[var(--text-muted)] leading-relaxed">{description}</span>}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors',
          'bg-[#cbd5cf] group-data-[selected]:bg-[var(--color-primary)]',
          'group-data-[focus-visible]:outline-3 group-data-[focus-visible]:outline-[var(--border-focus)] group-data-[focus-visible]:outline-offset-2'
        )}
      >
        <span className="inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform translate-x-0 group-data-[selected]:translate-x-5" />
      </span>
    </AriaSwitch>
  );
}
