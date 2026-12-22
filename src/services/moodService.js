/**
 * MindCare - Mood Service
 * Central mood theme definitions, dynamic recommendations, and history tracking.
 */

import { storageService } from './storageService.js';

export const MOODS = {
  happy: {
    id: 'happy',
    label: 'Happy',
    sublabel: 'Positive & Bright',
    icon: 'wb_sunny',
    chartLevel: 5,
    chartColor: '#b45309',
    themeClass: 'theme-happy',
    message: "You seem to be having a lighter day. You can take a moment to savor what's going well.",
    colors: {
      primary: '#316342',
      accent: '#d97706',
      bgGlow: 'rgba(251, 191, 36, 0.12)',
      pillBg: '#fef3c7',
      pillColor: '#78350f'
    },
    recommendedBreathing: {
      id: 'coherent',
      name: 'Coherent Breathing',
      duration: '5 min',
      benefit: 'A steady, unhurried rhythm to stay present with your day'
    },
    recommendedActivity: {
      id: 'colour-flow',
      name: 'Colour Flow',
      type: 'Calm Activity',
      desc: 'Explore gentle radiant colors and mindful touch patterns'
    },
    recommendedJournalPrompt: 'What made you smile or feel grateful today?'
  },
  calm: {
    id: 'calm',
    label: 'Calm',
    sublabel: 'Peaceful & Grounded',
    icon: 'spa',
    chartLevel: 4,
    chartColor: '#316342',
    themeClass: 'theme-calm',
    message: "A steady moment to pause, breathe, and check in with what you need.",
    colors: {
      primary: '#316342',
      accent: '#4a7c59',
      bgGlow: 'rgba(74, 124, 89, 0.12)',
      pillBg: '#e8f0ea',
      pillColor: '#1e5031'
    },
    recommendedBreathing: {
      id: 'coherent',
      name: 'Coherent Breathing',
      duration: '5 min',
      benefit: 'A balanced, rhythmic breathing pace for quiet reflection'
    },
    recommendedActivity: {
      id: 'zen-garden',
      name: 'Zen Garden',
      type: 'Calm Activity',
      desc: 'Rake gentle patterns in smooth sand at your own pace'
    },
    recommendedJournalPrompt: 'What is bringing you a sense of balance today?'
  },
  okay: {
    id: 'okay',
    label: 'Okay',
    sublabel: 'Steady & Even',
    icon: 'balance',
    chartLevel: 3,
    chartColor: '#475569',
    themeClass: 'theme-okay',
    message: "Even an ordinary day is a good moment to pause and check in with yourself.",
    colors: {
      primary: '#3d6b52',
      accent: '#64748b',
      bgGlow: 'rgba(100, 116, 139, 0.08)',
      pillBg: '#f1f5f9',
      pillColor: '#334155'
    },
    recommendedBreathing: {
      id: 'coherent',
      name: 'Coherent Breathing',
      duration: '4 min',
      benefit: 'Offers a steady, simple rhythm for a midday pause'
    },
    recommendedActivity: {
      id: 'ripple-pond',
      name: 'Ripple Pond',
      type: 'Calm Activity',
      desc: 'Tap the water surface to create soothing, gentle ripples'
    },
    recommendedJournalPrompt: 'How does your body feel right now at this moment?'
  },
  sad: {
    id: 'sad',
    label: 'Sad',
    sublabel: 'Low & Tender',
    icon: 'water_drop',
    chartLevel: 2,
    chartColor: '#2563eb',
    themeClass: 'theme-sad',
    message: "You don't need to fix everything right now. You can start with something small.",
    colors: {
      primary: '#2c5282',
      accent: '#4f46e5',
      bgGlow: 'rgba(99, 102, 241, 0.08)',
      pillBg: '#eff6ff',
      pillColor: '#1e3a8a'
    },
    recommendedBreathing: {
      id: 'coherent',
      name: 'Gentle Breathing',
      duration: '3 min',
      benefit: 'Soft, unhurried breaths whenever you want a quiet pause'
    },
    recommendedActivity: {
      id: 'colour-flow',
      name: 'Colour Flow',
      type: 'Calm Activity',
      desc: 'Slow, gentle color blends to rest your attention on'
    },
    recommendedJournalPrompt: 'What would feel kind or comforting to hear right now?'
  },
  anxious: {
    id: 'anxious',
    label: 'Anxious',
    sublabel: 'Restless & Nervous',
    icon: 'air',
    chartLevel: 2,
    chartColor: '#0f766e',
    themeClass: 'theme-anxious',
    message: "Take things one breath at a time. You can move at whatever pace helps most.",
    colors: {
      primary: '#0f766e',
      accent: '#0d9488',
      bgGlow: 'rgba(13, 148, 136, 0.10)',
      pillBg: '#ccfbf1',
      pillColor: '#115e59'
    },
    recommendedBreathing: {
      id: 'box',
      name: 'Box Breathing (4-4-4-4)',
      duration: '4 min',
      benefit: 'A structured 4-count rhythm that may help slow racing thoughts'
    },
    recommendedActivity: {
      id: 'ripple-pond',
      name: 'Ripple Pond',
      type: 'Calm Activity',
      desc: 'Watch gentle water ripples settle at your own pace'
    },
    recommendedJournalPrompt: 'What is one small thing within your reach right now?'
  },
  stressed: {
    id: 'stressed',
    label: 'Stressed',
    sublabel: 'Tense & Pressured',
    icon: 'compress',
    chartLevel: 2,
    chartColor: '#5c569b',
    themeClass: 'theme-stressed',
    message: "If you'd like, take a short pause and notice if your shoulders can soften.",
    colors: {
      primary: '#3b6750',
      accent: '#5c569b',
      bgGlow: 'rgba(96, 87, 144, 0.08)',
      pillBg: '#ede9fe',
      pillColor: '#4c1d95'
    },
    recommendedBreathing: {
      id: 'sigh',
      name: 'Physiological Sigh',
      duration: '3 min',
      benefit: 'Two gentle inhales and a longer exhale to help release tension'
    },
    recommendedActivity: {
      id: 'zen-garden',
      name: 'Zen Garden',
      type: 'Calm Activity',
      desc: 'Shift attention to quiet, tactile raking in virtual sand'
    },
    recommendedJournalPrompt: 'What pressure could you set down for the next 15 minutes?'
  },
  angry: {
    id: 'angry',
    label: 'Angry',
    sublabel: 'Irritated & Hot',
    icon: 'local_fire_department',
    chartLevel: 1,
    chartColor: '#c2410c',
    themeClass: 'theme-angry',
    message: "Frustration can be a signal that something matters to you. Take some space if you need it.",
    colors: {
      primary: '#476854',
      accent: '#c2410c',
      bgGlow: 'rgba(234, 88, 12, 0.08)',
      pillBg: '#ffedd5',
      pillColor: '#9a3412'
    },
    recommendedBreathing: {
      id: '478',
      name: '4-7-8 Breathing',
      duration: '4 min',
      benefit: 'Extended exhales to invite a slower, steadier pace'
    },
    recommendedActivity: {
      id: 'bubble-pop',
      name: 'Bubble Pop Calm',
      type: 'Calm Activity',
      desc: 'Tap and release floating bubbles to redirect restless energy'
    },
    recommendedJournalPrompt: 'What boundary feels important to you right now?'
  },
  overwhelmed: {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    sublabel: 'Too Much At Once',
    icon: 'cyclone',
    chartLevel: 1,
    chartColor: '#52525b',
    themeClass: 'theme-overwhelmed',
    message: "If things feel crowded right now, you can focus on just one simple step.",
    colors: {
      primary: '#316342',
      accent: '#52525b',
      bgGlow: 'rgba(113, 121, 113, 0.06)',
      pillBg: '#f3f4f6',
      pillColor: '#374151'
    },
    recommendedBreathing: {
      id: 'box',
      name: 'Box Breathing (4-4-4-4)',
      duration: '3 min',
      benefit: 'A simple 4-step cadence to help narrow focus gently'
    },
    recommendedActivity: {
      id: 'focus-dot',
      name: 'Focus Dot',
      type: 'Calm Activity',
      desc: 'Follow one slow-moving dot when screens feel too busy'
    },
    recommendedJournalPrompt: 'What is one small thing that can wait until later?'
  }
};

export const ENERGY_OPTIONS = [
  { id: 'low', label: 'Low' },
  { id: 'steady', label: 'Steady' },
  { id: 'high', label: 'High' }
];

export const SLEEP_OPTIONS = [
  { id: 'restless', label: 'Restless' },
  { id: 'okay', label: 'Okay' },
  { id: 'rested', label: 'Rested' }
];

export const CHECKIN_CONTEXT_TAGS = [
  'Work',
  'Study',
  'Rest',
  'Movement',
  'Social',
  'Family',
  'Outdoors',
  'Screen break'
];

export const WHAT_HELPED_OPTIONS = [
  'Slow breathing',
  'Short walk',
  'Water or food',
  'Quiet break',
  'Writing it down',
  'Talking to someone',
  'Music or rest',
  "Nothing yet — that's okay"
];

class MoodService {
  getAllMoods() {
    return Object.values(MOODS);
  }

  getMood(id) {
    return MOODS[id] || MOODS.calm;
  }

  getCurrentMoodId() {
    return storageService.getCurrentMood();
  }

  getCurrentMood() {
    const id = this.getCurrentMoodId();
    return this.getMood(id);
  }

  setMood(moodId, note = '', context = {}) {
    if (!MOODS[moodId]) moodId = 'calm';
    const savedMood = storageService.setCurrentMood(moodId);

    const cleanTags = Array.isArray(context.tags)
      ? [...new Set(context.tags.map(t => String(t).trim()).filter(Boolean))].slice(0, 10)
      : [];
    const cleanHelped = Array.isArray(context.whatHelped)
      ? [...new Set(context.whatHelped.map(t => String(t).trim()).filter(Boolean))].slice(0, 8)
      : [];

    const history = storageService.getMoodHistory();
    const newEntry = {
      id: 'mh_' + Date.now(),
      mood: moodId,
      timestamp: new Date().toISOString(),
      note: String(note || '').trim(),
      energy: context.energy || '',
      sleep: context.sleep || '',
      tags: cleanTags,
      whatHelped: cleanHelped,
      whatHelpedNote: String(context.whatHelpedNote || '').trim()
    };
    const savedHistory = storageService.setMoodHistory([newEntry, ...history]);

    window.dispatchEvent(new CustomEvent('mindcare:mood_change', {
      detail: { moodId, mood: MOODS[moodId], entry: newEntry, saved: savedMood && savedHistory }
    }));

    return { ...MOODS[moodId], entryId: newEntry.id, saved: savedMood && savedHistory };
  }

  updateMoodEntry(entryId, updates = {}) {
    if (!entryId) return false;
    const history = storageService.getMoodHistory();
    let found = false;
    const updated = history.map(item => {
      if (item.id !== entryId) return item;
      found = true;
      const next = { ...item };
      if ('note' in updates) next.note = String(updates.note || '').trim();
      if ('energy' in updates) next.energy = updates.energy || '';
      if ('sleep' in updates) next.sleep = updates.sleep || '';
      if (Array.isArray(updates.tags)) {
        next.tags = [...new Set(updates.tags.map(t => String(t).trim()).filter(Boolean))].slice(0, 10);
      }
      if (Array.isArray(updates.whatHelped)) {
        next.whatHelped = [...new Set(updates.whatHelped.map(t => String(t).trim()).filter(Boolean))].slice(0, 8);
      }
      if ('whatHelpedNote' in updates) {
        next.whatHelpedNote = String(updates.whatHelpedNote || '').trim();
      }
      return next;
    });
    if (!found) return false;
    const saved = storageService.setMoodHistory(updated);
    if (saved) {
      window.dispatchEvent(new CustomEvent('mindcare:storage_update', { detail: { key: 'mindcare_mood_history' } }));
    }
    return saved;
  }

  getMoodStats() {
    const history = storageService.getMoodHistory();
    const counts = {};
    const now = Date.now();
    const oneWeekAgo = now - 7 * 86400000;
    let thisWeekCount = 0;

    history.forEach(item => {
      counts[item.mood] = (counts[item.mood] || 0) + 1;
      const t = new Date(item.timestamp).getTime();
      if (t >= oneWeekAgo) {
        thisWeekCount++;
      }
    });

    return {
      total: history.length,
      thisWeekCount,
      counts,
      history
    };
  }
}

export const moodService = new MoodService();
