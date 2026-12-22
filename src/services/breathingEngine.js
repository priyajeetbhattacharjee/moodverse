/**
 * MindCare - Pure Breathing Session Engine
 * Zero DOM dependencies so pacing, session presets, and state transitions can be unit-tested.
 * Language is intentionally gentle and non-clinical (no medical claims or forced deep breaths).
 */

export const SESSION_PRESETS = {
  short: { id: 'short', label: 'Short (1 min)', seconds: 60 },
  medium: { id: 'medium', label: 'Medium (3 min)', seconds: 180 },
  long: { id: 'long', label: 'Longer (5 min)', seconds: 300 },
  open: { id: 'open', label: 'Open-ended', seconds: null }
};

export const PACE_MIN = 0.6;
export const PACE_MAX = 1.6;

export const TECHNIQUE_ORDER = [
  'belly',
  'pursed-lip',
  'humming',
  'box',
  '478',
  'coherent',
  'sigh'
];

export const TECHNIQUES = {
  belly: {
    id: 'belly',
    name: 'Belly Breathing',
    tagline: 'A gentle visual cue to notice your belly rise and fall — no fixed counts or deep breaths required.',
    whenToTry: 'Whenever you want to try noticing your natural breath at your own pace.',
    visualMode: 'belly',
    supportsUncounted: true,
    defaultUncounted: true,
    supportsSilentAlternative: false,
    cycles: [
      {
        action: 'Rise',
        sub: 'Simply notice your belly gently rise, if comfortable',
        uncountedSub: 'Let your belly rise naturally at your own pace',
        duration: 4.5,
        type: 'inhale',
        soundFreq: 396
      },
      {
        action: 'Fall',
        sub: 'Notice your belly soften and fall naturally',
        uncountedSub: 'Let your belly fall naturally — no need to count',
        duration: 5.5,
        type: 'exhale',
        soundFreq: 329
      }
    ]
  },
  'pursed-lip': {
    id: 'pursed-lip',
    name: 'Pursed-Lip Breathing',
    tagline: 'A comfortable inhale followed by a slower, unforced exhale. Stop whenever you like.',
    whenToTry: 'When you would like to try a gentler, slower exhale at your own pace.',
    visualMode: 'circle',
    supportsUncounted: false,
    defaultUncounted: false,
    supportsSilentAlternative: false,
    cycles: [
      {
        action: 'Comfortable Inhale',
        sub: 'Breathe in comfortably through your nose — no need to pull deeply',
        duration: 3,
        type: 'inhale',
        soundFreq: 432
      },
      {
        action: 'Slower Exhale',
        sub: 'Softly purse your lips and let air flow out slowly, without forcing',
        duration: 6,
        type: 'exhale',
        soundFreq: 349
      }
    ]
  },
  humming: {
    id: 'humming',
    name: 'Humming Exhale',
    tagline: 'Invite a soft hum during the exhale, or switch to the silent exhale alternative anytime.',
    whenToTry: 'When you want to try a soft sound on the exhale — or a quiet, silent version.',
    visualMode: 'circle',
    supportsUncounted: false,
    defaultUncounted: false,
    supportsSilentAlternative: true,
    cycles: [
      {
        action: 'Gentle Inhale',
        sub: 'Inhale comfortably through your nose',
        silentSub: 'Inhale comfortably through your nose',
        duration: 4,
        type: 'inhale',
        soundFreq: 432
      },
      {
        action: 'Soft Hum Exhale',
        silentAction: 'Quiet Exhale',
        sub: 'If comfortable, hum softly (like "mmm") as you exhale — never recorded',
        silentSub: 'Exhale quietly through your nose or mouth at your own easy pace',
        duration: 6,
        type: 'exhale',
        soundFreq: 396
      }
    ]
  },
  box: {
    id: 'box',
    name: 'Box Breathing',
    tagline: 'An even four-part rhythm you can adjust or pause at any moment.',
    whenToTry: 'Try this at your own pace when you want a simple, repeatable cue.',
    visualMode: 'circle',
    supportsUncounted: false,
    defaultUncounted: false,
    supportsSilentAlternative: false,
    cycles: [
      { action: 'Breathe In', sub: 'Slowly and comfortably through your nose', duration: 4, type: 'inhale', soundFreq: 432 },
      { action: 'Rest', sub: 'Pause gently only if comfortable', duration: 4, type: 'hold', soundFreq: 528 },
      { action: 'Breathe Out', sub: 'Release smoothly without pushing', duration: 4, type: 'exhale', soundFreq: 396 },
      { action: 'Rest', sub: 'Brief easy pause before the next breath', duration: 4, type: 'hold', soundFreq: 528 }
    ]
  },
  '478': {
    id: '478',
    name: '4-7-8 Breathing',
    tagline: 'A longer exhale pattern you can slow down, shorten, or skip pauses in.',
    whenToTry: 'Try this at your own pace when you prefer a slower rhythm.',
    visualMode: 'circle',
    supportsUncounted: false,
    defaultUncounted: false,
    supportsSilentAlternative: false,
    cycles: [
      { action: 'Breathe In', sub: 'Inhale quietly and comfortably', duration: 4, type: 'inhale', soundFreq: 432 },
      { action: 'Rest', sub: 'Rest gently — skip ahead anytime if strained', duration: 7, type: 'hold', soundFreq: 528 },
      { action: 'Breathe Out', sub: 'Slow, unforced exhale', duration: 8, type: 'exhale', soundFreq: 396 }
    ]
  },
  coherent: {
    id: 'coherent',
    name: 'Coherent Breathing',
    tagline: 'An unhurried, balanced inhale and exhale cue.',
    whenToTry: 'Try this at your own pace for an even, unhurried break.',
    visualMode: 'circle',
    supportsUncounted: false,
    defaultUncounted: false,
    supportsSilentAlternative: false,
    cycles: [
      { action: 'Breathe In', sub: 'Smooth, comfortable inhale', duration: 5, type: 'inhale', soundFreq: 432 },
      { action: 'Breathe Out', sub: 'Even, unforced exhale', duration: 5, type: 'exhale', soundFreq: 396 }
    ]
  },
  sigh: {
    id: 'sigh',
    name: 'Double Inhale Sigh',
    tagline: 'Two easy inhales followed by one longer, relaxed exhale.',
    whenToTry: 'Try this at your own pace during a short pause in your day.',
    visualMode: 'circle',
    supportsUncounted: false,
    defaultUncounted: false,
    supportsSilentAlternative: false,
    cycles: [
      { action: 'First Inhale', sub: 'Comfortable inhale through your nose', duration: 2.5, type: 'inhale', soundFreq: 432 },
      { action: 'Small Top-Off', sub: 'Optional gentle second sip of air', duration: 1.5, type: 'inhale', soundFreq: 528 },
      { action: 'Long Exhale', sub: 'Slow, unforced exhale through your mouth', duration: 6, type: 'exhale', soundFreq: 396 }
    ]
  }
};

export function clampPaceMultiplier(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 1;
  return Math.min(PACE_MAX, Math.max(PACE_MIN, Math.round(num * 20) / 20));
}

export function getScaledDuration(baseDuration, paceMultiplier = 1) {
  const pace = clampPaceMultiplier(paceMultiplier);
  // Higher paceMultiplier = faster pace (shorter duration); lower = slower (longer duration)
  const scaled = Number(baseDuration) / pace;
  return Math.max(1, Math.round(scaled * 10) / 10);
}

export function getPhaseCopy(phase, { uncounted = false, silentAlternative = false } = {}) {
  if (!phase) return { action: 'Ready', sub: 'Press Start when you are ready' };
  const action = silentAlternative && phase.silentAction ? phase.silentAction : phase.action;
  let sub = phase.sub;
  if (silentAlternative && phase.silentSub) sub = phase.silentSub;
  else if (uncounted && phase.uncountedSub) sub = phase.uncountedSub;
  return { action, sub };
}

export function formatSessionClock(seconds) {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return 'Open-ended';
  const clamped = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function createBreathingState(techniqueId = 'belly', sessionPresetId = 'short', paceMultiplier = 1) {
  const tech = TECHNIQUES[techniqueId] || TECHNIQUES.belly;
  const preset = SESSION_PRESETS[sessionPresetId] || SESSION_PRESETS.short;
  const pace = clampPaceMultiplier(paceMultiplier);
  const firstPhase = tech.cycles[0];
  return {
    techniqueId: tech.id,
    status: 'idle', // 'idle' | 'running' | 'paused' | 'stopped' | 'completed'
    phaseIndex: 0,
    phaseDuration: getScaledDuration(firstPhase.duration, pace),
    phaseRemaining: getScaledDuration(firstPhase.duration, pace),
    elapsedSeconds: 0,
    sessionLimitSeconds: preset.seconds,
    sessionPresetId: preset.id,
    paceMultiplier: pace,
    cyclesCompleted: 0,
    uncounted: Boolean(tech.defaultUncounted),
    silentAlternative: false
  };
}

/**
 * Advances the breathing session state by deltaSeconds (pure, deterministic).
 * Returns { state, phaseChanged, completed }
 */
export function advanceBreathingState(prev, deltaSeconds) {
  if (!prev || prev.status !== 'running') {
    return { state: prev, phaseChanged: false, completed: false };
  }
  const dt = Math.max(0, Number(deltaSeconds) || 0);
  const tech = TECHNIQUES[prev.techniqueId] || TECHNIQUES.belly;
  const nextElapsed = prev.elapsedSeconds + dt;

  if (prev.sessionLimitSeconds !== null && nextElapsed >= prev.sessionLimitSeconds) {
    return {
      state: {
        ...prev,
        status: 'completed',
        elapsedSeconds: prev.sessionLimitSeconds,
        phaseRemaining: 0
      },
      phaseChanged: false,
      completed: true
    };
  }

  let phaseIndex = prev.phaseIndex;
  let phaseRemaining = prev.phaseRemaining - dt;
  let phaseDuration = prev.phaseDuration;
  let cyclesCompleted = prev.cyclesCompleted;
  let phaseChanged = false;

  // Handle large dt safely (e.g., background tab wake-up)
  let guard = 0;
  while (phaseRemaining <= 0 && guard < 16) {
    guard++;
    const nextIndex = (phaseIndex + 1) % tech.cycles.length;
    if (nextIndex === 0) cyclesCompleted += 1;
    phaseIndex = nextIndex;
    phaseDuration = getScaledDuration(tech.cycles[phaseIndex].duration, prev.paceMultiplier);
    phaseRemaining += phaseDuration;
    phaseChanged = true;
  }

  if (phaseRemaining <= 0) {
    phaseRemaining = phaseDuration;
  }

  return {
    state: {
      ...prev,
      phaseIndex,
      phaseDuration,
      phaseRemaining,
      elapsedSeconds: nextElapsed,
      cyclesCompleted
    },
    phaseChanged,
    completed: false
  };
}
