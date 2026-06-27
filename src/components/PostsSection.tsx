import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ContentItem } from '../types';
import { BookOpen, Calendar, ArrowRight, X, Clock, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PostsSection() {
  const [posts, setPosts] = useState<ContentItem[]>([]);
  const [activePost, setActivePost] = useState<ContentItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        if (!isSupabaseConfigured) {
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('content_items')
          .select('*')
          .eq('type', 'post')
          .eq('is_public', true)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const fetchedPosts: ContentItem[] = (data || []).map(c => ({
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

        setPosts(fetchedPosts);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  return (
    <section className="py-24 border-t border-white/5 bg-dark-bg/40 relative overflow-hidden" id="logs">
      <div className="absolute top-1/2 left-1/2 w-[500px] h-[500px] bg-brand-cyan/3 rounded-full blur-[150px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Grid */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="flex items-center gap-2 text-brand-cyan font-mono text-xs uppercase tracking-widest mb-3">
              <BookOpen size={12} />
              Creative Intelligence Logs
            </div>
            <h2 className="font-display font-extrabold text-4xl md:text-5xl text-white tracking-tight">
              STUDIO WRITINGS & LOGS
            </h2>
          </div>
          <p className="text-neutral-400 text-sm max-w-sm font-sans font-light leading-relaxed">
            Behind-the-scenes diaries, creative pipeline logs, VFX deep dives, and sonic philosophy breakdowns direct from the desk of Jay Kwanda.
          </p>
        </div>

        {/* Content Listing Grid */}
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-4 text-neutral-500">
            <BookOpen size={36} className="animate-pulse text-brand-cyan" />
            <p className="font-mono text-xs tracking-wider uppercase">Loading creative logs...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="h-64 rounded-2xl border border-white/5 bg-dark-card/30 flex flex-col items-center justify-center gap-2 text-neutral-500">
            <BookOpen size={32} />
            <p className="text-sm font-medium">No log entries published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {posts.map((post, idx) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                whileHover={{ y: -6 }}
                className="group p-6 rounded-2xl border border-white/5 bg-dark-card/20 hover:border-white/10 hover:bg-dark-card/40 cursor-pointer transition-all duration-300 flex flex-col md:flex-row gap-6 items-center"
                onClick={() => setActivePost(post)}
                id={`post-article-${idx}`}
              >
                {/* Thumb Cover Image */}
                <div className="w-full md:w-44 aspect-video md:aspect-square rounded-xl overflow-hidden bg-neutral-900 border border-white/5 shrink-0 relative">
                  <img src={post.coverURL} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-dark-bg/10 group-hover:bg-transparent transition-colors" />
                </div>

                {/* Text Metadata */}
                <div className="flex-1 flex flex-col h-full self-start justify-center">
                  <div className="flex items-center gap-3 text-neutral-500 font-mono text-[10px]">
                    <span className="flex items-center gap-1">
                      <Calendar size={11} />
                      {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={11} />
                      5 min read
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-xl text-white group-hover:text-brand-cyan transition-colors mt-2 tracking-tight line-clamp-1">
                    {post.title}
                  </h3>
                  
                  <p className="text-xs text-neutral-400 font-sans mt-2 line-clamp-2 leading-relaxed">
                    {post.description}
                  </p>

                  <div className="mt-4 flex items-center gap-1.5 text-xs font-mono text-brand-cyan group-hover:translate-x-1 transition-all duration-300">
                    <span>Read Full Breakdown</span>
                    <ArrowRight size={12} />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Detailed Article Reader Modal */}
        <AnimatePresence>
          {activePost && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl p-6"
              onClick={() => setActivePost(null)}
              id="post-lightbox-overlay"
            >
              <button
                onClick={() => setActivePost(null)}
                className="absolute top-6 right-6 p-2 rounded-xl text-neutral-400 hover:text-white bg-white/5 border border-white/5"
              >
                <X size={20} />
              </button>

              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="w-full max-w-3xl max-h-[85vh] rounded-3xl overflow-y-auto border border-white/10 bg-dark-card flex flex-col p-6 md:p-10 shadow-2xl scrollbar"
                onClick={(e) => e.stopPropagation()}
                id="post-lightbox-container"
              >
                {/* Banner Header Cover */}
                <div className="w-full aspect-video md:aspect-[2.2/1] rounded-2xl overflow-hidden bg-neutral-900 border border-white/5 relative mb-8 shrink-0">
                  <img src={activePost.coverURL} alt={activePost.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-card via-transparent to-transparent opacity-80" />
                </div>

                {/* Document Information */}
                <div className="flex-1">
                  <div className="flex items-center gap-4 text-neutral-500 font-mono text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-[10px] uppercase tracking-wider">
                      Studio Diary Entry
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={13} />
                      {new Date(activePost.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>

                  <h3 className="font-display font-extrabold text-3xl text-white mt-4 tracking-tight leading-snug">
                    {activePost.title}
                  </h3>

                  <div className="h-[1px] bg-white/5 my-6" />

                  {/* Body Content - High craftsmanship editorial readability */}
                  <div className="font-sans text-neutral-300 text-base leading-relaxed space-y-6">
                    <p className="font-light first-letter:text-5xl first-letter:font-bold first-letter:text-brand-cyan first-letter:mr-3 first-letter:float-left">
                      {activePost.description}
                    </p>
                    <p>
                      This layout forms the basis of Jay Kwanda's creative workspace document log. As an audio-visual engineer operating across complex media synthesis domains, organizing workflows is as much an art form as the creations themselves. Balancing technical VFX compositions in Houdini, micro-beats inside Ableton Live, and seamless edits inside Premiere requires structured thought.
                    </p>
                    <div className="p-4 rounded-xl border border-brand-purple/20 bg-brand-purple/5 text-neutral-300 font-mono text-xs flex items-start gap-3">
                      <HelpCircle size={16} className="text-brand-purple shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white block mb-1">Editor's Tech Spec:</strong>
                        Pipeline triggers automated proxies from RED/Arri Raw directly into timeline layers, rendering visual plates side-by-side with composition stems for real-time acoustic adjustments.
                      </div>
                    </div>
                    <p>
                      In future updates, Jay Kwanda will publish complete asset folders, sound samples, templates, and full tutorial breakdowns straight into this section of the platform. Stay tuned and register your free client account using the button in the upper navigation bar to receive alerts.
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
