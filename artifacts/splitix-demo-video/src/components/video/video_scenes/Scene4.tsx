import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const splitModes = ['Equally', 'Exact', 'Percentage'];
const currencies = ['USD $', 'EUR €', 'GBP £', 'INR ₹', 'JPY ¥'];

const splits = [
  { name: 'You', avatar: 'Y', color: '#10b981', amount: '$21.00', pct: '25%' },
  { name: 'Alex', avatar: 'A', color: '#f59e0b', amount: '$21.00', pct: '25%' },
  { name: 'Sarah', avatar: 'S', color: '#3b82f6', amount: '$21.00', pct: '25%' },
  { name: 'Mike', avatar: 'M', color: '#8b5cf6', amount: '$21.00', pct: '25%' },
];

export function Scene4() {
  const [phase, setPhase] = useState(0);
  const [splitMode, setSplitMode] = useState(0);
  const [curIdx, setCurIdx] = useState(0);

  useEffect(() => {
    const t = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 900),
      setTimeout(() => setPhase(3), 1600),
      setTimeout(() => { setPhase(4); setCurIdx(1); }, 2600),
      setTimeout(() => { setCurIdx(2); }, 3600),
      setTimeout(() => { setCurIdx(0); setPhase(5); setSplitMode(1); }, 4600),
      setTimeout(() => { setSplitMode(2); }, 5600),
      setTimeout(() => { setSplitMode(0); setPhase(6); }, 6600),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: 'linear-gradient(160deg, #f8f9fa 0%, #fff8eb 100%)' }}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center gap-16">
        {/* Label */}
        <div className="w-80">
          <motion.div
            className="text-xs font-bold uppercase tracking-widest mb-2"
            style={{ color: '#f59e0b' }}
            initial={{ opacity: 0, x: -20 }}
            animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          >
            Add Expense
          </motion.div>
          <motion.h2
            className="text-5xl font-black text-neutral-900 leading-tight"
            initial={{ opacity: 0, x: -20 }}
            animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
            transition={{ type: 'spring', damping: 25, delay: 0.05 }}
          >
            Split any way you like
          </motion.h2>
          <motion.p
            className="text-lg text-neutral-500 mt-4 leading-snug"
            initial={{ opacity: 0 }}
            animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
            transition={{ delay: 0.1 }}
          >
            Equally, exact amounts, or custom percentages — and any currency.
          </motion.p>

          {/* Currency cycling */}
          <motion.div
            className="mt-6 flex flex-wrap gap-2"
            initial={{ opacity: 0 }}
            animate={phase >= 4 ? { opacity: 1 } : { opacity: 0 }}
          >
            {currencies.map((c, i) => (
              <motion.div
                key={c}
                className="px-3 py-1.5 rounded-full text-sm font-bold transition-all duration-300"
                style={{
                  background: i === curIdx ? '#f59e0b' : '#f3f4f6',
                  color: i === curIdx ? 'white' : '#6b7280',
                }}
              >{c}</motion.div>
            ))}
          </motion.div>
        </div>

        {/* Expense form card */}
        <motion.div
          className="bg-white rounded-3xl shadow-2xl border border-neutral-100 w-[400px] overflow-hidden"
          initial={{ opacity: 0, y: 50 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ type: 'spring', damping: 22 }}
        >
          {/* Top amount */}
          <div className="px-8 pt-7 pb-5" style={{ background: 'linear-gradient(135deg, #fffbeb, #fff)' }}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-neutral-500 font-medium">Dinner at Thalassa</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={curIdx}
                  className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{ background: '#fffbeb', color: '#f59e0b' }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                >
                  {currencies[curIdx]}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="text-6xl font-black text-neutral-900 text-center my-4">
              {curIdx === 0 ? '$84.00' : curIdx === 1 ? '€84.00' : curIdx === 2 ? '£84.00' : curIdx === 3 ? '₹84.00' : '¥84'}
            </div>
            <div className="text-center text-sm text-neutral-400">Paid by Alex</div>
          </div>

          {/* Split mode tabs */}
          <motion.div
            className="px-5 py-3"
            initial={{ opacity: 0 }}
            animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
          >
            <div className="flex bg-neutral-100 rounded-xl p-1 gap-1">
              {splitModes.map((m, i) => (
                <motion.button
                  key={m}
                  className="flex-1 py-2 rounded-lg text-sm font-bold transition-all"
                  style={{
                    background: i === splitMode ? 'white' : 'transparent',
                    color: i === splitMode ? '#f59e0b' : '#9ca3af',
                    boxShadow: i === splitMode ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                  }}
                  onClick={() => setSplitMode(i)}
                >{m}</motion.button>
              ))}
            </div>
          </motion.div>

          {/* Split breakdown */}
          <div className="px-5 pb-6 space-y-2">
            {splits.map((s, i) => (
              <motion.div
                key={s.name}
                className="flex items-center gap-3 bg-neutral-50 rounded-xl px-4 py-3"
                initial={{ opacity: 0, x: 20 }}
                animate={phase >= 3 ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
                transition={{ type: 'spring', damping: 25, delay: i * 0.06 }}
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ background: s.color }}>
                  {s.avatar}
                </div>
                <div className="flex-1 text-sm font-semibold text-neutral-700">{s.name}</div>
                <div className="text-sm font-bold text-neutral-400 mr-2">{s.pct}</div>
                <div className="text-sm font-bold text-neutral-800">{s.amount}</div>
              </motion.div>
            ))}
          </div>

          {/* Save button */}
          <motion.div
            className="mx-5 mb-5 py-4 rounded-2xl text-center text-white font-bold text-lg cursor-default"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)' }}
            initial={{ opacity: 0, y: 10 }}
            animate={phase >= 6 ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ type: 'spring', damping: 20 }}
          >
            Save Expense ✓
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
