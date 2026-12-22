/**
 * MindCare - Talk to Mitra Chat View
 * Empathetic companion with keyword mood detection and crisis safety interventions.
 */

import { aiService, MOOD_ACTIVITY_MAP } from '../services/aiService.js';
import { storageService } from '../services/storageService.js';
import { moodService } from '../services/moodService.js';

export function renderChat() {
  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-md);">
      <div>
        <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em;">
          Talk to Mitra
        </h1>
        <p style="font-size: var(--font-size-md); color: var(--text-muted);">
          A quiet, unhurried space to talk about what's on your mind.
        </p>
      </div>

      <div class="chat-container">
        <!-- Chat Header -->
        <div class="chat-header">
          <div class="chat-partner-info">
            <div class="chat-avatar">
              <span class="material-symbols-outlined">spa</span>
              <span class="chat-avatar-status"></span>
            </div>
            <div class="chat-title-group">
              <div class="chat-partner-name">Mitra</div>
              <div class="chat-partner-role">Your Compassionate Companion • Always Listening</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" id="btn-clear-chat" title="Clear chat history">
            <span class="material-symbols-outlined" style="font-size: 18px;">restart_alt</span>
            <span>Clear Chat</span>
          </button>
        </div>

        <!-- Messages Scroll Area -->
        <div class="chat-messages-area" id="chat-messages-area">
          <!-- Rendered dynamically -->
        </div>

        <!-- Chat Input Bar -->
        <div class="chat-input-bar">
          <div class="chat-starters-scroll" id="chat-starters">
            <button class="chip" data-starter="I'm feeling overwhelmed with work right now.">Overwhelmed with work</button>
            <button class="chip" data-starter="Exam and study pressure is making me very nervous.">Exam stress</button>
            <button class="chip" data-starter="I can't seem to quiet my racing thoughts tonight.">Racing thoughts</button>
            <button class="chip" data-starter="I feel a bit lonely and disconnected today.">Feeling lonely</button>
            <button class="chip" data-starter="Guide me to a calming breathing exercise.">Help me breathe</button>
            <button class="chip" data-starter="Take me to calming games to distract my mind.">Play calming games</button>
          </div>

          <form id="chat-form" class="chat-input-row" onsubmit="event.preventDefault(); return false;">
            <input 
              type="text" 
              id="chat-input-field" 
              class="chat-input" 
              placeholder="Type anything you're carrying... take your time." 
              autocomplete="off"
            />
            <button type="submit" class="chat-send-btn" id="chat-send-btn" title="Send message" aria-label="Send message">
              <span class="material-symbols-outlined" style="font-size: 20px;">send</span>
            </button>
          </form>
          <div style="font-size: 11px; color: var(--text-subtle); text-align: center; margin-top: 2px;">
            Mitra offers emotional support and reflection, not medical diagnosis or clinical treatment.
          </div>
        </div>
      </div>
    </div>
  `;
}

export function initChatHandlers() {
  const container = document.getElementById('chat-messages-area');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input-field');
  const clearBtn = document.getElementById('btn-clear-chat');
  const starters = document.getElementById('chat-starters');

  if (!container || !form || !input) return;

  const currentMood = moodService.getCurrentMood();
  const defaultRec = MOOD_ACTIVITY_MAP[currentMood.id] || MOOD_ACTIVITY_MAP.calm;

  let rawMessages = storageService.getChatHistory();
  let messages = rawMessages.filter(m => m && m.text && m.text !== 'undefined');
  if (messages.length !== rawMessages.length) {
    storageService.setChatHistory(messages);
  }
  if (messages.length === 0) {
    messages = [
      {
        id: 'msg-welcome',
        sender: 'mitra',
        text: "Namaste. I am Mitra, your companion here at MindCare. Whether you're navigating stress, studies, feeling lonely, or just need a quiet pause—I am here to listen without judgment. How are you holding up right now?",
        recommendations: defaultRec,
        timestamp: new Date().toISOString()
      }
    ];
    storageService.setChatHistory(messages);
  }

  function renderMessages() {
    container.innerHTML = '';
    messages.forEach(msg => {
      const row = document.createElement('div');
      row.className = `message-row ${msg.sender}`;

      const timeStr = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      let extraHtml = '';

      if (msg.autoUpdatedMood) {
        extraHtml += `
          <div style="display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--color-primary); font-weight: 600; background: var(--color-primary-wash); padding: 3px 10px; border-radius: var(--radius-full); margin-top: 6px; border: 1px solid rgba(74, 124, 89, 0.2);">
            <span class="material-symbols-outlined" style="font-size: 13px;">auto_awesome</span>
            <span>Sanctuary atmosphere adapted to ${msg.autoUpdatedMood.moodLabel}</span>
          </div>
        `;
      }

      if (msg.recommendations) {
        const rec = msg.recommendations;
        extraHtml += `
          <div class="chat-rec-container">
            <div class="chat-rec-header">
              <span class="material-symbols-outlined" style="font-size: 16px;">${rec.moodIcon || 'spa'}</span>
              <span>Recommended actions for your <strong>${rec.moodLabel}</strong> state:</span>
            </div>
            <div class="chat-rec-grid">
              <!-- Breathing Exercise Action -->
              <div class="chat-rec-card breathe-card" data-action="breathe" data-technique="${rec.breathing.id}" data-tab="${rec.breathing.tab || ''}">
                <div class="chat-rec-card-top">
                  <div class="chat-rec-badge">
                    <span class="material-symbols-outlined" style="font-size: 14px;">${rec.breathing.icon}</span>
                    <span>Breathing Exercise</span>
                  </div>
                  <span class="chat-rec-duration">${rec.breathing.duration}</span>
                </div>
                <div class="chat-rec-title">${rec.breathing.name}</div>
                <div class="chat-rec-desc">${rec.breathing.benefit}</div>
                <button type="button" class="btn btn-primary btn-sm chat-rec-btn" data-action="breathe" data-technique="${rec.breathing.id}" data-tab="${rec.breathing.tab || ''}">
                  <span>Start Breathing</span>
                  <span class="material-symbols-outlined" style="font-size: 15px;">arrow_forward</span>
                </button>
              </div>

              <!-- Calming Game Action -->
              <div class="chat-rec-card game-card" data-action="games" data-game="${rec.game.id}">
                <div class="chat-rec-card-top">
                  <div class="chat-rec-badge game-badge">
                    <span class="material-symbols-outlined" style="font-size: 14px;">${rec.game.icon}</span>
                    <span>Calm Activity</span>
                  </div>
                  <span class="chat-rec-duration">${rec.game.tag}</span>
                </div>
                <div class="chat-rec-title">${rec.game.name}</div>
                <div class="chat-rec-desc">${rec.game.benefit}</div>
                <button type="button" class="btn btn-secondary btn-sm chat-rec-btn" data-action="games" data-game="${rec.game.id}">
                  <span>Play Calming Game</span>
                  <span class="material-symbols-outlined" style="font-size: 15px;">sports_esports</span>
                </button>
              </div>
            </div>
          </div>
        `;
      }

      if (msg.autoRedirect) {
        const redir = msg.autoRedirect;
        extraHtml += `
          <div class="chat-auto-redirect-banner">
            <div class="chat-auto-redirect-text">
              <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-primary);">double_arrow</span>
              <span>Opening <strong>${redir.targetName}</strong> for you...</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm btn-instant-redirect" data-action="${redir.type}" data-technique="${redir.techniqueId || ''}" data-tab="${redir.tab || ''}" data-game="${redir.gameId || ''}">
              <span>Jump In Now →</span>
            </button>
          </div>
        `;
      }

      if (msg.isCrisis) {
        extraHtml += `
          <div class="crisis-alert-card">
            <div class="crisis-alert-header">
              <span class="material-symbols-outlined" style="font-size: 24px;">crisis_alert</span>
              <span>I'm concerned about your immediate safety.</span>
            </div>
            <p style="font-size: var(--font-size-sm); color: var(--text-main);">
              Please connect directly with someone who can stand with you right now. MindCare is not equipped for emergency response.
            </p>
            <div class="crisis-actions-row">
              <a href="tel:112" class="btn btn-panic btn-sm">
                <span class="material-symbols-outlined" style="font-size: 16px;">call</span>
                <span>Call Emergency Services — 112</span>
              </a>
              <button class="btn btn-secondary btn-sm" id="btn-crisis-open-panic">
                <span class="material-symbols-outlined" style="font-size: 16px;">favorite</span>
                <span>Open Panic Support</span>
              </button>
              <a href="tel:14416" class="btn btn-secondary btn-sm">
                <span>Call Tele-MANAS (14416)</span>
              </a>
            </div>
          </div>
        `;
      }

      row.innerHTML = `
        <div>
          <div class="message-bubble">${msg.text}</div>
          ${extraHtml}
          <div class="message-time" style="text-align: ${msg.sender === 'user' ? 'right' : 'left'};">${timeStr}</div>
        </div>
      `;
      container.appendChild(row);
    });

    container.scrollTop = container.scrollHeight;
  }

  renderMessages();

  // Send message
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    // Add user message
    const userMsg = {
      id: 'usr_' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };
    messages.push(userMsg);
    storageService.setChatHistory(messages);
    renderMessages();
    input.value = '';

    // Show typing indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'message-row mitra';
    typingIndicator.id = 'typing-indicator-row';
    typingIndicator.innerHTML = `
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    container.appendChild(typingIndicator);
    container.scrollTop = container.scrollHeight;

    // Simulate natural thinking delay
    await new Promise(r => setTimeout(r, 650));

    // Get response from AI service
    const response = await aiService.sendMessage(text);

    // Remove typing indicator
    const currentTyping = document.getElementById('typing-indicator-row');
    if (currentTyping) currentTyping.remove();

    const replyText = (typeof response === 'string' ? response : response?.reply) || "I am right here with you, holding space for whatever you are feeling.";
    const mitraMsg = {
      id: 'mitra_' + Date.now(),
      sender: 'mitra',
      text: replyText,
      isCrisis: Boolean(response?.isCrisis),
      autoUpdatedMood: response?.autoUpdatedMood || null,
      recommendations: response?.recommendations || null,
      autoRedirect: response?.autoRedirect || null,
      timestamp: new Date().toISOString()
    };
    messages.push(mitraMsg);
    storageService.setChatHistory(messages);
    renderMessages();

    // If explicit auto-redirect was requested, smoothly navigate after brief pause
    if (response?.autoRedirect) {
      const redir = response.autoRedirect;
      setTimeout(() => {
        if (window.location.hash === '#chat') {
          if (redir.type === 'breathe') {
            window.dispatchEvent(new CustomEvent('mindcare:navigate', {
              detail: { view: 'breathe', technique: redir.techniqueId, tab: redir.tab }
            }));
          } else if (redir.type === 'games') {
            window.dispatchEvent(new CustomEvent('mindcare:navigate', {
              detail: { view: 'games', game: redir.gameId }
            }));
          }
        }
      }, 2000);
    }
  });

  // Handle starters
  starters?.addEventListener('click', (e) => {
    const target = e.target.closest('.chip');
    if (target && target.dataset.starter) {
      input.value = target.dataset.starter;
      input.focus();
    }
  });

  // Handle click on action cards, redirect buttons, and crisis buttons
  container.addEventListener('click', (e) => {
    // 1-Click Breathing or Games navigation
    const actionEl = e.target.closest('[data-action="breathe"], [data-action="games"]');
    if (actionEl) {
      const action = actionEl.dataset.action;
      const technique = actionEl.dataset.technique;
      const tab = actionEl.dataset.tab;
      const game = actionEl.dataset.game;

      if (action === 'breathe') {
        window.dispatchEvent(new CustomEvent('mindcare:navigate', {
          detail: { view: 'breathe', technique, tab }
        }));
      } else if (action === 'games') {
        window.dispatchEvent(new CustomEvent('mindcare:navigate', {
          detail: { view: 'games', game }
        }));
      }
      return;
    }

    const updateBtn = e.target.closest('.btn-update-suggested-mood');
    if (updateBtn && updateBtn.dataset.mood) {
      const newMood = updateBtn.dataset.mood;
      moodService.setMood(newMood, 'Updated via Mitra conversation');
      updateBtn.parentElement.innerHTML = `<span style="font-size: 12px; color: var(--color-primary); font-weight: 600;">✓ Mood theme updated to ${moodService.getMood(newMood).label}</span>`;
      return;
    }

    const dismissBtn = e.target.closest('.btn-dismiss-suggested-mood');
    if (dismissBtn) {
      dismissBtn.closest('.mood-suggestion-card').remove();
      return;
    }

    const crisisPanicBtn = e.target.closest('#btn-crisis-open-panic');
    if (crisisPanicBtn) {
      window.dispatchEvent(new CustomEvent('mindcare:open_panic_modal'));
    }
  });

  // Clear chat history
  clearBtn?.addEventListener('click', () => {
    if (confirm('Clear your conversation with Mitra?')) {
      messages = [
        {
          id: 'msg-welcome',
          sender: 'mitra',
          text: "I'm right here whenever you'd like to talk again.",
          recommendations: defaultRec,
          timestamp: new Date().toISOString()
        }
      ];
      storageService.setChatHistory(messages);
      renderMessages();
    }
  });
}

