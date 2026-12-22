import * as React from 'react';
import { RadioGroup, Radio, Label as AriaLabel } from 'react-aria-components';
import {
  Wind,
  NotebookPen,
  Gamepad2,
  MessageCircle,
  ArrowRight,
  Phone,
  Shield,
  Heart,
  Compass,
  ExternalLink,
  Check,
  AlertCircle,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Plus,
  X
} from 'lucide-react';
import {
  moodService,
  ENERGY_OPTIONS,
  SLEEP_OPTIONS,
  CHECKIN_CONTEXT_TAGS,
  WHAT_HELPED_OPTIONS
} from '../../services/moodService.js';
import { storageService } from '../../services/storageService.js';
import { getRegionConfig } from '../../services/regionService.js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input, Label, Textarea } from '@/components/ui/input';
import { MoodIcon } from './MoodIcon';

interface DashboardViewProps {
  onNavigate: (view: string, params?: Record<string, string>) => void;
  onOpenPanic: () => void;
}

export function DashboardView({ onNavigate, onOpenPanic }: DashboardViewProps) {
  const [moodId, setMoodId] = React.useState<string>(() => moodService.getCurrentMoodId());
  const [lastEntryId, setLastEntryId] = React.useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [regionCode, setRegionCode] = React.useState<string>(() => storageService.getRegion());

  // Optional check-in context
  const [showContext, setShowContext] = React.useState(false);
  const [energy, setEnergy] = React.useState('');
  const [sleep, setSleep] = React.useState('');
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);
  const [customTag, setCustomTag] = React.useState('');
  const [note, setNote] = React.useState('');
  const [contextStatus, setContextStatus] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Optional "What helped?" reflection
  const [showWhatHelped, setShowWhatHelped] = React.useState(false);
  const [helpedItems, setHelpedItems] = React.useState<string[]>([]);
  const [helpedNote, setHelpedNote] = React.useState('');
  const [helpedStatus, setHelpedStatus] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const user = storageService.getUser();
  const onboarding = storageService.getOnboarding();
  const allMoods = moodService.getAllMoods();
  const currentMood = moodService.getMood(moodId);
  const region = getRegionConfig(regionCode);

  React.useEffect(() => {
    const onMoodChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.moodId) setMoodId(detail.moodId);
      if (detail?.entry?.id) setLastEntryId(detail.entry.id);
    };
    const onStorageUpdate = () => {
      setRegionCode(storageService.getRegion());
    };
    window.addEventListener('mindcare:mood_change', onMoodChange);
    window.addEventListener('mindcare:storage_update', onStorageUpdate);
    return () => {
      window.removeEventListener('mindcare:mood_change', onMoodChange);
      window.removeEventListener('mindcare:storage_update', onStorageUpdate);
    };
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = user?.preferredName || 'Friend';

  function handleMoodChange(nextMoodId: string) {
    setMoodId(nextMoodId);
    const updated = moodService.setMood(nextMoodId, note, {
      energy,
      sleep,
      tags: selectedTags,
      whatHelped: helpedItems,
      whatHelpedNote: helpedNote
    });

    if (updated.saved) {
      setLastEntryId(updated.entryId);
      setSaveFeedback({
        type: 'success',
        text: `Checked in as ${updated.label}. Saved locally.`
      });
      setContextStatus(null);
      setHelpedStatus(null);
      setShowWhatHelped(true);
    } else {
      setSaveFeedback({
        type: 'error',
        text: 'Could not save check-in to browser storage.'
      });
    }
  }

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function handleAddCustomTag() {
    const clean = customTag.trim();
    if (!clean) return;
    if (!selectedTags.includes(clean)) {
      setSelectedTags((prev) => [...prev, clean].slice(0, 10));
    }
    setCustomTag('');
  }

  function handleSaveContext(e: React.FormEvent) {
    e.preventDefault();
    setContextStatus(null);

    if (lastEntryId) {
      const ok = moodService.updateMoodEntry(lastEntryId, {
        energy,
        sleep,
        tags: selectedTags,
        note
      });
      if (ok) {
        setContextStatus({ type: 'success', text: 'Context saved to your check-in.' });
      } else {
        setContextStatus({ type: 'error', text: 'Could not update your check-in in browser storage.' });
      }
      return;
    }

    // No check-in in this session yet — log a fresh check-in with the chosen mood + context
    const saved = moodService.setMood(moodId, note, {
      energy,
      sleep,
      tags: selectedTags
    });
    if (saved.saved) {
      setLastEntryId(saved.entryId);
      setContextStatus({ type: 'success', text: 'Check-in with context saved locally.' });
      setShowWhatHelped(true);
    } else {
      setContextStatus({ type: 'error', text: 'Could not save check-in to browser storage.' });
    }
  }

  function toggleHelped(option: string) {
    setHelpedItems((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  }

  function handleSaveWhatHelped() {
    setHelpedStatus(null);
    if (!lastEntryId) {
      const saved = moodService.setMood(moodId, note, {
        energy,
        sleep,
        tags: selectedTags,
        whatHelped: helpedItems,
        whatHelpedNote: helpedNote
      });
      if (saved.saved) {
        setLastEntryId(saved.entryId);
        setHelpedStatus({ type: 'success', text: 'Reflection saved to your check-in.' });
      } else {
        setHelpedStatus({ type: 'error', text: 'Could not save reflection in browser storage.' });
      }
      return;
    }

    const ok = moodService.updateMoodEntry(lastEntryId, {
      whatHelped: helpedItems,
      whatHelpedNote: helpedNote
    });
    if (ok) {
      setHelpedStatus({ type: 'success', text: 'Reflection saved to your check-in.' });
    } else {
      setHelpedStatus({ type: 'error', text: 'Could not save reflection in browser storage.' });
    }
  }

  const contextSummaryCount =
    (energy ? 1 : 0) + (sleep ? 1 : 0) + selectedTags.length + (note.trim() ? 1 : 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Compact single greeting + primary Mood Check-In */}
      <Card className="relative overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-main)]">
                {greeting}, {name}.
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-muted)] mt-1">
                Tap a mood below to check in. Add context only if it helps.
              </p>
            </div>
            {onboarding?.skipped && !onboarding?.completed && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.dispatchEvent(new CustomEvent('mindcare:open_onboarding'))}
              >
                Finish optional setup
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <RadioGroup
            value={moodId}
            onChange={handleMoodChange}
            className="flex flex-col gap-3"
          >
            <AriaLabel className="text-sm font-semibold text-[var(--text-main)]">
              How are you feeling right now?
            </AriaLabel>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {allMoods.map((m) => (
                <Radio
                  key={m.id}
                  value={m.id}
                  className={[
                    'group flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-center cursor-pointer transition-colors outline-none',
                    'bg-[var(--bg-surface-low)] border-[var(--border-light)] text-[var(--text-main)]',
                    'data-[hovered]:bg-[var(--bg-surface-container)]',
                    'data-[selected]:bg-[var(--color-primary-wash)] data-[selected]:border-[var(--color-primary)]',
                    'data-[focus-visible]:outline-3 data-[focus-visible]:outline-[var(--border-focus)] data-[focus-visible]:outline-offset-2'
                  ].join(' ')}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--color-primary)] shadow-xs group-data-[selected]:bg-[var(--color-primary)] group-data-[selected]:text-[var(--color-on-primary)] transition-colors"
                  >
                    <MoodIcon moodId={m.id} className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold">{m.label}</span>
                  <span className="text-xs text-[var(--text-subtle)] leading-tight">
                    {m.sublabel.split('&')[0].trim()}
                  </span>
                </Radio>
              ))}
            </div>
          </RadioGroup>

          <div
            role={saveFeedback?.type === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-light)] px-4 py-3 text-sm"
          >
            <span className="text-[var(--text-muted)]">
              <strong className="text-[var(--text-main)]">Current check-in: {currentMood.label}.</strong>{' '}
              {currentMood.message}
            </span>
            <div className="flex items-center gap-3">
              {saveFeedback && (
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    saveFeedback.type === 'error'
                      ? 'text-[var(--color-tertiary)]'
                      : 'text-[var(--color-primary)]'
                  }`}
                >
                  {saveFeedback.type === 'error' ? (
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {saveFeedback.type === 'error' ? 'Save failed' : 'Saved locally'}
                </span>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-expanded={showContext}
                aria-controls="checkin-context-panel"
                onClick={() => setShowContext((prev) => !prev)}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {showContext
                    ? 'Hide context'
                    : contextSummaryCount > 0
                    ? `Edit context (${contextSummaryCount})`
                    : 'Add context'}
                </span>
                {showContext ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </Button>
            </div>
          </div>

          {/* Optional context panel: Energy, Sleep, Tags, Note */}
          {showContext && (
            <form
              id="checkin-context-panel"
              onSubmit={handleSaveContext}
              className="rounded-2xl border border-[var(--border-light)] bg-[var(--bg-surface)] p-4 sm:p-5 flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <fieldset className="border-0 p-0 flex flex-col gap-1.5">
                  <legend className="text-xs font-semibold text-[var(--text-main)] mb-1">
                    Energy level (optional)
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {ENERGY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={energy === opt.id}
                        onClick={() => setEnergy((prev) => (prev === opt.id ? '' : opt.id))}
                        className={[
                          'rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
                          energy === opt.id
                            ? 'bg-[var(--color-primary-wash)] border-[var(--color-primary)] text-[var(--color-primary)]'
                            : 'bg-[var(--bg-surface-low)] border-[var(--border-light)] text-[var(--text-main)] hover:bg-[var(--bg-surface-container)]'
                        ].join(' ')}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="border-0 p-0 flex flex-col gap-1.5">
                  <legend className="text-xs font-semibold text-[var(--text-main)] mb-1">
                    Sleep last night (optional)
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {SLEEP_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={sleep === opt.id}
                        onClick={() => setSleep((prev) => (prev === opt.id ? '' : opt.id))}
                        className={[
                          'rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
                          sleep === opt.id
                            ? 'bg-[var(--color-primary-wash)] border-[var(--color-primary)] text-[var(--color-primary)]'
                            : 'bg-[var(--bg-surface-low)] border-[var(--border-light)] text-[var(--text-main)] hover:bg-[var(--bg-surface-container)]'
                        ].join(' ')}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>

              <fieldset className="border-0 p-0 flex flex-col gap-2">
                <legend className="text-xs font-semibold text-[var(--text-main)]">
                  Context tags (optional)
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  {[...new Set([...CHECKIN_CONTEXT_TAGS, ...selectedTags])].map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleTag(tag)}
                        className={[
                          'rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition-colors',
                          active
                            ? 'bg-[var(--color-primary-wash)] border-[var(--color-primary)] text-[var(--color-primary)] font-semibold'
                            : 'bg-[var(--bg-surface-low)] border-[var(--border-light)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                        ].join(' ')}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 max-w-sm mt-1">
                  <Label htmlFor="checkin-custom-tag" className="sr-only">
                    Add custom context tag
                  </Label>
                  <Input
                    id="checkin-custom-tag"
                    value={customTag}
                    onChange={(e) => setCustomTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomTag();
                      }
                    }}
                    placeholder="Add custom tag..."
                    className="h-9 text-xs"
                  />
                  <Button type="button" variant="secondary" size="sm" onClick={handleAddCustomTag}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add
                  </Button>
                </div>
              </fieldset>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="checkin-note" className="text-xs">
                  Short note (optional)
                </Label>
                <Textarea
                  id="checkin-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Anything contributing to how you feel right now?"
                  className="min-h-[72px] text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  role={contextStatus?.type === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                  className={`text-xs font-semibold ${
                    contextStatus?.type === 'error'
                      ? 'text-[var(--color-tertiary)]'
                      : 'text-[var(--color-primary)]'
                  }`}
                >
                  {contextStatus?.text || 'Optional details stay in this browser only.'}
                </span>
                <Button type="submit" size="sm">
                  Save check-in details
                </Button>
              </div>
            </form>
          )}

          {/* Optional, non-judgmental "What helped?" reflection after check-in */}
          {showWhatHelped && (
            <div
              role="region"
              aria-labelledby="what-helped-heading"
              className="rounded-2xl border border-[var(--color-primary-container)] bg-[var(--color-primary-wash)] p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="what-helped-heading" className="text-sm font-bold text-[var(--color-primary)]">
                    Optional reflection: What helped?
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Skip this anytime — noticing small things can help you see your own patterns later.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Dismiss what helped reflection"
                  onClick={() => setShowWhatHelped(false)}
                  className="h-8 w-8 p-0 rounded-full"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Things that helped">
                {WHAT_HELPED_OPTIONS.map((item) => {
                  const active = helpedItems.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleHelped(item)}
                      className={[
                        'rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition-colors',
                        active
                          ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-[var(--color-on-primary)]'
                          : 'bg-white border-[var(--border-light)] text-[var(--text-main)] hover:bg-[var(--bg-surface-low)]'
                      ].join(' ')}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Label htmlFor="what-helped-note" className="sr-only">
                  Optional note about what helped
                </Label>
                <Input
                  id="what-helped-note"
                  value={helpedNote}
                  onChange={(e) => setHelpedNote(e.target.value)}
                  placeholder="Optional short note (e.g., stepped outside for 5 minutes)"
                  className="h-9 flex-1 min-w-[200px] bg-white text-xs"
                />
                <Button type="button" size="sm" onClick={handleSaveWhatHelped}>
                  Save reflection
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowWhatHelped(false)}
                >
                  Skip
                </Button>
              </div>

              {helpedStatus && (
                <p
                  role={helpedStatus.type === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                  className={`text-xs font-semibold ${
                    helpedStatus.type === 'error'
                      ? 'text-[var(--color-tertiary)]'
                      : 'text-[var(--color-primary)]'
                  }`}
                >
                  {helpedStatus.text}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Focused Next Steps (3 relevant options) */}
      <section aria-labelledby="next-steps-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="next-steps-heading" className="text-xl font-bold text-[var(--text-main)]">
              Suggested next steps
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Three gentle options matched to your {currentMood.label.toLowerCase()} check-in.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('chat', { mood: currentMood.id })}
            className="text-[var(--color-primary)]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Optional: Talk to Mitra
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 1. Breathing */}
          <Card className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-wash)] text-[var(--color-primary)]">
                  <Wind className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge>{currentMood.recommendedBreathing.duration}</Badge>
              </div>
              <CardTitle>{currentMood.recommendedBreathing.name}</CardTitle>
              <CardDescription>{currentMood.recommendedBreathing.benefit}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button
                className="w-full justify-between"
                onClick={() =>
                  onNavigate('breathe', { technique: currentMood.recommendedBreathing.id })
                }
              >
                <span>Start breathing</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>

          {/* 2. Journal */}
          <Card className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-wash)] text-[var(--color-primary)]">
                  <NotebookPen className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="outline">Journal</Badge>
              </div>
              <CardTitle>Short reflection</CardTitle>
              <CardDescription>&ldquo;{currentMood.recommendedJournalPrompt}&rdquo;</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button
                variant="secondary"
                className="w-full justify-between"
                onClick={() => onNavigate('journal')}
              >
                <span>Open journal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>

          {/* 3. Calm Activity */}
          <Card className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-secondary-wash)] text-[var(--color-secondary)]">
                  <Gamepad2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="secondary">{currentMood.recommendedActivity.type}</Badge>
              </div>
              <CardTitle>{currentMood.recommendedActivity.name}</CardTitle>
              <CardDescription>{currentMood.recommendedActivity.desc}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button
                variant="secondary"
                className="w-full justify-between"
                onClick={() =>
                  onNavigate('games', { game: currentMood.recommendedActivity.id })
                }
              >
                <span>Open activity</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Separate, Visually Distinct Crisis Support Section */}
      <section aria-labelledby="crisis-support-heading">
        <Card className="border-[rgba(145,62,71,0.35)] bg-[var(--color-tertiary-wash)]">
          <CardContent className="p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3 max-w-2xl">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-tertiary-container)] text-[var(--color-tertiary)]"
                >
                  <Heart className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="crisis-support-heading"
                    className="text-lg font-bold text-[var(--color-tertiary)]"
                  >
                    Need immediate or crisis support?
                  </h2>
                  <p className="text-sm text-[var(--text-main)] mt-1 leading-relaxed">
                    Separate from daily wellness tools: reach your trusted contacts, open 5-4-3-2-1 grounding, or view crisis helplines for{' '}
                    <strong>{region.name}</strong>. Numbers vary by country and may not apply outside {region.name}.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="destructive" onClick={onOpenPanic}>
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Crisis Support</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onNavigate('breathe', { tab: 'grounding' })}
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>5-4-3-2-1 Grounding</span>
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[rgba(145,62,71,0.18)] text-xs text-[var(--text-main)]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {region.emergencyNumber ? (
                  <span>
                    <strong>{region.emergencyLabel}:</strong>{' '}
                    <a
                      href={`tel:${region.emergencyNumber}`}
                      className="font-bold underline text-[var(--color-tertiary)]"
                    >
                      {region.emergencyNumber}
                    </a>
                  </span>
                ) : (
                  <span>
                    <strong>International:</strong>{' '}
                    <a
                      href="https://findahelpline.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold underline text-[var(--color-tertiary)]"
                    >
                      findahelpline.com
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </span>
                )}
                {region.primaryHelpline.telUrl && (
                  <span>
                    <strong>{region.primaryHelpline.name}:</strong>{' '}
                    <a
                      href={region.primaryHelpline.telUrl}
                      className="font-bold underline text-[var(--color-primary)]"
                    >
                      {region.primaryHelpline.number}
                    </a>
                  </span>
                )}
              </div>
              <Button
                variant="link"
                size="sm"
                className="text-xs text-[var(--color-tertiary)]"
                onClick={() => onNavigate('settings')}
              >
                Change region
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Non-diagnostic & privacy clarity footer note */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-4 py-3 text-xs text-[var(--text-muted)] leading-relaxed">
        <Shield className="h-4 w-4 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
        <p>
          <strong className="text-[var(--text-main)]">Self-care tool only:</strong> MindCare does not diagnose conditions, guarantee safety, or replace professional medical or mental health care. Mood check-ins and journal entries are stored unencrypted in this browser&apos;s local storage.
        </p>
      </div>
    </div>
  );
}
