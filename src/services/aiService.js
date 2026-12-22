/**
 * MindCare - Mitra Companion Service
 * Delegates response classification and phrasing to the pure, transparent mitraEngine.
 *
 * Security & privacy boundary:
 * - No backend server exists in this static browser build, so online AI calls are intentionally
 *   disabled rather than exposing any API key in VITE_* browser variables.
 * - Never auto-reads Journal entries, past chats, contacts, location, or unapproved mood notes.
 * - Never silently mutates the user's mood check-in.
 * - Never logs private chat message text to console or analytics.
 */

import {
  SUPPORT_MODES,
  RESPONSE_MODES,
  classifyMessage,
  buildMitraResponse,
  buildMinimizedAiPayload
} from './mitraEngine.js';

export { SUPPORT_MODES, RESPONSE_MODES, classifyMessage, buildMinimizedAiPayload };

// Kept as non-clinical reference metadata for other views if needed.
export const MOOD_ACTIVITY_MAP = {
  anxious: {
    moodLabel: 'Anxious',
    moodIcon: 'air',
    breathing: { id: 'pursed-lip', name: 'Pursed-Lip Breathing', duration: '3 min', benefit: 'Optional slower exhale at your own pace', icon: 'air' },
    game: { id: 'ripple-pond', name: 'Ripple Pond', tag: 'Gentle visual', benefit: 'Tap slowly to watch calm water ripples settle', icon: 'water' }
  },
  stressed: {
    moodLabel: 'Stressed',
    moodIcon: 'compress',
    breathing: { id: 'belly', name: 'Belly Breathing', duration: 'Open-ended', benefit: 'Optional rise-and-fall cue without fixed counts', icon: 'spa' },
    game: { id: 'zen-garden', name: 'Zen Sand Garden', tag: 'Tactile rake', benefit: 'Draw unhurried lines in soft virtual sand', icon: 'grain' }
  },
  sad: {
    moodLabel: 'Sad',
    moodIcon: 'water_drop',
    breathing: { id: 'humming', name: 'Humming Exhale', duration: '3 min', benefit: 'Soft hum or silent exhale alternative', icon: 'air' },
    game: { id: 'colour-flow', name: 'Colour Flow', tag: 'Soft colors', benefit: 'Slow color blends responding to touch or keys', icon: 'palette' }
  },
  angry: {
    moodLabel: 'Angry',
    moodIcon: 'local_fire_department',
    breathing: { id: 'pursed-lip', name: 'Pursed-Lip Breathing', duration: '3 min', benefit: 'Unforced slower exhale you can stop anytime', icon: 'air' },
    game: { id: 'bubble-pop', name: 'Bubble Pop Calm', tag: 'Simple tap', benefit: 'Tap floating bubbles with no score or timer', icon: 'lens' }
  },
  overwhelmed: {
    moodLabel: 'Overwhelmed',
    moodIcon: 'cyclone',
    breathing: { id: 'box', tab: 'grounding', name: '5-4-3-2-1 Grounding', duration: 'Self-paced', benefit: 'Optional sensory scratchpad to orient to your room', icon: 'self_improvement' },
    game: { id: 'cloud-drift', name: 'Cloud Drift', tag: 'Quiet sky', benefit: 'Watch or nudge soft clouds with a still mode option', icon: 'cloud' }
  },
  happy: {
    moodLabel: 'Happy',
    moodIcon: 'wb_sunny',
    breathing: { id: 'coherent', name: 'Coherent Breathing', duration: '3 min', benefit: 'Unhurried even pace for a quiet pause', icon: 'spa' },
    game: { id: 'pattern-builder', name: 'Slow Pattern Builder', tag: 'Creative tile', benefit: 'Arrange shapes and colors at your own pace', icon: 'grid' }
  },
  calm: {
    moodLabel: 'Calm',
    moodIcon: 'spa',
    breathing: { id: 'belly', name: 'Belly Breathing', duration: 'Open-ended', benefit: 'Notice natural breath at your own pace', icon: 'spa' },
    game: { id: 'soundscape-mixer', name: 'Soundscape Mixer', tag: 'Local audio', benefit: 'Optional rain, wind, stream, or quiet hum', icon: 'music' }
  }
};

class AIService {
  isOnlineAiAvailable() {
    // Intentionally disabled in browser-only build to avoid exposing API keys in VITE_* env vars.
    return false;
  }

  getResponderInfo() {
    return {
      source: 'local',
      onlineAvailable: false,
      label: 'Local responder',
      detail: 'Runs locally in this browser. Online AI is disabled because no secure server-side backend is configured.'
    };
  }

  checkCrisis(text) {
    return classifyMessage(text).mode === RESPONSE_MODES.CRISIS;
  }

  /**
   * Generates a response strictly from the current message plus explicitly approved context.
   * Never reads localStorage journal/history/contacts/location.
   */
  async sendMessage(userMessage, options = {}) {
    const approvedMoodLabel = options.includeMood ? (options.moodLabel || null) : null;
    const includeMoodNote = Boolean(options.includeMood && options.includeMoodNote);
    const approvedMoodNote = includeMoodNote ? (options.moodNote || null) : null;
    const supportMode = options.supportMode || null;

    // Build minimized payload (kept ready if a secure server-side backend is added later)
    const minimizedPayload = buildMinimizedAiPayload({
      message: userMessage,
      approvedMoodLabel,
      includeMoodNote,
      moodNote: approvedMoodNote || '',
      supportMode
    });

    const result = buildMitraResponse({
      text: minimizedPayload.message,
      supportMode: minimizedPayload.supportMode || null,
      approvedMoodLabel: minimizedPayload.mood || null,
      approvedMoodNote: minimizedPayload.moodNote || null
    });

    return {
      ...result,
      responderSource: 'local',
      onlineAiDisabledReason: 'No secure backend configured; online AI calls are disabled to avoid exposing API keys.'
    };
  }
}

export const aiService = new AIService();
