import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { LogIn, UserPlus, Mail, Lock, User, Sparkles, Loader2, Play, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthPageProps {
  onSuccess: () => void;
}

export default function AuthPage({ onSuccess }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (!isSupabaseConfigured) {
      setError('Supabase credentials are not configured yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your settings.');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        // Sign In
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (authError) throw authError;

        onSuccess();
      } else {
        // Register New Account
        if (!name.trim()) {
          setError('Display name is required.');
          setLoading(false);
          return;
        }

        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              name: name,
            },
          },
        });

        if (authError) throw authError;

        // Check if session is already active (auto-login enabled)
        if (data.session) {
          onSuccess();
        } else {
          setSuccessMsg('Registration initiated successfully! Please check your email for verification if email confirmation is enabled in your Supabase project, or sign in now.');
          setIsLogin(true);
        }
      }
    } catch (err: any) {
      console.error('Authentication Error:', err);
      setError(err.message || 'Authentication failed. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Google Provider integration
  const handleGoogleSignIn = async () => {
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (!isSupabaseConfigured) {
      setError('Supabase is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your settings.');
      setLoading(false);
      return;
    }

    try {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (authError) throw authError;
    } catch (err: any) {
      console.error('Google Auth Error:', err);
      setError(err.message || 'Google Auth error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-24 px-6 relative cyber-grid">
      <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-brand-cyan/10 rounded-full blur-[130px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md rounded-2xl border border-white/5 bg-dark-card/45 backdrop-blur-2xl p-6 md:p-8 relative"
        id="auth-box-container"
      >
        {/* Top visual heading */}
        <div className="flex flex-col items-center text-center gap-2 mb-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-tr from-brand-purple to-brand-cyan p-[1px] relative">
            <div className="w-full h-full bg-dark-bg rounded-[15px] flex items-center justify-center font-display font-black text-xl text-white">
              JK
            </div>
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-purple to-brand-cyan rounded-2xl blur-md opacity-30" />
          </div>
          <h2 className="font-display font-extrabold text-2xl text-white mt-3 tracking-tight">
            {isLogin ? 'CONNECT TO THE HUB' : 'INITIATE VISITOR ACCESS'}
          </h2>
          <p className="text-xs text-neutral-400 font-mono tracking-wider uppercase">
            Jay Kwanda Creative Matrix Platform
          </p>
        </div>

        {/* Warning if Supabase is not configured */}
        {!isSupabaseConfigured && (
          <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex gap-3 items-start">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-bold uppercase tracking-wider mb-1">Configuration Needed</p>
              Please click "Settings" (or Secrets) in the bottom-left of AI Studio to add your Supabase variables:
              <ul className="list-disc list-inside mt-1 space-y-0.5 font-mono text-[10px]">
                <li>VITE_SUPABASE_URL</li>
                <li>VITE_SUPABASE_ANON_KEY</li>
              </ul>
            </div>
          </div>
        )}

        {/* Tab triggers */}
        <div className="flex items-center p-1 rounded-xl bg-dark-bg/60 border border-white/5 mb-6">
          <button
            onClick={() => { setIsLogin(true); setError(''); setSuccessMsg(''); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
              isLogin ? 'bg-white/5 text-white border border-white/5 font-semibold' : 'text-neutral-500 hover:text-neutral-300'
            }`}
            id="auth-toggle-login"
          >
            <LogIn size={13} />
            Sign In
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(''); setSuccessMsg(''); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
              !isLogin ? 'bg-white/5 text-white border border-white/5 font-semibold' : 'text-neutral-500 hover:text-neutral-300'
            }`}
            id="auth-toggle-register"
          >
            <UserPlus size={13} />
            Register
          </button>
        </div>

        {/* Standard Form */}
        <form onSubmit={handleAuth} className="flex flex-col gap-4">
          {!isLogin && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                Your Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Creative Partner"
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/5 bg-dark-bg/40 text-white text-sm focus:outline-none focus:border-brand-cyan transition-colors"
                  id="auth-name-input"
                />
                <User size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                disabled={loading}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/5 bg-dark-bg/40 text-white text-sm focus:outline-none focus:border-brand-cyan transition-colors"
                id="auth-email-input"
              />
              <Mail size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
              Security Code / Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                required
                disabled={loading}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/5 bg-dark-bg/40 text-white text-sm focus:outline-none focus:border-brand-cyan transition-colors"
                id="auth-password-input"
              />
              <Lock size={15} className="absolute left-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-mono">
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-white text-black hover:bg-neutral-200 active:scale-98 transition-all w-full mt-2"
            id="auth-submit-btn"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : isLogin ? (
              <>
                <LogIn size={15} />
                Confirm Sign In
              </>
            ) : (
              <>
                <UserPlus size={15} />
                Activate Account
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="h-[1px] bg-white/5 flex-grow" />
          <span className="text-[9px] font-mono uppercase text-neutral-600">Secure SSO Auth</span>
          <div className="h-[1px] bg-white/5 flex-grow" />
        </div>

        {/* Google SSO Button */}
        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold border border-white/10 bg-white/5 text-neutral-200 hover:bg-white hover:text-black transition-all w-full"
          id="auth-google-btn"
        >
          <Play size={14} className="text-brand-purple fill-brand-purple" />
          Continue with Google
        </button>
      </motion.div>
    </div>
  );
}
