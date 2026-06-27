import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Send, CheckCircle, Mail, MapPin, Phone, MessageSquare, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function ContactSection() {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [mediaURL, setMediaURL] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const checkUser = async () => {
      if (!isSupabaseConfigured) return;
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setCurrentUser(session.user);
        setName(session.user.user_metadata?.full_name || session.user.user_metadata?.name || '');
        setEmail(session.user.email || '');
      }

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setCurrentUser(session.user);
          setName(session.user.user_metadata?.full_name || session.user.user_metadata?.name || '');
          setEmail(session.user.email || '');
        } else {
          setCurrentUser(null);
          setName('');
          setEmail('');
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    };

    checkUser();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      setError('Please fill out all required fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (!isSupabaseConfigured) {
        throw new Error("Supabase is not configured yet.");
      }

      const { error: insertErr } = await supabase
        .from('messages')
        .insert({
          sender_id: currentUser ? currentUser.id : null,
          sender_name: name,
          sender_email: email,
          receiver_id: 'ruzimarwanda@gmail.com', // Jay Kwanda
          message: message,
          media_url: mediaURL || ''
        });

      if (insertErr) throw insertErr;

      setSubmitted(true);
      setMessage('');
      setMediaURL('');
    } catch (err: any) {
      console.error('Error sending message:', err);
      setError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-24 border-t border-white/5 bg-dark-bg/60 relative overflow-hidden" id="contact">
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-brand-purple/5 rounded-full blur-[140px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Contact Info Info Cards */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div>
              <div className="flex items-center gap-2 text-brand-cyan font-mono text-xs uppercase tracking-widest mb-3">
                <MessageSquare size={12} />
                BOOKING & CORRESPONDENCE
              </div>
              <h2 className="font-display font-extrabold text-4xl md:text-5xl text-white tracking-tight">
                GET IN TOUCH
              </h2>
            </div>
            
            <p className="text-neutral-400 text-sm font-sans font-light leading-relaxed max-w-sm">
              Interested in hiring Jay Kwanda for sound production, film direction, multi-cam edits, or high-performance VFX simulations? Drop an inquiry below.
            </p>

            <div className="h-[1px] bg-white/5 w-full my-4" />

            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-dark-card/20">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan">
                  <Mail size={16} />
                </div>
                <div>
                  <h4 className="text-xs text-neutral-500 font-mono uppercase tracking-wider">Direct Email Address</h4>
                  <p className="text-sm font-medium text-white mt-0.5">ruzimarwanda@gmail.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-dark-card/20">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-brand-purple/10 border border-brand-purple/20 text-brand-purple">
                  <MapPin size={16} />
                </div>
                <div>
                  <h4 className="text-xs text-neutral-500 font-mono uppercase tracking-wider">Operational Studio</h4>
                  <p className="text-sm font-medium text-white mt-0.5">London, United Kingdom</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-dark-card/20">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-neutral-800 text-neutral-400">
                  <Phone size={16} />
                </div>
                <div>
                  <h4 className="text-xs text-neutral-500 font-mono uppercase tracking-wider">Response Frequency</h4>
                  <p className="text-sm font-medium text-white mt-0.5">Within 24-48 business hours</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Message Terminal Console form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/5 bg-dark-card/40 backdrop-blur-xl p-6 md:p-8 relative">
              
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 flex flex-col items-center justify-center text-center gap-4"
                >
                  <div className="w-16 h-16 rounded-full bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan animate-bounce">
                    <CheckCircle size={32} />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-2xl text-white tracking-tight">
                      MESSAGE TRANSMITTED
                    </h3>
                    <p className="text-neutral-400 text-sm font-sans mt-2 max-w-sm">
                      Your inquiry has been stored securely in Jay Kwanda's database. He will connect back with you soon.
                    </p>
                  </div>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-4 px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold tracking-wider uppercase font-mono transition-all"
                  >
                    Send Another message
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Name */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        disabled={loading || currentUser !== null}
                        placeholder="John Doe"
                        className="px-4 py-3 rounded-xl border border-white/5 bg-dark-bg/60 text-white text-sm focus:outline-none focus:border-brand-cyan transition-colors disabled:opacity-60"
                        id="contact-name-input"
                      />
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading || currentUser !== null}
                        placeholder="johndoe@example.com"
                        className="px-4 py-3 rounded-xl border border-white/5 bg-dark-bg/60 text-white text-sm focus:outline-none focus:border-brand-cyan transition-colors disabled:opacity-60"
                        id="contact-email-input"
                      />
                    </div>
                  </div>

                  {/* Attachment url */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                        Attachment Reference URL (Optional)
                      </label>
                      <span className="text-[10px] text-neutral-500 font-mono">No files upload yet</span>
                    </div>
                    <input
                      type="url"
                      value={mediaURL}
                      onChange={(e) => setMediaURL(e.target.value)}
                      disabled={loading}
                      placeholder="https://drive.google.com/your-brief-link"
                      className="px-4 py-3 rounded-xl border border-white/5 bg-dark-bg/60 text-white text-sm focus:outline-none focus:border-brand-cyan transition-colors"
                      id="contact-media-url-input"
                    />
                  </div>

                  {/* Message body */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                      Project Brief or Message *
                    </label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      rows={5}
                      disabled={loading}
                      placeholder="Briefly describe what you would like to collaborate on (music scoring, direction, VFX edit)..."
                      className="px-4 py-3 rounded-xl border border-white/5 bg-dark-bg/60 text-white text-sm focus:outline-none focus:border-brand-cyan transition-colors resize-none"
                      id="contact-message-input"
                    />
                  </div>

                  {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-brand-purple to-brand-cyan text-white hover:opacity-90 active:scale-95 transition-all w-full mt-2"
                    id="contact-submit-btn"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Transmitting Matrix...
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        Transmit Brief
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
