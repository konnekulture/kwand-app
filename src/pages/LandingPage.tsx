import React from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import Hero from '../components/Hero';
import MusicSection from '../components/MusicSection';
import VideoVFXSection from '../components/VideoVFXSection';
import PostsSection from '../components/PostsSection';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';
import { Play, Sparkles, AlertCircle } from 'lucide-react';

interface LandingPageProps {
  currentUser: any | null;
  currentProfile: any | null;
  onNavigate: (path: string) => void;
}

export default function LandingPage({ currentUser, currentProfile, onNavigate }: LandingPageProps) {
  
  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured) {
      alert("Supabase is not configured yet. Please define VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your settings.");
      return;
    }
    
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      console.error("Google login error:", err);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <Hero />

      {/* Visitor/Non-Authenticated CTA Banner requested by user */}
      {!currentUser && (
        <div className="max-w-5xl mx-auto px-6 mb-16" id="visitor-connect-banner">
          <div className="relative rounded-3xl border border-brand-cyan/20 bg-dark-card/30 backdrop-blur-xl p-8 md:p-12 overflow-hidden text-center flex flex-col items-center gap-6 group">
            {/* Ambient glows inside CTA banner */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-brand-cyan/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-purple/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brand-purple/20 bg-brand-purple/5 text-brand-purple text-xs font-mono tracking-wider uppercase relative z-10">
              <Sparkles size={12} className="animate-pulse" />
              Creative Network Portal
            </div>

            <h2 className="font-display font-black text-2xl md:text-4xl text-white tracking-tight leading-none max-w-2xl relative z-10 uppercase">
              Create a free account to connect with Jay Kwanda
            </h2>
            
            <p className="text-neutral-400 text-sm md:text-base max-w-xl font-sans font-light relative z-10">
              Join the official creative directory. Unlocks exclusive music demos, VFX logs, contact brief logs, and live production comments.
            </p>

            <button
              onClick={handleGoogleLogin}
              className="flex items-center gap-2.5 px-8 py-4 rounded-xl text-sm font-semibold bg-white text-black hover:bg-neutral-200 transition-all duration-300 relative z-10 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
              id="visitor-google-login-btn"
            >
              <Play size={14} className="text-brand-purple fill-brand-purple animate-ping" style={{ animationDuration: '3s' }} />
              Continue with Google
            </button>
          </div>
        </div>
      )}

      {/* Showcase sections */}
      <div className="max-w-7xl mx-auto px-1 py-1">
        <MusicSection />
        <VideoVFXSection />
        <PostsSection />
        <ContactSection />
      </div>
      
      {/* Footer */}
      <Footer />
    </div>
  );
}
