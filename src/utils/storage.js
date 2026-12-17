const PROFILES_KEY = 'tasktracker_profiles';
const ACTIVE_KEY   = 'tasktracker_active';

export function loadProfiles() {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function saveProfiles(profiles) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export function loadActiveProfileId() {
  return localStorage.getItem(ACTIVE_KEY) || null;
}

export function saveActiveProfileId(id) {
  if (id) localStorage.setItem(ACTIVE_KEY, id);
  else localStorage.removeItem(ACTIVE_KEY);
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateShort(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function isToday(dateStr) {
  return dateStr === todayStr();
}

export function timeAgo(dateStr) {
  const now = new Date();
  const then = new Date(dateStr + 'T00:00:00');
  const days = Math.floor((now - then) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

// Build heatmap data for past 52 weeks from a profile's history
export function buildHeatmapData(history) {
  const countByDate = {};
  Object.entries(history || {}).forEach(([date, tasks]) => {
    const done = tasks.filter(t => t.done).length;
    if (done > 0) countByDate[date] = done;
  });

  const cells = [];
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 363);
  // align to Sunday
  start.setDate(start.getDate() - start.getDay());

  const cur = new Date(start);
  while (cur <= today) {
    const ds = cur.toISOString().split('T')[0];
    cells.push({ date: ds, count: countByDate[ds] || 0 });
    cur.setDate(cur.getDate() + 1);
  }
  return cells;
}

export function calcStats(history) {
  const allDates = Object.keys(history || {});
  let totalTasks = 0, doneTasks = 0, activeDays = 0;
  allDates.forEach(d => {
    const tasks = history[d];
    const done = tasks.filter(t => t.done).length;
    totalTasks += tasks.length;
    doneTasks += done;
    if (done > 0) activeDays++;
  });

  // streak
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const ds = d.toISOString().split('T')[0];
    const tasks = history[ds] || [];
    if (tasks.filter(t => t.done).length > 0) streak++;
    else if (i > 0) break;
  }

  return { totalTasks, doneTasks, activeDays, streak };
}
export const STORY_KEY = 'tasktracker_stories';

export function loadStories() {
  try {
    const raw = localStorage.getItem(STORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function saveStories(stories) {
  localStorage.setItem(STORY_KEY, JSON.stringify(stories));
}

export function addStoryEntry(entry) {
  const stories = loadStories();
  stories.push(entry);
  saveStories(stories);
}
