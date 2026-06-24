import Link from 'next/link';
import { Camera, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse at top, #1a0a2e 0%, #0a0514 40%, #050309 100%)' }}
    >
      <div className="text-center">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6"
          style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)' }}
        >
          <Camera className="w-8 h-8 text-violet-400/60" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">404</h1>
        <p className="text-white/40 mb-6">This link doesn't exist or has been removed.</p>
        <p className="text-white/20 text-sm mb-6">
          Guru Prasad Digital Studio
        </p>
      </div>
    </div>
  );
}
