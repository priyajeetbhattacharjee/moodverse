/**
 * MindCare - Support Circle (Trusted Contacts) View
 * Manages trusted people who receive panic pings and emergency links.
 */

import { panicService, RELATIONSHIPS } from '../services/panicService.js';
import { storageService } from '../services/storageService.js';

let editingContactId = null;

export function renderContacts() {
  const contacts = panicService.getContacts();

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-xl);">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-md);">
        <div>
          <span class="badge badge-sage">Close Circle</span>
          <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em; margin-top: 4px;">
            Your Support Circle
          </h1>
          <p style="font-size: var(--font-size-md); color: var(--text-muted);">
            Save trusted people who can be contacted immediately during moments of distress or panic.
          </p>
        </div>

        <button class="btn btn-primary" id="btn-show-add-contact">
          <span class="material-symbols-outlined" style="font-size: 18px;">person_add</span>
          <span>Add Trusted Contact</span>
        </button>
      </div>

      <!-- Add / Edit Contact Form (Collapsible) -->
      <div class="card" id="contact-form-card" style="display: none;">
        <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main); margin-bottom: var(--space-md);" id="contact-form-title">
          Add a Trusted Person
        </h2>

        <form id="contact-form" style="display: flex; flex-direction: column; gap: var(--space-md);">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--space-md);">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" id="contact-name" class="form-input" placeholder="e.g. Priya Sharma" required />
            </div>

            <div class="form-group">
              <label class="form-label">Phone Number (with Country Code)</label>
              <input type="tel" id="contact-phone" class="form-input" placeholder="e.g. +91 9876543210" required />
            </div>

            <div class="form-group">
              <label class="form-label">Relationship</label>
              <select id="contact-relationship" class="form-select">
                ${RELATIONSHIPS.map(rel => `<option value="${rel}">${rel}</option>`).join('')}
              </select>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: var(--space-sm);">
            <input type="checkbox" id="contact-is-primary" style="width: 18px; height: 18px; accent-color: var(--color-primary);" />
            <label for="contact-is-primary" style="font-size: var(--font-size-sm); color: var(--text-main); font-weight: 500;">
              Set as Primary Emergency Contact (first person dialed during Panic Support)
            </label>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: var(--space-sm); margin-top: var(--space-xs);">
            <button type="button" class="btn btn-secondary" id="btn-cancel-contact">Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-save-contact">Save Contact</button>
          </div>
        </form>
      </div>

      <!-- Contacts List -->
      <div style="display: flex; flex-direction: column; gap: var(--space-md);">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);">
            Saved Trusted People (${contacts.length})
          </h2>
          <span style="font-size: 12px; color: var(--text-subtle);">Stored locally on your device</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: var(--space-md);" id="contacts-grid">
          ${contacts.length === 0 ? `
            <div class="card" style="grid-column: 1 / -1; text-align: center; padding: var(--space-xl); color: var(--text-muted);">
              <span class="material-symbols-outlined" style="font-size: 40px; color: var(--color-primary);">group_add</span>
              <div style="font-size: var(--font-size-md); font-weight: 600; margin-top: var(--space-sm);">No contacts saved yet</div>
              <div style="font-size: var(--font-size-sm); margin-top: 4px;">Add a family member, partner, or friend who can be reached when you need support.</div>
            </div>
          ` : contacts.map(c => `
            <div class="card" style="display: flex; flex-direction: column; justify-content: space-between; gap: var(--space-md);" data-contact-id="${c.id}">
              <div>
                <div style="display: flex; align-items: flex-start; justify-content: space-between;">
                  <div style="display: flex; align-items: center; gap: var(--space-sm);">
                    <div style="width: 44px; height: 44px; border-radius: 50%; background: ${c.isPrimary ? 'var(--color-tertiary-wash)' : 'var(--color-primary-wash)'}; color: ${c.isPrimary ? 'var(--color-tertiary)' : 'var(--color-primary)'}; display: flex; align-items: center; justify-content: center; font-size: 20px;">
                      <span class="material-symbols-outlined">${c.isPrimary ? 'stars' : 'person'}</span>
                    </div>
                    <div>
                      <div style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main);">${c.name}</div>
                      <div style="font-size: 12px; color: var(--text-muted);">${c.relationship} • ${c.phone}</div>
                    </div>
                  </div>
                  ${c.isPrimary ? `<span class="badge badge-rose">Primary Contact</span>` : ''}
                </div>
              </div>

              <!-- Action buttons -->
              <div style="display: flex; flex-direction: column; gap: var(--space-xs); border-top: 1px solid var(--border-light); padding-top: var(--space-sm);">
                <div style="display: flex; gap: var(--space-xs);">
                  <a href="${panicService.getCallUrl(c.phone)}" class="btn btn-secondary btn-sm" style="flex: 1;" title="Call">
                    <span class="material-symbols-outlined" style="font-size: 16px; color: var(--color-primary);">call</span>
                    <span>Call</span>
                  </a>
                  <a href="${panicService.getWhatsAppUrl(c.phone, 'Hi, I am reaching out through MindCare.')}" target="_blank" class="btn btn-secondary btn-sm" style="flex: 1;" title="WhatsApp">
                    <span class="material-symbols-outlined" style="font-size: 16px; color: #16a34a;">chat</span>
                    <span>WhatsApp</span>
                  </a>
                  <a href="${panicService.getSmsUrl(c.phone, 'Hi, I am reaching out through MindCare.')}" class="btn btn-secondary btn-sm" style="flex: 1;" title="SMS">
                    <span class="material-symbols-outlined" style="font-size: 16px;">sms</span>
                    <span>SMS</span>
                  </a>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
                  ${!c.isPrimary ? `
                    <button class="btn btn-ghost btn-sm btn-set-primary" data-id="${c.id}" style="font-size: 11px; padding: 2px 6px;">
                      Make Primary
                    </button>
                  ` : '<span></span>'}
                  <div style="display: flex; gap: 4px;">
                    <button class="btn btn-ghost btn-sm btn-edit-contact" data-id="${c.id}" title="Edit">
                      <span class="material-symbols-outlined" style="font-size: 16px;">edit</span>
                    </button>
                    <button class="btn btn-ghost btn-sm btn-delete-contact" data-id="${c.id}" title="Delete" style="color: var(--color-tertiary);">
                      <span class="material-symbols-outlined" style="font-size: 16px;">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Support Circle Privacy Notice -->
      <div class="disclaimer-banner">
        <span class="material-symbols-outlined">shield</span>
        <span>
          <strong>Zero Server Tracking:</strong> For this prototype, your emergency contacts are saved strictly on this device's browser memory. MindCare will never transmit your contacts to third-party telemarketers or advertisers.
        </span>
      </div>
    </div>
  `;
}

export function initContactsHandlers() {
  const showAddBtn = document.getElementById('btn-show-add-contact');
  const formCard = document.getElementById('contact-form-card');
  const cancelBtn = document.getElementById('btn-cancel-contact');
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const phoneInput = document.getElementById('contact-phone');
  const relSelect = document.getElementById('contact-relationship');
  const primaryCheck = document.getElementById('contact-is-primary');
  const grid = document.getElementById('contacts-grid');

  showAddBtn?.addEventListener('click', () => {
    editingContactId = null;
    form.reset();
    document.getElementById('contact-form-title').textContent = 'Add a Trusted Person';
    formCard.style.display = 'block';
    formCard.scrollIntoView({ behavior: 'smooth' });
    nameInput.focus();
  });

  cancelBtn?.addEventListener('click', () => {
    formCard.style.display = 'none';
    form.reset();
    editingContactId = null;
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const relationship = relSelect.value;
    const isPrimary = primaryCheck.checked;

    if (!name || !phone) return;

    if (editingContactId) {
      panicService.updateContact(editingContactId, { name, phone, relationship, isPrimary });
      editingContactId = null;
    } else {
      panicService.addContact({ name, phone, relationship, isPrimary });
    }

    formCard.style.display = 'none';
    form.reset();

    const mainView = document.getElementById('view-content');
    if (mainView) {
      mainView.innerHTML = renderContacts();
      initContactsHandlers();
    }
  });

  grid?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.btn-edit-contact');
    if (editBtn) {
      const id = editBtn.dataset.id;
      const contacts = panicService.getContacts();
      const contact = contacts.find(c => c.id === id);
      if (contact) {
        editingContactId = id;
        nameInput.value = contact.name;
        phoneInput.value = contact.phone;
        relSelect.value = contact.relationship;
        primaryCheck.checked = Boolean(contact.isPrimary);
        document.getElementById('contact-form-title').textContent = 'Edit Trusted Person';
        formCard.style.display = 'block';
        formCard.scrollIntoView({ behavior: 'smooth' });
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
      if (confirm('Remove this person from your Support Circle?')) {
        panicService.deleteContact(deleteBtn.dataset.id);
        const mainView = document.getElementById('view-content');
        if (mainView) {
          mainView.innerHTML = renderContacts();
          initContactsHandlers();
        }
      }
    }
  });
}
