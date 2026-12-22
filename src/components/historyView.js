/**
 * MindCare - Mood History View
 * Visual emotional weather logs with strictly supportive, non-diagnostic observations.
 */

import { storageService } from '../services/storageService.js';
import { moodService, MOODS } from '../services/moodService.js';

export function renderMoodHistory() {
  const history = storageService.getMoodHistory();
  const stats = moodService.getMoodStats();

  // Categorize entries by Today, This Week, Earlier
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const oneWeekAgo = now.getTime() - 7 * 86400000;

  const todayEntries = [];
  const thisWeekEntries = [];
  const earlierEntries = [];

  history.forEach(item => {
    const time = new Date(item.timestamp).getTime();
    if (time >= startOfToday) {
      todayEntries.push(item);
    } else if (time >= oneWeekAgo) {
      thisWeekEntries.push(item);
    } else {
      earlierEntries.push(item);
    }
  });

  return `
    <div style="display: flex; flex-direction: column; gap: var(--space-xl);">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-md);">
        <div>
          <span class="badge badge-sage">Emotional Weather Logs</span>
          <h1 style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--text-main); letter-spacing: -0.02em; margin-top: 4px;">
            Mood History
          </h1>
          <p style="font-size: var(--font-size-md); color: var(--text-muted);">
            Gentle, reflective patterns of your emotional states. Designed for self-awareness without clinical labels.
          </p>
        </div>
      </div>

      <!-- Weekly Pattern Summary Cards (Non-diagnostic) -->
      <div class="card" style="display: flex; flex-direction: column; gap: var(--space-md);">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-xs);">
          <h2 style="font-size: var(--font-size-lg); font-weight: 700; color: var(--text-main);">
            Weekly Check-In Snapshot
          </h2>
          <span style="font-size: 13px; color: var(--text-muted);">
            ${stats.thisWeekCount} reflections logged this past week
          </span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: var(--space-sm);">
          ${Object.values(MOODS).map(m => {
            const count = stats.counts[m.id] || 0;
            return `
              <div style="padding: var(--space-md) var(--space-sm); background: var(--bg-surface-low); border-radius: var(--radius-lg); border: 1px solid var(--border-light); text-align: center;">
                <div style="width: 32px; height: 32px; margin: 0 auto; border-radius: 50%; background: ${m.colors.pillBg}; color: ${m.colors.pillColor}; display: flex; align-items: center; justify-content: center;">
                  <span class="material-symbols-outlined" style="font-size: 18px;">${m.icon}</span>
                </div>
                <div style="font-size: var(--font-size-xl); font-weight: 800; color: var(--text-main); margin-top: 6px;">${count}</div>
                <div style="font-size: 12px; color: var(--text-muted);">${m.label}</div>
              </div>
            `;
          }).join('')}
        </div>

        <div style="padding: var(--space-sm) var(--space-md); background: var(--color-primary-wash); border-radius: var(--radius-md); font-size: 13px; color: var(--color-primary);">
          <strong>Mindful Observation:</strong> Recognizing shifting moods is a sign of healthy emotional awareness. No single mood defines your journey.
        </div>
      </div>

      <!-- Timeline Entries -->
      <div style="display: flex; flex-direction: column; gap: var(--space-lg);">
        ${renderTimelineGroup('Today', todayEntries)}
        ${renderTimelineGroup('This Week', thisWeekEntries)}
        ${renderTimelineGroup('Earlier Entries', earlierEntries)}
      </div>

      <!-- Non-diagnostic disclaimer -->
      <div class="disclaimer-banner">
        <span class="material-symbols-outlined">info</span>
        <span>
          <strong>Ethical Note:</strong> Mood history tracks personal self-reported check-ins. MindCare will never suggest psychiatric diagnoses or classify you under clinical disorders based on your check-ins.
        </span>
      </div>
    </div>
  `;
}

function renderTimelineGroup(title, entries) {
  if (entries.length === 0) return '';

  return `
    <div>
      <h3 style="font-size: var(--font-size-md); font-weight: 700; color: var(--text-main); margin-bottom: var(--space-sm);">
        ${title} (${entries.length})
      </h3>
      <div style="display: flex; flex-direction: column; gap: var(--space-xs);">
        ${entries.map(item => {
          const m = MOODS[item.mood] || MOODS.calm;
          const timeStr = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const dateStr = new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
          return `
            <div class="card" style="padding: var(--space-md); display: flex; align-items: center; justify-content: space-between; gap: var(--space-md); flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: var(--space-md);">
                <div style="width: 40px; height: 40px; border-radius: var(--radius-full); background: ${m.colors.pillBg}; color: ${m.colors.pillColor}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <span class="material-symbols-outlined" style="font-size: 20px;">${m.icon}</span>
                </div>
                <div>
                  <div style="display: flex; align-items: center; gap: var(--space-xs);">
                    <span style="font-size: var(--font-size-sm); font-weight: 700; color: var(--text-main);">${m.label}</span>
                    <span style="font-size: 11px; color: var(--text-subtle);">• ${dateStr} at ${timeStr}</span>
                  </div>
                  <div style="font-size: 13px; color: var(--text-muted); margin-top: 2px;">
                    ${item.note ? `"${item.note}"` : m.message}
                  </div>
                </div>
              </div>
              <span class="badge" style="background: ${m.colors.pillBg}; color: ${m.colors.pillColor};">Logged</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function initHistoryHandlers() {
  // Read-only timeline display with clean reactivity
}
