/**
 * MindCare - Breathing Exercises & 5-4-3-2-1 Grounding
 * Features animated visual pacing, phase timing, and gentle sound chimes.
 */

import { moodService } from '../services/moodService.js';
import { audioService } from '../services/audioService.js';
import { storageService } from '../services/storageService.js';

export const TECHNIQUES = {
  box: {
    id: 'box',
    name: 'Box Breathing',
    tagline: 'Equal 4-second ratio to balance the autonomic nervous system',
    bestFor: 'Anxiety, panic, racing thoughts, high-pressure focus',
    cycles: [
      { action: 'Breathe In', sub: 'Fill lungs slowly through your nose', duration: 4, type: 'inhale', soundFreq: 432 },
      { action: 'Hold', sub: 'Keep gentle stillness in your chest', duration: 4, type: 'hold', soundFreq: 528 },
      { action: 'Breathe Out', sub: 'Release smoothly through your mouth', duration: 4, type: 'exhale', soundFreq: 396 },
      { action: 'Hold', sub: 'Rest before the next breath', duration: 4, type: 'hold', soundFreq: 528 }
    ]
  },
  '478': {
    id: '478',
    name: '4-7-8 Breathing',
    tagline: 'Extended exhale activates natural parasympathetic rest braking',
    bestFor: 'Deep relaxation, bedtime, anger reduction, emotional cooling',
    cycles: [
      { action: 'Breathe In', sub: 'Inhale quietly through nose', duration: 4, type: 'inhale', soundFreq: 432 },
      { action: 'Hold', sub: 'Retain the breath with relaxed shoulders', duration: 7, type: 'hold', soundFreq: 528 },
      { action: 'Breathe Out', sub: 'Slow whoosh exhale through mouth', duration: 8, type: 'exhale', soundFreq: 396 }
    ]
  },
  coherent: {
    id: 'coherent',
    name: 'Coherent Breathing',
    tagline: 'Smooth 5-second rhythmic resonance for cardiovascular tranquility',
    bestFor: 'Daily grounding, steady emotional baseline, heart rate coherence',
    cycles: [
      { action: 'Breathe In', sub: 'Smooth, deep inhalation', duration: 5, type: 'inhale', soundFreq: 432 },
      { action: 'Breathe Out', sub: 'Even, effortless exhalation', duration: 5, type: 'exhale', soundFreq: 396 }
    ]
  },
  sigh: {
    id: 'sigh',
    name: 'Physiological Sigh',
    tagline: 'Two inhales followed by one long exhale to reinflate lung alveoli',
    bestFor: 'Acute stress, sudden panic spikes, tension release',
    cycles: [
      { action: 'First Inhale', sub: 'Deep inhale through nose', duration: 2.5, type: 'inhale', soundFreq: 432 },
      { action: 'Top-Off Inhale', sub: 'Short sharp second sniff', duration: 1.5, type: 'inhale', soundFreq: 528 },
      { action: 'Long Exhale', sub: 'Slow, sighing release through mouth', duration: 6, type: 'exhale', soundFreq: 396 }
    ]
  }
};

let activeInterval = null;
let currentTechniqueId = 'box';
let isRunning = false;
let currentPhaseIndex = 0;
let phaseSecondsRemaining = 4;
let soundEnabled = true;

export function renderBreathing(preferredTechnique = null) {
  const currentMood = moodService.getCurrentMood();
  if (preferredTechnique && TECHNIQUES[preferredTechnique]) {
    currentTechniqueId = preferredTechnique;
  } else if (currentMood.recommendedBreathing && TECHNIQUES[currentMood.recommendedBreathing.id]) {
    currentTechniqueId = currentMood.recommendedBreathing.id;
  }

  const tech = TECHNIQUES[currentTechniqueId];

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-xl);">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-md);">
        <div>
          <div style="display: flex; align-items: center; gap: var(--space-xs); margin-bottom: 4px;">
            <span class="badge badge-sage">Somatic Calming</span>
            <span style="font-size: 12px; color: var(--color-primary); font-weight: 600;">Recommended for ${currentMood.label} state</span>
          </div>
          <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em;">
            Guided Breathing & Grounding
          </h1>
          <p style="font-size: var(--font-size-md); color: var(--text-muted);">
            Regulate your nervous system with clinical respiratory rhythms and 5-4-3-2-1 sensory anchor points.
          </p>
        </div>

        <div style="display: flex; gap: var(--space-xs);">
          <button class="btn btn-secondary btn-sm active" id="tab-nav-breathing">Breathing Rhythms</button>
          <button class="btn btn-secondary btn-sm" id="tab-nav-grounding">5-4-3-2-1 Grounding</button>
        </div>
      </div>

      <!-- Main Breathing Pane -->
      <div id="pane-breathing" class="card" style="display: flex; flex-direction: column; align-items: center;">
        <!-- Technique Tabs -->
        <div class="technique-tabs">
          ${Object.values(TECHNIQUES).map(t => `
            <button class="technique-tab ${t.id === currentTechniqueId ? 'active' : ''}" data-tech-id="${t.id}">
              ${t.name}
            </button>
          `).join('')}
        </div>

        <div style="text-align: center; max-width: 580px; margin-bottom: var(--space-lg);">
          <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);" id="tech-title">
            ${tech.name}
          </h2>
          <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 4px;" id="tech-tagline">
            ${tech.tagline}
          </p>
        </div>

        <!-- Breathing Visualizer Container -->
        <div class="breathing-container">
          <div class="breath-circle-wrapper">
            <div class="breath-halo" id="breath-halo"></div>
            <div class="breath-circle" id="breath-circle">
              <div class="breath-label" id="breath-label">Ready</div>
              <div class="breath-sublabel" id="breath-sublabel">Press Start to begin</div>
              <div class="breath-timer" id="breath-timer">4</div>
            </div>
          </div>

          <!-- Controls -->
          <div class="breath-controls">
            <button class="btn btn-primary btn-lg" id="btn-toggle-breathe">
              <span class="material-symbols-outlined" id="breath-play-icon">play_arrow</span>
              <span id="breath-play-text">Start Exercise</span>
            </button>
            <button class="btn btn-secondary" id="btn-reset-breathe">
              <span class="material-symbols-outlined">restart_alt</span>
              <span>Reset</span>
            </button>
            <button class="btn btn-ghost btn-sm" id="btn-toggle-sound" title="Toggle audio chime">
              <span class="material-symbols-outlined" id="sound-icon">${soundEnabled ? 'volume_up' : 'volume_off'}</span>
              <span id="sound-text">${soundEnabled ? 'Chimes On' : 'Chimes Muted'}</span>
            </button>
          </div>
        </div>

        <div style="margin-top: var(--space-lg); padding: var(--space-sm) var(--space-md); background: var(--bg-surface-low); border-radius: var(--radius-md); font-size: 13px; color: var(--text-muted); max-width: 600px; text-align: center;">
          <strong style="color: var(--text-main);">Best for:</strong> <span id="tech-bestfor">${tech.bestFor}</span>
        </div>
      </div>

      <!-- 5-4-3-2-1 Grounding Pane (Hidden by default) -->
      <div id="pane-grounding" class="card" style="display: none; flex-direction: column; gap: var(--space-lg);">
        <div>
          <span class="badge badge-sage">Cognitive Anchor</span>
          <h2 style="font-size: var(--font-size-xl); font-weight: 700; color: var(--text-main); margin-top: 4px;">
            5-4-3-2-1 Sensory Grounding Technique
          </h2>
          <p style="font-size: var(--font-size-sm); color: var(--text-muted);">
            When thoughts spin or panic spikes, this evidence-based exercise directs attention away from anxious thoughts and reconnects you to the physical present.
          </p>
        </div>

        <div class="grounding-stepper">
          <!-- Step 5: See -->
          <div class="grounding-step-card">
            <div class="grounding-step-header">
              <div class="grounding-number-badge">5</div>
              <div>
                <div class="grounding-step-title">Things you can SEE</div>
                <div class="grounding-step-desc">Look around your space. Notice small details: a pattern on the floor, light through a window, a cup.</div>
              </div>
            </div>
            <div class="grounding-item-list">
              <input type="text" class="form-input" placeholder="1. (e.g., A plant on the windowsill)" />
              <input type="text" class="form-input" placeholder="2. (e.g., Texture of my desk)" />
              <input type="text" class="form-input" placeholder="3. (e.g., Reflection in the glass)" />
              <input type="text" class="form-input" placeholder="4. (e.g., Blue pen)" />
              <input type="text" class="form-input" placeholder="5. (e.g., Shadow on the wall)" />
            </div>
          </div>

          <!-- Step 4: Touch -->
          <div class="grounding-step-card">
            <div class="grounding-step-header">
              <div class="grounding-number-badge" style="background: var(--color-secondary-wash); color: var(--color-secondary);">4</div>
              <div>
                <div class="grounding-step-title">Things you can TOUCH or FEEL</div>
                <div class="grounding-step-desc">Feel the fabric of your shirt, the ground under your feet, the cool air on your skin.</div>
              </div>
            </div>
            <div class="grounding-item-list">
              <input type="text" class="form-input" placeholder="1. (e.g., Feet resting firmly on floor)" />
              <input type="text" class="form-input" placeholder="2. (e.g., Cool glass of water)" />
              <input type="text" class="form-input" placeholder="3. (e.g., Soft linen of my clothes)" />
              <input type="text" class="form-input" placeholder="4. (e.g., Texture of my phone case)" />
            </div>
          </div>

          <!-- Step 3: Hear -->
          <div class="grounding-step-card">
            <div class="grounding-step-header">
              <div class="grounding-number-badge">3</div>
              <div>
                <div class="grounding-step-title">Things you can HEAR</div>
                <div class="grounding-step-desc">Listen closely. Distant city sounds, a ceiling fan, birds outside, your own breath.</div>
              </div>
            </div>
            <div class="grounding-item-list">
              <input type="text" class="form-input" placeholder="1. (e.g., Gentle hum of the fan)" />
              <input type="text" class="form-input" placeholder="2. (e.g., Distant traffic outside)" />
              <input type="text" class="form-input" placeholder="3. (e.g., Soft sound of my exhale)" />
            </div>
          </div>

          <!-- Step 2: Smell -->
          <div class="grounding-step-card">
            <div class="grounding-step-header">
              <div class="grounding-number-badge" style="background: var(--color-secondary-wash); color: var(--color-secondary);">2</div>
              <div>
                <div class="grounding-step-title">Things you can SMELL</div>
                <div class="grounding-step-desc">Notice any scent in the air, your morning tea, or simply take in fresh room air.</div>
              </div>
            </div>
            <div class="grounding-item-list">
              <input type="text" class="form-input" placeholder="1. (e.g., Fresh air or coffee aroma)" />
              <input type="text" class="form-input" placeholder="2. (e.g., Soap on my hands)" />
            </div>
          </div>

          <!-- Step 1: Taste -->
          <div class="grounding-step-card">
            <div class="grounding-step-header">
              <div class="grounding-number-badge">1</div>
              <div>
                <div class="grounding-step-title">Thing you can TASTE</div>
                <div class="grounding-step-desc">Take a sip of water, or simply bring gentle awareness to the inside of your mouth.</div>
              </div>
            </div>
            <div class="grounding-item-list">
              <input type="text" class="form-input" placeholder="1. (e.g., Sip of fresh water)" />
            </div>
          </div>
        </div>

        <div style="text-align: center; padding: var(--space-md); background: var(--color-primary-wash); border-radius: var(--radius-lg);">
          <div style="font-size: var(--font-size-md); font-weight: 700; color: var(--color-primary);">
            Take a moment and notice how your body feels now.
          </div>
          <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 4px;">
            You have returned to the present moment. Carry this steady pace forward.
          </p>
        </div>
      </div>
    </div>
  `;
}

export function initBreathingHandlers() {
  const circle = document.getElementById('breath-circle');
  const label = document.getElementById('breath-label');
  const sublabel = document.getElementById('breath-sublabel');
  const timer = document.getElementById('breath-timer');
  const toggleBtn = document.getElementById('btn-toggle-breathe');
  const resetBtn = document.getElementById('btn-reset-breathe');
  const soundBtn = document.getElementById('btn-toggle-sound');
  const playIcon = document.getElementById('breath-play-icon');
  const playText = document.getElementById('breath-play-text');
  const techTabs = document.querySelectorAll('.technique-tab');

  const tabBreathing = document.getElementById('tab-nav-breathing');
  const tabGrounding = document.getElementById('tab-nav-grounding');
  const paneBreathing = document.getElementById('pane-breathing');
  const paneGrounding = document.getElementById('pane-grounding');

  // Sub-pane toggling
  tabBreathing?.addEventListener('click', () => {
    tabBreathing.classList.add('active');
    tabGrounding.classList.remove('active');
    paneBreathing.style.display = 'flex';
    paneGrounding.style.display = 'none';
  });

  tabGrounding?.addEventListener('click', () => {
    tabGrounding.classList.add('active');
    tabBreathing.classList.remove('active');
    paneGrounding.style.display = 'flex';
    paneBreathing.style.display = 'none';
    pauseBreathing();
  });

  function updateTechniqueInfo(techId) {
    currentTechniqueId = techId;
    const tech = TECHNIQUES[techId];
    document.getElementById('tech-title').textContent = tech.name;
    document.getElementById('tech-tagline').textContent = tech.tagline;
    document.getElementById('tech-bestfor').textContent = tech.bestFor;
    techTabs.forEach(t => t.classList.toggle('active', t.dataset.techId === techId));
    resetBreathing();
  }

  techTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      updateTechniqueInfo(tab.dataset.techId);
    });
  });

  function startBreathing() {
    isRunning = true;
    playIcon.textContent = 'pause';
    playText.textContent = 'Pause';

    const tech = TECHNIQUES[currentTechniqueId];
    currentPhaseIndex = 0;
    runPhase(tech.cycles[currentPhaseIndex]);

    activeInterval = setInterval(() => {
      phaseSecondsRemaining--;
      if (timer) timer.textContent = phaseSecondsRemaining;

      if (phaseSecondsRemaining <= 0) {
        currentPhaseIndex = (currentPhaseIndex + 1) % tech.cycles.length;
        runPhase(tech.cycles[currentPhaseIndex]);
      }
    }, 1000);
  }

  function pauseBreathing() {
    isRunning = false;
    if (activeInterval) clearInterval(activeInterval);
    activeInterval = null;
    if (playIcon) playIcon.textContent = 'play_arrow';
    if (playText) playText.textContent = 'Resume';
    if (circle) circle.className = 'breath-circle';
  }

  function resetBreathing() {
    pauseBreathing();
    currentPhaseIndex = 0;
    const tech = TECHNIQUES[currentTechniqueId];
    phaseSecondsRemaining = tech.cycles[0].duration;
    if (label) label.textContent = 'Ready';
    if (sublabel) sublabel.textContent = 'Press Start to begin';
    if (timer) timer.textContent = phaseSecondsRemaining;
    if (playIcon) playIcon.textContent = 'play_arrow';
    if (playText) playText.textContent = 'Start Exercise';
    if (circle) circle.className = 'breath-circle';
  }

  function runPhase(phase) {
    phaseSecondsRemaining = phase.duration;
    if (label) label.textContent = phase.action;
    if (sublabel) sublabel.textContent = phase.sub;
    if (timer) timer.textContent = phaseSecondsRemaining;

    if (circle) {
      circle.className = `breath-circle ${phase.type}`;
      circle.style.transitionDuration = `${phase.duration}s`;
    }

    if (soundEnabled && phase.soundFreq) {
      audioService.playBreathChime(phase.soundFreq);
    }
  }

  toggleBtn?.addEventListener('click', () => {
    if (isRunning) {
      pauseBreathing();
    } else {
      startBreathing();
    }
  });

  resetBtn?.addEventListener('click', resetBreathing);

  soundBtn?.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    document.getElementById('sound-icon').textContent = soundEnabled ? 'volume_up' : 'volume_off';
    document.getElementById('sound-text').textContent = soundEnabled ? 'Chimes On' : 'Chimes Muted';
  });
}
