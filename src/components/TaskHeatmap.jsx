import React, { useMemo, useState } from 'react';
import { buildHeatmapData } from '../utils/storage';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function heatColor(count) {
  if (count === 0) return 'var(--bg-hover)';
  if (count === 1) return 'color-mix(in srgb, var(--green) 30%, transparent)';
  if (count <= 3) return 'color-mix(in srgb, var(--green) 55%, transparent)';
  if (count <= 6) return 'color-mix(in srgb, var(--green) 80%, transparent)';
  return 'var(--green)';
}

export default function TaskHeatmap({ history, onSelectDate, selectedDate }) {
  const [tooltip, setTooltip] = useState(null);
  const cells = useMemo(() => buildHeatmapData(history), [history]);

  // Group into weeks
  const weeks = useMemo(() => {
    const w = [];
    for (let i = 0; i < cells.length; i += 7) w.push(cells.slice(i, i + 7));
    return w;
  }, [cells]);

  // Month labels
  const monthLabels = useMemo(() => {
    const labels = [];
    let last = -1;
    weeks.forEach((week, wi) => {
      const day = week.find(d => d);
      if (day) {
        const m = new Date(day.date + 'T00:00:00').getMonth();
        if (m !== last) { labels.push({ m, wi }); last = m; }
      }
    });
    return labels;
  }, [weeks]);

  const cell = 11, gap = 3;

  return (
    <div style={{ position: 'relative', userSelect: 'none' }}>
      <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 'max-content' }}>
          {/* Month row */}
          <div style={{ display: 'flex', paddingLeft: 26 }}>
            {weeks.map((_, wi) => {
              const lbl = monthLabels.find(l => l.wi === wi);
              return (
                <div key={wi} style={{ width: cell + gap, fontSize: 9, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                  {lbl ? MONTHS[lbl.m] : ''}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 2 }}>
            {/* Day labels */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: gap, marginRight: 4, width: 18 }}>
              {['','M','','W','','F',''].map((d, i) => (
                <div key={i} style={{ height: cell, fontSize: 9, color: 'var(--text-3)', fontFamily: 'var(--font-mono)', lineHeight: `${cell}px` }}>{d}</div>
              ))}
            </div>

            {/* Cells */}
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap }}>
                {week.map((day, di) => {
                  const isSelected = day.date === selectedDate;
                  const hasData = day.count > 0;
                  return (
                    <div
                      key={di}
                      onClick={() => hasData && onSelectDate(day.date)}
                      onMouseEnter={e => {
                        const rect = e.target.getBoundingClientRect();
                        setTooltip({ date: day.date, count: day.count, x: rect.left, y: rect.top });
                      }}
                      onMouseLeave={() => setTooltip(null)}
                      style={{
                        width: cell, height: cell, borderRadius: 2,
                        background: heatColor(day.count),
                        cursor: hasData ? 'pointer' : 'default',
                        outline: isSelected ? '2px solid var(--accent)' : 'none',
                        outlineOffset: 1,
                        transition: 'opacity 0.1s',
                        flexShrink: 0,
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end', marginTop: 4, paddingRight: 4 }}>
            <span style={{ fontSize: 9, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>Less</span>
            {[0,1,3,5,8].map(c => (
              <div key={c} style={{ width: cell, height: cell, borderRadius: 2, background: heatColor(c) }} />
            ))}
            <span style={{ fontSize: 9, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>More</span>
          </div>
        </div>
      </div>

      {/* Floating tooltip */}
      {tooltip && (
        <div style={{
          position: 'fixed', top: tooltip.y - 36, left: tooltip.x - 20,
          background: 'var(--bg-elevated)', border: '1px solid var(--border)',
          borderRadius: 'var(--r-sm)', padding: '4px 8px',
          fontSize: 11, color: 'var(--text-1)', pointerEvents: 'none',
          zIndex: 9999, whiteSpace: 'nowrap',
          fontFamily: 'var(--font-mono)',
        }}>
          {tooltip.count} task{tooltip.count !== 1 ? 's' : ''} · {tooltip.date}
        </div>
      )}
    </div>
  );
}
