import * as React from 'react';
import { Leaf, ArrowRight, Shield, Phone, Globe, ExternalLink, AlertCircle } from 'lucide-react';
import { authService } from '../../services/authService.js';
import { storageService } from '../../services/storageService.js';
import { moodService } from '../../services/moodService.js';
import { getRegionConfig, REGION_LIST } from '../../services/regionService.js';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/aria-controls';
import { MoodIcon } from './MoodIcon';

interface LoginViewProps {
  initialMode?: 'signup' | 'signin';
  onSuccess: () => void;
}

export function LoginView({ initialMode = 'signup', onSuccess }: LoginViewProps) {
  const [mode, setMode] = React.useState<'signup' | 'signin'>(initialMode);
  const [name, setName] = React.useState('');
  const [region, setRegion] = React.useState(() => storageService.getRegion());
  const [mood, setMood] = React.useState('calm');
  const [handle, setHandle] = React.useState('');
  const [error, setError] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  const regionConfig = getRegionConfig(region);
  const quickMoods = ['calm', 'anxious', 'stressed', 'sad', 'overwhelmed', 'happy'].map((id) =>
    moodService.getMood(id)
  );

  function handleRegionChange(code: string) {
    setRegion(code);
    storageService.setRegion(code);
  }

  async function handleStartProfile(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a name or nickname to continue, or use Try Demo below.');
      return;
    }
    setSubmitting(true);
    try {
      storageService.setRegion(region);
      const result = await authService.signUp({
        name: trimmed,
        preferredName: trimmed.split(' ')[0],
        email: `${trimmed.toLowerCase().replace(/[^a-z0-9]/g, '') || 'member'}@local.mindcare`,
        city: '',
        initialMood: mood
      });
      if (!result.success) {
        setError(result.error || 'Could not save your local profile in this browser.');
        return;
      }
      onSuccess();
    } catch {
      setError('Could not save your local profile in this browser.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReturningProfile(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const trimmed = handle.trim();
    if (!trimmed) {
      setError('Enter your name or nickname to reopen your local session.');
      return;
    }
    setSubmitting(true);
    try {
      await authService.signIn({ email: trimmed, password: '' });
      onSuccess();
    } catch {
      setError('Could not reopen the local profile.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleDemoEntry() {
    storageService.setRegion(region);
    authService.loginAsDemo('Rahul Sharma', 'Rahul', 'Bengaluru');
    onSuccess();
  }

  return (
    <div className="login-portal-wrapper">
      <div className="login-orb login-orb-1" aria-hidden="true" />
      <div className="login-orb login-orb-2" aria-hidden="true" />

      <header className="login-header">
        <div className="login-brand">
          <div className="brand-icon-wrap" style={{ width: 38, height: 38, borderRadius: '9999px' }}>
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[var(--color-primary)]">
            MindCare
          </span>
        </div>
      </header>

      <main className="login-main" id="view-content">
        <Card className="w-full overflow-hidden">
          <div className="login-card-accent-bar" aria-hidden="true" />
          <CardContent className="p-5 sm:p-6 flex flex-col gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-main)]">
                Your quiet space for self-care
              </h1>
              <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                Start with a local profile stored only in this browser. No account server, password, or email verification is needed.
              </p>
            </div>

            <Tabs
              selectedKey={mode}
              onSelectionChange={(k) => {
                setMode(k === 'signin' ? 'signin' : 'signup');
                setError('');
              }}
            >
              <TabList aria-label="Choose profile option" className="w-full">
                <Tab id="signup" className="flex-1">New profile</Tab>
                <Tab id="signin" className="flex-1">Returning</Tab>
              </TabList>

              <TabPanel id="signup">
                <form onSubmit={handleStartProfile} className="flex flex-col gap-4 mt-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="entry-name">What should we call you?</Label>
                    <Input
                      id="entry-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="First name or nickname"
                      autoComplete="given-name"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="entry-region" className="inline-flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                      Region for crisis helplines
                    </Label>
                    <select
                      id="entry-region"
                      value={region}
                      onChange={(e) => handleRegionChange(e.target.value)}
                      className="flex h-11 w-full rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-3.5 text-sm text-[var(--text-main)]"
                    >
                      {REGION_LIST.map((r) => (
                        <option key={r.code} value={r.code}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <fieldset className="flex flex-col gap-2 border-0 p-0">
                    <legend className="text-sm font-semibold text-[var(--text-main)] mb-1">
                      Starting check-in (optional)
                    </legend>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {quickMoods.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          aria-pressed={mood === m.id}
                          onClick={() => setMood(m.id)}
                          className={[
                            'inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors',
                            mood === m.id
                              ? 'bg-[var(--color-primary-wash)] border-[var(--color-primary)] text-[var(--color-primary)]'
                              : 'bg-[var(--bg-surface-low)] border-[var(--border-light)] text-[var(--text-main)] hover:bg-[var(--bg-surface-container)]'
                          ].join(' ')}
                        >
                          <MoodIcon moodId={m.id} className="h-3.5 w-3.5" />
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {error && (
                    <p role="alert" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-tertiary)]">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {error}
                    </p>
                  )}

                  <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                    <span>{submitting ? 'Opening...' : 'Continue to MindCare'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </form>
              </TabPanel>

              <TabPanel id="signin">
                <form onSubmit={handleReturningProfile} className="flex flex-col gap-4 mt-2">
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Because MindCare stores data in this browser&apos;s local storage, enter a nickname to reopen your local session. There is no cloud password login in this version.
                  </p>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="entry-handle">Name or nickname</Label>
                    <Input
                      id="entry-handle"
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      placeholder="e.g., Rahul or Priya"
                      required
                    />
                  </div>
                  {error && (
                    <p role="alert" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-tertiary)]">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {error}
                    </p>
                  )}
                  <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                    <span>{submitting ? 'Opening...' : 'Open local session'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </form>
              </TabPanel>
            </Tabs>

            <div className="login-divider">
              <div className="divider-line" />
              <span className="divider-text">or try instantly</span>
              <div className="divider-line" />
            </div>

            <Button variant="outline" className="w-full" onClick={handleDemoEntry}>
              Try demo profile (Rahul Sharma)
            </Button>
          </CardContent>
        </Card>

        {/* Honest Storage Note */}
        <div className="flex items-start gap-2 text-xs text-[var(--text-muted)] px-2 leading-relaxed">
          <Shield className="h-4 w-4 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
          <p>
            <strong>Storage note:</strong> This build stores entries as unencrypted JSON in your browser&apos;s <code>localStorage</code>. It is not encrypted enclave storage or HIPAA-certified. Export or delete data anytime in Settings.
          </p>
        </div>

        {/* Region-Aware Crisis Box */}
        <div className="login-crisis-box w-full">
          <div className="flex items-start gap-3">
            <div className="login-crisis-icon" aria-hidden="true">
              <Phone className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--text-main)]">
                Crisis support ({regionConfig.name})
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                {regionConfig.emergencyNumber
                  ? `Emergency: ${regionConfig.emergencyNumber} • ${regionConfig.primaryHelpline.name}: ${regionConfig.primaryHelpline.number}. Available in ${regionConfig.name} only.`
                  : 'Crisis numbers vary by country. Visit findahelpline.com to find free support where you are.'}
              </p>
            </div>
          </div>

          {regionConfig.emergencyNumber ? (
            <a
              href={`tel:${regionConfig.emergencyNumber}`}
              className="inline-flex h-8 shrink-0 items-center rounded-full border border-[var(--border-light)] bg-white px-3 text-xs font-semibold text-[var(--color-tertiary)] no-underline hover:bg-[var(--bg-surface-low)]"
            >
              Call {regionConfig.emergencyNumber}
            </a>
          ) : (
            <a
              href="https://findahelpline.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-[var(--border-light)] bg-white px-3 text-xs font-semibold text-[var(--color-tertiary)] no-underline hover:bg-[var(--bg-surface-low)]"
            >
              Directory
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </main>
    </div>
  );
}
