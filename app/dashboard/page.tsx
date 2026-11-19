"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAllAnalytics } from "@/store/slices/analyticsSlice";
import { fetchExpenses } from "@/store/slices/expensesSlice";
import { fetchCredits } from "@/store/slices/creditsSlice";
import { fetchCategories } from "@/store/slices/categoriesSlice";
import { formatCurrency, formatShortDate } from "@/lib/utils";
import { AppHeader } from "@/components/dashboard/app-header";
import {
  TrendingDown,
  Receipt,
  ArrowDownLeft,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Info,
  ArrowRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const insightIcon: Record<string, React.ReactNode> = {
  warning: <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />,
  success: <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />,
  info: <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />,
};

const panel = {
  background: "rgb(15,15,18)",
  border: "1px solid rgb(28,28,35)",
};

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { user, token } = useAppSelector((s) => s.auth);
  const { balance, dailyBalance, byCategory, insights } = useAppSelector(
    (s) => s.analytics,
  );
  const { items: expenses } = useAppSelector((s) => s.expenses);
  const { items: credits } = useAppSelector((s) => s.credits);

  useEffect(() => {
    if (!token) return;
    dispatch(fetchAllAnalytics({ token }));
    dispatch(fetchExpenses({ token, filters: { limit: 8 } }));
    dispatch(fetchCredits({ token, filters: { limit: 8 } }));
    dispatch(fetchCategories(token));
  }, [token, dispatch]);

  const month = balance?.thisMonth;
  const net = month?.net ?? 0;
  const spent = month?.spent ?? 0;
  const received = month?.received ?? 0;
  const recoveredPct = spent > 0 ? Math.min((received / spent) * 100, 100) : 0;

  /** Expenses and credits interleaved into one chronological feed. */
  const activity = useMemo(() => {
    const rows = [
      ...expenses.map((e) => ({
        id: `e-${e._id}`,
        kind: "expense" as const,
        title: e.description || e.categoryId?.name || "Expense",
        meta: e.categoryId?.name || "Uncategorised",
        icon: e.categoryId?.icon || "💸",
        tint: e.categoryId?.color || "#6366f1",
        amount: e.amount,
        date: e.date,
      })),
      ...credits.map((c) => ({
        id: `c-${c._id}`,
        kind: "credit" as const,
        title: c.source || "Credit received",
        meta: c.description || "Contribution",
        icon: "↙",
        tint: "#22c55e",
        amount: c.amount,
        date: c.date,
      })),
    ];
    return rows
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);
  }, [expenses, credits]);

  const chartData = useMemo(() => dailyBalance.slice(-14), [dailyBalance]);
  const topCategories = byCategory.slice(0, 5);
  const categoryMax = topCategories[0]?.total || 1;

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="pb-6">
      <AppHeader
        title={`${greeting}, ${firstName}`}
        subtitle={new Date().toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
      />

      <div className="mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-6 lg:space-y-6 lg:px-8 lg:pt-6">
        {/* Net balance hero */}
        <section
          className="relative overflow-hidden rounded-3xl p-5 sm:p-6"
          style={{
            background:
              "linear-gradient(145deg, rgb(24,22,46) 0%, rgb(15,15,20) 60%)",
            border: "1px solid rgb(40,38,66)",
          }}
        >
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-40 blur-3xl"
            style={{ background: "rgb(99,102,241)" }}
          />

          <div className="relative">
            <p className="text-xs uppercase tracking-wider text-indigo-300/70">
              Net this month
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-syne text-[2.5rem] font-bold leading-none text-white sm:text-5xl">
                {formatCurrency(Math.abs(net))}
              </span>
              {net < 0 && (
                <span className="text-sm font-medium text-green-400">
                  ahead
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-zinc-400">
              {received > 0
                ? `${formatCurrency(spent)} paid · ${formatCurrency(received)} back`
                : "What has actually left your pocket"}
            </p>

            {spent > 0 && (
              <div className="mt-4">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${recoveredPct}%`,
                      background:
                        "linear-gradient(90deg, rgb(34,197,94), rgb(16,185,129))",
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[0.6875rem] text-zinc-500">
                  {recoveredPct.toFixed(0)}% of what you paid has come back
                </p>
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Link
                href="/dashboard/expenses"
                className="flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white tap-dim"
                style={{
                  background:
                    "linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246))",
                }}
              >
                <Receipt className="h-4 w-4" />
                Add spend
              </Link>
              <Link
                href="/dashboard/credits"
                className="flex items-center justify-center gap-2 rounded-xl border border-green-500/25 py-3 text-sm font-semibold text-green-400 tap-dim"
                style={{ background: "rgba(34,197,94,0.08)" }}
              >
                <ArrowDownLeft className="h-4 w-4" />
                Add credit
              </Link>
            </div>
          </div>
        </section>

        {/* Period figures — hairline-split rows, one panel */}
        <section className="overflow-hidden rounded-2xl" style={panel}>
          <div
            className="grid grid-cols-3 divide-x"
            style={{ borderColor: "rgb(28,28,35)" }}
          >
            {[
              { label: "Today", data: balance?.today },
              { label: "This week", data: balance?.thisWeek },
              { label: "All time", data: balance?.allTime },
            ].map(({ label, data }) => (
              <div key={label} className="min-w-0 px-2 py-4 text-center">
                <div className="text-[0.625rem] uppercase tracking-wider text-zinc-600">
                  {label}
                </div>
                <div className="font-syne mt-1 truncate text-base font-bold text-white sm:text-lg">
                  {formatCurrency(data?.net ?? 0)}
                </div>
                <div className="mt-0.5 truncate text-[0.625rem] text-zinc-600">
                  {data?.expenseCount ?? 0} spends
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Daily net chart */}
        <section className="overflow-hidden rounded-2xl p-4 sm:p-5" style={panel}>
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-syne text-sm font-bold text-white sm:text-base">
                Daily net
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Last {chartData.length || 14} days · spend minus credits
              </p>
            </div>
            <TrendingDown className="h-4 w-4 shrink-0 text-indigo-400" />
          </div>

          {chartData.length === 0 ? (
            <div className="flex h-36 items-center justify-center text-sm text-zinc-600">
              No activity yet
            </div>
          ) : (
            <div className="-mx-1 h-40 sm:h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 4, right: 4, left: 4, bottom: 0 }}
                >
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#52525b", fontSize: 10 }}
                    tickFormatter={(v: string) => v.slice(8)}
                    interval="preserveStartEnd"
                    minTickGap={12}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    contentStyle={{
                      background: "rgb(20,20,25)",
                      border: "1px solid rgb(38,38,50)",
                      borderRadius: 12,
                      color: "#fff",
                      fontSize: 12,
                    }}
                    labelFormatter={(v: string) => formatShortDate(v)}
                    formatter={(v: any) => [formatCurrency(v as number), "Net"]}
                  />
                  <Bar dataKey="net" radius={[5, 5, 0, 0]} maxBarSize={26}>
                    {chartData.map((d) => (
                      <Cell
                        key={d.date}
                        fill={d.net >= 0 ? "rgb(99,102,241)" : "rgb(34,197,94)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
          {/* Recent activity */}
          <section className="overflow-hidden rounded-2xl" style={panel}>
            <div className="flex items-center justify-between px-4 py-3.5 sm:px-5">
              <h2 className="font-syne text-sm font-bold text-white sm:text-base">
                Recent activity
              </h2>
              <Link
                href="/dashboard/expenses"
                className="-mr-2 -my-2 flex h-9 items-center gap-1 px-2 text-xs text-indigo-400"
              >
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {activity.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-zinc-600">
                <Receipt className="h-7 w-7" />
                <p className="text-sm">Nothing logged yet</p>
                <Link
                  href="/dashboard/expenses"
                  className="text-xs text-indigo-400"
                >
                  Add your first expense →
                </Link>
              </div>
            ) : (
              <div
                className="divide-hairline border-t"
                style={{ borderColor: "rgb(28,28,35)" }}
              >
                {activity.map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center gap-3 px-4 py-3 sm:px-5"
                  >
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm"
                      style={{ background: `${row.tint}1f`, color: row.tint }}
                    >
                      <span>{row.icon}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-zinc-200">
                        {row.title}
                      </div>
                      <div className="truncate text-xs text-zinc-600">
                        {row.meta} · {formatShortDate(row.date)}
                      </div>
                    </div>
                    <div
                      className={`font-syne shrink-0 text-sm font-bold ${
                        row.kind === "credit" ? "text-green-400" : "text-white"
                      }`}
                    >
                      {row.kind === "credit" ? "+" : "−"}
                      {formatCurrency(row.amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Category breakdown */}
          <section className="overflow-hidden rounded-2xl" style={panel}>
            <div className="flex items-center justify-between px-4 py-3.5 sm:px-5">
              <h2 className="font-syne text-sm font-bold text-white sm:text-base">
                Where it went
              </h2>
              <Link
                href="/dashboard/analytics"
                className="-mr-2 -my-2 flex h-9 items-center gap-1 px-2 text-xs text-indigo-400"
              >
                Stats <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {topCategories.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-zinc-600">
                No spending this month
              </div>
            ) : (
              <div
                className="space-y-3.5 border-t px-4 py-4 sm:px-5"
                style={{ borderColor: "rgb(28,28,35)" }}
              >
                {topCategories.map((cat) => (
                  <div key={cat.categoryId}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="flex min-w-0 items-center gap-2 text-zinc-300">
                        <span className="shrink-0">{cat.icon}</span>
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="font-syne shrink-0 font-semibold text-zinc-200">
                        {formatCurrency(cat.total)}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(cat.total / categoryMax) * 100}%`,
                          background: cat.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Insights */}
        {insights.length > 0 && (
          <section className="overflow-hidden rounded-2xl" style={panel}>
            <div className="flex items-center gap-2 px-4 py-3.5 sm:px-5">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <h2 className="font-syne text-sm font-bold text-white sm:text-base">
                Insights
              </h2>
            </div>
            <div
              className="divide-hairline border-t"
              style={{ borderColor: "rgb(28,28,35)" }}
            >
              {insights.map((ins, i) => (
                <div key={i} className="flex gap-3 px-4 py-3.5 sm:px-5">
                  {insightIcon[ins.type]}
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {ins.message}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
