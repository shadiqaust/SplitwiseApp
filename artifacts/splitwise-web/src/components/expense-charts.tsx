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
// Groups by the expense's own `currency` field (falls back to defaultCurrency).
// Renders one chart card per distinct currency so amounts are never mixed.

export interface SpendableExpense {
  date?: string | Date | null;
  createdAt: string | Date;
  totalAmount: number | string;
  currency?: string | null;
}

export function MonthlySpendChart({
  expenses,
  defaultCurrency,
  height = 160,
}: {
  expenses: SpendableExpense[];
  defaultCurrency: string;
  height?: number;
}) {
  const byCurrency = useMemo(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { month: "short" });
    // currency → (monthKey → total)
    const currMap = new Map<string, Map<string, number>>();

    for (const e of expenses) {
      const cur = (e.currency ?? defaultCurrency) || defaultCurrency;
      const raw = (e.date ?? e.createdAt) as string;
      const d = new Date(raw);
      if (isNaN(d.getTime())) continue;
      const mk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!currMap.has(cur)) currMap.set(cur, new Map());
      const mmap = currMap.get(cur)!;
      mmap.set(mk, (mmap.get(mk) ?? 0) + parseFloat(String(e.totalAmount)));
    }

    return [...currMap.entries()].map(([currency, mmap]) => ({
      currency,
      data: [...mmap.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-9)
        .map(([mk, amount]) => {
          const [y, m] = mk.split("-").map(Number);
          return { label: fmt.format(new Date(y, m - 1, 1)), amount };
        }),
    }));
  }, [expenses, defaultCurrency]);

  const nonEmpty = byCurrency.filter((c) => c.data.length > 0);
  if (nonEmpty.length === 0) return null;

  return (
    <>
      {nonEmpty.map(({ currency, data }) => (
        <Card key={currency}>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">
              Monthly Spending · {currency}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={height}>
              <BarChart data={data} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={compact} />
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
      ))}
    </>
  );
}

// ── Net Balance Bar Chart ──────────────────────────────────────────────────────
// Single-currency horizontal bar chart. Positive = they owe you, negative = you owe.

export interface BalanceEntry {
  name: string;
  amount: number;
}

export function NetBalanceChart({
  entries,
  currency,
  label = "Balance Overview",
}: {
  entries: BalanceEntry[];
  currency: string;
  label?: string;
}) {
  const data = entries.filter((e) => Math.abs(e.amount) >= 0.01);
  if (data.length === 0) return null;

  const max = Math.max(...data.map((d) => Math.abs(d.amount)));

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">
          {label} · {currency}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={Math.max(100, data.length * 52)}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 56, left: 4, bottom: 0 }}>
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
                  fill={e.amount >= 0 ? "hsl(142.1 76.2% 36.3%)" : "hsl(0 84.2% 60.2%)"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// ── Multi-currency friend balance charts ───────────────────────────────────────
// Accepts an array of { name, balances: { currency, amount }[] } and renders
// one NetBalanceChart per distinct currency. Used in non-group & friend detail.

export interface FriendWithBalances {
  name: string;
  balances: { currency: string; amount: number }[];
}

export function FriendCurrencyBalanceCharts({
  friends,
  label,
}: {
  friends: FriendWithBalances[];
  label?: string;
}) {
  const byCurrency = useMemo(() => {
    const map = new Map<string, BalanceEntry[]>();
    for (const f of friends) {
      for (const b of f.balances) {
        if (Math.abs(b.amount) < 0.01) continue;
        if (!map.has(b.currency)) map.set(b.currency, []);
        map.get(b.currency)!.push({ name: f.name, amount: b.amount });
      }
    }
    return [...map.entries()];
  }, [friends]);

  if (byCurrency.length === 0) return null;

  return (
    <>
      {byCurrency.map(([currency, entries]) => (
        <NetBalanceChart key={currency} entries={entries} currency={currency} label={label} />
      ))}
    </>
  );
}

// ── Group Member Net Balance Chart ────────────────────────────────────────────
// One chart per currency. Computes each member's net position from pairwise data.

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
  const charts = useMemo(() => {
    return balanceGroups.map((bg) => {
      const net = new Map<string, { name: string; amount: number }>();
      for (const b of bg.balances ?? []) {
        if (!net.has(b.fromUserId)) net.set(b.fromUserId, { name: b.fromUser.name, amount: 0 });
        if (!net.has(b.toUserId)) net.set(b.toUserId, { name: b.toUser.name, amount: 0 });
        net.get(b.fromUserId)!.amount -= b.amount;
        net.get(b.toUserId)!.amount += b.amount;
      }
      return {
        currency: bg.currency,
        entries: [...net.entries()].map(([uid, e]) => ({
          name: uid === myUserId ? "You" : e.name,
          amount: e.amount,
        })),
      };
    });
  }, [balanceGroups, myUserId]);

  return (
    <>
      {charts.map(({ currency, entries }) => (
        <NetBalanceChart key={currency} entries={entries} currency={currency} />
      ))}
    </>
  );
}
