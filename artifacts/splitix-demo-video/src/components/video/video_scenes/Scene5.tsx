import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const monthlyData = [
  { month: 'Jan', usd: 120 },
  { month: 'Feb', usd: 200 },
  { month: 'Mar', usd: 80 },
  { month: 'Apr', usd: 310 },
  { month: 'May', usd: 170 },
  { month: 'Jun', usd: 280 },
  { month: 'Jul', usd: 95 },
  { month: 'Aug', usd: 420 },
  { month: 'Sep', usd: 190 },
  { month: 'Oct', usd: 340 },
  { month: 'Nov', usd: 220 },
  { month: 'Dec', usd: 510 },
];

const maxVal = Math.max(...monthlyData.map(d => d.usd));

const balances = [
  { name: 'Alex', amount: 120, color: '#10b981' },
  { name: 'Sarah', amount: -44, color: '#ef4444' },
  { name: 'Mike', amount: -18, color: '#ef4444' },
  { name: 'Priya', amount: 65, color: '#10b981' },
];

const maxAbs = Math.max(...balances.map(b => Math.abs(b.amount)));

const pieData = [
  { name: 'You', pct: 40, color: '#f59e0b' },
  { name: 'Alex', pct: 30, color: '#3b82f6' },
  { name: 'Sarah', pct: 20, color: '#8b5cf6' },
  { name: 'Mike', pct: 10, color: '#10b981' },
];

function PieSlice({ startAngle, angle, color, r = 80 }: { startAngle: number; angle: number; color: string; r?: number }) {
  const cx = 100, cy = 100;
  const largeArc = angle > 180 ? 1 : 0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(toRad(startAngle));
  const y1 = cy + r * Math.sin(toRad(startAngle));
  const x2 = cx + r * Math.cos(toRad(startAngle + angle));
  const y2 = cy + r * Math.sin(toRad(startAngle + angle));
  return (
    <path
      d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`}
      fill={color}
    />
  );
}

export function Scene5() {
  const [phase, setPhase] = useState(0);
  const [barsVisible, setBarsVisible] = useState(false);
  const [balancesVisible, setBalancesVisible] = useState(false);
  const [pieVisible, setPieVisible] = useState(false);

  useEffect(() => {
    const t = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setBarsVisible(true), 800),
      setTimeout(() => setPhase(2), 1800),
      setTimeout(() => setBalancesVisible(true), 2200),
      setTimeout(() => setPhase(3), 3400),
      setTimeout(() => setPieVisible(true), 3800),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col"
      style={{ background: 'linear-gradient(160deg, #0f172a 0%, #1e1b0e 100%)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="px-16 pt-10 pb-6">
        <motion.div
          className="text-xs font-bold uppercase tracking-widest mb-1"
          style={{ color: '#f59e0b' }}
          initial={{ opacity: 0 }}
          animate={phase >= 1 ? { opacity: 1 } : { opacity: 0 }}
        >
          Charts & Analytics
        </motion.div>
        <motion.h2
          className="text-4xl font-black text-white"
          initial={{ opacity: 0, y: 10 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ type: 'spring', damping: 22 }}
        >
          Understand your spending at a glance
        </motion.h2>
      </div>

      {/* Charts row */}
      <div className="flex-1 flex items-start gap-6 px-16 pb-10">
        {/* Monthly spending bar chart */}
        <motion.div
          className="rounded-2xl p-5 flex-1"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 22 }}
        >
          <div className="text-white/60 text-sm font-semibold mb-4">Monthly Spending · USD</div>
          <div className="flex items-end gap-2 h-32">
            {monthlyData.map((d, i) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                <motion.div
                  className="w-full rounded-t-md"
                  style={{ background: 'linear-gradient(180deg, #f59e0b, #f97316)', transformOrigin: 'bottom' }}
                  initial={{ scaleY: 0, opacity: 0 }}
                  animate={barsVisible ? { scaleY: 1, opacity: 1, height: `${(d.usd / maxVal) * 100}%` } : { scaleY: 0, opacity: 0, height: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.5, ease: 'circOut' }}
                />
                <div className="text-white/30 text-xs">{d.month.slice(0, 1)}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Balance overview bar chart */}
        <motion.div
          className="rounded-2xl p-5 w-72"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 22 }}
        >
          <div className="text-white/60 text-sm font-semibold mb-4">Balance Overview · USD</div>
          <div className="space-y-3">
            {balances.map((b, i) => {
              const pct = (Math.abs(b.amount) / maxAbs) * 100;
              const isPos = b.amount > 0;
              return (
                <div key={b.name} className="flex items-center gap-3">
                  <div className="text-white/70 text-xs w-10 text-right shrink-0">{b.name}</div>
                  <div className="flex-1 h-5 relative flex items-center">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-px h-full bg-white/20" />
                    </div>
                    {isPos ? (
                      <div className="absolute left-1/2 right-0 flex items-center">
                        <motion.div
                          className="h-4 rounded-r-full"
                          style={{ background: '#10b981', transformOrigin: 'left' }}
                          initial={{ scaleX: 0 }}
                          animate={balancesVisible ? { scaleX: 1, width: `${pct / 2}%` } : { scaleX: 0, width: 0 }}
                          transition={{ delay: i * 0.1, duration: 0.5, ease: 'circOut' }}
                        />
                        <motion.span
                          className="text-xs font-bold ml-2 text-emerald-400 whitespace-nowrap"
                          initial={{ opacity: 0 }}
                          animate={balancesVisible ? { opacity: 1 } : { opacity: 0 }}
                          transition={{ delay: i * 0.1 + 0.4 }}
                        >+${b.amount}</motion.span>
                      </div>
                    ) : (
                      <div className="absolute left-0 right-1/2 flex items-center justify-end">
                        <motion.span
                          className="text-xs font-bold mr-2 text-red-400 whitespace-nowrap"
                          initial={{ opacity: 0 }}
                          animate={balancesVisible ? { opacity: 1 } : { opacity: 0 }}
                          transition={{ delay: i * 0.1 + 0.4 }}
                        >${Math.abs(b.amount)}</motion.span>
                        <motion.div
                          className="h-4 rounded-l-full"
                          style={{ background: '#ef4444', transformOrigin: 'right' }}
                          initial={{ scaleX: 0 }}
                          animate={balancesVisible ? { scaleX: 1, width: `${pct / 2}%` } : { scaleX: 0, width: 0 }}
                          transition={{ delay: i * 0.1, duration: 0.5, ease: 'circOut' }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Pie chart */}
        <motion.div
          className="rounded-2xl p-5 w-56"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 22 }}
        >
          <div className="text-white/60 text-sm font-semibold mb-4">Who Paid Most</div>
          <motion.svg
            viewBox="0 0 200 200"
            className="w-full"
            initial={{ scale: 0, rotate: -90 }}
            animate={pieVisible ? { scale: 1, rotate: -90 } : { scale: 0, rotate: -90 }}
            transition={{ type: 'spring', damping: 18 }}
          >
            {(() => {
              let start = 0;
              return pieData.map((p) => {
                const angle = (p.pct / 100) * 360;
                const el = <PieSlice key={p.name} startAngle={start} angle={angle} color={p.color} />;
                start += angle;
                return el;
              });
            })()}
            <circle cx="100" cy="100" r="45" fill="#1e1b0e" />
          </motion.svg>
          <div className="mt-3 space-y-1.5">
            {pieData.map(p => (
              <div key={p.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color }} />
                <div className="text-white/60 text-xs">{p.name}</div>
                <div className="text-white/80 text-xs font-bold ml-auto">{p.pct}%</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
