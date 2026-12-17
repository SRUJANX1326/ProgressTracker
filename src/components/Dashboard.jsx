import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft, Plus, Calendar, BarChart2,
  CheckCircle2, Circle, Flame, Activity, StickyNote, BookOpen,
  Smile, Meh, Frown
} from 'lucide-react';
import TaskItem, { PRIORITIES, PRIORITY_COLORS } from './TaskItem';
import TaskHeatmap from './TaskHeatmap';
import { Avatar } from './ProfileSelector';
import NotesPanel from './NotesPanel';
import GitaQuote from './GitaQuote';
import { todayStr, formatDate, calcStats, loadStories, addStoryEntry } from '../utils/storage';
import {
  fetchTasks, addTask as dbAddTask, updateTask as dbUpdateTask, deleteTask as dbDeleteTask,
  fetchNotes,
} from '../lib/db';
import ThemeToggle from './ThemeToggle';
import StoryMode from './StoryMode';



function StatCard({ icon, label, value, color }) {
  return (
    <div className="glass-panel" style={{
      flex: 1, minWidth: 100, padding: '14px 16px',
      borderRadius: 'var(--r-lg)', display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-3)' }}>
        {icon}
        <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-mono)' }}>{label}</span>
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 500, color: color || 'var(--text-1)' }}>{value}</div>
    </div>
  );
}

function MiniRing({ done, total, color }) {
  const r = 22, stroke = 4;
  const circ = 2 * Math.PI * r;
  const pct = total > 0 ? done / total : 0;
  return (
    <svg width={56} height={56}>
      <circle cx={28} cy={28} r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth={stroke} />
      <circle cx={28} cy={28} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${pct * circ} ${circ}`} strokeDashoffset={circ * 0.25}
        strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.6s ease' }} />
      <text x={28} y={32} textAnchor="middle" fill="var(--text-1)"
        fontSize={11} fontFamily="var(--font-mono)" fontWeight={500}>
        {total > 0 ? Math.round(pct * 100) : 0}%
      </text>
    </svg>
  );
}

function AddTaskBar({ onAdd }) {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('');
  const [expanded, setExpanded] = useState(false);

  const submit = () => {
    if (!text.trim()) return;
    onAdd({ text: text.trim(), priority, category: category.trim() });
    setText(''); setCategory(''); setPriority('medium');
  };

  return (
    <div className="glass-panel" style={{ borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px' }}>
        <Plus size={15} color="var(--text-3)" />
        <input value={text} onChange={e => setText(e.target.value)} onFocus={() => setExpanded(true)}
          onKeyDown={e => { if (e.key === 'Enter') submit(); if (e.key === 'Escape') setExpanded(false); }}
          placeholder="Add a task for today…"
          style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--text-1)', fontSize: 14 }} />
        {text.trim() && (
          <button onClick={submit} style={{
            padding: '5px 14px', borderRadius: 'var(--r-sm)',
            background: 'var(--accent)', color: '#fff', fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer',
          }}>Add</button>
        )}
      </div>
      {expanded && (
        <div style={{ padding: '0 14px 12px', borderTop: '1px solid var(--border-subtle)', paddingTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {PRIORITIES.map(p => (
              <button key={p} onClick={() => setPriority(p)} style={{
                padding: '4px 12px', borderRadius: 20, fontSize: 11, cursor: 'pointer',
                border: `1px solid ${priority === p ? PRIORITY_COLORS[p] : 'var(--border)'}`,
                background: priority === p ? `color-mix(in srgb, ${PRIORITY_COLORS[p]} 15%, transparent)` : 'transparent',
                color: priority === p ? PRIORITY_COLORS[p] : 'var(--text-3)',
                fontFamily: 'var(--font-mono)', transition: 'all 0.1s',
              }}>{p}</button>
            ))}
          </div>
          <input value={category} onChange={e => setCategory(e.target.value)} placeholder="Category (optional)"
            onKeyDown={e => { if (e.key === 'Enter') submit(); }}
            style={{
              flex: 1, minWidth: 140, background: 'var(--bg-elevated)', border: '1px solid var(--border)',
              borderRadius: 'var(--r-sm)', padding: '5px 10px', color: 'var(--text-1)', fontSize: 12, outline: 'none',
            }} />
        </div>
      )}
    </div>
  );
}

function HistoryDayPanel({ date, tasks, onClose }) {
  const done = tasks.filter(t => t.done).length;
  return (
    <div className="fade-in glass-panel" style={{ borderRadius: 'var(--r-xl)', overflow: 'hidden' }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px', borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)',
      }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{formatDate(date)}</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{done}/{tasks.length} completed</div>
        </div>
        <button onClick={onClose} style={{ padding: '5px 12px', borderRadius: 'var(--r-sm)', background: 'var(--bg-hover)', color: 'var(--text-2)', fontSize: 12, border: 'none', cursor: 'pointer' }}>Close</button>
      </div>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, overflowY: 'auto' }}>
        {tasks.length === 0 ? (
          <div style={{ fontSize: 13, color: 'var(--text-3)', textAlign: 'center', padding: '20px 0' }}>No tasks recorded.</div>
        ) : tasks.map(t => (
          <TaskItem key={t.id} task={t} readonly onToggle={() => {}} onDelete={() => {}} onEdit={() => {}} />
        ))}
      </div>
    </div>
  );
}

export default function Dashboard({ profile, userId, onBack, theme, onChangeTheme }) {
  const today = todayStr();
  const [activeTab, setActiveTab] = useState('today');
  const [historyDate, setHistoryDate] = useState(null);
  const [history, setHistory] = useState({});
  const [notes, setNotes] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [showQuote, setShowQuote] = useState(true);



  const stories = loadStories();
  const moodCounts = useMemo(() => {
    const counts = { good: 0, average: 0, bad: 0 };
    stories.forEach(s => {
      const key = s.mood?.toLowerCase();
      if (key && counts.hasOwnProperty(key)) counts[key]++;
    });
    return counts;
  }, [stories]);

  const totalStories = stories.length;

  // Function to render story panel
  const renderStoryTab = () => (
    <StoryMode profileId={profile.id} />
  );


  useEffect(() => {
    (async () => {
      setLoadingData(true);
      try {
        const [h, n] = await Promise.all([fetchTasks(profile.id), fetchNotes(profile.id)]);
        setHistory(h);
        setNotes(n);
      } catch (e) { console.error('Load error:', e); }
      setLoadingData(false);
    })();
  }, [profile.id]);

  const todayTasks = history[today] || [];
  const stats = useMemo(() => calcStats(history), [history]);

  const addTask = async (fields) => {
    try {
      const saved = await dbAddTask(profile.id, today, fields);
      setHistory(h => ({ ...h, [today]: [...(h[today] || []), saved] }));
    } catch (e) { console.error(e); }
  };

  const toggleTask = async (date, id) => {
    const task = (history[date] || []).find(t => t.id === id);
    if (!task) return;
    const newDone = !task.done;
    setHistory(h => ({ ...h, [date]: (h[date] || []).map(t => t.id === id ? { ...t, done: newDone } : t) }));
    try { await dbUpdateTask(id, { done: newDone }); }
    catch { setHistory(h => ({ ...h, [date]: (h[date] || []).map(t => t.id === id ? { ...t, done: !newDone } : t) })); }
  };

  const deleteTask = async (date, id) => {
    setHistory(h => ({ ...h, [date]: (h[date] || []).filter(t => t.id !== id) }));
    try { await dbDeleteTask(id); } catch (e) { console.error(e); }
  };

  const editTask = async (date, id, fields) => {
    setHistory(h => ({ ...h, [date]: (h[date] || []).map(t => t.id === id ? { ...t, ...fields } : t) }));
    try { await dbUpdateTask(id, fields); } catch (e) { console.error(e); }
  };

  const historyDays = useMemo(() =>
    Object.entries(history).filter(([d]) => d !== today).sort(([a], [b]) => b.localeCompare(a)),
    [history, today]);

  const TABS = [
    { id: 'today',   label: 'Today',   icon: <CheckCircle2 size={13} /> },
    { id: 'history', label: 'History', icon: <Calendar size={13} /> },
    { id: 'stats',   label: 'Stats',   icon: <BarChart2 size={13} /> },
    { id: 'notes',   label: 'Notes',   icon: <StickyNote size={13} /> },
    { id: 'story',   label: 'Story',   icon: <BookOpen size={13} /> },
  ];

  if (loadingData) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-root)', flexDirection: 'column', gap: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', border: '2px solid var(--accent)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
        <div style={{ fontSize: 13, color: 'var(--text-3)' }}>Loading your data…</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-root)' }}>
      <div style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'var(--bg-elevated)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', height: 52,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} style={{
            display: 'flex', alignItems: 'center', gap: 5,
            color: 'var(--text-3)', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer',
            padding: '4px 8px', borderRadius: 'var(--r-sm)',
          }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-1)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
          >
            <ChevronLeft size={14} /> Profiles
          </button>
          <span style={{ color: 'var(--border)', fontSize: 16 }}>·</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar name={profile.name} colorIdx={profile.color_idx ?? profile.colorIdx ?? 0} size={26} />
            <span style={{ fontWeight: 600, fontSize: 14 }}>{profile.name}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 2 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '5px 12px', borderRadius: 'var(--r-sm)', fontSize: 12, fontWeight: 500,
              background: activeTab === t.id ? 'var(--bg-card)' : 'none',
              color: activeTab === t.id ? 'var(--text-1)' : 'var(--text-3)',
              border: `1px solid ${activeTab === t.id ? 'var(--border)' : 'transparent'}`,
              cursor: 'pointer', transition: 'all 0.1s',
            }}>{t.icon}{t.label}</button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Flame size={14} color="#f59e0b" />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: '#f59e0b', fontWeight: 500 }}>{stats.streak}d</span>
          </div>
          <ThemeToggle theme={theme} onChange={onChangeTheme} />
        </div>
      </div>

      <main style={{ maxWidth: 820, margin: '0 auto', padding: '24px 20px' }}>

        {activeTab === 'today' && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {showQuote ? (
              <GitaQuote userId={userId} onClose={() => setShowQuote(false)} />
            ) : (
              <button onClick={() => setShowQuote(true)} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 14px', borderRadius: 'var(--r-md)',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                color: 'var(--text-3)', fontSize: 12, cursor: 'pointer', alignSelf: 'flex-start',
              }}>
                <BookOpen size={12} /> Show Gita Quote
              </button>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 2 }}>
                  {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <MiniRing done={todayTasks.filter(t => t.done).length} total={todayTasks.length} color="var(--accent)" />
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 500 }}>
                    {todayTasks.filter(t => t.done).length}<span style={{ color: 'var(--text-3)', fontSize: 12 }}>/{todayTasks.length}</span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)' }}>completed</div>
                </div>
              </div>
            </div>

            <AddTaskBar onAdd={addTask} />

            {todayTasks.length === 0 ? (
              <div style={{ padding: '48px 20px', textAlign: 'center', border: '1px dashed var(--border)', borderRadius: 'var(--r-xl)' }}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>✦</div>
                <div style={{ fontSize: 14, color: 'var(--text-2)', marginBottom: 4 }}>No tasks yet</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Add your first task for today above</div>
              </div>
            ) : (
              <>
                {todayTasks.filter(t => !t.done).length > 0 && (
                  <div>
                    <div style={sectionLabel}>Pending · {todayTasks.filter(t => !t.done).length}</div>
                    <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {todayTasks.filter(t => !t.done).map(t => (
                        <div key={t.id} className="fade-in">
                          <TaskItem task={t} onToggle={id => toggleTask(today, id)} onDelete={id => deleteTask(today, id)} onEdit={(id, f) => editTask(today, id, f)} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {todayTasks.filter(t => t.done).length > 0 && (
                  <div>
                    <div style={sectionLabel}>Completed · {todayTasks.filter(t => t.done).length}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {todayTasks.filter(t => t.done).map(t => (
                        <TaskItem key={t.id} task={t} onToggle={id => toggleTask(today, id)} onDelete={id => deleteTask(today, id)} onEdit={(id, f) => editTask(today, id, f)} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Activity History</h2>
            <div className="glass-panel" style={{ borderRadius: 'var(--r-xl)', padding: '20px' }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14, color: 'var(--text-2)' }}>
                Past Year · <span style={{ color: 'var(--green)' }}>{Object.keys(history).filter(d => (history[d] || []).some(t => t.done)).length}</span> active days
              </div>
              <TaskHeatmap history={history} onSelectDate={d => setHistoryDate(historyDate === d ? null : d)} selectedDate={historyDate} />
            </div>
            {historyDate && (
              <HistoryDayPanel date={historyDate} tasks={history[historyDate] || []} onClose={() => setHistoryDate(null)} />
            )}
            <div>
              <div style={sectionLabel}>All Days</div>
              {historyDays.length === 0 && (
                <div style={{ fontSize: 13, color: 'var(--text-3)', padding: '24px 0', textAlign: 'center' }}>No past history yet.</div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {historyDays.map(([date, tasks]) => {
                  const done = tasks.filter(t => t.done).length;
                  return (
                    <button key={date} onClick={() => setHistoryDate(historyDate === date ? null : date)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 'var(--r-lg)',
                        background: historyDate === date ? 'var(--bg-elevated)' : 'var(--bg-card)',
                        border: `1px solid ${historyDate === date ? 'var(--accent)' : 'var(--border)'}`,
                        cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'border-color 0.1s',
                      }}>
                      <div style={{ width: 38, height: 38, borderRadius: 'var(--r-md)', background: done > 0 ? 'var(--green-dim)' : 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500, color: done > 0 ? 'var(--green)' : 'var(--text-3)' }}>{tasks.length}</span>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{formatDate(date)}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
                          {done}/{tasks.length} done
                          {tasks[0]?.category && ` · ${[...new Set(tasks.map(t => t.category).filter(Boolean))].slice(0,3).join(', ')}`}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {tasks.slice(0, 3).map(t => (
                          <div key={t.id} style={{ width: 8, height: 8, borderRadius: '50%', background: t.done ? 'var(--green)' : 'var(--border)' }} />
                        ))}
                        {tasks.length > 3 && <span style={{ fontSize: 10, color: 'var(--text-3)', alignSelf: 'center' }}>+{tasks.length - 3}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'story' && renderStoryTab()}

        {activeTab === 'stats' && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>Your Stats</h2>
              <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 3 }}>Task performance only · notes are excluded from all stats</p>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <StatCard icon={<CheckCircle2 size={13} />} label="Tasks Done" value={stats.doneTasks} color="var(--green)" />
              <StatCard icon={<Circle size={13} />} label="Total Logged" value={stats.totalTasks} />
              <StatCard icon={<Activity size={13} />} label="Active Days" value={stats.activeDays} color="var(--accent)" />
              <StatCard icon={<Flame size={13} />} label="Streak" value={`${stats.streak}d`} color="var(--orange)" />
              <StatCard icon={<Smile size={13} />} label="Good Days" value={moodCounts.good} />
              <StatCard icon={<Meh size={13} />} label="Average Days" value={moodCounts.average} />
              <StatCard icon={<Frown size={13} />} label="Bad Days" value={moodCounts.bad} />
            </div>
            <div className="glass-panel" style={{ borderRadius: 'var(--r-xl)', padding: 20 }}>
              <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 14, fontWeight: 500 }}>Completion Rate</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 36, fontWeight: 500, color: 'var(--accent)' }}>
                  {stats.totalTasks > 0 ? Math.round((stats.doneTasks / stats.totalTasks) * 100) : 0}%
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ height: 8, background: 'var(--bg-elevated)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 4, width: `${stats.totalTasks > 0 ? (stats.doneTasks / stats.totalTasks) * 100 : 0}%`, background: 'var(--accent)', transition: 'width 0.6s ease' }} />
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 6 }}>{stats.doneTasks} of {stats.totalTasks} tasks completed</div>
                </div>
              </div>
            </div>
            <div className="glass-panel" style={{ borderRadius: 'var(--r-xl)', padding: 20 }}>
              <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 14, fontWeight: 500 }}>Activity Heatmap</div>
              <TaskHeatmap history={history} onSelectDate={() => {}} selectedDate={null} />
            </div>
            {stats.totalTasks > 0 && (() => {
              const allTasks = Object.values(history).flat();
              const byPriority = { low: 0, medium: 0, high: 0 };
              allTasks.forEach(t => { byPriority[t.priority] = (byPriority[t.priority] || 0) + 1; });
              return (
                <div className="glass-panel" style={{ borderRadius: 'var(--r-xl)', padding: 20 }}>
                  <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 14, fontWeight: 500 }}>Tasks by Priority</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {PRIORITIES.map(p => {
                      const cnt = byPriority[p] || 0;
                      const pct = allTasks.length > 0 ? (cnt / allTasks.length) * 100 : 0;
                      return (
                        <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ width: 54, fontSize: 11, fontFamily: 'var(--font-mono)', color: PRIORITY_COLORS[p] }}>{p}</span>
                          <div style={{ flex: 1, height: 6, background: 'var(--bg-elevated)', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: PRIORITY_COLORS[p], borderRadius: 3, transition: 'width 0.6s ease' }} />
                          </div>
                          <span style={{ width: 24, fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-2)', textAlign: 'right' }}>{cnt}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {activeTab === 'notes' && (
          <NotesPanel notes={notes} profileId={profile.id} onNotesChange={setNotes} />
        )}
      </main>
    </div>
  );
}

const sectionLabel = {
  fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-3)',
  textTransform: 'uppercase', letterSpacing: '0.1em',
  marginBottom: 8, paddingBottom: 6,
  borderBottom: '1px solid var(--border-subtle)',
};
