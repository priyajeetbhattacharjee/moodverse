/**
 * MindCare - Guided Breathing Exercises & 5-4-3-2-1 Grounding
 * Includes Belly Breathing, Pursed-Lip Breathing, Humming Exhale (with silent alternative),
 * Box, 4-7-8, Coherent, and Double Inhale Sigh.
 * Uses pure breathingEngine, optional sound (OFF by default), zero mic access,
 * Start/Pause/Resume/Reset/Stop controls, adjustable pace, session lengths, and still visual mode.
 */

import { moodService } from '../services/moodService.js';
import { audioService } from '../services/audioService.js';
import { storageService } from '../services/storageService.js';
import { iconSvg } from '../services/iconService.js';
import {
  TECHNIQUES,
  TECHNIQUE_ORDER,
  SESSION_PRESETS,
  PACE_MIN,
  PACE_MAX,
  clampPaceMultiplier,
  getScaledDuration,
  getPhaseCopy,
  formatSessionClock,
  createBreathingState,
  advanceBreathingState
} from '../services/breathingEngine.js';

export { TECHNIQUES };

let activeInterval = null;
let sessionState = createBreathingState('belly', 'short', 1);
let lastTickMs = 0;
let stillVisualOverride = false;
let cleanupBreathingListeners = null;

function isReducedMotionActive() {
  return Boolean(
    stillVisualOverride ||
    storageService.getPreferences().reducedMotion ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function stopBreathingTimer() {
  if (activeInterval) {
    clearInterval(activeInterval);
    activeInterval = null;
  }
  if (cleanupBreathingListeners) {
    cleanupBreathingListeners();
    cleanupBreathingListeners = null;
  }
  if (sessionState.status === 'running') {
    sessionState = { ...sessionState, status: 'paused' };
  }
}

function getPaceLabel(pace) {
  if (pace <= 0.75) return 'Very slow';
  if (pace < 0.95) return 'Slower';
  if (pace <= 1.05) return 'Gentle';
  if (pace <= 1.25) return 'Slightly quicker';
  return 'Quicker';
}

export function renderBreathing(preferredTechnique = null) {
  const currentMood = moodService.getCurrentMood();
  const prefs = storageService.getPreferences();
  // Sound is explicitly optional and OFF by default for breathing exercises.
  const soundEnabled = Boolean(prefs.breathingSoundEnabled);

  let initialTechId = 'belly';
  if (preferredTechnique && TECHNIQUES[preferredTechnique]) {
    initialTechId = preferredTechnique;
  } else if (TECHNIQUES[sessionState.techniqueId]) {
    initialTechId = sessionState.techniqueId;
  } else if (currentMood.recommendedBreathing && TECHNIQUES[currentMood.recommendedBreathing.id]) {
    initialTechId = currentMood.recommendedBreathing.id;
  }

  sessionState = createBreathingState(initialTechId, sessionState.sessionPresetId || 'short', sessionState.paceMultiplier || 1);
  const tech = TECHNIQUES[sessionState.techniqueId];
  const systemReduced = Boolean(prefs.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const isBelly = tech.visualMode === 'belly';
  const showTimer = !(tech.supportsUncounted && sessionState.uncounted);

  const groundingSteps = [
    {
      num: 5,
      idPrefix: 'see',
      title: 'Things you can see',
      desc: 'Notice small details nearby: light on a wall, a mug, a leaf, or a pattern.',
      placeholders: ['e.g., Plant near the window', 'e.g., Texture of the desk', 'e.g., Light on the wall', 'e.g., Blue notebook', 'e.g., Chair edge']
    },
    {
      num: 4,
      idPrefix: 'touch',
      title: 'Things you can feel or touch',
      desc: 'Notice fabric, temperature, or your feet resting on the floor.',
      placeholders: ['e.g., Feet on the floor', 'e.g., Cool cup or glass', 'e.g., Fabric of clothes', 'e.g., Smooth tabletop']
    },
    {
      num: 3,
      idPrefix: 'hear',
      title: 'Things you can hear',
      desc: 'Notice background sounds like a fan, birds, traffic, or your own exhale.',
      placeholders: ['e.g., Hum of a fan', 'e.g., Distant traffic', 'e.g., Sound of breathing']
    },
    {
      num: 2,
      idPrefix: 'smell',
      title: 'Things you can smell',
      desc: 'Notice any scent in the air, tea or coffee, or plain fresh air.',
      placeholders: ['e.g., Soap or lotion', 'e.g., Tea, coffee, or fresh air']
    },
    {
      num: 1,
      idPrefix: 'taste',
      title: 'Thing you can taste',
      desc: 'Take a sip of water if available, or simply notice the taste in your mouth.',
      placeholders: ['e.g., Cool sip of water']
    }
  ];

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-lg);">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-md);">
        <div>
          <span class="badge badge-sage">Try at your own pace</span>
          <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em; margin-top: 6px;">
            Breathing &amp; Grounding
          </h1>
          <p style="font-size: var(--font-size-md); color: var(--text-muted);">
            Optional breathing cues and a 5-4-3-2-1 sensory scratchpad. Stop, pause, or breathe naturally anytime.
          </p>
        </div>

        <div role="tablist" aria-label="Choose breathing or grounding mode" style="display: flex; gap: var(--space-xs); flex-wrap: wrap;">
          <button type="button" role="tab" aria-selected="true" aria-controls="pane-breathing" class="btn btn-primary btn-sm" id="tab-nav-breathing">
            Guided Breathing
          </button>
          <button type="button" role="tab" aria-selected="false" aria-controls="pane-grounding" class="btn btn-secondary btn-sm" id="tab-nav-grounding">
            5-4-3-2-1 Grounding
          </button>
        </div>
      </div>

      <!-- Main Breathing Pane -->
      <section id="pane-breathing" role="tabpanel" aria-labelledby="tab-nav-breathing" class="card" style="display: flex; flex-direction: column; align-items: center;">
        <div class="technique-tabs" role="tablist" aria-label="Breathing exercises">
          ${TECHNIQUE_ORDER.map(id => TECHNIQUES[id]).filter(Boolean).map(t => `
            <button
              type="button"
              role="tab"
              aria-selected="${t.id === tech.id ? 'true' : 'false'}"
              class="technique-tab ${t.id === tech.id ? 'active' : ''}"
              data-tech-id="${t.id}"
            >
              ${t.name}
            </button>
          `).join('')}
        </div>

        <div style="text-align: center; max-width: 600px; margin-bottom: var(--space-sm);">
          <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);" id="tech-title">
            ${tech.name}
          </h2>
          <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 4px; line-height: 1.5;" id="tech-tagline">
            ${tech.tagline}
          </p>
        </div>

        <div class="breathing-container">
          <!-- Visual cue area (switches between Belly wave and Circle) -->
          <div class="breath-circle-wrapper" id="breath-visual-stage">
            <div class="breath-halo" id="breath-halo" aria-hidden="true" style="display: ${isBelly ? 'none' : 'block'};"></div>

            <div
              class="breath-circle ${systemReduced || stillVisualOverride ? 'still-visual' : ''}"
              id="breath-circle"
              style="display: ${isBelly ? 'none' : 'flex'};"
              aria-live="polite"
              aria-atomic="true"
            >
              <div class="breath-label" id="breath-label">Ready</div>
              <div class="breath-sublabel" id="breath-sublabel">Press Start when you are ready</div>
              <div class="breath-timer" id="breath-timer" style="display: ${showTimer ? 'block' : 'none'};">${Math.ceil(sessionState.phaseDuration)}</div>
            </div>

            <div
              class="belly-visual ${systemReduced || stillVisualOverride ? 'still-visual' : ''}"
              id="belly-visual"
              style="display: ${isBelly ? 'flex' : 'none'};"
              aria-live="polite"
              aria-atomic="true"
            >
              <div class="breath-label" id="belly-label">Ready</div>
              <div class="breath-sublabel" id="belly-sublabel">Notice your belly rise and fall at your own pace</div>
              <div class="breath-timer" id="belly-timer" style="display: ${showTimer ? 'block' : 'none'};">${Math.ceil(sessionState.phaseDuration)}</div>
              <div class="belly-wave" aria-hidden="true"></div>
            </div>
          </div>

          <!-- Session clock & progress -->
          <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; width: 100%;">
            <div class="breath-session-meta" id="breath-session-meta">
              <span>Session: <strong id="breath-session-clock">${formatSessionClock(sessionState.sessionLimitSeconds)}</strong></span>
              <span>Cycles: <strong id="breath-cycle-count">0</strong></span>
              <span id="breath-status-text">Ready to start</span>
            </div>
            <div class="breath-progress-track" aria-hidden="true" id="breath-progress-track" style="display: ${sessionState.sessionLimitSeconds === null ? 'none' : 'block'};">
              <div class="breath-progress-fill" id="breath-progress-fill"></div>
            </div>
          </div>

          <!-- Clear Start / Pause / Resume / Reset / Stop Controls -->
          <div class="breath-controls" role="group" aria-label="Breathing session controls">
            <button type="button" class="btn btn-primary" id="btn-breath-start">
              ${iconSvg('play_arrow', { size: 17 })}
              <span>Start</span>
            </button>
            <button type="button" class="btn btn-secondary" id="btn-breath-pause" disabled>
              ${iconSvg('pause', { size: 17 })}
              <span>Pause</span>
            </button>
            <button type="button" class="btn btn-secondary" id="btn-breath-resume" disabled>
              ${iconSvg('play_arrow', { size: 17 })}
              <span>Resume</span>
            </button>
            <button type="button" class="btn btn-ghost" id="btn-breath-reset">
              ${iconSvg('restart_alt', { size: 16 })}
              <span>Reset</span>
            </button>
            <button type="button" class="btn btn-ghost" id="btn-breath-stop" disabled>
              ${iconSvg('stop', { size: 15 })}
              <span>Stop</span>
            </button>
          </div>

          <!-- Adjustable pacing & session length -->
          <div class="breath-settings-grid">
            <div class="breath-setting-group">
              <label for="breath-session-select" class="breath-setting-label">
                <span>Session length</span>
              </label>
              <select id="breath-session-select" class="form-select" style="min-height: 40px;">
                ${Object.values(SESSION_PRESETS).map(p => `
                  <option value="${p.id}" ${p.id === sessionState.sessionPresetId ? 'selected' : ''}>${p.label}</option>
                `).join('')}
              </select>
            </div>

            <div class="breath-setting-group">
              <label for="breath-pace-slider" class="breath-setting-label">
                <span>Pace</span>
                <span id="breath-pace-readout" style="color: var(--color-primary); font-weight: 700;">${getPaceLabel(sessionState.paceMultiplier)} (${sessionState.paceMultiplier.toFixed(2)}×)</span>
              </label>
              <input
                type="range"
                id="breath-pace-slider"
                min="${PACE_MIN}"
                max="${PACE_MAX}"
                step="0.05"
                value="${sessionState.paceMultiplier}"
                style="width: 100%; accent-color: var(--color-primary);"
              />
            </div>
          </div>

          <!-- Optional accessibility & exercise-specific toggles -->
          <div class="breath-toggles-row">
            <label class="breath-inline-toggle" for="breath-still-toggle">
              <input type="checkbox" id="breath-still-toggle" ${stillVisualOverride || systemReduced ? 'checked' : ''} />
              <span>Still visual</span>
            </label>

            <label class="breath-inline-toggle" for="breath-sound-toggle">
              <input type="checkbox" id="breath-sound-toggle" ${soundEnabled ? 'checked' : ''} />
              <span>Soft chime cues (off by default)</span>
            </label>

            <label class="breath-inline-toggle" for="breath-uncounted-toggle" id="wrap-uncounted-toggle" style="display: ${tech.supportsUncounted ? 'inline-flex' : 'none'};">
              <input type="checkbox" id="breath-uncounted-toggle" ${sessionState.uncounted ? 'checked' : ''} />
              <span>Free-flow (no fixed counts)</span>
            </label>

            <label class="breath-inline-toggle" for="breath-silent-toggle" id="wrap-silent-toggle" style="display: ${tech.supportsSilentAlternative ? 'inline-flex' : 'none'};">
              <input type="checkbox" id="breath-silent-toggle" ${sessionState.silentAlternative ? 'checked' : ''} />
              <span>Silent exhale alternative</span>
            </label>
          </div>
        </div>

        <div style="margin-top: var(--space-sm); padding: var(--space-sm) var(--space-md); background: var(--bg-surface-low); border-radius: var(--radius-md); font-size: 13px; color: var(--text-muted); max-width: 680px; text-align: center; line-height: 1.5;">
          <strong style="color: var(--text-main);">When you might try this:</strong>
          <span id="tech-bestfor">${tech.whenToTry}</span>
          <div style="font-size: 11px; margin-top: 4px;">
            Optional self-guided cue — not medical care or a breathing prescription. MindCare never requests microphone access.
          </div>
        </div>
      </section>

      <!-- 5-4-3-2-1 Grounding Pane -->
      <section id="pane-grounding" role="tabpanel" aria-labelledby="tab-nav-grounding" class="card" style="display: none; flex-direction: column; gap: var(--space-lg);">
        <div>
          <span class="badge badge-sage">Sensory Check-In</span>
          <h2 style="font-size: var(--font-size-xl); font-weight: 700; color: var(--text-main); margin-top: 6px;">
            5-4-3-2-1 Sensory Grounding
          </h2>
          <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 4px;">
            Notes typed here are not saved anywhere—they are simply a scratchpad to help orient to your surroundings.
          </p>
        </div>

        <div class="grounding-stepper">
          ${groundingSteps.map(step => `
            <fieldset class="grounding-step-card" style="border: 1px solid var(--border-light);">
              <legend class="sr-only">${step.num} ${step.title}</legend>
              <div class="grounding-step-header">
                <div class="grounding-number-badge" aria-hidden="true">${step.num}</div>
                <div>
                  <div class="grounding-step-title">${step.title}</div>
                  <div class="grounding-step-desc">${step.desc}</div>
                </div>
              </div>
              <div class="grounding-item-list">
                ${step.placeholders.map((ph, idx) => `
                  <div class="form-group">
                    <label for="ground-${step.idPrefix}-${idx + 1}" class="sr-only">${step.title}, item ${idx + 1}</label>
                    <input id="ground-${step.idPrefix}-${idx + 1}" type="text" class="form-input" placeholder="${idx + 1}. (${ph})" />
                  </div>
                `).join('')}
              </div>
            </fieldset>
          `).join('')}
        </div>

        <div style="text-align: center; padding: var(--space-md); background: var(--color-primary-wash); border-radius: var(--radius-lg);">
          <p style="font-size: var(--font-size-sm); font-weight: 600; color: var(--color-primary);">
            Take a moment to notice how you feel after moving through the five senses.
          </p>
        </div>
      </section>
    </div>
  `;
}

export function initBreathingHandlers() {
  const halo = document.getElementById('breath-halo');
  const circle = document.getElementById('breath-circle');
  const label = document.getElementById('breath-label');
  const sublabel = document.getElementById('breath-sublabel');
  const timer = document.getElementById('breath-timer');

  const bellyVisual = document.getElementById('belly-visual');
  const bellyLabel = document.getElementById('belly-label');
  const bellySublabel = document.getElementById('belly-sublabel');
  const bellyTimer = document.getElementById('belly-timer');

  const clockEl = document.getElementById('breath-session-clock');
  const cyclesEl = document.getElementById('breath-cycle-count');
  const statusEl = document.getElementById('breath-status-text');
  const progressTrack = document.getElementById('breath-progress-track');
  const progressFill = document.getElementById('breath-progress-fill');

  const startBtn = document.getElementById('btn-breath-start');
  const pauseBtn = document.getElementById('btn-breath-pause');
  const resumeBtn = document.getElementById('btn-breath-resume');
  const resetBtn = document.getElementById('btn-breath-reset');
  const stopBtn = document.getElementById('btn-breath-stop');

  const sessionSelect = document.getElementById('breath-session-select');
  const paceSlider = document.getElementById('breath-pace-slider');
  const paceReadout = document.getElementById('breath-pace-readout');

  const stillToggle = document.getElementById('breath-still-toggle');
  const soundToggle = document.getElementById('breath-sound-toggle');
  const uncountedWrap = document.getElementById('wrap-uncounted-toggle');
  const uncountedToggle = document.getElementById('breath-uncounted-toggle');
  const silentWrap = document.getElementById('wrap-silent-toggle');
  const silentToggle = document.getElementById('breath-silent-toggle');

  const techTabs = document.querySelectorAll('.technique-tab');
  const tabBreathing = document.getElementById('tab-nav-breathing');
  const tabGrounding = document.getElementById('tab-nav-grounding');
  const paneBreathing = document.getElementById('pane-breathing');
  const paneGrounding = document.getElementById('pane-grounding');

  let soundEnabled = Boolean(storageService.getPreferences().breathingSoundEnabled);

  function updateControls() {
    const s = sessionState.status;
    if (startBtn) startBtn.disabled = s === 'running' || s === 'paused';
    if (pauseBtn) pauseBtn.disabled = s !== 'running';
    if (resumeBtn) resumeBtn.disabled = s !== 'paused';
    if (stopBtn) stopBtn.disabled = s === 'idle' || s === 'stopped' || s === 'completed';
  }

  function renderVisualState(phase = null) {
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    const isBelly = tech.visualMode === 'belly';
    const still = isReducedMotionActive();
    const showTimer = !(tech.supportsUncounted && sessionState.uncounted);

    if (halo) halo.style.display = isBelly ? 'none' : 'block';
    if (circle) circle.style.display = isBelly ? 'none' : 'flex';
    if (bellyVisual) bellyVisual.style.display = isBelly ? 'flex' : 'none';

    let heading = 'Ready';
    let sub = isBelly
      ? 'Notice your belly rise and fall at your own pace'
      : 'Press Start when you are ready';
    let phaseClass = '';
    let statusLabel = 'Ready to start';

    if (sessionState.status === 'running' && phase) {
      const copy = getPhaseCopy(phase, {
        uncounted: Boolean(tech.supportsUncounted && sessionState.uncounted),
        silentAlternative: Boolean(tech.supportsSilentAlternative && sessionState.silentAlternative)
      });
      heading = copy.action;
      sub = copy.sub;
      phaseClass = phase.type || '';
      statusLabel = 'In progress — pause or stop anytime';
    } else if (sessionState.status === 'paused') {
      heading = 'Paused';
      sub = 'Take a moment, or choose Resume when ready';
      statusLabel = 'Paused';
    } else if (sessionState.status === 'stopped') {
      heading = 'Stopped';
      sub = 'Breathe naturally. Press Start anytime to try again.';
      statusLabel = 'Stopped by you';
    } else if (sessionState.status === 'completed') {
      heading = 'Session complete';
      sub = 'Notice how you feel right now. No rush to move on.';
      statusLabel = 'Finished';
    }

    const timerText = String(Math.max(0, Math.ceil(sessionState.phaseRemaining)));

    if (label) label.textContent = heading;
    if (sublabel) sublabel.textContent = sub;
    if (timer) {
      timer.textContent = timerText;
      timer.style.display = showTimer ? 'block' : 'none';
    }

    if (bellyLabel) bellyLabel.textContent = heading;
    if (bellySublabel) bellySublabel.textContent = sub;
    if (bellyTimer) {
      bellyTimer.textContent = timerText;
      bellyTimer.style.display = showTimer ? 'block' : 'none';
    }

    const transitionDuration = still || sessionState.status !== 'running'
      ? '0s'
      : `${Math.max(0.5, sessionState.phaseDuration)}s`;

    if (circle) {
      circle.className = `breath-circle ${phaseClass} ${still ? 'still-visual' : ''}`.trim();
      circle.style.transitionDuration = transitionDuration;
    }
    if (bellyVisual) {
      bellyVisual.className = `belly-visual ${phaseClass} ${still ? 'still-visual' : ''}`.trim();
      const wave = bellyVisual.querySelector('.belly-wave');
      if (wave) wave.style.transitionDuration = transitionDuration;
    }

    if (cyclesEl) cyclesEl.textContent = String(sessionState.cyclesCompleted);
    if (statusEl) statusEl.textContent = statusLabel;

    if (sessionState.sessionLimitSeconds === null) {
      if (clockEl) clockEl.textContent = `${formatSessionClock(sessionState.elapsedSeconds)} elapsed`;
      if (progressTrack) progressTrack.style.display = 'none';
    } else {
      const remaining = Math.max(0, sessionState.sessionLimitSeconds - sessionState.elapsedSeconds);
      if (clockEl) clockEl.textContent = formatSessionClock(remaining);
      if (progressTrack) progressTrack.style.display = 'block';
      if (progressFill) {
        const pct = Math.min(100, Math.max(0, (sessionState.elapsedSeconds / sessionState.sessionLimitSeconds) * 100));
        progressFill.style.width = `${pct}%`;
      }
    }

    updateControls();
  }

  function clearLoop() {
    if (activeInterval) {
      clearInterval(activeInterval);
      activeInterval = null;
    }
  }

  function startLoop() {
    clearLoop();
    lastTickMs = Date.now();
    activeInterval = setInterval(() => {
      const now = Date.now();
      const dt = Math.min(1, (now - lastTickMs) / 1000);
      lastTickMs = now;

      const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
      const result = advanceBreathingState(sessionState, dt);
      sessionState = result.state;

      if (result.completed) {
        clearLoop();
        renderVisualState(null);
        if (soundEnabled) audioService.playBreathChime(432, { forceOptIn: true });
        return;
      }

      const activePhase = tech.cycles[sessionState.phaseIndex];
      if (result.phaseChanged && soundEnabled && activePhase.soundFreq) {
        audioService.playBreathChime(activePhase.soundFreq, { forceOptIn: true });
      }
      renderVisualState(activePhase);
    }, 200);
  }

  function startBreathing() {
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    sessionState = {
      ...createBreathingState(tech.id, sessionState.sessionPresetId, sessionState.paceMultiplier),
      status: 'running',
      uncounted: tech.supportsUncounted ? Boolean(uncountedToggle?.checked) : false,
      silentAlternative: tech.supportsSilentAlternative ? Boolean(silentToggle?.checked) : false
    };
    const firstPhase = tech.cycles[0];
    renderVisualState(firstPhase);
    if (soundEnabled && firstPhase.soundFreq) {
      audioService.playBreathChime(firstPhase.soundFreq, { forceOptIn: true });
    }
    startLoop();
  }

  function pauseBreathing() {
    if (sessionState.status !== 'running') return;
    clearLoop();
    sessionState = { ...sessionState, status: 'paused' };
    renderVisualState(null);
  }

  function resumeBreathing() {
    if (sessionState.status !== 'paused') return;
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    sessionState = { ...sessionState, status: 'running' };
    renderVisualState(tech.cycles[sessionState.phaseIndex]);
    startLoop();
  }

  function stopBreathing() {
    clearLoop();
    sessionState = {
      ...sessionState,
      status: 'stopped'
    };
    renderVisualState(null);
  }

  function resetBreathing() {
    clearLoop();
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    const keepUncounted = tech.supportsUncounted ? Boolean(uncountedToggle?.checked) : false;
    const keepSilent = tech.supportsSilentAlternative ? Boolean(silentToggle?.checked) : false;
    sessionState = {
      ...createBreathingState(tech.id, sessionState.sessionPresetId, sessionState.paceMultiplier),
      uncounted: keepUncounted,
      silentAlternative: keepSilent
    };
    renderVisualState(null);
  }

  function selectTechnique(techId) {
    if (!TECHNIQUES[techId]) return;
    clearLoop();
    const tech = TECHNIQUES[techId];
    sessionState = createBreathingState(techId, sessionState.sessionPresetId, sessionState.paceMultiplier);

    document.getElementById('tech-title').textContent = tech.name;
    document.getElementById('tech-tagline').textContent = tech.tagline;
    document.getElementById('tech-bestfor').textContent = tech.whenToTry;

    if (uncountedWrap) uncountedWrap.style.display = tech.supportsUncounted ? 'inline-flex' : 'none';
    if (uncountedToggle) uncountedToggle.checked = Boolean(tech.defaultUncounted);
    if (silentWrap) silentWrap.style.display = tech.supportsSilentAlternative ? 'inline-flex' : 'none';
    if (silentToggle) silentToggle.checked = false;

    techTabs.forEach(t => {
      const active = t.dataset.techId === techId;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });

    renderVisualState(null);
  }

  function selectMainTab(tab) {
    const isBreathe = tab === 'breathing';
    tabBreathing?.setAttribute('aria-selected', String(isBreathe));
    tabGrounding?.setAttribute('aria-selected', String(!isBreathe));
    tabBreathing?.classList.toggle('btn-primary', isBreathe);
    tabBreathing?.classList.toggle('btn-secondary', !isBreathe);
    tabGrounding?.classList.toggle('btn-primary', !isBreathe);
    tabGrounding?.classList.toggle('btn-secondary', isBreathe);
    if (paneBreathing) paneBreathing.style.display = isBreathe ? 'flex' : 'none';
    if (paneGrounding) paneGrounding.style.display = isBreathe ? 'none' : 'flex';
    if (!isBreathe) pauseBreathing();
  }

  tabBreathing?.addEventListener('click', () => selectMainTab('breathing'));
  tabGrounding?.addEventListener('click', () => selectMainTab('grounding'));

  techTabs.forEach(tab => {
    tab.addEventListener('click', () => selectTechnique(tab.dataset.techId));
  });

  startBtn?.addEventListener('click', startBreathing);
  pauseBtn?.addEventListener('click', pauseBreathing);
  resumeBtn?.addEventListener('click', resumeBreathing);
  resetBtn?.addEventListener('click', resetBreathing);
  stopBtn?.addEventListener('click', stopBreathing);

  sessionSelect?.addEventListener('change', () => {
    const presetId = sessionSelect.value;
    const preset = SESSION_PRESETS[presetId] || SESSION_PRESETS.short;
    sessionState = {
      ...sessionState,
      sessionPresetId: preset.id,
      sessionLimitSeconds: preset.seconds,
      elapsedSeconds: sessionState.status === 'idle' ? 0 : sessionState.elapsedSeconds
    };
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    renderVisualState(sessionState.status === 'running' ? tech.cycles[sessionState.phaseIndex] : null);
  });

  paceSlider?.addEventListener('input', () => {
    const nextPace = clampPaceMultiplier(paceSlider.value);
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    const phase = tech.cycles[sessionState.phaseIndex];
    const scaled = getScaledDuration(phase.duration, nextPace);
    sessionState = {
      ...sessionState,
      paceMultiplier: nextPace,
      phaseDuration: scaled,
      phaseRemaining: sessionState.status === 'idle' ? scaled : Math.min(sessionState.phaseRemaining, scaled)
    };
    if (paceReadout) {
      paceReadout.textContent = `${getPaceLabel(nextPace)} (${nextPace.toFixed(2)}×)`;
    }
    renderVisualState(sessionState.status === 'running' ? phase : null);
  });

  stillToggle?.addEventListener('change', () => {
    stillVisualOverride = Boolean(stillToggle.checked);
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    renderVisualState(sessionState.status === 'running' ? tech.cycles[sessionState.phaseIndex] : null);
  });

  soundToggle?.addEventListener('change', () => {
    soundEnabled = Boolean(soundToggle.checked);
    storageService.setPreferences({ breathingSoundEnabled: soundEnabled });
  });

  uncountedToggle?.addEventListener('change', () => {
    sessionState = { ...sessionState, uncounted: Boolean(uncountedToggle.checked) };
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    renderVisualState(sessionState.status === 'running' ? tech.cycles[sessionState.phaseIndex] : null);
  });

  silentToggle?.addEventListener('change', () => {
    sessionState = { ...sessionState, silentAlternative: Boolean(silentToggle.checked) };
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    renderVisualState(sessionState.status === 'running' ? tech.cycles[sessionState.phaseIndex] : null);
  });

  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMediaChange = () => {
    if (mediaQuery.matches && stillToggle) stillToggle.checked = true;
    const tech = TECHNIQUES[sessionState.techniqueId] || TECHNIQUES.belly;
    renderVisualState(sessionState.status === 'running' ? tech.cycles[sessionState.phaseIndex] : null);
  };
  mediaQuery.addEventListener?.('change', onMediaChange);

  cleanupBreathingListeners = () => {
    mediaQuery.removeEventListener?.('change', onMediaChange);
  };

  renderVisualState(null);
}
