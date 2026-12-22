/**
 * MindCare - Navigation Component
 * Desktop sidebar, top bar, mobile bottom bar, and view orchestrator.
 */

import { storageService } from '../services/storageService.js';
import { moodService } from '../services/moodService.js';

export function renderNavigation(activeView = 'dashboard') {
  const user = storageService.getUser();
  const prefs = storageService.getPreferences();
  const currentMood = moodService.getCurrentMood();

  return `
    <!-- Ambient Background Aura Orbs -->
    <div class="ambient-background" aria-hidden="true">
      <div class="ambient-orb ambient-orb-1"></div>
      <div class="ambient-orb ambient-orb-2"></div>
    </div>

    <!-- Mobile Header -->
    <header class="mobile-header">
      <div style="display: flex; align-items: center; gap: var(--space-xs);">
        <div class="brand-icon-wrap" style="width: 32px; height: 32px; font-size: 16px;">
          <span class="material-symbols-outlined">spa</span>
        </div>
        <div style="display: flex; flex-direction: column;">
          <span style="font-weight: 800; font-size: 16px; color: var(--color-primary); line-height: 1;">MindCare</span>
          <span style="font-size: 10px; color: var(--text-muted);">Wellness Companion</span>
        </div>
      </div>

      <div style="display: flex; align-items: center; gap: var(--space-xs);">
        <button class="btn btn-panic btn-sm" id="btn-mobile-panic" title="Panic Support" aria-label="Panic Support">
          <span class="material-symbols-outlined" style="font-size: 16px;">favorite</span>
          <span>Panic</span>
        </button>
      </div>
    </header>

    <!-- App Shell: Sidebar + Content -->
    <div class="app-shell">
      <!-- Desktop Sidebar -->
      <aside class="app-sidebar">
        <!-- Brand -->
        <a href="#dashboard" class="sidebar-brand" data-view="dashboard">
          <div class="brand-icon-wrap">
            <span class="material-symbols-outlined" style="font-size: 24px;">spa</span>
          </div>
          <div class="brand-title-wrap">
            <div class="brand-name">MindCare</div>
            <div class="brand-subtitle">Mental Wellness Companion</div>
          </div>
        </a>

        <!-- Navigation Links -->
        <nav class="sidebar-nav" aria-label="Main Navigation">
          <button class="nav-link ${activeView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
            <span class="material-symbols-outlined">dashboard</span>
            <span>Dashboard</span>
          </button>

          <button class="nav-link ${activeView === 'chat' ? 'active' : ''}" data-view="chat">
            <span class="material-symbols-outlined">chat_bubble</span>
            <span>Talk to Mitra</span>
          </button>

          <button class="nav-link ${activeView === 'breathe' ? 'active' : ''}" data-view="breathe">
            <span class="material-symbols-outlined">air</span>
            <span>Breathe & Ground</span>
          </button>

          <button class="nav-link ${activeView === 'games' ? 'active' : ''}" data-view="games">
            <span class="material-symbols-outlined">sports_esports</span>
            <span>Calm Activities</span>
          </button>

          <button class="nav-link ${activeView === 'journal' ? 'active' : ''}" data-view="journal">
            <span class="material-symbols-outlined">edit_note</span>
            <span>My Journal</span>
          </button>

          <button class="nav-link ${activeView === 'history' ? 'active' : ''}" data-view="history">
            <span class="material-symbols-outlined">timeline</span>
            <span>Mood History</span>
          </button>

          <button class="nav-link ${activeView === 'contacts' ? 'active' : ''}" data-view="contacts">
            <span class="material-symbols-outlined">group</span>
            <span>Support Circle</span>
          </button>

          <button class="nav-link ${activeView === 'settings' ? 'active' : ''}" data-view="settings">
            <span class="material-symbols-outlined">settings</span>
            <span>Settings</span>
          </button>

          <button class="nav-link ${activeView === 'login' ? 'active' : ''}" data-view="login" style="margin-top: 4px; border-top: 1px dashed var(--border-light); padding-top: 8px;">
            <span class="material-symbols-outlined">lock</span>
            <span>Sanctuary Portal</span>
          </button>
        </nav>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer">
          <!-- Prominent Persistent Panic Support Button -->
          <button class="btn btn-panic" id="btn-sidebar-panic" style="width: 100%; justify-content: center; padding: 0.75rem 1rem;">
            <span class="material-symbols-outlined" style="font-size: 18px;">favorite</span>
            <span>Panic Support</span>
          </button>

          <!-- User Card -->
          <div style="display: flex; align-items: center; gap: var(--space-sm); padding: 4px 6px;">
            <div style="width: 36px; height: 36px; border-radius: 50%; background: var(--color-primary-wash); color: var(--color-primary); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; flex-shrink: 0;">
              ${user?.preferredName ? user.preferredName.charAt(0).toUpperCase() : 'M'}
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="font-size: 13px; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${user?.name || 'Rahul Sharma'}
              </div>
              <div style="font-size: 11px; color: var(--color-primary); font-weight: 600;">
                Baseline: ${currentMood.label}
              </div>
            </div>
            <a href="#login" class="btn-ghost" data-view="login" title="Sanctuary Gateway Sign In" style="padding: 4px; display: flex; align-items: center; justify-content: center; border-radius: 50%; color: var(--text-muted); text-decoration: none;">
              <span class="material-symbols-outlined" style="font-size: 18px;">logout</span>
            </a>
          </div>
        </div>
      </aside>

      <!-- Main Content Area -->
      <main class="app-main">
        <!-- Desktop Top Bar -->
        <div class="top-bar">
          <div class="top-bar-left">
            <span style="font-size: 13px; color: var(--text-muted);">
              MindCare Sanctuary • India Emotional Wellness
            </span>
          </div>

          <div class="top-bar-right">
            <!-- Quick Low Sensory Mode Button -->
            <button class="btn btn-secondary btn-sm" id="btn-quick-low-sensory" title="Toggle Low Sensory Mode">
              <span class="material-symbols-outlined" style="font-size: 16px;">filter_vintage</span>
              <span id="low-sensory-status-text">${prefs.lowSensory ? 'Low Sensory: On' : 'Low Sensory'}</span>
            </button>

            <!-- Quick Panic Button in Header -->
            <button class="btn btn-panic btn-sm" id="btn-header-panic">
              <span class="material-symbols-outlined" style="font-size: 16px;">favorite</span>
              <span>Panic Support</span>
            </button>
          </div>
        </div>

        <!-- Rendered View Target -->
        <div class="page-container" id="view-content">
          <!-- Injected dynamically -->
        </div>
      </main>
    </div>

    <!-- Mobile Bottom Navigation Bar -->
    <nav class="mobile-bottom-nav" aria-label="Mobile Navigation">
      <button class="mobile-nav-item ${activeView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
        <span class="material-symbols-outlined">home</span>
        <span>Home</span>
      </button>

      <button class="mobile-nav-item ${activeView === 'chat' ? 'active' : ''}" data-view="chat">
        <span class="material-symbols-outlined">chat_bubble</span>
        <span>Mitra</span>
      </button>

      <button class="mobile-nav-item ${activeView === 'breathe' ? 'active' : ''}" data-view="breathe">
        <span class="material-symbols-outlined">air</span>
        <span>Breathe</span>
      </button>

      <button class="mobile-nav-item ${activeView === 'journal' ? 'active' : ''}" data-view="journal">
        <span class="material-symbols-outlined">edit_note</span>
        <span>Journal</span>
      </button>

      <button class="mobile-nav-item ${['games', 'history', 'contacts', 'settings'].includes(activeView) ? 'active' : ''}" id="btn-mobile-more">
        <span class="material-symbols-outlined">more_horiz</span>
        <span>More</span>
      </button>
    </nav>

    <!-- Mobile More Drawer Modal -->
    <div class="modal-overlay" id="mobile-more-overlay">
      <div class="modal-content" style="max-width: 380px;">
        <div class="modal-header">
          <span style="font-weight: 700; font-size: 16px;">More Features</span>
          <button class="modal-close-btn" id="btn-close-mobile-more">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>
        <div class="modal-body" style="padding: var(--space-md); gap: var(--space-xs);">
          <button class="nav-link" data-view="games" style="width: 100%;">
            <span class="material-symbols-outlined">sports_esports</span>
            <span>Calm Activities & Games</span>
          </button>
          <button class="nav-link" data-view="history" style="width: 100%;">
            <span class="material-symbols-outlined">timeline</span>
            <span>Mood History</span>
          </button>
          <button class="nav-link" data-view="contacts" style="width: 100%;">
            <span class="material-symbols-outlined">group</span>
            <span>Support Circle Contacts</span>
          </button>
          <button class="nav-link" data-view="settings" style="width: 100%;">
            <span class="material-symbols-outlined">settings</span>
            <span>Settings & Preferences</span>
          </button>
          <button class="nav-link" data-view="login" style="width: 100%;">
            <span class="material-symbols-outlined">lock</span>
            <span>Sanctuary Portal (Sign In)</span>
          </button>
          <div style="border-top: 1px solid var(--border-light); margin-top: var(--space-sm); padding-top: var(--space-sm);">
            <button class="btn btn-panic" id="btn-more-panic" style="width: 100%; justify-content: center;">
              <span class="material-symbols-outlined">favorite</span>
              <span>Open Panic Support</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}
