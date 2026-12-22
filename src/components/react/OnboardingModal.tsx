import * as React from 'react';
import { ArrowRight, ArrowLeft, Check, Shield, Users, Globe } from 'lucide-react';
import { storageService } from '../../services/storageService.js';
import { panicService } from '../../services/panicService.js';
import { REGION_LIST } from '../../services/regionService.js';
import { AriaDialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const GOALS = [
  { id: 'stress', label: 'Stress' },
  { id: 'anxiety', label: 'Anxiety' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'mood', label: 'Mood tracking' },
  { id: 'overwhelmed', label: 'Overwhelm' },
  { id: 'wellbeing', label: 'Daily calm' }
];

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OnboardingModal({ isOpen, onClose }: OnboardingModalProps) {
  const [step, setStep] = React.useState(1);
  const [topics, setTopics] = React.useState<string[]>(
    () => storageService.getOnboarding()?.topics || ['stress', 'anxiety']
  );
  const [region, setRegion] = React.useState<string>(() => storageService.getRegion());
  const [contactName, setContactName] = React.useState('');
  const [contactPhone, setContactPhone] = React.useState('');

  React.useEffect(() => {
    if (isOpen) {
      setStep(1);
      setRegion(storageService.getRegion());
    }
  }, [isOpen]);

  function toggleTopic(id: string) {
    setTopics((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  }

  function handleSkip() {
    storageService.setOnboarding({
      ...storageService.getOnboarding(),
      completed: false,
      skipped: true,
      topics
    });
    onClose();
  }

  function handleFinish() {
    storageService.setRegion(region);
    if (contactName.trim() && contactPhone.trim()) {
      panicService.addContact({
        name: contactName.trim(),
        phone: contactPhone.trim(),
        relationship: 'Primary Contact',
        isPrimary: true
      });
    }
    storageService.setOnboarding({
      completed: true,
      skipped: false,
      topics
    });
    onClose();
  }

  return (
    <AriaDialog
      isOpen={isOpen}
      onClose={handleSkip}
      title="Quick Setup (Optional)"
      description={`Step ${step} of 3 — You can skip this anytime and revisit it in Settings.`}
      closeLabel="Skip setup for now"
      maxWidthClass="max-w-[540px]"
      footer={
        <div className="flex w-full items-center justify-between gap-2 flex-wrap">
          <Button variant="ghost" onClick={handleSkip}>
            Skip for now
          </Button>
          <div className="flex items-center gap-2">
            {step > 1 && (
              <Button variant="secondary" onClick={() => setStep(step - 1)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button onClick={() => setStep(step + 1)}>
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button onClick={handleFinish}>
                <Check className="h-4 w-4" aria-hidden="true" />
                Save & Enter
              </Button>
            )}
          </div>
        </div>
      }
    >
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <Badge className="w-fit">Optional focus</Badge>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Pick any topics you care about most. This helps shape your experience without restricting any tools.
          </p>
          <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Self-care goals">
            {GOALS.map((g) => {
              const selected = topics.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleTopic(g.id)}
                  className={[
                    'flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold cursor-pointer transition-colors',
                    selected
                      ? 'bg-[var(--color-primary-wash)] border-[var(--color-primary)] text-[var(--color-primary)]'
                      : 'bg-[var(--bg-surface-low)] border-[var(--border-light)] text-[var(--text-main)] hover:bg-[var(--bg-surface-container)]'
                  ].join(' ')}
                >
                  <span>{g.label}</span>
                  {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-tertiary-wash)] text-[var(--color-tertiary)]"
            >
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[var(--text-main)]">
                Add a trusted contact (optional)
              </h3>
              <p className="text-sm text-[var(--text-muted)] mt-0.5 leading-relaxed">
                Stored only in this browser so you can call, text, or message someone quickly from Crisis Support.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-light)] p-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ob-react-name">Name</Label>
              <Input
                id="ob-react-name"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g., Sister, Partner, Friend"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ob-react-phone">Phone number</Label>
              <Input
                id="ob-react-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Include country code if helpful"
              />
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ob-react-region" className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
              Region for crisis helplines
            </Label>
            <select
              id="ob-react-region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-3.5 text-sm text-[var(--text-main)] focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)]"
            >
              {REGION_LIST.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-[var(--text-muted)]">
              Crisis hotline numbers vary by country. You can change this anytime in Settings or Crisis Support.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-light)] p-4 text-sm text-[var(--text-muted)]">
            <div className="flex items-start gap-2.5">
              <Shield className="h-4 w-4 shrink-0 text-[var(--color-primary)] mt-1" aria-hidden="true" />
              <p>
                <strong className="text-[var(--text-main)]">How your data is stored:</strong>{' '}
                Your mood logs, journal entries, profile, and contacts are stored unencrypted in this browser&apos;s{' '}
                <code>localStorage</code>. You can export or delete them anytime in Settings.
              </p>
            </div>
            <p className="text-xs pl-6">
              If an optional AI API key is configured for Mitra Chat, chat messages (not journal entries) are sent to Google&apos;s Gemini API.
            </p>
          </div>
        </div>
      )}
    </AriaDialog>
  );
}
