import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { fetchProfiles } from './lib/db';
import AuthScreen from './components/AuthScreen';
import ProfileSelector from './components/ProfileSelector';
import Dashboard from './components/Dashboard';
import ThemeToggle from './components/ThemeToggle';

export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  // Theme listener
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Auth state listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setActiveProfile(null); // Reset on auth change
    });
    return () => subscription.unsubscribe();
  }, []);

  // Load profiles when session changes
  useEffect(() => {
    if (!session?.user) { setProfiles([]); return; }
    setProfilesLoading(true);
    fetchProfiles(session.user.id)
      .then(setProfiles)
      .catch(console.error)
      .finally(() => setProfilesLoading(false));
  }, [session]);

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-root)', flexDirection: 'column', gap: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', border: '2px solid var(--accent)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!session) {
    return <AuthScreen theme={theme} onChangeTheme={setTheme} />;
  }

  return (
    <>
      {activeProfile ? (
        <Dashboard
          key={activeProfile.id}
          profile={activeProfile}
          userId={session.user.id}
          onBack={() => setActiveProfile(null)}
          theme={theme}
          onChangeTheme={setTheme}
        />
      ) : (
        <ProfileSelector
          profiles={profiles}
          userId={session.user.id}
          userEmail={session.user.email}
          onSelect={setActiveProfile}
          onProfilesChange={setProfiles}
          theme={theme}
          onChangeTheme={setTheme}
        />
      )}
    </>
  );
}
