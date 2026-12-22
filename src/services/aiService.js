/**
 * MindCare - AI Service (Mitra Companion)
 * Handles conversational support, automatic mood detection & theme switching, and crisis safety flagging.
 * Uses reliable Google Gemini Flash Lite models with local empathy engine backup.
 */

import { storageService } from './storageService.js';
import { moodService } from './moodService.js';

// Crisis safety keywords for immediate intervention (strictly non-medical support direction)
const CRISIS_KEYWORDS = [
  'kill myself', 'suicide', 'end my life', 'want to die', 'hurt myself',
  'harm myself', 'don\'t want to live', 'cannot go on', 'cant go on',
  'no reason to live', 'end it all'
];

// Mood keyword detectors
const MOOD_TRIGGERS = [
  {
    mood: 'anxious',
    label: 'Anxious',
    regex: /\b(anxious|anxiety|nervous|panic|panicking|worried|worrying|racing heart|scared|fearful|trembling|restless|racing thoughts)\b/i
  },
  {
    mood: 'stressed',
    label: 'Stressed',
    regex: /\b(stressed|stress|pressure|deadline|burnout|burned out|exhausted|too many things|overworked|exam pressure)\b/i
  },
  {
    mood: 'sad',
    label: 'Sad',
    regex: /\b(sad|crying|tears|lonely|alone|hopeless|depressed|down|empty|heartbroken|grief|heavy heart)\b/i
  },
  {
    mood: 'angry',
    label: 'Angry',
    regex: /\b(angry|furious|irritated|annoyed|mad|pissed|rage|resentful|frustrated|unfair)\b/i
  },
  {
    mood: 'overwhelmed',
    label: 'Overwhelmed',
    regex: /\b(overwhelmed|too much|can't handle|cant take this|spinning|drowning|suffocating|chaos)\b/i
  },
  {
    mood: 'happy',
    label: 'Happy',
    regex: /\b(happy|glad|joyful|grateful|content|excited|relieved|peaceful|smiling|cheerful|good day)\b/i
  }
];

export const MOOD_ACTIVITY_MAP = {
  anxious: {
    moodLabel: 'Anxious',
    moodIcon: 'air',
    breathing: {
      id: 'box',
      name: 'Box Breathing (4-4-4-4)',
      duration: '4 min',
      benefit: 'Regulates nervous system and quiets racing heart',
      icon: 'crop_square'
    },
    game: {
      id: 'ripple-pond',
      name: 'Ripple Pond',
      tag: 'Liquid Physics',
      benefit: 'Watch water ripples dissipate slowly to calm physical restlessness',
      icon: 'water_drop'
    }
  },
  stressed: {
    moodLabel: 'Stressed',
    moodIcon: 'compress',
    breathing: {
      id: 'sigh',
      name: 'Physiological Sigh',
      duration: '3 min',
      benefit: 'Fastest biological way to lower heart rate and release tension',
      icon: 'waves'
    },
    game: {
      id: 'zen-garden',
      name: 'Zen Sand Garden',
      tag: 'Tactile Raking',
      benefit: 'Direct your attention toward tactile raking in virtual sand',
      icon: 'park'
    }
  },
  sad: {
    moodLabel: 'Sad',
    moodIcon: 'water_drop',
    breathing: {
      id: 'coherent',
      name: 'Coherent Breathing',
      duration: '4 min',
      benefit: 'Gentle, comforting rhythm to give your heart breathing room',
      icon: 'favorite'
    },
    game: {
      id: 'colour-flow',
      name: 'Colour Flow',
      tag: 'Generative Color',
      benefit: 'Slow, restorative colors to gently uplift your visual field',
      icon: 'palette'
    }
  },
  angry: {
    moodLabel: 'Angry',
    moodIcon: 'local_fire_department',
    breathing: {
      id: '478',
      name: '4-7-8 Breathing',
      duration: '4 min',
      benefit: 'Extended exhales stimulate parasympathetic brake and cool the pulse',
      icon: 'air'
    },
    game: {
      id: 'bubble-pop',
      name: 'Bubble Pop Calm',
      tag: 'Kinetic Release',
      benefit: 'Tap and release floating bubbles to redirect kinetic tension safely',
      icon: 'bubble_chart'
    }
  },
  overwhelmed: {
    moodLabel: 'Overwhelmed',
    moodIcon: 'cyclone',
    breathing: {
      id: 'box',
      tab: 'grounding',
      name: '5-4-3-2-1 Somatic Grounding',
      duration: '3 min',
      benefit: 'Anchors your 5 senses to bring you safely back to the present room',
      icon: 'self_improvement'
    },
    game: {
      id: 'focus-dot',
      name: 'Focus Dot Meditation',
      tag: 'Ocular Tracking',
      benefit: 'Single-point visual focus to quiet sensory overload',
      icon: 'adjust'
    }
  },
  happy: {
    moodLabel: 'Happy & Balanced',
    moodIcon: 'sentiment_satisfied',
    breathing: {
      id: 'coherent',
      name: 'Coherent Breathing',
      duration: '4 min',
      benefit: 'Brings steady rhythm and mindful joy to your day',
      icon: 'spa'
    },
    game: {
      id: 'zen-garden',
      name: 'Zen Sand Garden',
      tag: 'Mindful Flow',
      benefit: 'Create harmonious patterns to celebrate your peace',
      icon: 'park'
    }
  },
  calm: {
    moodLabel: 'Calm Sanctuary',
    moodIcon: 'spa',
    breathing: {
      id: 'coherent',
      name: 'Coherent Breathing',
      duration: '4 min',
      benefit: 'Maintain serene cardiovascular rhythm and mental clarity',
      icon: 'spa'
    },
    game: {
      id: 'ripple-pond',
      name: 'Ripple Pond',
      tag: 'Liquid Physics',
      benefit: 'Gentle ripples for quiet reflection',
      icon: 'water_drop'
    }
  }
};

class AIService {
  constructor() {
    this.apiKey = import.meta.env.VITE_AI_API_KEY || '';
  }

  /**
   * Evaluates input for crisis triggers
   */
  checkCrisis(text) {
    const lower = text.toLowerCase();
    for (const kw of CRISIS_KEYWORDS) {
      if (lower.includes(kw)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Automatically detects emotional state based on user keywords
   */
  detectSuggestedMood(text, currentMoodId) {
    for (const trigger of MOOD_TRIGGERS) {
      if (trigger.regex.test(text) && trigger.mood !== currentMoodId) {
        return {
          moodId: trigger.mood,
          moodLabel: trigger.label
        };
      }
    }
    return null;
  }

  /**
   * Detects if user specifically requested a redirection to games or breathing
   */
  detectRedirectIntent(text, moodId) {
    const lower = text.toLowerCase();
    const rec = MOOD_ACTIVITY_MAP[moodId] || MOOD_ACTIVITY_MAP.calm;

    if (lower.includes('game') || lower.includes('play') || lower.includes('activities') || lower.includes('activity')) {
      return {
        type: 'games',
        targetName: rec.game.name,
        gameId: rec.game.id
      };
    }

    if (lower.includes('breathe') || lower.includes('breath') || lower.includes('grounding') || lower.includes('exercise')) {
      return {
        type: 'breathe',
        targetName: rec.breathing.name,
        techniqueId: rec.breathing.id,
        tab: rec.breathing.tab || null
      };
    }

    return null;
  }

  /**
   * Primary entry point for sending a message to Mitra
   */
  async sendMessage(userMessage, context = {}) {
    const isCrisis = this.checkCrisis(userMessage);
    const currentMood = moodService.getCurrentMood();
    const detectedMood = !isCrisis ? this.detectSuggestedMood(userMessage, currentMood.id) : null;

    // Automatically update the mood and theme without asking!
    if (detectedMood) {
      moodService.setMood(detectedMood.moodId, 'Adapted via Mitra conversation');
    }

    const activeMood = detectedMood ? moodService.getMood(detectedMood.moodId) : currentMood;
    const recommendations = MOOD_ACTIVITY_MAP[activeMood.id] || MOOD_ACTIVITY_MAP.calm;
    const redirectIntent = this.detectRedirectIntent(userMessage, activeMood.id);

    if (isCrisis) {
      return {
        reply: "I hear how much pain and distress you are carrying right now, and I want you to know you are not alone. Because I am an AI companion and cannot provide emergency help, your immediate safety is what matters most. Please reach out to someone who can stand with you right now.",
        isCrisis: true,
        autoUpdatedMood: null,
        activeMoodId: activeMood.id,
        recommendations,
        autoRedirect: null
      };
    }

    // Try external Gemini API if key is present
    if (this.apiKey) {
      try {
        const externalText = await this._callExternalAI(userMessage, activeMood);
        if (externalText && typeof externalText === 'string' && externalText.trim()) {
          return {
            reply: externalText.trim(),
            isCrisis: false,
            autoUpdatedMood: detectedMood,
            activeMoodId: activeMood.id,
            recommendations,
            autoRedirect: redirectIntent
          };
        }
      } catch (err) {
        console.warn('[AIService] External API call failed, falling back to local reasoning:', err);
      }
    }

    // Local prototype reasoning engine fallback
    const reply = this._generateLocalResponse(userMessage, activeMood);
    return {
      reply,
      isCrisis: false,
      autoUpdatedMood: detectedMood,
      activeMoodId: activeMood.id,
      recommendations,
      autoRedirect: redirectIntent
    };
  }

  /**
   * Live Gemini API integration with model fallback and mental wellness prompt
   */
  async _callExternalAI(userMessage, currentMood) {
    const prompt = `You are Mitra, a gentle, compassionate mental wellness companion for MindCare (an India-focused mental health and emotional support app).
The user is currently feeling ${currentMood.label}.
User message: "${userMessage}"
Guidelines:
- Reply in 2 to 4 complete, soothing, empathetic sentences.
- Speak with warm, unhurried presence. Validate their feelings deeply.
- Offer a gentle grounding idea, somatic pause, or breathing reflection when helpful.
- DO NOT cut off sentences mid-way. Always complete your thoughts.
- DO NOT diagnose illnesses or prescribe medication.
- Avoid clichés, excessive exclamation marks, or aggressive toxic positivity.`;

    // Verified fast, reliable models for this key
    const models = [
      'gemini-flash-lite-latest',
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-3.7-flash',
      'gemini-flash-latest'
    ];

    for (const model of models) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`;
        const body = {
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 600
          }
        };

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (!res.ok) {
          console.warn(`[AIService] Model ${model} returned HTTP ${res.status}`);
          continue;
        }

        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && text.trim()) {
          // Strip any accidental markdown reasoning tags
          let cleanText = text.trim();
          if (cleanText.includes('*Sentence') || cleanText.includes('*Draft')) {
            const lines = cleanText.split('\n').filter(l => !l.startsWith('*') && !l.startsWith('-') && l.trim().length > 10);
            if (lines.length > 0) cleanText = lines.join(' ');
          }
          return cleanText;
        }
      } catch (e) {
        console.warn(`[AIService] Error calling ${model}:`, e);
      }
    }

    throw new Error('All external models unavailable.');
  }

  /**
   * Local empathetic response generator tailored for Indian context & common emotional stressors
   */
  _generateLocalResponse(input, currentMood) {
    const text = input.toLowerCase();

    // Studies / Exams / Academic pressure
    if (text.includes('exam') || text.includes('study') || text.includes('college') || text.includes('marks') || text.includes('entrance') || text.includes('jee') || text.includes('neet')) {
      return "Academic expectations can feel immensely heavy, especially when it feels like everything hinges on a single score. Remember: your worth is never defined by a test result. Would it help to step away from your books for 5 minutes and try a short physiological sigh?";
    }

    // Work / Job / Career
    if (text.includes('work') || text.includes('boss') || text.includes('job') || text.includes('office') || text.includes('career') || text.includes('manager') || text.includes('deadline')) {
      return "Work pressures often trick our nervous system into believing everything is an emergency. What is one small boundary you can hold today to protect your energy? We could also try Box Breathing together to reset your focus.";
    }

    // Loneliness / Isolation
    if (text.includes('lonely') || text.includes('alone') || text.includes('nobody') || text.includes('no one') || text.includes('left out') || text.includes('disconnected')) {
      return "Feeling disconnected from the people around you is deeply tender, and it is completely okay to feel this way right now. Even in quiet moments, you are worthy of companionship and care. What is something small and gentle you can do for yourself this evening?";
    }

    // Racing thoughts / Insomnia / Night
    if (text.includes('racing') || text.includes('quiet') || text.includes('night') || text.includes('sleep') || text.includes('cant sleep') || text.includes('awake')) {
      return "It can feel exhausting when your mind is running in circles while your body just wants to rest. Let's take a slow, deep breath together and let your shoulders drop away from your ears. You don't have to solve any problems tonight; right now, you are safe to just let those thoughts drift by.";
    }

    // Relationships / Family / Parents
    if (text.includes('relationship') || text.includes('partner') || text.includes('parents') || text.includes('family') || text.includes('fight') || text.includes('argument')) {
      return "Interpersonal dynamics and family expectations can create intense emotional ripples. When conversations feel tangled, giving yourself a physical pause before reacting often creates clarity. What part of this feels hardest to sit with right now?";
    }

    // Anxiety / Panic
    if (text.includes('panic') || text.includes('anxious') || text.includes('nervous') || text.includes('scared') || text.includes('heart')) {
      return "Let's slow things right down. You are in a physically safe space right here. Feel the chair supporting your back and both feet touching the floor. Try breathing in gently for 4 seconds, and breathing out softly for 6. Would you like to launch our guided 5-4-3-2-1 grounding exercise?";
    }

    // Sadness / Crying / Low energy
    if (text.includes('sad') || text.includes('cry') || text.includes('tears') || text.includes('low') || text.includes('unhappy') || text.includes('down')) {
      return "I'm listening, and I want to hold space for whatever is coming up. You don't have to force yourself to be cheerful or productive right now. Sometimes tears are just the body releasing what is too heavy to carry inside. What would feel most comforting right this minute?";
    }

    // Stress / Overwhelm
    if (text.includes('stress') || text.includes('overwhelm') || text.includes('too much') || text.includes('tired') || text.includes('exhausted')) {
      return "It sounds like your mind has been carrying too many tabs open at once. You don't have to solve everything before you go to sleep tonight. Let's pick just one small thing to set aside. Would you like to do a two-minute breathing reset?";
    }

    // Anger / Frustration
    if (text.includes('angry') || text.includes('mad') || text.includes('irritated') || text.includes('unfair') || text.includes('hate')) {
      return "Your frustration makes sense—anger often shows up when something deeply important to us has been compromised. Rather than pushing it down, let's take a slow exhale. Would you like to release some kinetic energy with Bubble Pop Calm or write it out in your journal?";
    }

    // Gratitude / Good day
    if (text.includes('happy') || text.includes('good') || text.includes('great') || text.includes('peaceful') || text.includes('calm') || text.includes('grateful')) {
      return "It's wonderful to hear that there is lightness in your day. Taking a moment to acknowledge and savor positive moments helps rewire our emotional baseline. Would you like to jot this down in your gratitude journal?";
    }

    // Default supportive reflection
    return `Thank you for sharing that with me. Whatever you are experiencing right now is valid, and you don't have to carry it all by yourself. Take your time—would you like to explore what's behind this feeling, try a calming breath, or just sit together in quiet reflection?`;
  }
}

export const aiService = new AIService();
