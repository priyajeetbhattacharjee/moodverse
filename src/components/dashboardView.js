/**
 * MindCare - Dashboard View
 * Modern biophilic wellness dashboard based on Stitch Serene Sanctuary design.
 */

import { moodService } from '../services/moodService.js';
import { storageService } from '../services/storageService.js';

export function renderDashboard() {
  const user = storageService.getUser();
  const currentMood = moodService.getCurrentMood();
  const allMoods = moodService.getAllMoods();

  // Determine time-appropriate greeting
  const hour = new Date().getHours();
  let timeGreeting = 'Good morning';
  if (hour >= 12 && hour < 17) timeGreeting = 'Good afternoon';
  else if (hour >= 17) timeGreeting = 'Good evening';

  const name = user?.preferredName || 'Friend';

  return `
    <!-- Top Greeting Hero -->
    <section class="dashboard-hero">
      <div class="hero-glow-1"></div>
      <div class="hero-top-row">
        <div>
          <div class="hero-greeting-badge">
            <span class="material-symbols-outlined" style="font-size: 16px;">nest_heat_link</span>
            <span>MindCare Sanctuary • Today</span>
          </div>
          <h1 class="hero-title">${timeGreeting}, ${name}.</h1>
          <p class="hero-subtitle">
            Take a deep, gentle breath. You are safe, you are grounded, and this space is yours to take one moment at a time.
          </p>
        </div>

        <!-- Mindful Streak Indicator -->
        <div style="display: flex; gap: var(--space-sm); align-items: center;">
          <div class="card" style="padding: 0.6rem 1rem; display: flex; align-items: center; gap: var(--space-sm);">
            <div style="width: 36px; height: 36px; border-radius: 50%; background: var(--color-primary-wash); display: flex; align-items: center; justify-content: center; color: var(--color-primary);">
              <span class="material-symbols-outlined" style="font-size: 20px;">spa</span>
            </div>
            <div>
              <div style="font-size: 13px; font-weight: 700; color: var(--text-main);">Daily Presence</div>
              <div style="font-size: 11px; color: var(--text-muted);">Self-Care Active</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Current Mood Status -->
      <div class="current-mood-status-card">
        <div class="current-mood-left">
          <div class="current-mood-icon">
            <span class="material-symbols-outlined">${currentMood.icon}</span>
          </div>
          <div>
            <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-primary);">
              Current Baseline • ${currentMood.label}
            </div>
            <div style="font-size: 14px; color: var(--text-muted); margin-top: 2px;">
              "${currentMood.message}"
            </div>
          </div>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-open-mood-modal">
          <span class="material-symbols-outlined" style="font-size: 16px;">tune</span>
          <span>Update Mood</span>
        </button>
      </div>
    </section>

    <!-- Emotional Weather Check-In Section -->
    <section class="card" style="display: flex; flex-direction: column; gap: var(--space-md);">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-xs);">
        <div>
          <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);">
            How are you feeling right now?
          </h2>
          <p style="font-size: var(--font-size-sm); color: var(--text-muted);">
            Tap your current state. The environment and recommendations will adapt gently.
          </p>
        </div>
        <span class="badge badge-sage">Adaptive Space</span>
      </div>

      <div class="mood-grid">
        ${allMoods.map(m => `
          <button class="mood-btn ${m.id === currentMood.id ? 'selected' : ''}" data-mood-id="${m.id}" type="button">
            <div class="mood-btn-icon">
              <span class="material-symbols-outlined">${m.icon}</span>
            </div>
            <span class="mood-btn-label">${m.label}</span>
            <span style="font-size: 10px; color: var(--text-subtle);">${m.sublabel.split('&')[0]}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <!-- Prominent Panic Support Banner (Low Friction, High Empathy) -->
    <section class="card" style="border: 1.5px solid rgba(217, 119, 127, 0.35); background: linear-gradient(135deg, var(--bg-surface) 0%, var(--color-tertiary-wash) 100%);">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-lg); flex-wrap: wrap;">
        <div style="display: flex; align-items: flex-start; gap: var(--space-md); max-width: 650px;">
          <div style="width: 44px; height: 44px; border-radius: 50%; background: var(--color-tertiary-container); color: var(--color-tertiary); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <span class="material-symbols-outlined" style="font-size: 24px;">ring_volume</span>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: var(--space-xs);">
              <h3 style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main);">
                Feeling sudden panic or intense distress?
              </h3>
              <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--color-tertiary-accent); display: inline-block;"></span>
            </div>
            <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 4px;">
              You are physically safe. One click allows you to attach your location and contact your trusted support circle via Call, SMS, or WhatsApp.
            </p>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: var(--space-xs); flex-wrap: wrap;">
          <button class="btn btn-panic" id="btn-dashboard-panic">
            <span class="material-symbols-outlined" style="font-size: 18px;">favorite</span>
            <span>Open Panic Support</span>
          </button>
          <button class="btn btn-secondary" id="btn-quick-grounding">
            <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-primary);">self_improvement</span>
            <span>60s Grounding</span>
          </button>
        </div>
      </div>
      <div style="margin-top: var(--space-md); padding-top: var(--space-sm); border-top: 1px solid rgba(217, 119, 127, 0.15); display: flex; gap: var(--space-md); flex-wrap: wrap; font-size: 12px; color: var(--text-muted);">
        <span style="display: flex; align-items: center; gap: 4px;"><span class="material-symbols-outlined" style="font-size: 14px; color: var(--color-primary);">shield</span> No siren or public alerts</span>
        <span style="display: flex; align-items: center; gap: 4px;"><span class="material-symbols-outlined" style="font-size: 14px; color: var(--color-primary);">location_on</span> Location shared only with permission</span>
        <span style="display: flex; align-items: center; gap: 4px;"><span class="material-symbols-outlined" style="font-size: 14px; color: var(--color-tertiary);">call</span> Emergency 112 India ready</span>
      </div>
    </section>

    <!-- Recommended For You (Dynamically Adapted by Mood) -->
    <section>
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-md);">
        <div>
          <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);">
            Recommended For You
          </h2>
          <p style="font-size: var(--font-size-sm); color: var(--text-muted);">
            Chosen gently to support your current <strong style="color: var(--color-primary);">${currentMood.label}</strong> baseline.
          </p>
        </div>
        <span class="badge badge-sage">Personalized</span>
      </div>

      <div class="actions-grid">
        <!-- 1. Recommended Breathing -->
        <div class="action-card" id="card-rec-breathing" data-action="breathe" data-technique="${currentMood.recommendedBreathing.id}">
          <div>
            <div class="action-card-top">
              <div class="action-card-icon">
                <span class="material-symbols-outlined">air</span>
              </div>
              <span class="badge badge-sage">${currentMood.recommendedBreathing.duration}</span>
            </div>
            <div class="action-card-title">${currentMood.recommendedBreathing.name}</div>
            <div class="action-card-desc">${currentMood.recommendedBreathing.benefit}</div>
          </div>
          <div class="action-card-meta">
            <span>Start Breathing</span>
            <span class="material-symbols-outlined" style="font-size: 16px;">arrow_forward</span>
          </div>
        </div>

        <!-- 2. Recommended Calming Game/Activity -->
        <div class="action-card" id="card-rec-activity" data-action="games" data-game="${currentMood.recommendedActivity.id}">
          <div>
            <div class="action-card-top">
              <div class="action-card-icon" style="background: var(--color-secondary-wash); color: var(--color-secondary);">
                <span class="material-symbols-outlined">sports_esports</span>
              </div>
              <span class="badge badge-lavender">${currentMood.recommendedActivity.type}</span>
            </div>
            <div class="action-card-title">${currentMood.recommendedActivity.name}</div>
            <div class="action-card-desc">${currentMood.recommendedActivity.desc}</div>
          </div>
          <div class="action-card-meta" style="color: var(--color-secondary);">
            <span>Open Activity</span>
            <span class="material-symbols-outlined" style="font-size: 16px;">arrow_forward</span>
          </div>
        </div>

        <!-- 3. Talk to Mitra AI Prompt -->
        <div class="action-card" id="card-rec-mitra" data-action="chat">
          <div>
            <div class="action-card-top">
              <div class="action-card-icon">
                <span class="material-symbols-outlined">chat_bubble</span>
              </div>
              <span class="badge badge-sage">AI Companion</span>
            </div>
            <div class="action-card-title">Talk to Mitra</div>
            <div class="action-card-desc">"A quiet place to express what's on your mind without judgment."</div>
          </div>
          <div class="action-card-meta">
            <span>Open Conversation</span>
            <span class="material-symbols-outlined" style="font-size: 16px;">arrow_forward</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Quick Actions Navigation Hub -->
    <section>
      <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main); margin-bottom: var(--space-md);">
        Wellness Toolkit
      </h2>

      <div class="actions-grid">
        <div class="action-card" data-action="breathe">
          <div>
            <div class="action-card-top">
              <div class="action-card-icon"><span class="material-symbols-outlined">air</span></div>
              <span class="badge badge-sage">4 Techniques</span>
            </div>
            <div class="action-card-title">Breathing Exercises</div>
            <div class="action-card-desc">Box Breathing, 4-7-8, Coherent, and Physiological Sigh with guided visual pacing.</div>
          </div>
          <div class="action-card-meta"><span>Explore</span><span class="material-symbols-outlined" style="font-size: 16px;">arrow_forward</span></div>
        </div>

        <div class="action-card" data-action="games">
          <div>
            <div class="action-card-top">
              <div class="action-card-icon" style="background: var(--color-secondary-wash); color: var(--color-secondary);"><span class="material-symbols-outlined">nature</span></div>
              <span class="badge badge-lavender">5 Activities</span>
            </div>
            <div class="action-card-title">Calming Zen Games</div>
            <div class="action-card-desc">Bubble Pop, Zen Sand Garden, Ripple Pond, Colour Flow, and Focus Dot.</div>
          </div>
          <div class="action-card-meta" style="color: var(--color-secondary);"><span>Play</span><span class="material-symbols-outlined" style="font-size: 16px;">arrow_forward</span></div>
        </div>

        <div class="action-card" data-action="journal">
          <div>
            <div class="action-card-top">
              <div class="action-card-icon"><span class="material-symbols-outlined">edit_note</span></div>
              <span class="badge badge-sage">Reflect</span>
            </div>
            <div class="action-card-title">My Journal</div>
            <div class="action-card-desc">Express daily thoughts, work through difficulties, and record gratitude.</div>
          </div>
          <div class="action-card-meta"><span>Write</span><span class="material-symbols-outlined" style="font-size: 16px;">arrow_forward</span></div>
        </div>

        <div class="action-card" data-action="history">
          <div>
            <div class="action-card-top">
              <div class="action-card-icon"><span class="material-symbols-outlined">timeline</span></div>
              <span class="badge badge-sage">Insight</span>
            </div>
            <div class="action-card-title">Mood History</div>
            <div class="action-card-desc">Reflective review of how your emotional weather shifted over the past week.</div>
          </div>
          <div class="action-card-meta"><span>View</span><span class="material-symbols-outlined" style="font-size: 16px;">arrow_forward</span></div>
        </div>
      </div>
    </section>

    <!-- India Emergency Resources Quick Strip -->
    <section class="card" style="background: var(--bg-surface-low);">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-sm); flex-wrap: wrap; gap: var(--space-xs);">
        <div style="display: flex; align-items: center; gap: var(--space-xs);">
          <span class="material-symbols-outlined" style="color: var(--color-tertiary); font-size: 20px;">local_police</span>
          <span style="font-size: var(--font-size-sm); font-weight: 700; color: var(--text-main);">India Emergency & Crisis Resources</span>
        </div>
        <span style="font-size: 11px; color: var(--text-subtle);">Verified National Toll-Free Support</span>
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: var(--space-md); margin-top: var(--space-xs);">
        <div style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface); border-radius: var(--radius-md); border: 1px solid var(--border-light); display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: 11px; color: var(--text-muted); text-transform: uppercase;">Unified National Emergency</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--color-tertiary);">Dial 112</div>
          </div>
          <a href="tel:112" class="btn btn-secondary btn-sm" style="color: var(--color-tertiary);">Call Now</a>
        </div>
        <div style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface); border-radius: var(--radius-md); border: 1px solid var(--border-light); display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: 11px; color: var(--text-muted); text-transform: uppercase;">Tele-MANAS (Mental Health)</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--color-primary);">14416</div>
          </div>
          <a href="tel:14416" class="btn btn-secondary btn-sm" style="color: var(--color-primary);">Call Toll-Free</a>
        </div>
      </div>
    </section>

    <!-- Ethical Disclaimer Banner -->
    <div class="disclaimer-banner">
      <span class="material-symbols-outlined">health_and_safety</span>
      <span>
        <strong>MindCare is a self-care and emotional wellness tool.</strong> It does not diagnose, treat, or replace professional medical care, psychotherapy, or clinical psychiatric advice. If you or someone you know is in immediate crisis, please connect with a trusted person or contact emergency services at 112.
      </span>
    </div>
  `;
}
