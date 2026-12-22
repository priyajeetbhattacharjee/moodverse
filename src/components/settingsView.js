/**
 * MindCare - Settings & Profile View
 * Profile management, Low Sensory Mode toggle, audio preferences, and data controls.
 */

import { storageService } from '../services/storageService.js';
import { authService } from '../services/authService.js';

export function renderSettings() {
  const user = storageService.getUser();
  const prefs = storageService.getPreferences();

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-xl);">
      <div>
        <span class="badge badge-sage">Preferences & Privacy</span>
        <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em; margin-top: 4px;">
          Settings & Sanctuary Controls
        </h1>
        <p style="font-size: var(--font-size-md); color: var(--text-muted);">
          Personalize your sensory environment and view data management options.
        </p>
      </div>

      <!-- Profile Card -->
      <div class="card">
        <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main); margin-bottom: var(--space-md);">
          Personal Profile
        </h2>

        <form id="profile-form" style="display: flex; flex-direction: column; gap: var(--space-md);">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--space-md);">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" id="prof-name" class="form-input" value="${user?.name || ''}" required />
            </div>

            <div class="form-group">
              <label class="form-label">Preferred Name (Greeting)</label>
              <input type="text" id="prof-pref-name" class="form-input" value="${user?.preferredName || ''}" required />
            </div>

            <div class="form-group">
              <label class="form-label">Age Range (Optional)</label>
              <select id="prof-age" class="form-select">
                <option value="18-24" ${user?.ageRange === '18-24' ? 'selected' : ''}>18–24 years</option>
                <option value="25-34" ${user?.ageRange === '25-34' ? 'selected' : ''}>25–34 years</option>
                <option value="35-44" ${user?.ageRange === '35-44' ? 'selected' : ''}>35–44 years</option>
                <option value="45+" ${user?.ageRange === '45+' ? 'selected' : ''}>45+ years</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">City / Region (India)</label>
              <input type="text" id="prof-city" class="form-input" value="${user?.city || 'Bengaluru'}" />
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end;">
            <button type="submit" class="btn btn-primary" id="btn-save-profile">
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>

      <!-- Sensory & Atmosphere Settings -->
      <div class="card" style="display: flex; flex-direction: column; gap: var(--space-md);">
        <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);">
          Sensory & Atmosphere Controls
        </h2>

        <!-- Low Sensory Mode Toggle -->
        <div style="display: flex; align-items: center; justify-content: space-between; padding: var(--space-sm) 0; border-bottom: 1px solid var(--border-light);">
          <div>
            <div style="font-size: var(--font-size-md); font-weight: 600; color: var(--text-main);">
              Low Sensory Mode
            </div>
            <div style="font-size: var(--font-size-sm); color: var(--text-muted);">
              Removes background auras, pauses ambient animations, and simplifies visual density. Highly recommended during anxiety or sensory overwhelm.
            </div>
          </div>
          <label class="toggle-switch">
            <input type="checkbox" id="pref-low-sensory" ${prefs.lowSensory ? 'checked' : ''} />
            <span class="toggle-slider"></span>
          </label>
        </div>

        <!-- Audio Chimes Toggle -->
        <div style="display: flex; align-items: center; justify-content: space-between; padding: var(--space-sm) 0; border-bottom: 1px solid var(--border-light);">
          <div>
            <div style="font-size: var(--font-size-md); font-weight: 600; color: var(--text-main);">
              Gentle Audio Feedback & Chimes
            </div>
            <div style="font-size: var(--font-size-sm); color: var(--text-muted);">
              Plays soft acoustic singing bowl tones during breathing phase transitions and soothing pop sounds in calm games.
            </div>
          </div>
          <label class="toggle-switch">
            <input type="checkbox" id="pref-sound" ${prefs.soundEnabled ? 'checked' : ''} />
            <span class="toggle-slider"></span>
          </label>
        </div>

        <!-- Reduced Motion Toggle -->
        <div style="display: flex; align-items: center; justify-content: space-between; padding: var(--space-sm) 0;">
          <div>
            <div style="font-size: var(--font-size-md); font-weight: 600; color: var(--text-main);">
              Reduced UI Motion
            </div>
            <div style="font-size: var(--font-size-sm); color: var(--text-muted);">
              Disables CSS transforms and smooth page transitions for vestibular comfort.
            </div>
          </div>
          <label class="toggle-switch">
            <input type="checkbox" id="pref-reduced-motion" ${prefs.reducedMotion ? 'checked' : ''} />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <!-- Sanctuary Guides & Data Controls -->
      <div class="card" style="display: flex; flex-direction: column; gap: var(--space-md);">
        <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);">
          Sanctuary Management
        </h2>

        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-sm);">
          <div>
            <div style="font-size: var(--font-size-md); font-weight: 600; color: var(--text-main);">Replay Sanctuary Onboarding</div>
            <div style="font-size: var(--font-size-sm); color: var(--text-muted);">Walk through the initial self-care goals and privacy introduction again.</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="btn-reopen-onboarding">
            <span>Open Onboarding</span>
          </button>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-sm); border-top: 1px solid var(--border-light); padding-top: var(--space-md);">
          <div>
            <div style="font-size: var(--font-size-md); font-weight: 600; color: var(--text-main);">Sanctuary Gateway & Security</div>
            <div style="font-size: var(--font-size-sm); color: var(--text-muted);">Switch accounts or lock session into the Serene Sanctuary Login Portal.</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="btn-open-login-portal">
            <span class="material-symbols-outlined" style="font-size: 16px;">lock</span>
            <span>Sign In / Lock Sanctuary</span>
          </button>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-sm); border-top: 1px solid var(--border-light); padding-top: var(--space-md);">
          <div>
            <div style="font-size: var(--font-size-md); font-weight: 600; color: var(--color-tertiary);">Clear All Local Prototype Data</div>
            <div style="font-size: var(--font-size-sm); color: var(--text-muted);">Erases all stored journal reflections, custom contacts, and mood logs on this browser.</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="btn-clear-all-data" style="color: var(--color-tertiary);">
            <span>Reset Sanctuary Data</span>
          </button>
        </div>
      </div>

      <!-- Legal & Medical Purpose -->
      <div class="disclaimer-banner">
        <span class="material-symbols-outlined">gavel</span>
        <span>
          <strong>Ethical & Clinical Boundary Statement:</strong> MindCare operates as an India-centric emotional grounding and self-care platform. It is not licensed to diagnose medical illness, recommend medications, or substitute for consultation with certified mental health professionals, psychologists, or psychiatrists. If you require clinical intervention, please connect with trusted providers or dial Tele-MANAS at 14416.
        </span>
      </div>
    </div>
  `;
}

export function initSettingsHandlers() {
  const profileForm = document.getElementById('profile-form');
  const nameInput = document.getElementById('prof-name');
  const prefNameInput = document.getElementById('prof-pref-name');
  const ageSelect = document.getElementById('prof-age');
  const cityInput = document.getElementById('prof-city');

  const lowSensoryCheck = document.getElementById('pref-low-sensory');
  const soundCheck = document.getElementById('pref-sound');
  const motionCheck = document.getElementById('pref-reduced-motion');

  const reopenObBtn = document.getElementById('btn-reopen-onboarding');
  const clearDataBtn = document.getElementById('btn-clear-all-data');

  // Profile save
  profileForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    authService.updateProfile({
      name: nameInput.value.trim(),
      preferredName: prefNameInput.value.trim(),
      ageRange: ageSelect.value,
      city: cityInput.value.trim()
    });
    alert('Profile updated successfully.');
  });

  // Low sensory toggle
  lowSensoryCheck?.addEventListener('change', () => {
    const isChecked = lowSensoryCheck.checked;
    storageService.setPreferences({ lowSensory: isChecked });
    document.body.classList.toggle('low-sensory', isChecked);
  });

  // Sound toggle
  soundCheck?.addEventListener('change', () => {
    storageService.setPreferences({ soundEnabled: soundCheck.checked });
  });

  // Reduced motion toggle
  motionCheck?.addEventListener('change', () => {
    storageService.setPreferences({ reducedMotion: motionCheck.checked });
    if (motionCheck.checked) {
      document.documentElement.style.scrollBehavior = 'auto';
    } else {
      document.documentElement.style.scrollBehavior = 'smooth';
    }
  });

  // Open login portal
  const openLoginBtn = document.getElementById('btn-open-login-portal');
  openLoginBtn?.addEventListener('click', async () => {
    await authService.signOut();
    window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'login' } }));
  });

  // Re-open onboarding
  reopenObBtn?.addEventListener('click', () => {
    const obOverlay = document.getElementById('onboarding-modal-overlay');
    if (obOverlay) {
      obOverlay.classList.add('active');
    }
  });

  // Clear data
  clearDataBtn?.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all MindCare data? This will clear all local mood logs, journal entries, and contacts.')) {
      storageService.clearAllData();
      location.reload();
    }
  });
}

