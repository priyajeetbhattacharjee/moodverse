/**
 * MindCare - Pure Emergency Alert Engine
 * Zero DOM/browser dependencies so it can be unit-tested directly with node:test.
 *
 * Privacy guarantee: composeEmergencyAlertMessage() accepts only minimal alert fields
 * (display name, latest mood check-in label + timestamp, optional map URL) and never
 * reads journal entries, Mitra chat logs, age, city, email, or mood notes.
 */

export function normalizePhoneForSms(raw = '') {
  const trimmed = String(raw || '').trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  return hasPlus ? `+${digits}` : digits;
}

export function normalizePhoneForWhatsApp(raw = '', defaultCountryCode = '91') {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (String(raw || '').trim().startsWith('+')) {
    return digits;
  }
  // Common 10-digit local number fallback
  if (digits.length === 10 && defaultCountryCode) {
    return `${defaultCountryCode}${digits}`;
  }
  return digits;
}

export function isValidPhoneNumber(raw = '') {
  const str = String(raw || '').trim();
  if (!str) return false;
  // Reject alphabetic junk (allow +, digits, spaces, hyphens, parentheses, dots)
  if (!/^[+\d\s().-]+$/.test(str)) return false;
  const digits = str.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function getContactChannels(contact = {}) {
  const ch = contact?.channels;
  if (!ch || typeof ch !== 'object') {
    // Default existing saved contacts to both SMS and WhatsApp
    return { sms: true, whatsapp: true };
  }
  return {
    sms: Boolean(ch.sms),
    whatsapp: Boolean(ch.whatsapp)
  };
}

export function formatAlertTimestamp(isoString, now = new Date()) {
  if (!isoString) return '';
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return '';

  const timePart = dt.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  });

  const sameDay =
    dt.getFullYear() === now.getFullYear() &&
    dt.getMonth() === now.getMonth() &&
    dt.getDate() === now.getDate();

  if (sameDay) {
    return timePart;
  }

  const datePart = dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
  return `${datePart} at ${timePart}`;
}

export function getLocationReasonLabel(locationResult) {
  if (!locationResult) return 'location not requested';
  if (locationResult.reasonCode === 'permission_denied') return 'permission denied';
  if (locationResult.reasonCode === 'position_unavailable') return 'location unavailable';
  if (locationResult.reasonCode === 'timeout') return 'location request timed out';
  if (locationResult.reasonCode === 'unsupported') return 'location unsupported on this device';
  if (locationResult.reasonCode === 'offline') return 'device offline';
  return 'location unavailable';
}

/**
 * Composes a concise, privacy-minimal emergency alert message.
 * NEVER includes journal entries, Mitra chat history, age, city, email, or mood notes.
 */
export function composeEmergencyAlertMessage({
  preferredName = '',
  latestCheckIn = null,
  locationResult = null,
  moodLabelResolver = (id) => id,
  now = new Date()
} = {}) {
  const safeName = String(preferredName || '').trim() || 'Someone';

  let statusSentence = 'Condition status not recorded.';
  if (latestCheckIn && latestCheckIn.mood) {
    const label = moodLabelResolver(latestCheckIn.mood) || latestCheckIn.mood;
    const stamp = formatAlertTimestamp(latestCheckIn.timestamp, now);
    statusSentence = stamp
      ? `Latest check-in: ${label} at ${stamp}.`
      : `Latest check-in: ${label}.`;
  }

  let locationSentence = '';
  if (locationResult && locationResult.success && locationResult.mapsUrl) {
    locationSentence = `Current location: ${locationResult.mapsUrl}.`;
  } else {
    locationSentence = `Current location: not attached (${getLocationReasonLabel(locationResult)}).`;
  }

  return `MindCare emergency alert: ${safeName} may need support. ${statusSentence} ${locationSentence} Please contact them as soon as you can.`;
}

export function buildGroupSmsUrl(smsPhones = [], message = '') {
  const valid = smsPhones.filter(Boolean);
  if (valid.length === 0) return '';
  return `sms:${valid.join(',')}?body=${encodeURIComponent(message)}`;
}

export function buildWhatsAppUrl(phoneNumber = '', message = '', defaultCountryCode = '91') {
  const waDigits = normalizePhoneForWhatsApp(phoneNumber, defaultCountryCode);
  if (!waDigits) return '';
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds an all-contact delivery plan automatically (no recipient picker).
 */
export function buildAlertPlan(contacts = [], message = '', defaultCountryCode = '91') {
  const smsContacts = [];
  const whatsappQueue = [];
  const skippedContacts = [];

  for (const contact of Array.isArray(contacts) ? contacts : []) {
    const channels = getContactChannels(contact);
    const name = String(contact?.name || 'Unnamed contact').trim();
    const rawPhone = String(contact?.phone || '').trim();

    if (!channels.sms && !channels.whatsapp) {
      skippedContacts.push({
        id: contact?.id || name,
        name,
        phone: rawPhone,
        reason: 'no_channels_enabled',
        message: 'No messaging channels enabled for this contact.'
      });
      continue;
    }

    if (!isValidPhoneNumber(rawPhone)) {
      skippedContacts.push({
        id: contact?.id || name,
        name,
        phone: rawPhone,
        reason: 'invalid_phone',
        message: 'Invalid or incomplete phone number.'
      });
      continue;
    }

    if (channels.sms) {
      smsContacts.push({
        id: contact?.id || name,
        name,
        phone: normalizePhoneForSms(rawPhone),
        rawPhone
      });
    }

    if (channels.whatsapp) {
      whatsappQueue.push({
        id: `${contact?.id || name}:whatsapp`,
        contactId: contact?.id || name,
        name,
        phone: rawPhone,
        channel: 'whatsapp',
        url: buildWhatsAppUrl(rawPhone, message, defaultCountryCode),
        status: 'queued',
        detail: 'Waiting to open WhatsApp handoff.'
      });
    }
  }

  const smsGroup =
    smsContacts.length > 0
      ? {
          id: 'group:sms',
          channel: 'sms',
          recipients: smsContacts,
          url: buildGroupSmsUrl(
            smsContacts.map((c) => c.phone),
            message
          ),
          status: 'queued',
          detail: `Ready to open prefilled SMS addressed to ${smsContacts.length} contact${smsContacts.length === 1 ? '' : 's'}.`
        }
      : null;

  return {
    smsGroup,
    whatsappQueue,
    skippedContacts,
    eligibleContactCount: new Set([
      ...smsContacts.map((c) => c.id),
      ...whatsappQueue.map((q) => q.contactId)
    ]).size,
    totalHandoffs: (smsGroup ? 1 : 0) + whatsappQueue.length
  };
}
