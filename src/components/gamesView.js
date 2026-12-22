/**
 * MindCare - Calming Wellness Activities
 * Includes Soundscape Mixer, Slow Pattern Builder, Cloud Drift,
 * plus Zen Sand Garden, Bubble Pop Calm, Ripple Pond, fixed Colour Flow, and Focus Dot.
 * Accessible with mouse, touch, and keyboard; respects reduced motion; zero scores/timers.
 */

import { moodService } from '../services/moodService.js';
import { audioService } from '../services/audioService.js';
import { storageService } from '../services/storageService.js';
import { iconSvg } from '../services/iconService.js';
import {
  COLOUR_FLOW_PALETTES,
  createColourFlowOrbs,
  resizeColourFlowOrbs,
  stepColourFlowOrbs,
  formatRgba
} from '../services/colourFlowEngine.js';

export const GAMES = {
  'soundscape-mixer': {
    id: 'soundscape-mixer',
    title: 'Soundscape Mixer',
    icon: 'music',
    mode: 'panel',
    subtitle: 'Optional ambient sounds generated locally in your browser',
    instruction: 'Toggle sounds on and adjust each slider independently. Everything starts muted.'
  },
  'pattern-builder': {
    id: 'pattern-builder',
    title: 'Slow Pattern Builder',
    icon: 'grid',
    mode: 'panel',
    subtitle: 'Arrange soft shapes and colors into a repeating tile at your own pace',
    instruction: 'Pick a color and shape, then click, tap, or press Enter/Space on any square. Use arrow keys to move.'
  },
  'cloud-drift': {
    id: 'cloud-drift',
    title: 'Cloud Drift',
    icon: 'cloud',
    mode: 'canvas',
    subtitle: 'Watch or gently guide shifting cloud shapes across a soft sky',
    instruction: 'Drag any cloud with mouse or touch, or use arrow keys to nudge the highlighted cloud.'
  },
  'colour-flow': {
    id: 'colour-flow',
    title: 'Colour Flow',
    icon: 'palette',
    mode: 'canvas',
    subtitle: 'Soft blended color fields that follow pointer, touch, or keyboard movement',
    instruction: 'Move or drag gently across the canvas, or press arrow keys while focused to shift the colors.'
  },
  'zen-garden': {
    id: 'zen-garden',
    title: 'Zen Sand Garden',
    icon: 'grain',
    mode: 'canvas',
    subtitle: 'Rake gentle patterns into soft sand at your own pace',
    instruction: 'Drag across the sand with mouse or touch, or use arrow keys to draw calm lines.'
  },
  'bubble-pop': {
    id: 'bubble-pop',
    title: 'Bubble Pop Calm',
    icon: 'lens',
    mode: 'canvas',
    subtitle: 'Slow floating bubbles to tap and release restless energy',
    instruction: 'Click, tap, or press Space to pop a bubble. No scores, no timers.'
  },
  'ripple-pond': {
    id: 'ripple-pond',
    title: 'Ripple Pond',
    icon: 'water',
    mode: 'canvas',
    subtitle: 'Concentric water ripples responding to your touch',
    instruction: 'Click, tap, or press Enter/Space anywhere in the water to create gentle ripples.'
  },
  'focus-dot': {
    id: 'focus-dot',
    title: 'Focus Dot',
    icon: 'adjust',
    mode: 'canvas',
    subtitle: 'A single slow-moving dot for quiet visual focus',
    instruction: 'Follow the dot gently if comfortable, or pause it into a still point.'
  }
};

const SOUNDSCAPE_CHANNELS = [
  { id: 'rain', label: 'Soft Rain', desc: 'Gentle filtered rain texture', icon: 'rain' },
  { id: 'wind', label: 'Evening Wind', desc: 'Slow-moving breeze through leaves', icon: 'air' },
  { id: 'stream', label: 'Calm Stream', desc: 'Low soft water rush', icon: 'water' },
  { id: 'tone', label: 'Warm Hum', desc: 'Quiet low harmonic drone', icon: 'music' }
];

const PATTERN_COLORS = [
  { id: 'sage', label: 'Sage', hex: '#4a7c59' },
  { id: 'lavender', label: 'Lavender', hex: '#7c73b8' },
  { id: 'mist', label: 'Mist', hex: '#5d8fa0' },
  { id: 'amber', label: 'Amber', hex: '#c88c42' },
  { id: 'rose', label: 'Clay Rose', hex: '#a9626c' },
  { id: 'sand', label: 'Sand', hex: '#a69274' }
];

const PATTERN_SHAPES = [
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'petal', label: 'Leaf' },
  { id: 'ring', label: 'Ring' }
];

let currentGameId = 'zen-garden';
let animationFrameId = null;
let activeCleanup = null;
let activePauseState = false;
let activeStillOverride = false;

function isReducedMotionPreferred() {
  return Boolean(
    activeStillOverride ||
    storageService.getPreferences().reducedMotion ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function stopGamesAnimation() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (activeCleanup) {
    try {
      activeCleanup();
    } catch {
      // ignore cleanup errors
    }
    activeCleanup = null;
  }
  audioService.stopAllSoundscapes();
}

function stopCurrentActivityOnly() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (activeCleanup) {
    try {
      activeCleanup();
    } catch {
      // ignore cleanup errors
    }
    activeCleanup = null;
  }
}

function renderShapeSvg(shapeId, colorHex, size = 24) {
  switch (shapeId) {
    case 'square':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" fill="${colorHex}" /></svg>`;
    case 'diamond':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,3 21,12 12,21 3,12" fill="${colorHex}" /></svg>`;
    case 'petal':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19C5 10 10 5 19 5C19 14 14 19 5 19Z" fill="${colorHex}" /></svg>`;
    case 'ring':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5" fill="none" stroke="${colorHex}" stroke-width="3.5" /></svg>`;
    case 'circle':
    default:
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="${colorHex}" /></svg>`;
  }
}

export function renderGames(preferredGame = null) {
  const currentMood = moodService.getCurrentMood();
  if (preferredGame && GAMES[preferredGame]) {
    currentGameId = preferredGame;
  } else if (!GAMES[currentGameId]) {
    currentGameId = currentMood.recommendedActivity?.id || 'zen-garden';
  }

  const game = GAMES[currentGameId];
  const systemReduced = Boolean(
    storageService.getPreferences().reducedMotion ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-lg);">
      <div>
        <span class="badge badge-lavender">Low-pressure activities</span>
        <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em; margin-top: 6px;">
          Calming Activities
        </h1>
        <p style="font-size: var(--font-size-md); color: var(--text-muted);">
          Quiet, optional activities usable with mouse, touch, or keyboard. No scores, timers, or failure states.
        </p>
      </div>

      ${systemReduced ? `
        <div class="disclaimer-banner" role="status">
          ${iconSvg('info', { size: 17 })}
          <span>Reduced motion is active, so continuous motion animations start paused. Interactive activities still respond when you touch, click, or use arrow keys.</span>
        </div>
      ` : ''}

      <div class="card" role="group" aria-label="Choose a calming activity" style="padding: var(--space-sm); display: flex; gap: var(--space-xs); flex-wrap: wrap;">
        ${Object.values(GAMES).map(g => `
          <button
            type="button"
            class="chip ${g.id === currentGameId ? 'active' : ''}"
            data-game-id="${g.id}"
            aria-pressed="${g.id === currentGameId ? 'true' : 'false'}"
          >
            ${iconSvg(g.icon, { size: 16 })}
            <span>${g.title}</span>
          </button>
        `).join('')}
      </div>

      <section class="card" aria-labelledby="game-title" style="padding: var(--space-md); display: flex; flex-direction: column; gap: var(--space-md);">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-sm);">
          <div>
            <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);" id="game-title">
              ${game.title}
            </h2>
            <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 2px;" id="game-subtitle">
              ${game.subtitle}
            </p>
          </div>
          <div class="game-subcontrols" id="game-header-controls">
            <label class="game-inline-toggle" for="game-still-toggle" id="wrap-game-still">
              <input type="checkbox" id="game-still-toggle" ${systemReduced || activeStillOverride ? 'checked' : ''} />
              <span>Still mode</span>
            </label>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-game-pause" aria-pressed="false">
              ${iconSvg('pause', { size: 15 })}
              <span>Pause</span>
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-game-reset">
              ${iconSvg('restart_alt', { size: 15 })}
              <span>Reset</span>
            </button>
          </div>
        </div>

        <!-- Optional activity-specific toolbar (e.g. Colour Flow palette / Cloud sky tone) -->
        <div id="game-extra-controls" class="game-subcontrols" style="display: none;"></div>

        <!-- Canvas viewport (used for canvas-based activities) -->
        <div class="game-viewport" id="game-viewport" style="display: ${game.mode === 'canvas' ? 'flex' : 'none'};">
          <canvas
            id="active-game-canvas"
            class="game-canvas"
            tabindex="0"
            role="application"
            aria-label="${game.title}. ${game.instruction}"
          ></canvas>
        </div>

        <!-- Panel host (used for Soundscape Mixer and Slow Pattern Builder) -->
        <div id="game-panel-host" style="display: ${game.mode === 'panel' ? 'block' : 'none'};"></div>

        <!-- Instruction bar sits OUTSIDE the canvas so it never overlaps drawing area on mobile -->
        <div class="game-instruction-bar" id="game-instruction">
          <span>${game.instruction}</span>
        </div>
      </section>
    </div>
  `;
}

export function initGamesHandlers() {
  const viewport = document.getElementById('game-viewport');
  const canvas = document.getElementById('active-game-canvas');
  const panelHost = document.getElementById('game-panel-host');
  const extraControls = document.getElementById('game-extra-controls');
  const stillWrap = document.getElementById('wrap-game-still');
  const stillToggle = document.getElementById('game-still-toggle');
  const pauseBtn = document.getElementById('btn-game-pause');
  const resetBtn = document.getElementById('btn-game-reset');
  const chips = document.querySelectorAll('[data-game-id]');

  if (!viewport || !canvas || !panelHost) return;

  activePauseState = false;

  function sizeCanvasDpr(onResized) {
    const rect = viewport.getBoundingClientRect();
    const cssW = Math.max(260, Math.floor(rect.width));
    const cssH = Math.max(260, Math.floor(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.floor(cssW * dpr);
    const targetH = Math.floor(cssH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (onResized) onResized(cssW, cssH, ctx);
    return { cssW, cssH, ctx };
  }

  function clearLegacyCanvasHandlers() {
    canvas.onclick = null;
    canvas.onmousedown = null;
    canvas.onmousemove = null;
    canvas.ontouchstart = null;
    canvas.ontouchmove = null;
    window.onmouseup = null;
    window.ontouchend = null;
  }

  function attachResponsiveObserver(onResizeCallback) {
    const handle = () => sizeCanvasDpr(onResizeCallback);
    window.addEventListener('resize', handle);
    window.addEventListener('orientationchange', handle);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handle);
      ro.observe(viewport);
    }
    return () => {
      window.removeEventListener('resize', handle);
      window.removeEventListener('orientationchange', handle);
      if (ro) ro.disconnect();
    };
  }

  function syncPauseButton() {
    if (!pauseBtn) return;
    pauseBtn.setAttribute('aria-pressed', String(activePauseState));
    pauseBtn.innerHTML = activePauseState
      ? `${iconSvg('play_arrow', { size: 15 })}<span>Resume</span>`
      : `${iconSvg('pause', { size: 15 })}<span>Pause</span>`;
  }

  function syncGameHeader(g) {
    const titleEl = document.getElementById('game-title');
    const subEl = document.getElementById('game-subtitle');
    const instrEl = document.getElementById('game-instruction');
    if (titleEl) titleEl.textContent = g.title;
    if (subEl) subEl.textContent = g.subtitle;
    if (instrEl) instrEl.innerHTML = `<span>${g.instruction}</span>`;
    canvas.setAttribute('aria-label', `${g.title}. ${g.instruction}`);

    const isCanvas = g.mode === 'canvas';
    viewport.style.display = isCanvas ? 'flex' : 'none';
    panelHost.style.display = isCanvas ? 'none' : 'block';
    if (stillWrap) stillWrap.style.display = isCanvas && g.id !== 'zen-garden' ? 'inline-flex' : 'none';
    if (pauseBtn) pauseBtn.style.display = isCanvas && g.id !== 'zen-garden' ? 'inline-flex' : 'none';
    if (extraControls) {
      extraControls.innerHTML = '';
      extraControls.style.display = 'none';
    }
  }

  function startSelectedGame() {
    stopCurrentActivityOnly();
    clearLegacyCanvasHandlers();
    activePauseState = false;
    syncPauseButton();

    const g = GAMES[currentGameId];
    syncGameHeader(g);

    if (currentGameId !== 'soundscape-mixer') {
      audioService.stopAllSoundscapes();
    }

    if (g.mode === 'panel') {
      if (currentGameId === 'soundscape-mixer') initSoundscapeMixer(panelHost);
      if (currentGameId === 'pattern-builder') initPatternBuilder(panelHost);
      return;
    }

    const { cssW, cssH, ctx } = sizeCanvasDpr();
    if (!ctx) return;
    ctx.clearRect(0, 0, cssW, cssH);

    switch (currentGameId) {
      case 'colour-flow': initColourFlow(canvas, cssW, cssH); break;
      case 'cloud-drift': initCloudDrift(canvas, cssW, cssH); break;
      case 'bubble-pop': initBubblePop(canvas, cssW, cssH); break;
      case 'zen-garden': initZenGarden(canvas, cssW, cssH); break;
      case 'ripple-pond': initRipplePond(canvas, cssW, cssH); break;
      case 'focus-dot': initFocusDot(canvas, cssW, cssH); break;
    }
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => {
        c.classList.remove('active');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');
      currentGameId = chip.dataset.gameId;
      startSelectedGame();
    });
  });

  stillToggle?.addEventListener('change', () => {
    activeStillOverride = Boolean(stillToggle.checked);
    window.dispatchEvent(new CustomEvent('mindcare:game_motion_change'));
  });

  pauseBtn?.addEventListener('click', () => {
    activePauseState = !activePauseState;
    syncPauseButton();
    window.dispatchEvent(new CustomEvent('mindcare:game_motion_change'));
  });

  resetBtn?.addEventListener('click', startSelectedGame);

  /* =========================================================
   * 1. SOUNDSCAPE MIXER (locally synthesized, OFF by default)
   * ========================================================= */
  function initSoundscapeMixer(host) {
    const channelState = {
      rain: { enabled: false, volume: 35 },
      wind: { enabled: false, volume: 30 },
      stream: { enabled: false, volume: 25 },
      tone: { enabled: false, volume: 20 }
    };
    let isMuted = false;

    host.innerHTML = `
      <div class="soundscape-panel">
        <div class="soundscape-header">
          <div>
            <div style="font-size: var(--font-size-sm); font-weight: 700; color: var(--text-main);">Local Ambient Sound Mixer</div>
            <div style="font-size: 12px; color: var(--text-muted);">Generated inside your browser with Web Audio. No audio files downloaded, no tracking, no microphone access.</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-soundscape-mute" aria-pressed="false">
            ${iconSvg('volume_up', { size: 16 })}
            <span id="soundscape-mute-text">Mute All</span>
          </button>
        </div>

        <div class="soundscape-grid">
          ${SOUNDSCAPE_CHANNELS.map(ch => `
            <div class="soundscape-channel" data-channel-card="${ch.id}">
              <div class="soundscape-channel-top">
                <span class="soundscape-channel-name">
                  ${iconSvg(ch.icon, { size: 17 })}
                  <span>${ch.label}</span>
                </span>
                <button
                  type="button"
                  class="btn btn-secondary btn-sm btn-soundscape-toggle"
                  data-channel-toggle="${ch.id}"
                  aria-pressed="false"
                  aria-label="Toggle ${ch.label}"
                >
                  Off
                </button>
              </div>
              <div style="font-size: 12px; color: var(--text-muted);">${ch.desc}</div>
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <label for="soundscape-vol-${ch.id}" style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: var(--text-main);">
                  <span>Volume</span>
                  <span id="soundscape-vol-val-${ch.id}">${channelState[ch.id].volume}%</span>
                </label>
                <input
                  id="soundscape-vol-${ch.id}"
                  class="soundscape-slider"
                  type="range"
                  min="0"
                  max="100"
                  value="${channelState[ch.id].volume}"
                  data-channel-vol="${ch.id}"
                />
              </div>
            </div>
          `).join('')}
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px;">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-soundscape-stop-all">Turn All Off</button>
        </div>
      </div>
    `;

    const muteBtn = host.querySelector('#btn-soundscape-mute');
    const muteText = host.querySelector('#soundscape-mute-text');
    const stopAllBtn = host.querySelector('#btn-soundscape-stop-all');

    function syncChannelUi(id) {
      const st = channelState[id];
      const card = host.querySelector(`[data-channel-card="${id}"]`);
      const btn = host.querySelector(`[data-channel-toggle="${id}"]`);
      const readout = host.querySelector(`#soundscape-vol-val-${id}`);
      if (card) card.classList.toggle('active', st.enabled && !isMuted);
      if (btn) {
        btn.setAttribute('aria-pressed', String(st.enabled));
        btn.textContent = st.enabled ? 'On' : 'Off';
        btn.classList.toggle('btn-primary', st.enabled);
        btn.classList.toggle('btn-secondary', !st.enabled);
      }
      if (readout) readout.textContent = `${st.volume}%`;
    }

    host.querySelectorAll('[data-channel-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.channelToggle;
        channelState[id].enabled = !channelState[id].enabled;
        if (channelState[id].enabled) {
          audioService.setSoundscapeMuted(isMuted);
          audioService.setSoundscapeChannel(id, channelState[id].volume / 100);
        } else {
          audioService.stopSoundscapeChannel(id);
        }
        syncChannelUi(id);
      });
    });

    host.querySelectorAll('[data-channel-vol]').forEach(slider => {
      slider.addEventListener('input', () => {
        const id = slider.dataset.channelVol;
        const val = Number(slider.value);
        channelState[id].volume = val;
        if (channelState[id].enabled) {
          audioService.setSoundscapeChannel(id, val / 100);
        }
        syncChannelUi(id);
      });
    });

    muteBtn?.addEventListener('click', () => {
      isMuted = !isMuted;
      audioService.setSoundscapeMuted(isMuted);
      muteBtn.setAttribute('aria-pressed', String(isMuted));
      muteBtn.innerHTML = isMuted
        ? `${iconSvg('volume_off', { size: 16 })}<span id="soundscape-mute-text">Unmute All</span>`
        : `${iconSvg('volume_up', { size: 16 })}<span id="soundscape-mute-text">Mute All</span>`;
      Object.keys(channelState).forEach(syncChannelUi);
    });

    stopAllBtn?.addEventListener('click', () => {
      audioService.stopAllSoundscapes();
      Object.keys(channelState).forEach(id => {
        channelState[id].enabled = false;
        syncChannelUi(id);
      });
    });

    activeCleanup = () => {
      audioService.stopAllSoundscapes();
    };
  }

  /* =========================================================
   * 2. SLOW PATTERN BUILDER (accessible, no score/timer)
   * ========================================================= */
  function initPatternBuilder(host) {
    let gridSize = 4;
    let selectedColor = PATTERN_COLORS[0].hex;
    let selectedShape = 'circle';
    let cells = new Array(gridSize * gridSize).fill(null);
    let history = [];
    let repeatPreview = true;

    function cloneCells() {
      return cells.map(c => (c ? { ...c } : null));
    }

    function renderBuilder() {
      const miniSize = 16;
      const cellCount = gridSize * gridSize;
      if (cells.length !== cellCount) cells = new Array(cellCount).fill(null);

      host.innerHTML = `
        <div class="pattern-builder">
          <div class="pattern-toolbar">
            <div class="pattern-tool-group">
              <span class="pattern-tool-label">1. Color</span>
              <div class="pattern-swatch-row" role="group" aria-label="Choose a color">
                ${PATTERN_COLORS.map(c => `
                  <button
                    type="button"
                    class="pattern-color-btn ${selectedColor === c.hex ? 'active' : ''}"
                    style="background: ${c.hex};"
                    data-pat-color="${c.hex}"
                    aria-label="${c.label}"
                    aria-pressed="${selectedColor === c.hex ? 'true' : 'false'}"
                  ></button>
                `).join('')}
              </div>
            </div>

            <div class="pattern-tool-group">
              <span class="pattern-tool-label">2. Shape</span>
              <div class="pattern-swatch-row" role="group" aria-label="Choose a shape">
                ${PATTERN_SHAPES.map(s => `
                  <button
                    type="button"
                    class="pattern-shape-btn ${selectedShape === s.id ? 'active' : ''}"
                    data-pat-shape="${s.id}"
                    aria-pressed="${selectedShape === s.id ? 'true' : 'false'}"
                  >
                    ${renderShapeSvg(s.id, selectedShape === s.id ? selectedColor : '#64748b', 16)}
                    <span>${s.label}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="pattern-tool-group">
              <span class="pattern-tool-label">Grid</span>
              <div class="pattern-swatch-row">
                <button type="button" class="pattern-shape-btn ${gridSize === 4 ? 'active' : ''}" data-pat-size="4" aria-pressed="${gridSize === 4}">4×4</button>
                <button type="button" class="pattern-shape-btn ${gridSize === 6 ? 'active' : ''}" data-pat-size="6" aria-pressed="${gridSize === 6}">6×6</button>
                <button type="button" class="pattern-shape-btn" id="btn-pat-undo" ${history.length === 0 ? 'disabled' : ''}>
                  ${iconSvg('undo', { size: 14 })}
                  <span>Undo</span>
                </button>
                <button type="button" class="pattern-shape-btn" id="btn-pat-seed">Gentle seed</button>
                <button type="button" class="pattern-shape-btn" id="btn-pat-clear">Clear</button>
              </div>
            </div>
          </div>

          <div class="pattern-boards-wrap">
            <div
              class="pattern-grid"
              id="pattern-grid"
              role="grid"
              aria-label="Slow pattern builder ${gridSize} by ${gridSize} tile"
              style="grid-template-columns: repeat(${gridSize}, auto);"
            >
              ${cells.map((cell, idx) => {
                const row = Math.floor(idx / gridSize) + 1;
                const col = (idx % gridSize) + 1;
                const label = cell
                  ? `Row ${row}, column ${col}: ${cell.shape} in color. Press Enter or Space to replace or clear.`
                  : `Row ${row}, column ${col}: empty. Press Enter or Space to place shape.`;
                return `
                  <button
                    type="button"
                    class="pattern-cell"
                    data-cell-idx="${idx}"
                    aria-label="${label}"
                  >
                    ${cell ? renderShapeSvg(cell.shape, cell.color, 26) : ''}
                  </button>
                `;
              }).join('')}
            </div>

            ${repeatPreview ? `
              <div class="pattern-repeat-preview" aria-label="2 by 2 repeating pattern preview">
                <span class="pattern-tool-label">Repeating tile preview</span>
                <div class="pattern-repeat-grid">
                  ${[0, 1, 2, 3].map(() => `
                    <div class="pattern-mini-tile" style="grid-template-columns: repeat(${gridSize}, auto);">
                      ${cells.map(cell => `
                        <div class="pattern-mini-cell">
                          ${cell ? renderShapeSvg(cell.shape, cell.color, miniSize - 4) : ''}
                        </div>
                      `).join('')}
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      host.querySelectorAll('[data-pat-color]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedColor = btn.dataset.patColor;
          renderBuilder();
        });
      });

      host.querySelectorAll('[data-pat-shape]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedShape = btn.dataset.patShape;
          renderBuilder();
        });
      });

      host.querySelectorAll('[data-pat-size]').forEach(btn => {
        btn.addEventListener('click', () => {
          const next = Number(btn.dataset.patSize);
          if (next === gridSize) return;
          history.push(cloneCells());
          gridSize = next;
          cells = new Array(gridSize * gridSize).fill(null);
          renderBuilder();
        });
      });

      host.querySelector('#btn-pat-undo')?.addEventListener('click', () => {
        if (history.length === 0) return;
        const prev = history.pop();
        const prevSize = Math.round(Math.sqrt(prev.length));
        if (prevSize === 4 || prevSize === 6) gridSize = prevSize;
        cells = prev;
        renderBuilder();
      });

      host.querySelector('#btn-pat-clear')?.addEventListener('click', () => {
        history.push(cloneCells());
        cells = new Array(gridSize * gridSize).fill(null);
        renderBuilder();
      });

      host.querySelector('#btn-pat-seed')?.addEventListener('click', () => {
        history.push(cloneCells());
        cells = cells.map((_, idx) => {
          const r = Math.floor(idx / gridSize);
          const c = idx % gridSize;
          if ((r + c) % 2 === 0) {
            return {
              shape: PATTERN_SHAPES[(r + c) % PATTERN_SHAPES.length].id,
              color: PATTERN_COLORS[(r + c) % PATTERN_COLORS.length].hex
            };
          }
          return null;
        });
        renderBuilder();
      });

      const gridEl = host.querySelector('#pattern-grid');
      gridEl?.querySelectorAll('[data-cell-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.cellIdx);
          history.push(cloneCells());
          const existing = cells[idx];
          if (existing && existing.shape === selectedShape && existing.color === selectedColor) {
            cells[idx] = null;
          } else {
            cells[idx] = { shape: selectedShape, color: selectedColor };
          }
          renderBuilder();
          host.querySelector(`[data-cell-idx="${idx}"]`)?.focus();
        });

        btn.addEventListener('keydown', (e) => {
          const idx = Number(btn.dataset.cellIdx);
          let target = null;
          if (e.key === 'ArrowRight') target = Math.min(cells.length - 1, idx + 1);
          if (e.key === 'ArrowLeft') target = Math.max(0, idx - 1);
          if (e.key === 'ArrowDown') target = Math.min(cells.length - 1, idx + gridSize);
          if (e.key === 'ArrowUp') target = Math.max(0, idx - gridSize);
          if (target !== null) {
            e.preventDefault();
            host.querySelector(`[data-cell-idx="${target}"]`)?.focus();
          }
        });
      });
    }

    renderBuilder();
    activeCleanup = () => {};
  }

  /* =========================================================
   * 3. COLOUR FLOW (investigated & fixed!)
   * - DPR responsive sizing with ResizeObserver + orientationchange
   * - Unified PointerEvent (mouse + touch + pen), zero stale trails
   * - Normalized coordinates via colourFlowEngine so resize never clips/strands orbs
   * - Explicit rgba(r,g,b,0) gradient stops (no muddy gray/flicker)
   * - Respects Pause, Still mode, and prefers-reduced-motion live
   * - Full keyboard arrow control + palette switcher
   * ========================================================= */
  function initColourFlow(c, initialW, initialH) {
    let width = initialW;
    let height = initialH;
    let paletteId = 'sanctuary';
    let orbs = createColourFlowOrbs(width, height, paletteId);
    let pointer = null;
    let lastTs = 0;

    if (extraControls) {
      extraControls.style.display = 'flex';
      extraControls.innerHTML = Object.values(COLOUR_FLOW_PALETTES).map(p => `
        <button
          type="button"
          class="chip ${p.id === paletteId ? 'active' : ''}"
          data-cf-palette="${p.id}"
          aria-pressed="${p.id === paletteId ? 'true' : 'false'}"
        >
          ${p.label}
        </button>
      `).join('');

      extraControls.querySelectorAll('[data-cf-palette]').forEach(btn => {
        btn.addEventListener('click', () => {
          paletteId = btn.dataset.cfPalette;
          extraControls.querySelectorAll('[data-cf-palette]').forEach(b => {
            const active = b.dataset.cfPalette === paletteId;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          drawFrame(false, 0.016);
        });
      });
    }

    function drawFrame(animate, dtSeconds) {
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const palette = COLOUR_FLOW_PALETTES[paletteId] || COLOUR_FLOW_PALETTES.sanctuary;

      orbs = stepColourFlowOrbs(orbs, width, height, {
        dtSeconds,
        animate,
        pointer,
        paletteId
      });

      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      for (const orb of orbs) {
        const cx = orb.nx * width;
        const cy = orb.ny * height;
        const r = Math.max(20, orb.r);
        const grad = ctx.createRadialGradient(cx, cy, Math.max(2, r * 0.08), cx, cy, r);
        grad.addColorStop(0, formatRgba(orb.currentColor, orb.alpha));
        grad.addColorStop(0.55, formatRgba(orb.currentColor, orb.alpha * 0.45));
        grad.addColorStop(1, formatRgba(orb.currentColor, 0));
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }

    function canAnimate() {
      return !activePauseState && !isReducedMotionPreferred();
    }

    function tick(ts) {
      if (!canAnimate()) {
        animationFrameId = null;
        return;
      }
      const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 0.016;
      lastTs = ts;
      drawFrame(true, dt);
      animationFrameId = requestAnimationFrame(tick);
    }

    function syncMotion() {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      lastTs = 0;
      if (canAnimate()) {
        animationFrameId = requestAnimationFrame(tick);
      } else {
        drawFrame(false, 0.016);
      }
    }

    function updatePointerFromEvent(e) {
      const rect = c.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer = {
        nx: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
        ny: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
      };
      if (!canAnimate()) {
        drawFrame(false, 0.016);
      }
    }

    const onPointerDown = (e) => {
      updatePointerFromEvent(e);
      if (c.setPointerCapture && e.pointerId !== undefined) {
        try { c.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      }
    };
    const onPointerMove = (e) => updatePointerFromEvent(e);
    const onPointerEnd = () => { pointer = null; };
    const onKeyDown = (e) => {
      const step = 0.06;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) return;
      e.preventDefault();
      if (e.key === ' ') {
        const ids = Object.keys(COLOUR_FLOW_PALETTES);
        paletteId = ids[(ids.indexOf(paletteId) + 1) % ids.length];
        extraControls?.querySelectorAll('[data-cf-palette]').forEach(b => {
          const active = b.dataset.cfPalette === paletteId;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        drawFrame(false, 0.016);
        return;
      }
      const cur = orbs[0] || { nx: 0.5, ny: 0.5 };
      let nextNx = cur.nx;
      let nextNy = cur.ny;
      if (e.key === 'ArrowLeft') nextNx -= step;
      if (e.key === 'ArrowRight') nextNx += step;
      if (e.key === 'ArrowUp') nextNy -= step;
      if (e.key === 'ArrowDown') nextNy += step;
      pointer = { nx: Math.min(0.95, Math.max(0.05, nextNx)), ny: Math.min(0.95, Math.max(0.05, nextNy)) };
      drawFrame(false, 0.016);
      pointer = null;
    };

    c.addEventListener('pointerdown', onPointerDown);
    c.addEventListener('pointermove', onPointerMove);
    c.addEventListener('pointerup', onPointerEnd);
    c.addEventListener('pointercancel', onPointerEnd);
    c.addEventListener('pointerleave', onPointerEnd);
    c.addEventListener('keydown', onKeyDown);

    const onMotionChange = () => {
      if (mq.matches && stillToggle) stillToggle.checked = true;
      syncMotion();
    };
    window.addEventListener('mindcare:game_motion_change', onMotionChange);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener?.('change', onMotionChange);

    const cleanupResize = attachResponsiveObserver((newW, newH) => {
      width = newW;
      height = newH;
      orbs = resizeColourFlowOrbs(orbs, width, height);
      drawFrame(false, 0.016);
    });

    activeCleanup = () => {
      c.removeEventListener('pointerdown', onPointerDown);
      c.removeEventListener('pointermove', onPointerMove);
      c.removeEventListener('pointerup', onPointerEnd);
      c.removeEventListener('pointercancel', onPointerEnd);
      c.removeEventListener('pointerleave', onPointerEnd);
      c.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mindcare:game_motion_change', onMotionChange);
      mq.removeEventListener?.('change', onMotionChange);
      cleanupResize();
    };

    drawFrame(false, 0.016);
    syncMotion();
  }

  /* =========================================================
   * 4. CLOUD DRIFT (quiet changing clouds, drag/keyboard, still mode)
   * ========================================================= */
  function initCloudDrift(c, initialW, initialH) {
    let width = initialW;
    let height = initialH;
    let skyIndex = 0;
    const skies = [
      { label: 'Morning Mist', top: '#dfeaf0', bottom: '#f7f5ef' },
      { label: 'Soft Dusk', top: '#e4e0ef', bottom: '#f8ece6' },
      { label: 'Pale Sage', top: '#e2ece5', bottom: '#f8faf6' }
    ];
    let clouds = [
      { nx: 0.22, ny: 0.28, scale: 1.05, speed: 0.00018, morph: 0.0 },
      { nx: 0.62, ny: 0.42, scale: 1.25, speed: 0.00012, morph: 1.7 },
      { nx: 0.40, ny: 0.68, scale: 0.90, speed: 0.00022, morph: 3.1 },
      { nx: 0.80, ny: 0.24, scale: 0.78, speed: 0.00015, morph: 4.5 }
    ];
    let draggingIdx = -1;
    let selectedIdx = 0;
    let lastTs = 0;

    if (extraControls) {
      extraControls.style.display = 'flex';
      extraControls.innerHTML = skies.map((s, idx) => `
        <button type="button" class="chip ${idx === skyIndex ? 'active' : ''}" data-sky-idx="${idx}" aria-pressed="${idx === skyIndex}">
          ${s.label}
        </button>
      `).join('');
      extraControls.querySelectorAll('[data-sky-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          skyIndex = Number(btn.dataset.skyIdx);
          extraControls.querySelectorAll('[data-sky-idx]').forEach((b, i) => {
            b.classList.toggle('active', i === skyIndex);
            b.setAttribute('aria-pressed', String(i === skyIndex));
          });
          draw(false, 0.016);
        });
      });
    }

    function drawCloud(ctx, cx, cy, scale, morph, isSelected) {
      const puffs = [
        { dx: -38 * scale, dy: 6 * scale, rx: 32 * scale, ry: 22 * scale },
        { dx: -10 * scale, dy: (-10 + Math.sin(morph) * 3) * scale, rx: 40 * scale, ry: 28 * scale },
        { dx: 24 * scale, dy: (-4 + Math.cos(morph) * 3) * scale, rx: 34 * scale, ry: 24 * scale },
        { dx: 46 * scale, dy: 8 * scale, rx: 24 * scale, ry: 18 * scale }
      ];
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
      ctx.strokeStyle = isSelected ? 'rgba(49, 99, 66, 0.35)' : 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = isSelected ? 2 : 1;
      for (const p of puffs) {
        ctx.beginPath();
        ctx.ellipse(cx + p.dx, cy + p.dy, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.roundRect(cx - 56 * scale, cy + 2 * scale, 112 * scale, 26 * scale, 14 * scale);
      ctx.fill();
      if (isSelected) {
        ctx.strokeStyle = 'rgba(49, 99, 66, 0.25)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 4 * scale, 72 * scale, 40 * scale, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function draw(animate, dt) {
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const sky = skies[skyIndex];
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, sky.top);
      grad.addColorStop(1, sky.bottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      clouds.forEach((cl, idx) => {
        if (animate && idx !== draggingIdx) {
          cl.nx += cl.speed * (dt / 0.016);
          if (cl.nx > 1.16) cl.nx = -0.16;
          cl.morph += dt * 0.45;
        }
        drawCloud(ctx, cl.nx * width, cl.ny * height, cl.scale * Math.min(1.15, Math.max(0.65, width / 640)), cl.morph, idx === selectedIdx && document.activeElement === c);
      });
    }

    function canAnimate() {
      return !activePauseState && !isReducedMotionPreferred();
    }

    function tick(ts) {
      if (!canAnimate()) {
        animationFrameId = null;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      draw(true, dt);
      animationFrameId = requestAnimationFrame(tick);
    }

    function syncMotion() {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      lastTs = 0;
      if (canAnimate()) animationFrameId = requestAnimationFrame(tick);
      else draw(false, 0.016);
    }

    function getPt(e) {
      const rect = c.getBoundingClientRect();
      return {
        nx: (e.clientX - rect.left) / Math.max(1, rect.width),
        ny: (e.clientY - rect.top) / Math.max(1, rect.height)
      };
    }

    const onDown = (e) => {
      const pt = getPt(e);
      let best = -1;
      let bestDist = 0.2;
      clouds.forEach((cl, idx) => {
        const d = Math.hypot(pt.nx - cl.nx, pt.ny - cl.ny);
        if (d < bestDist) { bestDist = d; best = idx; }
      });
      if (best !== -1) {
        draggingIdx = best;
        selectedIdx = best;
        try { c.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
      }
    };
    const onMove = (e) => {
      if (draggingIdx === -1) return;
      const pt = getPt(e);
      clouds[draggingIdx].nx = Math.min(0.95, Math.max(0.05, pt.nx));
      clouds[draggingIdx].ny = Math.min(0.88, Math.max(0.12, pt.ny));
      if (!canAnimate()) draw(false, 0.016);
    };
    const onUp = () => { draggingIdx = -1; };
    const onKey = (e) => {
      if (e.key === 'Tab') return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
        const cl = clouds[selectedIdx];
        if (e.key === 'ArrowLeft') cl.nx = Math.max(0.08, cl.nx - 0.05);
        if (e.key === 'ArrowRight') cl.nx = Math.min(0.92, cl.nx + 0.05);
        if (e.key === 'ArrowUp') cl.ny = Math.max(0.12, cl.ny - 0.05);
        if (e.key === 'ArrowDown') cl.ny = Math.min(0.88, cl.ny + 0.05);
        if (e.key === ' ') skyIndex = (skyIndex + 1) % skies.length;
        draw(false, 0.016);
      }
    };

    c.addEventListener('pointerdown', onDown);
    c.addEventListener('pointermove', onMove);
    c.addEventListener('pointerup', onUp);
    c.addEventListener('pointercancel', onUp);
    c.addEventListener('keydown', onKey);
    const onMotionChange = () => {
      if (mq.matches && stillToggle) stillToggle.checked = true;
      syncMotion();
    };
    window.addEventListener('mindcare:game_motion_change', onMotionChange);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener?.('change', onMotionChange);

    const cleanupResize = attachResponsiveObserver((nw, nh) => {
      width = nw;
      height = nh;
      draw(false, 0.016);
    });

    activeCleanup = () => {
      c.removeEventListener('pointerdown', onDown);
      c.removeEventListener('pointermove', onMove);
      c.removeEventListener('pointerup', onUp);
      c.removeEventListener('pointercancel', onUp);
      c.removeEventListener('keydown', onKey);
      window.removeEventListener('mindcare:game_motion_change', onMotionChange);
      mq.removeEventListener?.('change', onMotionChange);
      cleanupResize();
    };

    draw(false, 0.016);
    syncMotion();
  }

  /* =========================================================
   * 5. BUBBLE POP CALM
   * ========================================================= */
  function initBubblePop(c, initialW, initialH) {
    let width = initialW;
    let height = initialH;
    const colors = ['rgba(74, 124, 89, 0.42)', 'rgba(92, 86, 155, 0.36)', 'rgba(214, 158, 46, 0.36)', 'rgba(96, 165, 250, 0.38)'];
    const bubbles = Array.from({ length: 14 }, (_, i) => ({
      nx: 0.1 + Math.random() * 0.8,
      ny: 0.1 + Math.random() * 0.85,
      r: 20 + Math.random() * 22,
      speed: 0.0012 + Math.random() * 0.0012,
      color: colors[i % colors.length]
    }));

    function drawFrame(animate) {
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#f9faf9';
      ctx.fillRect(0, 0, width, height);
      bubbles.forEach(b => {
        if (animate) {
          b.ny -= b.speed;
          if (b.ny < -0.1) { b.ny = 1.08; b.nx = 0.08 + Math.random() * 0.84; }
        }
        const x = b.nx * width;
        const y = b.ny * height;
        ctx.beginPath();
        ctx.arc(x, y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.stroke();
      });
    }

    function canAnimate() { return !activePauseState && !isReducedMotionPreferred(); }
    function tick() {
      if (!canAnimate()) { animationFrameId = null; return; }
      drawFrame(true);
      animationFrameId = requestAnimationFrame(tick);
    }
    function syncMotion() {
      if (animationFrameId) { cancelAnimationFrame(animationFrameId); animationFrameId = null; }
      if (canAnimate()) animationFrameId = requestAnimationFrame(tick);
      else drawFrame(false);
    }

    const onDown = (e) => {
      const rect = c.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      for (const b of bubbles) {
        if (Math.hypot(cx - b.nx * width, cy - b.ny * height) < b.r + 8) {
          b.nx = 0.1 + Math.random() * 0.8;
          b.ny = canAnimate() ? 1.05 : 0.15 + Math.random() * 0.7;
          audioService.playBubblePop();
          if (!canAnimate()) drawFrame(false);
          break;
        }
      }
    };
    const onKey = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        const b = bubbles[Math.floor(Math.random() * bubbles.length)];
        b.nx = 0.1 + Math.random() * 0.8;
        b.ny = 0.15 + Math.random() * 0.7;
        audioService.playBubblePop();
        if (!canAnimate()) drawFrame(false);
      }
    };

    c.addEventListener('pointerdown', onDown);
    c.addEventListener('keydown', onKey);
    window.addEventListener('mindcare:game_motion_change', syncMotion);
    const cleanupResize = attachResponsiveObserver((nw, nh) => { width = nw; height = nh; drawFrame(false); });

    activeCleanup = () => {
      c.removeEventListener('pointerdown', onDown);
      c.removeEventListener('keydown', onKey);
      window.removeEventListener('mindcare:game_motion_change', syncMotion);
      cleanupResize();
    };
    drawFrame(false);
    syncMotion();
  }

  /* =========================================================
   * 6. ZEN SAND GARDEN (unified PointerEvent + keyboard rake)
   * ========================================================= */
  function initZenGarden(c, initialW, initialH) {
    let width = initialW;
    let height = initialH;
    let strokes = [];
    let isDrawing = false;
    let lastPt = null;
    let cursorPt = { nx: 0.5, ny: 0.5 };

    function renderBase(ctx) {
      ctx.fillStyle = '#f4ede2';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(215, 196, 172, 0.55)';
      ctx.lineWidth = 2;
      for (let y = 26; y < height; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(170, 148, 120, 0.78)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const seg of strokes) {
        for (let offset = -8; offset <= 8; offset += 8) {
          ctx.beginPath();
          ctx.moveTo(seg.x1 * width + offset, seg.y1 * height);
          ctx.lineTo(seg.x2 * width + offset, seg.y2 * height);
          ctx.stroke();
        }
      }
    }

    function getPt(e) {
      const rect = c.getBoundingClientRect();
      return {
        nx: Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width))),
        ny: Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)))
      };
    }

    const onDown = (e) => {
      isDrawing = true;
      lastPt = getPt(e);
      cursorPt = lastPt;
      try { c.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
    };
    const onMove = (e) => {
      if (!isDrawing || !lastPt) return;
      const pt = getPt(e);
      strokes.push({ x1: lastPt.nx, y1: lastPt.ny, x2: pt.nx, y2: pt.ny });
      if (strokes.length > 1500) strokes.shift();
      lastPt = pt;
      cursorPt = pt;
      const ctx = c.getContext('2d');
      if (ctx) renderBase(ctx);
    };
    const onUp = () => { isDrawing = false; lastPt = null; };
    const onKey = (e) => {
      const step = 0.04;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const next = { ...cursorPt };
      if (e.key === 'ArrowLeft') next.nx = Math.max(0.03, next.nx - step);
      if (e.key === 'ArrowRight') next.nx = Math.min(0.97, next.nx + step);
      if (e.key === 'ArrowUp') next.ny = Math.max(0.03, next.ny - step);
      if (e.key === 'ArrowDown') next.ny = Math.min(0.97, next.ny + step);
      strokes.push({ x1: cursorPt.nx, y1: cursorPt.ny, x2: next.nx, y2: next.ny });
      cursorPt = next;
      const ctx = c.getContext('2d');
      if (ctx) renderBase(ctx);
    };

    c.addEventListener('pointerdown', onDown);
    c.addEventListener('pointermove', onMove);
    c.addEventListener('pointerup', onUp);
    c.addEventListener('pointercancel', onUp);
    c.addEventListener('keydown', onKey);
    const cleanupResize = attachResponsiveObserver((nw, nh, ctx) => {
      width = nw; height = nh;
      if (ctx) renderBase(ctx);
    });

    activeCleanup = () => {
      c.removeEventListener('pointerdown', onDown);
      c.removeEventListener('pointermove', onMove);
      c.removeEventListener('pointerup', onUp);
      c.removeEventListener('pointercancel', onUp);
      c.removeEventListener('keydown', onKey);
      cleanupResize();
    };
    const ctx = c.getContext('2d');
    if (ctx) renderBase(ctx);
  }

  /* =========================================================
   * 7. RIPPLE POND (PointerEvent + keyboard + responsive)
   * ========================================================= */
  function initRipplePond(c, initialW, initialH) {
    let width = initialW;
    let height = initialH;
    const ripples = [];

    function draw(animate) {
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#e8f2f4');
      grad.addColorStop(1, '#d5e6e8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        ctx.beginPath();
        ctx.arc(r.nx * width, r.ny * height, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(49, 99, 66, ${Math.max(0, r.alpha)})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        if (animate) {
          r.radius += 1.25;
          r.alpha -= 0.008;
          if (r.alpha <= 0) ripples.splice(i, 1);
        }
      }
    }

    function canAnimate() { return !activePauseState && !isReducedMotionPreferred(); }
    function tick() {
      if (!canAnimate()) { animationFrameId = null; return; }
      draw(true);
      animationFrameId = requestAnimationFrame(tick);
    }
    function syncMotion() {
      if (animationFrameId) { cancelAnimationFrame(animationFrameId); animationFrameId = null; }
      if (canAnimate()) animationFrameId = requestAnimationFrame(tick);
      else draw(false);
    }

    const addRipple = (nx, ny) => {
      ripples.push({ nx, ny, radius: canAnimate() ? 8 : 30, alpha: 0.72 });
      if (ripples.length > 10 && !canAnimate()) ripples.shift();
      audioService.playRippleSound();
      if (!canAnimate()) draw(false);
    };

    const onDown = (e) => {
      const rect = c.getBoundingClientRect();
      addRipple((e.clientX - rect.left) / Math.max(1, rect.width), (e.clientY - rect.top) / Math.max(1, rect.height));
    };
    const onKey = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        addRipple(0.25 + Math.random() * 0.5, 0.25 + Math.random() * 0.5);
      }
    };

    c.addEventListener('pointerdown', onDown);
    c.addEventListener('keydown', onKey);
    window.addEventListener('mindcare:game_motion_change', syncMotion);
    const cleanupResize = attachResponsiveObserver((nw, nh) => { width = nw; height = nh; draw(false); });

    activeCleanup = () => {
      c.removeEventListener('pointerdown', onDown);
      c.removeEventListener('keydown', onKey);
      window.removeEventListener('mindcare:game_motion_change', syncMotion);
      cleanupResize();
    };
    draw(false);
    syncMotion();
  }

  /* =========================================================
   * 8. FOCUS DOT (respects pause, still mode, resize)
   * ========================================================= */
  function initFocusDot(c, initialW, initialH) {
    let width = initialW;
    let height = initialH;
    let angle = 0;

    function draw(animate) {
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#f8f8f7';
      ctx.fillRect(0, 0, width, height);
      const centerX = width / 2;
      const centerY = height / 2;
      const still = !animate;
      const dotX = still ? centerX : centerX + Math.sin(angle) * width * 0.34;
      const dotY = still ? centerY : centerY + Math.sin(angle * 2) * height * 0.24;

      ctx.beginPath();
      ctx.arc(dotX, dotY, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(49, 99, 66, 0.18)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(dotX, dotY, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#316342';
      ctx.fill();

      if (animate) angle += 0.014;
    }

    function canAnimate() { return !activePauseState && !isReducedMotionPreferred(); }
    function tick() {
      if (!canAnimate()) { animationFrameId = null; return; }
      draw(true);
      animationFrameId = requestAnimationFrame(tick);
    }
    function syncMotion() {
      if (animationFrameId) { cancelAnimationFrame(animationFrameId); animationFrameId = null; }
      if (canAnimate()) animationFrameId = requestAnimationFrame(tick);
      else draw(false);
    }

    window.addEventListener('mindcare:game_motion_change', syncMotion);
    const cleanupResize = attachResponsiveObserver((nw, nh) => { width = nw; height = nh; draw(false); });
    activeCleanup = () => {
      window.removeEventListener('mindcare:game_motion_change', syncMotion);
      cleanupResize();
    };
    draw(false);
    syncMotion();
  }

  startSelectedGame();
}
