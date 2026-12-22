/**
 * MindCare - Panic Support Modal Component
 * Full-screen calming interface, GPS location attach,
 * pre-filled SOS message, trusted contacts actions, and India 112 integration.
 */

import { panicService, INDIA_EMERGENCY_RESOURCES } from '../services/panicService.js';
import { locationService } from '../services/locationService.js';
import { storageService } from '../services/storageService.js';

let liveLocationData = null;

export function renderPanicModal() {
  const user = storageService.getUser();
  const contacts = panicService.getContacts();
  const primaryContact = panicService.getPrimaryContact();
  const defaultMsg = panicService.composePanicMessage(liveLocationData, user?.preferredName);

  return `
    <div class="modal-overlay modal-fullscreen" id="panic-modal-overlay">
      <div class="modal-content" style="max-height: 92vh;">
        <!-- Modal Header -->
        <div class="modal-header" style="background: var(--color-tertiary-wash); border-bottom: 2px solid rgba(217, 119, 127, 0.3);">
          <div style="display: flex; align-items: center; gap: var(--space-sm);">
            <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--color-tertiary); color: white; display: flex; align-items: center; justify-content: center;">
              <span class="material-symbols-outlined" style="font-size: 22px;">favorite</span>
            </div>
            <div>
              <div style="font-size: var(--font-size-lg); font-weight: 800; color: var(--color-tertiary);">
                You're not alone. Let's get you support.
              </div>
              <div style="font-size: 12px; color: var(--text-muted);">
                Take a breath. You are safe in this moment. Choose who to reach.
              </div>
            </div>
          </div>
          <button class="modal-close-btn" id="btn-close-panic-modal" title="Close" aria-label="Close">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <!-- Modal Body -->
        <div class="modal-body" style="padding: var(--space-xl); display: flex; flex-direction: column; gap: var(--space-xl);">
          
          <!-- Immediate National Emergency Strip (India 112) -->
          <div style="padding: var(--space-md) var(--space-lg); background: #fef2f2; border-radius: var(--radius-lg); border: 1.5px solid #fecaca; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-md);">
            <div style="display: flex; align-items: center; gap: var(--space-md);">
              <span class="material-symbols-outlined" style="font-size: 32px; color: #dc2626;">emergency</span>
              <div>
                <div style="font-size: var(--font-size-md); font-weight: 800; color: #991b1b;">
                  National Emergency: Dial 112
                </div>
                <div style="font-size: 13px; color: #7f1d1d;">
                  112 is India's unified 24/7 emergency response number for police, medical, and immediate physical rescue.
                </div>
              </div>
            </div>
            <a href="tel:112" class="btn btn-panic btn-lg" style="background: #dc2626; box-shadow: 0 4px 14px rgba(220, 38, 38, 0.4);">
              <span class="material-symbols-outlined">call</span>
              <span>Call 112 Now</span>
            </a>
          </div>

          <!-- Step 1: Location Attachment -->
          <div class="card" style="background: var(--bg-surface-low);">
            <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-sm);">
              <div>
                <div style="display: flex; align-items: center; gap: var(--space-xs);">
                  <span class="badge badge-sage">Step 1</span>
                  <span style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main);">
                    Attach Your Location (Optional)
                  </span>
                </div>
                <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 4px;">
                  Generates a secure Google Maps link to paste inside your SOS message. Never tracked continuously.
                </p>
              </div>

              <button class="btn btn-secondary btn-sm" id="btn-fetch-location">
                <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-primary);">my_location</span>
                <span id="loc-btn-text">Get My Location</span>
              </button>
            </div>

            <!-- Location Status Card -->
            <div id="location-status-badge" style="margin-top: var(--space-sm); display: ${liveLocationData ? 'flex' : 'none'}; align-items: center; gap: var(--space-xs); font-size: 13px; color: var(--color-primary); background: var(--color-primary-wash); padding: 8px 12px; border-radius: var(--radius-sm);">
              <span class="material-symbols-outlined" style="font-size: 16px;">check_circle</span>
              <span id="location-status-text">Location Attached: ${liveLocationData ? liveLocationData.mapsUrl : ''}</span>
            </div>
          </div>

          <!-- Step 2: Message Preview -->
          <div class="card">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-xs);">
              <div style="display: flex; align-items: center; gap: var(--space-xs);">
                <span class="badge badge-sage">Step 2</span>
                <span style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main);">
                  Prepared Distress Message
                </span>
              </div>
              <button class="btn btn-ghost btn-sm" id="btn-copy-panic-msg">
                <span class="material-symbols-outlined" style="font-size: 16px;">content_copy</span>
                <span id="copy-text">Copy Text</span>
              </button>
            </div>

            <textarea id="panic-message-preview" class="form-textarea" style="min-height: 110px; font-size: 13px; line-height: 1.5;" readonly>${defaultMsg}</textarea>

            <div style="font-size: 11px; color: var(--text-subtle); margin-top: 6px;">
              You can review the full text above before anything is sent. Browsers will open your native Phone, SMS, or WhatsApp apps.
            </div>
          </div>

          <!-- Step 3: Quick Reach Primary Contact -->
          ${primaryContact ? `
            <div class="card" style="border: 1.5px solid var(--color-primary); background: var(--color-primary-wash);">
              <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-md);">
                <div>
                  <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--color-primary);">
                    Primary Emergency Contact
                  </div>
                  <div style="font-size: var(--font-size-lg); font-weight: 800; color: var(--text-main);">
                    ${primaryContact.name} (${primaryContact.relationship})
                  </div>
                  <div style="font-size: 13px; color: var(--text-muted);">${primaryContact.phone}</div>
                </div>

                <div style="display: flex; gap: var(--space-xs); flex-wrap: wrap;">
                  <a href="${panicService.getCallUrl(primaryContact.phone)}" class="btn btn-primary" id="btn-panic-call-primary">
                    <span class="material-symbols-outlined" style="font-size: 18px;">call</span>
                    <span>Call ${primaryContact.name.split(' ')[0]}</span>
                  </a>
                  <a href="${panicService.getWhatsAppUrl(primaryContact.phone, defaultMsg)}" target="_blank" class="btn btn-secondary" id="btn-panic-wa-primary" style="color: #16a34a; font-weight: 700;">
                    <span class="material-symbols-outlined" style="font-size: 18px;">chat</span>
                    <span>WhatsApp</span>
                  </a>
                  <a href="${panicService.getSmsUrl(primaryContact.phone, defaultMsg)}" class="btn btn-secondary" id="btn-panic-sms-primary">
                    <span class="material-symbols-outlined" style="font-size: 18px;">sms</span>
                    <span>SMS</span>
                  </a>
                </div>
              </div>
            </div>
          ` : `
            <div class="card" style="text-align: center; padding: var(--space-md); color: var(--text-muted);">
              <div>No primary contact configured yet.</div>
              <button class="btn btn-secondary btn-sm" id="btn-panic-manage-contacts" style="margin-top: 6px;">
                Manage Support Circle Contacts
              </button>
            </div>
          `}

          <!-- Step 4: Multi-Contact Support Circle -->
          <div>
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-sm);">
              <h3 style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main);">
                All Close Circle Contacts (${contacts.length})
              </h3>
              <span style="font-size: 12px; color: var(--text-subtle);">Trigger individual message</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: var(--space-xs);">
              ${contacts.map(c => `
                <div style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-low); border-radius: var(--radius-md); border: 1px solid var(--border-light); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-sm);">
                  <div>
                    <span style="font-size: 14px; font-weight: 700; color: var(--text-main);">${c.name}</span>
                    <span style="font-size: 12px; color: var(--text-muted);">(${c.relationship}) • ${c.phone}</span>
                  </div>
                  <div style="display: flex; gap: 4px;">
                    <a href="${panicService.getCallUrl(c.phone)}" class="btn btn-secondary btn-sm" title="Call">
                      <span class="material-symbols-outlined" style="font-size: 16px; color: var(--color-primary);">call</span>
                      <span>Call</span>
                    </a>
                    <a href="${panicService.getWhatsAppUrl(c.phone, defaultMsg)}" target="_blank" class="btn btn-secondary btn-sm" title="WhatsApp" style="color: #16a34a;">
                      <span class="material-symbols-outlined" style="font-size: 16px;">chat</span>
                      <span>WhatsApp</span>
                    </a>
                    <a href="${panicService.getSmsUrl(c.phone, defaultMsg)}" class="btn btn-secondary btn-sm" title="SMS">
                      <span class="material-symbols-outlined" style="font-size: 16px;">sms</span>
                      <span>SMS</span>
                    </a>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Immediate In-App De-escalation & Grounding Links -->
          <div style="display: flex; align-items: center; justify-content: space-between; padding: var(--space-md); background: var(--bg-surface-low); border-radius: var(--radius-lg); flex-wrap: wrap; gap: var(--space-sm);">
            <div>
              <div style="font-size: 13px; font-weight: 700; color: var(--text-main);">Need immediate physical grounding right now?</div>
              <div style="font-size: 12px; color: var(--text-muted);">Anchor your sensory focus or talk gently with Mitra companion.</div>
            </div>
            <div style="display: flex; gap: var(--space-xs);">
              <button class="btn btn-primary btn-sm" id="btn-panic-to-grounding">
                <span class="material-symbols-outlined" style="font-size: 16px;">self_improvement</span>
                <span>Launch 60s Grounding</span>
              </button>
              <button class="btn btn-secondary btn-sm" id="btn-panic-to-mitra">
                <span class="material-symbols-outlined" style="font-size: 16px;">chat</span>
                <span>Talk to Mitra</span>
              </button>
            </div>
          </div>

          <!-- National Helplines Directory -->
          <div>
            <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: var(--space-xs);">
              India Mental Health Helplines
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: var(--space-xs);">
              ${INDIA_EMERGENCY_RESOURCES.map(r => `
                <div style="padding: 10px 14px; background: var(--bg-surface); border: 1px solid var(--border-light); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                  <div>
                    <div style="font-size: 13px; font-weight: 700; color: var(--text-main);">${r.name}</div>
                    <div style="font-size: 12px; color: var(--color-primary); font-weight: 600;">${r.number}</div>
                  </div>
                  <a href="${r.telUrl}" class="btn btn-secondary btn-sm" style="font-size: 11px;">Call</a>
                </div>
              `).join('')}
            </div>
          </div>

        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
          <div style="flex: 1; font-size: 11px; color: var(--text-muted);">
            MindCare is not an emergency hospital or police dispatch service.
          </div>
          <button class="btn btn-secondary" id="btn-bottom-close-panic">Close Support View</button>
        </div>
      </div>
    </div>
  `;
}

export function initPanicModalHandlers() {
  const overlay = document.getElementById('panic-modal-overlay');
  const closeBtn = document.getElementById('btn-close-panic-modal');
  const bottomCloseBtn = document.getElementById('btn-bottom-close-panic');
  const fetchLocBtn = document.getElementById('btn-fetch-location');
  const locText = document.getElementById('loc-btn-text');
  const copyBtn = document.getElementById('btn-copy-panic-msg');
  const copyText = document.getElementById('copy-text');
  const preview = document.getElementById('panic-message-preview');
  const statusBadge = document.getElementById('location-status-badge');
  const statusText = document.getElementById('location-status-text');

  function closeModal() {
    overlay?.classList.remove('active');
  }

  closeBtn?.addEventListener('click', closeModal);
  bottomCloseBtn?.addEventListener('click', closeModal);

  // Geolocation trigger
  fetchLocBtn?.addEventListener('click', async () => {
    locText.textContent = 'Locating...';
    fetchLocBtn.disabled = true;

    const res = await locationService.getCurrentLocation();
    fetchLocBtn.disabled = false;

    if (res.success) {
      liveLocationData = res;
      locText.textContent = 'Location Attached ✓';
      statusBadge.style.display = 'flex';
      statusText.textContent = `Attached: ${res.coords.latitude}, ${res.coords.longitude} (${res.coords.accuracy}m accuracy)`;

      // Update message preview
      const user = storageService.getUser();
      const updatedMsg = panicService.composePanicMessage(res, user?.preferredName);
      preview.value = updatedMsg;

      // Update WA / SMS links
      updateActionLinks(updatedMsg);
    } else {
      locText.textContent = 'Retry Location';
      alert(res.error);
    }
  });

  // Copy message
  copyBtn?.addEventListener('click', () => {
    navigator.clipboard.writeText(preview.value).then(() => {
      copyText.textContent = 'Copied! ✓';
      setTimeout(() => {
        copyText.textContent = 'Copy Text';
      }, 2000);
    });
  });

  // Link updates helper
  function updateActionLinks(newMsg) {
    const primary = panicService.getPrimaryContact();
    if (primary) {
      const waBtn = document.getElementById('btn-panic-wa-primary');
      const smsBtn = document.getElementById('btn-panic-sms-primary');
      if (waBtn) waBtn.href = panicService.getWhatsAppUrl(primary.phone, newMsg);
      if (smsBtn) smsBtn.href = panicService.getSmsUrl(primary.phone, newMsg);
    }
  }

  // Quick navigation handlers inside panic modal
  document.getElementById('btn-panic-to-grounding')?.addEventListener('click', () => {
    closeModal();
    window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'breathe', tab: 'grounding' } }));
  });

  document.getElementById('btn-panic-to-mitra')?.addEventListener('click', () => {
    closeModal();
    window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'chat' } }));
  });

  document.getElementById('btn-panic-manage-contacts')?.addEventListener('click', () => {
    closeModal();
    window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'contacts' } }));
  });
}
