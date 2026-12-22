/**
 * MindCare - Navigation Component
 * Desktop sidebar, top bar, mobile header, mobile bottom bar, and accessible More drawer.
 * Uses bundled Lucide SVGs (no fragile icon fonts).
 */

import { storageService } from '../services/storageService.js';
import { moodService } from '../services/moodService.js';
import { getRegionConfig } from '../services/regionService.js';
import { iconSvg } from '../services/iconService.js';

export function renderNavigation(activeView = 'dashboard') {
  const user = storageService.getUser();
  const prefs = storageService.getPreferences();
  const currentMood = moodService.getCurrentMood();
  const region = getRegionConfig(prefs.region || 'IN');

  const navItems = [
    { view: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { view: 'breathe', label: 'Breathing', icon: 'air' },
    { view: 'journal', label: 'Journal', icon: 'edit_note' },
    { view: 'history', label: 'Mood History', icon: 'timeline' },
    { view: 'games', label: 'Calm Activities', icon: 'sports_esports' },
    { view: 'chat', label: 'Mitra Chat', icon: 'chat_bubble' },
    { view: 'contacts', label: 'Support Circle', icon: 'group' },
    { view: 'settings', label: 'Settings', icon: 'settings' }
  ];

  return `
    <!-- Ambient Background Aura Orbs -->
    <div class="ambient-background" aria-hidden="true">
      <div class="ambient-orb ambient-orb-1"></div>
      <div class="ambient-orb ambient-orb-2"></div>
    </div>

    <!-- Mobile Header -->
    <header class="mobile-header">
      <div style="display: flex; align-items: center; gap: var(--space-xs);">
        <div class="brand-icon-wrap" style="width: 32px; height: 32px;">
          ${iconSvg('spa', { size: 18 })}
        </div>
        <div style="display: flex; flex-direction: column;">
          <span style="font-weight: 800; font-size: 16px; color: var(--color-primary); line-height: 1;">MindCare</span>
          <span style="font-size: 11px; color: var(--text-muted);">Wellness Companion</span>
        </div>
      </div>

      <button class="btn btn-panic btn-sm" id="btn-mobile-panic" type="button" aria-label="Open Crisis Support">
        ${iconSvg('favorite', { size: 15 })}
        <span>Crisis</span>
      </button>
    </header>

    <!-- App Shell: Sidebar + Content -->
    <div class="app-shell">
      <!-- Desktop Sidebar -->
      <aside class="app-sidebar" aria-label="Workspace sidebar">
        <!-- Brand -->
        <a href="#dashboard" class="sidebar-brand" data-view="dashboard">
          <div class="brand-icon-wrap">
            ${iconSvg('spa', { size: 22 })}
          </div>
          <div class="brand-title-wrap">
            <div class="brand-name">MindCare</div>
            <div class="brand-subtitle">Personal Wellness</div>
          </div>
        </a>

        <!-- Navigation Links -->
        <nav class="sidebar-nav" aria-label="Main navigation">
          ${navItems.map(item => `
            <button
              type="button"
              class="nav-link ${activeView === item.view ? 'active' : ''}"
              data-view="${item.view}"
              ${activeView === item.view ? 'aria-current="page"' : ''}
            >
              ${iconSvg(item.icon, { size: 18 })}
              <span>${item.label}</span>
            </button>
          `).join('')}
        </nav>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer">
          <!-- Visually distinct persistent Crisis Support button -->
          <button
            type="button"
            class="btn btn-panic"
            id="btn-sidebar-panic"
            style="width: 100%; justify-content: center; padding: 0.72rem 1rem;"
          >
            ${iconSvg('call', { size: 16 })}
            <span>Crisis Support</span>
          </button>

          <!-- User Card -->
          <div style="display: flex; align-items: center; gap: var(--space-sm); padding: 4px 6px;">
            <div
              aria-hidden="true"
              style="width: 36px; height: 36px; border-radius: 50%; background: var(--color-primary-wash); color: var(--color-primary); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; flex-shrink: 0;"
            >
              ${user?.preferredName ? user.preferredName.charAt(0).toUpperCase() : 'M'}
            </div>
            <div style="flex: 1; min-width: 0;">
              <div id="sidebar-user-name" style="font-size: 13px; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${user?.preferredName || user?.name || 'Friend'}
              </div>
              <div id="sidebar-user-mood" style="font-size: 12px; color: var(--color-primary); font-weight: 600;">
                Mood: ${currentMood.label}
              </div>
            </div>
            <button
              type="button"
              id="btn-sidebar-signout"
              class="btn-ghost"
              data-view="login"
              aria-label="Return to entry screen"
              title="Return to entry screen"
              style="padding: 6px; display: inline-flex; align-items: center; justify-content: center; border-radius: 9999px; border: none; color: var(--text-muted); cursor: pointer;"
            >
              ${iconSvg('logout', { size: 17 })}
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Content Area -->
      <div class="app-main">
        <!-- Desktop Top Bar -->
        <header class="top-bar">
          <div class="top-bar-left">
            <span id="topbar-region-label" style="font-size: 13px; color: var(--text-muted);">
              MindCare • Region: <strong style="color: var(--text-main);">${region.name}</strong>
            </span>
          </div>

          <div class="top-bar-right">
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              id="btn-quick-low-sensory"
              aria-pressed="${prefs.lowSensory ? 'true' : 'false'}"
            >
              ${iconSvg('filter_vintage', { size: 15 })}
              <span id="low-sensory-status-text">${prefs.lowSensory ? 'Low Sensory: On' : 'Low Sensory'}</span>
            </button>

            <button type="button" class="btn btn-panic btn-sm" id="btn-header-panic">
              ${iconSvg('call', { size: 14 })}
              <span>Crisis Support</span>
            </button>
          </div>
        </header>

        <!-- Offline Feedback Banner (shown only when navigator.onLine is false) -->
        <div
          id="offline-status-banner"
          role="status"
          aria-live="polite"
          hidden
          style="margin: 12px var(--space-md) 0; padding: 10px 14px; border-radius: var(--radius-md); background: #fef3c7; border: 1px solid #f59e0b; color: #78350f; font-size: 13px; display: flex; align-items: center; gap: 10px;"
        >
          ${iconSvg('wifi_off', { size: 16 })}
          <span>
            <strong>You&apos;re offline.</strong> Mood check-ins, journal entries, breathing, and calm activities continue saving locally in this browser. External helplines and online AI replies require a connection.
          </span>
        </div>

        <!-- Rendered View Target -->
        <main class="page-container" id="view-content" tabindex="-1">
          <!-- Injected dynamically -->
        </main>
      </div>
    </div>

    <!-- Mobile Bottom Navigation Bar (one-tap access to core views) -->
    <nav class="mobile-bottom-nav" aria-label="Mobile navigation">
      <button type="button" class="mobile-nav-item ${activeView === 'dashboard' ? 'active' : ''}" data-view="dashboard" ${activeView === 'dashboard' ? 'aria-current="page"' : ''}>
        ${iconSvg('home', { size: 20 })}
        <span>Home</span>
      </button>

      <button type="button" class="mobile-nav-item ${activeView === 'breathe' ? 'active' : ''}" data-view="breathe" ${activeView === 'breathe' ? 'aria-current="page"' : ''}>
        ${iconSvg('air', { size: 20 })}
        <span>Breathe</span>
      </button>

      <button type="button" class="mobile-nav-item ${activeView === 'journal' ? 'active' : ''}" data-view="journal" ${activeView === 'journal' ? 'aria-current="page"' : ''}>
        ${iconSvg('edit_note', { size: 20 })}
        <span>Journal</span>
      </button>

      <button type="button" class="mobile-nav-item ${activeView === 'history' ? 'active' : ''}" data-view="history" ${activeView === 'history' ? 'aria-current="page"' : ''}>
        ${iconSvg('timeline', { size: 20 })}
        <span>History</span>
      </button>

      <button type="button" class="mobile-nav-item ${['games', 'chat', 'contacts', 'settings'].includes(activeView) ? 'active' : ''}" id="btn-mobile-more" aria-haspopup="dialog" aria-expanded="false">
        ${iconSvg('more_horiz', { size: 20 })}
        <span>More</span>
      </button>
    </nav>

    <!-- Mobile More Drawer Modal -->
    <div class="modal-overlay" id="mobile-more-overlay" role="dialog" aria-modal="true" aria-labelledby="mobile-more-title">
      <div class="modal-content" style="max-width: 380px;">
        <div class="modal-header">
          <h2 id="mobile-more-title" style="font-weight: 700; font-size: 16px;">More views</h2>
          <button type="button" class="modal-close-btn" id="btn-close-mobile-more" aria-label="Close menu">
            ${iconSvg('close', { size: 20 })}
          </button>
        </div>
        <div class="modal-body" style="padding: var(--space-md); gap: var(--space-xs);">
          <button type="button" class="nav-link" data-view="games">
            ${iconSvg('sports_esports', { size: 18 })}
            <span>Calm Activities</span>
          </button>
          <button type="button" class="nav-link" data-view="chat">
            ${iconSvg('chat_bubble', { size: 18 })}
            <span>Mitra Chat</span>
          </button>
          <button type="button" class="nav-link" data-view="contacts">
            ${iconSvg('group', { size: 18 })}
            <span>Support Circle</span>
          </button>
          <button type="button" class="nav-link" data-view="settings">
            ${iconSvg('settings', { size: 18 })}
            <span>Settings & Privacy</span>
          </button>
          <div style="border-top: 1px solid var(--border-light); margin-top: var(--space-sm); padding-top: var(--space-sm);">
            <button type="button" class="btn btn-panic" id="btn-more-panic" style="width: 100%; justify-content: center;">
              ${iconSvg('call', { size: 16 })}
              <span>Crisis Support</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}
