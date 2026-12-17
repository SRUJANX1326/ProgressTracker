import React, { useState } from 'react';
import { Plus, Trash2, ArrowRight, LogOut } from 'lucide-react';
import { calcStats } from '../utils/storage';
import { createProfile, deleteProfile } from '../lib/db';
import { supabase } from '../lib/supabase';
import ThemeToggle from './ThemeToggle';

const AVATAR_COLORS = [
  ['#4a9eff','#a78bfa'],
  ['#3ecf8e','#06b6d4'],
  ['#f59e0b','#f04b4b'],
  ['#a78bfa','#f59e0b'],
  ['#f04b4b','#ff6b6b'],
  ['#06b6d4','#3ecf8e'],
];

export function Avatar({ name, colorIdx = 0, size = 52 }) {
  const [c1, c2] = AVATAR_COLORS[colorIdx % AVATAR_COLORS.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: `linear-gradient(135deg, ${c1}, ${c2})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 700, color: '#fff',
      flexShrink: 0, userSelect: 'none',
    }}>
      {name ? name[0].toUpperCase() : '?'}
    </div>
  );
}

export { AVATAR_COLORS };

function CreateProfileModal({ onClose, onCreate }) {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [colorIdx, setColorIdx] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!name.trim()) { setError('Name is required'); return; }
    setSaving(true);
    try {
      await onCreate({ name: name.trim(), bio: bio.trim(), colorIdx });
      onClose();
    } catch (e) {
      setError(e.message);
    }
    setSaving(false);
  };

  return (
    <div style={overlayStyle} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="scale-in glass-panel" style={modalStyle}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Create Profile</h2>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 24 }}>Each profile has its own task history and stats.</p>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
          <Avatar name={name || '?'} colorIdx={colorIdx} size={72} />
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
          {AVATAR_COLORS.map(([c1, c2], i) => (
            <div key={i} onClick={() => setColorIdx(i)} style={{
              width: 26, height: 26, borderRadius: '50%',
              background: `linear-gradient(135deg, ${c1}, ${c2})`,
              cursor: 'pointer',
              outline: colorIdx === i ? `2px solid var(--text-1)` : '2px solid transparent',
              outlineOffset: 2, transition: 'outline 0.1s',
            }} />
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Display Name *">
            <input value={name} onChange={e => { setName(e.target.value); setError(''); }}
              placeholder="e.g. Alex" style={inputSt} autoFocus />
            {error && <span style={{ fontSize: 11, color: 'var(--red)', marginTop: 3 }}>{error}</span>}
          </Field>
          <Field label="Bio">
            <input value={bio} onChange={e => setBio(e.target.value)}
              placeholder="A short description..." style={inputSt} />
          </Field>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button onClick={submit} disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }}>
            <Plus size={14} /> {saving ? 'Creating…' : 'Create Profile'}
          </button>
          <button onClick={onClose} style={btnGhost}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function ProfileSelector({ profiles, userId, userEmail, onSelect, onProfilesChange, theme, onChangeTheme }) {
  const [showCreate, setShowCreate] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleCreate = async (profileData) => {
    const newProfile = await createProfile(userId, profileData);
    onProfilesChange([...profiles, newProfile]);
  };

  const handleDelete = async (id) => {
    await deleteProfile(id);
    onProfilesChange(profiles.filter(p => p.id !== id));
    setDeleteConfirm(null);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{ fontSize: 11, letterSpacing: '0.15em', color: 'var(--text-3)', textTransform: 'uppercase', marginBottom: 12, fontFamily: 'var(--font-mono)' }}>
          daily task manager
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
          Who's tracking<br />
          <span style={{ background: 'linear-gradient(135deg, var(--accent), var(--purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>today?</span>
        </h1>
        <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 8 }}>{userEmail}</div>
      </div>

      {/* Profile grid */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center', maxWidth: 640, marginBottom: 32 }}>
        {profiles.map(p => {
          // profiles from Supabase use snake_case columns; map to camelCase for calcStats
          const historyData = {};
          const stats = calcStats(historyData); // Stats shown here are just defaults; actual history loaded in Dashboard
          return (
            <div key={p.id} className="fade-in glass-panel" onClick={() => onSelect(p)}
              style={{
                width: 160, padding: '24px 16px 20px',
                borderRadius: 'var(--r-xl)', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
                position: 'relative', transition: 'border-color 0.15s, transform 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = ''; }}
            >
              <button onClick={e => { e.stopPropagation(); setDeleteConfirm(p.id); }}
                style={{
                  position: 'absolute', top: 8, right: 8,
                  color: 'var(--text-4)', background: 'none', border: 'none',
                  padding: 4, borderRadius: 'var(--r-sm)',
                  opacity: 0, transition: 'opacity 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = 'var(--red)'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '0'; e.currentTarget.style.color = 'var(--text-4)'; }}
              >
                <Trash2 size={13} />
              </button>

              <Avatar name={p.name} colorIdx={p.color_idx ?? 0} size={56} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                {p.bio && <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 3, lineHeight: 1.4 }}>{p.bio}</div>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--accent)', fontSize: 12, marginTop: 2 }}>
                <span>Enter</span> <ArrowRight size={11} />
              </div>
            </div>
          );
        })}

        <div onClick={() => setShowCreate(true)} style={{
          width: 160, padding: '24px 16px 20px',
          background: 'transparent', border: '1px dashed var(--border)',
          borderRadius: 'var(--r-xl)', cursor: 'pointer',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
          transition: 'border-color 0.15s', minHeight: 180,
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}
        >
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Plus size={18} color="var(--text-3)" />
          </div>
          <span style={{ fontSize: 13, color: 'var(--text-3)' }}>New Profile</span>
        </div>
      </div>

      {/* Sign out and Theme */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 16 }}>
        <button onClick={handleSignOut} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          color: 'var(--text-3)', fontSize: 12, background: 'none', border: 'none',
          cursor: 'pointer', padding: '6px 12px', borderRadius: 'var(--r-md)',
        }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text-1)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
        >
          <LogOut size={13} /> Sign out
        </button>
        <ThemeToggle theme={theme} onChange={onChangeTheme} />
      </div>

      {/* Delete confirm */}
      {deleteConfirm && (
        <div style={overlayStyle} onClick={() => setDeleteConfirm(null)}>
          <div className="scale-in glass-panel" style={{ ...modalStyle, maxWidth: 360 }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>Delete Profile?</h3>
            <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>
              All tasks and history for "{profiles.find(p => p.id === deleteConfirm)?.name}" will be permanently deleted.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => handleDelete(deleteConfirm)}
                style={{ ...btnPrimary, background: 'var(--red)', flex: 1 }}>Delete</button>
              <button onClick={() => setDeleteConfirm(null)} style={{ ...btnGhost, flex: 1 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <CreateProfileModal
          onClose={() => setShowCreate(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  );
}

function Pill({ val, label, color }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 500, color, lineHeight: 1 }}>{val}</span>
      <span style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 2 }}>{label}</span>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-mono)' }}>{label}</label>
      {children}
    </div>
  );
}

const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(6px)' };
const modalStyle = { borderRadius: 'var(--r-xl)', padding: 28, width: '100%', maxWidth: 440 };
const inputSt = { width: '100%', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: '9px 12px', color: 'var(--text-1)', fontSize: 14, outline: 'none' };
const btnPrimary = { flex: 1, padding: '9px 0', borderRadius: 'var(--r-md)', background: 'var(--accent)', color: '#fff', fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 };
const btnGhost = { flex: 1, padding: '9px 0', borderRadius: 'var(--r-md)', background: 'var(--bg-hover)', color: 'var(--text-2)', fontSize: 13, border: 'none', cursor: 'pointer' };
