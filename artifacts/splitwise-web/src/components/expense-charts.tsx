import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

function compact(n: number) {
  const a = Math.abs(n);
  if (a >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return String(Math.round(n));
}

const tooltipStyle = {
  fontSize: 12,
  borderRadius: 8,
  border: "1px solid hsl(var(--border))",
  background: "hsl(var(--popover))",
  color: "hsl(var(--popover-foreground))",
};

// ── Monthly Spending Bar Chart ─────────────────────────────────────────────────

export interface SpendableExpense {
  date?: string | Date | null;
  createdAt: string | Date;
  totalAmount: number | string;
}

export function MonthlySpendChart({
  expenses,
  currency,
  height = 160,
}: {
  expenses: SpendableExpense[];
  currency: string;
  height?: number;
}) {
  const data = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      const raw = (e.date ?? e.createdAt) as string;
      const d = new Date(raw);
      if (isNaN(d.getTime())) continue;
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      map.set(k, (map.get(k) ?? 0) + parseFloat(String(e.totalAmount)));
    }
    const fmt = new Intl.DateTimeFormat("en-US", { month: "short" });
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-9)
      .map(([k, amount]) => {
        const [y, m] = k.split("-").map(Number);
        return { label: fmt.format(new Date(y, m - 1, 1)), amount };
      });
  }, [expenses]);

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">
          Monthly Spending
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={compact}
            />
            <Tooltip
              formatter={(v: number) => [formatCurrency(v, currency), "Spent"]}
              contentStyle={tooltipStyle}
              cursor={{ fill: "hsl(var(--muted))" }}
            />
            <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// ── Net Balance Bar Chart ──────────────────────────────────────────────────────

export interface BalanceEntry {
  name: string;
  amount: number; // positive = they owe you, negative = you owe them
}

export function NetBalanceChart({
  entries,
  currency,
}: {
  entries: BalanceEntry[];
  currency: string;
}) {
  const data = entries.filter((e) => Math.abs(e.amount) >= 0.01);
  if (data.length === 0) return null;

  const max = Math.max(...data.map((d) => Math.abs(d.amount)));

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">
          Balance Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={Math.max(100, data.length * 52)}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 56, left: 4, bottom: 0 }}
          >
            <XAxis
              type="number"
              domain={[-max * 1.2, max * 1.2]}
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={compact}
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={76}
            />
            <Tooltip
              formatter={(v: number) => [
                formatCurrency(Math.abs(v), currency),
                v >= 0 ? "Owes you" : "You owe",
              ]}
              contentStyle={tooltipStyle}
              cursor={{ fill: "hsl(var(--muted))" }}
            />
            <ReferenceLine x={0} stroke="hsl(var(--border))" strokeWidth={1.5} />
            <Bar dataKey="amount" radius={4} maxBarSize={28}>
              {data.map((e, i) => (
                <Cell
                  key={i}
                  fill={
                    e.amount >= 0
                      ? "hsl(142.1 76.2% 36.3%)"
                      : "hsl(0 84.2% 60.2%)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// ── Group Member Net Balance Chart ────────────────────────────────────────────
// Computes each member's overall net position (up/down) from pairwise data.

interface RawBalance {
  fromUserId: string;
  toUserId: string;
  amount: number;
  fromUser: { name: string };
  toUser: { name: string };
}

export interface RawBalanceGroup {
  currency: string;
  balances: RawBalance[];
}

export function GroupNetBalanceChart({
  balanceGroups,
  myUserId,
}: {
  balanceGroups: RawBalanceGroup[];
  myUserId: string;
}) {
  const { entries, currency } = useMemo(() => {
    const bg = balanceGroups[0];
    if (!bg) return { entries: [] as BalanceEntry[], currency: "USD" };
    const net = new Map<string, { name: string; amount: number }>();
    for (const b of bg.balances ?? []) {
      if (!net.has(b.fromUserId)) net.set(b.fromUserId, { name: b.fromUser.name, amount: 0 });
      if (!net.has(b.toUserId)) net.set(b.toUserId, { name: b.toUser.name, amount: 0 });
      net.get(b.fromUserId)!.amount -= b.amount;
      net.get(b.toUserId)!.amount += b.amount;
    }
    return {
      entries: [...net.entries()].map(([uid, e]) => ({
        name: uid === myUserId ? "You" : e.name,
        amount: e.amount,
      })),
      currency: bg.currency,
    };
  }, [balanceGroups, myUserId]);

  return <NetBalanceChart entries={entries} currency={currency} />;
}
