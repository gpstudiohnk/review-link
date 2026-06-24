'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ExternalLink, CheckCircle, ArrowRight, Camera, Sparkles, MapPin } from 'lucide-react';
import { Confetti } from '@/components/Confetti';

type Link = {
  id: string;
  slug: string;
  title: string;
  destination_url: string;
  gmaps_review_url: string;
};

type Step = 'initial' | 'gmaps_opened' | 'revealed';

function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.3,
      opacity: Math.random() * 0.6 + 0.1,
      delta: (Math.random() - 0.5) * 0.015,
    }));

    let raf: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.opacity += s.delta;
        if (s.opacity > 0.7 || s.opacity < 0.05) s.delta *= -1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.opacity})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" aria-hidden="true" />;
}

function StepIndicator({ current }: { current: Step }) {
  const steps = [
    { key: 'initial', label: 'Leave a Review', icon: Star },
    { key: 'gmaps_opened', label: 'Confirm Review', icon: CheckCircle },
    { key: 'revealed', label: 'Get Your Content', icon: Sparkles },
  ];

  return (
    <div className="flex items-center gap-2 mb-8">
      {steps.map((step, i) => {
        const isComplete =
          (step.key === 'initial' && (current === 'gmaps_opened' || current === 'revealed')) ||
          (step.key === 'gmaps_opened' && current === 'revealed');
        const isActive = step.key === current;

        return (
          <div key={step.key} className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-500 ${
              isComplete
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : isActive
                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                : 'bg-white/5 text-white/30 border border-white/10'
            }`}>
              {isComplete ? (
                <CheckCircle className="w-3 h-3" />
              ) : (
                <step.icon className="w-3 h-3" />
              )}
              <span className="hidden sm:inline">{step.label}</span>
              <span className="sm:hidden">{i + 1}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-6 h-px transition-all duration-500 ${isComplete ? 'bg-emerald-500/50' : 'bg-white/10'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function AnimatedStars({ filled, pulse }: { filled: boolean; pulse?: boolean }) {
  return (
    <div className="flex gap-2 justify-center my-6">
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: i * 0.1, type: 'spring', stiffness: 300, damping: 15 }}
        >
          <Star
            className={`w-9 h-9 transition-all duration-500 ${
              filled
                ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]'
                : 'text-white/20'
            } ${pulse ? 'animate-star-pulse' : ''}`}
            style={pulse ? { animationDelay: `${i * 0.1}s` } : undefined}
          />
        </motion.div>
      ))}
    </div>
  );
}

export default function ReviewFlow({ link }: { link: Link }) {
  const [step, setStep] = useState<Step>('initial');
  const [countdown, setCountdown] = useState(6);
  const [showConfetti, setShowConfetti] = useState(false);
  const [returnedFromMaps, setReturnedFromMaps] = useState(false);

  const handleOpenGMaps = useCallback(async () => {
    try {
      await fetch('/api/track-review', {
        method: 'POST',
        body: JSON.stringify({ slug: link.slug }),
        headers: { 'Content-Type': 'application/json' },
      });
    } catch {}

    window.open(link.gmaps_review_url, '_blank');
    setStep('gmaps_opened');
  }, [link.slug, link.gmaps_review_url]);

  useEffect(() => {
    if (step !== 'gmaps_opened') return;

    const handleVisibility = () => {
      if (!document.hidden) setReturnedFromMaps(true);
    };
    const handleFocus = () => setReturnedFromMaps(true);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [step]);

  const handleReviewed = useCallback(() => {
    setStep('revealed');
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 5000);
  }, []);

  useEffect(() => {
    if (step !== 'revealed') return;

    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          window.location.href = link.destination_url;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [step, link.destination_url]);

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden p-4"
      style={{ background: 'radial-gradient(ellipse at top, #1a0a2e 0%, #0a0514 40%, #050309 100%)' }}>

      <StarField />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(139,92,246,0.15) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <Confetti active={showConfetti} />

      <div className="relative z-10 w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 0 60px rgba(139,92,246,0.15), 0 25px 50px rgba(0,0,0,0.5)',
          }}
        >
          <div
            className="absolute inset-x-0 top-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.6), transparent)' }}
            aria-hidden="true"
          />

          <div className="p-8">
            <div className="text-center mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 animate-float"
                style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(59,130,246,0.3))', border: '1px solid rgba(139,92,246,0.4)' }}
              >
                <Camera className="w-7 h-7 text-violet-300" />
              </motion.div>

              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-violet-400/70 mb-1">
                Guru Prasad Digital Studio
              </p>
            </div>

            <StepIndicator current={step} />

            <AnimatePresence mode="wait">
              {step === 'initial' && (
                <motion.div
                  key="initial"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.35 }}
                >
                  <h1 className="text-2xl font-bold text-white text-center leading-tight mb-2">
                    Your content is<br />
                    <span style={{ background: 'linear-gradient(135deg, #fbbf24, #f97316)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                      one step away!
                    </span>
                  </h1>

                  <p className="text-white/50 text-sm text-center mb-2">
                    We'd love a quick 5-star review on Google Maps. It helps other clients find us! 🙏
                  </p>

                  <AnimatedStars filled={false} />

                  <div
                    className="rounded-xl p-4 mb-6 text-sm text-white/40 text-center"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <MapPin className="w-4 h-4 inline mr-1.5 text-violet-400/60" />
                    Takes less than 30 seconds &mdash; means the world to us
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(251,191,36,0.4)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleOpenGMaps}
                    className="w-full py-4 rounded-xl font-semibold text-black flex items-center justify-center gap-2.5 transition-all"
                    style={{ background: 'linear-gradient(135deg, #fbbf24, #f97316)' }}
                  >
                    <Star className="w-5 h-5 fill-black/30" />
                    Open Google Maps Review
                    <ExternalLink className="w-4 h-4" />
                  </motion.button>
                </motion.div>
              )}

              {step === 'gmaps_opened' && (
                <motion.div
                  key="gmaps_opened"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.35 }}
                >
                  <h1 className="text-2xl font-bold text-white text-center mb-2">
                    Google Maps opened! 🌟
                  </h1>
                  <p className="text-white/50 text-sm text-center mb-1">
                    Leave your 5-star review, then come back here.
                  </p>

                  <AnimatedStars filled pulse />

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="rounded-xl p-4 mb-6 text-center"
                    style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}
                  >
                    {returnedFromMaps ? (
                      <p className="text-emerald-400 text-sm font-medium">
                        👋 Welcome back! Click the button below to reveal your content.
                      </p>
                    ) : (
                      <p className="text-white/40 text-sm">
                        Google Maps is open in a new tab &mdash; switch to it, leave your review, then come back!
                      </p>
                    )}
                  </motion.div>

                  <motion.button
                    whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(139,92,246,0.5)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleReviewed}
                    className="w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2.5 transition-all animate-glow-pulse"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
                  >
                    <CheckCircle className="w-5 h-5" />
                    I've left my review — show my content!
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>

                  <button
                    onClick={handleOpenGMaps}
                    className="w-full mt-3 py-2.5 rounded-xl text-sm text-white/30 hover:text-white/60 transition-colors"
                  >
                    Open Google Maps again
                  </button>
                </motion.div>
              )}

              {step === 'revealed' && (
                <motion.div
                  key="revealed"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                >
                  <div className="text-center mb-5">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                      className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-3"
                      style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.3), rgba(6,182,212,0.3))', border: '1px solid rgba(16,185,129,0.5)' }}
                    >
                      <CheckCircle className="w-8 h-8 text-emerald-400" />
                    </motion.div>
                    <h1 className="text-2xl font-bold text-white mb-1">Thank you! 🎉</h1>
                    <p className="text-white/40 text-sm">Your review means the world to Guru Prasad.</p>
                  </div>

                  <AnimatedStars filled />

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="rounded-xl p-5 mb-5"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(139,92,246,0.3)',
                      boxShadow: '0 0 30px rgba(139,92,246,0.1)',
                    }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-4 h-4 text-violet-400" />
                      <span className="text-xs font-semibold tracking-wider uppercase text-violet-400/70">
                        Your content is unlocked
                      </span>
                    </div>
                    <p className="text-white font-semibold text-lg mb-4">{link.title}</p>
                    <motion.a
                      href={link.destination_url}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-semibold text-white transition-all"
                      style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', boxShadow: '0 4px 20px rgba(124,58,237,0.4)' }}
                    >
                      <ArrowRight className="w-5 h-5" />
                      View Your Content Now
                    </motion.a>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-center text-white/25 text-xs"
                  >
                    Auto-opening in {countdown} second{countdown !== 1 ? 's' : ''}...
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="px-8 pb-6 text-center">
            <p className="text-white/15 text-xs">
              Powered by Guru Prasad Digital Studio
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
