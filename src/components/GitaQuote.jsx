import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, BookOpen, X } from 'lucide-react';
import { fetchRandomVerse } from '../lib/gita';
import { logQuote } from '../lib/db';

export default function GitaQuote({ userId, onClose }) {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadQuote = useCallback(async () => {
    setLoading(true);
    const v = await fetchRandomVerse();
    setQuote(v);
    if (userId) logQuote(userId, v);
    setLoading(false);
  }, [userId]);

  useEffect(() => { loadQuote(); }, [loadQuote]);

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(167,139,250,0.08), rgba(74,158,255,0.08))',
      border: '1px solid rgba(167,139,250,0.2)',
      borderRadius: 'var(--r-xl)',
      padding: '20px 22px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative glow */}
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 120, height: 120, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(167,139,250,0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 'var(--r-md)', flexShrink: 0,
          background: 'linear-gradient(135deg, var(--purple-dim), var(--accent-dim))',
          border: '1px solid rgba(167,139,250,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <BookOpen size={16} color="var(--purple)" />
        </div>

        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: 10, fontFamily: 'var(--font-mono)', letterSpacing: '0.12em',
            color: 'var(--purple)', textTransform: 'uppercase', marginBottom: 8,
          }}>
            Bhagavad Gita{quote && !loading ? ` · Chapter ${quote.chapter}, Verse ${quote.verse}` : ''}
          </div>

          {loading ? (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', color: 'var(--text-3)', fontSize: 13 }}>
              <RefreshCw size={12} style={{ animation: 'spin 1s linear infinite' }} />
              Loading wisdom…
            </div>
          ) : quote ? (
            <>
              {quote.text && (
                <div style={{
                  fontSize: 13, color: 'var(--text-2)', fontStyle: 'italic',
                  marginBottom: 8, lineHeight: 1.6,
                  fontFamily: quote.text.match(/[\u0900-\u097F]/) ? 'serif' : 'var(--font-ui)',
                }}>
                  "{quote.text}"
                </div>
              )}
              <div style={{ fontSize: 13, color: 'var(--text-1)', lineHeight: 1.6, marginBottom: 4 }}>
                {quote.translation}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-3)' }}>— {quote.speaker || 'Lord Krishna'}</div>
            </>
          ) : null}
        </div>

        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <button onClick={loadQuote} disabled={loading} title="New verse" style={{
            width: 28, height: 28, borderRadius: 'var(--r-sm)',
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: loading ? 'not-allowed' : 'pointer', color: 'var(--text-3)',
            transition: 'all 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-1)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
          >
            <RefreshCw size={12} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          </button>
          {onClose && (
            <button onClick={onClose} title="Dismiss" style={{
              width: 28, height: 28, borderRadius: 'var(--r-sm)',
              background: 'var(--bg-elevated)', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-3)',
            }}>
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
