/**
 * MindCare - Storage Service
 * Handles all local persistence using browser localStorage.
 * Structured so that a future backend (Supabase / REST / GraphQL) can seamlessly replace it.
 */

const STORAGE_KEYS = {
  USER: 'mindcare_user',
  PREFERENCES: 'mindcare_preferences',
  CURRENT_MOOD: 'mindcare_current_mood',
  MOOD_HISTORY: 'mindcare_mood_history',
  JOURNAL: 'mindcare_journal',
  CONTACTS: 'mindcare_contacts',
  CHAT_HISTORY: 'mindcare_chat_history',
  COMPLETED_EXERCISES: 'mindcare_completed_exercises',
  ONBOARDING: 'mindcare_onboarding',
  EMERGENCY_ALERT: 'mindcare_emergency_alert'
};

const DEFAULT_PREFERENCES = {
  lowSensory: false,
  soundEnabled: true,
  breathingSoundEnabled: false,
  reducedMotion: false,
  region: 'IN'
};

const DEFAULT_USER = {
  id: null,
  name: '',
  preferredName: '',
  ageRange: '25-34',
  city: 'Bengaluru',
  isLoggedIn: false,
  createdAt: null
};

const DEFAULT_CONTACTS = [
  {
    id: 'contact-1',
    name: 'Ananya (Sister)',
    phone: '+919876543210',
    relationship: 'Sister',
    isPrimary: true,
    channels: { sms: true, whatsapp: true }
  },
  {
    id: 'contact-2',
    name: 'Dr. Meera Rao (Counsellor)',
    phone: '+919811223344',
    relationship: 'Counsellor',
    isPrimary: false,
    channels: { sms: true, whatsapp: false }
  },
  {
    id: 'contact-3',
    name: 'Vikram (Friend)',
    phone: '+919988776655',
    relationship: 'Friend',
    isPrimary: false,
    channels: { sms: true, whatsapp: true }
  }
];

const DEFAULT_EMERGENCY_ALERT = {
  enabled: false,
  consentAt: null,
  previewMode: true
};

class StorageService {
  constructor() {
    this._initDefaults();
  }

  _initDefaults() {
    if (!this.getItem(STORAGE_KEYS.PREFERENCES)) {
      this.setItem(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES);
    }
    const existingUser = this.getItem(STORAGE_KEYS.USER);
    if (!existingUser) {
      this.setItem(STORAGE_KEYS.USER, DEFAULT_USER);
    }
    if (!this.getItem(STORAGE_KEYS.CONTACTS)) {
      this.setItem(STORAGE_KEYS.CONTACTS, DEFAULT_CONTACTS);
    }
    if (!this.getItem(STORAGE_KEYS.CURRENT_MOOD)) {
      this.setItem(STORAGE_KEYS.CURRENT_MOOD, 'calm');
    }
    if (!this.getItem(STORAGE_KEYS.MOOD_HISTORY)) {
      const now = Date.now();
      const initialHistory = [
        { id: 'mh-1', mood: 'calm', timestamp: new Date(now - 86400000 * 2).toISOString(), note: 'Morning walk in the garden' },
        { id: 'mh-2', mood: 'anxious', timestamp: new Date(now - 86400000).toISOString(), note: 'Work deadline approaching' },
        { id: 'mh-3', mood: 'calm', timestamp: new Date(now - 3600000 * 3).toISOString(), note: 'Practiced box breathing' }
      ];
      this.setItem(STORAGE_KEYS.MOOD_HISTORY, initialHistory);
    }
    if (!this.getItem(STORAGE_KEYS.JOURNAL)) {
      const sampleJournal = [
        {
          id: 'j-1',
          title: 'Finding quiet in the city',
          prompt: 'What helped you today?',
          content: 'Took ten minutes to sit on the balcony with warm chai before looking at my notifications. It reminded me that rushing everywhere does not solve problems any faster.',
          mood: 'calm',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];
      this.setItem(STORAGE_KEYS.JOURNAL, sampleJournal);
    }
    if (!this.getItem(STORAGE_KEYS.ONBOARDING)) {
      this.setItem(STORAGE_KEYS.ONBOARDING, { completed: false, topics: ['Stress', 'Anxiety', 'Sleep'] });
    }
  }

  getItem(key, fallback = null) {
    try {
      const val = localStorage.getItem(key);
      if (val === null || val === undefined) return fallback;
      return JSON.parse(val);
    } catch (e) {
      console.warn(`[StorageService] Failed to read ${key}:`, e);
      return fallback;
    }
  }

  setItem(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      window.dispatchEvent(new CustomEvent('mindcare:storage_update', { detail: { key, value } }));
      return true;
    } catch (e) {
      console.error(`[StorageService] Failed to save ${key}:`, e);
      return false;
    }
  }

  removeItem(key) {
    try {
      localStorage.removeItem(key);
      window.dispatchEvent(new CustomEvent('mindcare:storage_update', { detail: { key, value: null } }));
      return true;
    } catch (e) {
      console.error(`[StorageService] Failed to remove ${key}:`, e);
      return false;
    }
  }

  clearAllData() {
    try {
      Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
      this._initDefaults();
      window.dispatchEvent(new CustomEvent('mindcare:storage_reset'));
      return true;
    } catch (e) {
      console.error('[StorageService] Failed to clear data:', e);
      return false;
    }
  }

  // Helper getters
  getUser() { return this.getItem(STORAGE_KEYS.USER, DEFAULT_USER); }
  setUser(user) { return this.setItem(STORAGE_KEYS.USER, user); }

  getPreferences() { return this.getItem(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES); }
  setPreferences(prefs) { return this.setItem(STORAGE_KEYS.PREFERENCES, { ...DEFAULT_PREFERENCES, ...this.getPreferences(), ...prefs }); }

  getRegion() { return this.getPreferences().region || 'IN'; }
  setRegion(region) { return this.setPreferences({ region }); }

  getCurrentMood() { return this.getItem(STORAGE_KEYS.CURRENT_MOOD, 'calm'); }
  setCurrentMood(mood) { return this.setItem(STORAGE_KEYS.CURRENT_MOOD, mood); }

  getMoodHistory() { return this.getItem(STORAGE_KEYS.MOOD_HISTORY, []); }
  setMoodHistory(history) { return this.setItem(STORAGE_KEYS.MOOD_HISTORY, history); }

  getJournal() { return this.getItem(STORAGE_KEYS.JOURNAL, []); }
  setJournal(entries) { return this.setItem(STORAGE_KEYS.JOURNAL, entries); }

  getContacts() { return this.getItem(STORAGE_KEYS.CONTACTS, DEFAULT_CONTACTS); }
  setContacts(contacts) { return this.setItem(STORAGE_KEYS.CONTACTS, contacts); }

  getChatHistory() { return this.getItem(STORAGE_KEYS.CHAT_HISTORY, []); }
  setChatHistory(chat) { return this.setItem(STORAGE_KEYS.CHAT_HISTORY, chat); }

  getOnboarding() { return this.getItem(STORAGE_KEYS.ONBOARDING, { completed: false, skipped: false, topics: [] }); }
  setOnboarding(data) { return this.setItem(STORAGE_KEYS.ONBOARDING, data); }

  getEmergencyAlertConfig() {
    const val = this.getItem(STORAGE_KEYS.EMERGENCY_ALERT, DEFAULT_EMERGENCY_ALERT);
    return { ...DEFAULT_EMERGENCY_ALERT, ...(val || {}) };
  }
  setEmergencyAlertConfig(updates) {
    return this.setItem(STORAGE_KEYS.EMERGENCY_ALERT, {
      ...this.getEmergencyAlertConfig(),
      ...updates
    });
  }

  exportAllData() {
    return {
      exportedAt: new Date().toISOString(),
      app: 'MindCare / MoodVerse',
      version: 2,
      storageNote: 'Exported directly from browser localStorage (plaintext JSON).',
      data: {
        user: this.getUser(),
        preferences: this.getPreferences(),
        currentMood: this.getCurrentMood(),
        moodHistory: this.getMoodHistory(),
        journal: this.getJournal(),
        contacts: this.getContacts(),
        chatHistory: this.getChatHistory(),
        onboarding: this.getOnboarding()
      }
    };
  }

  exportMoodHistoryCsv(entries = null) {
    const rows = Array.isArray(entries) ? entries : this.getMoodHistory();
    const escapeCsv = (val) => {
      const str = Array.isArray(val) ? val.join('; ') : String(val ?? '');
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const header = ['id', 'timestamp', 'mood', 'energy', 'sleep', 'tags', 'whatHelped', 'note'];
    const lines = [
      header.join(','),
      ...rows.map((item) =>
        [
          escapeCsv(item.id),
          escapeCsv(item.timestamp),
          escapeCsv(item.mood),
          escapeCsv(item.energy || ''),
          escapeCsv(item.sleep || ''),
          escapeCsv(item.tags || []),
          escapeCsv(item.whatHelped || []),
          escapeCsv(item.note || '')
        ].join(',')
      )
    ];
    return lines.join('\n');
  }

  validateImportPayload(raw) {
    if (!raw || typeof raw !== 'object') {
      return { valid: false, error: 'Backup file must be a JSON object.' };
    }
    const payload = raw.data && typeof raw.data === 'object' ? raw.data : raw;
    const allowedKeys = [
      'user',
      'preferences',
      'currentMood',
      'moodHistory',
      'journal',
      'contacts',
      'chatHistory',
      'onboarding'
    ];
    const hasKnownKey = allowedKeys.some((k) => k in payload);
    if (!hasKnownKey) {
      return { valid: false, error: 'No recognizable MindCare data keys were found in this file.' };
    }
    if ('moodHistory' in payload && !Array.isArray(payload.moodHistory)) {
      return { valid: false, error: 'Invalid moodHistory field (expected an array).' };
    }
    if ('journal' in payload && !Array.isArray(payload.journal)) {
      return { valid: false, error: 'Invalid journal field (expected an array).' };
    }
    if ('contacts' in payload && !Array.isArray(payload.contacts)) {
      return { valid: false, error: 'Invalid contacts field (expected an array).' };
    }
    return {
      valid: true,
      data: payload,
      summary: {
        moodCount: Array.isArray(payload.moodHistory) ? payload.moodHistory.length : 0,
        journalCount: Array.isArray(payload.journal) ? payload.journal.length : 0,
        contactCount: Array.isArray(payload.contacts) ? payload.contacts.length : 0
      }
    };
  }

  applyImportPayload(payload) {
    try {
      let ok = true;
      if (payload.user && typeof payload.user === 'object') {
        ok = this.setUser({ ...this.getUser(), ...payload.user, isLoggedIn: true }) && ok;
      }
      if (payload.preferences && typeof payload.preferences === 'object') {
        ok = this.setPreferences(payload.preferences) && ok;
      }
      if (typeof payload.currentMood === 'string') {
        ok = this.setCurrentMood(payload.currentMood) && ok;
      }
      if (Array.isArray(payload.moodHistory)) {
        ok = this.setMoodHistory(payload.moodHistory) && ok;
      }
      if (Array.isArray(payload.journal)) {
        ok = this.setJournal(payload.journal) && ok;
      }
      if (Array.isArray(payload.contacts)) {
        ok = this.setContacts(payload.contacts) && ok;
      }
      if (Array.isArray(payload.chatHistory)) {
        ok = this.setChatHistory(payload.chatHistory) && ok;
      }
      if (payload.onboarding && typeof payload.onboarding === 'object') {
        ok = this.setOnboarding(payload.onboarding) && ok;
      }
      window.dispatchEvent(new CustomEvent('mindcare:storage_update', { detail: { key: 'import' } }));
      return ok;
    } catch (e) {
      console.error('[StorageService] Import failed:', e);
      return false;
    }
  }
}

export const storageService = new StorageService();
export { STORAGE_KEYS };
