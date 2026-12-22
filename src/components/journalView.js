/**
 * MindCare - My Journal View
 * Searchable reflections with optional prompts, mood tags, custom topic tags,
 * explicit form labels, ARIA pressed states, inline feedback, and React Aria confirm dialog.
 */

import { storageService } from '../services/storageService.js';
import { moodService, MOODS } from '../services/moodService.js';
import { iconSvg } from '../services/iconService.js';

export const JOURNAL_PROMPTS = [
  'What is on your mind right now?',
  'What made today difficult, and how did you handle it?',
  'What helped or brought a moment of comfort today?',
  'What are you grateful for right now?',
  'What expectation could you set down for a little while?'
];

export const JOURNAL_TOPIC_TAGS = [
  'Gratitude',
  'Work',
  'Study',
  'Sleep',
  'Rest',
  'Relationships',
  'Boundary',
  'Small win'
];

let editingEntryId = null;
let searchQuery = '';
let filterMood = 'all';
let filterTag = 'all';

function escapeHtml(str = '') {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function getAllEntryTags(entries) {
  const set = new Set();
  entries.forEach((e) => {
    (Array.isArray(e.tags) ? e.tags : []).forEach((t) => {
      if (t) set.add(t);
    });
  });
  return [...set].sort((a, b) => a.localeCompare(b));
}

function filterEntries(entries) {
  const q = searchQuery.trim().toLowerCase();
  return entries.filter((entry) => {
    if (filterMood !== 'all' && entry.mood !== filterMood) return false;
    if (filterTag !== 'all' && !(entry.tags || []).includes(filterTag)) return false;
    if (q) {
      const hay = [
        entry.title || '',
        entry.content || '',
        entry.prompt || '',
        (entry.tags || []).join(' ')
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderEntryCards(entries, totalCount) {
  if (totalCount === 0) {
    return `
      <div class="card" style="text-align: center; padding: var(--space-xl); color: var(--text-muted);">
        ${iconSvg('history_edu', { size: 40 })}
        <div style="font-size: var(--font-size-md); font-weight: 600; color: var(--text-main); margin-top: var(--space-sm);">No journal entries yet</div>
        <div style="font-size: var(--font-size-sm); margin-top: 4px;">Pick a prompt above or write a short note whenever you feel ready.</div>
      </div>
    `;
  }

  if (entries.length === 0) {
    return `
      <div class="card" style="text-align: center; padding: var(--space-xl); color: var(--text-muted);">
        ${iconSvg('search', { size: 34 })}
        <div style="font-size: var(--font-size-md); font-weight: 600; color: var(--text-main); margin-top: var(--space-sm);">No reflections match your search</div>
        <div style="font-size: var(--font-size-sm); margin-top: 4px;">Try another keyword or clear your mood and tag filters.</div>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-clear-journal-filters" style="margin-top: var(--space-md);">
          Clear filters
        </button>
      </div>
    `;
  }

  return entries
    .map((entry) => {
      const moodObj = MOODS[entry.mood] || MOODS.calm;
      const dateStr = new Date(entry.createdAt).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      const wasUpdated = entry.updatedAt && entry.updatedAt !== entry.createdAt;
      const wordCount = (entry.content || '').trim().split(/\s+/).filter(Boolean).length;
      const tags = Array.isArray(entry.tags) ? entry.tags : [];

      return `
        <article class="card" style="display: flex; flex-direction: column; gap: var(--space-sm);" data-entry-id="${escapeHtml(entry.id)}">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-md);">
            <div>
              <div style="display: flex; align-items: center; gap: var(--space-xs); margin-bottom: 2px; flex-wrap: wrap;">
                <span class="badge" style="background: ${moodObj.colors.pillBg}; color: ${moodObj.colors.pillColor};">
                  ${iconSvg(moodObj.icon, { size: 12 })}
                  <span>${moodObj.label}</span>
                </span>
                <span style="font-size: 12px; color: var(--text-subtle);">${dateStr}${wasUpdated ? ' (edited)' : ''} • ${wordCount} word${wordCount === 1 ? '' : 's'}</span>
              </div>
              <h3 style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main); margin-top: 4px;">
                ${escapeHtml(entry.title)}
              </h3>
            </div>
            <div style="display: flex; gap: 4px;">
              <button type="button" class="btn btn-ghost btn-sm btn-edit-entry" aria-label="Edit ${escapeHtml(entry.title)}" title="Edit entry" data-id="${escapeHtml(entry.id)}">
                ${iconSvg('edit', { size: 16 })}
              </button>
              <button type="button" class="btn btn-ghost btn-sm btn-delete-entry" aria-label="Delete ${escapeHtml(entry.title)}" title="Delete entry" data-id="${escapeHtml(entry.id)}" style="color: var(--color-tertiary);">
                ${iconSvg('delete', { size: 16 })}
              </button>
            </div>
          </div>

          ${entry.prompt ? `
            <div style="font-size: 12px; color: var(--color-primary); font-style: italic; background: var(--color-primary-wash); padding: 4px 10px; border-radius: var(--radius-sm); width: fit-content;">
              Prompt: &ldquo;${escapeHtml(entry.prompt)}&rdquo;
            </div>
          ` : ''}

          <p style="font-size: var(--font-size-sm); color: var(--text-muted); line-height: 1.6; white-space: pre-wrap;">${escapeHtml(entry.content)}</p>

          ${tags.length > 0 ? `
            <div style="display: flex; flex-wrap: wrap; gap: 6px; padding-top: 4px;">
              ${tags.map(tag => `
                <button type="button" class="chip journal-filter-tag-pill" data-filter-tag="${escapeHtml(tag)}" style="font-size: 11px; padding: 3px 10px;">
                  ${iconSvg('tag', { size: 11 })}
                  <span>${escapeHtml(tag)}</span>
                </button>
              `).join('')}
            </div>
          ` : ''}
        </article>
      `;
    })
    .join('');
}

export function renderJournal() {
  const entries = storageService.getJournal();
  const currentMood = moodService.getCurrentMood();
  const allTags = getAllEntryTags(entries);
  const filtered = filterEntries(entries);

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-lg);">
      <div>
        <span class="badge badge-sage">Local Browser Storage</span>
        <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em; margin-top: 6px;">
          Journal
        </h1>
        <p style="font-size: var(--font-size-md); color: var(--text-muted);">
          Write at your own pace. Entries are stored unencrypted in this browser&apos;s local storage and are not sent to AI services.
        </p>
      </div>

      <section class="card" id="journal-editor-card" aria-labelledby="journal-editor-title">
        <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main); margin-bottom: var(--space-sm);" id="journal-editor-title">
          New reflection
        </h2>

        <div style="margin-bottom: var(--space-md);">
          <div style="font-size: 13px; font-weight: 600; color: var(--text-muted); margin-bottom: 6px;">
            Optional prompts:
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;" role="group" aria-label="Journal writing prompts">
            ${JOURNAL_PROMPTS.map(p => `
              <button type="button" class="chip journal-prompt-chip" data-prompt="${escapeHtml(p)}" aria-pressed="false" style="font-size: 12px; padding: 6px 12px; height: auto; text-align: left; border-radius: var(--radius-md); line-height: 1.35;">
                ${escapeHtml(p)}
              </button>
            `).join('')}
          </div>
        </div>

        <form id="journal-form" style="display: flex; flex-direction: column; gap: var(--space-md);">
          <div class="form-group">
            <label for="journal-title" class="form-label">Entry title</label>
            <input type="text" id="journal-title" class="form-input" placeholder="e.g., Unpacking this evening's thoughts" required />
          </div>

          <fieldset class="form-group" style="border: 0; padding: 0;">
            <legend class="form-label" style="margin-bottom: 6px;">Mood tag</legend>
            <div style="display: flex; gap: var(--space-xs); flex-wrap: wrap;" id="journal-mood-tags">
              ${Object.values(MOODS).map(m => `
                <button
                  type="button"
                  class="chip mood-tag-chip ${m.id === currentMood.id ? 'active' : ''}"
                  data-mood-id="${m.id}"
                  aria-pressed="${m.id === currentMood.id ? 'true' : 'false'}"
                >
                  ${iconSvg(m.icon, { size: 15 })}
                  <span>${m.label}</span>
                </button>
              `).join('')}
            </div>
          </fieldset>

          <fieldset class="form-group" style="border: 0; padding: 0;">
            <legend class="form-label" style="margin-bottom: 6px;">Topic tags (optional)</legend>
            <div style="display: flex; gap: var(--space-xs); flex-wrap: wrap;" id="journal-topic-tags">
              ${JOURNAL_TOPIC_TAGS.map(t => `
                <button
                  type="button"
                  class="chip topic-tag-chip"
                  data-topic="${escapeHtml(t)}"
                  aria-pressed="false"
                  style="font-size: 12px;"
                >
                  ${escapeHtml(t)}
                </button>
              `).join('')}
            </div>
            <div style="display: flex; gap: 8px; align-items: center; max-width: 360px; margin-top: 8px;">
              <label for="journal-custom-tag" class="sr-only">Add custom topic tag</label>
              <input type="text" id="journal-custom-tag" class="form-input" placeholder="Add custom tag (e.g., Therapy, Walk)" style="height: 36px; font-size: 13px;" />
              <button type="button" class="btn btn-secondary btn-sm" id="btn-add-journal-tag">
                ${iconSvg('plus', { size: 14 })}
                <span>Add</span>
              </button>
            </div>
          </fieldset>

          <div class="form-group">
            <label for="journal-content" class="form-label">Your reflection</label>
            <textarea id="journal-content" class="form-textarea" placeholder="Write freely..." style="min-height: 150px;" required></textarea>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-sm);">
            <span id="journal-feedback" role="status" aria-live="polite" style="font-size: 13px; font-weight: 600; color: var(--color-primary);"></span>
            <div style="display: flex; gap: var(--space-sm);">
              <button type="button" class="btn btn-secondary" id="btn-cancel-edit" style="display: none;">Cancel Edit</button>
              <button type="submit" class="btn btn-primary">
                ${iconSvg('save', { size: 16 })}
                <span id="btn-save-text">Save reflection</span>
              </button>
            </div>
          </div>
        </form>
      </section>

      <section style="display: flex; flex-direction: column; gap: var(--space-md);" aria-labelledby="journal-list-heading">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-xs);">
          <h2 id="journal-list-heading" style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);">
            Saved reflections (<span id="journal-visible-count">${filtered.length}</span>${filtered.length !== entries.length ? ` of ${entries.length}` : ''})
          </h2>
          <span style="font-size: 12px; color: var(--text-subtle);">Stored locally in this browser</span>
        </div>

        <!-- Search & Filter Bar -->
        ${entries.length > 0 ? `
          <div class="card" style="padding: var(--space-md); display: flex; flex-wrap: wrap; gap: var(--space-sm); align-items: end;">
            <div class="form-group" style="flex: 1 1 220px; min-width: 180px;">
              <label for="journal-search" class="form-label" style="font-size: 12px;">Search reflections</label>
              <input
                type="search"
                id="journal-search"
                class="form-input"
                value="${escapeHtml(searchQuery)}"
                placeholder="Search title, text, or tags..."
                style="height: 38px; font-size: 13px;"
              />
            </div>

            <div class="form-group" style="flex: 0 1 170px; min-width: 140px;">
              <label for="journal-filter-mood" class="form-label" style="font-size: 12px;">Mood</label>
              <select id="journal-filter-mood" class="form-input" style="height: 38px; font-size: 13px;">
                <option value="all" ${filterMood === 'all' ? 'selected' : ''}>All moods</option>
                ${Object.values(MOODS).map(m => `
                  <option value="${m.id}" ${filterMood === m.id ? 'selected' : ''}>${m.label}</option>
                `).join('')}
              </select>
            </div>

            ${allTags.length > 0 ? `
              <div class="form-group" style="flex: 0 1 170px; min-width: 140px;">
                <label for="journal-filter-tag" class="form-label" style="font-size: 12px;">Tag</label>
                <select id="journal-filter-tag" class="form-input" style="height: 38px; font-size: 13px;">
                  <option value="all" ${filterTag === 'all' ? 'selected' : ''}>All tags</option>
                  ${allTags.map(t => `
                    <option value="${escapeHtml(t)}" ${filterTag === t ? 'selected' : ''}>${escapeHtml(t)}</option>
                  `).join('')}
                </select>
              </div>
            ` : ''}

            <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-journal-search" style="height: 38px;">
              Reset
            </button>
          </div>
        ` : ''}

        <div id="journal-entries-list" style="display: flex; flex-direction: column; gap: var(--space-md);">
          ${renderEntryCards(filtered, entries.length)}
        </div>
      </section>
    </div>
  `;
}

export function initJournalHandlers() {
  const form = document.getElementById('journal-form');
  const titleInput = document.getElementById('journal-title');
  const contentInput = document.getElementById('journal-content');
  const customTagInput = document.getElementById('journal-custom-tag');
  const addTagBtn = document.getElementById('btn-add-journal-tag');
  const topicContainer = document.getElementById('journal-topic-tags');
  const cancelBtn = document.getElementById('btn-cancel-edit');
  const saveText = document.getElementById('btn-save-text');
  const feedback = document.getElementById('journal-feedback');
  const promptChips = document.querySelectorAll('.journal-prompt-chip');
  const moodTagChips = document.querySelectorAll('.mood-tag-chip');
  const listContainer = document.getElementById('journal-entries-list');
  const searchInput = document.getElementById('journal-search');
  const filterMoodSelect = document.getElementById('journal-filter-mood');
  const filterTagSelect = document.getElementById('journal-filter-tag');
  const resetSearchBtn = document.getElementById('btn-reset-journal-search');

  let selectedMoodId = moodService.getCurrentMoodId();
  let selectedPrompt = '';
  let selectedTags = new Set();

  function refreshFilteredList() {
    const entries = storageService.getJournal();
    const filtered = filterEntries(entries);
    if (listContainer) listContainer.innerHTML = renderEntryCards(filtered, entries.length);
    const countEl = document.getElementById('journal-visible-count');
    if (countEl) countEl.textContent = String(filtered.length);
  }

  function renderSelectedTopicChip(topic) {
    if (!topicContainer) return;
    const existing = [...topicContainer.querySelectorAll('.topic-tag-chip')].find(
      (btn) => btn.dataset.topic.toLowerCase() === topic.toLowerCase()
    );
    if (existing) {
      existing.classList.add('active');
      existing.setAttribute('aria-pressed', 'true');
      selectedTags.add(existing.dataset.topic);
      return;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip topic-tag-chip active';
    btn.dataset.topic = topic;
    btn.setAttribute('aria-pressed', 'true');
    btn.style.fontSize = '12px';
    btn.textContent = topic;
    topicContainer.appendChild(btn);
    selectedTags.add(topic);
  }

  topicContainer?.addEventListener('click', (e) => {
    const chip = e.target.closest('.topic-tag-chip');
    if (!chip) return;
    const topic = chip.dataset.topic;
    if (selectedTags.has(topic)) {
      selectedTags.delete(topic);
      chip.classList.remove('active');
      chip.setAttribute('aria-pressed', 'false');
    } else {
      selectedTags.add(topic);
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');
    }
  });

  function addCustomTag() {
    const val = (customTagInput?.value || '').trim();
    if (!val) return;
    renderSelectedTopicChip(val);
    customTagInput.value = '';
  }

  addTagBtn?.addEventListener('click', addCustomTag);
  customTagInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomTag();
    }
  });

  promptChips.forEach(chip => {
    chip.addEventListener('click', () => {
      promptChips.forEach(c => {
        c.classList.remove('active');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');
      selectedPrompt = chip.dataset.prompt;
      if (!titleInput.value) titleInput.value = selectedPrompt;
      contentInput.focus();
    });
  });

  moodTagChips.forEach(chip => {
    chip.addEventListener('click', () => {
      moodTagChips.forEach(c => {
        c.classList.remove('active');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');
      selectedMoodId = chip.dataset.moodId;
    });
  });

  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    refreshFilteredList();
  });

  filterMoodSelect?.addEventListener('change', () => {
    filterMood = filterMoodSelect.value;
    refreshFilteredList();
  });

  filterTagSelect?.addEventListener('change', () => {
    filterTag = filterTagSelect.value;
    refreshFilteredList();
  });

  resetSearchBtn?.addEventListener('click', () => {
    searchQuery = '';
    filterMood = 'all';
    filterTag = 'all';
    if (searchInput) searchInput.value = '';
    if (filterMoodSelect) filterMoodSelect.value = 'all';
    if (filterTagSelect) filterTagSelect.value = 'all';
    refreshFilteredList();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();
    if (!title || !content) {
      if (feedback) feedback.textContent = 'Please add both a title and reflection text.';
      return;
    }

    let entries = storageService.getJournal();
    const wasEditing = Boolean(editingEntryId);
    const tagsArr = [...selectedTags].slice(0, 10);

    if (editingEntryId) {
      entries = entries.map(entry =>
        entry.id === editingEntryId
          ? {
              ...entry,
              title,
              content,
              mood: selectedMoodId,
              prompt: selectedPrompt || entry.prompt,
              tags: tagsArr,
              updatedAt: new Date().toISOString()
            }
          : entry
      );
      editingEntryId = null;
    } else {
      entries = [
        {
          id: 'j_' + Date.now(),
          title,
          content,
          prompt: selectedPrompt,
          mood: selectedMoodId,
          tags: tagsArr,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        ...entries
      ];
    }

    const saved = storageService.setJournal(entries);
    if (!saved) {
      if (feedback) {
        feedback.style.color = 'var(--color-tertiary)';
        feedback.textContent = 'Could not save reflection to browser storage.';
      }
      return;
    }

    const mainView = document.getElementById('view-content');
    if (mainView) {
      mainView.innerHTML = renderJournal();
      initJournalHandlers();
      const nextFeedback = document.getElementById('journal-feedback');
      if (nextFeedback) nextFeedback.textContent = wasEditing ? 'Reflection updated locally.' : 'Reflection saved locally.';
    }
  });

  cancelBtn?.addEventListener('click', () => {
    editingEntryId = null;
    selectedPrompt = '';
    selectedTags.clear();
    form.reset();
    topicContainer?.querySelectorAll('.topic-tag-chip').forEach((btn) => {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    });
    cancelBtn.style.display = 'none';
    saveText.textContent = 'Save reflection';
    document.getElementById('journal-editor-title').textContent = 'New reflection';
  });

  listContainer?.addEventListener('click', (e) => {
    if (e.target.closest('#btn-clear-journal-filters')) {
      searchQuery = '';
      filterMood = 'all';
      filterTag = 'all';
      if (searchInput) searchInput.value = '';
      if (filterMoodSelect) filterMoodSelect.value = 'all';
      if (filterTagSelect) filterTagSelect.value = 'all';
      refreshFilteredList();
      return;
    }

    const tagPill = e.target.closest('.journal-filter-tag-pill');
    if (tagPill) {
      filterTag = tagPill.dataset.filterTag;
      if (filterTagSelect) filterTagSelect.value = filterTag;
      refreshFilteredList();
      return;
    }

    const editBtn = e.target.closest('.btn-edit-entry');
    if (editBtn) {
      const entry = storageService.getJournal().find(x => x.id === editBtn.dataset.id);
      if (entry) {
        editingEntryId = entry.id;
        titleInput.value = entry.title;
        contentInput.value = entry.content;
        selectedMoodId = entry.mood;
        selectedPrompt = entry.prompt || '';
        selectedTags.clear();
        topicContainer?.querySelectorAll('.topic-tag-chip').forEach((btn) => {
          btn.classList.remove('active');
          btn.setAttribute('aria-pressed', 'false');
        });
        (entry.tags || []).forEach((tag) => renderSelectedTopicChip(tag));
        moodTagChips.forEach(c => {
          const active = c.dataset.moodId === selectedMoodId;
          c.classList.toggle('active', active);
          c.setAttribute('aria-pressed', String(active));
        });
        document.getElementById('journal-editor-title').textContent = 'Edit reflection';
        saveText.textContent = 'Update reflection';
        cancelBtn.style.display = 'inline-flex';
        titleInput.focus();
      }
      return;
    }

    const deleteBtn = e.target.closest('.btn-delete-entry');
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      window.dispatchEvent(new CustomEvent('mindcare:confirm', {
        detail: {
          title: 'Delete this journal reflection?',
          description: 'This permanently removes the entry from your browser storage.',
          confirmLabel: 'Delete entry',
          destructive: true,
          onConfirm: () => {
            const entries = storageService.getJournal().filter(x => x.id !== id);
            storageService.setJournal(entries);
            const mainView = document.getElementById('view-content');
            if (mainView) {
              mainView.innerHTML = renderJournal();
              initJournalHandlers();
            }
          }
        }
      }));
    }
  });
}
