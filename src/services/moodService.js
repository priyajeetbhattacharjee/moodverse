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
    themeClass: 'theme-happy',
    message: "You seem to be having a lighter day. Let's help you hold onto that feeling.",
    colors: {
      primary: '#316342',
      accent: '#d97706',
      bgGlow: 'rgba(251, 191, 36, 0.12)',
      pillBg: '#fef3c7',
      pillColor: '#92400e'
    },
    recommendedBreathing: {
      id: 'coherent',
      name: 'Coherent Breathing',
      duration: '5 min',
      benefit: 'Sustains positive heart-rate coherence and emotional vitality'
    },
    recommendedActivity: {
      id: 'colour-flow',
      name: 'Colour Flow',
      type: 'Calm Game',
      desc: 'Play with gentle radiant colors and mindful touch patterns'
    },
    recommendedJournalPrompt: 'What made you smile or feel grateful today?'
  },
  calm: {
    id: 'calm',
    label: 'Calm',
    sublabel: 'Peaceful & Grounded',
    icon: 'spa',
    themeClass: 'theme-calm',
    message: "You're in a steady, grounded place. Let's nurture this stillness.",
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
      benefit: 'Harmonizes breath with heart rhythm for sustained peace'
    },
    recommendedActivity: {
      id: 'zen-garden',
      name: 'Zen Garden',
      type: 'Calm Game',
      desc: 'Rake gentle patterns in smooth sand with peaceful focus'
    },
    recommendedJournalPrompt: 'What is bringing you a sense of balance today?'
  },
  okay: {
    id: 'okay',
    label: 'Okay',
    sublabel: 'Steady & Even',
    icon: 'balance',
    themeClass: 'theme-okay',
    message: "Even an ordinary day is a good day to pause and check in with yourself.",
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
      benefit: 'Brings steady rhythm and mindful clarity to your day'
    },
    recommendedActivity: {
      id: 'ripple-pond',
      name: 'Ripple Pond',
      type: 'Calm Game',
      desc: 'Tap the water surface to create soothing, gentle ripples'
    },
    recommendedJournalPrompt: 'How does your body feel right now at this moment?'
  },
  sad: {
    id: 'sad',
    label: 'Sad',
    sublabel: 'Low & Tender',
    icon: 'water_drop',
    themeClass: 'theme-sad',
    message: "You don't need to fix everything right now. We can start with something small.",
    colors: {
      primary: '#3e6584',
      accent: '#818cf8',
      bgGlow: 'rgba(99, 102, 241, 0.08)',
      pillBg: '#eff6ff',
      pillColor: '#1e3a8a'
    },
    recommendedBreathing: {
      id: 'coherent',
      name: 'Gentle Breathing',
      duration: '3 min',
      benefit: 'Soft, unhurried breaths to give your chest breathing room'
    },
    recommendedActivity: {
      id: 'colour-flow',
      name: 'Colour Flow',
      type: 'Calm Game',
      desc: 'Slow, restorative colors to gently uplift your visual field'
    },
    recommendedJournalPrompt: 'What would feel kind or comforting to hear right now?'
  },
  anxious: {
    id: 'anxious',
    label: 'Anxious',
    sublabel: 'Restless & Nervous',
    icon: 'air',
    themeClass: 'theme-anxious',
    message: "Let's slow things down together. Take this one breath at a time.",
    colors: {
      primary: '#2f6f65',
      accent: '#0d9488',
      bgGlow: 'rgba(13, 148, 136, 0.10)',
      pillBg: '#ccfbf1',
      pillColor: '#115e59'
    },
    recommendedBreathing: {
      id: 'box',
      name: 'Box Breathing (4-4-4-4)',
      duration: '4 min',
      benefit: 'Regulates autonomic nervous system and slows racing thoughts'
    },
    recommendedActivity: {
      id: 'ripple-pond',
      name: 'Ripple Pond',
      type: 'Calm Game',
      desc: 'Watch water ripples dissipate slowly to calm physical restlessness'
    },
    recommendedJournalPrompt: 'What is one thing inside your control right now?'
  },
  stressed: {
    id: 'stressed',
    label: 'Stressed',
    sublabel: 'Tense & Pressured',
    icon: 'compress',
    themeClass: 'theme-stressed',
    message: "Take a deep pause. Let your shoulders drop away from your ears.",
    colors: {
      primary: '#3b6750',
      accent: '#605790',
      bgGlow: 'rgba(96, 87, 144, 0.08)',
      pillBg: '#ede9fe',
      pillColor: '#4c1d95'
    },
    recommendedBreathing: {
      id: 'sigh',
      name: 'Physiological Sigh',
      duration: '3 min',
      benefit: 'Fastest biological way to lower heart rate and release lung tension'
    },
    recommendedActivity: {
      id: 'zen-garden',
      name: 'Zen Garden',
      type: 'Calm Game',
      desc: 'Direct your attention toward tactile raking in virtual sand'
    },
    recommendedJournalPrompt: 'What pressure can you give yourself permission to put down for 15 minutes?'
  },
  angry: {
    id: 'angry',
    label: 'Angry',
    sublabel: 'Irritated & Hot',
    icon: 'local_fire_department',
    themeClass: 'theme-angry',
    message: "Anger is a signal, not a failure. Let's give you some space to cool the heat.",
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
      benefit: 'Extended exhales stimulate parasympathetic brake and cool the pulse'
    },
    recommendedActivity: {
      id: 'bubble-pop',
      name: 'Bubble Pop Calm',
      type: 'Calm Game',
      desc: 'Tap and release floating bubbles to redirect kinetic tension safely'
    },
    recommendedJournalPrompt: 'What boundary was crossed, and what do you need right now to feel heard?'
  },
  overwhelmed: {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    sublabel: 'Sensory Overload',
    icon: 'cyclone',
    themeClass: 'theme-overwhelmed',
    message: "Too much at once? Let's take everything else off the table right now.",
    colors: {
      primary: '#316342',
      accent: '#717971',
      bgGlow: 'rgba(113, 121, 113, 0.06)',
      pillBg: '#f3f4f6',
      pillColor: '#374151'
    },
    recommendedBreathing: {
      id: 'box',
      name: 'Box Breathing (4-4-4-4)',
      duration: '3 min',
      benefit: 'Clear 4-step cadence brings order to scattered mental overload'
    },
    recommendedActivity: {
      id: 'focus-dot',
      name: 'Focus Dot',
      type: 'Calm Game',
      desc: 'Follow a single moving dot to anchor eye movements and stop sensory flooding'
    },
    recommendedJournalPrompt: 'What is the ONLY thing that truly needs your attention in the next hour?'
  }
};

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

  setMood(moodId, note = '') {
    if (!MOODS[moodId]) moodId = 'calm';
    storageService.setCurrentMood(moodId);

    // Record in history
    const history = storageService.getMoodHistory();
    const newEntry = {
      id: 'mh_' + Date.now(),
      mood: moodId,
      timestamp: new Date().toISOString(),
      note: note.trim()
    };
    storageService.setMoodHistory([newEntry, ...history]);

    // Dispatch global event for theme & dashboard adaptation
    window.dispatchEvent(new CustomEvent('mindcare:mood_change', {
      detail: { moodId, mood: MOODS[moodId], entry: newEntry }
    }));

    return MOODS[moodId];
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
