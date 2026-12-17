import { supabase } from './supabase';

// ─── PROFILES ────────────────────────────────────────────────────────────────
export async function fetchProfiles(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createProfile(userId, profile) {
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      user_id: userId,
      name: profile.name,
      bio: profile.bio || '',
      color_idx: profile.colorIdx || 0,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProfile(profileId) {
  const { error } = await supabase.from('profiles').delete().eq('id', profileId);
  if (error) throw error;
}

// ─── TASKS ───────────────────────────────────────────────────────────────────
export async function fetchTasks(profileId) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('profile_id', profileId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  // Group by date
  const history = {};
  (data || []).forEach(row => {
    const d = row.task_date;
    if (!history[d]) history[d] = [];
    history[d].push({
      id: row.id,
      text: row.text,
      done: row.done,
      priority: row.priority,
      category: row.category || '',
      createdAt: row.created_at,
    });
  });
  return history;
}

export async function addTask(profileId, date, task) {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      profile_id: profileId,
      task_date: date,
      text: task.text,
      done: false,
      priority: task.priority || 'medium',
      category: task.category || '',
    })
    .select()
    .single();
  if (error) throw error;
  return {
    id: data.id,
    text: data.text,
    done: data.done,
    priority: data.priority,
    category: data.category || '',
    createdAt: data.created_at,
  };
}

export async function updateTask(taskId, updates) {
  const { error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', taskId);
  if (error) throw error;
}

export async function deleteTask(taskId) {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);
  if (error) throw error;
}

// ─── NOTES ───────────────────────────────────────────────────────────────────
export async function fetchNotes(profileId) {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('profile_id', profileId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addNote(profileId, content, title = '') {
  const { data, error } = await supabase
    .from('notes')
    .insert({ profile_id: profileId, content, title })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateNote(noteId, updates) {
  const { data, error } = await supabase
    .from('notes')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', noteId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteNote(noteId) {
  const { error } = await supabase.from('notes').delete().eq('id', noteId);
  if (error) throw error;
}

// ─── QUOTES LOG ──────────────────────────────────────────────────────────────
export async function logQuote(userId, quote) {
  const { error } = await supabase
    .from('quote_log')
    .insert({
      user_id: userId,
      chapter: quote.chapter,
      verse: quote.verse,
      text: quote.text,
      translation: quote.translation || '',
    });
  if (error) console.warn('Quote log error:', error);
}

export async function fetchQuoteHistory(userId, limit = 20) {
  const { data, error } = await supabase
    .from('quote_log')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}
// ─── STORIES ─────────────────────────────────────────────────────────────────
export async function fetchStories(profileId) {
  const { data, error } = await supabase
    .from('stories')
    .select('*')
    .eq('profile_id', profileId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(row => ({
    id: row.id,
    date: row.story_date,
    text: row.text,
    mood: row.mood,
    photos: row.photos || [],
    videos: row.videos || [],
  }));
}

export async function addStory(profileId, entry) {
  const { data, error } = await supabase
    .from('stories')
    .insert({
      profile_id: profileId,
      story_date: entry.date,
      text: entry.text,
      mood: entry.mood,
      photos: entry.photos || [],
      videos: entry.videos || [],
    })
    .select()
    .single();
  if (error) throw error;
  return { id: data.id, date: data.story_date, text: data.text, mood: data.mood, photos: data.photos || [], videos: data.videos || [] };
}

export async function deleteStory(storyId) {
  const { error } = await supabase.from('stories').delete().eq('id', storyId);
  if (error) throw error;
}
