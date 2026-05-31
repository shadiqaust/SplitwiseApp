import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const groups = [
  { name: 'Goa Trip', emoji: '🌴', members: 4, balance: '+$120.50', color: '#10b981' },
  { name: 'Roommates', emoji: '🏠', members: 3, balance: '-€44.00', color: '#ef4444' },
  { name: 'Weekend BBQ', emoji: '🔥', members: 6, balance: '+$34.00', color: '#10b981' },
];

const expenses = [
  { icon: '🍕', desc: 'Dinner at Thalassa', paidBy: 'Alex', amount: '$60.00', split: '3 people', date: 'Today' },
  { icon: '🚕', desc: 'Taxi to south beach', paidBy: 'You', amount: '$18.00', split: '4 people', date: 'Yesterday' },
  { icon: '🤿', desc: 'Scuba diving tour', paidBy: 'Sarah', amount: '$280.00', split: '4 people', date: 'Jun 28' },
  { icon: '🍺', desc: 'Beers & snacks', paidBy: 'Mike', amount: '$42.50', split: '3 people', date: 'Jun 27' },
];

export function Scene3() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 700),
      setTimeout(() => setPhase(3), 1200),
      setTimeout(() => setPhase(4), 1800),
      setTimeout(() => setPhase(5), 2600),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex items-center overflow-hidden"
      style={{ background: '#f8f9fa' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.4 }}
    >
      {/* Left: Groups list */}
      <div className="w-[36%] h-full flex flex-col justify-center pl-16 pr-6 gap-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          transition={{ duration: 0.4 }}
        >
          <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#f59e0b' }}>Groups</div>
          <h2 className="text-4xl font-black text-neutral-900 leading-tight">Keep every trip organized</h2>
          <p className="text-lg text-neutral-500 mt-3">Invite friends via link, track expenses together.</p>
        </motion.div>

        <div className="space-y-3 mt-2">
          {groups.map((g, i) => (
            <motion.div
              key={g.name}
              className="bg-white rounded-2xl p-4 shadow-sm border border-neutral-100 flex items-center gap-3 cursor-pointer"
              style={i === 0 ? { borderColor: '#f59e0b', borderWidth: 2, boxShadow: '0 0 0 4px rgba(245,158,11,0.08)' } : {}}
              initial={{ opacity: 0, x: -20 }}
              animate={phase >= 2 + i ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
              transition={{ type: 'spring', damping: 22 }}
            >
              <div className="w-11 h-11 rounded-xl bg-neutral-100 flex items-center justify-center text-2xl shrink-0">{g.emoji}</div>
              <div className="flex-1">
                <div className="font-bold text-neutral-800 text-sm">{g.name}</div>
                <div className="text-xs text-neutral-400">{g.members} members</div>
              </div>
              <div className="text-sm font-bold" style={{ color: g.color }}>{g.balance}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Right: Group detail */}
      <div className="w-[64%] h-full flex items-center justify-center pr-16 pl-4">
        <motion.div
          className="bg-white rounded-3xl shadow-xl border border-neutral-100 w-full max-w-[460px] overflow-hidden"
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={phase >= 3 ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 40, scale: 0.96 }}
          transition={{ type: 'spring', damping: 22 }}
        >
          {/* Group header */}
          <div className="px-6 pt-6 pb-4" style={{ background: 'linear-gradient(135deg, #fffbeb, #fff)' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center text-3xl">🌴</div>
              <div>
                <div className="text-xl font-black text-neutral-900">Goa Trip</div>
                <div className="text-sm text-neutral-500">4 members · Jun 25–30</div>
              </div>
            </div>
            {/* Member avatars */}
            <div className="flex items-center gap-1">
              {['A','S','M','Y'].map((l, i) => (
                <div key={i} className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white border-2 border-white"
                  style={{ background: ['#f59e0b','#3b82f6','#8b5cf6','#10b981'][i] }}>
                  {l}
                </div>
              ))}
              <div className="ml-2 text-xs text-neutral-400">Alex, Sarah, Mike & you</div>
            </div>
          </div>

          {/* Expenses list */}
          <div className="divide-y divide-neutral-50">
            <div className="px-6 py-2 flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Expenses</span>
              <span className="text-xs font-bold rounded-full px-3 py-1" style={{ background: '#fffbeb', color: '#f59e0b' }}>+ Add</span>
            </div>
            {expenses.map((e, i) => (
              <motion.div
                key={i}
                className="flex items-center gap-3 px-6 py-3"
                initial={{ opacity: 0, x: 20 }}
                animate={phase >= 4 ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
                transition={{ type: 'spring', damping: 25, delay: i * 0.07 }}
              >
                <div className="w-9 h-9 rounded-full bg-neutral-100 flex items-center justify-center text-lg shrink-0">{e.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-neutral-800 truncate">{e.desc}</div>
                  <div className="text-xs text-neutral-400">{e.paidBy} paid · {e.split}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-neutral-800">{e.amount}</div>
                  <div className="text-xs text-neutral-400">{e.date}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
