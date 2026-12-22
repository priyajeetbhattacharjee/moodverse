/**
 * MindCare - Application Master Coordinator
 * Bridges existing vanilla ES modules with React / shadcn/ui / React Aria / Recharts views.
 */

import { storageService } from './services/storageService.js';
import { moodService } from './services/moodService.js';
import { getRegionConfig } from './services/regionService.js';
import { renderNavigation } from './components/navigation.js';
import { renderChat, initChatHandlers } from './components/chatView.js';
import { renderBreathing, initBreathingHandlers, stopBreathingTimer } from './components/breathingView.js';
import { renderGames, initGamesHandlers, stopGamesAnimation } from './components/gamesView.js';
import { renderJournal, initJournalHandlers } from './components/journalView.js';
import { renderContacts, initContactsHandlers } from './components/contactsView.js';
import { authService } from './services/authService.js';
import {
  mountDashboard,
  mountMoodHistory,
  mountSettings,
  mountLogin,
  mountGlobalModals,
  unmountReactPage
} from './react/mounts.tsx';

class MindCareApp {
  constructor() {
    this.currentView = 'dashboard';
    this.subParams = {};
  }

  init() {
    this.applyTheme();
    this.bindGlobalEvents();
    mountGlobalModals((view, params = {}) => this.navigateTo(view, params));

    const isAuthed = authService.isAuthenticated();
    const hash = window.location.hash ? window.location.hash.replace('#', '') : '';

    let targetView = hash;
    if (!targetView) {
      targetView = isAuthed ? 'dashboard' : 'signup';
    } else if (!isAuthed && targetView !== 'login' && targetView !== 'signup') {
      targetView = 'signup';
    }

    if (targetView === 'login' || targetView === 'signup') {
      this.navigateTo(targetView);
    } else {
      this.renderAppShell();
      this.navigateTo(targetView || 'dashboard');
    }
  }

  applyTheme() {
    const currentMood = moodService.getCurrentMood();
    const prefs = storageService.getPreferences();

    document.body.className = '';
    document.body.classList.add(currentMood.themeClass || 'theme-calm');

    if (prefs.lowSensory) document.body.classList.add('low-sensory');
    if (prefs.reducedMotion) {
      document.body.classList.add('reduced-motion');
      document.documentElement.style.scrollBehavior = 'auto';
    } else {
      document.documentElement.style.scrollBehavior = 'smooth';
    }
  }

  renderAppShell() {
    const appEl = document.getElementById('app');
    if (!appEl) return;
    unmountReactPage();
    appEl.innerHTML = renderNavigation(this.currentView);
    this.bindNavigationEvents();
    this.updateOfflineBanner();
  }

  updateOfflineBanner() {
    const banner = document.getElementById('offline-status-banner');
    if (!banner) return;
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    banner.hidden = !isOffline;
    banner.style.display = isOffline ? 'flex' : 'none';
  }

  updateChromeMetadata() {
    const currentMood = moodService.getCurrentMood();
    const user = storageService.getUser();
    const region = getRegionConfig(storageService.getRegion());

    const moodEl = document.getElementById('sidebar-user-mood');
    if (moodEl) moodEl.textContent = `Mood: ${currentMood.label}`;

    const nameEl = document.getElementById('sidebar-user-name');
    if (nameEl) nameEl.textContent = user?.preferredName || user?.name || 'Friend';

    const regionEl = document.getElementById('topbar-region-label');
    if (regionEl) {
      regionEl.innerHTML = `MindCare • Region: <strong style="color: var(--text-main);">${region.name}</strong>`;
    }
  }

  openPanicModal() {
    window.dispatchEvent(new CustomEvent('mindcare:open_panic_modal'));
  }

  openMoodModal() {
    window.dispatchEvent(new CustomEvent('mindcare:open_mood_modal'));
  }

  navigateTo(view, params = {}) {
    stopBreathingTimer();
    stopGamesAnimation();

    this.currentView = view;
    this.subParams = params;

    if (window.location.hash !== `#${view}`) {
      window.history.replaceState(null, '', `#${view}`);
    }

    if (view === 'login' || view === 'signup') {
      const appEl = document.getElementById('app');
      if (appEl) {
        unmountReactPage();
        mountLogin(appEl, view === 'signup' ? 'signup' : 'signin', () => {
          setTimeout(() => {
            this.renderAppShell();
            this.navigateTo('dashboard');
          }, 0);
        });
      }
      return;
    }

    let viewContent = document.getElementById('view-content');
    if (!viewContent || !document.querySelector('.app-shell')) {
      this.renderAppShell();
      viewContent = document.getElementById('view-content');
    }

    if (!viewContent) return;

    // Update active state & aria-current
    document.querySelectorAll('.sidebar-nav .nav-link, .mobile-bottom-nav .mobile-nav-item[data-view]').forEach(el => {
      const isCurrent = el.dataset.view === view;
      el.classList.toggle('active', isCurrent);
      if (isCurrent) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });

    const moreOverlay = document.getElementById('mobile-more-overlay');
    const moreBtn = document.getElementById('btn-mobile-more');
    moreOverlay?.classList.remove('active');
    moreBtn?.setAttribute('aria-expanded', 'false');

    const prefersReduced =
      storageService.getPreferences().reducedMotion ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });

    const navCallback = (nextView, nextParams = {}) => this.navigateTo(nextView, nextParams);

    switch (view) {
      case 'dashboard':
        mountDashboard(viewContent, navCallback, () => this.openPanicModal());
        break;

      case 'history':
        mountMoodHistory(viewContent, navCallback);
        break;

      case 'settings':
        mountSettings(viewContent, navCallback);
        break;

      case 'chat':
        unmountReactPage();
        viewContent.innerHTML = renderChat(params);
        initChatHandlers(params);
        break;

      case 'breathe':
        unmountReactPage();
        viewContent.innerHTML = renderBreathing(params.technique || null);
        initBreathingHandlers();
        if (params.tab === 'grounding') {
          document.getElementById('tab-nav-grounding')?.click();
        }
        break;

      case 'games':
        unmountReactPage();
        viewContent.innerHTML = renderGames(params.game || null);
        initGamesHandlers();
        break;

      case 'journal':
        unmountReactPage();
        viewContent.innerHTML = renderJournal();
        initJournalHandlers();
        break;

      case 'contacts':
        unmountReactPage();
        viewContent.innerHTML = renderContacts();
        initContactsHandlers();
        break;

      default:
        mountDashboard(viewContent, navCallback, () => this.openPanicModal());
    }

    this.updateChromeMetadata();
    this.renderReturnToChatBanner(view, viewContent);
  }

  renderReturnToChatBanner(view, viewContent) {
    document.getElementById('return-to-mitra-banner')?.remove();
    const eligible = ['breathe', 'games', 'journal', 'contacts'];
    if (!eligible.includes(view)) return;
    let shouldShow = false;
    try {
      shouldShow = sessionStorage.getItem('mindcare_return_to_chat') === '1';
    } catch {
      return;
    }
    if (!shouldShow) return;

    const banner = document.createElement('div');
    banner.id = 'return-to-mitra-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Return to Mitra conversation');
    banner.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;margin-bottom:16px;border-radius:14px;background:var(--color-primary-wash);border:1px solid var(--color-primary-container);font-size:13px;color:var(--text-main);';
    banner.innerHTML = `
      <span>You opened this from Mitra. Activities are optional and do not have to solve what you are dealing with.</span>
      <div style="display:flex;gap:6px;">
        <button type="button" class="btn btn-secondary btn-sm" id="btn-return-to-mitra">Return to Mitra</button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-dismiss-return-mitra" aria-label="Dismiss return banner">Dismiss</button>
      </div>
    `;
    viewContent.prepend(banner);

    banner.querySelector('#btn-return-to-mitra')?.addEventListener('click', () => {
      try { sessionStorage.removeItem('mindcare_return_to_chat'); } catch { /* ignore */ }
      this.navigateTo('chat');
    });
    banner.querySelector('#btn-dismiss-return-mitra')?.addEventListener('click', () => {
      try { sessionStorage.removeItem('mindcare_return_to_chat'); } catch { /* ignore */ }
      banner.remove();
    });
  }

  bindNavigationEvents() {
    document.querySelectorAll('.sidebar-nav .nav-link, .sidebar-brand').forEach(link => {
      link.addEventListener('click', (e) => {
        if (link.tagName === 'A') e.preventDefault();
        const view = link.dataset.view;
        if (view) this.navigateTo(view);
      });
    });

    document.getElementById('btn-sidebar-signout')?.addEventListener('click', async () => {
      await authService.signOut();
      this.navigateTo('login');
    });

    document.querySelectorAll('.mobile-bottom-nav .mobile-nav-item[data-view]').forEach(item => {
      item.addEventListener('click', () => {
        const view = item.dataset.view;
        if (view) this.navigateTo(view);
      });
    });

    const moreBtn = document.getElementById('btn-mobile-more');
    const moreOverlay = document.getElementById('mobile-more-overlay');
    const closeMoreBtn = document.getElementById('btn-close-mobile-more');

    const closeMore = () => {
      moreOverlay?.classList.remove('active');
      moreBtn?.setAttribute('aria-expanded', 'false');
    };

    moreBtn?.addEventListener('click', () => {
      moreOverlay?.classList.add('active');
      moreBtn.setAttribute('aria-expanded', 'true');
      closeMoreBtn?.focus();
    });

    closeMoreBtn?.addEventListener('click', closeMore);
    moreOverlay?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMore();
    });

    moreOverlay?.addEventListener('click', (e) => {
      if (e.target === moreOverlay) {
        closeMore();
        return;
      }
      const link = e.target.closest('[data-view]');
      if (link) {
        closeMore();
        this.navigateTo(link.dataset.view);
      }
    });

    [
      document.getElementById('btn-sidebar-panic'),
      document.getElementById('btn-header-panic'),
      document.getElementById('btn-mobile-panic'),
      document.getElementById('btn-more-panic')
    ].forEach(btn => btn?.addEventListener('click', () => this.openPanicModal()));

    const lowSensoryBtn = document.getElementById('btn-quick-low-sensory');
    lowSensoryBtn?.addEventListener('click', () => {
      const prefs = storageService.getPreferences();
      const updated = !prefs.lowSensory;
      storageService.setPreferences({ lowSensory: updated });
      document.body.classList.toggle('low-sensory', updated);
      lowSensoryBtn.setAttribute('aria-pressed', String(updated));
      const textEl = document.getElementById('low-sensory-status-text');
      if (textEl) textEl.textContent = updated ? 'Low Sensory: On' : 'Low Sensory';
    });
  }

  bindGlobalEvents() {
    window.addEventListener('mindcare:mood_change', () => {
      this.applyTheme();
      this.updateChromeMetadata();
    });

    window.addEventListener('mindcare:storage_update', () => {
      this.updateChromeMetadata();
    });

    window.addEventListener('mindcare:navigate', (e) => {
      if (e.detail?.view) {
        this.navigateTo(e.detail.view, e.detail);
      }
    });

    window.addEventListener('mindcare:auth_change', (e) => {
      if (e.detail?.user?.isLoggedIn) {
        this.updateChromeMetadata();
      }
    });

    window.addEventListener('online', () => this.updateOfflineBanner());
    window.addEventListener('offline', () => this.updateOfflineBanner());

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '') || 'dashboard';
      if (hash && hash !== this.currentView) {
        setTimeout(() => {
          if (hash !== this.currentView) {
            this.navigateTo(hash);
          }
        }, 0);
      }
    });
  }
}

// Dev-only axe-core accessibility check helper
if (import.meta.env.DEV) {
  window.__runAxeAudit = async () => {
    const axe = await import('axe-core');
    return axe.default.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']
    });
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new MindCareApp();
  app.init();
});
