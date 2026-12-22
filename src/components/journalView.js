/**
 * MindCare - My Journal View
 * Thought expression, prompt-assisted reflection, and mood-tagged entries.
 */

import { storageService } from '../services/storageService.js';
import { moodService, MOODS } from '../services/moodService.js';

export const JOURNAL_PROMPTS = [
  'What is on your mind right now?',
  'What made today difficult, and how did you navigate it?',
  'What helped you or brought comfort today?',
  'What are you genuinely grateful for in this moment?',
  'What expectation would you like to give yourself permission to let go of?'
];

let editingEntryId = null;

export function renderJournal() {
  const entries = storageService.getJournal();
  const currentMood = moodService.getCurrentMood();

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-xl);">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-md);">
        <div>
          <span class="badge badge-sage">Personal Sanctuary</span>
          <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em; margin-top: 4px;">
            My Journal
          </h1>
          <p style="font-size: var(--font-size-md); color: var(--text-muted);">
            A safe, non-judgmental space to unload heavy thoughts and reflect on gentle moments.
          </p>
        </div>
      </div>

      <!-- Editor Card -->
      <div class="card" id="journal-editor-card">
        <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main); margin-bottom: var(--space-sm);" id="journal-editor-title">
          Write a New Reflection
        </h2>

        <!-- Prompt Selector Chips -->
        <div style="margin-bottom: var(--space-md);">
          <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 6px;">
            Select a gentle prompt to get started:
          </div>
          <div style="display: flex; gap: var(--space-xs); overflow-x: auto; padding-bottom: 6px;">
            ${JOURNAL_PROMPTS.map((p, i) => `
              <button class="chip journal-prompt-chip" data-prompt="${p}" style="font-size: 12px;">
                ${p}
              </button>
            `).join('')}
          </div>
        </div>

        <form id="journal-form" style="display: flex; flex-direction: column; gap: var(--space-md);">
          <div class="form-group">
            <label class="form-label">Entry Title</label>
            <input type="text" id="journal-title" class="form-input" placeholder="e.g. Unpacking this evening's thoughts" required />
          </div>

          <div class="form-group">
            <label class="form-label">Emotional Tone / Mood Tag</label>
            <div style="display: flex; gap: var(--space-xs); flex-wrap: wrap;" id="journal-mood-tags">
              ${Object.values(MOODS).map(m => `
                <button type="button" class="chip mood-tag-chip ${m.id === currentMood.id ? 'active' : ''}" data-mood-id="${m.id}">
                  <span class="material-symbols-outlined" style="font-size: 16px;">${m.icon}</span>
                  <span>${m.label}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Your Reflection</label>
            <textarea id="journal-content" class="form-textarea" placeholder="Pour out your feelings freely. Everything stays strictly on your local browser." style="min-height: 180px;" required></textarea>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: var(--space-sm);">
            <button type="button" class="btn btn-secondary" id="btn-cancel-edit" style="display: none;">Cancel Edit</button>
            <button type="submit" class="btn btn-primary">
              <span class="material-symbols-outlined" style="font-size: 18px;">save</span>
              <span id="btn-save-text">Save Reflection</span>
            </button>
          </div>
        </form>
      </div>

      <!-- Past Journal Entries List -->
      <div style="display: flex; flex-direction: column; gap: var(--space-md);">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);">
            Previous Reflections (${entries.length})
          </h2>
          <span style="font-size: 12px; color: var(--text-subtle);">Stored locally on device</span>
        </div>

        <div id="journal-entries-list" style="display: flex; flex-direction: column; gap: var(--space-md);">
          ${entries.length === 0 ? `
            <div class="card" style="text-align: center; padding: var(--space-2xl); color: var(--text-muted);">
              <span class="material-symbols-outlined" style="font-size: 48px; color: var(--color-primary); opacity: 0.5;">history_edu</span>
              <div style="font-size: var(--font-size-md); font-weight: 600; margin-top: var(--space-sm);">Your journal is quiet</div>
              <div style="font-size: var(--font-size-sm); margin-top: 4px;">Choose a prompt above and record your first reflection whenever you feel ready.</div>
            </div>
          ` : entries.map(entry => {
            const moodObj = MOODS[entry.mood] || MOODS.calm;
            const dateStr = new Date(entry.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
            return `
              <div class="card" style="display: flex; flex-direction: column; gap: var(--space-sm);" data-entry-id="${entry.id}">
                <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-md);">
                  <div>
                    <div style="display: flex; align-items: center; gap: var(--space-xs); margin-bottom: 2px;">
                      <span class="badge" style="background: ${moodObj.colors.pillBg}; color: ${moodObj.colors.pillColor};">
                        <span class="material-symbols-outlined" style="font-size: 12px;">${moodObj.icon}</span>
                        ${moodObj.label}
                      </span>
                      <span style="font-size: 12px; color: var(--text-subtle);">${dateStr}</span>
                    </div>
                    <h3 style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main); margin-top: 4px;">
                      ${entry.title}
                    </h3>
                  </div>
                  <div style="display: flex; gap: 4px;">
                    <button class="btn btn-ghost btn-sm btn-edit-entry" title="Edit Entry" data-id="${entry.id}">
                      <span class="material-symbols-outlined" style="font-size: 16px;">edit</span>
                    </button>
                    <button class="btn btn-ghost btn-sm btn-delete-entry" title="Delete Entry" data-id="${entry.id}" style="color: var(--color-tertiary);">
                      <span class="material-symbols-outlined" style="font-size: 16px;">delete</span>
                    </button>
                  </div>
                </div>

                ${entry.prompt ? `
                  <div style="font-size: 12px; color: var(--color-primary); font-style: italic; background: var(--color-primary-wash); padding: 4px 10px; border-radius: var(--radius-sm); width: fit-content;">
                    Prompt: "${entry.prompt}"
                  </div>
                ` : ''}

                <p style="font-size: var(--font-size-sm); color: var(--text-muted); line-height: 1.6; white-space: pre-wrap;">
                  ${entry.content}
                </p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

export function initJournalHandlers() {
  const form = document.getElementById('journal-form');
  const titleInput = document.getElementById('journal-title');
  const contentInput = document.getElementById('journal-content');
  const cancelBtn = document.getElementById('btn-cancel-edit');
  const saveText = document.getElementById('btn-save-text');
  const promptChips = document.querySelectorAll('.journal-prompt-chip');
  const moodTagChips = document.querySelectorAll('.mood-tag-chip');
  const listContainer = document.getElementById('journal-entries-list');

  let selectedMoodId = moodService.getCurrentMoodId();
  let selectedPrompt = '';

  promptChips.forEach(chip => {
    chip.addEventListener('click', () => {
      promptChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      selectedPrompt = chip.dataset.prompt;
      if (!titleInput.value) {
        titleInput.value = selectedPrompt;
      }
      contentInput.focus();
    });
  });

  moodTagChips.forEach(chip => {
    chip.addEventListener('click', () => {
      moodTagChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      selectedMoodId = chip.dataset.moodId;
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();
    if (!title || !content) return;

    let entries = storageService.getJournal();

    if (editingEntryId) {
      entries = entries.map(entry => {
        if (entry.id === editingEntryId) {
          return {
            ...entry,
            title,
            content,
            mood: selectedMoodId,
            prompt: selectedPrompt || entry.prompt,
            updatedAt: new Date().toISOString()
          };
        }
        return entry;
      });
      editingEntryId = null;
    } else {
      const newEntry = {
        id: 'j_' + Date.now(),
        title,
        content,
        prompt: selectedPrompt,
        mood: selectedMoodId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      entries = [newEntry, ...entries];
    }

    storageService.setJournal(entries);

    // Reset form
    form.reset();
    selectedPrompt = '';
    promptChips.forEach(c => c.classList.remove('active'));
    cancelBtn.style.display = 'none';
    saveText.textContent = 'Save Reflection';
    document.getElementById('journal-editor-title').textContent = 'Write a New Reflection';

    // Re-render
    const mainView = document.getElementById('view-content');
    if (mainView) {
      mainView.innerHTML = renderJournal();
      initJournalHandlers();
    }
  });

  cancelBtn?.addEventListener('click', () => {
    editingEntryId = null;
    form.reset();
    cancelBtn.style.display = 'none';
    saveText.textContent = 'Save Reflection';
    document.getElementById('journal-editor-title').textContent = 'Write a New Reflection';
  });

  listContainer?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.btn-edit-entry');
    if (editBtn) {
      const id = editBtn.dataset.id;
      const entries = storageService.getJournal();
      const entry = entries.find(x => x.id === id);
      if (entry) {
        editingEntryId = id;
        titleInput.value = entry.title;
        contentInput.value = entry.content;
        selectedMoodId = entry.mood;
        selectedPrompt = entry.prompt || '';

        moodTagChips.forEach(c => c.classList.toggle('active', c.dataset.moodId === selectedMoodId));
        document.getElementById('journal-editor-title').textContent = 'Editing Reflection';
        saveText.textContent = 'Update Reflection';
        cancelBtn.style.display = 'inline-flex';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const deleteBtn = e.target.closest('.btn-delete-entry');
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      if (confirm('Delete this journal reflection?')) {
        let entries = storageService.getJournal();
        entries = entries.filter(x => x.id !== id);
        storageService.setJournal(entries);

        const mainView = document.getElementById('view-content');
        if (mainView) {
          mainView.innerHTML = renderJournal();
          initJournalHandlers();
        }
      }
    }
  });
}
