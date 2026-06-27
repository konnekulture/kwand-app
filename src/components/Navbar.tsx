import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Menu, X, LogIn, LogOut, LayoutDashboard, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  currentUser: any | null;
  currentProfile: any | null;
}

export default function Navbar({ currentPath, onNavigate, currentUser, currentProfile }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      onNavigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const isAdmin = 
    currentProfile?.role === 'admin' || 
    currentUser?.email?.toLowerCase() === 'ruzimarwanda@gmail.com';

  // Specific user requested navigation items:
  // Home, Music, Videos, Posts, Messages, Profile
  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Music', path: '#music' },
    { label: 'Videos', path: '#vfx' },
    { label: 'Posts', path: '#logs' },
    { label: 'Messages', path: '#contact' },
  ];

  const handleNavClick = (path: string, e: React.MouseEvent) => {
    if (path.startsWith('#')) {
      if (currentPath !== '/') {
        e.preventDefault();
        onNavigate('/');
        // Wait for page transition then scroll to target
        setTimeout(() => {
          const element = document.getElementById(path.slice(1));
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 150);
      }
    } else {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled 
        ? 'bg-dark-bg/85 backdrop-blur-xl border-b border-white/5 py-4' 
        : 'bg-transparent py-6'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div 
          onClick={() => onNavigate('/')} 
          className="flex items-center gap-3 cursor-pointer group"
          id="nav-logo"
        >
          <div className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-tr from-brand-purple to-brand-cyan p-[1px] transition-transform duration-500 group-hover:rotate-12">
            <div className="w-full h-full bg-dark-bg rounded-[11px] flex items-center justify-center font-display font-bold text-lg tracking-wider text-white">
              JK
            </div>
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-purple to-brand-cyan rounded-xl blur-md opacity-30 group-hover:opacity-65 transition-opacity duration-300" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent group-hover:text-white transition-colors">
              JAY KWANDA
            </h1>
            <p className="text-[9px] uppercase tracking-[0.25em] text-neutral-500 font-mono">
              Producer &bull; VFX Artist
            </p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <div className="flex items-center gap-7">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.path}
                onClick={(e) => handleNavClick(item.path, e)}
                className="text-sm font-medium text-neutral-400 hover:text-white transition-colors relative py-1 font-sans"
              >
                {item.label}
              </a>
            ))}
            
            {/* Profile Navigation Option */}
            {currentUser && (
              <a
                href="/profile"
                onClick={(e) => { e.preventDefault(); onNavigate('/profile'); }}
                className={`text-sm font-medium transition-colors relative py-1 font-sans ${
                  currentPath === '/profile' ? 'text-brand-cyan' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Profile
              </a>
            )}
          </div>

          <div className="h-4 w-[1px] bg-white/10" />

          {/* User Auth Portal */}
          <div className="flex items-center gap-4">
            {currentUser ? (
              <div className="flex items-center gap-3">
                {isAdmin && (
                  <button
                    onClick={() => onNavigate('/kwanda')}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono tracking-wider uppercase border border-brand-purple/30 bg-brand-purple/10 text-brand-purple hover:bg-brand-purple hover:text-white hover:cyber-glow-purple transition-all duration-300 ${
                      currentPath === '/kwanda' ? 'bg-brand-purple text-white cyber-glow-purple' : ''
                    }`}
                    id="nav-admin-btn"
                  >
                    <LayoutDashboard size={14} />
                    Console
                  </button>
                )}
                
                <button
                  onClick={() => onNavigate('/profile')}
                  className={`flex items-center gap-2 text-neutral-400 hover:text-white transition-colors p-1.5 rounded-lg border border-transparent hover:border-white/5 hover:bg-white/5 ${
                    currentPath === '/profile' ? 'text-white border-white/5 bg-white/5' : ''
                  }`}
                  title="Your Profile"
                  id="nav-profile-btn"
                >
                  {currentProfile?.avatar_url ? (
                    <img 
                      src={currentProfile.avatar_url} 
                      alt={currentProfile.full_name || 'User'} 
                      className="w-6 h-6 rounded-full object-cover border border-white/10"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <UserIcon size={16} />
                  )}
                  <span className="text-sm font-medium hidden lg:inline max-w-[100px] truncate">
                    {(currentProfile?.full_name || currentProfile?.email || 'User').split(' ')[0]}
                  </span>
                </button>

                <button
                  onClick={handleLogout}
                  className="text-neutral-400 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-500/5 border border-transparent hover:border-red-500/10"
                  title="Sign Out"
                  id="nav-signout-btn"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onNavigate('/auth')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-white/10 bg-white/5 text-white hover:bg-white hover:text-black transition-all duration-300"
                id="nav-login-btn"
              >
                <LogIn size={15} />
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 text-neutral-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5"
          id="nav-mobile-menu-toggle"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="md:hidden absolute top-full left-0 right-0 bg-dark-bg/95 backdrop-blur-2xl border-b border-white/5 px-6 py-8 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.path}
                  onClick={(e) => {
                    setIsOpen(false);
                    handleNavClick(item.path, e);
                  }}
                  className="text-lg font-medium text-neutral-300 hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
              
              {currentUser && (
                <a
                  href="/profile"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsOpen(false);
                    onNavigate('/profile');
                  }}
                  className={`text-lg font-medium transition-colors ${
                    currentPath === '/profile' ? 'text-brand-cyan' : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  Profile
                </a>
              )}
            </div>

            <div className="h-[1px] bg-white/5 w-full" />

            <div className="flex flex-col gap-4">
              {currentUser ? (
                <>
                  <div className="flex items-center gap-3 py-2">
                    {currentProfile?.avatar_url ? (
                      <img 
                        src={currentProfile.avatar_url} 
                        alt={currentProfile.full_name} 
                        className="w-10 h-10 rounded-full object-cover border border-white/10"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white font-bold">
                        {(currentProfile?.full_name || 'U')[0]}
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-white">{currentProfile?.full_name || 'Creative User'}</h3>
                      <p className="text-xs text-neutral-500 font-mono uppercase tracking-wider">{currentProfile?.role || 'user'}</p>
                    </div>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={() => {
                        onNavigate('/kwanda');
                        setIsOpen(false);
                      }}
                      className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold border border-brand-purple bg-brand-purple/10 text-white hover:bg-brand-purple transition-all"
                    >
                      <LayoutDashboard size={16} />
                      Go to Admin Console
                    </button>
                  )}

                  <button
                    onClick={() => {
                      onNavigate('/profile');
                      setIsOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold border border-white/10 bg-white/5 text-neutral-200"
                  >
                    <UserIcon size={16} />
                    My Account Profile
                  </button>

                  <button
                    onClick={() => {
                      handleLogout();
                      setIsOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                  >
                    <LogOut size={16} />
                    Sign Out Account
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    onNavigate('/auth');
                    setIsOpen(false);
                  }}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-brand-purple to-brand-cyan text-white hover:opacity-90 transition-all"
                >
                  <LogIn size={16} />
                  Sign In / Create Account
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
