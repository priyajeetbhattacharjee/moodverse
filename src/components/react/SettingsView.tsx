import * as React from 'react';
import {
  Download,
  Upload,
  FileSpreadsheet,
  Trash2,
  Shield,
  Lock,
  Globe,
  RotateCcw,
  Check,
  AlertCircle
} from 'lucide-react';
import { storageService } from '../../services/storageService.js';
import { authService } from '../../services/authService.js';
import { REGION_LIST } from '../../services/regionService.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Separator } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { AccessibleSwitch } from '@/components/ui/aria-controls';

interface SettingsViewProps {
  onOpenOnboarding: () => void;
  onConfirm: (opts: {
    title: string;
    description: string;
    confirmLabel?: string;
    destructive?: boolean;
    onConfirm: () => void;
  }) => void;
  onNavigate: (view: string) => void;
}

export function SettingsView({ onOpenOnboarding, onConfirm, onNavigate }: SettingsViewProps) {
  const initialUser = storageService.getUser();
  const initialPrefs = storageService.getPreferences();

  const [name, setName] = React.useState(initialUser?.name || '');
  const [preferredName, setPreferredName] = React.useState(initialUser?.preferredName || '');
  const [ageRange, setAgeRange] = React.useState(initialUser?.ageRange || '25-34');
  const [city, setCity] = React.useState(initialUser?.city || '');
  const [region, setRegion] = React.useState(initialPrefs?.region || 'IN');

  const [lowSensory, setLowSensory] = React.useState(Boolean(initialPrefs?.lowSensory));
  const [soundEnabled, setSoundEnabled] = React.useState(Boolean(initialPrefs?.soundEnabled));
  const [reducedMotion, setReducedMotion] = React.useState(Boolean(initialPrefs?.reducedMotion));

  const [profileFeedback, setProfileFeedback] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [dataFeedback, setDataFeedback] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const hasExternalAiKey = Boolean((import.meta as any).env?.VITE_AI_API_KEY);

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !preferredName.trim()) {
      setProfileFeedback({ type: 'error', text: 'Please enter both your name and preferred greeting name.' });
      return;
    }
    const ok = authService.updateProfile({
      name: name.trim(),
      preferredName: preferredName.trim(),
      ageRange,
      city: city.trim()
    });
    if (ok) {
      storageService.setRegion(region);
      setProfileFeedback({ type: 'success', text: 'Profile and region saved to this browser.' });
    } else {
      setProfileFeedback({ type: 'error', text: 'Could not save changes to browser storage.' });
    }
  }

  function handleLowSensoryChange(val: boolean) {
    setLowSensory(val);
    storageService.setPreferences({ lowSensory: val });
    document.body.classList.toggle('low-sensory', val);
  }

  function handleSoundChange(val: boolean) {
    setSoundEnabled(val);
    storageService.setPreferences({ soundEnabled: val });
  }

  function handleReducedMotionChange(val: boolean) {
    setReducedMotion(val);
    storageService.setPreferences({ reducedMotion: val });
    document.body.classList.toggle('reduced-motion', val);
    document.documentElement.style.scrollBehavior = val ? 'auto' : 'smooth';
  }

  function handleRegionSelect(next: string) {
    setRegion(next);
    storageService.setRegion(next);
    setProfileFeedback({ type: 'success', text: 'Crisis helpline region updated.' });
  }

  function handleExport() {
    try {
      const payload = storageService.exportAllData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `mindcare-export-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDataFeedback({ type: 'success', text: 'Download started: mindcare-export JSON file.' });
    } catch {
      setDataFeedback({ type: 'error', text: 'Export failed in this browser. Try checking download permissions.' });
    }
  }

  function handleExportCsv() {
    setDataFeedback(null);
    try {
      const entries = storageService.getMoodHistory();
      const csv = storageService.exportMoodHistoryCsv(entries);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `mindcare-mood-history-${stamp}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDataFeedback({
        type: 'success',
        text: `Download started: CSV with ${entries.length} mood check-in${entries.length === 1 ? '' : 's'}.`
      });
    } catch {
      setDataFeedback({ type: 'error', text: 'CSV export failed in this browser.' });
    }
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    setDataFeedback(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const check = storageService.validateImportPayload(parsed);
      if (!check.valid) {
        setDataFeedback({ type: 'error', text: check.error });
        return;
      }

      onConfirm({
        title: 'Import MindCare JSON backup?',
        description: `Found ${check.summary.moodCount} mood check-in(s), ${check.summary.journalCount} journal entry/entries, and ${check.summary.contactCount} contact(s). Importing replaces matching local data in this browser.`,
        confirmLabel: 'Import backup',
        destructive: false,
        onConfirm: () => {
          const ok = storageService.applyImportPayload(check.data);
          if (ok) {
            const nextUser = storageService.getUser();
            const nextPrefs = storageService.getPreferences();
            setName(nextUser?.name || '');
            setPreferredName(nextUser?.preferredName || '');
            setAgeRange(nextUser?.ageRange || '25-34');
            setCity(nextUser?.city || '');
            setRegion(nextPrefs?.region || 'IN');
            setLowSensory(Boolean(nextPrefs?.lowSensory));
            setSoundEnabled(Boolean(nextPrefs?.soundEnabled));
            setReducedMotion(Boolean(nextPrefs?.reducedMotion));
            setDataFeedback({ type: 'success', text: 'Backup imported into browser localStorage.' });
          } else {
            setDataFeedback({ type: 'error', text: 'Import could not be saved to browser storage.' });
          }
        }
      });
    } catch {
      setDataFeedback({ type: 'error', text: 'Could not read that file. Please choose a valid JSON export.' });
    }
  }

  function handleResetAll() {
    onConfirm({
      title: 'Delete all local MindCare data?',
      description:
        'This removes your profile, mood history, journal entries, chat history, and saved contacts from this browser. Export a backup first if you want to keep a copy.',
      confirmLabel: 'Delete local data',
      destructive: true,
      onConfirm: () => {
        const cleared = storageService.clearAllData();
        if (cleared) {
          window.location.hash = '#signup';
          window.location.reload();
        } else {
          setDataFeedback({ type: 'error', text: 'Could not clear browser storage.' });
        }
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge>Preferences & Privacy</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-main)] mt-2">
          Settings
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] mt-1">
          Adjust your profile, sensory comfort, crisis hotline region, and browser data controls.
        </p>
      </div>

      {/* Profile & Region */}
      <Card>
        <CardHeader>
          <CardTitle>Profile & helpline region</CardTitle>
          <CardDescription>
            Your region determines which emergency numbers and helplines appear in Crisis Support.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="settings-name">Full name or alias</Label>
                <Input
                  id="settings-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="settings-pref-name">Preferred greeting name</Label>
                <Input
                  id="settings-pref-name"
                  value={preferredName}
                  onChange={(e) => setPreferredName(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="settings-region" className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                  Crisis support region
                </Label>
                <select
                  id="settings-region"
                  value={region}
                  onChange={(e) => handleRegionSelect(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-3.5 text-sm text-[var(--text-main)] focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)]"
                >
                  {REGION_LIST.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="settings-age">Age range (optional)</Label>
                <select
                  id="settings-age"
                  value={ageRange}
                  onChange={(e) => setAgeRange(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-3.5 text-sm text-[var(--text-main)] focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)]"
                >
                  <option value="18-24">18–24 years</option>
                  <option value="25-34">25–34 years</option>
                  <option value="35-44">35–44 years</option>
                  <option value="45+">45+ years</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="settings-city">City (optional)</Label>
                <Input
                  id="settings-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Optional city or area"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {profileFeedback ? (
                <p
                  role={profileFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`inline-flex items-center gap-1.5 text-sm font-medium ${
                    profileFeedback.type === 'error'
                      ? 'text-[var(--color-tertiary)]'
                      : 'text-[var(--color-primary)]'
                  }`}
                >
                  {profileFeedback.type === 'error' ? (
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  )}
                  {profileFeedback.text}
                </p>
              ) : (
                <span />
              )}
              <Button type="submit">Save profile</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Sensory Preferences with React Aria Switch */}
      <Card>
        <CardHeader>
          <CardTitle>Sensory & motion controls</CardTitle>
          <CardDescription>
            Customize animations, visual density, and gentle audio cues.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col">
          <AccessibleSwitch
            isSelected={lowSensory}
            onChange={handleLowSensoryChange}
            label="Low sensory mode"
            description="Removes background aura glows and softens shadows to reduce visual noise."
          />
          <Separator />
          <AccessibleSwitch
            isSelected={soundEnabled}
            onChange={handleSoundChange}
            label="Gentle audio chimes"
            description="Plays soft tones during breathing phase transitions and calming activities."
          />
          <Separator />
          <AccessibleSwitch
            isSelected={reducedMotion}
            onChange={handleReducedMotionChange}
            label="Reduced motion"
            description="Disables smooth transitions and pauses continuous canvas animations. System reduced-motion settings are also honored automatically."
          />
        </CardContent>
      </Card>

      {/* Honest Privacy & Data Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="inline-flex items-center gap-2">
            <Shield className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
            Privacy, storage & data controls
          </CardTitle>
          <CardDescription>
            Plain-language summary of what this app actually stores and sends.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ul className="flex flex-col gap-2 text-sm text-[var(--text-muted)] list-disc pl-5 leading-relaxed">
            <li>
              <strong className="text-[var(--text-main)]">Storage location:</strong> Profile details, mood check-ins, journal entries, chat history, and saved contacts are stored in this browser&apos;s <code>localStorage</code> as unencrypted JSON. There is no cloud database or account server in this build.
            </li>
            <li>
              <strong className="text-[var(--text-main)]">Security claims:</strong> MindCare does <em>not</em> currently provide AES encryption, zero-knowledge authentication, or HIPAA compliance. Avoid storing highly sensitive secrets on a shared device.
            </li>
            <li>
              <strong className="text-[var(--text-main)]">AI / Mitra Chat:</strong>{' '}
              {hasExternalAiKey
                ? 'An AI API key (VITE_AI_API_KEY) is configured in this build. Messages you type in Mitra Chat are sent to the Google Gemini API from the browser. Journal entries and mood logs are not sent.'
                : 'No external AI key is configured in this build. Mitra replies using a local, on-device keyword matcher, and chat messages stay in browser localStorage.'}
            </li>
            <li>
              <strong className="text-[var(--text-main)]">Offline behavior:</strong> While this tab is open, mood check-ins, journal entries, breathing, and calm activities save directly in browser storage without a connection. Full offline app-shell caching (service worker / PWA install) is not enabled in this build.
            </li>
            <li>
              <strong className="text-[var(--text-main)]">Location access:</strong> Location is only requested when you explicitly click &ldquo;Attach location&rdquo; inside Crisis Support. It is not tracked in the background.
            </li>
          </ul>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--text-main)]">Export your data</div>
              <div className="text-xs text-[var(--text-muted)]">
                Download a full JSON backup or a spreadsheet-friendly CSV of your mood history.
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleExportCsv}>
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                Export CSV
              </Button>
              <Button variant="secondary" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Export JSON
              </Button>
            </div>
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--text-main)]">Import JSON backup</div>
              <div className="text-xs text-[var(--text-muted)]">
                Restore a previously exported MindCare JSON file into this browser.
              </div>
            </div>
            <div>
              <label htmlFor="settings-import-file" className="sr-only">
                Choose MindCare JSON backup file to import
              </label>
              <input
                ref={fileInputRef}
                id="settings-import-file"
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={handleImportFile}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Import JSON
              </Button>
            </div>
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--text-main)]">Replay optional setup</div>
              <div className="text-xs text-[var(--text-muted)]">
                Revisit goals, trusted contact setup, and region selection.
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={onOpenOnboarding}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Open setup
            </Button>
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--text-main)]">Switch profile</div>
              <div className="text-xs text-[var(--text-muted)]">
                Return to the local entry screen (this does not lock browser storage).
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await authService.signOut();
                onNavigate('login');
              }}
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              Return to entry screen
            </Button>
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--color-tertiary)]">Delete all local data</div>
              <div className="text-xs text-[var(--text-muted)]">
                Clears all MindCare keys stored in this browser.
              </div>
            </div>
            <Button variant="destructive" size="sm" onClick={handleResetAll}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete local data
            </Button>
          </div>

          {dataFeedback && (
            <p
              role={dataFeedback.type === 'error' ? 'alert' : 'status'}
              className={`text-xs font-medium ${
                dataFeedback.type === 'error'
                  ? 'text-[var(--color-tertiary)]'
                  : 'text-[var(--color-primary)]'
              }`}
            >
              {dataFeedback.text}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
