/**
 * MindCare - Region-Aware Crisis & Helpline Service
 * Provides accurate country-specific crisis numbers without assuming a single hotline works worldwide.
 */

export const CRISIS_REGIONS = {
  IN: {
    code: 'IN',
    name: 'India',
    emergencyNumber: '112',
    emergencyLabel: 'Emergency Services (India)',
    emergencyDesc: '24/7 unified police, medical, and fire response in India.',
    primaryHelpline: {
      name: 'Tele-MANAS (Govt. of India)',
      number: '14416',
      altNumber: '1800-891-4416',
      telUrl: 'tel:14416',
      description: 'Free, confidential 24/7 mental health support in 20+ Indian languages.',
      badge: 'Mental Health 24/7'
    },
    resources: [
      {
        name: 'Emergency Response (India)',
        number: '112',
        telUrl: 'tel:112',
        description: "India's unified 24/7 emergency number for immediate physical danger, medical, or police help.",
        badge: 'Immediate Emergency'
      },
      {
        name: 'Tele-MANAS (Govt. of India)',
        number: '14416 / 1800-891-4416',
        telUrl: 'tel:14416',
        description: 'National Tele Mental Health Programme. 24/7, free, confidential counselling in 20+ Indian languages.',
        badge: 'Mental Health 24/7'
      },
      {
        name: 'KIRAN Helpline (MSJE India)',
        number: '1800-599-0019',
        telUrl: 'tel:18005990019',
        description: 'Toll-free 24/7 mental health support line by the Ministry of Social Justice & Empowerment.',
        badge: 'National Support'
      }
    ],
    disclaimer: 'These numbers are for India only. If you are outside India, switch your region above or visit findahelpline.com.'
  },
  US: {
    code: 'US',
    name: 'United States',
    emergencyNumber: '911',
    emergencyLabel: 'Emergency Services (US)',
    emergencyDesc: '24/7 immediate police, fire, or medical emergency response in the United States.',
    primaryHelpline: {
      name: '988 Suicide & Crisis Lifeline',
      number: '988',
      telUrl: 'tel:988',
      description: 'Call or text 988 for free, confidential 24/7 crisis support in the US.',
      badge: 'Mental Health 24/7'
    },
    resources: [
      {
        name: 'Emergency Services (US)',
        number: '911',
        telUrl: 'tel:911',
        description: 'For immediate physical danger or medical emergencies in the United States.',
        badge: 'Immediate Emergency'
      },
      {
        name: '988 Suicide & Crisis Lifeline',
        number: '988',
        telUrl: 'tel:988',
        description: 'Call or text 988 anytime for free, confidential support across the United States.',
        badge: 'Call or Text 24/7'
      },
      {
        name: 'Crisis Text Line (US)',
        number: 'Text HOME to 741741',
        telUrl: 'sms:741741?body=HOME',
        description: 'Free 24/7 text-based support from a trained volunteer crisis counselor.',
        badge: 'Text Support'
      }
    ],
    disclaimer: 'These numbers are for the United States only. If you are outside the US, switch your region above or visit findahelpline.com.'
  },
  UK: {
    code: 'UK',
    name: 'United Kingdom',
    emergencyNumber: '999',
    emergencyLabel: 'Emergency Services (UK)',
    emergencyDesc: '24/7 emergency response for immediate danger in the United Kingdom.',
    primaryHelpline: {
      name: 'Samaritans (UK)',
      number: '116 123',
      telUrl: 'tel:116123',
      description: 'Free 24/7 confidential emotional support by phone in the UK.',
      badge: 'Listening Line 24/7'
    },
    resources: [
      {
        name: 'Emergency Services (UK)',
        number: '999',
        telUrl: 'tel:999',
        description: 'For immediate life-threatening emergencies in the United Kingdom.',
        badge: 'Immediate Emergency'
      },
      {
        name: 'NHS Urgent Mental Health',
        number: '111 (option 2)',
        telUrl: 'tel:111',
        description: '24/7 urgent mental health support line in England (check local NHS services in Scotland, Wales, or NI).',
        badge: 'NHS Support'
      },
      {
        name: 'Samaritans',
        number: '116 123',
        telUrl: 'tel:116123',
        description: 'Free, confidential 24/7 listening support for anyone in distress in the UK.',
        badge: '24/7 Support'
      }
    ],
    disclaimer: 'These numbers are for the United Kingdom only. Availability may vary across devolved nations.'
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    emergencyNumber: '911',
    emergencyLabel: 'Emergency Services (Canada)',
    emergencyDesc: '24/7 emergency response in Canada.',
    primaryHelpline: {
      name: '988 Suicide Crisis Helpline',
      number: '988',
      telUrl: 'tel:988',
      description: 'Call or text 988 for free, confidential 24/7 support across Canada.',
      badge: 'Call or Text 24/7'
    },
    resources: [
      {
        name: 'Emergency Services (Canada)',
        number: '911',
        telUrl: 'tel:911',
        description: 'For immediate danger or medical emergencies in Canada.',
        badge: 'Immediate Emergency'
      },
      {
        name: '988 Suicide Crisis Helpline',
        number: '988',
        telUrl: 'tel:988',
        description: 'Free, confidential call or text support in English and French, 24/7 across Canada.',
        badge: 'Call or Text 24/7'
      }
    ],
    disclaimer: 'These numbers are for Canada only. Switch your region above if you are located elsewhere.'
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    emergencyNumber: '000',
    emergencyLabel: 'Emergency Services (Australia)',
    emergencyDesc: '24/7 police, fire, and ambulance emergency response in Australia.',
    primaryHelpline: {
      name: 'Lifeline Australia',
      number: '13 11 14',
      telUrl: 'tel:131114',
      description: '24/7 crisis support and suicide prevention services in Australia.',
      badge: 'Crisis Support 24/7'
    },
    resources: [
      {
        name: 'Emergency Services (Australia)',
        number: '000',
        telUrl: 'tel:000',
        description: 'For immediate danger or medical emergencies in Australia.',
        badge: 'Immediate Emergency'
      },
      {
        name: 'Lifeline Australia',
        number: '13 11 14',
        telUrl: 'tel:131114',
        description: 'Free, confidential 24/7 crisis support across Australia.',
        badge: '24/7 Support'
      },
      {
        name: 'Beyond Blue',
        number: '1300 22 4636',
        telUrl: 'tel:1300224636',
        description: '24/7 brief counselling and mental health support in Australia.',
        badge: 'Mental Health Support'
      }
    ],
    disclaimer: 'These numbers are for Australia only. Switch your region above if you are located elsewhere.'
  },
  INTL: {
    code: 'INTL',
    name: 'Other / International',
    emergencyNumber: null,
    emergencyLabel: 'Local Emergency Number',
    emergencyDesc: 'Emergency numbers vary by country (e.g., 112 in EU/India, 911 in US/Canada, 999 in UK, 000 in Australia).',
    primaryHelpline: {
      name: 'Find A Helpline (Global Directory)',
      number: 'findahelpline.com',
      externalUrl: 'https://findahelpline.com/',
      description: 'Free, confidential crisis lines organized by country and language.',
      badge: 'Global Directory'
    },
    resources: [
      {
        name: 'Find A Helpline',
        number: 'findahelpline.com',
        externalUrl: 'https://findahelpline.com/',
        description: 'Browse free, confidential crisis and mental health support lines specific to your country.',
        badge: 'Global Directory'
      },
      {
        name: 'Befrienders Worldwide',
        number: 'befrienders.org',
        externalUrl: 'https://www.befrienders.org/',
        description: 'International directory of emotional support centers.',
        badge: 'Global Directory'
      }
    ],
    disclaimer: 'No single hotline works in every country. Please check local emergency services or use Find A Helpline to locate support where you are.'
  }
};

export const REGION_LIST = Object.values(CRISIS_REGIONS);

export function getRegionConfig(code = 'IN') {
  return CRISIS_REGIONS[code] || CRISIS_REGIONS.INTL;
}

export function getDefaultRegionCode() {
  return 'IN';
}
