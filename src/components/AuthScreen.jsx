import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { User, Mail, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function AuthScreen({ theme, onChangeTheme }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setLoading(true); setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError(err.message);
    setLoading(false);
  };

  const handleRegister = async () => {
    if (!email || !password || !displayName.trim()) { setError('Please fill in all fields'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true); setError('');
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName.trim() } },
    });
    if (err) setError(err.message);
    else setMessage('Account created! Check your email to confirm, then log in.');
    setLoading(false);
  };

  const handleForgot = async () => {
    if (!email) { setError('Please enter your email'); return; }
    setLoading(true); setError('');
    const { error: err } = await supabase.auth.resetPasswordForEmail(email);
    if (err) setError(err.message);
    else setMessage('Password reset link sent to your email.');
    setLoading(false);
  };

  const inputStyle = {
    width: '100%',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--r-md)',
    padding: '11px 14px 11px 40px',
    color: 'var(--text-1)',
    fontSize: 14,
    outline: 'none',
    transition: 'border-color 0.15s',
  };

  const InputWrap = ({ icon: Icon, children }) => (
    <div style={{ position: 'relative' }}>
      <Icon size={15} color="var(--text-3)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
      {children}
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-root)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), var(--purple))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 0 32px rgba(74,158,255,0.3)',
          }}>
            <Sparkles size={24} color="#fff" />
          </div>
          <div style={{ fontSize: 11, letterSpacing: '0.15em', color: 'var(--text-3)', textTransform: 'uppercase', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
            daily task manager
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em' }}>
            {mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create account' : 'Reset password'}
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 6 }}>
            {mode === 'login' ? 'Sign in to continue your journey' :
             mode === 'register' ? 'Start tracking your progress today' :
             'We\'ll send you a reset link'}
          </p>
        </div>

        {/* Card */}
        <div className="scale-in glass-panel" style={{
          padding: 28,
          borderRadius: 'var(--r-xl)',
          display: 'flex', flexDirection: 'column', gap: 14,
        }}>
          {mode === 'register' && (
            <InputWrap icon={User}>
              <input
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder="Display Name"
                style={inputStyle}
                autoFocus
              />
            </InputWrap>
          )}

          <InputWrap icon={Mail}>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email address"
              style={inputStyle}
              autoFocus={mode !== 'register'}
              onKeyDown={e => { if (e.key === 'Enter') mode === 'forgot' ? handleForgot() : mode === 'login' ? handleLogin() : handleRegister(); }}
            />
          </InputWrap>

          {mode !== 'forgot' && (
            <InputWrap icon={Lock}>
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                style={{ ...inputStyle, paddingRight: 40 }}
                onKeyDown={e => { if (e.key === 'Enter') mode === 'login' ? handleLogin() : handleRegister(); }}
              />
              <button onClick={() => setShowPw(p => !p)} style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-3)', background: 'none', border: 'none', cursor: 'pointer', padding: 2,
              }}>
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </InputWrap>
          )}

          {error && (
            <div style={{ fontSize: 12, color: 'var(--red)', background: 'var(--red-dim)', border: '1px solid rgba(240,75,75,0.2)', borderRadius: 'var(--r-sm)', padding: '8px 12px' }}>
              {error}
            </div>
          )}

          {message && (
            <div style={{ fontSize: 12, color: 'var(--green)', background: 'var(--green-dim)', border: '1px solid rgba(62,207,142,0.2)', borderRadius: 'var(--r-sm)', padding: '8px 12px' }}>
              {message}
            </div>
          )}

          <button
            onClick={mode === 'login' ? handleLogin : mode === 'register' ? handleRegister : handleForgot}
            disabled={loading}
            style={{
              width: '100%', padding: '11px 0', borderRadius: 'var(--r-md)',
              background: loading ? 'var(--bg-elevated)' : 'var(--accent)',
              color: loading ? 'var(--text-3)' : '#fff',
              fontWeight: 700, fontSize: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: 4, transition: 'all 0.15s',
            }}
          >
            {loading ? '...' : mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link'}
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4, borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
            {mode === 'login' && (
              <>
                <button onClick={() => { setMode('register'); setError(''); setMessage(''); }} style={{ fontSize: 13, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'center' }}>
                  Don't have an account? Sign up
                </button>
                <button onClick={() => { setMode('forgot'); setError(''); setMessage(''); }} style={{ fontSize: 12, color: 'var(--text-3)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'center' }}>
                  Forgot password?
                </button>
              </>
            )}
            {mode !== 'login' && (
              <button onClick={() => { setMode('login'); setError(''); setMessage(''); }} style={{ fontSize: 13, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'center' }}>
                Back to sign in
              </button>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
              <ThemeToggle theme={theme} onChange={onChangeTheme} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
