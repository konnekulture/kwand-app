import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ContentItem } from '../types';
import { Play, Film, Flame, Grid, X, Eye, MonitorPlay } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function VideoVFXSection() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'vfx'>('all');
  const [activeVideo, setActiveVideo] = useState<ContentItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVideoVFX() {
      try {
        if (!isSupabaseConfigured) {
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('content_items')
          .select('*')
          .eq('is_public', true)
          .in('type', ['video', 'vfx'])
          .order('created_at', { ascending: false });

        if (error) throw error;

        const fetchedItems: ContentItem[] = (data || []).map(c => ({
          id: c.id,
          title: c.title,
          description: c.description,
          type: c.type,
          fileURL: c.file_url,
          coverURL: c.cover_url,
          isPublic: c.is_public,
          allowDownload: c.allow_download,
          createdAt: c.created_at
        }));

        setItems(fetchedItems);
      } catch (error) {
        console.error('Error fetching Video/VFX items:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchVideoVFX();
  }, []);

  const filteredItems = items.filter((item) => {
    if (activeTab === 'all') return true;
    return item.type === activeTab;
  });

  return (
    <section className="py-24 border-t border-white/5 bg-dark-bg/60 relative overflow-hidden" id="vfx">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(0,240,255,0.04),transparent_60%)] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Title and Filter Categories */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-2 text-brand-purple font-mono text-xs uppercase tracking-widest mb-3">
              <Film size={12} className="animate-pulse" />
              CINEMATICS & CG SIMULATIONS
            </div>
            <h2 className="font-display font-extrabold text-4xl md:text-5xl text-white tracking-tight">
              PROJECTIONS & SHOWREELS
            </h2>
          </div>

          {/* Filtering tabs */}
          <div className="flex items-center p-1.5 rounded-xl bg-dark-card/60 border border-white/5 self-start">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
                activeTab === 'all'
                  ? 'bg-gradient-to-r from-brand-purple to-brand-cyan text-white shadow-lg'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Grid size={12} />
              All Works
            </button>
            <button
              onClick={() => setActiveTab('video')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
                activeTab === 'video'
                  ? 'bg-brand-purple text-white shadow-lg shadow-brand-purple/20'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Film size={12} />
              Videos
            </button>
            <button
              onClick={() => setActiveTab('vfx')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
                activeTab === 'vfx'
                  ? 'bg-brand-cyan text-black font-semibold shadow-lg shadow-brand-cyan/20'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Flame size={12} />
              VFX Reels
            </button>
          </div>
        </div>

        {/* Portfolio Gallery Grid */}
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-4 text-neutral-500">
            <Film size={36} className="animate-pulse text-brand-cyan" />
            <p className="font-mono text-xs tracking-wider uppercase">Gathering Visual Records...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="h-64 rounded-2xl border border-white/5 bg-dark-card/30 flex flex-col items-center justify-center gap-2 text-neutral-500">
            <Film size={32} />
            <p className="text-sm font-medium">No projects found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                whileHover={{ y: -8 }}
                className="group relative rounded-2xl border border-white/5 bg-dark-card/30 overflow-hidden cursor-pointer"
                onClick={() => setActiveVideo(item)}
                id={`video-card-${idx}`}
              >
                {/* Cover Image/Thumbnail */}
                <div className="relative aspect-video w-full overflow-hidden bg-neutral-900 border-b border-white/5">
                  <img
                    src={item.coverURL}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  
                  {/* Neon overlay cover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-transparent to-transparent opacity-80" />
                  
                  {/* Floating type indicator label */}
                  <div className="absolute top-4 left-4">
                    <span className={`px-2.5 py-1 rounded-lg text-[9px] font-mono tracking-wider uppercase ${
                      item.type === 'vfx'
                        ? 'bg-brand-cyan/20 border border-brand-cyan/30 text-brand-cyan'
                        : 'bg-brand-purple/20 border border-brand-purple/30 text-brand-purple'
                    }`}>
                      {item.type}
                    </span>
                  </div>

                  {/* Dynamic Play icon hovering state */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
                      <Play size={20} className="text-white ml-0.5" fill="white" />
                    </div>
                  </div>
                </div>

                {/* Info and Description */}
                <div className="p-6">
                  <h3 className="font-display font-bold text-lg text-white group-hover:text-brand-cyan transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-neutral-400 font-sans mt-2 line-clamp-2 leading-relaxed h-[36px]">
                    {item.description}
                  </p>
                  
                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[10px] text-neutral-500 font-mono">
                      {new Date(item.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                    </span>
                    <span className="text-xs font-mono text-brand-cyan group-hover:underline flex items-center gap-1">
                      <Eye size={12} />
                      Stream Project
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Cinematic Lightbox Custom Modal Player */}
        <AnimatePresence>
          {activeVideo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl p-6"
              onClick={() => setActiveVideo(null)}
              id="video-lightbox-overlay"
            >
              <button
                onClick={() => setActiveVideo(null)}
                className="absolute top-6 right-6 p-2 rounded-xl text-neutral-400 hover:text-white bg-white/5 border border-white/5"
              >
                <X size={20} />
              </button>

              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="w-full max-w-5xl rounded-3xl overflow-hidden border border-white/10 bg-dark-card flex flex-col shadow-2xl"
                onClick={(e) => e.stopPropagation()}
                id="video-lightbox-container"
              >
                {/* HTML5 video element player */}
                <div className="relative aspect-video w-full bg-black">
                  <video
                    src={activeVideo.fileURL}
                    controls
                    autoPlay
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Sub-header descriptions */}
                <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6 justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono tracking-wider uppercase ${
                        activeVideo.type === 'vfx'
                          ? 'bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan'
                          : 'bg-brand-purple/10 border border-brand-purple/20 text-brand-purple'
                      }`}>
                        {activeVideo.type} Collection
                      </span>
                      <span className="text-xs text-neutral-500 font-mono">
                        Published: {new Date(activeVideo.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                      </span>
                    </div>

                    <h3 className="font-display font-extrabold text-2xl text-white mt-3 tracking-tight">
                      {activeVideo.title}
                    </h3>
                    <p className="text-neutral-400 text-sm font-sans mt-2 leading-relaxed">
                      {activeVideo.description}
                    </p>
                  </div>

                  {activeVideo.allowDownload && (
                    <a
                      href={activeVideo.fileURL}
                      download={`${activeVideo.title}.mp4`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-neutral-200 transition-all flex items-center gap-2 self-start shrink-0"
                    >
                      <MonitorPlay size={16} />
                      Download HD Source
                    </a>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
