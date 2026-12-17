import React, { useState, useEffect } from 'react';
import { Image, Smile, Meh, Frown, Video, X, Loader } from 'lucide-react';
import { todayStr } from '../utils/storage';
import { fetchStories, addStory } from '../lib/db';
import { supabase } from '../lib/supabase';

const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

const uploadVideoToStorage = async (file, profileId) => {
  const ext = file.name.split('.').pop();
  const fileName = `${profileId}/${Date.now()}.${ext}`;
  const { data, error } = await supabase.storage
    .from('story-media')
    .upload(fileName, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  const { data: urlData } = supabase.storage.from('story-media').getPublicUrl(data.path);
  return urlData.publicUrl;
};

const moodIcon = (m, size = 16) =>
  m === 'good' ? <Smile size={size} /> : m === 'average' ? <Meh size={size} /> : <Frown size={size} />;

export default function StoryMode({ profileId }) {
  const [text, setText] = useState('');
  const [mood, setMood] = useState('good');
  const [media, setMedia] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  useEffect(() => {
    if (!profileId) return;
    setLoading(true);
    fetchStories(profileId)
      .then(setEntries)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [profileId]);

  const handlePhotoChange = async (e) => {
    const files = Array.from(e.target.files);
    const dataUrls = await Promise.all(files.map(fileToDataUrl));
    setMedia(prev => [...prev, ...dataUrls.map(src => ({ type: 'photo', src }))]);
    e.target.value = '';
  };

  const handleVideoChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploadingVideo(true);
    try {
      for (const file of files) {
        if (file.size > 50 * 1024 * 1024) {
          alert(`"${file.name}" is over 50MB. Please choose a smaller video.`);
          continue;
        }
        const url = await uploadVideoToStorage(file, profileId);
        setMedia(prev => [...prev, { type: 'video', src: url, name: file.name }]);
      }
    } catch (err) {
      console.error('Video upload failed:', err);
      alert('Video upload failed. Please try again.');
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const removeMedia = (idx) => setMedia(prev => prev.filter((_, i) => i !== idx));

  const submit = async () => {
    if (!text.trim() || !profileId) return;
    setSaving(true);
    try {
      const entry = {
        date: todayStr(),
        text: text.trim(),
        mood,
        photos: media.filter(m => m.type === 'photo').map(m => m.src),
        videos: media.filter(m => m.type === 'video').map(m => m.src),
      };
      const saved = await addStory(profileId, entry);
      setEntries([saved, ...entries]);
      setText('');
      setMood('good');
      setMedia([]);
    } catch (err) {
      console.error('Failed to save story:', err);
      alert('Failed to save entry. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700 }}>Story Mode</h2>

      <div className="glass-panel" style={{ padding: 16, borderRadius: 'var(--r-lg)' }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What did you do today..."
          rows={4}
          style={{ width: '100%', resize: 'vertical', padding: 8, borderRadius: 4, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text-1)' }}
        />

        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <label style={{ fontSize: 12, color: 'var(--text-3)' }}>Mood:</label>
          <select value={mood} onChange={(e) => setMood(e.target.value)} style={{ padding: '4px 8px', borderRadius: 4, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text-1)' }}>
            <option value="good">Good</option>
            <option value="average">Average</option>
            <option value="bad">Bad</option>
          </select>

          <label htmlFor="photo-upload" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-3)', fontSize: 13 }}>
            <Image size={15} /> Photos
          </label>
          <input id="photo-upload" type="file" accept="image/*" multiple onChange={handlePhotoChange} style={{ display: 'none' }} />

          <label htmlFor="video-upload" style={{ cursor: uploadingVideo ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 4, color: uploadingVideo ? 'var(--accent)' : 'var(--text-3)', fontSize: 13 }}>
            {uploadingVideo ? <Loader size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Video size={15} />}
            {uploadingVideo ? 'Uploading…' : 'Videos'}
          </label>
          <input id="video-upload" type="file" accept="video/*" multiple disabled={uploadingVideo} onChange={handleVideoChange} style={{ display: 'none' }} />
        </div>

        {media.length > 0 && (
          <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {media.map((item, i) => (
              <div key={i} style={{ position: 'relative' }}>
                {item.type === 'photo' ? (
                  <img src={item.src} alt="photo" style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)', display: 'block' }} />
                ) : (
                  <div style={{ width: 70, height: 70, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
                    <Video size={20} color="var(--accent)" />
                    <span style={{ fontSize: 9, color: 'var(--text-3)', textAlign: 'center', padding: '0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 66 }}>
                      {item.name || 'video'}
                    </span>
                  </div>
                )}
                <button onClick={() => removeMedia(i)} style={{ position: 'absolute', top: -5, right: -5, width: 18, height: 18, borderRadius: '50%', background: 'var(--text-1)', color: 'var(--bg-root)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        )}

        <button onClick={submit} disabled={saving || uploadingVideo} style={{ marginTop: 10, padding: '6px 14px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 4, cursor: (saving || uploadingVideo) ? 'not-allowed' : 'pointer', opacity: (saving || uploadingVideo) ? 0.7 : 1, display: 'flex', alignItems: 'center', gap: 6 }}>
          {saving ? 'Saving…' : <>{moodIcon(mood)} Save Entry</>}
        </button>
      </div>

      <hr style={{ borderColor: 'var(--border)' }} />

      {loading ? (
        <div style={{ color: 'var(--text-3)', textAlign: 'center' }}>Loading stories…</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {entries.map((e, idx) => (
            <div key={e.id || idx} className="glass-panel" style={{ padding: 12, borderRadius: 'var(--r-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-3)' }}>{e.date}</span>
                <span>{moodIcon(e.mood, 14)}</span>
              </div>
              <div style={{ marginBottom: 8, whiteSpace: 'pre-wrap', color: 'var(--text-1)' }}>{e.text}</div>

              {e.photos?.length > 0 && (
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: e.videos?.length > 0 ? 8 : 0 }}>
                  {e.photos.map((src, i) => (
                    <a key={i} href={src} target="_blank" rel="noreferrer">
                      <img src={src} alt="photo" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--border)' }} />
                    </a>
                  ))}
                </div>
              )}

              {e.videos?.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {e.videos.map((src, i) => (
                    <video key={i} src={src} controls style={{ width: '100%', maxHeight: 240, borderRadius: 6, border: '1px solid var(--border)', background: '#000' }} />
                  ))}
                </div>
              )}
            </div>
          ))}
          {entries.length === 0 && <div style={{ color: 'var(--text-3)', textAlign: 'center' }}>No story entries yet.</div>}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}