import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const screens = [
  {
    title: 'Dashboard',
    content: (
      <div className="p-4 space-y-3">
        <div className="text-xs text-neutral-400 font-semibold">Your balance</div>
        <div className="text-3xl font-black text-emerald-500">+$120.50</div>
        <div className="space-y-2 mt-4">
          {[
            { g: '🌴 Goa Trip', b: '+$84', c: '#10b981' },
            { g: '🏠 Roommates', b: '-€44', c: '#ef4444' },
            { g: '🔥 BBQ Night', b: '+$34', c: '#10b981' },
          ].map((r, i) => (
            <div key={i} className="flex items-center justify-between bg-neutral-100 rounded-xl px-3 py-2">
              <span className="text-sm font-medium text-neutral-700">{r.g}</span>
              <span className="text-sm font-bold" style={{ color: r.c }}>{r.b}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: 'Add Expense',
    content: (
      <div className="p-4 space-y-3">
        <div className="text-center">
          <div className="text-4xl font-black text-neutral-900">$60.00</div>
          <div className="text-sm text-neutral-400 mt-1">Dinner at Thalassa</div>
        </div>
        <div className="flex bg-neutral-100 rounded-xl p-1 gap-1 mt-4">
          {['Equally', 'Exact', '%'].map((m, i) => (
            <div key={m} className={`flex-1 py-1.5 rounded-lg text-xs font-bold text-center ${i === 0 ? 'bg-white text-amber-500 shadow-sm' : 'text-neutral-400'}`}>{m}</div>
          ))}
        </div>
        <div className="space-y-2">
          {['You — $15', 'Alex — $15', 'Sarah — $15', 'Mike — $15'].map((s, i) => (
            <div key={i} className="flex items-center gap-2 bg-neutral-50 rounded-xl px-3 py-2">
              <div className="w-6 h-6 rounded-full text-white text-xs flex items-center justify-center font-bold"
                style={{ background: ['#10b981','#f59e0b','#3b82f6','#8b5cf6'][i] }}>{s[0]}</div>
              <span className="text-xs font-medium text-neutral-700 flex-1">{s}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: 'Settle Up',
    content: (
      <div className="p-4 flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-3xl">👤</div>
        <div className="text-center">
          <div className="text-lg font-black text-neutral-900">Sarah owes you</div>
          <div className="text-3xl font-black text-amber-500 mt-1">$44.00</div>
        </div>
        <div className="w-full py-3 rounded-2xl text-center font-bold text-white" style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)' }}>
          Record Payment
        </div>
        <div className="w-full py-3 rounded-2xl text-center font-bold text-emerald-600 bg-emerald-50">
          ✓ Marked as Settled
        </div>
      </div>
    ),
  },
];

export function Scene7() {
  const [phase, setPhase] = useState(0);
  const [screenIdx, setScreenIdx] = useState(0);

  useEffect(() => {
    const t = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 900),
      setTimeout(() => { setScreenIdx(1); }, 2200),
      setTimeout(() => { setScreenIdx(2); }, 3900),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #0f172a 0%, #1a0a00 100%)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Ambient */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 70% at 60% 50%, rgba(245,158,11,0.06) 0%, transparent 70%)' }} />

      {/* Label */}
      <div className="relative z-10 flex items-center gap-20">
        <div className="w-80">
          <motion.div
            className="text-xs font-bold uppercase tracking-widest mb-2"
            style={{ color: '#f59e0b' }}
            initial={{ opacity: 0 }}
            animate={phase >= 1 ? { opacity: 1 } : { opacity: 0 }}
          >
            Mobile App
          </motion.div>
          <motion.h2
            className="text-5xl font-black text-white leading-tight"
            initial={{ opacity: 0, x: -20 }}
            animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
            transition={{ type: 'spring', damping: 22 }}
          >
            Take Splitix everywhere
          </motion.h2>
          <motion.p
            className="text-xl text-white/50 mt-4 leading-snug"
            initial={{ opacity: 0 }}
            animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
            transition={{ delay: 0.1 }}
          >
            Full-featured iOS & Android app. Add expenses on the go, settle up instantly.
          </motion.p>

          {/* Feature pills */}
          <motion.div
            className="flex flex-wrap gap-2 mt-6"
            initial={{ opacity: 0 }}
            animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
            transition={{ delay: 0.2 }}
          >
            {['📲 iOS & Android', '🔔 Push notifications', '🌍 50+ currencies', '⚡ Offline support'].map((f) => (
              <div key={f} className="px-3 py-1.5 rounded-full text-sm font-medium text-white/70"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {f}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Phone mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={phase >= 2 ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 40, scale: 0.9 }}
          transition={{ type: 'spring', damping: 22 }}
        >
          {/* Phone frame */}
          <div className="relative w-64 h-[500px] rounded-[44px] overflow-hidden shadow-2xl"
            style={{ background: '#1c1c1e', border: '3px solid rgba(255,255,255,0.12)', boxShadow: '0 40px 80px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.05)' }}>
            {/* Status bar */}
            <div className="h-10 px-6 flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <span className="text-white text-xs font-semibold">9:41</span>
              <div className="flex items-center gap-1">
                <div className="text-white/80 text-xs">●●●</div>
                <div className="w-4 h-2.5 border border-white/60 rounded-sm ml-1 flex items-center px-0.5">
                  <div className="h-1.5 bg-white/80 rounded-sm w-3/4" />
                </div>
              </div>
            </div>

            {/* App header */}
            <div className="px-4 py-3 flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: '#f59e0b' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="2" x2="12" y2="22" /><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
                  </svg>
                </div>
                <span className="text-white font-black text-base">Splitix</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 text-sm">🔔</div>
            </div>

            {/* Screen content */}
            <div className="flex-1 bg-white overflow-hidden" style={{ height: 'calc(100% - 140px)' }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={screenIdx}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="px-4 py-3 border-b border-neutral-100">
                    <div className="font-bold text-neutral-800 text-sm">{screens[screenIdx].title}</div>
                  </div>
                  {screens[screenIdx].content}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom tab bar */}
            <div className="h-16 flex items-center justify-around px-4"
              style={{ background: 'rgba(255,255,255,0.04)', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              {['🏠', '👥', '➕', '👤'].map((icon, i) => (
                <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${i === 2 ? 'bg-amber-500' : ''}`}>
                  {icon}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
