import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { User } from '@supabase/supabase-js';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import { Loader2, AlertCircle } from 'lucide-react';

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentProfile, setCurrentProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync state with browser location
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    // Scroll to top on navigation, unless it's an anchor jump
    if (!path.startsWith('#')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Helper to fetch or create a user profile in Supabase Database
  const fetchOrCreateProfile = async (user: User) => {
    try {
      if (!isSupabaseConfigured) return null;

      // 1. Check if the profile already exists
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (profile) {
        setCurrentProfile(profile);
        return profile;
      }

      // 2. If it does not exist, upsert/create it as client-side fallback
      const fullName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Creative Partner';
      const avatarUrl = user.user_metadata?.avatar_url || user.user_metadata?.picture || '';
      const isOwner = user.email?.toLowerCase() === 'ruzimarwanda@gmail.com';
      const role = isOwner ? 'admin' : 'user';

      const newProfile = {
        id: user.id,
        full_name: fullName,
        email: user.email,
        avatar_url: avatarUrl,
        role: role,
        last_login: new Date().toISOString()
      };

      const { data: created, error: insertErr } = await supabase
        .from('profiles')
        .upsert(newProfile)
        .select()
        .maybeSingle();

      if (created) {
        setCurrentProfile(created);
        return created;
      } else {
        console.warn("Could not insert profile (RLS or database rules), using client state:", insertErr);
        setCurrentProfile(newProfile);
        return newProfile;
      }
    } catch (err) {
      console.error("Error managing user profile:", err);
      return null;
    }
  };

  // Listen to Supabase Auth State Changes
  useEffect(() => {
    const checkSessionAndSubscribe = async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      try {
        // Fetch current session
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setCurrentUser(session.user);
          await fetchOrCreateProfile(session.user);
        } else {
          setCurrentUser(null);
          setCurrentProfile(null);
        }
      } catch (err) {
        console.error("Session fetch error:", err);
      } finally {
        setLoading(false);
      }

      // Setup live auth state listener
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          setCurrentUser(session.user);
          await fetchOrCreateProfile(session.user);
        } else {
          setCurrentUser(null);
          setCurrentProfile(null);
        }
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    };

    checkSessionAndSubscribe();
  }, []);

  // Protect Admin Route: /kwanda is for 'admin' only
  useEffect(() => {
    if (!loading) {
      if (currentPath === '/kwanda') {
        const isAdmin = 
          currentProfile?.role === 'admin' || 
          currentUser?.email?.toLowerCase() === 'ruzimarwanda@gmail.com';
        
        if (!isAdmin) {
          console.warn("Access Denied to /kwanda. Redirecting to home.");
          navigateTo('/');
        }
      }
    }
  }, [currentPath, currentUser, currentProfile, loading]);

  const handleAuthSuccess = () => {
    const isOwner = supabase.auth.getUser().then(({ data }) => {
      const email = data.user?.email || '';
      if (email.toLowerCase() === 'ruzimarwanda@gmail.com') {
        navigateTo('/kwanda');
      } else {
        navigateTo('/');
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center gap-4 text-neutral-400 font-mono text-xs uppercase tracking-widest">
        <Loader2 size={36} className="animate-spin text-brand-cyan" />
        Booting up creative portfolio matrix...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg select-none">
      {/* Dynamic Header */}
      <Navbar 
        currentPath={currentPath} 
        onNavigate={navigateTo} 
        currentUser={currentUser}
        currentProfile={currentProfile}
      />

      {/* Render matching view panel based on current path */}
      <main className="min-h-[80vh]">
        {(() => {
          switch (currentPath) {
            case '/kwanda':
              return <AdminDashboard currentUser={currentUser} currentProfile={currentProfile} onNavigate={navigateTo} />;
            case '/profile':
              return <ProfilePage currentUser={currentUser} currentProfile={currentProfile} onNavigate={navigateTo} />;
            case '/auth':
              return <AuthPage onSuccess={handleAuthSuccess} />;
            case '/':
            default:
              return (
                <LandingPage 
                  currentUser={currentUser} 
                  currentProfile={currentProfile} 
                  onNavigate={navigateTo} 
                />
              );
          }
        })()}
      </main>
    </div>
  );
}
