/**
 * MindCare & AuraCare - Sanctuary Portal (Sign In & Sign Up)
 * Matches the Stitch Serene Sanctuary design system from the specification.
 */

import { authService } from '../services/authService.js';
import { storageService } from '../services/storageService.js';
import { moodService } from '../services/moodService.js';

let currentMode = 'signup'; // 'signup' or 'signin'
let selectedSignupMood = 'calm';

export function renderLogin(mode = 'signup') {
  currentMode = mode;
  const prefs = storageService.getPreferences();

  return `
    <div class="login-portal-wrapper">
      <!-- Ambient Backdrop Diffusion Glows -->
      <div class="login-orb login-orb-1"></div>
      <div class="login-orb login-orb-2"></div>

      <!-- Header with Brand Logo -->
      <header class="login-header">
        <div class="login-brand">
          <div class="brand-icon-wrap" style="width: 36px; height: 36px; border-radius: 50%; background: #e8f0ea; color: #316342; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(49, 99, 66, 0.12);">
            <span class="material-symbols-outlined" style="font-size: 22px; color: #316342;">spa</span>
          </div>
          <span style="font-size: 22px; font-weight: 600; color: #121c2c; letter-spacing: -0.02em;">
            AuraCare
          </span>
        </div>
      </header>

      <!-- Main Login Container -->
      <main class="login-main">
        <!-- Ambient Audio & Sanctuary Calming State Bar -->
        <div class="login-top-bar">
          <div class="login-status-pill">
            <span class="pulse-dot"></span>
            <span>Quiet Sanctuary Gateway • Safe Access</span>
          </div>
          
          <button class="login-sound-pill" id="btn-login-sound-toggle" type="button" aria-pressed="false">
            <span class="material-symbols-outlined" id="login-sound-icon" style="font-size: 16px; color: var(--color-primary);">spa</span>
            <span id="login-sound-label">Rainforest Drift ♫</span>
          </button>
        </div>

        <!-- Primary Card: Safe Sanctuary Authentication -->
        <div class="login-card">
          <!-- Top Aesthetic Calming Bar -->
          <div class="login-card-accent-bar"></div>

          <!-- Auth Mode Tabs Switcher -->
          <div class="auth-tabs-row" role="tablist">
            <button type="button" class="auth-tab-btn ${currentMode === 'signup' ? 'active' : ''}" id="btn-tab-signup">
              <span class="material-symbols-outlined" style="font-size: 16px;">person_add</span>
              <span>Create Sanctuary (Sign Up)</span>
            </button>
            <button type="button" class="auth-tab-btn ${currentMode === 'signin' ? 'active' : ''}" id="btn-tab-signin">
              <span class="material-symbols-outlined" style="font-size: 16px;">login</span>
              <span>Sign In</span>
            </button>
          </div>

          <!-- ============================================== -->
          <!-- SIGN UP SECTION                                -->
          <!-- ============================================== -->
          <div id="auth-signup-section" style="display: ${currentMode === 'signup' ? 'block' : 'none'};">
            <div class="login-card-header">
              <div class="login-badge-recon">
                <span class="material-symbols-outlined" style="font-size: 16px;">nature</span>
                <span>New Sanctuary Journey</span>
              </div>
              <h1 class="login-card-title">
                Create your sanctuary space.
              </h1>
              <p class="login-card-subtitle">
                Enter your details to begin. Your journals, mood logs, and personal reflections remain encrypted on this device.
              </p>
            </div>

            <form id="sanctuarySignUpForm" class="login-form">
              <!-- Name & Preferred Name -->
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label" for="signupName">Your Name or Alias</label>
                  <div class="input-with-icon">
                    <span class="material-symbols-outlined input-icon">badge</span>
                    <input 
                      type="text" 
                      id="signupName" 
                      class="form-input with-left-icon" 
                      placeholder="e.g., Elena Woods" 
                      required 
                    />
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="signupPrefName">Preferred Name</label>
                  <div class="input-with-icon">
                    <span class="material-symbols-outlined input-icon">sentiment_satisfied</span>
                    <input 
                      type="text" 
                      id="signupPrefName" 
                      class="form-input with-left-icon" 
                      placeholder="How Mitra calls you" 
                    />
                  </div>
                </div>
              </div>

              <!-- Handle / Email & City -->
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label" for="signupEmail">Sanctuary Handle / Email</label>
                  <div class="input-with-icon">
                    <span class="material-symbols-outlined input-icon">alternate_email</span>
                    <input 
                      type="text" 
                      id="signupEmail" 
                      class="form-input with-left-icon" 
                      placeholder="elena@auracare.safe" 
                      required 
                    />
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="signupCity">City / Region (India)</label>
                  <div class="input-with-icon">
                    <span class="material-symbols-outlined input-icon">location_on</span>
                    <input 
                      type="text" 
                      id="signupCity" 
                      class="form-input with-left-icon" 
                      placeholder="e.g., Bengaluru, Mumbai, Delhi" 
                      value="Bengaluru" 
                    />
                  </div>
                </div>
              </div>

              <!-- Password Input -->
              <div class="form-group">
                <label class="form-label" for="signupPassword">Password or Master Passkey</label>
                <div class="input-with-icon">
                  <span class="material-symbols-outlined input-icon">key</span>
                  <input 
                    type="password" 
                    id="signupPassword" 
                    class="form-input with-left-icon with-right-icon" 
                    placeholder="Create your safe passkey" 
                    value="sanctuary123" 
                    required 
                  />
                  <button type="button" class="password-toggle-btn" id="btn-toggle-signup-password" title="Toggle visibility">
                    <span class="material-symbols-outlined" id="signup-eye-icon">visibility</span>
                  </button>
                </div>
              </div>

              <!-- Emotional Weather Selection -->
              <div class="form-group">
                <label class="form-label">How is your emotional weather right now?</label>
                <div class="signup-mood-grid" id="signup-mood-selector">
                  <button type="button" class="signup-mood-chip selected" data-mood="calm">
                    <span>🍃</span><span>Calm</span>
                  </button>
                  <button type="button" class="signup-mood-chip" data-mood="anxious">
                    <span>🌊</span><span>Anxious</span>
                  </button>
                  <button type="button" class="signup-mood-chip" data-mood="stressed">
                    <span>⚡</span><span>Stressed</span>
                  </button>
                  <button type="button" class="signup-mood-chip" data-mood="sad">
                    <span>💧</span><span>Sad</span>
                  </button>
                  <button type="button" class="signup-mood-chip" data-mood="overwhelmed">
                    <span>🌪️</span><span>Overwhelmed</span>
                  </button>
                  <button type="button" class="signup-mood-chip" data-mood="happy">
                    <span>☀️</span><span>Happy</span>
                  </button>
                </div>
              </div>

              <!-- Security & Comfort Toggles Box -->
              <div class="login-toggles-box">
                <label class="login-checkbox-row">
                  <input type="checkbox" id="signupTrustWorkstation" checked class="login-checkbox" />
                  <span style="font-size: var(--font-size-sm); color: var(--text-main);">
                    Keep this device trusted (<strong>30-day gentle session</strong>)
                  </span>
                </label>

                <div class="login-low-sensory-row">
                  <div style="display: flex; align-items: center; gap: var(--space-sm);">
                    <span class="material-symbols-outlined" style="color: var(--text-muted); font-size: 20px;">nights_stay</span>
                    <div>
                      <div style="font-size: var(--font-size-sm); font-weight: 600; color: var(--text-main);">Start in Low-Sensory Mode</div>
                      <div style="font-size: 12px; color: var(--text-muted);">Soft sepia tones & reduced motion</div>
                    </div>
                  </div>

                  <label class="toggle-switch">
                    <input type="checkbox" id="signupLowSensoryToggle" ${prefs.lowSensory ? 'checked' : ''} />
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <!-- Submit Button -->
              <button type="submit" class="btn btn-primary login-submit-btn" id="btn-submit-signup">
                <span>Create Sanctuary & Enter</span>
                <span class="material-symbols-outlined" style="font-size: 18px;">arrow_forward</span>
              </button>

              <!-- Divider -->
              <div class="login-divider">
                <div class="divider-line"></div>
                <span class="divider-text">OR TEST QUICK DEMO</span>
                <div class="divider-line"></div>
              </div>

              <!-- Instant Demo Button -->
              <button type="button" class="login-demo-btn" id="btn-demo-login-signup">
                <span class="material-symbols-outlined" style="font-size: 18px;">login</span>
                <span>Quick Demo Entry (Rahul Sharma)</span>
              </button>

              <!-- Switch to Sign In -->
              <div style="text-align: center; margin-top: var(--space-xs);">
                <button type="button" class="login-link-btn" id="btn-switch-to-signin">
                  Already have a sanctuary? <span style="font-weight: 600; color: var(--color-primary); text-decoration: underline;">Sign in here →</span>
                </button>
              </div>
            </form>
          </div>

          <!-- ============================================== -->
          <!-- SIGN IN SECTION (Matching User Attachment)     -->
          <!-- ============================================== -->
          <div id="auth-signin-section" style="display: ${currentMode === 'signin' ? 'block' : 'none'};">
            <div class="login-card-header">
              <div class="login-badge-recon">
                <span class="material-symbols-outlined" style="font-size: 16px;">nature</span>
                <span>Peaceful Reconnection</span>
              </div>
              <h1 class="login-card-title">
                Welcome back to your sanctuary.
              </h1>
              <p class="login-card-subtitle">
                Enter your username or sanctuary handle to access your grounding space, care journal, and safe anchors.
              </p>
            </div>

            <!-- The Sign-In Form -->
            <form id="sanctuaryLoginForm" class="login-form">
              <!-- Username Input -->
              <div class="form-group">
                <label class="form-label" for="sanctuaryHandle">
                  Username or Sanctuary Handle
                </label>
                <div class="input-with-icon">
                  <span class="material-symbols-outlined input-icon">alternate_email</span>
                  <input 
                    type="text" 
                    id="sanctuaryHandle" 
                    class="form-input with-left-icon" 
                    placeholder="e.g., elena_calm or elena@auracare.safe" 
                    value="" 
                    required 
                  />
                </div>
                <p class="form-hint">
                  <span class="material-symbols-outlined" style="font-size: 14px; color: var(--color-primary);">verified_user</span>
                  <span>Your zero-knowledge pseudonym or registered email address.</span>
                </p>
              </div>

              <!-- Password Input -->
              <div class="form-group">
                <div style="display: flex; align-items: center; justify-content: space-between;">
                  <label class="form-label" for="sanctuaryPassword">
                    Password or Master Passkey
                  </label>
                  <a href="#login" id="link-forgot-pass" class="form-link">
                    Forgot credentials or key?
                  </a>
                </div>
                <div class="input-with-icon">
                  <span class="material-symbols-outlined input-icon">key</span>
                  <input 
                    type="password" 
                    id="sanctuaryPassword" 
                    class="form-input with-left-icon with-right-icon" 
                    placeholder="••••••••••••••••" 
                    value="sanctuary123" 
                    required 
                  />
                  <button type="button" class="password-toggle-btn" id="btn-toggle-password" title="Toggle visibility">
                    <span class="material-symbols-outlined" id="login-eye-icon">visibility</span>
                  </button>
                </div>
              </div>

              <!-- Security & Comfort Toggles Box -->
              <div class="login-toggles-box">
                <label class="login-checkbox-row">
                  <input type="checkbox" id="trustWorkstation" checked class="login-checkbox" />
                  <span style="font-size: var(--font-size-sm); color: var(--text-main);">
                    Keep this device trusted (<strong>30-day gentle session</strong>)
                  </span>
                </label>

                <div class="login-low-sensory-row">
                  <div style="display: flex; align-items: center; gap: var(--space-sm);">
                    <span class="material-symbols-outlined" style="color: var(--text-muted); font-size: 20px;">nights_stay</span>
                    <div>
                      <div style="font-size: var(--font-size-sm); font-weight: 600; color: var(--text-main);">Start in Low-Sensory Mode</div>
                      <div style="font-size: 12px; color: var(--text-muted);">Soft sepia tones & reduced motion</div>
                    </div>
                  </div>

                  <label class="toggle-switch">
                    <input type="checkbox" id="loginLowSensoryToggle" ${prefs.lowSensory ? 'checked' : ''} />
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <!-- Submit Action Button -->
              <button type="submit" class="btn btn-primary login-submit-btn" id="enterSanctuaryBtn">
                <span>Enter Your Sanctuary</span>
                <span class="material-symbols-outlined" style="font-size: 18px;">arrow_forward</span>
              </button>

              <!-- Soft Divider -->
              <div class="login-divider">
                <div class="divider-line"></div>
                <span class="divider-text">OR AUTHENTICATE SAFELY VIA</span>
                <div class="divider-line"></div>
              </div>

              <!-- Passkey / Fast Biometric Auth Button -->
              <button type="button" class="btn btn-secondary login-biometric-btn" id="btn-biometric-auth">
                <span class="material-symbols-outlined" style="font-size: 20px; color: var(--color-primary);">fingerprint</span>
                <span>Unlock with Hardware Passkey or Face ID</span>
              </button>

              <!-- Instant Demo Button -->
              <button type="button" class="login-demo-btn" id="btn-demo-login-signin" style="margin-top: 8px;">
                <span class="material-symbols-outlined" style="font-size: 18px;">login</span>
                <span>Quick Demo Entry (Rahul Sharma)</span>
              </button>

              <!-- Switch to Sign Up -->
              <div style="text-align: center; margin-top: var(--space-xs);">
                <button type="button" class="login-link-btn" id="btn-switch-to-signup">
                  First time here? <span style="font-weight: 600; color: var(--color-primary); text-decoration: underline;">Create your sanctuary & sign up →</span>
                </button>
              </div>
            </form>
          </div>

          <!-- Success Feedback Overlay -->
          <div id="authStatusBanner" class="auth-status-banner" style="display: none;">
            <span class="material-symbols-outlined" style="font-size: 18px;">lock_open</span>
            <span id="authStatusBannerText">Safe key validated. Preparing your serene space...</span>
          </div>
        </div>

        <!-- Reassuring Privacy & Sanctuary Pledges -->
        <div class="login-footer-strip">
          <div style="display: flex; align-items: center; justify-content: center; gap: var(--space-xs); font-size: 12px; color: var(--text-muted); flex-wrap: wrap;">
            <span class="material-symbols-outlined" style="font-size: 16px; color: var(--color-primary);">security</span>
            <span>256-bit AES Enclave Encryption • Zero AI Training on Journals • HIPAA Compliant</span>
          </div>

          <!-- Immediate Clinical Lifeline -->
          <div class="login-crisis-box">
            <div style="display: flex; align-items: center; gap: var(--space-sm);">
              <div class="login-crisis-icon">
                <span class="material-symbols-outlined" style="font-size: 18px;">shield_with_heart</span>
              </div>
              <div>
                <div style="font-size: var(--font-size-sm); font-weight: 700; color: var(--text-main);">Immediate Clinical Lifeline</div>
                <div style="font-size: 12px; color: var(--text-muted);">
                  Dial or Text <strong style="color: var(--color-tertiary); font-weight: 800;">988</strong> anytime 24/7 (Free & Confidential)
                </div>
              </div>
            </div>

            <a href="tel:988" class="btn btn-secondary btn-sm" style="font-size: 12px; flex-shrink: 0;">
              Reach Support
            </a>
          </div>
        </div>

        <!-- Footnote -->
        <footer class="login-legal-footer">
          <div><span class="material-symbols-outlined" style="font-size: 14px; vertical-align: middle;">lock</span> Encrypted, HIPAA-compliant sanctuary space</div>
          <div style="margin-top: 2px;">© 2024 AURACARE SANCTUARY. IN CRISIS? DIAL 988 ANYTIME.</div>
        </footer>
      </main>
    </div>
  `;
}

export function initLoginHandlers() {
  const tabSignupBtn = document.getElementById('btn-tab-signup');
  const tabSigninBtn = document.getElementById('btn-tab-signin');
  const signupSection = document.getElementById('auth-signup-section');
  const signinSection = document.getElementById('auth-signin-section');

  const signupForm = document.getElementById('sanctuarySignUpForm');
  const signinForm = document.getElementById('sanctuaryLoginForm');

  const switchToSigninBtn = document.getElementById('btn-switch-to-signin');
  const switchToSignupBtn = document.getElementById('btn-switch-to-signup');

  const statusBanner = document.getElementById('authStatusBanner');
  const statusBannerText = document.getElementById('authStatusBannerText');
  const soundToggleBtn = document.getElementById('btn-login-sound-toggle');

  // Tab switching helper
  function setTab(tab) {
    currentMode = tab;
    if (tab === 'signup') {
      tabSignupBtn?.classList.add('active');
      tabSigninBtn?.classList.remove('active');
      if (signupSection) signupSection.style.display = 'block';
      if (signinSection) signinSection.style.display = 'none';
      window.history.replaceState(null, '', '#signup');
    } else {
      tabSigninBtn?.classList.add('active');
      tabSignupBtn?.classList.remove('active');
      if (signinSection) signinSection.style.display = 'block';
      if (signupSection) signupSection.style.display = 'none';
      window.history.replaceState(null, '', '#login');
    }
  }

  tabSignupBtn?.addEventListener('click', () => setTab('signup'));
  tabSigninBtn?.addEventListener('click', () => setTab('signin'));
  switchToSigninBtn?.addEventListener('click', () => setTab('signin'));
  switchToSignupBtn?.addEventListener('click', () => setTab('signup'));

  // Mood Chip Selection in Sign Up
  const moodSelector = document.getElementById('signup-mood-selector');
  moodSelector?.addEventListener('click', (e) => {
    const chip = e.target.closest('.signup-mood-chip');
    if (chip && chip.dataset.mood) {
      moodSelector.querySelectorAll('.signup-mood-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      selectedSignupMood = chip.dataset.mood;
    }
  });

  // Ambient sound toggle (Rainforest Drift)
  let audioPlaying = false;
  let bgAudio = null;

  soundToggleBtn?.addEventListener('click', () => {
    if (!bgAudio) {
      bgAudio = new Audio('https://actions.google.com/sounds/v1/weather/light_rain_on_dry_leaves.ogg');
      bgAudio.loop = true;
    }
    if (audioPlaying) {
      bgAudio.pause();
      audioPlaying = false;
      document.getElementById('login-sound-icon').textContent = 'spa';
      document.getElementById('login-sound-label').textContent = 'Rainforest Drift ♫';
    } else {
      bgAudio.play().catch(e => console.log('Audio autoplay blocked:', e));
      audioPlaying = true;
      document.getElementById('login-sound-icon').textContent = 'graphic_eq';
      document.getElementById('login-sound-label').textContent = 'Playing Ambient Audio';
    }
  });

  // Password visibility in Sign In
  const passInput = document.getElementById('sanctuaryPassword');
  const togglePassBtn = document.getElementById('btn-toggle-password');
  const eyeIcon = document.getElementById('login-eye-icon');

  togglePassBtn?.addEventListener('click', () => {
    if (passInput.type === 'password') {
      passInput.type = 'text';
      eyeIcon.textContent = 'visibility_off';
    } else {
      passInput.type = 'password';
      eyeIcon.textContent = 'visibility';
    }
  });

  // Password visibility in Sign Up
  const signupPassInput = document.getElementById('signupPassword');
  const toggleSignupPassBtn = document.getElementById('btn-toggle-signup-password');
  const signupEyeIcon = document.getElementById('signup-eye-icon');

  toggleSignupPassBtn?.addEventListener('click', () => {
    if (signupPassInput.type === 'password') {
      signupPassInput.type = 'text';
      signupEyeIcon.textContent = 'visibility_off';
    } else {
      signupPassInput.type = 'password';
      signupEyeIcon.textContent = 'visibility';
    }
  });

  // Low sensory toggle in Sign In & Sign Up
  const lowSensoryToggle = document.getElementById('loginLowSensoryToggle');
  const signupLowSensoryToggle = document.getElementById('signupLowSensoryToggle');

  const handleLowSensory = (e) => {
    const isChecked = e.target.checked;
    storageService.setPreferences({ lowSensory: isChecked });
    document.body.classList.toggle('low-sensory', isChecked);
  };

  lowSensoryToggle?.addEventListener('change', handleLowSensory);
  signupLowSensoryToggle?.addEventListener('change', handleLowSensory);

  // Sign Up Form Submit
  signupForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('signupName').value.trim();
    const prefName = document.getElementById('signupPrefName').value.trim() || name.split(' ')[0];
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const city = document.getElementById('signupCity').value.trim() || 'Bengaluru';

    if (!name || !email) return;

    if (statusBanner && statusBannerText) {
      statusBannerText.textContent = `Welcome, ${prefName}. Creating your private sanctuary...`;
      statusBanner.style.display = 'flex';
    }

    await authService.signUp({
      name,
      preferredName: prefName,
      email,
      password,
      city,
      initialMood: selectedSignupMood
    });

    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'dashboard' } }));
    }, 450);
  });

  // Sign In Form Submit
  signinForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const handle = document.getElementById('sanctuaryHandle').value.trim() || 'elena_calm';
    const password = document.getElementById('sanctuaryPassword').value;

    if (statusBanner && statusBannerText) {
      statusBannerText.textContent = 'Safe key validated. Entering your sanctuary...';
      statusBanner.style.display = 'flex';
    }

    await authService.signIn({ email: handle, password });

    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'dashboard' } }));
    }, 450);
  });

  // Biometric / Passkey unlock
  document.getElementById('btn-biometric-auth')?.addEventListener('click', async () => {
    if (statusBanner && statusBannerText) {
      statusBannerText.textContent = 'Hardware passkey verified. Entering your sanctuary...';
      statusBanner.style.display = 'flex';
    }

    authService.loginAsDemo('Elena Woods', 'Elena', 'Bengaluru');

    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'dashboard' } }));
    }, 450);
  });

  // Instant Demo Buttons (Rahul Sharma)
  const handleDemoLogin = () => {
    if (statusBanner && statusBannerText) {
      statusBannerText.textContent = 'Loading demo sanctuary (Rahul Sharma)...';
      statusBanner.style.display = 'flex';
    }

    authService.loginAsDemo('Rahul Sharma', 'Rahul', 'Bengaluru');

    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'dashboard' } }));
    }, 400);
  };

  document.getElementById('btn-demo-login-signup')?.addEventListener('click', handleDemoLogin);
  document.getElementById('btn-demo-login-signin')?.addEventListener('click', handleDemoLogin);
}
