import React, { useState, useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ContentItem } from '../types';
import { Play, Pause, Volume2, VolumeX, Download, Disc, Music, Sliders, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function MusicSection() {
  const [tracks, setTracks] = useState<ContentItem[]>([]);
  const [currentTrack, setCurrentTrack] = useState<ContentItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [loading, setLoading] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load tracks from Supabase
  useEffect(() => {
    async function fetchTracks() {
      try {
        if (!isSupabaseConfigured) {
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('content_items')
          .select('*')
          .eq('type', 'audio')
          .eq('is_public', true)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const fetchedTracks: ContentItem[] = (data || []).map(c => ({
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

        setTracks(fetchedTracks);
        if (fetchedTracks.length > 0) {
          setCurrentTrack(fetchedTracks[0]);
        }
      } catch (error) {
        console.error('Error fetching tracks:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchTracks();
  }, []);

  // Set up audio player event listeners
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    const audio = audioRef.current;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleDurationChange = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      playNextTrack();
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [tracks, currentTrack]);

  // Handle source changes
  useEffect(() => {
    if (audioRef.current && currentTrack) {
      const isSameSrc = audioRef.current.src === currentTrack.fileURL;
      if (!isSameSrc) {
        audioRef.current.src = currentTrack.fileURL;
        audioRef.current.load();
        if (isPlaying) {
          audioRef.current.play().catch((e) => console.log('Audio playback error:', e));
        }
      }
    }
  }, [currentTrack]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (!audioRef.current || !currentTrack) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((e) => console.log('Playback starting failed:', e));
    }
  };

  // Play a specific track
  const selectTrack = (track: ContentItem) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      setCurrentTrack(track);
      setIsPlaying(true);
      // Wait for React state/Src update, then play
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play()
            .then(() => setIsPlaying(true))
            .catch((e) => console.log('Playback starting failed:', e));
        }
      }, 50);
    }
  };

  const playNextTrack = () => {
    if (!currentTrack || tracks.length === 0) return;
    const currentIndex = tracks.findIndex(t => t.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % tracks.length;
    selectTrack(tracks[nextIndex]);
  };

  // Seek bar
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = parseFloat(e.target.value);
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  // Volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <section className="py-24 border-t border-white/5 bg-dark-bg/40 relative overflow-hidden" id="music">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(188,19,254,0.05),transparent_60%)] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="flex items-center gap-2 text-brand-cyan font-mono text-xs uppercase tracking-widest mb-3">
              <Sliders size={12} className="animate-pulse" />
              Sonic Landscapes
            </div>
            <h2 className="font-display font-extrabold text-4xl md:text-5xl text-white tracking-tight">
              PRODUCED BY JAY KWANDA
            </h2>
          </div>
          <p className="text-neutral-400 text-sm max-w-sm font-sans font-light leading-relaxed">
            A selective preview of dark cinematic electronics, commercial scores, and experimental synthetics engineered directly inside the studio.
          </p>
        </div>

        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-4 text-neutral-500">
            <Disc size={40} className="animate-spin text-brand-purple" />
            <p className="font-mono text-xs tracking-wider uppercase">Accessing Sound Deck...</p>
          </div>
        ) : tracks.length === 0 ? (
          <div className="h-64 rounded-2xl border border-white/5 bg-dark-card/30 flex flex-col items-center justify-center gap-2 text-neutral-500">
            <Music size={32} />
            <p className="text-sm font-medium">No tracks published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Beautiful Music Studio Player Deck */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="relative rounded-2xl border border-white/5 bg-dark-card/40 backdrop-blur-xl overflow-hidden p-6 flex flex-col gap-6 group">
                <div className="absolute top-0 right-0 w-48 h-48 bg-brand-purple/5 rounded-full blur-3xl pointer-events-none" />
                
                {/* Vinyl/Cover Showcase */}
                <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-neutral-900 border border-white/5">
                  <img
                    src={currentTrack?.coverURL}
                    alt={currentTrack?.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Floating visualizer disc effect */}
                  <div className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center transition-opacity duration-500 ${isPlaying ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="w-32 h-32 rounded-full border border-dashed border-brand-cyan/40 flex items-center justify-center animate-spin" style={{ animationDuration: '8s' }}>
                      <Disc size={48} className="text-brand-cyan" />
                    </div>
                  </div>
                </div>

                {/* Track metadata */}
                <div>
                  <h3 className="font-display font-bold text-xl text-white tracking-tight">
                    {currentTrack?.title}
                  </h3>
                  <p className="text-xs font-mono uppercase tracking-widest text-brand-cyan mt-1">
                    Creative Audio Release
                  </p>
                  <p className="text-xs text-neutral-400 font-sans mt-3 leading-relaxed min-h-[48px]">
                    {currentTrack?.description}
                  </p>
                </div>

                {/* Player Scrub Bar & Controls */}
                <div className="flex flex-col gap-3 mt-auto">
                  <div className="flex items-center justify-between font-mono text-[10px] text-neutral-500">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                  
                  {/* Slider scrub input */}
                  <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-cyan focus:outline-none"
                    id="audio-scrub-bar"
                  />

                  {/* Main Play Deck Controls */}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    {/* Volume Controls */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-white transition-colors hover:bg-white/5"
                        id="audio-mute-toggle"
                      >
                        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={volume}
                        onChange={(e) => {
                          setVolume(parseFloat(e.target.value));
                          setIsMuted(false);
                        }}
                        className="w-16 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-neutral-300 focus:outline-none"
                        id="audio-volume-slider"
                      />
                    </div>

                    {/* Central Play button */}
                    <button
                      onClick={togglePlay}
                      className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-black hover:scale-105 active:scale-95 transition-all cyber-glow-cyan"
                      id="audio-play-pause-deck-btn"
                    >
                      {isPlaying ? <Pause size={22} fill="black" /> : <Play size={22} fill="black" className="ml-1" />}
                    </button>

                    {/* Download option */}
                    {currentTrack?.allowDownload ? (
                      <a
                        href={currentTrack.fileURL}
                        download={`${currentTrack.title}.mp3`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-xl border border-white/5 bg-white/5 text-neutral-300 hover:bg-white hover:text-black hover:border-white transition-all duration-300"
                        title="Download MP3"
                        id="audio-download-btn"
                      >
                        <Download size={15} />
                      </a>
                    ) : (
                      <div className="w-[38px] h-[38px]" /> // blank space keeping visual grid spacing symmetry
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Interactive Tracks Checklist */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-500 mb-2">
                STUDIO PLAYLIST TRACKS ({tracks.length})
              </h4>
              <div className="flex flex-col gap-3">
                {tracks.map((track, index) => {
                  const isActive = currentTrack?.id === track.id;
                  return (
                    <div
                      key={track.id}
                      onClick={() => selectTrack(track)}
                      className={`group flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all duration-300 ${
                        isActive
                          ? 'border-brand-cyan/30 bg-brand-cyan/5 text-white'
                          : 'border-white/5 bg-dark-card/20 text-neutral-400 hover:border-white/10 hover:bg-dark-card/40'
                      }`}
                      id={`playlist-track-${index}`}
                    >
                      <div className="flex items-center gap-4">
                        {/* Audio index identifier */}
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-white/5 relative bg-neutral-900 shrink-0">
                          <img src={track.coverURL} alt={track.title} className="w-full h-full object-cover" />
                          <div className={`absolute inset-0 flex items-center justify-center bg-black/60 transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                            {isActive && isPlaying ? (
                              <Pause size={14} className="text-brand-cyan" />
                            ) : (
                              <Play size={14} className="text-white ml-0.5" />
                            )}
                          </div>
                        </div>

                        <div>
                          <h5 className={`font-display font-semibold text-sm transition-colors ${isActive ? 'text-white' : 'text-neutral-200 group-hover:text-white'}`}>
                            {track.title}
                          </h5>
                          <p className="text-xs text-neutral-500 font-sans mt-0.5 max-w-[320px] md:max-w-[420px] truncate">
                            {track.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 font-mono text-xs">
                        {isActive && isPlaying && (
                          <div className="flex items-end gap-0.5 h-3">
                            <span className="w-[2px] bg-brand-cyan animate-bounce" style={{ animationDelay: '0.1s', animationDuration: '0.7s' }} />
                            <span className="w-[2px] bg-brand-cyan animate-bounce" style={{ animationDelay: '0.3s', animationDuration: '0.5s' }} />
                            <span className="w-[2px] bg-brand-cyan animate-bounce" style={{ animationDelay: '0.2s', animationDuration: '0.9s' }} />
                          </div>
                        )}
                        <span className="text-neutral-500">
                          {track.allowDownload ? 'Downloadable' : 'Stream-only'}
                        </span>
                        <ChevronRight size={14} className="text-neutral-600 group-hover:text-neutral-400 transition-colors" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
