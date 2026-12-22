import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RESPONSE_MODES,
  classifyMessage,
  buildMitraResponse,
  buildMinimizedAiPayload
} from '../src/services/mitraEngine.js';

test('crisis language triggers Crisis Support with zero breathing/game/tip suggestions', () => {
  const samples = [
    'I feel like I want to hurt myself tonight',
    'I might hurt someone because I feel out of control',
    'I am in immediate danger and need urgent help'
  ];
  for (const text of samples) {
    const cls = classifyMessage(text);
    assert.equal(cls.mode, RESPONSE_MODES.CRISIS, `Expected crisis for: ${text}`);
    const res = buildMitraResponse({ text, supportMode: 'suggest' });
    assert.equal(res.isCrisis, true);
    assert.equal(res.showCrisisCard, true);
    assert.equal(res.suggestion, null, 'Must never offer breathing/game suggestion during crisis');
    assert.ok(!/(breathing|bubble pop|zen garden|game)/i.test(res.reply));
    assert.ok(!/(you are safe|dispatched|contacted someone)/i.test(res.reply));
  }
});

test('serious distress acknowledges first without unsolicited activities', () => {
  const text = 'I was just fired from my job and I feel hopeless and cannot cope.';
  const cls = classifyMessage(text);
  assert.equal(cls.mode, RESPONSE_MODES.SERIOUS_DISTRESS);
  const res = buildMitraResponse({ text, supportMode: null });
  assert.equal(res.isCrisis, false);
  assert.equal(res.suggestion, null, 'Should not push activity before user asks');
  assert.equal(res.offerSupportChoice, true);
  assert.equal(res.offerTrustedPerson, true);
  assert.ok(!/(bubble pop|box breathing|play a game)/i.test(res.reply));
});

test('everyday stress offers choice first and at most one optional suggestion when asked', () => {
  const text = 'I am stressed about a tight deadline at work today.';
  const defaultRes = buildMitraResponse({ text, supportMode: null });
  assert.equal(defaultRes.mode, RESPONSE_MODES.EVERYDAY);
  assert.equal(defaultRes.suggestion, null);
  assert.equal(defaultRes.offerSupportChoice, true);

  const listenRes = buildMitraResponse({ text, supportMode: 'listen' });
  assert.equal(listenRes.suggestion, null);
  assert.match(listenRes.reply, /just listening/i);

  const reflectRes = buildMitraResponse({ text, supportMode: 'reflect' });
  assert.equal(reflectRes.suggestion, null);
  assert.ok(reflectRes.reply.includes('?'));

  const suggestRes = buildMitraResponse({ text, supportMode: 'suggest' });
  assert.ok(suggestRes.suggestion, 'Should offer one optional suggestion when requested');
  assert.equal(typeof suggestRes.suggestion.title, 'string');
});

test('ambiguous or short messages receive one clarifying question instead of guesses', () => {
  for (const text of ['idk', 'hmm', 'weird day', 'help']) {
    const res = buildMitraResponse({ text });
    assert.equal(res.mode, RESPONSE_MODES.UNCLEAR);
    assert.equal(res.suggestion, null);
    assert.ok(res.reply.includes('?'));
  }
});

test('mood context and note are only included when explicitly approved and minimized payload omits private stores', () => {
  const withoutApproval = buildMitraResponse({ text: 'Work deadlines feel busy today.' });
  assert.ok(!/selected check-in/i.test(withoutApproval.reply));

  const withApproval = buildMitraResponse({
    text: 'Work deadlines feel busy today.',
    approvedMoodLabel: 'Stressed'
  });
  assert.match(withApproval.reply, /Stressed/);

  const payload = buildMinimizedAiPayload({
    message: 'Long day at work',
    approvedMoodLabel: 'Stressed',
    includeMoodNote: false,
    moodNote: 'PRIVATE NOTE SHOULD NOT BE SENT',
    supportMode: 'reflect',
    journal: [{ content: 'PRIVATE JOURNAL' }],
    chatHistory: [{ text: 'OLD CHAT' }],
    contacts: [{ phone: '+919999999999' }],
    location: { lat: 12.9, lng: 77.6 }
  });
  assert.deepEqual(payload, {
    message: 'Long day at work',
    mood: 'Stressed',
    supportMode: 'reflect'
  });
  assert.equal('moodNote' in payload, false);
  assert.equal('journal' in payload, false);
  assert.equal('chatHistory' in payload, false);
  assert.equal('contacts' in payload, false);
  assert.equal('location' in payload, false);
});
