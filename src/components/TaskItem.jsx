import React, { useState } from 'react';
import { Trash2, Edit3, Check, X, ChevronDown } from 'lucide-react';

const PRIORITIES = ['low', 'medium', 'high'];
const PRIORITY_COLORS = { low: 'var(--priority-low)', medium: 'var(--priority-medium)', high: 'var(--priority-high)' };
const PRIORITY_BG    = { low: 'var(--green-dim)', medium: 'var(--orange-dim)', high: 'var(--red-dim)' };

export { PRIORITIES, PRIORITY_COLORS, PRIORITY_BG };

export default function TaskItem({ task, onToggle, onDelete, onEdit, readonly }) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [editPriority, setEditPriority] = useState(task.priority);
  const [editCategory, setEditCategory] = useState(task.category || '');

  const saveEdit = () => {
    if (!editText.trim()) return;
    onEdit(task.id, { text: editText.trim(), priority: editPriority, category: editCategory.trim() });
    setEditing(false);
  };

  const cancelEdit = () => {
    setEditText(task.text);
    setEditPriority(task.priority);
    setEditCategory(task.category || '');
    setEditing(false);
  };

  return (
    <div style={{
      display: 'flex', alignItems: editing ? 'flex-start' : 'center', gap: 10,
      padding: '9px 12px',
      background: task.done ? 'transparent' : 'var(--bg-elevated)',
      border: `1px solid ${task.done ? 'var(--border-subtle)' : 'var(--border)'}`,
      borderRadius: 'var(--r-md)',
      transition: 'background 0.15s, opacity 0.15s',
      opacity: task.done ? 0.55 : 1,
    }}>
      {/* Checkbox */}
      {!readonly && (
        <button onClick={() => onToggle(task.id)} style={{
          width: 20, height: 20, borderRadius: 'var(--r-sm)',
          border: `2px solid ${task.done ? PRIORITY_COLORS[task.priority] : 'var(--border)'}`,
          background: task.done ? PRIORITY_COLORS[task.priority] : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, cursor: 'pointer', transition: 'all 0.15s',
          marginTop: editing ? 2 : 0,
        }}>
          {task.done && <Check size={11} color="#000" strokeWidth={3} />}
        </button>
      )}

      {readonly && (
        <div style={{
          width: 20, height: 20, borderRadius: 'var(--r-sm)', flexShrink: 0,
          border: `2px solid ${task.done ? PRIORITY_COLORS[task.priority] : 'var(--border)'}`,
          background: task.done ? PRIORITY_COLORS[task.priority] : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {task.done && <Check size={11} color="#000" strokeWidth={3} />}
        </div>
      )}

      {editing ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input value={editText} onChange={e => setEditText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') cancelEdit(); }}
            style={inputSt} autoFocus />
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={editPriority} onChange={e => setEditPriority(e.target.value)} style={selectSt}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <input value={editCategory} onChange={e => setEditCategory(e.target.value)}
              placeholder="Category (optional)" style={{ ...inputSt, flex: 1 }} />
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={saveEdit} style={btnSave}><Check size={12} /> Save</button>
            <button onClick={cancelEdit} style={btnCancel}><X size={12} /> Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{
                fontSize: 13, color: task.done ? 'var(--text-3)' : 'var(--text-1)',
                textDecoration: task.done ? 'line-through' : 'none',
                lineHeight: 1.4, wordBreak: 'break-word',
              }}>{task.text}</span>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{
                fontSize: 10, fontFamily: 'var(--font-mono)',
                padding: '1px 7px', borderRadius: 10,
                background: PRIORITY_BG[task.priority],
                color: PRIORITY_COLORS[task.priority],
              }}>{task.priority}</span>
              {task.category && (
                <span style={{
                  fontSize: 10, padding: '1px 7px', borderRadius: 10,
                  background: 'var(--bg-hover)', color: 'var(--text-2)',
                }}>{task.category}</span>
              )}
            </div>
          </div>

          {!readonly && (
            <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
              <button onClick={() => setEditing(true)} style={iconBtn}>
                <Edit3 size={13} />
              </button>
              <button onClick={() => onDelete(task.id)} style={{ ...iconBtn, color: 'var(--text-3)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}>
                <Trash2 size={13} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const inputSt = {
  background: 'var(--bg-hover)', border: '1px solid var(--border)',
  borderRadius: 'var(--r-sm)', padding: '6px 9px',
  color: 'var(--text-1)', fontSize: 13, outline: 'none', width: '100%',
};
const selectSt = {
  background: 'var(--bg-hover)', border: '1px solid var(--border)',
  borderRadius: 'var(--r-sm)', padding: '5px 8px',
  color: 'var(--text-1)', fontSize: 12, outline: 'none', cursor: 'pointer',
};
const btnSave = {
  padding: '4px 12px', borderRadius: 'var(--r-sm)',
  background: 'var(--green)', color: '#000', fontWeight: 600,
  fontSize: 12, border: 'none', cursor: 'pointer',
  display: 'flex', alignItems: 'center', gap: 4,
};
const btnCancel = {
  padding: '4px 12px', borderRadius: 'var(--r-sm)',
  background: 'var(--bg-hover)', color: 'var(--text-2)',
  fontSize: 12, border: 'none', cursor: 'pointer',
  display: 'flex', alignItems: 'center', gap: 4,
};
const iconBtn = {
  width: 28, height: 28, borderRadius: 'var(--r-sm)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: 'var(--text-3)', background: 'none', border: 'none',
  cursor: 'pointer', transition: 'color 0.1s, background 0.1s',
};
