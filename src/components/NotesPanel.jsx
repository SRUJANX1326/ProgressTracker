import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Check, X, StickyNote, Search } from 'lucide-react';
import { addNote, updateNote, deleteNote } from '../lib/db';
import { formatDate } from '../utils/storage';

function NoteCard({ note, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="fade-in" style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--r-lg)',
      padding: '14px 16px',
      display: 'flex', flexDirection: 'column', gap: 8,
      transition: 'border-color 0.15s',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-focus)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ flex: 1 }}>
          {note.title && (
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', marginBottom: 4 }}>
              {note.title}
            </div>
          )}
          <div style={{
            fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6,
            whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          }}>
            {note.content}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <button onClick={() => onEdit(note)} style={{
            width: 26, height: 26, borderRadius: 'var(--r-sm)',
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: 'var(--text-3)',
          }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
          >
            <Edit3 size={11} />
          </button>
          {confirmDelete ? (
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => onDelete(note.id)} style={{
                padding: '2px 8px', borderRadius: 'var(--r-sm)',
                background: 'var(--red-dim)', border: '1px solid rgba(240,75,75,0.3)',
                color: 'var(--red)', fontSize: 11, cursor: 'pointer',
              }}>Delete</button>
              <button onClick={() => setConfirmDelete(false)} style={{
                padding: '2px 8px', borderRadius: 'var(--r-sm)',
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                color: 'var(--text-3)', fontSize: 11, cursor: 'pointer',
              }}>Cancel</button>
            </div>
          ) : (
            <button onClick={() => setConfirmDelete(true)} style={{
              width: 26, height: 26, borderRadius: 'var(--r-sm)',
              background: 'var(--bg-elevated)', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-3)',
            }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
            >
              <Trash2 size={11} />
            </button>
          )}
        </div>
      </div>
      <div style={{ fontSize: 10, color: 'var(--text-4)', fontFamily: 'var(--font-mono)' }}>
        {note.updated_at !== note.created_at
          ? `Edited ${new Date(note.updated_at).toLocaleString()}`
          : new Date(note.created_at).toLocaleString()}
      </div>
    </div>
  );
}

function NoteEditor({ note, onSave, onCancel }) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');

  const canSave = content.trim().length > 0;

  return (
    <div className="scale-in" style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--accent)',
      borderRadius: 'var(--r-lg)',
      padding: '14px 16px',
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Title (optional)"
        style={{
          background: 'var(--bg-elevated)', border: '1px solid var(--border)',
          borderRadius: 'var(--r-sm)', padding: '7px 10px',
          color: 'var(--text-1)', fontSize: 13, fontWeight: 600, outline: 'none',
        }}
      />
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="Write your note here…"
        autoFocus
        rows={5}
        style={{
          background: 'var(--bg-elevated)', border: '1px solid var(--border)',
          borderRadius: 'var(--r-sm)', padding: '9px 12px',
          color: 'var(--text-1)', fontSize: 13, lineHeight: 1.6,
          outline: 'none', resize: 'vertical', fontFamily: 'var(--font-ui)',
        }}
        onKeyDown={e => { if (e.key === 'Escape') onCancel(); if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { if (canSave) onSave(title.trim(), content.trim()); } }}
      />
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <span style={{ fontSize: 10, color: 'var(--text-4)', alignSelf: 'center', fontFamily: 'var(--font-mono)' }}>⌘↵ to save · Esc to cancel</span>
        <button onClick={onCancel} style={{
          padding: '6px 14px', borderRadius: 'var(--r-sm)',
          background: 'var(--bg-elevated)', border: '1px solid var(--border)',
          color: 'var(--text-2)', fontSize: 12, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <X size={11} /> Cancel
        </button>
        <button onClick={() => canSave && onSave(title.trim(), content.trim())} disabled={!canSave} style={{
          padding: '6px 14px', borderRadius: 'var(--r-sm)',
          background: canSave ? 'var(--accent)' : 'var(--bg-elevated)',
          border: 'none', color: canSave ? '#fff' : 'var(--text-4)',
          fontSize: 12, fontWeight: 600, cursor: canSave ? 'pointer' : 'not-allowed',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <Check size={11} /> Save Note
        </button>
      </div>
    </div>
  );
}

export default function NotesPanel({ notes, profileId, onNotesChange }) {
  const [creating, setCreating] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredNotes = notes.filter(n =>
    !search || n.content.toLowerCase().includes(search.toLowerCase()) || (n.title || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (title, content) => {
    setSaving(true);
    try {
      const newNote = await addNote(profileId, content, title);
      onNotesChange([newNote, ...notes]);
      setCreating(false);
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const handleEdit = async (title, content) => {
    setSaving(true);
    try {
      const updated = await updateNote(editingNote.id, { title, content });
      onNotesChange(notes.map(n => n.id === editingNote.id ? updated : n));
      setEditingNote(null);
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const handleDelete = async (noteId) => {
    try {
      await deleteNote(noteId);
      onNotesChange(notes.filter(n => n.id !== noteId));
    } catch (e) { console.error(e); }
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>Notes</h2>
          <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
            Personal notes · not tracked in stats · {notes.length} total
          </p>
        </div>
        {!creating && (
          <button onClick={() => { setCreating(true); setEditingNote(null); }} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 'var(--r-md)',
            background: 'var(--accent)', color: '#fff',
            fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer',
          }}>
            <Plus size={13} /> New Note
          </button>
        )}
      </div>

      {/* Search */}
      {notes.length > 3 && (
        <div style={{ position: 'relative' }}>
          <Search size={13} color="var(--text-3)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search notes…"
            style={{
              width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 9, paddingBottom: 9,
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--r-lg)', color: 'var(--text-1)', fontSize: 13, outline: 'none',
            }}
          />
        </div>
      )}

      {/* New note editor */}
      {creating && (
        <NoteEditor onSave={handleAdd} onCancel={() => setCreating(false)} />
      )}

      {/* Notes list */}
      {filteredNotes.length === 0 && !creating ? (
        <div style={{
          padding: '48px 20px', textAlign: 'center',
          border: '1px dashed var(--border)', borderRadius: 'var(--r-xl)',
        }}>
          <StickyNote size={28} color="var(--text-4)" style={{ margin: '0 auto 10px' }} />
          <div style={{ fontSize: 14, color: 'var(--text-2)', marginBottom: 4 }}>
            {search ? 'No notes match your search' : 'No notes yet'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
            {search ? 'Try a different search' : 'Click "New Note" to capture your thoughts'}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filteredNotes.map(note =>
            editingNote?.id === note.id ? (
              <NoteEditor key={note.id} note={note} onSave={handleEdit} onCancel={() => setEditingNote(null)} />
            ) : (
              <NoteCard
                key={note.id}
                note={note}
                onEdit={n => { setEditingNote(n); setCreating(false); }}
                onDelete={handleDelete}
              />
            )
          )}
        </div>
      )}
    </div>
  );
}
