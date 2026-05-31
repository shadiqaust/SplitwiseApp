import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  LabelList,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

// ── Currency picker shown in card header when >1 currency ─────────────────────

function CurrencyPicker({
  currencies,
  value,
  onChange,
}: {
  currencies: string[];
  value: string;
  onChange: (c: string) => void;
}) {
  if (currencies.length <= 1) return null;
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-7 w-24 text-xs border-none shadow-none bg-muted px-2 focus:ring-0">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {currencies.map((c) => (
          <SelectItem key={c} value={c} className="text-xs">
            {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ── Monthly Spending Bar Chart ─────────────────────────────────────────────────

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
        .slice(-12)
        .map(([mk, amount]) => {
          const [y, m] = mk.split("-").map(Number);
          return { label: fmt.format(new Date(y, m - 1, 1)), amount };
        }),
    }));
  }, [expenses, defaultCurrency]);

  const nonEmpty = byCurrency.filter((c) => c.data.length > 0);
  const currencies = nonEmpty.map((c) => c.currency);
  const [selected, setSelected] = useState<string>("");
  const activeCur = (currencies.includes(selected) ? selected : currencies[0]) ?? "";
  const activeData = nonEmpty.find((c) => c.currency === activeCur)?.data ?? [];

  if (nonEmpty.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4 flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">
          Monthly Spending
        </CardTitle>
        <CurrencyPicker currencies={currencies} value={activeCur} onChange={setSelected} />
      </CardHeader>
      <CardContent className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={activeData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={compact} />
            <Tooltip
              formatter={(v: number) => [formatCurrency(v, activeCur), "Spent"]}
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
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={Math.max(100, data.length * 52)}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 80, left: 4, bottom: 0 }}>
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
              <LabelList
                dataKey="amount"
                content={({ x, y, width, height, value }: any) => {
                  if (!value || Math.abs(value) < 0.01) return null;
                  const lx = value >= 0 ? (x + width + 5) : (x - 5);
                  return (
                    <text x={lx} y={y + height / 2} dominantBaseline="central"
                      textAnchor={value >= 0 ? "start" : "end"} fontSize={11}
                      fill="hsl(var(--foreground))" fontWeight={500}>
                      {formatCurrency(Math.abs(value), currency)}
                    </text>
                  );
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// ── Multi-currency friend balance chart (single card + currency picker) ────────

export interface FriendWithBalances {
  name: string;
  balances: { currency: string; amount: number }[];
}

export function FriendCurrencyBalanceCharts({
  friends,
  label = "Balance Overview",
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

  const currencies = byCurrency.map(([c]) => c);
  const [selected, setSelected] = useState<string>("");
  const activeCur = (currencies.includes(selected) ? selected : currencies[0]) ?? "";
  const activeEntries = byCurrency.find(([c]) => c === activeCur)?.[1] ?? [];

  if (byCurrency.length === 0) return null;

  const data = activeEntries.filter((e) => Math.abs(e.amount) >= 0.01);
  if (data.length === 0) return null;

  const max = Math.max(...data.map((d) => Math.abs(d.amount)));

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4 flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">
          {label}
        </CardTitle>
        <CurrencyPicker currencies={currencies} value={activeCur} onChange={setSelected} />
      </CardHeader>
      <CardContent className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={Math.max(100, data.length * 52)}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 80, left: 4, bottom: 0 }}>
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
                formatCurrency(Math.abs(v), activeCur),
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
              <LabelList
                dataKey="amount"
                content={({ x, y, width, height, value }: any) => {
                  if (!value || Math.abs(value) < 0.01) return null;
                  const lx = value >= 0 ? (x + width + 5) : (x - 5);
                  return (
                    <text x={lx} y={y + height / 2} dominantBaseline="central"
                      textAnchor={value >= 0 ? "start" : "end"} fontSize={11}
                      fill="hsl(var(--foreground))" fontWeight={500}>
                      {formatCurrency(Math.abs(value), activeCur)}
                    </text>
                  );
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// ── Member Spend Pie Chart ────────────────────────────────────────────────────
// Shows who paid how much in a group, one currency at a time.

const PIE_COLORS = [
  "hsl(38 92% 50%)",
  "hsl(200 98% 39%)",
  "hsl(142 76% 36%)",
  "hsl(280 67% 55%)",
  "hsl(0 84% 60%)",
  "hsl(24 95% 53%)",
  "hsl(173 80% 40%)",
  "hsl(330 81% 60%)",
];

export interface GroupExpenseForPie {
  paidByUserId: string;
  paidByUser?: { name: string } | null;
  totalAmount: number | string;
  currency?: string | null;
}

export function MemberSpendPieChart({
  expenses,
  defaultCurrency,
  myUserId,
}: {
  expenses: GroupExpenseForPie[];
  defaultCurrency: string;
  myUserId: string;
}) {
  const byCurrency = useMemo(() => {
    const currMap = new Map<string, Map<string, { name: string; value: number }>>();
    for (const e of expenses) {
      const cur = (e.currency ?? defaultCurrency) || defaultCurrency;
      if (!currMap.has(cur)) currMap.set(cur, new Map());
      const memberMap = currMap.get(cur)!;
      const uid = e.paidByUserId;
      const name = uid === myUserId ? "You" : (e.paidByUser?.name ?? "Unknown");
      if (!memberMap.has(uid)) memberMap.set(uid, { name, value: 0 });
      memberMap.get(uid)!.value += parseFloat(String(e.totalAmount));
    }
    return [...currMap.entries()].map(([currency, memberMap]) => ({
      currency,
      data: [...memberMap.values()].filter((d) => d.value > 0),
    }));
  }, [expenses, defaultCurrency, myUserId]);

  const nonEmpty = byCurrency.filter((c) => c.data.length > 0);
  const currencies = nonEmpty.map((c) => c.currency);
  const [selected, setSelected] = useState<string>("");
  const activeCur = (currencies.includes(selected) ? selected : currencies[0]) ?? "";
  const activeData = nonEmpty.find((c) => c.currency === activeCur)?.data ?? [];
  const total = activeData.reduce((s, d) => s + d.value, 0);

  if (nonEmpty.length === 0 || activeData.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4 flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">
          Spending by Member
        </CardTitle>
        <CurrencyPicker currencies={currencies} value={activeCur} onChange={setSelected} />
      </CardHeader>
      <CardContent className="px-2 pb-2">
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={activeData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="46%"
              innerRadius={50}
              outerRadius={88}
              paddingAngle={2}
              labelLine={false}
              label={({ cx, cy, midAngle, innerRadius, outerRadius, value, percent }) => {
                if (percent < 0.07) return null;
                const RADIAN = Math.PI / 180;
                const r = innerRadius + (outerRadius - innerRadius) * 0.55;
                const x = cx + r * Math.cos(-midAngle * RADIAN);
                const y = cy + r * Math.sin(-midAngle * RADIAN);
                return (
                  <text
                    x={x}
                    y={y}
                    fill="#fff"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11}
                    fontWeight={600}
                  >
                    {formatCurrency(value, activeCur)}
                  </text>
                );
              }}
            >
              {activeData.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(v: number) => [formatCurrency(v, activeCur), "Paid"]}
              contentStyle={tooltipStyle}
            />
            <Legend
              formatter={(value: string, entry: any) => (
                <span style={{ fontSize: 12 }}>
                  {value} — {formatCurrency(entry.payload?.value ?? 0, activeCur)}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// ── Group Member Net Balance Chart (single card + currency picker) ─────────────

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

  const currencies = charts.map((c) => c.currency);
  const [selected, setSelected] = useState<string>("");
  const activeCur = (currencies.includes(selected) ? selected : currencies[0]) ?? "";
  const activeEntries = charts.find((c) => c.currency === activeCur)?.entries ?? [];

  if (charts.length === 0) return null;

  const data = activeEntries.filter((e) => Math.abs(e.amount) >= 0.01);
  if (data.length === 0) return null;

  const max = Math.max(...data.map((d) => Math.abs(d.amount)));

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4 flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">
          Balance Overview
        </CardTitle>
        <CurrencyPicker currencies={currencies} value={activeCur} onChange={setSelected} />
      </CardHeader>
      <CardContent className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={Math.max(100, data.length * 52)}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 80, left: 4, bottom: 0 }}>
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
                formatCurrency(Math.abs(v), activeCur),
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
              <LabelList
                dataKey="amount"
                content={({ x, y, width, height, value }: any) => {
                  if (!value || Math.abs(value) < 0.01) return null;
                  const lx = value >= 0 ? (x + width + 5) : (x - 5);
                  return (
                    <text x={lx} y={y + height / 2} dominantBaseline="central"
                      textAnchor={value >= 0 ? "start" : "end"} fontSize={11}
                      fill="hsl(var(--foreground))" fontWeight={500}>
                      {formatCurrency(Math.abs(value), activeCur)}
                    </text>
                  );
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
