import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { DashboardView } from '@/components/react/DashboardView';
import { MoodHistoryView } from '@/components/react/MoodHistoryView';
import { SettingsView } from '@/components/react/SettingsView';
import { LoginView } from '@/components/react/LoginView';
import { OnboardingModal } from '@/components/react/OnboardingModal';
import { PanicSupportModal } from '@/components/react/PanicSupportModal';
import { QuickMoodModal } from '@/components/react/QuickMoodModal';
import { ConfirmDialog, type ConfirmDialogState } from '@/components/react/ConfirmDialog';
import { storageService } from '../services/storageService.js';
import { authService } from '../services/authService.js';

let pageRoot: Root | null = null;
let pageContainerRef: HTMLElement | null = null;
let modalsRoot: Root | null = null;

function unmountPageIfNeeded(container: HTMLElement) {
  if (pageRoot && pageContainerRef === container) {
    return pageRoot;
  }
  if (pageRoot) {
    pageRoot.unmount();
    pageRoot = null;
  }
  pageContainerRef = container;
  pageRoot = createRoot(container);
  return pageRoot;
}

export function unmountReactPage() {
  if (pageRoot) {
    pageRoot.unmount();
    pageRoot = null;
    pageContainerRef = null;
  }
}

export function mountDashboard(
  container: HTMLElement,
  onNavigate: (view: string, params?: Record<string, string>) => void,
  onOpenPanic: () => void
) {
  const root = unmountPageIfNeeded(container);
  root.render(<DashboardView onNavigate={onNavigate} onOpenPanic={onOpenPanic} />);
}

export function mountMoodHistory(
  container: HTMLElement,
  onNavigate: (view: string) => void
) {
  const root = unmountPageIfNeeded(container);
  root.render(<MoodHistoryView onNavigate={onNavigate} />);
}

export function mountSettings(
  container: HTMLElement,
  onNavigate: (view: string) => void
) {
  const root = unmountPageIfNeeded(container);
  root.render(
    <SettingsView
      onNavigate={onNavigate}
      onOpenOnboarding={() => window.dispatchEvent(new CustomEvent('mindcare:open_onboarding'))}
      onConfirm={(opts) => window.dispatchEvent(new CustomEvent('mindcare:confirm', { detail: opts }))}
    />
  );
}

export function mountLogin(
  container: HTMLElement,
  initialMode: 'signup' | 'signin',
  onSuccess: () => void
) {
  const root = unmountPageIfNeeded(container);
  root.render(<LoginView initialMode={initialMode} onSuccess={onSuccess} />);
}

function shouldAutoOpenOnboarding() {
  if (!authService.isAuthenticated()) return false;
  const ob = storageService.getOnboarding();
  return !ob?.completed && !ob?.skipped;
}

function GlobalModalsHost({ onNavigate }: { onNavigate: (view: string, params?: Record<string, string>) => void }) {
  const [panicOpen, setPanicOpen] = React.useState(false);
  const [moodOpen, setMoodOpen] = React.useState(false);
  const [onboardingOpen, setOnboardingOpen] = React.useState(() => shouldAutoOpenOnboarding());
  const [confirmState, setConfirmState] = React.useState<ConfirmDialogState>({
    isOpen: false,
    title: '',
    description: ''
  });

  React.useEffect(() => {
    const openPanic = () => setPanicOpen(true);
    const openMood = () => setMoodOpen(true);
    const openOnboarding = () => setOnboardingOpen(true);
    const onAuthChange = (e: Event) => {
      const user = (e as CustomEvent).detail?.user;
      if (user?.isLoggedIn && shouldAutoOpenOnboarding()) {
        setOnboardingOpen(true);
      } else if (!user?.isLoggedIn) {
        setOnboardingOpen(false);
      }
    };
    const openConfirm = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail) return;
      setConfirmState({
        isOpen: true,
        title: detail.title || 'Are you sure?',
        description: detail.description || '',
        confirmLabel: detail.confirmLabel || 'Confirm',
        destructive: Boolean(detail.destructive),
        onConfirm: detail.onConfirm
      });
    };

    window.addEventListener('mindcare:open_panic_modal', openPanic);
    window.addEventListener('mindcare:open_mood_modal', openMood);
    window.addEventListener('mindcare:open_onboarding', openOnboarding);
    window.addEventListener('mindcare:auth_change', onAuthChange);
    window.addEventListener('mindcare:confirm', openConfirm);

    return () => {
      window.removeEventListener('mindcare:open_panic_modal', openPanic);
      window.removeEventListener('mindcare:open_mood_modal', openMood);
      window.removeEventListener('mindcare:open_onboarding', openOnboarding);
      window.removeEventListener('mindcare:auth_change', onAuthChange);
      window.removeEventListener('mindcare:confirm', openConfirm);
    };
  }, []);

  return (
    <>
      <PanicSupportModal
        isOpen={panicOpen}
        onClose={() => setPanicOpen(false)}
        onNavigate={onNavigate}
      />
      <QuickMoodModal isOpen={moodOpen} onClose={() => setMoodOpen(false)} />
      <OnboardingModal isOpen={onboardingOpen} onClose={() => setOnboardingOpen(false)} />
      <ConfirmDialog
        {...confirmState}
        onClose={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  );
}

export function mountGlobalModals(onNavigate: (view: string, params?: Record<string, string>) => void) {
  const host = document.getElementById('react-modals-root');
  if (!host) return;
  if (!modalsRoot) {
    modalsRoot = createRoot(host);
  }
  modalsRoot.render(<GlobalModalsHost onNavigate={onNavigate} />);
}
