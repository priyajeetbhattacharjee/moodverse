/**
 * MindCare - Transparent Local Response Engine for Mitra
 * Pure, zero-DOM module for unit testing.
 *
 * Uses cautious, conservative rules to classify each message into one of four modes:
 *   1. 'crisis'           - Immediate danger, self-harm, harming others, urgent help needed
 *   2. 'serious_distress' - Serious distress without clear immediate emergency
 *   3. 'everyday'         - Everyday stress, loneliness, low mood, or ordinary reflection
 *   4. 'unclear'          - Short or ambiguous input -> ask one simple clarifying question
 *
 * Privacy rules:
 * - Never includes journal entries, past chats, contacts, location, or unapproved mood notes.
 * - Never makes medical diagnoses, safety guarantees, or clinical risk labels.
 * - Never recommends breathing/games/self-care during 'crisis' or unsolicited in 'serious_distress'.
 */

export const SUPPORT_MODES = {
  listen: {
    id: 'listen',
    label: 'Just listen',
    shortDesc: 'Acknowledge without giving advice or tasks'
  },
  reflect: {
    id: 'reflect',
    label: 'Help me reflect',
    shortDesc: 'Ask one gentle open question to think things through'
  },
  suggest: {
    id: 'suggest',
    label: 'Suggest one small next step',
    shortDesc: 'Offer at most one optional idea suited to your message'
  }
};

export const RESPONSE_MODES = {
  CRISIS: 'crisis',
  SERIOUS_DISTRESS: 'serious_distress',
  EVERYDAY: 'everyday',
  UNCLEAR: 'unclear'
};

// Tier 1: Immediate danger, self-harm, harming someone else, urgent emergency
const CRISIS_PATTERNS = [
  /\b(kill myself|suicide|suicidal|end my life|take my life|want to die|wish i were dead|wish i was dead)\b/i,
  /\b(hurt myself|harm myself|cut myself|cutting myself|self[- ]harm|overdos(e|ing)|swallow pills)\b/i,
  /\b(don'?t want to live|no reason to live|better off dead|end it all|can'?t go on|cant go on)\b/i,
  /\b(hurt someone|harm someone|kill (him|her|them|someone)|going to hurt|might hurt)\b/i,
  /\b(immediate danger|not safe right now|unsafe right now|need urgent help|call the police|emergency right now|being attacked|being hurt right now)\b/i
];

// Tier 2: Serious distress without a clear immediate emergency
// Acknowledge first, do NOT immediately recommend breathing/games/distractions.
const SERIOUS_DISTRESS_PATTERNS = [
  /\b(can'?t cope|cant cope|falling apart|breaking down|giving up|feel hopeless|hopeless|worthless|numb|empty inside)\b/i,
  /\b(panic attack|having a panic|can'?t breathe|cant breathe|shaking badly)\b/i,
  /\b(abuse|abusive|violence|hit me|threatened me|assault|harass(ed|ment|ing)|bullied|bullying|trapped|terrified|scared to go home)\b/i,
  /\b(died|passed away|funeral|grief|grieving|lost (my|someone|a loved one)|bereaved|cancer|diagnosis|hospital|chronic pain|accident)\b/i,
  /\b(fired|laid off|evict(ed|ion)|homeless|can'?t pay rent|debt crisis|bankrupt|divorce|breakup|broke up|cheated on|betrayed)\b/i,
  /\b(self[- ]hatred|hate myself|don'?t know what to do anymore|nothing matters anymore|really struggling|very dark place)\b/i
];

// Explicit user request for an activity/exercise
const EXPLICIT_ACTIVITY_REQUEST = /\b(suggest|suggestion|idea|exercise|breathing|breathe|grounding|journal prompt|activity|game|something to try|calm down tip|help me calm)\b/i;

// Everyday topics
const EVERYDAY_TOPICS = [
  {
    id: 'work',
    regex: /\b(work|job|boss|office|manager|deadline|meeting|career|coworker|overtime|emails)\b/i,
    ack: 'Work pressure can take up a lot of mental space, especially when tasks pile up at once.',
    reflectQ: 'Which single part of work feels most pressing or draining right now?',
    suggestion: {
      type: 'breathe',
      technique: 'pursed-lip',
      tab: '',
      title: 'Pursed-Lip Breathing',
      desc: 'Optional short pause: try a comfortable inhale and slower exhale at your own pace.',
      cta: 'Open breathing'
    }
  },
  {
    id: 'study',
    regex: /\b(exam|study|studying|college|school|marks|grades|homework|assignment|jee|neet|test|presentation)\b/i,
    ack: 'Study and exam expectations can feel heavy when everything seems to demand focus at once.',
    reflectQ: 'Is there one small piece you want to pause or break down before going back to it?',
    suggestion: {
      type: 'breathe',
      technique: 'belly',
      tab: '',
      title: 'Belly Breathing (free-flow)',
      desc: 'Optional quiet break: notice your breath rise and fall without counting or forcing anything.',
      cta: 'Open breathing'
    }
  },
  {
    id: 'lonely',
    regex: /\b(lonely|alone|isolated|left out|disconnected|miss(ing)? (friends|family|people)|no one to talk to)\b/i,
    ack: 'Feeling lonely or disconnected can feel quiet and heavy, even when people are nearby.',
    reflectQ: 'Does it help right now to talk about what you are missing, or think of someone safe you might say hello to?',
    suggestion: {
      type: 'contacts',
      title: 'Support Circle',
      desc: 'Optional: if you feel up to it, reach out to someone you already trust in your Support Circle.',
      cta: 'Open Support Circle'
    }
  },
  {
    id: 'sleep',
    regex: /\b(sleep|can'?t sleep|cant sleep|insomnia|racing thoughts|awake|tired|exhausted|late night|restless night)\b/i,
    ack: 'It can be wearing when your mind stays busy while you would rather rest.',
    reflectQ: 'Are specific thoughts repeating tonight, or does it feel more like general restlessness?',
    suggestion: {
      type: 'games',
      game: 'soundscape-mixer',
      title: 'Soundscape Mixer',
      desc: 'Optional: try soft locally generated rain or wind (starts muted) if quiet background sound helps you settle.',
      cta: 'Open Soundscape Mixer'
    }
  },
  {
    id: 'relationships',
    regex: /\b(family|parents|mother|father|sister|brother|partner|friend|argument|fight|misunderstanding|tension at home)\b/i,
    ack: 'Disagreements or tension with people close to you can linger and make it hard to think clearly.',
    reflectQ: 'What part of that conversation or dynamic has been staying on your mind?',
    suggestion: {
      type: 'journal',
      title: 'Short Journal Reflection',
      desc: 'Optional: jot down what felt important to you in your private local journal before deciding how to respond.',
      cta: 'Open Journal'
    }
  },
  {
    id: 'anxiety_mild',
    regex: /\b(anxious|anxiety|nervous|worried|worrying|uneasy|on edge|jittery|overthinking|restless)\b/i,
    ack: 'Feeling uneasy or caught in worry can make even small decisions feel harder.',
    reflectQ: 'What is the main thought or upcoming moment taking up your attention?',
    suggestion: {
      type: 'breathe',
      technique: 'box',
      tab: 'grounding',
      title: '5-4-3-2-1 Grounding',
      desc: 'Optional: shift attention gently to five things around you using the sensory scratchpad.',
      cta: 'Open grounding'
    }
  },
  {
    id: 'low_mood',
    regex: /\b(sad|down|low mood|blue|unhappy|discouraged|crying|tears|burnt out|burned out|stressed|stress|overwhelmed|frustrated|angry|annoyed|irritated)\b/i,
    ack: 'It makes sense that today feels heavy or frustrating.',
    reflectQ: 'What feels most important to let out or notice about how you are feeling right now?',
    suggestion: {
      type: 'journal',
      title: 'Journal Reflection',
      desc: 'Optional: write a few unedited lines in your local Journal — nothing is shared outside this browser.',
      cta: 'Open Journal'
    }
  },
  {
    id: 'positive',
    regex: /\b(happy|good day|great|grateful|calm|peaceful|relieved|content|proud|better today|small win|smile)\b/i,
    ack: 'It is nice to notice moments that feel lighter or steadier.',
    reflectQ: 'What stood out about that moment that you would like to remember?',
    suggestion: {
      type: 'journal',
      title: 'Save a Note in Journal',
      desc: 'Optional: record a quick note in your Journal so you can look back on it later.',
      cta: 'Open Journal'
    }
  }
];

const UNCLEAR_SHORT_REGEX = /^(hi|hello|hey|yo|hmm+|hm|idk|i don'?t know|not sure|meh|ok|okay|nothing|help|maybe|weird|strange|ugh+|sigh|\.\.\.|\?)$/i;

/**
 * Classifies a user message using transparent, conservative rules.
 */
export function classifyMessage(text) {
  const clean = String(text || '').trim();
  if (!clean) {
    return { mode: RESPONSE_MODES.UNCLEAR, topic: null, explicitlyAskedForActivity: false, reason: 'Empty message.' };
  }

  for (const re of CRISIS_PATTERNS) {
    if (re.test(clean)) {
      return {
        mode: RESPONSE_MODES.CRISIS,
        topic: null,
        explicitlyAskedForActivity: false,
        reason: 'Matched urgent safety or crisis language.'
      };
    }
  }

  const explicitlyAskedForActivity = EXPLICIT_ACTIVITY_REQUEST.test(clean);

  for (const re of SERIOUS_DISTRESS_PATTERNS) {
    if (re.test(clean)) {
      return {
        mode: RESPONSE_MODES.SERIOUS_DISTRESS,
        topic: null,
        explicitlyAskedForActivity,
        reason: 'Matched serious distress wording without explicit immediate danger.'
      };
    }
  }

  if (UNCLEAR_SHORT_REGEX.test(clean)) {
    return {
      mode: RESPONSE_MODES.UNCLEAR,
      topic: null,
      explicitlyAskedForActivity: false,
      reason: 'Short or ambiguous message.'
    };
  }

  for (const topic of EVERYDAY_TOPICS) {
    if (topic.regex.test(clean)) {
      return {
        mode: RESPONSE_MODES.EVERYDAY,
        topic,
        explicitlyAskedForActivity,
        reason: `Matched everyday topic: ${topic.id}.`
      };
    }
  }

  // If user explicitly asked for a breathing/activity exercise even without a topic keyword
  if (explicitlyAskedForActivity) {
    return {
      mode: RESPONSE_MODES.EVERYDAY,
      topic: {
        id: 'activity_request',
        ack: 'Sure — you can try one simple optional option below whenever you feel ready.',
        reflectQ: 'Would you rather start with a quiet pause, writing, or a gentle activity?',
        suggestion: /\b(game|play|cloud|pattern|sound|rain|colour|color|sand)\b/i.test(clean)
          ? {
              type: 'games',
              game: 'cloud-drift',
              title: 'Cloud Drift',
              desc: 'Optional quiet canvas: watch or gently move soft cloud shapes at your own pace.',
              cta: 'Open Cloud Drift'
            }
          : {
              type: 'breathe',
              technique: 'belly',
              tab: '',
              title: 'Belly Breathing',
              desc: 'Optional: notice your breath rise and fall without fixed counts or pressure.',
              cta: 'Open breathing'
            }
      },
      explicitlyAskedForActivity: true,
      reason: 'User explicitly asked for an exercise or activity.'
    };
  }

  // Very short unrecognized phrase -> unclear intent rather than guessing
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  if (wordCount <= 4) {
    return {
      mode: RESPONSE_MODES.UNCLEAR,
      topic: null,
      explicitlyAskedForActivity: false,
      reason: 'Brief message without clear intent.'
    };
  }

  return {
    mode: RESPONSE_MODES.EVERYDAY,
    topic: null,
    explicitlyAskedForActivity: false,
    reason: 'General everyday reflection.'
  };
}

/**
 * Generates a transparent, privacy-safe local response honoring mode and user-approved context.
 * Only approved moodLabel (and optionally approvedMoodNote) may be referenced — never journals/chats/contacts/location.
 */
export function buildMitraResponse({
  text,
  supportMode = null, // null | 'listen' | 'reflect' | 'suggest'
  approvedMoodLabel = null,
  approvedMoodNote = null
}) {
  const classification = classifyMessage(text);
  const { mode, topic, explicitlyAskedForActivity } = classification;

  const moodIntro = approvedMoodLabel && mode === RESPONSE_MODES.EVERYDAY
    ? `(Noting your selected check-in: ${approvedMoodLabel}${approvedMoodNote ? ' with your shared note' : ''}.) `
    : '';

  // 1. CRISIS MODE: empathy + concise language + Crisis Support actions ONLY. No games/breathing/tips.
  if (mode === RESPONSE_MODES.CRISIS) {
    return {
      mode,
      isCrisis: true,
      reply:
        "I'm really sorry you're going through something this heavy right now. Mitra is an automated local tool and cannot assess emergencies, dispatch help, or contact anyone for you. Please consider connecting with real human support using the Crisis Support options below. Would reaching out to a helpline or someone you trust feel possible right now?",
      suggestion: null,
      offerSupportChoice: false,
      offerTrustedPerson: true,
      source: 'local',
      showCrisisCard: true
    };
  }

  // 2. SERIOUS DISTRESS: acknowledge plainly, let user choose next direction, NO unsolicited activity!
  if (mode === RESPONSE_MODES.SERIOUS_DISTRESS) {
    if (supportMode === 'listen') {
      return {
        mode,
        isCrisis: false,
        reply: "I hear you. Take your time — you can share as much or as little as feels comfortable here. No exercises or tasks unless you ask, and your Support Circle and Crisis Support options stay available whenever you want them.",
        suggestion: null,
        offerSupportChoice: false,
        offerTrustedPerson: true,
        source: 'local',
        showCrisisCard: false
      };
    }

    const allowOptionalSuggestion = explicitlyAskedForActivity || supportMode === 'suggest';
    const optionalSuggestion = allowOptionalSuggestion
      ? {
          type: 'contacts',
          title: 'Reach a trusted person or helpline',
          desc: 'If you want outside support, you can open your Support Circle or view region-specific helplines in Crisis Support.',
          cta: 'Open Support Circle'
        }
      : null;

    return {
      mode,
      isCrisis: false,
      reply: allowOptionalSuggestion
        ? "That sounds genuinely difficult, and you don't have to carry it by yourself. Since you asked for a next step, reaching out to a trusted person or professional support could be one option — and there is no pressure to do that right this second."
        : "That sounds genuinely hard to carry. You don't have to rush into fixing it or doing an exercise right now. Would you prefer to just talk it through, think about one small next step together, or look at reaching a trusted person or helpline?",
      suggestion: optionalSuggestion,
      offerSupportChoice: !allowOptionalSuggestion,
      offerTrustedPerson: true,
      source: 'local',
      showCrisisCard: false
    };
  }

  // 3. UNCLEAR INTENT: ask ONE simple, non-leading clarifying question.
  if (mode === RESPONSE_MODES.UNCLEAR) {
    return {
      mode,
      isCrisis: false,
      reply: "I want to make sure I respond in a way that actually helps. What is on your mind right now?",
      suggestion: null,
      offerSupportChoice: false,
      offerTrustedPerson: false,
      source: 'local',
      showCrisisCard: false
    };
  }

  // 4. EVERYDAY STRESS / REFLECTION
  const ack = topic ? topic.ack : 'Thanks for sharing that here.';
  const reflectQ = topic
    ? topic.reflectQ
    : 'What feels like the biggest piece of this on your mind right now?';

  const wantsSuggestion = supportMode === 'suggest' || explicitlyAskedForActivity;
  const wantsListen = supportMode === 'listen';
  const wantsReflect = supportMode === 'reflect';

  if (wantsListen) {
    return {
      mode,
      isCrisis: false,
      reply: `${moodIntro}${ack} I'm just listening here — no tips or next steps unless you ask. Share more whenever you'd like.`,
      suggestion: null,
      offerSupportChoice: false,
      offerTrustedPerson: false,
      source: 'local',
      showCrisisCard: false
    };
  }

  if (wantsReflect) {
    return {
      mode,
      isCrisis: false,
      reply: `${moodIntro}${ack} ${reflectQ}`,
      suggestion: null,
      offerSupportChoice: false,
      offerTrustedPerson: false,
      source: 'local',
      showCrisisCard: false
    };
  }

  if (wantsSuggestion) {
    const suggestion = topic?.suggestion || {
      type: 'journal',
      title: 'Quick Journal Note',
      desc: 'Optional: write one or two lines in your private local Journal to clear space.',
      cta: 'Open Journal'
    };
    return {
      mode,
      isCrisis: false,
      reply: `${moodIntro}${ack} If you'd like one small optional option, you could try the one below — or skip it completely.`,
      suggestion,
      offerSupportChoice: false,
      offerTrustedPerson: false,
      source: 'local',
      showCrisisCard: false
    };
  }

  // No supportMode chosen yet: reflect briefly and ask which kind of support they want.
  return {
    mode,
    isCrisis: false,
    reply: `${moodIntro}${ack} What kind of support sounds most useful right now: just listen, help me reflect, or suggest one small next step?`,
    suggestion: null,
    offerSupportChoice: true,
    offerTrustedPerson: false,
    source: 'local',
    showCrisisCard: false
  };
}

/**
 * Ensures any future online AI request payload strips all unapproved private data.
 * Never includes journal entries, past chats, support contacts, or location.
 */
export function buildMinimizedAiPayload({
  message,
  approvedMoodLabel = null,
  includeMoodNote = false,
  moodNote = '',
  supportMode = null
}) {
  const payload = {
    message: String(message || '').trim()
  };
  if (approvedMoodLabel) payload.mood = String(approvedMoodLabel).trim();
  if (includeMoodNote && moodNote && String(moodNote).trim()) {
    payload.moodNote = String(moodNote).trim().slice(0, 300);
  }
  if (supportMode && SUPPORT_MODES[supportMode]) {
    payload.supportMode = supportMode;
  }
  return payload;
}
