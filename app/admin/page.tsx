'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Link2, Plus, Copy, Trash2, ExternalLink, Star, Eye, BarChart3,
  LogOut, Camera, X, Check, ChevronRight, Shield
} from 'lucide-react';
import { createClient } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';

type Link = {
  id: string;
  slug: string;
  title: string;
  destination_url: string;
  gmaps_review_url: string;
  click_count: number;
  review_click_count: number;
  created_at: string;
};

type FormState = {
  title: string;
  slug: string;
  destination_url: string;
  gmaps_review_url: string;
};

const EMPTY_FORM: FormState = { title: '', slug: '', destination_url: '', gmaps_review_url: '' };

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: number; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl p-5 flex items-center gap-4"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
    >
      <div className="rounded-xl p-3" style={{ background: `${color}22`, border: `1px solid ${color}33` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value.toLocaleString()}</p>
        <p className="text-white/40 text-xs font-medium">{label}</p>
      </div>
    </motion.div>
  );
}

function CreateLinkModal({
  onClose,
  onCreated,
  appUrl,
}: {
  onClose: () => void;
  onCreated: (link: Link) => void;
  appUrl: string;
}) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [slugError, setSlugError] = useState('');

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setForm(f => ({ ...f, [key]: val }));
    if (key === 'slug') {
      setSlugError(
        val && !/^[a-z0-9-]+$/.test(val)
          ? 'Only lowercase letters, numbers, and hyphens'
          : ''
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (slugError) return;
    setLoading(true);

    const res = await fetch('/api/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      toast.error(data.error || 'Failed to create link');
      return;
    }

    toast.success('Link created successfully!');
    onCreated(data);
    onClose();
  };

  const inputClass = `w-full px-4 py-3 rounded-xl text-white text-sm outline-none transition-all placeholder-white/20`;
  const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.border = '1px solid rgba(139,92,246,0.5)';
  };
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.border = '1px solid rgba(255,255,255,0.1)';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-lg rounded-2xl overflow-hidden"
        style={{ background: '#0d0d1a', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 0 60px rgba(139,92,246,0.15), 0 25px 50px rgba(0,0,0,0.8)' }}
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div>
            <h2 className="text-white font-semibold text-lg">Create New Link</h2>
            <p className="text-white/40 text-xs mt-0.5">Set up a review-gated redirect</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-white/40 mb-1.5 uppercase tracking-wide">Content Title</label>
            <input
              className={inputClass} style={inputStyle}
              placeholder="e.g. Your Wedding Photos"
              value={form.title}
              onChange={set('title')}
              onFocus={handleFocus} onBlur={handleBlur}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-white/40 mb-1.5 uppercase tracking-wide">Custom Slug <span className="text-rose-400">*</span></label>
            <div className="relative">
              <input
                className={inputClass}
                style={{ ...inputStyle, paddingLeft: '1rem' }}
                placeholder="e.g. wedding-sharma-jan24"
                value={form.slug}
                onChange={set('slug')}
                onFocus={handleFocus} onBlur={handleBlur}
                required
              />
            </div>
            {form.slug && (
              <p className={`text-xs mt-1.5 ${slugError ? 'text-rose-400' : 'text-white/30'}`}>
                {slugError || `→ ${appUrl}/${form.slug}`}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-white/40 mb-1.5 uppercase tracking-wide">Google Maps Review URL <span className="text-rose-400">*</span></label>
            <input
              className={inputClass} style={inputStyle}
              placeholder="https://g.page/r/..."
              value={form.gmaps_review_url}
              onChange={set('gmaps_review_url')}
              onFocus={handleFocus} onBlur={handleBlur}
              required
              type="url"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-white/40 mb-1.5 uppercase tracking-wide">Destination URL <span className="text-rose-400">*</span></label>
            <input
              className={inputClass} style={inputStyle}
              placeholder="https://drive.google.com/..."
              value={form.destination_url}
              onChange={set('destination_url')}
              onFocus={handleFocus} onBlur={handleBlur}
              required
              type="url"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl text-white/50 font-medium text-sm hover:bg-white/5 transition-all border border-white/10 hover:border-white/20">
              Cancel
            </button>
            <motion.button
              type="submit"
              disabled={loading || !!slugError}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              className="flex-1 py-3 rounded-xl font-semibold text-white text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Create Link
                </>
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button onClick={copy} title="Copy link"
      className="p-2 rounded-lg text-white/30 hover:text-violet-400 hover:bg-violet-500/10 transition-all">
      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

export default function AdminPage() {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  const appUrl = typeof window !== 'undefined'
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL || '';

  const fetchLinks = useCallback(async () => {
    const res = await fetch('/api/links');
    if (res.ok) setLinks(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { fetchLinks(); }, [fetchLinks]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this link? This cannot be undone.')) return;
    setDeletingId(id);

    const res = await fetch(`/api/links/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setLinks(l => l.filter(x => x.id !== id));
      toast.success('Link deleted');
    } else {
      toast.error('Failed to delete');
    }
    setDeletingId(null);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  const totalClicks = links.reduce((s, l) => s + l.click_count, 0);
  const totalReviews = links.reduce((s, l) => s + l.review_click_count, 0);

  return (
    <div className="min-h-screen" style={{ background: '#06060f' }}>
      <Toaster position="top-right" toastOptions={{ style: { background: '#1a1a2e', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' } }} />

      <AnimatePresence>
        {showModal && (
          <CreateLinkModal
            appUrl={appUrl}
            onClose={() => setShowModal(false)}
            onCreated={link => setLinks(l => [link, ...l])}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <header
        className="sticky top-0 z-40 px-6 py-4 flex items-center justify-between"
        style={{ background: 'rgba(6,6,15,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(59,130,246,0.3))', border: '1px solid rgba(139,92,246,0.4)' }}
          >
            <Camera className="w-4.5 h-4.5 text-violet-300" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">Guru Prasad Digital Studio</p>
            <p className="text-white/30 text-xs mt-0.5 flex items-center gap-1">
              <Shield className="w-2.5 h-2.5" /> Admin Panel
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white/40 hover:text-white/70 text-sm hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard icon={Link2} label="Total Links" value={links.length} color="#8b5cf6" />
          <StatCard icon={Eye} label="Total Views" value={totalClicks} color="#3b82f6" />
          <StatCard icon={Star} label="Review Clicks" value={totalReviews} color="#fbbf24" />
        </div>

        {/* Links Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-white font-semibold text-lg">Your Links</h2>
              <p className="text-white/30 text-xs mt-0.5">Manage all your review-gated redirects</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-white text-sm"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', boxShadow: '0 4px 15px rgba(124,58,237,0.35)' }}
            >
              <Plus className="w-4 h-4" />
              New Link
            </motion.button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
            </div>
          ) : links.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 rounded-2xl"
              style={{ border: '1px dashed rgba(255,255,255,0.1)' }}
            >
              <Link2 className="w-10 h-10 text-white/15 mx-auto mb-3" />
              <p className="text-white/30 font-medium">No links yet</p>
              <p className="text-white/15 text-sm mt-1">Create your first link to get started</p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-4 px-5 py-2.5 rounded-xl text-violet-400 text-sm border border-violet-500/30 hover:bg-violet-500/10 transition-all"
              >
                Create a link
              </button>
            </motion.div>
          ) : (
            <div
              className="rounded-2xl overflow-hidden"
              style={{ border: '1px solid rgba(255,255,255,0.07)' }}
            >
              {/* Table Header */}
              <div
                className="hidden sm:grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white/25"
                style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
              >
                <span>Link</span>
                <span className="text-center">Views</span>
                <span className="text-center">Reviews</span>
                <span>Created</span>
                <span>Actions</span>
              </div>

              {/* Rows */}
              <div className="divide-y divide-white/[0.04]">
                <AnimatePresence>
                  {links.map((link, i) => (
                    <motion.div
                      key={link.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex flex-col sm:grid sm:grid-cols-[1fr_auto_auto_auto_auto] sm:gap-4 items-start sm:items-center px-5 py-4 hover:bg-white/[0.02] transition-colors group"
                    >
                      <div className="min-w-0 w-full sm:w-auto mb-3 sm:mb-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white font-medium text-sm truncate">{link.title}</span>
                          <ChevronRight className="w-3 h-3 text-white/20 flex-shrink-0" />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <code className="text-violet-400/70 text-xs font-mono">/{link.slug}</code>
                        </div>
                        <p className="text-white/25 text-xs mt-0.5 truncate max-w-xs">{link.destination_url}</p>
                      </div>

                      <div className="flex items-center gap-4 sm:contents">
                        <div className="sm:text-center">
                          <span className="text-white/70 text-sm font-semibold">{link.click_count}</span>
                          <p className="text-white/25 text-xs sm:hidden inline ml-1">views</p>
                        </div>

                        <div className="sm:text-center">
                          <span className="text-amber-400/80 text-sm font-semibold">{link.review_click_count}</span>
                          <p className="text-white/25 text-xs sm:hidden inline ml-1">reviews</p>
                        </div>

                        <div className="hidden sm:block text-white/25 text-xs">
                          {new Date(link.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>

                        <div className="flex items-center gap-1">
                          <CopyButton text={`${appUrl}/${link.slug}`} />
                          <a
                            href={`/${link.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Preview link"
                            className="p-2 rounded-lg text-white/30 hover:text-blue-400 hover:bg-blue-500/10 transition-all"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => handleDelete(link.id)}
                            disabled={deletingId === link.id}
                            title="Delete link"
                            className="p-2 rounded-lg text-white/20 hover:text-rose-400 hover:bg-rose-500/10 transition-all disabled:opacity-50"
                          >
                            {deletingId === link.id ? (
                              <div className="w-4 h-4 border-2 border-rose-400/30 border-t-rose-400 rounded-full animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>

        {/* Footer note */}
        <div className="text-center pb-4">
          <p className="text-white/15 text-xs flex items-center justify-center gap-1.5">
            <BarChart3 className="w-3 h-3" />
            Review clicks are tracked when viewers open Google Maps
          </p>
        </div>
      </main>
    </div>
  );
}
