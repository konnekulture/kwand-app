import { motion } from 'motion/react';
import { Sparkles, Play, Compass, Film, Music, Cpu, Zap } from 'lucide-react';

export default function Hero() {
  const roles = [
    { title: 'Audio Producer', icon: <Music className="text-brand-cyan" size={16} />, desc: 'Sound design, mixing, electronic synthesis' },
    { title: 'Video Director', icon: <Film className="text-brand-purple" size={16} />, desc: 'Cinematography, concept drafting, direction' },
    { title: 'VFX Artist', icon: <Cpu className="text-brand-cyan" size={16} />, desc: '3D simulations, CGI environments, holographic overlays' },
    { title: 'Video Editor', icon: <Zap className="text-brand-purple" size={16} />, desc: 'Dynamic pacing, color grading, multi-cam assembly' }
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center py-20 px-6 overflow-hidden cyber-grid" id="home">
      {/* Background Neon Blurs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-purple/20 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2 animate-pulse pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-cyan/20 rounded-full blur-[120px] translate-x-1/2 translate-y-1/2 animate-pulse pointer-events-none" />

      {/* Cyberpunk grid bottom glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-transparent to-dark-bg/60 pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Typography Showcase */}
        <div className="lg:col-span-7 flex flex-col items-start gap-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brand-cyan/20 bg-brand-cyan/5 text-brand-cyan text-xs font-mono tracking-wider uppercase"
          >
            <Sparkles size={13} className="animate-spin" style={{ animationDuration: '4s' }} />
            The Creative Matrix
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <h1 className="font-display font-extrabold text-5xl md:text-7xl leading-[1.05] tracking-tight text-white">
              SIGHT & SOUND<br />
              <span className="bg-gradient-to-r from-brand-cyan via-brand-purple to-pink-500 bg-clip-text text-transparent">
                SYNCHRONIZED.
              </span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-neutral-400 text-lg md:text-xl max-w-xl font-sans font-light leading-relaxed"
          >
            Welcome to the creative output of <strong className="text-white font-medium">Jay Kwanda</strong>—a multidisciplinary creator crafting raw soundwaves, cinematic films, and otherworldly visual effects.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-wrap gap-4 mt-4"
          >
            <a
              href="#music"
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white text-black hover:bg-neutral-200 transition-all duration-300"
            >
              <Play size={16} fill="black" />
              Listen to Releases
            </a>
            <a
              href="#vfx"
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-all duration-300"
            >
              <Compass size={16} />
              View VFX Reels
            </a>
          </motion.div>
        </div>

        {/* Right Column: Roles Grid */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {roles.map((role, idx) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + idx * 0.1 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="p-5 rounded-2xl border border-white/5 bg-dark-card/50 backdrop-blur-md hover:border-white/10 transition-all duration-300 group"
              id={`hero-role-${idx}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/5 border border-white/5 group-hover:border-white/15 transition-colors">
                  {role.icon}
                </div>
                <h3 className="font-display font-semibold text-white tracking-tight text-sm">
                  {role.title}
                </h3>
              </div>
              <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                {role.desc}
              </p>
              
              <div className="mt-4 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-neutral-500 group-hover:text-white transition-colors">
                <span>Enter Showcase</span>
                <span className="transform translate-x-0 group-hover:translate-x-1.5 transition-transform duration-300">&rarr;</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
