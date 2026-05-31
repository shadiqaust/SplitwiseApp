import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const debts = [
  { from: 'Sarah', avatar: 'S', color: '#3b82f6', amount: '$44.00', currency: 'USD' },
  { from: 'Mike', avatar: 'M', color: '#8b5cf6', amount: '$21.00', currency: 'USD' },
];

export function Scene6() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 900),
      setTimeout(() => setPhase(3), 1700),
      setTimeout(() => setPhase(4), 2800),
      setTimeout(() => setPhase(5), 3800),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.45 }}
    >
      {/* radial glow */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 60% at 50% 40%, rgba(255,255,255,0.18) 0%, transparent 70%)' }} />

      <div className="relative z-10 flex flex-col items-center gap-10">
        <motion.h2
          className="text-6xl font-black text-white text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
          transition={{ type: 'spring', damping: 22 }}
        >
          Settle up in one tap.
        </motion.h2>

        <div className="flex gap-6">
          {debts.map((d, i) => (
            <motion.div
              key={d.from}
              className="bg-white rounded-3xl shadow-2xl p-6 w-64 flex flex-col gap-4"
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={phase >= 2 ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 30, scale: 0.9 }}
              transition={{ type: 'spring', damping: 20, delay: i * 0.12 }}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-white text-lg" style={{ background: d.color }}>
                  {d.avatar}
                </div>
                <div>
                  <div className="font-bold text-neutral-800">{d.from}</div>
                  <div className="text-sm text-neutral-400">owes you</div>
                </div>
              </div>
              <div className="text-4xl font-black text-neutral-900 text-center">{d.amount}</div>
              <motion.div
                className="w-full py-3 rounded-2xl text-center font-bold text-lg cursor-default transition-all"
                style={{
                  background: phase >= 4 + i ? '#dcfce7' : '#f59e0b',
                  color: phase >= 4 + i ? '#16a34a' : 'white',
                }}
                animate={phase >= 4 + i ? { scale: [1, 1.06, 1] } : {}}
                transition={{ duration: 0.4 }}
              >
                {phase >= 4 + i ? '✓ Settled!' : 'Record Payment'}
              </motion.div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="flex items-center gap-3 bg-white/20 backdrop-blur-sm px-8 py-4 rounded-full"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={phase >= 5 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        >
          <span className="text-3xl">🎉</span>
          <span className="text-2xl font-black text-white">All balances cleared!</span>
        </motion.div>
      </div>
    </motion.div>
  );
}
