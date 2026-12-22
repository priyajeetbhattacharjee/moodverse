/**
 * MindCare - Pure Colour Flow Engine
 * Handles bounded color interpolation, responsive viewport clamping, and smooth pointer physics.
 * Zero DOM dependencies for unit testing.
 */

export const COLOUR_FLOW_PALETTES = {
  sanctuary: {
    id: 'sanctuary',
    label: 'Sage & Lavender',
    bg: '#faf9f5',
    colors: [
      [74, 124, 89],   // Sage green
      [142, 134, 214], // Soft lavender
      [226, 173, 98]   // Warm amber
    ]
  },
  dusk: {
    id: 'dusk',
    label: 'Mist & Clay',
    bg: '#f7f6f2',
    colors: [
      [96, 146, 160],  // Calm mist blue
      [176, 132, 138], // Muted rose clay
      [186, 164, 126]  // Soft sand
    ]
  },
  meadow: {
    id: 'meadow',
    label: 'Fern & Sunlight',
    bg: '#f8faf6',
    colors: [
      [58, 118, 86],   // Fern
      [126, 170, 128], // Soft moss
      [232, 198, 122]  // Gentle sunlight
    ]
  }
};

export function clampNumber(value, min, max, fallback = min) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function clampByte(value) {
  return Math.round(clampNumber(value, 0, 255, 128));
}

/**
 * Safely formats an RGBA string with clamped values. Prevents NaN or invalid CSS colors.
 */
export function formatRgba(rgb, alpha = 1) {
  const safeRgb = Array.isArray(rgb) && rgb.length >= 3 ? rgb : [120, 150, 130];
  const r = clampByte(safeRgb[0]);
  const g = clampByte(safeRgb[1]);
  const b = clampByte(safeRgb[2]);
  const a = clampNumber(alpha, 0, 1, 0);
  return `rgba(${r}, ${g}, ${b}, ${Math.round(a * 1000) / 1000})`;
}

/**
 * Smoothly blends between two RGB tuples using cosine easing to avoid flicker/jumps.
 */
export function interpolateRgb(fromRgb, toRgb, t) {
  const f = Array.isArray(fromRgb) && fromRgb.length >= 3 ? fromRgb : [120, 150, 130];
  const to = Array.isArray(toRgb) && toRgb.length >= 3 ? toRgb : f;
  const clamped = clampNumber(t, 0, 1, 0);
  const eased = 0.5 - 0.5 * Math.cos(clamped * Math.PI);
  return [
    clampByte(f[0] + (to[0] - f[0]) * eased),
    clampByte(f[1] + (to[1] - f[1]) * eased),
    clampByte(f[2] + (to[2] - f[2]) * eased)
  ];
}

export function getOrbRadius(width, height, factor = 0.28) {
  const minDim = Math.max(120, Math.min(Number(width) || 300, Number(height) || 300));
  return clampNumber(minDim * factor, 44, 190, 80);
}

/**
 * Creates orbs using normalized [0..1] positions so resizing never traps or loses them off-screen.
 */
export function createColourFlowOrbs(width, height, paletteId = 'sanctuary') {
  const palette = COLOUR_FLOW_PALETTES[paletteId] || COLOUR_FLOW_PALETTES.sanctuary;
  const seeds = [
    { nx: 0.30, ny: 0.42, factor: 0.34, vx: 0.0008, vy: 0.0005, alpha: 0.38 },
    { nx: 0.70, ny: 0.58, factor: 0.36, vx: -0.0007, vy: 0.0006, alpha: 0.34 },
    { nx: 0.52, ny: 0.34, factor: 0.28, vx: 0.0005, vy: -0.0007, alpha: 0.28 }
  ];

  return seeds.map((s, idx) => ({
    nx: s.nx,
    ny: s.ny,
    factor: s.factor,
    r: getOrbRadius(width, height, s.factor),
    vx: s.vx,
    vy: s.vy,
    alpha: s.alpha,
    baseColor: palette.colors[idx % palette.colors.length],
    targetColor: palette.colors[(idx + 1) % palette.colors.length],
    currentColor: [...palette.colors[idx % palette.colors.length]],
    colorPhase: idx * 0.33
  }));
}

export function resizeColourFlowOrbs(orbs, width, height) {
  if (!Array.isArray(orbs)) return [];
  const safeW = Math.max(120, Number(width) || 300);
  const safeH = Math.max(120, Number(height) || 300);
  return orbs.map((orb) => {
    const r = getOrbRadius(safeW, safeH, orb.factor || 0.3);
    const padX = Math.min(0.45, (r * 0.35) / safeW);
    const padY = Math.min(0.45, (r * 0.35) / safeH);
    return {
      ...orb,
      r,
      nx: clampNumber(orb.nx, padX, 1 - padX, 0.5),
      ny: clampNumber(orb.ny, padY, 1 - padY, 0.5)
    };
  });
}

export function stepColourFlowOrbs(orbs, width, height, {
  dtSeconds = 0.016,
  animate = true,
  pointer = null,
  paletteId = 'sanctuary'
} = {}) {
  const palette = COLOUR_FLOW_PALETTES[paletteId] || COLOUR_FLOW_PALETTES.sanctuary;
  const safeDt = clampNumber(dtSeconds, 0, 0.1, 0.016);
  const stepScale = safeDt / 0.016;
  const safeW = Math.max(120, Number(width) || 300);
  const safeH = Math.max(120, Number(height) || 300);

  return orbs.map((orb, idx) => {
    const r = getOrbRadius(safeW, safeH, orb.factor || 0.3);
    const padX = Math.min(0.42, (r * 0.35) / safeW);
    const padY = Math.min(0.42, (r * 0.35) / safeH);
    let nx = clampNumber(orb.nx, padX, 1 - padX, 0.5);
    let ny = clampNumber(orb.ny, padY, 1 - padY, 0.5);
    let vx = Number.isFinite(orb.vx) ? orb.vx : 0.0006;
    let vy = Number.isFinite(orb.vy) ? orb.vy : 0.0005;
    let colorPhase = Number.isFinite(orb.colorPhase) ? orb.colorPhase : idx * 0.33;

    if (animate) {
      nx += vx * stepScale;
      ny += vy * stepScale;
      if (nx <= padX) {
        nx = padX;
        vx = Math.abs(vx);
      } else if (nx >= 1 - padX) {
        nx = 1 - padX;
        vx = -Math.abs(vx);
      }
      if (ny <= padY) {
        ny = padY;
        vy = Math.abs(vy);
      } else if (ny >= 1 - padY) {
        ny = 1 - padY;
        vy = -Math.abs(vy);
      }
      colorPhase = (colorPhase + safeDt * 0.06) % 1;
    }

    // Gentle pointer pull works smoothly even when paused/still, without sudden jumps
    if (pointer && Number.isFinite(pointer.nx) && Number.isFinite(pointer.ny)) {
      const targetNx = clampNumber(pointer.nx, padX, 1 - padX, 0.5);
      const targetNy = clampNumber(pointer.ny, padY, 1 - padY, 0.5);
      const strength = idx === 0 ? 0.14 : idx === 1 ? 0.05 : 0.03;
      const pull = animate ? strength * Math.min(1, stepScale) : strength * 1.4;
      nx = clampNumber(nx + (targetNx - nx) * pull, padX, 1 - padX, 0.5);
      ny = clampNumber(ny + (targetNy - ny) * pull, padY, 1 - padY, 0.5);
    }

    const fromIdx = idx % palette.colors.length;
    const toIdx = (idx + 1) % palette.colors.length;
    const currentColor = interpolateRgb(palette.colors[fromIdx], palette.colors[toIdx], colorPhase);

    return {
      ...orb,
      r,
      nx,
      ny,
      vx,
      vy,
      colorPhase,
      currentColor
    };
  });
}
