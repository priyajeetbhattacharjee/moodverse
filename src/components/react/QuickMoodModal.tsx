import * as React from 'react';
import { RadioGroup, Radio, Label as AriaLabel } from 'react-aria-components';
import { moodService } from '../../services/moodService.js';
import { AriaDialog } from '@/components/ui/dialog';
import { MoodIcon } from './MoodIcon';

interface QuickMoodModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QuickMoodModal({ isOpen, onClose }: QuickMoodModalProps) {
  const [selected, setSelected] = React.useState(() => moodService.getCurrentMoodId());
  const allMoods = moodService.getAllMoods();

  React.useEffect(() => {
    if (isOpen) setSelected(moodService.getCurrentMoodId());
  }, [isOpen]);

  function handleChange(id: string) {
    setSelected(id);
    moodService.setMood(id);
    onClose();
  }

  return (
    <AriaDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Check in with yourself"
      description="Pick the word closest to how you feel right now."
      maxWidthClass="max-w-[520px]"
    >
      <RadioGroup value={selected} onChange={handleChange}>
        <AriaLabel className="sr-only">Choose your current mood</AriaLabel>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {allMoods.map((m) => (
            <Radio
              key={m.id}
              value={m.id}
              className={[
                'group flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-center cursor-pointer transition-colors outline-none',
                'bg-[var(--bg-surface-low)] border-[var(--border-light)] text-[var(--text-main)]',
                'data-[selected]:bg-[var(--color-primary-wash)] data-[selected]:border-[var(--color-primary)]',
                'data-[focus-visible]:outline-3 data-[focus-visible]:outline-[var(--border-focus)] data-[focus-visible]:outline-offset-2'
              ].join(' ')}
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[var(--color-primary)] shadow-xs group-data-[selected]:bg-[var(--color-primary)] group-data-[selected]:text-white"
              >
                <MoodIcon moodId={m.id} className="h-4 w-4" />
              </span>
              <span className="text-xs font-semibold">{m.label}</span>
            </Radio>
          ))}
        </div>
      </RadioGroup>
    </AriaDialog>
  );
}
