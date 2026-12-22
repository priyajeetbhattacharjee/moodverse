/**
 * MindCare - Support Circle (Trusted Contacts) View
 * Manages saved contacts and per-contact SMS / WhatsApp channels for "Alert my support circle".
 * Uses Lucide SVGs, explicit labels, honest localStorage note, and React Aria confirm dialog.
 */

import { panicService, RELATIONSHIPS } from '../services/panicService.js';
import { getContactChannels, isValidPhoneNumber } from '../services/alertEngine.js';
import { storageService } from '../services/storageService.js';
import { iconSvg } from '../services/iconService.js';

let editingContactId = null;

function escapeHtml(str = '') {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

export function renderContacts() {
  const contacts = panicService.getContacts();
  const alertConfig = storageService.getEmergencyAlertConfig();
  const validCount = contacts.filter((c) => {
    const ch = getContactChannels(c);
    return isValidPhoneNumber(c.phone) && (ch.sms || ch.whatsapp);
  }).length;

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-lg);">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-md);">
        <div>
          <span class="badge badge-sage">Trusted Contacts</span>
          <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em; margin-top: 6px;">
            Support Circle
          </h1>
          <p style="font-size: var(--font-size-md); color: var(--text-muted);">
            Configure trusted contacts and which messaging channels (SMS / WhatsApp) are included in emergency alerts.
          </p>
        </div>

        <button type="button" class="btn btn-primary" id="btn-show-add-contact">
          ${iconSvg('person_add', { size: 17 })}
          <span>Add contact</span>
        </button>
      </div>

      <!-- Alert readiness note -->
      <div class="card" style="padding: var(--space-md); background: var(--color-primary-wash); border-color: var(--color-primary-container); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-sm);">
        <div style="font-size: var(--font-size-sm); color: var(--text-main); max-width: 620px;">
          <strong>Emergency alert readiness:</strong> ${validCount} of ${contacts.length} saved contact${contacts.length === 1 ? '' : 's'} will be included automatically when you activate <strong>Alert my support circle</strong> in Crisis Support.
          <span style="color: var(--text-muted);">(${alertConfig.enabled ? 'Enabled' : 'Not enabled yet — review & enable in Crisis Support'})</span>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-open-crisis-from-contacts">
          ${iconSvg('favorite', { size: 15 })}
          <span>Open Crisis Support</span>
        </button>
      </div>

      <section class="card" id="contact-form-card" style="display: none;" aria-labelledby="contact-form-title">
        <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main); margin-bottom: var(--space-md);" id="contact-form-title">
          Add a trusted person
        </h2>

        <form id="contact-form" style="display: flex; flex-direction: column; gap: var(--space-md);">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--space-md);">
            <div class="form-group">
              <label for="contact-name" class="form-label">Full name</label>
              <input type="text" id="contact-name" class="form-input" placeholder="e.g., Priya Sharma" required />
            </div>

            <div class="form-group">
              <label for="contact-phone" class="form-label">Phone number (with country code)</label>
              <input type="tel" id="contact-phone" class="form-input" placeholder="e.g., +91 9876543210" required />
            </div>

            <div class="form-group">
              <label for="contact-relationship" class="form-label">Relationship</label>
              <select id="contact-relationship" class="form-select">
                ${RELATIONSHIPS.map(rel => `<option value="${rel}">${rel}</option>`).join('')}
              </select>
            </div>
          </div>

          <fieldset style="border: 0; padding: 0; display: flex; flex-direction: column; gap: 8px;">
            <legend class="form-label" style="margin-bottom: 2px;">Emergency alert messaging channels</legend>
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-lg);">
              <label for="contact-channel-sms" style="display: inline-flex; align-items: center; gap: 8px; font-size: var(--font-size-sm); color: var(--text-main); font-weight: 500; cursor: pointer;">
                <input type="checkbox" id="contact-channel-sms" checked style="width: 18px; height: 18px; accent-color: var(--color-primary);" />
                <span>SMS (group prefilled message)</span>
              </label>
              <label for="contact-channel-whatsapp" style="display: inline-flex; align-items: center; gap: 8px; font-size: var(--font-size-sm); color: var(--text-main); font-weight: 500; cursor: pointer;">
                <input type="checkbox" id="contact-channel-whatsapp" checked style="width: 18px; height: 18px; accent-color: var(--color-primary);" />
                <span>WhatsApp (queued handoff)</span>
              </label>
            </div>
          </fieldset>

          <div style="display: flex; align-items: center; gap: var(--space-sm);">
            <input type="checkbox" id="contact-is-primary" style="width: 18px; height: 18px; accent-color: var(--color-primary);" />
            <label for="contact-is-primary" style="font-size: var(--font-size-sm); color: var(--text-main); font-weight: 500;">
              Set as primary contact for quick calls in Crisis Support
            </label>
          </div>

          <p id="contact-form-feedback" role="alert" style="font-size: 13px; color: var(--color-tertiary); font-weight: 600;"></p>

          <div style="display: flex; justify-content: flex-end; gap: var(--space-sm);">
            <button type="button" class="btn btn-secondary" id="btn-cancel-contact">Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-save-contact">Save contact</button>
          </div>
        </form>
      </section>

      <section style="display: flex; flex-direction: column; gap: var(--space-md);" aria-labelledby="saved-contacts-heading">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-xs);">
          <h2 id="saved-contacts-heading" style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);">
            Saved contacts (${contacts.length})
          </h2>
          <span style="font-size: 12px; color: var(--text-subtle);">Stored locally in this browser</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: var(--space-md);" id="contacts-grid">
          ${contacts.length === 0 ? `
            <div class="card" style="grid-column: 1 / -1; text-align: center; padding: var(--space-xl); color: var(--text-muted);">
              ${iconSvg('group_add', { size: 36 })}
              <div style="font-size: var(--font-size-md); font-weight: 600; color: var(--text-main); margin-top: var(--space-sm);">No contacts saved yet</div>
              <div style="font-size: var(--font-size-sm); margin-top: 4px;">Add a family member, friend, or counsellor to include them in Alert my support circle.</div>
            </div>
          ` : contacts.map(c => {
            const ch = getContactChannels(c);
            const phoneOk = isValidPhoneNumber(c.phone);
            return `
              <article class="card" style="display: flex; flex-direction: column; justify-content: space-between; gap: var(--space-md);" data-contact-id="${escapeHtml(c.id)}">
                <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-xs);">
                  <div style="display: flex; align-items: center; gap: var(--space-sm);">
                    <div aria-hidden="true" style="width: 42px; height: 42px; border-radius: 50%; background: ${c.isPrimary ? 'var(--color-tertiary-wash)' : 'var(--color-primary-wash)'}; color: ${c.isPrimary ? 'var(--color-tertiary)' : 'var(--color-primary)'}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                      ${iconSvg(c.isPrimary ? 'stars' : 'person', { size: 19 })}
                    </div>
                    <div>
                      <h3 style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main);">${escapeHtml(c.name)}</h3>
                      <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(c.relationship)} • ${escapeHtml(c.phone)}</div>
                      <div style="display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px;">
                        ${ch.sms ? `<span class="badge badge-sage" style="font-size: 11px;">SMS</span>` : ''}
                        ${ch.whatsapp ? `<span class="badge badge-sage" style="font-size: 11px;">WhatsApp</span>` : ''}
                        ${!ch.sms && !ch.whatsapp ? `<span class="badge" style="font-size: 11px; background: var(--bg-surface-low); color: var(--text-muted);">No alert channels</span>` : ''}
                        ${!phoneOk ? `<span class="badge badge-rose" style="font-size: 11px;">Check number</span>` : ''}
                      </div>
                    </div>
                  </div>
                  ${c.isPrimary ? `<span class="badge badge-rose">Primary</span>` : ''}
                </div>

                <div style="display: flex; flex-direction: column; gap: var(--space-xs); border-top: 1px solid var(--border-light); padding-top: var(--space-sm);">
                  <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                    <a href="${panicService.getCallUrl(c.phone)}" class="btn btn-secondary btn-sm" style="flex: 1 1 auto; padding: 0 10px; justify-content: center;">
                      ${iconSvg('call', { size: 15 })}
                      <span>Call</span>
                    </a>
                    <a href="${panicService.getWhatsAppUrl(c.phone, 'Hi, I am reaching out through MindCare.')}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm" style="flex: 1 1 auto; padding: 0 10px; justify-content: center;">
                      ${iconSvg('chat', { size: 15 })}
                      <span>WhatsApp</span>
                    </a>
                    <a href="${panicService.getSmsUrl(c.phone, 'Hi, I am reaching out through MindCare.')}" class="btn btn-secondary btn-sm" style="flex: 1 1 auto; padding: 0 10px; justify-content: center;">
                      ${iconSvg('sms', { size: 15 })}
                      <span>SMS</span>
                    </a>
                  </div>

                  <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
                    ${!c.isPrimary ? `
                      <button type="button" class="btn btn-ghost btn-sm btn-set-primary" data-id="${escapeHtml(c.id)}" style="font-size: 12px; padding: 3px 8px;">
                        Make primary
                      </button>
                    ` : '<span></span>'}
                    <div style="display: flex; gap: 4px;">
                      <button type="button" class="btn btn-ghost btn-sm btn-edit-contact" data-id="${escapeHtml(c.id)}" aria-label="Edit ${escapeHtml(c.name)}" title="Edit contact">
                        ${iconSvg('edit', { size: 15 })}
                      </button>
                      <button type="button" class="btn btn-ghost btn-sm btn-delete-contact" data-id="${escapeHtml(c.id)}" aria-label="Remove ${escapeHtml(c.name)}" title="Remove contact" style="color: var(--color-tertiary);">
                        ${iconSvg('delete', { size: 15 })}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>

      <div class="disclaimer-banner">
        ${iconSvg('shield', { size: 17 })}
        <span>
          <strong>Storage note:</strong> Contact numbers and channel choices stay unencrypted in this browser&apos;s <code>localStorage</code> and are only passed to external apps when you trigger a handoff.
        </span>
      </div>
    </div>
  `;
}

export function initContactsHandlers() {
  const showAddBtn = document.getElementById('btn-show-add-contact');
  const openCrisisBtn = document.getElementById('btn-open-crisis-from-contacts');
  const formCard = document.getElementById('contact-form-card');
  const cancelBtn = document.getElementById('btn-cancel-contact');
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const phoneInput = document.getElementById('contact-phone');
  const relSelect = document.getElementById('contact-relationship');
  const smsCheck = document.getElementById('contact-channel-sms');
  const waCheck = document.getElementById('contact-channel-whatsapp');
  const primaryCheck = document.getElementById('contact-is-primary');
  const formFeedback = document.getElementById('contact-form-feedback');
  const grid = document.getElementById('contacts-grid');

  openCrisisBtn?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('mindcare:open_panic_modal'));
  });

  showAddBtn?.addEventListener('click', () => {
    editingContactId = null;
    form.reset();
    if (smsCheck) smsCheck.checked = true;
    if (waCheck) waCheck.checked = true;
    if (formFeedback) formFeedback.textContent = '';
    document.getElementById('contact-form-title').textContent = 'Add a trusted person';
    formCard.style.display = 'block';
    nameInput.focus();
  });

  cancelBtn?.addEventListener('click', () => {
    formCard.style.display = 'none';
    form.reset();
    if (formFeedback) formFeedback.textContent = '';
    editingContactId = null;
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const relationship = relSelect.value;
    const isPrimary = primaryCheck.checked;
    const channels = {
      sms: Boolean(smsCheck?.checked),
      whatsapp: Boolean(waCheck?.checked)
    };

    if (!name || !phone) {
      if (formFeedback) formFeedback.textContent = 'Please enter both a name and phone number.';
      return;
    }
    if (!isValidPhoneNumber(phone)) {
      if (formFeedback) formFeedback.textContent = 'Please enter a valid phone number (7 to 15 digits, including country code if available).';
      phoneInput.focus();
      return;
    }

    if (editingContactId) {
      panicService.updateContact(editingContactId, { name, phone, relationship, isPrimary, channels });
      editingContactId = null;
    } else {
      panicService.addContact({ name, phone, relationship, isPrimary, channels });
    }

    const mainView = document.getElementById('view-content');
    if (mainView) {
      mainView.innerHTML = renderContacts();
      initContactsHandlers();
    }
  });

  grid?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.btn-edit-contact');
    if (editBtn) {
      const contact = panicService.getContacts().find(c => c.id === editBtn.dataset.id);
      if (contact) {
        const ch = getContactChannels(contact);
        editingContactId = contact.id;
        nameInput.value = contact.name;
        phoneInput.value = contact.phone;
        relSelect.value = contact.relationship;
        if (smsCheck) smsCheck.checked = ch.sms;
        if (waCheck) waCheck.checked = ch.whatsapp;
        primaryCheck.checked = Boolean(contact.isPrimary);
        if (formFeedback) formFeedback.textContent = '';
        document.getElementById('contact-form-title').textContent = 'Edit trusted person';
        formCard.style.display = 'block';
        nameInput.focus();
      }
      return;
    }

    const setPrimaryBtn = e.target.closest('.btn-set-primary');
    if (setPrimaryBtn) {
      panicService.setPrimaryContact(setPrimaryBtn.dataset.id);
      const mainView = document.getElementById('view-content');
      if (mainView) {
        mainView.innerHTML = renderContacts();
        initContactsHandlers();
      }
      return;
    }

    const deleteBtn = e.target.closest('.btn-delete-contact');
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      window.dispatchEvent(new CustomEvent('mindcare:confirm', {
        detail: {
          title: 'Remove contact from Support Circle?',
          description: 'This removes the contact from your local browser storage.',
          confirmLabel: 'Remove contact',
          destructive: true,
          onConfirm: () => {
            panicService.deleteContact(id);
            const mainView = document.getElementById('view-content');
            if (mainView) {
              mainView.innerHTML = renderContacts();
              initContactsHandlers();
            }
          }
        }
      }));
    }
  });
}
