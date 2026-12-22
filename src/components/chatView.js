/**
 * MindCare - Mitra Chat View
 * Transparent local companion with 4 cautious response modes (crisis, serious distress,
 * everyday, unclear), optional support modes, explicit mood/note opt-in, no browser API keys,
 * zero private logging, fresh chat vs clear history, and Save-to-Journal preview.
 */

import { aiService, SUPPORT_MODES } from '../services/aiService.js';
import { storageService } from '../services/storageService.js';
import { moodService, MOODS } from '../services/moodService.js';
import { getRegionConfig } from '../services/regionService.js';
import { iconSvg } from '../services/iconService.js';

function escapeText(str = '') {
  const div = document.createElement('div');
  div.textContent = String(str ?? '');
  return div.innerHTML;
}

export function renderChat(params = {}) {
  const responder = aiService.getResponderInfo();
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const currentMood = moodService.getCurrentMood();
  const passedMoodId = params && params.mood && MOODS[params.mood] ? params.mood : null;
  const activeMood = passedMoodId ? MOODS[passedMoodId] : currentMood;

  const history = storageService.getMoodHistory();
  const latestEntry = Array.isArray(history) && history.length > 0 ? history[0] : null;
  const hasLatestNote = Boolean(latestEntry && latestEntry.note && String(latestEntry.note).trim());

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-md);" data-chat-initial-mood="${passedMoodId ? escapeText(passedMoodId) : ''}">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-sm);">
        <div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
            <span class="badge badge-sage">Optional Companion</span>
          </div>
          <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em; margin-top: 6px;">
            Mitra Chat
          </h1>
          <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 2px;">
            ${escapeText(responder.detail)} Messages stay in browser <code>localStorage</code>.
          </p>
        </div>
      </div>

      <details class="card" style="padding: var(--space-sm) var(--space-md); font-size: var(--font-size-sm);">
        <summary style="cursor: pointer; font-weight: 600; color: var(--text-main); display: flex; align-items: center; gap: 6px; list-style: none;">
          ${iconSvg('info', { size: 15 })}
          <span>What Mitra can and cannot do</span>
        </summary>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: var(--space-md); margin-top: var(--space-sm); padding-top: var(--space-sm); border-top: 1px solid var(--border-light); color: var(--text-muted); line-height: 1.55;">
          <div>
            <strong style="color: var(--color-primary);">Can help with:</strong>
            <ul style="list-style: disc; margin: 6px 0 0 18px; padding: 0; display: flex; flex-direction: column; gap: 3px;">
              <li>Listening, asking one gentle reflection question, or offering at most one optional next step when you ask</li>
              <li>Pointing to region-specific crisis lines and Support Circle tools when urgent wording appears</li>
              <li>Using only the mood check-in you explicitly choose to share (never reading Journal, past chats, contacts, or location)</li>
            </ul>
          </div>
          <div>
            <strong style="color: var(--color-tertiary);">Cannot do &amp; current limits:</strong>
            <ul style="list-style: disc; margin: 6px 0 0 18px; padding: 0; display: flex; flex-direction: column; gap: 3px;">
              <li>Diagnose conditions, assess whether you are safe, or replace professional or crisis care</li>
              <li>Contact helplines, call trusted contacts, or dispatch emergency services</li>
              <li>Use an online AI model right now — disabled in this static browser build because no secure server-side backend exists (no browser-exposed API keys are used)</li>
            </ul>
          </div>
        </div>
      </details>

      ${isOffline ? `
        <div role="status" style="display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: var(--radius-md); background: var(--bg-surface-low); border: 1px solid var(--border-light); font-size: 13px; color: var(--text-muted);">
          ${iconSvg('wifi_off', { size: 16 })}
          <span>You appear to be offline. Mitra&apos;s local responder continues working without internet; external helpline links and online tools require a connection.</span>
        </div>
      ` : ''}

      <!-- Save-to-Journal Preview (hidden until user clicks Save to Journal on a message) -->
      <section id="chat-journal-preview" class="journal-preview-card" style="display: none;" role="region" aria-labelledby="journal-preview-heading">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <h2 id="journal-preview-heading" style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main);">
            Preview before saving to Journal
          </h2>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-cancel-journal-preview">Cancel</button>
        </div>
        <div class="form-group">
          <label for="preview-journal-title" class="form-label" style="font-size: 12px;">Title</label>
          <input type="text" id="preview-journal-title" class="form-input" style="height: 40px; padding: 0 12px; font-size: 13px;" />
        </div>
        <div class="form-group">
          <label for="preview-journal-mood" class="form-label" style="font-size: 12px;">Mood tag</label>
          <select id="preview-journal-mood" class="form-select" style="height: 42px; padding: 0 12px; font-size: 13px; line-height: 1.4;">
            ${Object.values(MOODS).map(m => `<option value="${m.id}" ${m.id === activeMood.id ? 'selected' : ''}>${escapeText(m.label)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label for="preview-journal-content" class="form-label" style="font-size: 12px;">Saved text (edit if you like)</label>
          <textarea id="preview-journal-content" class="form-textarea" style="min-height: 84px; font-size: 13px;"></textarea>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <span style="font-size: 11px; color: var(--text-subtle);">Stored locally in your browser&apos;s Journal. Never sent to AI services.</span>
          <button type="button" class="btn btn-primary btn-sm" id="btn-confirm-journal-preview">
            ${iconSvg('save', { size: 15 })}
            <span>Save to Journal</span>
          </button>
        </div>
      </section>

      <div id="chat-toast-status" role="status" aria-live="polite" style="font-size: 13px; font-weight: 600; color: var(--color-primary); display: none;"></div>

      <div class="chat-container">
        <div class="chat-header">
          <div class="chat-partner-info">
            <div class="chat-avatar" aria-hidden="true">
              ${iconSvg('spa', { size: 20 })}
            </div>
            <div class="chat-title-group">
              <div class="chat-partner-name">
                <span>Mitra</span>
                <span class="badge badge-sage" style="font-size: 10px; padding: 2px 8px;">Local responder</span>
              </div>
              <div class="chat-partner-role">Reflection companion • Not clinical care or emergency dispatch</div>
            </div>
          </div>
          <div class="chat-header-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-new-chat">
              ${iconSvg('plus', { size: 15 })}
              <span>Fresh chat</span>
            </button>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-clear-chat">
              ${iconSvg('delete', { size: 15 })}
              <span>Clear history</span>
            </button>
          </div>
        </div>

        <!-- Explicit Mood Context Opt-In Bar (never includes Journal/chats/contacts/location) -->
        <div class="chat-context-bar" role="group" aria-label="Optional context to share with Mitra">
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px;">
            <label class="chat-context-toggle" for="chat-include-mood">
              <input type="checkbox" id="chat-include-mood" ${passedMoodId ? 'checked' : ''} />
              <span>Include selected mood (<strong id="chat-selected-mood-label">${escapeText(activeMood.label)}</strong>)</span>
            </label>

            ${hasLatestNote ? `
              <label class="chat-context-toggle" for="chat-include-note" id="wrap-chat-include-note" style="color: var(--text-muted);">
                <input type="checkbox" id="chat-include-note" disabled />
                <span>Also include check-in note</span>
              </label>
            ` : ''}
          </div>
          <span style="font-size: 11px; color: var(--text-subtle);">Journals, contacts &amp; location are never shared.</span>
        </div>

        <div class="chat-messages-area" id="chat-messages-area" role="log" aria-live="polite" aria-label="Conversation with Mitra">
          <!-- Rendered dynamically -->
        </div>

        <div class="chat-input-bar">
          <!-- Optional Support Modes -->
          <div class="chat-modes-row" role="radiogroup" aria-label="Optional support mode">
            <span class="chat-modes-label">Mode:</span>
            ${Object.values(SUPPORT_MODES).map(m => `
              <button
                type="button"
                role="radio"
                aria-checked="false"
                class="chat-mode-btn"
                data-support-mode="${m.id}"
                title="${escapeText(m.shortDesc)}"
              >
                ${escapeText(m.label)}
              </button>
            `).join('')}
          </div>

          <div class="chat-starters-scroll" id="chat-starters" role="group" aria-label="Optional conversation prompts">
            <button type="button" class="chip" data-starter="Work deadlines have been piling up this week.">Work stress</button>
            <button type="button" class="chip" data-starter="I feel lonely and disconnected today.">Feeling lonely</button>
            <button type="button" class="chip" data-starter="My mind feels busy and I can't sleep.">Trouble sleeping</button>
            <button type="button" class="chip" data-starter="Can you suggest one gentle breathing exercise?">Ask for a breathing cue</button>
          </div>

          <form id="chat-form" class="chat-input-row">
            <label for="chat-input-field" class="sr-only">Message Mitra</label>
            <input
              type="text"
              id="chat-input-field"
              class="chat-input"
              placeholder="Write what is on your mind..."
              autocomplete="off"
            />
            <button type="submit" class="chat-send-btn" id="chat-send-btn" aria-label="Send message">
              ${iconSvg('send', { size: 18 })}
            </button>
          </form>
          <p style="font-size: 11px; color: var(--text-subtle); text-align: center;">
            Mitra is a local reflection tool, not medical care or an emergency service. Never logged to console or analytics.
          </p>
        </div>
      </div>
    </div>
  `;
}

export function initChatHandlers(params = {}) {
  const container = document.getElementById('chat-messages-area');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input-field');
  const newChatBtn = document.getElementById('btn-new-chat');
  const clearBtn = document.getElementById('btn-clear-chat');
  const starters = document.getElementById('chat-starters');
  const includeMoodCheck = document.getElementById('chat-include-mood');
  const includeNoteCheck = document.getElementById('chat-include-note');
  const modeBtns = document.querySelectorAll('[data-support-mode]');
  const toastEl = document.getElementById('chat-toast-status');

  // Journal preview elements
  const previewCard = document.getElementById('chat-journal-preview');
  const previewTitle = document.getElementById('preview-journal-title');
  const previewMood = document.getElementById('preview-journal-mood');
  const previewContent = document.getElementById('preview-journal-content');
  const cancelPreviewBtn = document.getElementById('btn-cancel-journal-preview');
  const confirmPreviewBtn = document.getElementById('btn-confirm-journal-preview');

  if (!container || !form || !input) return;

  const passedMoodId = params && params.mood && MOODS[params.mood] ? params.mood : null;
  const activeMood = passedMoodId ? MOODS[passedMoodId] : moodService.getCurrentMood();
  const moodHistory = storageService.getMoodHistory();
  const latestEntry = Array.isArray(moodHistory) && moodHistory.length > 0 ? moodHistory[0] : null;
  const latestNote = latestEntry?.note ? String(latestEntry.note).trim() : '';

  let selectedSupportMode = null; // null | 'listen' | 'reflect' | 'suggest'

  function makeWelcomeMessage() {
    return {
      id: 'msg-welcome-' + Date.now(),
      sender: 'mitra',
      text: passedMoodId
        ? `I'm here if you'd like to talk. You started this chat from your ${activeMood.label} check-in (only the mood label is included — your check-in note is not attached unless you check the box above). What's on your mind?`
        : "I'm Mitra, a quiet local reflection companion. Share what's on your mind, or pick an optional mode below: Just listen, Help me reflect, or Suggest one small next step.",
      timestamp: new Date().toISOString()
    };
  }

  let rawMessages = storageService.getChatHistory();
  let messages = Array.isArray(rawMessages) ? rawMessages.filter(m => m && m.text && m.text !== 'undefined') : [];
  if (messages.length === 0) {
    messages = [makeWelcomeMessage()];
    storageService.setChatHistory(messages);
  }

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.style.display = 'block';
    setTimeout(() => {
      if (toastEl.textContent === text) toastEl.style.display = 'none';
    }, 3000);
  }

  function syncNoteCheckbox() {
    if (!includeNoteCheck) return;
    const moodOn = Boolean(includeMoodCheck?.checked);
    includeNoteCheck.disabled = !moodOn;
    if (!moodOn) includeNoteCheck.checked = false;
  }

  syncNoteCheckbox();
  includeMoodCheck?.addEventListener('change', syncNoteCheckbox);

  function setSupportMode(nextMode) {
    selectedSupportMode = selectedSupportMode === nextMode ? null : nextMode;
    modeBtns.forEach(btn => {
      const active = btn.dataset.supportMode === selectedSupportMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  const modeArr = Array.from(modeBtns);
  modeArr.forEach((btn, idx) => {
    btn.addEventListener('click', () => setSupportMode(btn.dataset.supportMode));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const nextBtn = modeArr[(idx + 1) % modeArr.length];
        nextBtn.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prevBtn = modeArr[(idx - 1 + modeArr.length) % modeArr.length];
        prevBtn.focus();
      }
    });
  });

  function openJournalPreview(msg) {
    if (!previewCard || !previewTitle || !previewContent || !previewMood) return;
    previewTitle.value = msg.sender === 'user' ? 'From my Mitra chat' : 'Reflection from Mitra';
    previewContent.value = msg.text;
    previewMood.value = activeMood.id;
    previewCard.style.display = 'flex';
    previewTitle.focus();
  }

  cancelPreviewBtn?.addEventListener('click', () => {
    if (previewCard) previewCard.style.display = 'none';
  });

  confirmPreviewBtn?.addEventListener('click', () => {
    const title = (previewTitle?.value || '').trim();
    const content = (previewContent?.value || '').trim();
    const mood = previewMood?.value || activeMood.id;
    if (!title || !content) return;
    const entries = storageService.getJournal();
    storageService.setJournal([
      {
        id: 'j_' + Date.now(),
        title,
        content,
        prompt: 'Saved from Mitra Chat',
        mood,
        tags: ['Mitra'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      ...entries
    ]);
    if (previewCard) previewCard.style.display = 'none';
    showToast('Saved message to your local Journal.');
  });

  function renderMessages() {
    const region = getRegionConfig(storageService.getRegion());
    container.innerHTML = '';

    messages.forEach(msg => {
      const row = document.createElement('div');
      row.className = `message-row ${msg.sender}`;
      const timeStr = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      let extraHtml = '';

      // Crisis Card ONLY (never games/breathing/positivity tips!)
      if (msg.isCrisis || msg.showCrisisCard) {
        extraHtml += `
          <div class="crisis-alert-card" role="alert">
            <div class="crisis-alert-header">
              ${iconSvg('crisis_alert', { size: 20 })}
              <span>Crisis support for ${escapeText(region.name)}</span>
            </div>
            <p style="font-size: 13px; color: #7f1d1d; line-height: 1.5;">
              Mitra cannot dispatch help or contact anyone on your behalf. Your message stays private on this device unless you choose to share an alert.
            </p>
            <div class="crisis-actions-row">
              ${region.emergencyNumber ? `
                <a href="tel:${escapeText(region.emergencyNumber)}" class="btn btn-panic btn-sm">
                  ${iconSvg('call', { size: 15 })}
                  <span>Call ${escapeText(region.emergencyNumber)}</span>
                </a>
              ` : `
                <a href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer" class="btn btn-panic btn-sm">
                  <span>Find a helpline</span>
                  ${iconSvg('external_link', { size: 14 })}
                </a>
              `}
              ${region.primaryHelpline?.telUrl ? `
                <a href="${escapeText(region.primaryHelpline.telUrl)}" class="btn btn-secondary btn-sm">
                  ${iconSvg('call', { size: 14 })}
                  <span>${escapeText(region.primaryHelpline.name)}: ${escapeText(region.primaryHelpline.number)}</span>
                </a>
              ` : ''}
              <button type="button" class="btn btn-secondary btn-sm" data-open-crisis-modal="1">
                ${iconSvg('favorite', { size: 14 })}
                <span>Open Crisis Support</span>
              </button>
            </div>
          </div>
        `;
      }

      // Support choice buttons for serious distress or everyday mode when user hasn't picked one
      if (!msg.isCrisis && msg.offerSupportChoice) {
        extraHtml += `
          <div class="chat-choice-row" role="group" aria-label="Choose how you want Mitra to respond">
            ${msg.responseMode === 'serious_distress' ? `
              <button type="button" class="btn btn-secondary btn-sm" data-quick-mode="listen">Just talk it through</button>
              <button type="button" class="btn btn-secondary btn-sm" data-quick-mode="suggest">Think of one small step</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="contacts">Open Support Circle</button>
              <button type="button" class="btn btn-ghost btn-sm" data-open-crisis-modal="1">Crisis Support</button>
            ` : `
              <button type="button" class="btn btn-secondary btn-sm" data-quick-mode="listen">Just listen</button>
              <button type="button" class="btn btn-secondary btn-sm" data-quick-mode="reflect">Help me reflect</button>
              <button type="button" class="btn btn-secondary btn-sm" data-quick-mode="suggest">Suggest one small next step</button>
            `}
          </div>
        `;
      }

      // At most ONE optional relevant suggestion — NEVER on crisis!
      if (!msg.isCrisis && msg.suggestion) {
        const s = msg.suggestion;
        extraHtml += `
          <div class="chat-single-rec">
            <div style="font-size: 11px; font-weight: 700; color: var(--color-primary); text-transform: uppercase; letter-spacing: 0.04em;">
              Optional idea
            </div>
            <div style="font-size: 14px; font-weight: 700; color: var(--text-main);">${escapeText(s.title)}</div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.45;">${escapeText(s.desc)}</div>
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              style="width: fit-content; margin-top: 4px;"
              data-action="${escapeText(s.type)}"
              data-technique="${escapeText(s.technique || '')}"
              data-tab="${escapeText(s.tab || '')}"
              data-game="${escapeText(s.game || '')}"
            >
              <span>${escapeText(s.cta || 'Open')}</span>
              ${iconSvg('arrow_forward', { size: 14 })}
            </button>
          </div>
        `;
      }

      const saveBtnHtml = msg.id.startsWith('msg-welcome')
        ? ''
        : `<button type="button" class="message-save-btn" data-save-msg-id="${escapeText(msg.id)}" aria-label="Save message to Journal">${iconSvg('save', { size: 12 })}<span>Save to Journal</span></button>`;

      row.innerHTML = `
        <div style="max-width: 100%;">
          <div class="message-bubble">${escapeText(msg.text)}</div>
          ${extraHtml}
          <div class="message-meta-row">
            <span>${escapeText(timeStr)}</span>
            ${saveBtnHtml}
          </div>
        </div>
      `;
      container.appendChild(row);
    });

    container.scrollTop = container.scrollHeight;
  }

  renderMessages();

  async function submitUserText(text, options = {}) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const shownText = options.displayText ? String(options.displayText).trim() : clean;

    messages.push({
      id: 'usr_' + Date.now(),
      sender: 'user',
      text: shownText,
      isQuickChoice: Boolean(options.isQuickChoice),
      timestamp: new Date().toISOString()
    });
    storageService.setChatHistory(messages);
    renderMessages();
    input.value = '';

    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'message-row mitra';
    typingIndicator.id = 'typing-indicator-row';
    typingIndicator.setAttribute('aria-label', 'Mitra is preparing a local reply');
    typingIndicator.innerHTML = `
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    container.appendChild(typingIndicator);
    container.scrollTop = container.scrollHeight;

    await new Promise(r => setTimeout(r, 250));
    const response = await aiService.sendMessage(clean, {
      supportMode: selectedSupportMode,
      includeMood: Boolean(includeMoodCheck?.checked),
      moodLabel: activeMood.label,
      includeMoodNote: Boolean(includeNoteCheck?.checked),
      moodNote: latestNote
    });
    document.getElementById('typing-indicator-row')?.remove();

    messages.push({
      id: 'mitra_' + Date.now(),
      sender: 'mitra',
      text: response.reply,
      responseMode: response.mode,
      isCrisis: Boolean(response.isCrisis),
      showCrisisCard: Boolean(response.showCrisisCard),
      offerSupportChoice: Boolean(response.offerSupportChoice),
      suggestion: response.suggestion || null,
      timestamp: new Date().toISOString()
    });
    storageService.setChatHistory(messages);
    renderMessages();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submitUserText(input.value);
  });

  starters?.addEventListener('click', (e) => {
    const target = e.target.closest('.chip');
    if (target && target.dataset.starter) {
      input.value = target.dataset.starter;
      input.focus();
    }
  });

  container.addEventListener('click', (e) => {
    const saveBtn = e.target.closest('[data-save-msg-id]');
    if (saveBtn) {
      const msg = messages.find(m => m.id === saveBtn.dataset.saveMsgId);
      if (msg) openJournalPreview(msg);
      return;
    }

    const quickModeBtn = e.target.closest('[data-quick-mode]');
    if (quickModeBtn) {
      const next = quickModeBtn.dataset.quickMode;
      selectedSupportMode = next;
      modeBtns.forEach(btn => {
        const active = btn.dataset.supportMode === next;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
      });
      const lastUserMsg = [...messages].reverse().find(m => m.sender === 'user' && !m.isQuickChoice);
      const label = (quickModeBtn.textContent || '').trim() || (
        next === 'listen' ? 'Just listen' : next === 'reflect' ? 'Help me reflect' : 'Suggest one small next step'
      );
      if (lastUserMsg) {
        submitUserText(lastUserMsg.text, {
          displayText: label,
          isQuickChoice: true
        });
      }
      return;
    }

    const actionBtn = e.target.closest('button[data-action]');
    if (actionBtn) {
      const action = actionBtn.dataset.action;
      try {
        sessionStorage.setItem('mindcare_return_to_chat', '1');
      } catch { /* ignore storage errors */ }
      if (action === 'breathe') {
        window.dispatchEvent(new CustomEvent('mindcare:navigate', {
          detail: { view: 'breathe', technique: actionBtn.dataset.technique, tab: actionBtn.dataset.tab }
        }));
      } else if (action === 'games') {
        window.dispatchEvent(new CustomEvent('mindcare:navigate', {
          detail: { view: 'games', game: actionBtn.dataset.game }
        }));
      } else if (action === 'journal') {
        window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'journal' } }));
      } else if (action === 'contacts') {
        window.dispatchEvent(new CustomEvent('mindcare:navigate', { detail: { view: 'contacts' } }));
      }
      return;
    }

    if (e.target.closest('[data-open-crisis-modal]')) {
      window.dispatchEvent(new CustomEvent('mindcare:open_panic_modal'));
    }
  });

  // Start a fresh chat session
  newChatBtn?.addEventListener('click', () => {
    selectedSupportMode = null;
    modeBtns.forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-checked', 'false');
    });
    messages = [makeWelcomeMessage()];
    storageService.setChatHistory(messages);
    renderMessages();
    showToast('Started a fresh chat.');
    input.focus();
  });

  // Clear all saved chat history with confirmation
  clearBtn?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('mindcare:confirm', {
      detail: {
        title: 'Clear Mitra chat history?',
        description: 'This permanently removes all saved Mitra messages from this browser.',
        confirmLabel: 'Clear history',
        destructive: true,
        onConfirm: () => {
          selectedSupportMode = null;
          modeBtns.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-checked', 'false');
          });
          messages = [makeWelcomeMessage()];
          storageService.setChatHistory(messages);
          renderMessages();
          showToast('Chat history cleared.');
        }
      }
    }));
  });
}
