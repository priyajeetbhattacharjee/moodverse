/**
 * MindCare - Application Master Coordinator
 * Handles routing, mood theme application, modal state, and event coordination.
 */

import { storageService } from './services/storageService.js';
import { moodService, MOODS } from './services/moodService.js';
import { renderNavigation } from './components/navigation.js';
import { renderDashboard } from './components/dashboardView.js';
import { renderChat, initChatHandlers } from './components/chatView.js';
import { renderBreathing, initBreathingHandlers } from './components/breathingView.js';
import { renderGames, initGamesHandlers } from './components/gamesView.js';
import { renderJournal, initJournalHandlers } from './components/journalView.js';
import { renderMoodHistory, initHistoryHandlers } from './components/historyView.js';
import { renderContacts, initContactsHandlers } from './components/contactsView.js';
import { renderSettings, initSettingsHandlers } from './components/settingsView.js';
import { renderPanicModal, initPanicModalHandlers } from './components/panicModal.js';
import { renderOnboardingModal, initOnboardingHandlers } from './components/onboardingModal.js';
import { renderLogin, initLoginHandlers } from './components/loginView.js';
import { authService } from './services/authService.js';

class MindCareApp {
  constructor() {
    this.currentView = 'dashboard';
    this.subParams = {};
  }

  init() {
    this.applyTheme();
    this.bindGlobalEvents();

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
      this.injectModals();
      this.navigateTo(targetView || 'dashboard');
    }
  }

  /**
   * Applies active mood class and low-sensory state to document.body
   */
  applyTheme() {
    const currentMood = moodService.getCurrentMood();
    const prefs = storageService.getPreferences();

    // Reset theme classes
    document.body.className = '';

    // Apply mood theme
    document.body.classList.add(currentMood.themeClass || 'theme-calm');

    // Apply low-sensory mode
    if (prefs.lowSensory) {
      document.body.classList.add('low-sensory');
    }
  }

  renderAppShell() {
    const appEl = document.getElementById('app');
    if (!appEl) return;
    appEl.innerHTML = renderNavigation(this.currentView);
    this.bindNavigationEvents();
  }

  injectModals() {
    const modalsContainer = document.getElementById('modals-container') || document.body;

    // Remove existing if any
    document.getElementById('panic-modal-overlay')?.remove();
    document.getElementById('onboarding-modal-overlay')?.remove();
    document.getElementById('quick-mood-modal-overlay')?.remove();

    // 1. Panic Modal
    const panicWrapper = document.createElement('div');
    panicWrapper.innerHTML = renderPanicModal();
    modalsContainer.appendChild(panicWrapper.firstElementChild);
    initPanicModalHandlers();

    // 2. Onboarding Modal
    const obWrapper = document.createElement('div');
    obWrapper.innerHTML = renderOnboardingModal();
    modalsContainer.appendChild(obWrapper.firstElementChild);
    initOnboardingHandlers();

    // 3. Quick Mood Modal (for Change Mood buttons)
    const moodModalWrapper = document.createElement('div');
    moodModalWrapper.innerHTML = `
      <div class="modal-overlay" id="quick-mood-modal-overlay">
        <div class="modal-content" style="max-width: 520px;">
          <div class="modal-header">
            <div>
              <div style="font-size: var(--font-size-md); font-weight: 700;">Check In With Yourself</div>
              <div style="font-size: 12px; color: var(--text-muted);">How is your emotional weather shifting?</div>
            </div>
            <button class="modal-close-btn" id="btn-close-quick-mood"><span class="material-symbols-outlined">close</span></button>
          </div>
          <div class="modal-body">
            <div class="mood-grid">
              ${moodService.getAllMoods().map(m => `
                <button class="mood-btn" data-modal-mood="${m.id}" type="button">
                  <div class="mood-btn-icon"><span class="material-symbols-outlined">${m.icon}</span></div>
                  <span class="mood-btn-label">${m.label}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
    modalsContainer.appendChild(moodModalWrapper.firstElementChild);
    this.bindQuickMoodModal();
  }

  bindQuickMoodModal() {
    const overlay = document.getElementById('quick-mood-modal-overlay');
    const closeBtn = document.getElementById('btn-close-quick-mood');

    closeBtn?.addEventListener('click', () => {
      overlay?.classList.remove('active');
    });

    overlay?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-modal-mood]');
      if (btn) {
        const moodId = btn.dataset.modalMood;
        moodService.setMood(moodId);
        overlay.classList.remove('active');
      }
    });
  }

  openPanicModal() {
    const overlay = document.getElementById('panic-modal-overlay');
    if (overlay) {
      overlay.classList.add('active');
    }
  }

  openMoodModal() {
    const overlay = document.getElementById('quick-mood-modal-overlay');
    if (overlay) {
      overlay.classList.add('active');
    }
  }

  navigateTo(view, params = {}) {
    this.currentView = view;
    this.subParams = params;

    if (window.location.hash !== `#${view}`) {
      window.history.replaceState(null, '', `#${view}`);
    }

    if (view === 'login' || view === 'signup') {
      this.currentView = view;
      if (window.location.hash !== `#${view}`) {
        window.history.replaceState(null, '', `#${view}`);
      }
      const appEl = document.getElementById('app');
      if (appEl) {
        appEl.innerHTML = renderLogin(view === 'signup' ? 'signup' : 'signin');
        initLoginHandlers();
      }
      return;
    }

    // Ensure app shell is mounted if coming from standalone login
    let viewContent = document.getElementById('view-content');
    if (!viewContent || !document.querySelector('.app-shell')) {
      this.renderAppShell();
      this.injectModals();
      viewContent = document.getElementById('view-content');
    }

    // Update active state in desktop sidebar and mobile navigation
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.view === view);
    });

    document.querySelectorAll('.mobile-bottom-nav .mobile-nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.view === view);
    });

    // Close mobile more modal if open
    document.getElementById('mobile-more-overlay')?.classList.remove('active');

    if (!viewContent) return;

    window.scrollTo({ top: 0, behavior: 'smooth' });

    switch (view) {
      case 'dashboard':
        viewContent.innerHTML = renderDashboard();
        this.bindDashboardEvents();
        break;

      case 'chat':
        viewContent.innerHTML = renderChat();
        initChatHandlers();
        break;

      case 'breathe':
        viewContent.innerHTML = renderBreathing(params.technique || null);
        initBreathingHandlers();
        if (params.tab === 'grounding') {
          document.getElementById('tab-nav-grounding')?.click();
        }
        break;

      case 'games':
        viewContent.innerHTML = renderGames(params.game || null);
        initGamesHandlers();
        break;

      case 'journal':
        viewContent.innerHTML = renderJournal();
        initJournalHandlers();
        break;

      case 'history':
        viewContent.innerHTML = renderMoodHistory();
        initHistoryHandlers();
        break;

      case 'contacts':
        viewContent.innerHTML = renderContacts();
        initContactsHandlers();
        break;

      case 'settings':
        viewContent.innerHTML = renderSettings();
        initSettingsHandlers();
        break;

      default:
        viewContent.innerHTML = renderDashboard();
        this.bindDashboardEvents();
    }
  }

  bindDashboardEvents() {
    // Mood selection pills
    document.querySelectorAll('.mood-btn[data-mood-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.moodId;
        moodService.setMood(id);
      });
    });

    // Update mood button
    document.getElementById('btn-open-mood-modal')?.addEventListener('click', () => {
      this.openMoodModal();
    });

    // Panic Support Banner button
    document.getElementById('btn-dashboard-panic')?.addEventListener('click', () => {
      this.openPanicModal();
    });

    // 60s Grounding button
    document.getElementById('btn-quick-grounding')?.addEventListener('click', () => {
      this.navigateTo('breathe', { tab: 'grounding' });
    });

    // Action cards
    document.querySelectorAll('.action-card').forEach(card => {
      card.addEventListener('click', () => {
        const action = card.dataset.action;
        const technique = card.dataset.technique;
        const game = card.dataset.game;

        if (action === 'breathe') this.navigateTo('breathe', { technique });
        else if (action === 'games') this.navigateTo('games', { game });
        else if (action === 'chat') this.navigateTo('chat');
        else if (action === 'journal') this.navigateTo('journal');
        else if (action === 'history') this.navigateTo('history');
      });
    });
  }

  bindNavigationEvents() {
    // Desktop Sidebar Links
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
      link.addEventListener('click', () => {
        const view = link.dataset.view;
        if (view) this.navigateTo(view);
      });
    });

    // Mobile Bottom Nav Items
    document.querySelectorAll('.mobile-bottom-nav .mobile-nav-item[data-view]').forEach(item => {
      item.addEventListener('click', () => {
        const view = item.dataset.view;
        if (view) this.navigateTo(view);
      });
    });

    // Mobile More button
    const moreBtn = document.getElementById('btn-mobile-more');
    const moreOverlay = document.getElementById('mobile-more-overlay');
    const closeMoreBtn = document.getElementById('btn-close-mobile-more');

    moreBtn?.addEventListener('click', () => {
      moreOverlay?.classList.add('active');
    });

    closeMoreBtn?.addEventListener('click', () => {
      moreOverlay?.classList.remove('active');
    });

    moreOverlay?.addEventListener('click', (e) => {
      const link = e.target.closest('[data-view]');
      if (link) {
        const view = link.dataset.view;
        moreOverlay.classList.remove('active');
        this.navigateTo(view);
      }
    });

    // Panic buttons everywhere
    const panicBtns = [
      document.getElementById('btn-sidebar-panic'),
      document.getElementById('btn-header-panic'),
      document.getElementById('btn-mobile-panic'),
      document.getElementById('btn-more-panic')
    ];

    panicBtns.forEach(btn => {
      btn?.addEventListener('click', () => {
        this.openPanicModal();
      });
    });

    // Quick Low Sensory Toggle in Header
    const lowSensoryBtn = document.getElementById('btn-quick-low-sensory');
    lowSensoryBtn?.addEventListener('click', () => {
      const prefs = storageService.getPreferences();
      const updated = !prefs.lowSensory;
      storageService.setPreferences({ lowSensory: updated });
      document.body.classList.toggle('low-sensory', updated);
      const textEl = document.getElementById('low-sensory-status-text');
      if (textEl) textEl.textContent = updated ? 'Low Sensory: On' : 'Low Sensory';
    });
  }

  bindGlobalEvents() {
    // When mood changes
    window.addEventListener('mindcare:mood_change', (e) => {
      this.applyTheme();
      // If currently on dashboard, refresh it smoothly
      if (this.currentView === 'dashboard') {
        const viewContent = document.getElementById('view-content');
        if (viewContent) {
          viewContent.innerHTML = renderDashboard();
          this.bindDashboardEvents();
        }
      }
    });

    // When requested to open panic modal from another view
    window.addEventListener('mindcare:open_panic_modal', () => {
      this.openPanicModal();
    });

    // When requested to navigate
    window.addEventListener('mindcare:navigate', (e) => {
      if (e.detail?.view) {
        this.navigateTo(e.detail.view, e.detail);
      }
    });

    // When auth status changes
    window.addEventListener('mindcare:auth_change', (e) => {
      if (e.detail?.user?.isLoggedIn) {
        this.renderAppShell();
        this.injectModals();
        this.navigateTo('dashboard');
      } else {
        this.navigateTo('signup');
      }
    });

    // Hash navigation listener
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '') || 'dashboard';
      if (hash && hash !== this.currentView) {
        this.navigateTo(hash);
      }
    });
  }
}

// Instantiate on DOM load
document.addEventListener('DOMContentLoaded', () => {
  const app = new MindCareApp();
  app.init();
});
