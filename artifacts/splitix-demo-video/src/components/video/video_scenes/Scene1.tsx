import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function Scene1() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 1100),
      setTimeout(() => setPhase(3), 1900),
      setTimeout(() => setPhase(4), 2800),
      setTimeout(() => setPhase(5), 3600),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1208 50%, #0f0f0f 100%)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.5 }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(245,158,11,0.08) 0%, transparent 70%)' }} />

      {/* Floating expense bubbles in bg */}
      {[
        { label: 'Dinner 🍕', amount: '$84.50', x: 120, y: 140, delay: 0.2, rotate: -8 },
        { label: 'Airbnb 🏠', amount: '€320.00', x: 980, y: 180, delay: 0.5, rotate: 6 },
        { label: 'Taxi 🚕', amount: '₹450', x: 100, y: 520, delay: 0.8, rotate: 4 },
        { label: 'Groceries 🛒', amount: '£62.40', x: 990, y: 510, delay: 0.3, rotate: -5 },
        { label: 'Hotel 🏨', amount: '$210.00', x: 560, y: 90, delay: 0.6, rotate: 3 },
      ].map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-2xl px-5 py-3 text-left"
          style={{
            left: b.x,
            top: b.y,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(8px)',
            rotate: b.rotate,
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 1 ? { opacity: 0.6, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ delay: b.delay, duration: 0.6, ease: 'circOut' }}
        >
          <div className="text-white/50 text-sm font-medium">{b.label}</div>
          <div className="text-white/80 text-lg font-bold">{b.amount}</div>
        </motion.div>
      ))}

      {/* Center content */}
      <div className="relative z-10 text-center flex flex-col items-center gap-0">
        <motion.div
          className="text-7xl font-black text-white tracking-tight leading-none"
          initial={{ y: 30, opacity: 0 }}
          animate={phase >= 2 ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          Split expenses.
        </motion.div>
        <motion.div
          className="text-7xl font-black tracking-tight leading-none mt-2"
          style={{ color: '#f59e0b' }}
          initial={{ y: 30, opacity: 0 }}
          animate={phase >= 3 ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          Zero drama.
        </motion.div>
        <motion.div
          className="text-2xl text-white/50 font-medium mt-6"
          initial={{ opacity: 0 }}
          animate={phase >= 4 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          Groups · Friends · Multi-currency · Analytics
        </motion.div>

        {/* Logo */}
        <motion.div
          className="flex items-center gap-3 mt-10"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={phase >= 5 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: '#f59e0b' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="2" x2="12" y2="22" />
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>
          <span className="text-4xl font-black text-white tracking-tight">Splitix</span>
        </motion.div>
      </div>
    </motion.div>
  );
}
