/**
 * MindCare - Panic Support Service
 * Coordinates emergency message preparation, trusted contact actions (Call, SMS, WhatsApp),
 * and India-specific emergency response resources.
 */

import { storageService } from './storageService.js';

export const RELATIONSHIPS = [
  'Mother',
  'Father',
  'Brother',
  'Sister',
  'Partner',
  'Friend',
  'Guardian',
  'Counsellor',
  'Other'
];

export const INDIA_EMERGENCY_RESOURCES = [
  {
    name: 'National Emergency Response',
    number: '112',
    telUrl: 'tel:112',
    description: "112 is India's unified 24/7 emergency response number for police, medical, and fire assistance.",
    badge: 'Immediate Emergency'
  },
  {
    name: 'Tele-MANAS (Govt of India)',
    number: '14416 / 1800-891-4416',
    telUrl: 'tel:14416',
    description: 'National Tele Mental Health Programme of India. 24/7, free, confidential mental health counselling across 20+ Indian languages.',
    badge: 'Mental Health 24/7'
  },
  {
    name: 'KIRAN Helpline (MSJE India)',
    number: '1800-599-0019',
    telUrl: 'tel:18005990019',
    description: 'Toll-free 24/7 mental health rehabilitation helpline by Ministry of Social Justice & Empowerment.',
    badge: 'National Support'
  }
];

class PanicService {
  getContacts() {
    return storageService.getContacts();
  }

  getPrimaryContact() {
    const contacts = this.getContacts();
    return contacts.find(c => c.isPrimary) || contacts[0] || null;
  }

  addContact(contact) {
    const contacts = this.getContacts();
    const channels = contact.channels && typeof contact.channels === 'object'
      ? { sms: Boolean(contact.channels.sms), whatsapp: Boolean(contact.channels.whatsapp) }
      : { sms: true, whatsapp: true };

    const newContact = {
      id: 'contact_' + Date.now(),
      name: contact.name.trim(),
      phone: contact.phone.trim(),
      relationship: contact.relationship || 'Friend',
      isPrimary: contacts.length === 0 ? true : Boolean(contact.isPrimary),
      channels
    };

    if (newContact.isPrimary) {
      contacts.forEach(c => c.isPrimary = false);
    }

    const updated = [...contacts, newContact];
    storageService.setContacts(updated);
    return newContact;
  }

  updateContact(id, updates) {
    let contacts = this.getContacts();
    if (updates.isPrimary) {
      contacts.forEach(c => c.isPrimary = false);
    }
    contacts = contacts.map(c => {
      if (c.id !== id) return c;
      const nextChannels = updates.channels && typeof updates.channels === 'object'
        ? { sms: Boolean(updates.channels.sms), whatsapp: Boolean(updates.channels.whatsapp) }
        : c.channels || { sms: true, whatsapp: true };
      return { ...c, ...updates, channels: nextChannels };
    });
    storageService.setContacts(contacts);
    return contacts;
  }

  deleteContact(id) {
    let contacts = this.getContacts().filter(c => c.id !== id);
    if (contacts.length > 0 && !contacts.some(c => c.isPrimary)) {
      contacts[0].isPrimary = true;
    }
    storageService.setContacts(contacts);
    return contacts;
  }

  setPrimaryContact(id) {
    const contacts = this.getContacts().map(c => ({
      ...c,
      isPrimary: c.id === id
    }));
    storageService.setContacts(contacts);
    return contacts;
  }

  /**
   * Generates standardized pre-filled panic message with user's live location if available
   */
  composePanicMessage(locationData = null, userName = '') {
    const nameStr = userName ? `${userName}` : 'I';
    let msg = `Hi, I am feeling distressed and need support right now.`;

    if (locationData && locationData.mapsUrl) {
      msg += `\n\nThis is my current location:\n${locationData.mapsUrl}`;
    }

    msg += `\n\nPlease call or contact me as soon as possible.\nSent using MindCare.`;
    return msg;
  }

  /**
   * Normalizes phone numbers for wa.me and tel schemes
   */
  cleanPhoneNumber(raw) {
    if (!raw) return '';
    let digits = raw.replace(/[^\d+]/g, '');
    if (digits.startsWith('+')) {
      return digits.substring(1);
    }
    // If Indian local 10-digit number without country code, add 91
    if (digits.length === 10) {
      return '91' + digits;
    }
    return digits;
  }

  getCallUrl(phoneNumber) {
    return `tel:${phoneNumber.replace(/\s+/g, '')}`;
  }

  getSmsUrl(phoneNumber, message) {
    const cleanPhone = phoneNumber.replace(/\s+/g, '');
    return `sms:${cleanPhone}?body=${encodeURIComponent(message)}`;
  }

  getWhatsAppUrl(phoneNumber, message) {
    const clean = this.cleanPhoneNumber(phoneNumber);
    return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
  }
}

export const panicService = new PanicService();
