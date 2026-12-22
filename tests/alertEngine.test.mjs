import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidPhoneNumber,
  normalizePhoneForSms,
  normalizePhoneForWhatsApp,
  getContactChannels,
  composeEmergencyAlertMessage,
  buildAlertPlan
} from '../src/services/alertEngine.js';

test('validates phone numbers cleanly', () => {
  assert.equal(isValidPhoneNumber('+91 98765 43210'), true);
  assert.equal(isValidPhoneNumber('9876543210'), true);
  assert.equal(isValidPhoneNumber('+1 (415) 555-0199'), true);
  assert.equal(isValidPhoneNumber('12345'), false);
  assert.equal(isValidPhoneNumber('not-a-number'), false);
  assert.equal(isValidPhoneNumber(''), false);
});

test('normalizes SMS and WhatsApp numbers properly', () => {
  assert.equal(normalizePhoneForSms('+91 98765 43210'), '+919876543210');
  assert.equal(normalizePhoneForWhatsApp('+91 98765 43210'), '919876543210');
  assert.equal(normalizePhoneForWhatsApp('9876543210'), '919876543210');
});

test('defaults missing channels to both SMS and WhatsApp', () => {
  assert.deepEqual(getContactChannels({ name: 'A', phone: '+919876543210' }), {
    sms: true,
    whatsapp: true
  });
  assert.deepEqual(
    getContactChannels({ name: 'B', phone: '+919876543210', channels: { sms: true, whatsapp: false } }),
    { sms: true, whatsapp: false }
  );
});

test('composes minimal privacy-safe alert with latest check-in and map link', () => {
  const now = new Date('2026-12-22T21:00:00');
  const msg = composeEmergencyAlertMessage({
    preferredName: 'Rahul',
    latestCheckIn: {
      mood: 'anxious',
      timestamp: '2026-12-22T20:42:00',
      note: 'PRIVATE MOOD NOTE MUST NOT APPEAR'
    },
    locationResult: {
      success: true,
      mapsUrl: 'https://maps.google.com/?q=12.971600,77.594600'
    },
    moodLabelResolver: (id) => (id === 'anxious' ? 'Anxious' : id),
    now
  });

  assert.match(msg, /^MindCare emergency alert: Rahul may need support\./);
  assert.match(msg, /Latest check-in: Anxious at 8:42 PM\./);
  assert.match(msg, /Current location: https:\/\/maps\.google\.com\/\?q=12\.971600,77\.594600\./);
  assert.doesNotMatch(msg, /PRIVATE MOOD NOTE/);
});

test('handles missing check-in and denied location honestly', () => {
  const msg = composeEmergencyAlertMessage({
    preferredName: 'Priya',
    latestCheckIn: null,
    locationResult: { success: false, reasonCode: 'permission_denied' }
  });

  assert.match(msg, /Condition status not recorded\./);
  assert.match(msg, /Current location: not attached \(permission denied\)\./);
});

test('queues all valid saved contacts across SMS group and WhatsApp handoffs and skips invalid ones', () => {
  const contacts = [
    { id: 'c1', name: 'Ananya', phone: '+91 9876543210', channels: { sms: true, whatsapp: true } },
    { id: 'c2', name: 'Vikram', phone: '+91 9988776655', channels: { sms: true, whatsapp: false } },
    { id: 'c3', name: 'Meera', phone: '+91 9811223344', channels: { sms: false, whatsapp: true } },
    { id: 'c4', name: 'Broken', phone: '123', channels: { sms: true, whatsapp: true } },
    { id: 'c5', name: 'Muted', phone: '+91 9123456789', channels: { sms: false, whatsapp: false } }
  ];

  const plan = buildAlertPlan(contacts, 'MindCare emergency alert: test.');
  assert.equal(plan.eligibleContactCount, 3);
  assert.equal(plan.smsGroup.recipients.length, 2);
  assert.match(plan.smsGroup.url, /^sms:\+919876543210,\+919988776655\?body=/);
  assert.equal(plan.whatsappQueue.length, 2);
  assert.equal(plan.whatsappQueue[0].name, 'Ananya');
  assert.equal(plan.whatsappQueue[1].name, 'Meera');
  assert.equal(plan.skippedContacts.length, 2);
  assert.equal(plan.skippedContacts[0].reason, 'invalid_phone');
  assert.equal(plan.skippedContacts[1].reason, 'no_channels_enabled');
});
