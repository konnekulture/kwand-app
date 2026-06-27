import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ContentItem, Message, SocialLink, UserProfile } from '../types';
import { 
  ShieldAlert, 
  Database, 
  MessageSquare, 
  Plus, 
  Trash2, 
  Users, 
  Music, 
  Film, 
  BookOpen, 
  Globe, 
  Eye, 
  EyeOff, 
  Check, 
  Loader2, 
  Send, 
  TrendingUp, 
  ExternalLink 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminDashboardProps {
  currentUser: any | null;
  currentProfile: any | null;
  onNavigate: (path: string) => void;
}

export default function AdminDashboard({ currentUser, currentProfile, onNavigate }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'content' | 'messages' | 'socials' | 'users'>('overview');

  // Database States
  const [contentList, setContentList] = useState<ContentItem[]>([]);
  const [messagesList, setMessagesList] = useState<any[]>([]);
  const [socialsList, setSocialsList] = useState<SocialLink[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loadingDb, setLoadingDb] = useState(false);

  // Form Inputs: Create content item
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<'audio' | 'video' | 'post' | 'vfx'>('audio');
  const [newFileURL, setNewFileURL] = useState('');
  const [newCoverURL, setNewCoverURL] = useState('');
  const [newIsPublic, setNewIsPublic] = useState(true);
  const [newAllowDownload, setNewAllowDownload] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Form Inputs: Update social link
  const [editedUrls, setEditedUrls] = useState<{ [id: string]: string }>({});

  const isAdmin = 
    currentProfile?.role === 'admin' || 
    currentUser?.email?.toLowerCase() === 'ruzimarwanda@gmail.com';

  // Fetch all tables from Supabase database
  const loadDashboardData = async () => {
    if (!isSupabaseConfigured) return;
    setLoadingDb(true);
    try {
      // 1. Fetch creative works from content_items
      const { data: contents, error: err1 } = await supabase
        .from('content_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (err1) {
        console.warn("Error loading content_items:", err1);
      } else if (contents) {
        setContentList(contents.map(c => ({
          id: c.id,
          title: c.title,
          description: c.description,
          type: c.type,
          fileURL: c.file_url,
          coverURL: c.cover_url,
          isPublic: c.is_public,
          allowDownload: c.allow_download,
          createdAt: c.created_at
        })));
      }

      // 2. Fetch inquiry messages
      const { data: messages, error: err2 } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (err2) {
        console.warn("Error loading messages:", err2);
      } else {
        setMessagesList(messages || []);
      }

      // 3. Fetch social platforms
      const { data: socials, error: err3 } = await supabase
        .from('social_links')
        .select('*');

      if (err3) {
        console.warn("Error loading social_links:", err3);
      } else if (socials) {
        setSocialsList(socials);
        const linkUrls: { [id: string]: string } = {};
        socials.forEach(s => {
          linkUrls[s.id] = s.url;
        });
        setEditedUrls(linkUrls);
      }

      // 4. Fetch registered users
      const { data: users, error: err4 } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (err4) {
        console.warn("Error loading profiles:", err4);
      } else {
        setUsersList(users || []);
      }

    } catch (error) {
      console.error("Error retrieving dashboard database data:", error);
    } finally {
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadDashboardData();
    }
  }, [isAdmin]);

  // Add new creative item (publish action)
  const handlePublishWork = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!newTitle || !newDesc) {
      setFormError('Title and description are required.');
      return;
    }

    setFormSubmitting(true);
    try {
      const payload = {
        title: newTitle,
        description: newDesc,
        type: newType,
        file_url: newFileURL || 'https://assets.mixkit.co/videos/preview/mixkit-neon-light-from-a-tunnel-in-a-futuristic-city-43224-large.mp4',
        cover_url: newCoverURL || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop',
        is_public: newIsPublic,
        allow_download: newAllowDownload
      };

      const { data: inserted, error } = await supabase
        .from('content_items')
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      
      // Update local state directly for responsive layout
      if (inserted) {
        setContentList(prev => [
          {
            id: inserted.id,
            title: inserted.title,
            description: inserted.description,
            type: inserted.type,
            fileURL: inserted.file_url,
            coverURL: inserted.cover_url,
            isPublic: inserted.is_public,
            allowDownload: inserted.allow_download,
            createdAt: inserted.created_at
          },
          ...prev
        ]);
      }

      // Reset form fields
      setNewTitle('');
      setNewDesc('');
      setNewFileURL('');
      setNewCoverURL('');
      
      alert('Content published successfully to Supabase Database!');
    } catch (error: any) {
      console.error("Failed to publish content item:", error);
      setFormError(error.message || 'Database write failed.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Delete published creative item
  const handleDeleteContent = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this item?')) return;
    try {
      const { error } = await supabase
        .from('content_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setContentList(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error("Failed to delete content document:", error);
    }
  };

  // Delete an inquiry message
  const handleDeleteMessage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this client message?')) return;
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setMessagesList(prev => prev.filter(msg => msg.id !== id));
    } catch (error) {
      console.error("Failed to delete message document:", error);
    }
  };

  // Toggle Visibility setting
  const toggleContentVisibility = async (item: ContentItem) => {
    try {
      const updatedValue = !item.isPublic;
      const { error } = await supabase
        .from('content_items')
        .update({ is_public: updatedValue })
        .eq('id', item.id);

      if (error) throw error;
      setContentList(prev => prev.map(c => c.id === item.id ? { ...c, isPublic: updatedValue } : c));
    } catch (error) {
      console.error("Failed to update visibility toggle:", error);
    }
  };

  // Save modified social Links
  const handleSaveSocialLinks = async () => {
    setLoadingDb(true);
    try {
      for (const social of socialsList) {
        const { error } = await supabase
          .from('social_links')
          .update({ url: editedUrls[social.id] })
          .eq('id', social.id);

        if (error) throw error;
      }
      
      setSocialsList(prev => prev.map(s => ({ ...s, url: editedUrls[s.id] })));
      alert('Social platform URLs saved successfully!');
    } catch (error) {
      console.error("Failed to save social links:", error);
      alert('Failed to save social links. Make sure permissions allow modifications.');
    } finally {
      setLoadingDb(false);
    }
  };

  // Access block for unauthorized accounts
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative cyber-grid">
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-red-500/10 rounded-full blur-[130px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full rounded-2xl border border-red-500/20 bg-dark-card/50 backdrop-blur-2xl p-8 text-center flex flex-col items-center gap-6"
        >
          <div className="w-16 h-16 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-500">
            <ShieldAlert size={32} />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">
              ACCESS DEVIATION DETECTED
            </h2>
            <p className="text-xs text-red-400 font-mono tracking-widest uppercase mt-1">
              Protected Area / /kwanda
            </p>
            <p className="text-neutral-400 text-sm font-sans mt-4 leading-relaxed">
              This terminal path is reserved exclusively for the platform administrator (<strong className="text-white">Jay Kwanda</strong>). Standard client sessions are restricted from accessing system variables.
            </p>
          </div>
          <button
            onClick={() => onNavigate('/')}
            className="w-full py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-neutral-200 transition-all"
          >
            Return to Showcase
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-32 px-6 bg-dark-bg/40 relative cyber-grid">
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        
        {/* Dashboard Title Panel */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 rounded-2xl border border-white/5 bg-dark-card/50 backdrop-blur-xl p-6 md:p-8">
          <div>
            <div className="flex items-center gap-2 text-brand-purple font-mono text-xs uppercase tracking-widest">
              <Database size={13} className="animate-pulse" />
              SYSTEM CONSOLE BACKEND
            </div>
            <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white mt-1 tracking-tight">
              JAY KWANDA CONTROL HUB
            </h1>
          </div>
          <button
            onClick={loadDashboardData}
            disabled={loadingDb}
            className="px-4 py-2 rounded-xl text-xs font-semibold font-mono uppercase tracking-wider border border-white/10 bg-white/5 text-neutral-300 hover:bg-white hover:text-black transition-all flex items-center gap-1.5"
            id="admin-refresh-data"
          >
            {loadingDb ? <Loader2 size={12} className="animate-spin" /> : <Database size={12} />}
            Sync DB Nodes
          </button>
        </div>

        {/* Console Nav Tabs */}
        <div className="flex flex-wrap items-center p-1.5 rounded-xl bg-dark-card/60 border border-white/5">
          {[
            { id: 'overview', label: 'Overview Matrix', icon: <Database size={14} /> },
            { id: 'content', label: 'Publishing Deck', icon: <Music size={14} /> },
            { id: 'messages', label: 'Inquiries Center', icon: <MessageSquare size={14} /> },
            { id: 'socials', label: 'Social Matrix', icon: <Globe size={14} /> },
            { id: 'users', label: 'Registered Clients', icon: <Users size={14} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-brand-purple to-brand-cyan text-white shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
              id={`admin-tab-toggle-${tab.id}`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic content rendering depending on chosen tab */}
        <div className="min-h-[40vh]">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" id="admin-panel-overview">
              {[
                { title: 'Showcase Tracks', count: contentList.filter(c => c.type === 'audio').length, desc: 'Music files loaded', color: 'text-brand-cyan border-brand-cyan/20' },
                { title: 'Video & VFX Reels', count: contentList.filter(c => c.type === 'video' || c.type === 'vfx').length, desc: 'Visual productions', color: 'text-brand-purple border-brand-purple/20' },
                { title: 'Creative Logs', count: contentList.filter(c => c.type === 'post').length, desc: 'Diary/article uploads', color: 'text-pink-500 border-pink-500/20' },
                { title: 'Total Inquiries', count: messagesList.length, desc: 'Client messages stored', color: 'text-brand-cyan border-brand-cyan/20' },
              ].map((stat, i) => (
                <div key={i} className="p-6 rounded-2xl border border-white/5 bg-dark-card/30 backdrop-blur-md">
                  <h4 className="text-neutral-400 text-xs font-mono uppercase tracking-wider">{stat.title}</h4>
                  <div className={`text-4xl font-extrabold font-display my-2 ${stat.color.split(' ')[0]}`}>{stat.count}</div>
                  <p className="text-xs text-neutral-500">{stat.desc}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'content' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="admin-panel-content">
              {/* Form panel */}
              <div className="lg:col-span-5 p-6 rounded-2xl border border-white/5 bg-dark-card/30">
                <h3 className="text-sm font-mono uppercase tracking-wider text-white mb-6">Publish New Asset</h3>
                <form onSubmit={handlePublishWork} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono text-neutral-500 uppercase">Asset Title</label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g., Midnight Synthwave Session"
                      required
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-dark-bg/60 text-white text-xs focus:outline-none focus:border-brand-cyan"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono text-neutral-500 uppercase">Asset Description</label>
                    <textarea
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Brief details about the production process..."
                      required
                      rows={3}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-dark-bg/60 text-white text-xs focus:outline-none focus:border-brand-cyan resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-mono text-neutral-500 uppercase">Asset Type</label>
                      <select
                        value={newType}
                        onChange={(e: any) => setNewType(e.target.value)}
                        className="px-3 py-2.5 rounded-xl border border-white/5 bg-dark-bg text-white text-xs focus:outline-none focus:border-brand-cyan"
                      >
                        <option value="audio">Music / Track</option>
                        <option value="video">Cinematic Video</option>
                        <option value="vfx">Visual VFX Reel</option>
                        <option value="post">Creative Log Post</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 pt-5">
                      <input
                        type="checkbox"
                        checked={newIsPublic}
                        onChange={(e) => setNewIsPublic(e.target.checked)}
                        className="rounded border-white/10"
                        id="publish-is-public"
                      />
                      <label htmlFor="publish-is-public" className="text-xs text-neutral-300 select-none">Publicly Visible</label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono text-neutral-500 uppercase">File/Media URL (Stream source)</label>
                    <input
                      type="url"
                      value={newFileURL}
                      onChange={(e) => setNewFileURL(e.target.value)}
                      placeholder="https://example.com/audio.mp3"
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-dark-bg/60 text-white text-xs focus:outline-none focus:border-brand-cyan"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono text-neutral-500 uppercase">Artwork/Cover Image URL</label>
                    <input
                      type="url"
                      value={newCoverURL}
                      onChange={(e) => setNewCoverURL(e.target.value)}
                      placeholder="https://images.unsplash.com/photo..."
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-dark-bg/60 text-white text-xs focus:outline-none focus:border-brand-cyan"
                    />
                  </div>

                  {formError && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-mono">{formError}</div>
                  )}

                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="w-full py-3 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-all flex items-center justify-center gap-2"
                  >
                    {formSubmitting ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
                    Publish to Portfolio
                  </button>
                </form>
              </div>

              {/* List panel */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <h3 className="text-sm font-mono uppercase tracking-wider text-white">Live Showcase Portfolio List ({contentList.length})</h3>
                {contentList.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl border border-white/5 bg-dark-card/20 text-neutral-500 font-mono text-xs">NO ITEMS PUBLISHED IN DATABASE</div>
                ) : (
                  <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-2">
                    {contentList.map((item) => (
                      <div key={item.id} className="p-4 rounded-xl border border-white/5 bg-dark-card/20 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <img src={item.coverURL} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          <div>
                            <h4 className="text-xs font-bold text-white max-w-[200px] truncate">{item.title}</h4>
                            <div className="flex items-center gap-1.5 text-[9px] font-mono text-neutral-500 uppercase mt-1">
                              <span>{item.type}</span>
                              <span>&bull;</span>
                              <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleContentVisibility(item)}
                            className="p-2 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 text-neutral-400 hover:text-white transition-all"
                            title="Toggle Visibility"
                          >
                            {item.isPublic ? <Eye size={12} className="text-brand-cyan" /> : <EyeOff size={12} />}
                          </button>
                          <button
                            onClick={() => handleDeleteContent(item.id)}
                            className="p-2 rounded-lg bg-red-500/10 border border-red-500/10 hover:border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                            title="Delete Item"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="flex flex-col gap-4 animate-fade-in" id="admin-panel-messages">
              <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-500">Client Inquiries Inboxes ({messagesList.length})</h3>
              {messagesList.length === 0 ? (
                <div className="p-16 rounded-2xl border border-white/5 bg-dark-card/25 text-center text-neutral-500 font-mono text-xs">NO TRANMISSIONS QUEUED</div>
              ) : (
                <div className="flex flex-col gap-4">
                  {messagesList.map((msg) => (
                    <div key={msg.id} className="p-5 rounded-xl border border-white/5 bg-dark-card/20 flex flex-col gap-3 relative">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-white text-sm font-bold font-display">{msg.sender_name}</h4>
                          <p className="text-xs text-neutral-500 font-mono">{msg.sender_email}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="p-2 rounded-lg bg-red-500/10 border border-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                          title="Delete Message"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>

                      <p className="text-neutral-300 text-xs bg-dark-bg/60 p-4 rounded-lg border border-white/5 whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                      
                      <div className="flex justify-between items-center text-[10px] font-mono text-neutral-600">
                        <span>TRANSMITTED: {new Date(msg.created_at).toLocaleString()}</span>
                        {msg.media_url && (
                          <a href={msg.media_url} target="_blank" rel="noreferrer" className="text-brand-cyan hover:underline flex items-center gap-1">
                            Media Attachment <ExternalLink size={10} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'socials' && (
            <div className="max-w-xl p-6 rounded-2xl border border-white/5 bg-dark-card/30" id="admin-panel-socials">
              <h3 className="text-sm font-mono uppercase tracking-wider text-white mb-6">Configure Media Channels</h3>
              {socialsList.length === 0 ? (
                <div className="p-8 text-center text-neutral-500 font-mono text-xs">NO SOCIAL LINKS DECLARED IN DATABASE</div>
              ) : (
                <div className="flex flex-col gap-4">
                  {socialsList.map((social) => (
                    <div key={social.id} className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">{social.platform}</label>
                      <input
                        type="url"
                        value={editedUrls[social.id] || ''}
                        onChange={(e) => setEditedUrls(prev => ({ ...prev, [social.id]: e.target.value }))}
                        className="px-4 py-2.5 rounded-xl border border-white/5 bg-dark-bg/60 text-white text-xs focus:outline-none focus:border-brand-cyan"
                      />
                    </div>
                  ))}

                  <button
                    onClick={handleSaveSocialLinks}
                    disabled={loadingDb}
                    className="mt-2 py-3 rounded-xl bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-neutral-200 transition-all flex items-center justify-center gap-1.5"
                  >
                    {loadingDb ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                    Commit Channels Changes
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="flex flex-col gap-4" id="admin-panel-users">
              <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-500">Registered Creative Directors & Clients ({usersList.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {usersList.map((usr) => (
                  <div key={usr.id} className="p-4 rounded-xl border border-white/5 bg-dark-card/25 flex items-center gap-3">
                    {usr.avatar_url ? (
                      <img src={usr.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover border border-white/10" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white font-bold">{usr.full_name?.[0] || 'U'}</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{usr.full_name || 'Anonymous Visitor'}</h4>
                      <p className="text-[10px] text-neutral-500 truncate font-mono mt-0.5">{usr.email}</p>
                      <div className="flex gap-2 items-center mt-1.5">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-mono tracking-widest uppercase ${usr.role === 'admin' ? 'bg-brand-purple/20 border border-brand-purple/20 text-brand-purple' : 'bg-white/5 text-neutral-400'}`}>
                          {usr.role}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
