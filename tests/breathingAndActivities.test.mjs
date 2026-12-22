import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TECHNIQUES,
  SESSION_PRESETS,
  clampPaceMultiplier,
  getScaledDuration,
  getPhaseCopy,
  createBreathingState,
  advanceBreathingState
} from '../src/services/breathingEngine.js';
import {
  createColourFlowOrbs,
  resizeColourFlowOrbs,
  stepColourFlowOrbs,
  interpolateRgb,
  formatRgba
} from '../src/services/colourFlowEngine.js';

test('includes Belly Breathing, Pursed-Lip Breathing, and Humming Exhale with gentle options', () => {
  assert.ok(TECHNIQUES.belly, 'Belly Breathing should exist');
  assert.equal(TECHNIQUES.belly.defaultUncounted, true);
  assert.equal(TECHNIQUES.belly.visualMode, 'belly');

  assert.ok(TECHNIQUES['pursed-lip'], 'Pursed-Lip Breathing should exist');
  const [inhale, exhale] = TECHNIQUES['pursed-lip'].cycles;
  assert.ok(exhale.duration > inhale.duration, 'Pursed-Lip exhale should be slower than inhale');

  assert.ok(TECHNIQUES.humming, 'Humming Exhale should exist');
  assert.equal(TECHNIQUES.humming.supportsSilentAlternative, true);
  const silentExhale = getPhaseCopy(TECHNIQUES.humming.cycles[1], { silentAlternative: true });
  assert.equal(silentExhale.action, 'Quiet Exhale');
  assert.ok(!/hum/i.test(silentExhale.sub), 'Silent alternative should not ask the user to hum');

  // Avoid medical claims in technique descriptions
  for (const tech of Object.values(TECHNIQUES)) {
    const text = `${tech.tagline} ${tech.whenToTry}`;
    assert.ok(!/(treat|cure|diagnos|nervous system|regulate your|guaranteed)/i.test(text), `Unexpected medical claim in ${tech.id}: ${text}`);
  }
});

test('clamps breathing pace and scales durations predictably', () => {
  assert.equal(clampPaceMultiplier(0.1), 0.6);
  assert.equal(clampPaceMultiplier(5), 1.6);
  assert.equal(clampPaceMultiplier('bad'), 1);

  assert.equal(getScaledDuration(4, 1), 4);
  assert.ok(getScaledDuration(4, 0.8) > 4, 'Slower pace multiplier yields longer duration');
  assert.ok(getScaledDuration(4, 1.25) < 4, 'Faster pace multiplier yields shorter duration');
});

test('advances breathing session, tracks cycles, pauses safely, and completes on preset duration', () => {
  const initial = createBreathingState('pursed-lip', 'short', 1);
  assert.equal(initial.sessionLimitSeconds, SESSION_PRESETS.short.seconds);
  const running = { ...initial, status: 'running' };

  const afterInhale = advanceBreathingState(running, 3.1);
  assert.equal(afterInhale.phaseChanged, true);
  assert.equal(afterInhale.state.phaseIndex, 1);
  assert.equal(afterInhale.state.cyclesCompleted, 0);

  const afterPaused = advanceBreathingState({ ...afterInhale.state, status: 'paused' }, 10);
  assert.equal(afterPaused.state.elapsedSeconds, afterInhale.state.elapsedSeconds);
  assert.equal(afterPaused.phaseChanged, false);

  const afterComplete = advanceBreathingState(afterInhale.state, 100);
  assert.equal(afterComplete.completed, true);
  assert.equal(afterComplete.state.status, 'completed');
  assert.equal(afterComplete.state.elapsedSeconds, 60);
});

test('Colour Flow creates valid normalized orbs that stay inside tiny mobile viewports', () => {
  const orbs = createColourFlowOrbs(320, 300, 'sanctuary');
  assert.equal(orbs.length, 3);
  for (const orb of orbs) {
    assert.ok(orb.nx >= 0 && orb.nx <= 1);
    assert.ok(orb.ny >= 0 && orb.ny <= 1);
    assert.ok(orb.r >= 44 && orb.r <= 190);
  }

  // Simulate extreme resize down and invalid pointer data
  const resized = resizeColourFlowOrbs([{ ...orbs[0], nx: 99, ny: -5 }], 300, 300);
  assert.ok(resized[0].nx >= 0 && resized[0].nx <= 1);
  assert.ok(resized[0].ny >= 0 && resized[0].ny <= 1);

  const stepped = stepColourFlowOrbs(orbs, 300, 300, {
    dtSeconds: 5, // background tab spike gets clamped
    animate: true,
    pointer: { nx: NaN, ny: Infinity },
    paletteId: 'dusk'
  });
  for (const orb of stepped) {
    assert.ok(Number.isFinite(orb.nx) && orb.nx >= 0 && orb.nx <= 1);
    assert.ok(Number.isFinite(orb.ny) && orb.ny >= 0 && orb.ny <= 1);
    const rgba = formatRgba(orb.currentColor, orb.alpha);
    assert.match(rgba, /^rgba\(\d+, \d+, \d+, [0-9.]+\)$/);
  }
});

test('Colour Flow color interpolation never produces NaN or out-of-range values', () => {
  const c1 = interpolateRgb([74, 124, 89], [142, 134, 214], 0.5);
  assert.deepEqual(c1, [108, 129, 152]);
  const safe = formatRgba(interpolateRgb([NaN, -20, 999], [10, 20, 30], -2), 5);
  assert.match(safe, /^rgba\(\d+, \d+, \d+, 1\)$/);
  const zeroAlpha = formatRgba([74, 124, 89], 0);
  assert.equal(zeroAlpha, 'rgba(74, 124, 89, 0)');
});
