/**
 * MindCare - Onboarding Modal Wizard (4 Steps)
 * Welcomes user, gathers self-care goals, explains Support Circle, and clarifies privacy.
 */

import { storageService } from '../services/storageService.js';
import { panicService } from '../services/panicService.js';

const ONBOARDING_TOPICS = [
  { id: 'stress', label: 'Stress Management', icon: 'compress' },
  { id: 'anxiety', label: 'Easing Anxiety', icon: 'air' },
  { id: 'mood', label: 'Mood Tracking', icon: 'timeline' },
  { id: 'sleep', label: 'Restful Sleep', icon: 'bedtime' },
  { id: 'overthinking', label: 'Quiet Overthinking', icon: 'psychology' },
  { id: 'focus', label: 'Mindful Focus', icon: 'center_focus_strong' },
  { id: 'overwhelmed', label: 'Overcoming Overwhelm', icon: 'cyclone' },
  { id: 'wellbeing', label: 'General Wellbeing', icon: 'spa' }
];

let currentStep = 1;
let selectedTopics = ['stress', 'anxiety', 'sleep'];

export function renderOnboardingModal() {
  const onboardingState = storageService.getOnboarding();
  const isActive = !onboardingState.completed;

  return `
    <div class="modal-overlay ${isActive ? 'active' : ''}" id="onboarding-modal-overlay">
      <div class="modal-content" style="max-width: 580px;">
        <!-- Modal Header -->
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: var(--space-xs);">
            <span class="badge badge-sage">Step ${currentStep} of 4</span>
            <span style="font-size: 13px; font-weight: 600; color: var(--text-muted);" id="onboarding-step-indicator">Sanctuary Setup</span>
          </div>
          <button class="modal-close-btn" id="btn-skip-onboarding" title="Skip to Dashboard">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <!-- Step 1: Welcome -->
        <div class="modal-body onboarding-step" id="onboarding-step-1" style="${currentStep === 1 ? 'display: flex;' : 'display: none;'}">
          <div style="text-align: center; padding: var(--space-md) 0;">
            <div style="width: 64px; height: 64px; border-radius: 50%; background: var(--color-primary-wash); color: var(--color-primary); display: flex; align-items: center; justify-content: center; margin: 0 auto; font-size: 32px;">
              <span class="material-symbols-outlined">spa</span>
            </div>
            <h2 style="font-size: var(--font-size-2xl); font-weight: 800; color: var(--text-main); margin-top: var(--space-md); letter-spacing: -0.02em;">
              Welcome to MindCare
            </h2>
            <p style="font-size: var(--font-size-md); color: var(--color-primary); font-weight: 600; margin-top: 2px;">
              Your space to breathe, reflect, and feel supported.
            </p>
            <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: var(--space-sm); max-width: 440px; margin-left: auto; margin-right: auto; line-height: 1.6;">
              MindCare was designed with gentle pacing for users across India. Whether you're feeling anxious, overwhelmed with studies, or simply seeking quiet ground, this sanctuary is yours.
            </p>
          </div>
        </div>

        <!-- Step 2: Goals -->
        <div class="modal-body onboarding-step" id="onboarding-step-2" style="${currentStep === 2 ? 'display: flex;' : 'display: none;'}">
          <div>
            <h2 style="font-size: var(--font-size-xl); font-weight: 700; color: var(--text-main);">
              What would you like help with?
            </h2>
            <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 2px;">
              Select all that apply. We'll tailor your daily exercises and Mitra companion conversations.
            </p>
          </div>

          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-xs); margin-top: var(--space-xs);">
            ${ONBOARDING_TOPICS.map(topic => `
              <button type="button" class="chip onboarding-topic-chip ${selectedTopics.includes(topic.id) ? 'active' : ''}" data-topic-id="${topic.id}" style="justify-content: flex-start; padding: 10px 14px;">
                <span class="material-symbols-outlined" style="font-size: 18px;">${topic.icon}</span>
                <span>${topic.label}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Step 3: Support Circle -->
        <div class="modal-body onboarding-step" id="onboarding-step-3" style="${currentStep === 3 ? 'display: flex;' : 'display: none;'}">
          <div style="display: flex; align-items: flex-start; gap: var(--space-md);">
            <div style="width: 48px; height: 48px; border-radius: 50%; background: var(--color-tertiary-wash); color: var(--color-tertiary); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 24px;">
              <span class="material-symbols-outlined">favorite</span>
            </div>
            <div>
              <h2 style="font-size: var(--font-size-xl); font-weight: 700; color: var(--text-main);">
                Your Support Circle
              </h2>
              <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 4px; line-height: 1.5;">
                During intense panic or distress, reaching out to someone you trust can instantly break the cycle of fear. You can store close family, friends, or counsellors whose numbers can be reached in 1-click.
              </p>
            </div>
          </div>

          <div style="padding: var(--space-md); background: var(--bg-surface-low); border-radius: var(--radius-lg); border: 1px solid var(--border-light);">
            <div style="font-size: 13px; font-weight: 700; color: var(--text-main); margin-bottom: var(--space-xs);">Quick add your first primary contact:</div>
            <div style="display: flex; flex-direction: column; gap: var(--space-xs);">
              <input type="text" id="ob-contact-name" class="form-input" placeholder="Name (e.g. Mom, Rahul, Sister)" />
              <input type="tel" id="ob-contact-phone" class="form-input" placeholder="Phone Number (e.g. +91 9876543210)" />
            </div>
            <div style="font-size: 11px; color: var(--text-subtle); margin-top: 6px;">You can also add more contacts later from the Support Circle tab.</div>
          </div>
        </div>

        <!-- Step 4: Privacy & Local Storage -->
        <div class="modal-body onboarding-step" id="onboarding-step-4" style="${currentStep === 4 ? 'display: flex;' : 'display: none;'}">
          <div style="display: flex; align-items: flex-start; gap: var(--space-md);">
            <div style="width: 48px; height: 48px; border-radius: 50%; background: var(--color-primary-wash); color: var(--color-primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 24px;">
              <span class="material-symbols-outlined">lock</span>
            </div>
            <div>
              <h2 style="font-size: var(--font-size-xl); font-weight: 700; color: var(--text-main);">
                Your Privacy & Data
              </h2>
              <p style="font-size: var(--font-size-sm); color: var(--text-muted); margin-top: 4px; line-height: 1.5;">
                We believe emotional health data belongs only to you.
              </p>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: var(--space-sm); padding: var(--space-md); background: var(--bg-surface-low); border-radius: var(--radius-lg);">
            <div style="display: flex; align-items: flex-start; gap: var(--space-xs); font-size: 13px;">
              <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-primary);">check_circle</span>
              <span><strong>Device-Only Storage:</strong> For this prototype, all your journal entries, chats, and contacts remain on this device's browser memory.</span>
            </div>
            <div style="display: flex; align-items: flex-start; gap: var(--space-xs); font-size: 13px;">
              <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-primary);">check_circle</span>
              <span><strong>No Secret Tracking:</strong> We never track background location or sell personal conversations.</span>
            </div>
            <div style="display: flex; align-items: flex-start; gap: var(--space-xs); font-size: 13px;">
              <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-primary);">check_circle</span>
              <span><strong>Non-Medical Tool:</strong> MindCare does not diagnose illness. Professional clinical help is always encouraged when needed.</span>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" id="btn-ob-prev" style="${currentStep > 1 ? 'display: inline-flex;' : 'display: none;'}">
            Back
          </button>
          <button type="button" class="btn btn-primary" id="btn-ob-next">
            <span>${currentStep === 4 ? 'Enter Sanctuary' : 'Continue'}</span>
            <span class="material-symbols-outlined" style="font-size: 16px;">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

export function initOnboardingHandlers() {
  const overlay = document.getElementById('onboarding-modal-overlay');
  const skipBtn = document.getElementById('btn-skip-onboarding');
  const prevBtn = document.getElementById('btn-ob-prev');
  const nextBtn = document.getElementById('btn-ob-next');
  const topicChips = document.querySelectorAll('.onboarding-topic-chip');

  function updateStepsUI() {
    for (let i = 1; i <= 4; i++) {
      const stepEl = document.getElementById(`onboarding-step-${i}`);
      if (stepEl) {
        stepEl.style.display = i === currentStep ? 'flex' : 'none';
      }
    }

    const badge = overlay?.querySelector('.badge');
    if (badge) badge.textContent = `Step ${currentStep} of 4`;

    if (prevBtn) prevBtn.style.display = currentStep > 1 ? 'inline-flex' : 'none';
    if (nextBtn) {
      nextBtn.querySelector('span').textContent = currentStep === 4 ? 'Enter Sanctuary' : 'Continue';
    }
  }

  function finishOnboarding() {
    // Check if user filled in quick contact on step 3
    const nameInput = document.getElementById('ob-contact-name');
    const phoneInput = document.getElementById('ob-contact-phone');
    if (nameInput && phoneInput && nameInput.value.trim() && phoneInput.value.trim()) {
      panicService.addContact({
        name: nameInput.value.trim(),
        phone: phoneInput.value.trim(),
        relationship: 'Primary Contact',
        isPrimary: true
      });
    }

    storageService.setOnboarding({
      completed: true,
      topics: selectedTopics
    });
    overlay?.classList.remove('active');
  }

  topicChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const id = chip.dataset.topicId;
      if (selectedTopics.includes(id)) {
        selectedTopics = selectedTopics.filter(x => x !== id);
        chip.classList.remove('active');
      } else {
        selectedTopics.push(id);
        chip.classList.add('active');
      }
    });
  });

  skipBtn?.addEventListener('click', finishOnboarding);

  prevBtn?.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      updateStepsUI();
    }
  });

  nextBtn?.addEventListener('click', () => {
    if (currentStep < 4) {
      currentStep++;
      updateStepsUI();
    } else {
      finishOnboarding();
    }
  });
}
