/**
 * background.js — Service Worker for Badge Updates
 *
 * Chrome's "always-on" background script for Tab Out.
 * Its only job: keep the toolbar badge showing the current open tab count.
 *
 * Since we no longer have a server, we query chrome.tabs directly.
 * The badge counts real web tabs (skipping chrome:// and extension pages).
 *
 * Color coding gives a quick at-a-glance health signal:
 *   Green  (#3d7a4a) → 1–10 tabs  (focused, manageable)
 *   Amber  (#b8892e) → 11–20 tabs (getting busy)
 *   Red    (#b35a5a) → 21+ tabs   (time to cull!)
 */

// ─── Badge updater ────────────────────────────────────────────────────────────

/**
 * updateBadge()
 *
 * Counts open real-web tabs and updates the extension's toolbar badge.
 * "Real" tabs = not chrome://, not extension pages, not about:blank.
 */
async function updateBadge() {
  try {
    const tabs = await chrome.tabs.query({});

    // Only count actual web pages — skip browser internals and extension pages
    const count = tabs.filter(t => {
      const url = t.url || '';
      return (
        !url.startsWith('chrome://') &&
        !url.startsWith('chrome-extension://') &&
        !url.startsWith('about:') &&
        !url.startsWith('edge://') &&
        !url.startsWith('brave://')
      );
    }).length;

    // Don't show "0" — an empty badge is cleaner
    await chrome.action.setBadgeText({ text: count > 0 ? String(count) : '' });

    if (count === 0) return;

    // Pick badge color based on workload level
    let color;
    if (count <= 10) {
      color = '#3d7a4a'; // Green — you're in control
    } else if (count <= 20) {
      color = '#b8892e'; // Amber — things are piling up
    } else {
      color = '#b35a5a'; // Red — time to focus and close some tabs
    }

    await chrome.action.setBadgeBackgroundColor({ color });

  } catch {
    // If something goes wrong, clear the badge rather than show stale data
    chrome.action.setBadgeText({ text: '' });
  }
}

// ─── Activity stats (today + last 7 days) ─────────────────────────────────────
//
// Every opened/closed real-web tab bumps a counter for today, stored in
// chrome.storage.local under activityStats.days[YYYY-MM-DD]. The dashboard
// reads it to draw the Activity panel. Keeps the last 30 days.

const ACTIVITY_KEY = 'activityStats';
const ACTIVITY_KEEP_DAYS = 30;

// Which tabs count as "real" pages (same rule as the badge).
function isInternalUrl(url) {
  return (
    !url ||
    url.startsWith('chrome://') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('about:') ||
    url.startsWith('edge://') ||
    url.startsWith('brave://')
  );
}

function activityDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Serialize storage updates so rapid tab events don't clobber each other.
let activityQueue = Promise.resolve();

function recordActivity(field, url = '') {
  activityQueue = activityQueue.then(async () => {
    try {
      const today = activityDateKey();
      const stored = await chrome.storage.local.get(ACTIVITY_KEY);
      const days = (stored[ACTIVITY_KEY] && stored[ACTIVITY_KEY].days) || {};
      const entry = days[today] || { opened: 0, closed: 0 };
      entry[field] = (entry[field] || 0) + 1;

      // Per-domain opened counts (feeds the "top sites today" list)
      if (field === 'opened' && url) {
        try {
          const hostname = new URL(url).hostname.replace(/^www\./, '');
          if (!entry.domains) entry.domains = {};
          entry.domains[hostname] = (entry.domains[hostname] || 0) + 1;
        } catch {
          // ignore malformed URLs
        }
      }

      days[today] = entry;

      const recentKeys = Object.keys(days).sort().slice(-ACTIVITY_KEEP_DAYS);
      const pruned = {};
      for (const key of recentKeys) pruned[key] = days[key];

      await chrome.storage.local.set({ [ACTIVITY_KEY]: { days: pruned } });
    } catch {
      // Stats are best-effort; never break tab tracking over them.
    }
  }).catch(() => {});
}

// Tab ids already counted as opened, so URL updates don't double-count.
const realTabIds = new Set();

function countTabOpenedIfNew(tabId, url) {
  if (realTabIds.has(tabId) || isInternalUrl(url)) return;
  realTabIds.add(tabId);
  recordActivity('opened', url);
}

// On service-worker restart, adopt tabs that are already open without
// counting them as new opens (they'll still count when closed).
async function hydrateRealTabIds() {
  try {
    const tabs = await chrome.tabs.query({});
    for (const t of tabs) {
      const url = t.url || t.pendingUrl || '';
      if (!isInternalUrl(url)) realTabIds.add(t.id);
    }
  } catch {
    // ignore
  }
}

// ─── Event listeners ──────────────────────────────────────────────────────────

// Update badge when the extension is first installed
chrome.runtime.onInstalled.addListener(() => {
  updateBadge();
});

// Update badge when Chrome starts up
chrome.runtime.onStartup.addListener(() => {
  updateBadge();
});

// Update badge whenever a tab is opened
chrome.tabs.onCreated.addListener((tab) => {
  updateBadge();
  if (tab) {
    const url = tab.url || tab.pendingUrl || '';
    if (url) countTabOpenedIfNew(tab.id, url);
  }
});

// Update badge whenever a tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  updateBadge();
  if (realTabIds.delete(tabId)) recordActivity('closed');
});

// Update badge when a tab's URL changes (e.g. navigating to/from chrome://)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  updateBadge();
  const url = (tab && tab.url) || changeInfo.url || '';
  if (url) countTabOpenedIfNew(tabId, url);
});

// ─── Initial run ─────────────────────────────────────────────────────────────

// Run once immediately when the service worker first loads
hydrateRealTabIds();
updateBadge();
