import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const features = [
  { icon: '👥', label: 'Groups & Friends' },
  { icon: '💱', label: '50+ Currencies' },
  { icon: '📊', label: 'Smart Analytics' },
  { icon: '📱', label: 'iOS & Android' },
  { icon: '⚡', label: 'Instant Settle-up' },
  { icon: '🔒', label: 'Secure & Private' },
];

export function Scene8() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 900),
      setTimeout(() => setPhase(3), 1600),
      setTimeout(() => setPhase(4), 2500),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #fff8eb 0%, #fffdf7 60%, #fff8f0 100%)' }}
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Subtle amber glow behind logo */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 40% at 50% 38%, rgba(245,158,11,0.12) 0%, transparent 70%)' }} />

      <div className="relative z-10 flex flex-col items-center text-center gap-0">
        {/* Logo mark */}
        <motion.div
          className="flex items-center gap-4 mb-6"
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={phase >= 1 ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 20, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center shadow-xl"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)', boxShadow: '0 20px 40px rgba(245,158,11,0.35)' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="2" x2="12" y2="22" />
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>
          <div className="text-8xl font-black text-neutral-900 tracking-tighter">Splitix</div>
        </motion.div>

        <motion.div
          className="text-3xl font-medium text-neutral-500 mb-10"
          initial={{ opacity: 0 }}
          animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          Money with friends, finally drama-free.
        </motion.div>

        {/* Feature grid */}
        <motion.div
          className="grid grid-cols-6 gap-4 mb-12"
          initial={{ opacity: 0 }}
          animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {features.map((f, i) => (
            <motion.div
              key={f.label}
              className="flex flex-col items-center gap-2 px-4 py-3 rounded-2xl"
              style={{ background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.15)' }}
              initial={{ opacity: 0, y: 16 }}
              animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ delay: i * 0.07, type: 'spring', damping: 22 }}
            >
              <div className="text-2xl">{f.icon}</div>
              <div className="text-xs font-bold text-neutral-600 text-center leading-tight whitespace-nowrap">{f.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          className="flex items-center gap-4"
          initial={{ opacity: 0, y: 16 }}
          animate={phase >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ type: 'spring', damping: 22 }}
        >
          <div className="px-10 py-4 rounded-full text-white text-xl font-black cursor-default shadow-lg"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)', boxShadow: '0 12px 28px rgba(245,158,11,0.4)' }}>
            Start for free →
          </div>
          <div className="text-neutral-400 text-lg font-medium">No credit card required</div>
        </motion.div>
      </div>
    </motion.div>
  );
}
