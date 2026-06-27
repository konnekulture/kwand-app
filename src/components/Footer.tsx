import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { SocialLink } from '../types';
import { Youtube, Instagram, Twitter, Music, Play, ExternalLink } from 'lucide-react';

export default function Footer() {
  const [socials, setSocials] = useState<SocialLink[]>([]);

  useEffect(() => {
    async function fetchSocials() {
      try {
        if (!isSupabaseConfigured) return;
        const { data, error } = await supabase
          .from('social_links')
          .select('*');

        if (error) throw error;
        setSocials(data || []);
      } catch (error) {
        console.error('Error fetching social links:', error);
      }
    }
    fetchSocials();
  }, []);

  const getIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('youtube')) return <Youtube size={16} />;
    if (p.includes('instagram')) return <Instagram size={16} />;
    if (p.includes('twitter') || p.includes('x')) return <Twitter size={16} />;
    if (p.includes('soundcloud') || p.includes('music')) return <Music size={16} />;
    return <Play size={16} />;
  };

  return (
    <footer className="border-t border-white/5 bg-dark-bg/80 py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        
        {/* Left Branding */}
        <div className="text-center md:text-left">
          <p className="font-display font-bold text-sm tracking-widest text-white uppercase">
            JAY KWANDA
          </p>
          <p className="text-[10px] text-neutral-500 font-mono mt-1 uppercase tracking-wider">
            &copy; {new Date().getFullYear()} JAY KWANDA &bull; SIGHT & SOUND STUDIO. ALL RIGHTS RESERVED.
          </p>
        </div>

        {/* Dynamic Social Links */}
        <div className="flex flex-wrap gap-4 justify-center">
          {socials.length === 0 ? (
            // Static safety presets
            <>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/5 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-all">
                <Youtube size={14} />
                YouTube
              </a>
              <a href="https://soundcloud.com" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/5 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-all">
                <Music size={14} />
                SoundCloud
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/5 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-all">
                <Instagram size={14} />
                Instagram
              </a>
            </>
          ) : (
            socials.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/5 bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl transition-all hover:border-brand-cyan/20 group"
                id={`footer-social-${link.id}`}
              >
                {getIcon(link.platform)}
                <span className="font-mono">{link.platform}</span>
                <ExternalLink size={10} className="text-neutral-600 group-hover:text-neutral-400 transition-colors" />
              </a>
            ))
          )}
        </div>
      </div>
    </footer>
  );
}
