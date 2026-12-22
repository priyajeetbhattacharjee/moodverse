/**
 * MindCare - Calming Wellness Games & Activities
 * Non-competitive, soothing kinetic and sensory exercises.
 */

import { moodService } from '../services/moodService.js';
import { audioService } from '../services/audioService.js';

export const GAMES = {
  'bubble-pop': {
    id: 'bubble-pop',
    title: 'Bubble Pop Calm',
    subtitle: 'Slow floating bubbles to tap and release kinetic tension',
    instruction: 'Tap or click any floating bubble to gently release it. No scores, no hurry.'
  },
  'zen-garden': {
    id: 'zen-garden',
    title: 'Zen Sand Garden',
    subtitle: 'Rake gentle lines and geometric patterns into soft sand',
    instruction: 'Click and drag across the sand to rake meditative trails. Breathe evenly.'
  },
  'ripple-pond': {
    id: 'ripple-pond',
    title: 'Ripple Pond',
    subtitle: 'Concentric water ripples responding to your touch',
    instruction: 'Touch or click anywhere in the water to generate soothing ripples.'
  },
  'colour-flow': {
    id: 'colour-flow',
    title: 'Colour Flow',
    subtitle: 'Fluid, mood-based harmonic gradients that drift together',
    instruction: 'Drag your cursor to softly swirl and blend the luminous light fields.'
  },
  'focus-dot': {
    id: 'focus-dot',
    title: 'Focus Dot',
    subtitle: 'Gentle ocular tracking for vagal nerve relaxation and grounding',
    instruction: 'Allow your gaze to softly follow the moving orb. Keep your neck relaxed.'
  }
};

let currentGameId = 'zen-garden';
let animationFrameId = null;

export function renderGames(preferredGame = null) {
  const currentMood = moodService.getCurrentMood();
  if (preferredGame && GAMES[preferredGame]) {
    currentGameId = preferredGame;
  } else if (currentMood.recommendedActivity && GAMES[currentMood.recommendedActivity.id]) {
    currentGameId = currentMood.recommendedActivity.id;
  }

  const game = GAMES[currentGameId];

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-xl);">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-md);">
        <div>
          <div style="display: flex; align-items: center; gap: var(--space-xs); margin-bottom: 4px;">
            <span class="badge badge-lavender">Gentle Self-Care</span>
            <span style="font-size: 12px; color: var(--color-primary); font-weight: 600;">Recommended for ${currentMood.label} state</span>
          </div>
          <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em;">
            Calming Wellness Activities
          </h1>
          <p style="font-size: var(--font-size-md); color: var(--text-muted);">
            Low-stimulation interactive spaces designed for presence, sensory relief, and quiet grounding.
          </p>
        </div>
      </div>

      <!-- Activity Selector Tabs -->
      <div class="card" style="padding: var(--space-sm); display: flex; gap: var(--space-xs); overflow-x: auto; flex-wrap: wrap;">
        ${Object.values(GAMES).map(g => `
          <button class="chip ${g.id === currentGameId ? 'active' : ''}" data-game-id="${g.id}">
            <span class="material-symbols-outlined" style="font-size: 18px;">
              ${g.id === 'bubble-pop' ? 'lens' : g.id === 'zen-garden' ? 'grain' : g.id === 'ripple-pond' ? 'water' : g.id === 'colour-flow' ? 'palette' : 'adjust'}
            </span>
            <span>${g.title}</span>
          </button>
        `).join('')}
      </div>

      <!-- Main Game Canvas Container -->
      <div class="card" style="padding: var(--space-md); display: flex; flex-direction: column; gap: var(--space-md);">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-xs);">
          <div>
            <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);" id="game-title">
              ${game.title}
            </h2>
            <p style="font-size: var(--font-size-sm); color: var(--text-muted);" id="game-subtitle">
              ${game.subtitle}
            </p>
          </div>
          <div style="display: flex; gap: var(--space-xs);">
            <button class="btn btn-secondary btn-sm" id="btn-game-reset">
              <span class="material-symbols-outlined" style="font-size: 16px;">restart_alt</span>
              <span>Smooth Canvas</span>
            </button>
          </div>
        </div>

        <div class="game-viewport" id="game-viewport">
          <canvas id="active-game-canvas" class="game-canvas"></canvas>
          <div class="game-instruction-pill" id="game-instruction">${game.instruction}</div>
        </div>
      </div>
    </div>
  `;
}

export function initGamesHandlers() {
  const viewport = document.getElementById('game-viewport');
  const canvas = document.getElementById('active-game-canvas');
  const resetBtn = document.getElementById('btn-game-reset');
  const chips = document.querySelectorAll('[data-game-id]');

  if (!viewport || !canvas) return;

  function setCanvasDimensions() {
    const rect = viewport.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  }

  setCanvasDimensions();
  window.addEventListener('resize', setCanvasDimensions);

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentGameId = chip.dataset.gameId;
      const g = GAMES[currentGameId];
      document.getElementById('game-title').textContent = g.title;
      document.getElementById('game-subtitle').textContent = g.subtitle;
      document.getElementById('game-instruction').textContent = g.instruction;
      startSelectedGame();
    });
  });

  resetBtn?.addEventListener('click', () => {
    startSelectedGame();
  });

  startSelectedGame();

  function cleanupActiveAnimation() {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function startSelectedGame() {
    cleanupActiveAnimation();
    setCanvasDimensions();
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    switch (currentGameId) {
      case 'bubble-pop':
        initBubblePop(canvas, ctx);
        break;
      case 'zen-garden':
        initZenGarden(canvas, ctx);
        break;
      case 'ripple-pond':
        initRipplePond(canvas, ctx);
        break;
      case 'colour-flow':
        initColourFlow(canvas, ctx);
        break;
      case 'focus-dot':
        initFocusDot(canvas, ctx);
        break;
    }
  }

  /* ================= 1. BUBBLE POP CALM ================= */
  function initBubblePop(c, ctx) {
    let bubbles = [];
    const colors = ['rgba(74, 124, 89, 0.45)', 'rgba(92, 86, 155, 0.4)', 'rgba(234, 179, 8, 0.4)', 'rgba(96, 165, 250, 0.4)'];

    for (let i = 0; i < 18; i++) {
      bubbles.push({
        x: Math.random() * c.width,
        y: c.height + Math.random() * 200,
        r: 22 + Math.random() * 28,
        speed: 0.6 + Math.random() * 0.9,
        color: colors[Math.floor(Math.random() * colors.length)],
        popping: false,
        popProgress: 0
      });
    }

    function draw() {
      ctx.fillStyle = '#f9faf9';
      ctx.fillRect(0, 0, c.width, c.height);

      bubbles.forEach(b => {
        if (!b.popping) {
          b.y -= b.speed;
          if (b.y < -b.r * 2) {
            b.y = c.height + b.r;
            b.x = Math.random() * c.width;
          }

          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = b.color;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.stroke();

          // Bubble highlight
          ctx.beginPath();
          ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
          ctx.fill();
        } else {
          // Pop animation
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r + b.popProgress * 15, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(74, 124, 89, ${1 - b.popProgress})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          b.popProgress += 0.08;
          if (b.popProgress >= 1) {
            b.popping = false;
            b.popProgress = 0;
            b.y = c.height + b.r;
            b.x = Math.random() * c.width;
          }
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    }

    c.onclick = (e) => {
      const rect = c.getBoundingClientRect();
      const clickX = e.clientX - rect.x;
      const clickY = e.clientY - rect.y;

      bubbles.forEach(b => {
        const dist = Math.hypot(clickX - b.x, clickY - b.y);
        if (dist < b.r && !b.popping) {
          b.popping = true;
          audioService.playBubblePop();
        }
      });
    };

    draw();
  }

  /* ================= 2. ZEN GARDEN ================= */
  function initZenGarden(c, ctx) {
    // Fill with natural sand color
    ctx.fillStyle = '#f4ede2';
    ctx.fillRect(0, 0, c.width, c.height);

    // Initial peaceful raked horizontal guide lines
    ctx.strokeStyle = 'rgba(215, 196, 172, 0.6)';
    ctx.lineWidth = 2;
    for (let y = 30; y < c.height; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(c.width, y);
      ctx.stroke();
    }

    let isDrawing = false;
    let lastX = 0, lastY = 0;

    function getCoords(e) {
      const rect = c.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    c.onmousedown = c.ontouchstart = (e) => {
      isDrawing = true;
      const coords = getCoords(e);
      lastX = coords.x;
      lastY = coords.y;
    };

    c.onmousemove = c.ontouchmove = (e) => {
      if (!isDrawing) return;
      const coords = getCoords(e);

      // Draw raked sand tines (triple groove)
      for (let offset = -8; offset <= 8; offset += 8) {
        ctx.beginPath();
        ctx.moveTo(lastX + offset, lastY);
        ctx.lineTo(coords.x + offset, coords.y);
        ctx.strokeStyle = 'rgba(180, 160, 134, 0.8)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Soft highlight groove
        ctx.beginPath();
        ctx.moveTo(lastX + offset, lastY + 1);
        ctx.lineTo(coords.x + offset, coords.y + 1);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      lastX = coords.x;
      lastY = coords.y;
    };

    window.onmouseup = window.ontouchend = () => {
      isDrawing = false;
    };
  }

  /* ================= 3. RIPPLE POND ================= */
  function initRipplePond(c, ctx) {
    let ripples = [];

    function draw() {
      // Gentle gradient water surface
      const grad = ctx.createLinearGradient(0, 0, 0, c.height);
      grad.addColorStop(0, '#e8f2f4');
      grad.addColorStop(1, '#d5e6e8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, c.width, c.height);

      ripples.forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(74, 124, 89, ${r.alpha})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius * 0.65, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha * 0.8})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        r.radius += 1.2;
        r.alpha -= 0.007;

        if (r.alpha <= 0) {
          ripples.splice(idx, 1);
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    }

    c.onclick = c.ontouchstart = (e) => {
      const rect = c.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      ripples.push({ x, y, radius: 8, alpha: 0.8 });
      audioService.playRippleSound();
    };

    draw();
  }

  /* ================= 4. COLOUR FLOW ================= */
  function initColourFlow(c, ctx) {
    let orbs = [
      { x: c.width * 0.3, y: c.height * 0.4, r: 110, color: 'rgba(74, 124, 89, 0.35)', vx: 0.5, vy: 0.3 },
      { x: c.width * 0.7, y: c.height * 0.6, r: 130, color: 'rgba(157, 150, 224, 0.35)', vx: -0.4, vy: 0.4 },
      { x: c.width * 0.5, y: c.height * 0.5, r: 90, color: 'rgba(245, 158, 11, 0.25)', vx: 0.3, vy: -0.5 }
    ];

    function draw() {
      ctx.fillStyle = '#fafaf8';
      ctx.fillRect(0, 0, c.width, c.height);

      orbs.forEach(orb => {
        orb.x += orb.vx;
        orb.y += orb.vy;

        if (orb.x < orb.r || orb.x > c.width - orb.r) orb.vx *= -1;
        if (orb.y < orb.r || orb.y > c.height - orb.r) orb.vy *= -1;

        const radial = ctx.createRadialGradient(orb.x, orb.y, 10, orb.x, orb.y, orb.r);
        radial.addColorStop(0, orb.color);
        radial.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = radial;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    }

    c.onmousemove = (e) => {
      const rect = c.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      orbs[0].x += (mouseX - orbs[0].x) * 0.04;
      orbs[0].y += (mouseY - orbs[0].y) * 0.04;
    };

    draw();
  }

  /* ================= 5. FOCUS DOT ================= */
  function initFocusDot(c, ctx) {
    let angle = 0;

    function draw() {
      ctx.fillStyle = '#f8f8f7';
      ctx.fillRect(0, 0, c.width, c.height);

      // Subtle lemniscate (figure-8) trajectory for smooth saccadic ocular movement
      const centerX = c.width / 2;
      const centerY = c.height / 2;
      const scaleX = c.width * 0.35;
      const scaleY = c.height * 0.25;

      const dotX = centerX + Math.sin(angle) * scaleX;
      const dotY = centerY + Math.sin(angle * 2) * scaleY;

      // Soft trail
      ctx.beginPath();
      ctx.arc(dotX, dotY, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(74, 124, 89, 0.2)';
      ctx.fill();

      // Main focus center
      ctx.beginPath();
      ctx.arc(dotX, dotY, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#316342';
      ctx.fill();

      angle += 0.015;
      animationFrameId = requestAnimationFrame(draw);
    }

    draw();
  }
}
