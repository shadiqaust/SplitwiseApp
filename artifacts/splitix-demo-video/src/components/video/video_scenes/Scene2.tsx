import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const currencies = [
  { code: 'USD', net: +120.50, owed: 180.00, iOwe: 59.50, color: '#10b981' },
  { code: 'EUR', net: -44.00, owed: 30.00, iOwe: 74.00, color: '#ef4444' },
  { code: 'INR', net: +2300, owed: 2300, iOwe: 0, color: '#10b981' },
];

const activities = [
  { icon: '🍕', title: 'Dinner at Thalassa', group: 'Goa Trip', amount: '+$60.00', color: '#10b981', time: '2h ago' },
  { icon: '🚕', title: 'Taxi to airport', group: 'Goa Trip', amount: '-€22.00', color: '#ef4444', time: '5h ago' },
  { icon: '🏨', title: 'Airbnb (3 nights)', group: 'Roommates', amount: '+₹1150', color: '#10b981', time: '1d ago' },
  { icon: '🛒', title: 'Weekly groceries', group: 'Roommates', amount: '-€22.00', color: '#ef4444', time: '2d ago' },
];

export function Scene2() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 800),
      setTimeout(() => setPhase(3), 1400),
      setTimeout(() => setPhase(4), 2200),
      setTimeout(() => setPhase(5), 3000),
      setTimeout(() => setPhase(6), 3800),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex items-center bg-white"
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.45, ease: 'circOut' }}
    >
      {/* Left panel — label */}
      <div className="w-[38%] h-full flex flex-col justify-center pl-20 pr-8">
        <motion.div
          className="text-sm font-bold uppercase tracking-widest mb-3"
          style={{ color: '#f59e0b' }}
          initial={{ opacity: 0, x: -20 }}
          animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          transition={{ duration: 0.4 }}
        >
          Dashboard
        </motion.div>
        <motion.h2
          className="text-5xl font-black text-neutral-900 leading-tight"
          initial={{ opacity: 0, x: -20 }}
          animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          transition={{ type: 'spring', damping: 25 }}
        >
          Your full financial picture
        </motion.h2>
        <motion.p
          className="text-xl text-neutral-500 mt-4 leading-snug"
          initial={{ opacity: 0, x: -20 }}
          animate={phase >= 3 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          transition={{ type: 'spring', damping: 25, delay: 0.1 }}
        >
          Net balances across every currency — always up to date.
        </motion.p>
      </div>

      {/* Right panel — mock dashboard */}
      <div className="w-[62%] h-full flex items-center justify-center pr-12 pl-4">
        <div className="w-full max-w-lg space-y-4">
          {/* Balance cards */}
          <motion.div
            className="grid grid-cols-3 gap-3"
            initial={{ opacity: 0, y: 30 }}
            animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ type: 'spring', damping: 22 }}
          >
            {currencies.map((c, i) => (
              <motion.div
                key={c.code}
                className="bg-white rounded-2xl p-4 shadow-sm border border-neutral-100"
                initial={{ opacity: 0, y: 20 }}
                animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ type: 'spring', damping: 22, delay: i * 0.08 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Net</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500">{c.code}</span>
                </div>
                <div className="text-xl font-black" style={{ color: c.color }}>
                  {c.net > 0 ? '+' : ''}{c.code === 'INR' ? '₹' : c.code === 'EUR' ? '€' : '$'}{Math.abs(c.net).toLocaleString()}
                </div>
                <div className="text-xs text-neutral-400 mt-1">{c.net > 0 ? 'you are owed' : 'you owe'}</div>
              </motion.div>
            ))}
          </motion.div>

          {/* Recent activity */}
          <motion.div
            className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 22 }}
          >
            <div className="px-5 py-3 border-b border-neutral-100 flex items-center gap-2">
              <span className="text-sm font-bold text-neutral-700">Recent Activity</span>
            </div>
            <div className="divide-y divide-neutral-50">
              {activities.map((a, i) => (
                <motion.div
                  key={i}
                  className="flex items-center gap-3 px-5 py-3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={phase >= 5 + (i > 1 ? 1 : 0) ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
                  transition={{ type: 'spring', damping: 25, delay: i * 0.07 }}
                >
                  <div className="w-9 h-9 rounded-full bg-neutral-100 flex items-center justify-center text-lg shrink-0">
                    {a.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-neutral-800 truncate">{a.title}</div>
                    <div className="text-xs text-neutral-400">{a.group} · {a.time}</div>
                  </div>
                  <div className="text-sm font-bold shrink-0" style={{ color: a.color }}>{a.amount}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
