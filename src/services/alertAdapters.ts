/**
 * MindCare - Emergency Alert Delivery Adapters
 *
 * Clean abstraction layer separating the Crisis Support UI from the platform
 * delivery mechanism:
 *  - MockPreviewAdapter: Safe simulation (never places calls, sends messages, or reads real GPS).
 *  - WebIntentAdapter: Browser fallback using single-shot geolocation, multi-recipient sms: URI,
 *    and per-contact wa.me handoff links. Never claims silent delivery or confirmed sending.
 *  - NativeAndroidBridgeAdapter: Detects a future native Android WebView/Capacitor bridge
 *    (window.MindCareAndroid) without requesting restricted SMS permissions or default-SMS role.
 *  - FutureBackendDeliveryPoint: Documented integration point if server-side automatic delivery
 *    is later approved and configured (currently disabled — no backend or API keys exist).
 */

import { locationService } from './locationService.js';

export type HandoffStatus =
  | 'queued'
  | 'handoff_opened'
  | 'preview_simulated'
  | 'skipped_invalid_phone'
  | 'failed';

export interface AlertLocationResult {
  success: boolean;
  mapsUrl?: string;
  coords?: { latitude: string; longitude: string; accuracy: number };
  timestamp?: string;
  reasonCode?: string;
  error?: string;
}

export interface AdapterHandoffResult {
  status: HandoffStatus;
  detail: string;
  url?: string;
  requiresUserSend: boolean;
}

export interface EmergencyAlertAdapter {
  readonly id: 'preview' | 'web-intent' | 'native-android';
  readonly label: string;
  readonly isSimulated: boolean;
  requestLocation(): Promise<AlertLocationResult>;
  openGroupSms(recipients: string[], message: string, smsUrl: string): Promise<AdapterHandoffResult>;
  openWhatsApp(phone: string, message: string, waUrl: string): Promise<AdapterHandoffResult>;
}

declare global {
  interface Window {
    MindCareAndroid?: {
      openGroupSms?: (phones: string[], body: string) => boolean;
      openWhatsAppHandoff?: (phone: string, body: string) => boolean;
    };
  }
}

export const MockPreviewAdapter: EmergencyAlertAdapter = {
  id: 'preview',
  label: 'Safe Preview (Simulated)',
  isSimulated: true,

  async requestLocation() {
    await new Promise((r) => setTimeout(r, 350));
    return {
      success: false,
      reasonCode: 'position_unavailable',
      error: 'Safe preview mode: real device GPS was not requested.'
    };
  },

  async openGroupSms(recipients, _message, smsUrl) {
    return {
      status: 'preview_simulated',
      url: smsUrl,
      requiresUserSend: true,
      detail: `Simulated prefilled group SMS to ${recipients.length} contact${recipients.length === 1 ? '' : 's'}. Nothing was opened or sent.`
    };
  },

  async openWhatsApp(phone, _message, waUrl) {
    return {
      status: 'preview_simulated',
      url: waUrl,
      requiresUserSend: true,
      detail: `Simulated WhatsApp handoff for ${phone}. Nothing was opened or sent.`
    };
  }
};

export const WebIntentAdapter: EmergencyAlertAdapter = {
  id: 'web-intent',
  label: 'Browser / Device Intents',
  isSimulated: false,

  async requestLocation() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      // Attempt single-shot GPS even when offline; device hardware GPS can still work,
      // though map links need connectivity for recipients.
      const res = await locationService.getCurrentLocation();
      return res.success ? res : { ...res, reasonCode: res.reasonCode || 'offline' };
    }
    return locationService.getCurrentLocation();
  },

  async openGroupSms(recipients, _message, smsUrl) {
    if (!smsUrl || recipients.length === 0) {
      return {
        status: 'failed',
        requiresUserSend: false,
        detail: 'No valid SMS recipients available.'
      };
    }
    try {
      const a = document.createElement('a');
      a.href = smsUrl;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return {
        status: 'handoff_opened',
        url: smsUrl,
        requiresUserSend: true,
        detail: `Opened SMS app handoff for ${recipients.length} contact${recipients.length === 1 ? '' : 's'}. Tap Send in your SMS app to deliver — browser cannot confirm delivery.`
      };
    } catch {
      return {
        status: 'failed',
        url: smsUrl,
        requiresUserSend: true,
        detail: 'Could not launch SMS app automatically. Copy the alert message or use the manual SMS link.'
      };
    }
  },

  async openWhatsApp(_phone, _message, waUrl) {
    if (!waUrl) {
      return {
        status: 'failed',
        requiresUserSend: false,
        detail: 'No valid WhatsApp number available.'
      };
    }
    try {
      const a = document.createElement('a');
      a.href = waUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return {
        status: 'handoff_opened',
        url: waUrl,
        requiresUserSend: true,
        detail: 'Opened WhatsApp handoff. Tap Send inside WhatsApp — MindCare cannot confirm delivery.'
      };
    } catch {
      return {
        status: 'failed',
        url: waUrl,
        requiresUserSend: true,
        detail: 'Could not open WhatsApp automatically. You can copy the alert message instead.'
      };
    }
  }
};

export function createNativeAndroidAdapter(): EmergencyAlertAdapter | null {
  const bridge = typeof window !== 'undefined' ? window.MindCareAndroid : undefined;
  if (!bridge || (!bridge.openGroupSms && !bridge.openWhatsAppHandoff)) {
    return null;
  }

  return {
    id: 'native-android',
    label: 'Native Android Bridge',
    isSimulated: false,

    requestLocation: () => WebIntentAdapter.requestLocation(),

    async openGroupSms(recipients, message, smsUrl) {
      if (bridge.openGroupSms) {
        try {
          const launched = bridge.openGroupSms(recipients, message);
          if (launched) {
            return {
              status: 'handoff_opened',
              url: smsUrl,
              requiresUserSend: true,
              detail: `Android opened prefilled SMS for ${recipients.length} contact${recipients.length === 1 ? '' : 's'}. You may still need to tap Send.`
            };
          }
        } catch {
          // Fall back to web intent
        }
      }
      return WebIntentAdapter.openGroupSms(recipients, message, smsUrl);
    },

    async openWhatsApp(phone, message, waUrl) {
      if (bridge.openWhatsAppHandoff) {
        try {
          const launched = bridge.openWhatsAppHandoff(phone, message);
          if (launched) {
            return {
              status: 'handoff_opened',
              url: waUrl,
              requiresUserSend: true,
              detail: 'Android opened WhatsApp for this contact. Tap Send inside WhatsApp to deliver.'
            };
          }
        } catch {
          // Fall back to web intent
        }
      }
      return WebIntentAdapter.openWhatsApp(phone, message, waUrl);
    }
  };
}

export function getActiveAlertAdapter(previewMode: boolean): EmergencyAlertAdapter {
  if (previewMode) return MockPreviewAdapter;
  return createNativeAndroidAdapter() || WebIntentAdapter;
}

/**
 * Integration point for a future approved backend (e.g., server-side SMS gateway
 * or push relay) if automatic delivery without opening messaging apps is ever required.
 * Currently NOT implemented and makes zero network requests.
 */
export const FutureBackendDeliveryPoint = {
  isConfigured: () => false,
  async sendAutomatedAlert(_payload: {
    recipients: { phone: string; channels: { sms: boolean; whatsapp: boolean } }[];
    message: string;
  }) {
    return {
      delivered: false,
      reason: 'No backend messaging service is configured in this build.'
    };
  }
};
