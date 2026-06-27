import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ShieldCheck, Mail, Calendar, Sparkles, MessageSquare, Edit2, Loader2, Save, CheckSquare } from 'lucide-react';
import { motion } from 'motion/react';

interface ProfilePageProps {
  currentUser: any | null;
  currentProfile: any | null;
  onNavigate: (path: string) => void;
}

export default function ProfilePage({ currentUser, currentProfile, onNavigate }: ProfilePageProps) {
  const [sentMessages, setSentMessages] = useState<any[]>([]);
  const [nameInput, setNameInput] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    const fetchSentMessages = async () => {
      if (!currentUser || !isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      try {
        setNameInput(currentProfile?.full_name || currentUser.user_metadata?.full_name || '');
        
        // Fetch sent messages from Supabase messages table
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('sender_email', currentUser.email)
          .order('created_at', { ascending: false });

        if (error) {
          console.warn("Could not fetch user messages (table might not be fully configured yet):", error);
        } else {
          setSentMessages(data || []);
        }
      } catch (err) {
        console.error("Error loading messages info:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSentMessages();
  }, [currentUser, currentProfile]);

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !nameInput.trim() || !isSupabaseConfigured) return;

    setUpdating(true);
    setStatusMessage('');

    try {
      // 1. Update Profile in Supabase profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ full_name: nameInput })
        .eq('id', currentUser.id);

      if (profileError) throw profileError;

      // 2. Optionally, update user metadata in Auth
      await supabase.auth.updateUser({
        data: { full_name: nameInput }
      });

      setIsEditing(false);
      setStatusMessage('Display name updated successfully.');
      
      // Reload profile window or refresh page
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error: any) {
      console.error("Error updating user details:", error);
      setStatusMessage(`Failed to update details: ${error.message || 'Error occurred'}`);
    } finally {
      setUpdating(false);
    }
  };

  if (!currentUser || !currentProfile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 gap-4">
        <ShieldCheck size={48} className="text-red-500" />
        <h2 className="text-2xl font-bold text-white uppercase tracking-wider">ACCESS BLOCKED</h2>
        <p className="text-neutral-400 max-w-sm">Please sign in or register your account to view profile settings.</p>
        <button
          onClick={() => onNavigate('/auth')}
          className="mt-2 px-6 py-3 rounded-xl bg-gradient-to-r from-brand-purple to-brand-cyan text-white text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          Sign In Now
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-32 px-6 cyber-grid">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        
        {/* Profile Card Header */}
        <div className="rounded-2xl border border-white/5 bg-dark-card/45 backdrop-blur-xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
            {/* Avatar block */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-brand-purple to-brand-cyan p-[2px]">
              {currentProfile.avatar_url ? (
                <img 
                  src={currentProfile.avatar_url} 
                  alt={currentProfile.full_name || 'User'} 
                  className="w-full h-full rounded-full object-cover border border-dark-bg animate-pulse"
                  referrerPolicy="no-referrer"
                  style={{ animationDuration: '3s' }}
                />
              ) : (
                <div className="w-full h-full rounded-full bg-dark-bg flex items-center justify-center text-white font-bold text-3xl">
                  {(currentProfile.full_name || currentProfile.email || 'U')[0]?.toUpperCase()}
                </div>
              )}
            </div>

            {/* Profile text edits */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                {isEditing ? (
                  <form onSubmit={handleUpdateName} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      required
                      className="px-3 py-1.5 rounded-lg border border-white/10 bg-dark-bg text-white text-sm focus:outline-none focus:border-brand-cyan"
                      id="profile-name-edit"
                    />
                    <button
                      type="submit"
                      disabled={updating}
                      className="p-2 rounded-lg bg-brand-cyan text-black hover:opacity-80 transition-opacity"
                    >
                      {updating ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    </button>
                  </form>
                ) : (
                  <>
                    <h2 className="font-display font-extrabold text-3xl text-white tracking-tight">
                      {currentProfile.full_name || 'Creative Guest'}
                    </h2>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
                      title="Edit Profile Name"
                      id="profile-name-edit-toggle"
                    >
                      <Edit2 size={14} />
                    </button>
                  </>
                )}

                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase ${
                  currentProfile.role === 'admin' 
                    ? 'bg-brand-purple/20 border border-brand-purple/30 text-brand-purple' 
                    : 'bg-white/10 border border-white/5 text-neutral-300'
                }`}>
                  {currentProfile.role || 'user'} ACCOUNT
                </span>
              </div>

              {statusMessage && (
                <p className="text-xs text-brand-cyan font-mono mt-1.5">{statusMessage}</p>
              )}

              <div className="flex flex-col md:flex-row md:items-center gap-4 text-neutral-400 text-xs font-mono mt-4">
                <span className="flex items-center gap-1.5 justify-center md:justify-start">
                  <Mail size={13} />
                  {currentProfile.email || currentUser.email}
                </span>
                <span className="hidden md:inline text-neutral-700">|</span>
                <span className="flex items-center gap-1.5 justify-center md:justify-start">
                  <Calendar size={13} />
                  Joined: {new Date(currentProfile.created_at || currentUser.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Message Logs History Grid */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-neutral-400">
            <MessageSquare size={16} />
            <h3 className="font-display font-bold text-lg text-white">YOUR SUBMITTED PROJECT BRIEFS ({sentMessages.length})</h3>
          </div>

          {loading ? (
            <div className="p-12 text-center text-neutral-500 flex flex-col items-center justify-center gap-2">
              <Loader2 size={20} className="animate-spin text-brand-cyan" />
              <p className="text-xs font-mono">Synchronizing briefs log...</p>
            </div>
          ) : sentMessages.length === 0 ? (
            <div className="rounded-2xl border border-white/5 bg-dark-card/25 p-12 text-center text-neutral-500 flex flex-col items-center justify-center gap-2">
              <MessageSquare size={24} />
              <p className="text-sm font-medium">You haven't submitted any creative project briefs yet.</p>
              <a href="#contact" className="text-xs text-brand-cyan font-mono hover:underline mt-1">Submit your first brief now &rarr;</a>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {sentMessages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className="p-5 rounded-xl border border-white/5 bg-dark-card/30 flex flex-col gap-3 relative"
                  id={`profile-message-item-${idx}`}
                >
                  <div className="flex justify-between items-center text-[10px] font-mono text-neutral-500">
                    <span>TRANSMISSION REF ID: {msg.id.substring(0, 8).toUpperCase()}</span>
                    <span>{new Date(msg.created_at).toLocaleString()}</span>
                  </div>

                  <p className="text-neutral-200 text-sm leading-relaxed font-sans bg-dark-bg/40 p-4 rounded-lg border border-white/5">
                    {msg.message}
                  </p>

                  {msg.media_url && (
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-neutral-500">Provided URL Reference:</span>
                      <a href={msg.media_url} target="_blank" rel="noreferrer" className="text-brand-cyan hover:underline truncate max-w-[280px] md:max-w-md">
                        {msg.media_url}
                      </a>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 text-[10px] text-brand-cyan font-mono uppercase bg-brand-cyan/5 border border-brand-cyan/10 px-2.5 py-1 rounded-lg self-start">
                    <CheckSquare size={11} className="shrink-0" />
                    <span>Brief Saved - Queued for Jay's review</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
