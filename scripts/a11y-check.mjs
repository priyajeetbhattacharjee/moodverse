/**
 * MindCare - Repeatable axe-core Accessibility Audit
 *
 * Uses the container's global `playwright-cli` binary plus the project's
 * `axe-core` dependency (exposed on `window.__runAxeAudit` in Vite dev mode).
 *
 * Run: npm run test:a11y
 */
import { execFileSync } from 'node:child_process';

const APP_URL = process.env.A11Y_URL || 'http://localhost:3000';
const VIEWS = ['signup', 'dashboard', 'history', 'breathe', 'journal', 'games', 'chat', 'contacts', 'settings'];
const MODALS = [
  { name: 'panic-modal', event: 'mindcare:open_panic_modal' },
  { name: 'onboarding-modal', event: 'mindcare:open_onboarding' },
  { name: 'quick-mood-modal', event: 'mindcare:open_mood_modal' }
];

function cli(args) {
  return execFileSync('playwright-cli', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function parseEvalJson(output) {
  const match = output.match(/### Result\s+([\s\S]*?)(?:\n### |\s*$)/);
  if (!match) return null;
  const raw = match[1].trim();
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === 'string' ? JSON.parse(parsed) : parsed;
  } catch {
    return null;
  }
}

async function runAudit(label) {
  const out = cli([
    'eval',
    `async () => { if (!window.__runAxeAudit) return JSON.stringify({ error: 'window.__runAxeAudit missing' }); const res = await window.__runAxeAudit(); return JSON.stringify({ passes: res.passes.length, violations: res.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 4).map(n => ({ target: n.target, summary: n.failureSummary })) })) }); }`
  ]);
  const parsed = parseEvalJson(out);
  if (!parsed || parsed.error || !Array.isArray(parsed.violations)) {
    console.error(`\n[${label}] ERROR: could not read axe-core result`, parsed?.error || out.slice(0, 300));
    return 1;
  }
  const violations = parsed.violations;
  console.log(
    `\n[${label}] ${
      violations.length === 0
        ? `PASS (${parsed.passes} rule checks passed, 0 violations)`
        : `FAIL (${violations.length} violation(s), ${parsed.passes} passed)`
    }`
  );
  for (const v of violations) {
    console.log(`  - (${v.impact}) ${v.id}: ${v.help}`);
    for (const n of v.nodes) {
      console.log(`      target: ${n.target.join(', ')}`);
    }
  }
  return violations.length;
}

let totalViolations = 0;

try {
  cli(['open', '--browser=chromium', APP_URL]);
  cli(['resize', '1440', '900']);

  for (const view of VIEWS) {
    if (view === 'dashboard') {
      cli([
        'eval',
        `() => { localStorage.setItem('mindcare_user', JSON.stringify({ id: 'a11y', name: 'A11y Check', preferredName: 'Alex', isLoggedIn: true })); localStorage.setItem('mindcare_onboarding', JSON.stringify({ completed: true, skipped: false, topics: ['stress'] })); location.hash = '#dashboard'; }`
      ]);
      cli(['reload']);
    } else if (view !== 'signup') {
      cli(['eval', `() => { location.hash = '#${view}'; }`]);
    }

    await new Promise((r) => setTimeout(r, 700));
    totalViolations += await runAudit(view);
  }

  for (const modal of MODALS) {
    cli(['eval', `() => { window.dispatchEvent(new CustomEvent('${modal.event}')); }`]);
    await new Promise((r) => setTimeout(r, 500));
    totalViolations += await runAudit(modal.name);
    cli(['press', 'Escape']);
    await new Promise((r) => setTimeout(r, 250));
  }
} finally {
  try {
    cli(['close']);
  } catch {
    // ignore close error
  }
}

console.log(`\nTotal axe-core violation rules across ${VIEWS.length} views + ${MODALS.length} modals: ${totalViolations}`);
if (totalViolations > 0) process.exit(1);
