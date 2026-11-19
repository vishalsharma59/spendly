"use client";

import { useState, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAllAnalytics } from "@/store/slices/analyticsSlice";
import { formatCurrency, formatShortDate } from "@/lib/utils";
import { AppHeader } from "@/components/dashboard/app-header";
import { SheetModal } from "@/components/common/sheet-modal";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell,
  Legend,
} from "recharts";
import {
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  CalendarDays,
  AlertCircle,
  CheckCircle,
  Info,
  Loader2,
} from "lucide-react";

const PRESETS = [
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
];

const panel = {
  background: "rgb(15,15,18)",
  border: "1px solid rgb(28,28,35)",
};

const tooltipProps = {
  contentStyle: {
    background: "rgb(20,20,25)",
    border: "1px solid rgb(38,38,50)",
    borderRadius: 12,
    color: "#fff",
    fontSize: 12,
  },
  itemStyle: { color: "#a1a1aa" },
};

const insightIcon: Record<string, React.ReactNode> = {
  warning: <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />,
  success: <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />,
  info: <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />,
};

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const getDateRange = (days: number) => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  return { startDate: toIso(start), endDate: toIso(end) };
};

function SectionCard({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl p-4 sm:p-5" style={panel}>
      <div className="mb-4 flex items-center gap-3">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-indigo-400"
          style={{
            background: "rgba(99,102,241,0.12)",
            border: "1px solid rgba(99,102,241,0.2)",
          }}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <h2 className="font-syne text-sm font-bold text-white sm:text-base">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-zinc-500">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function AnalyticsPage() {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((s) => s.auth);
  const {
    balance,
    dailyBalance,
    monthlyBalance,
    byCategory,
    insights,
    loading,
  } = useAppSelector((s) => s.analytics);

  const [preset, setPreset] = useState(30);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [customOpen, setCustomOpen] = useState(false);

  const load = (params?: { startDate?: string; endDate?: string }) => {
    if (!token) return;
    dispatch(fetchAllAnalytics({ token, params }));
  };

  useEffect(() => {
    const range = getDateRange(30);
    setStartDate(range.startDate);
    setEndDate(range.endDate);
    load(range);
  }, [token]);

  const applyPreset = (days: number) => {
    setPreset(days);
    const range = getDateRange(days);
    setStartDate(range.startDate);
    setEndDate(range.endDate);
    load(range);
  };

  const applyCustom = () => {
    if (!startDate || !endDate) return;
    setPreset(0);
    load({ startDate, endDate });
    setCustomOpen(false);
  };

  const rangeTotals = useMemo(() => {
    const spent = dailyBalance.reduce((t, d) => t + d.spent, 0);
    const received = dailyBalance.reduce((t, d) => t + d.received, 0);
    return { spent, received, net: spent - received };
  }, [dailyBalance]);

  const totalCategorySpend = byCategory.reduce((t, c) => t + c.total, 0);
  const avgDailyNet =
    dailyBalance.length > 0 ? rangeTotals.net / dailyBalance.length : 0;

  const rangeLabel =
    preset > 0 ? `Last ${preset} days` : `${startDate} → ${endDate}`;

  return (
    <div className="pb-6">
      <AppHeader
        title="Analytics"
        subtitle={rangeLabel}
        action={
          <button
            onClick={() => setCustomOpen(true)}
            aria-label="Custom date range"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 text-zinc-400 tap-dim"
            style={{ background: "rgb(20,20,25)" }}
          >
            <CalendarDays className="h-4 w-4" />
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-6 lg:space-y-6 lg:px-8 lg:pt-6">
        {/* Range presets */}
        <div className="flex items-center gap-2">
          <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto">
            {PRESETS.map(({ label, days }) => {
              const active = preset === days;
              return (
                <button
                  key={days}
                  onClick={() => applyPreset(days)}
                  className="flex min-h-[2.375rem] shrink-0 items-center rounded-full px-4 text-xs font-medium tap-dim"
                  style={{
                    background: active
                      ? "rgba(99,102,241,0.15)"
                      : "rgb(20,20,25)",
                    border: `1px solid ${
                      active ? "rgba(99,102,241,0.4)" : "rgb(32,32,40)"
                    }`,
                    color: active ? "rgb(165,180,252)" : "#71717a",
                  }}
                >
                  Last {label}
                </button>
              );
            })}
            <button
              onClick={() => setCustomOpen(true)}
              className="flex min-h-[2.375rem] shrink-0 items-center rounded-full px-4 text-xs font-medium tap-dim"
              style={{
                background: preset === 0 ? "rgba(99,102,241,0.15)" : "rgb(20,20,25)",
                border: `1px solid ${
                  preset === 0 ? "rgba(99,102,241,0.4)" : "rgb(32,32,40)"
                }`,
                color: preset === 0 ? "rgb(165,180,252)" : "#71717a",
              }}
            >
              Custom
            </button>
          </div>
          {loading && (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-zinc-500" />
          )}
        </div>

        {/* Range totals — one panel, hairline splits */}
        <section className="overflow-hidden rounded-2xl" style={panel}>
          <div
            className="grid grid-cols-3 divide-x"
            style={{ borderColor: "rgb(28,28,35)" }}
          >
            {[
              { label: "Paid out", value: rangeTotals.spent, tone: "#f87171" },
              {
                label: "Received",
                value: rangeTotals.received,
                tone: "#4ade80",
              },
              { label: "Net", value: rangeTotals.net, tone: "#ffffff" },
            ].map(({ label, value, tone }) => (
              <div key={label} className="min-w-0 px-2 py-4 text-center">
                <div className="text-[0.625rem] uppercase tracking-wider text-zinc-600">
                  {label}
                </div>
                <div
                  className="font-syne mt-1 truncate text-base font-bold sm:text-lg"
                  style={{ color: tone }}
                >
                  {formatCurrency(value)}
                </div>
              </div>
            ))}
          </div>
          <div
            className="grid grid-cols-2 divide-x border-t"
            style={{ borderColor: "rgb(28,28,35)" }}
          >
            <div className="min-w-0 px-2 py-3 text-center">
              <div className="text-[0.625rem] uppercase tracking-wider text-zinc-600">
                Avg net / day
              </div>
              <div className="font-syne mt-0.5 truncate text-sm font-bold text-zinc-200">
                {formatCurrency(avgDailyNet)}
              </div>
            </div>
            <div className="min-w-0 px-2 py-3 text-center">
              <div className="text-[0.625rem] uppercase tracking-wider text-zinc-600">
                Categories used
              </div>
              <div className="font-syne mt-0.5 text-sm font-bold text-zinc-200">
                {byCategory.length}
              </div>
            </div>
          </div>
        </section>

        {/* Daily spend vs credits */}
        <SectionCard
          title="Spend vs credits"
          subtitle={`${dailyBalance.length} active days in range`}
          icon={<BarChart3 className="h-4 w-4" />}
        >
          {dailyBalance.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-sm text-zinc-600">
              No activity in this period
            </div>
          ) : (
            <div className="-mx-2 h-56 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dailyBalance}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.04)"
                  />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#52525b", fontSize: 10 }}
                    tickFormatter={(v: string) => v.slice(5)}
                    interval="preserveStartEnd"
                    minTickGap={16}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={44}
                    tick={{ fill: "#52525b", fontSize: 10 }}
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                    }
                  />
                  <Tooltip
                    {...tooltipProps}
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    labelFormatter={(v: string) => formatShortDate(v)}
                    formatter={(v: any, name: string) => [
                      formatCurrency(v as number),
                      name === "spent" ? "Paid out" : "Received",
                    ]}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 11, color: "#71717a" }}
                    formatter={(value) =>
                      value === "spent" ? "Paid out" : "Received"
                    }
                  />
                  <Bar
                    dataKey="spent"
                    fill="rgb(99,102,241)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="received"
                    fill="rgb(34,197,94)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </SectionCard>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
          {/* Monthly net */}
          <SectionCard
            title="Monthly balance"
            subtitle="Net after credits, last 6 months"
            icon={<TrendingUp className="h-4 w-4" />}
          >
            {monthlyBalance.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-sm text-zinc-600">
                No data
              </div>
            ) : (
              <>
                <div className="-mx-2 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={monthlyBalance}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="3 3"
                        stroke="rgba(255,255,255,0.04)"
                      />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#52525b", fontSize: 10 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        width={44}
                        tick={{ fill: "#52525b", fontSize: 10 }}
                        tickFormatter={(v: number) =>
                          v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                        }
                      />
                      <Tooltip
                        {...tooltipProps}
                        formatter={(v: any, name: string) => [
                          formatCurrency(v as number),
                          name === "net"
                            ? "Net"
                            : name === "spent"
                              ? "Paid out"
                              : "Received",
                        ]}
                      />
                      <Line
                        type="monotone"
                        dataKey="spent"
                        stroke="rgb(99,102,241)"
                        strokeWidth={2}
                        dot={{ r: 3, fill: "rgb(99,102,241)" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="received"
                        stroke="rgb(34,197,94)"
                        strokeWidth={2}
                        dot={{ r: 3, fill: "rgb(34,197,94)" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="net"
                        stroke="rgb(244,244,245)"
                        strokeWidth={2.5}
                        strokeDasharray="4 3"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div
                  className="divide-hairline mt-4 overflow-hidden rounded-xl"
                  style={{ background: "rgb(20,20,25)" }}
                >
                  {monthlyBalance
                    .slice()
                    .reverse()
                    .slice(0, 3)
                    .map((m) => (
                      <div
                        key={m.label}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                      >
                        <span className="text-xs font-medium text-zinc-400">
                          {m.month}
                        </span>
                        <span className="flex items-center gap-3 text-xs">
                          <span className="text-indigo-300">
                            {formatCurrency(m.spent)}
                          </span>
                          <span className="text-green-400">
                            +{formatCurrency(m.received)}
                          </span>
                          <span className="font-syne w-20 text-right font-bold text-white">
                            {formatCurrency(m.net)}
                          </span>
                        </span>
                      </div>
                    ))}
                </div>
              </>
            )}
          </SectionCard>

          {/* Category breakdown */}
          <SectionCard
            title="Category breakdown"
            subtitle="Where your money goes"
            icon={<PieIcon className="h-4 w-4" />}
          >
            {byCategory.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-sm text-zinc-600">
                No data
              </div>
            ) : (
              <div className="space-y-3.5">
                {byCategory.map((cat) => {
                  const pct =
                    totalCategorySpend > 0
                      ? (cat.total / totalCategorySpend) * 100
                      : 0;
                  return (
                    <div key={cat.categoryId}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                        <span className="flex min-w-0 items-center gap-2 text-zinc-300">
                          <span className="shrink-0">{cat.icon}</span>
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span className="font-syne font-semibold text-zinc-200">
                            {formatCurrency(cat.total)}
                          </span>
                          <span className="w-8 text-right text-zinc-600">
                            {pct.toFixed(0)}%
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            background: cat.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>

        {insights.length > 0 && (
          <section className="overflow-hidden rounded-2xl" style={panel}>
            <h2 className="font-syne px-4 py-3.5 text-sm font-bold text-white sm:px-5 sm:text-base">
              Smart insights
            </h2>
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

      <SheetModal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        title="Custom range"
        subtitle="Pick the dates to analyse"
        footer={
          <button
            onClick={applyCustom}
            className="h-12 w-full rounded-xl text-sm font-semibold text-white tap-dim"
            style={{
              background:
                "linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246))",
            }}
          >
            Apply range
          </button>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              className="mb-1.5 block text-xs font-medium text-zinc-400"
              htmlFor="range-from"
            >
              From
            </label>
            <input
              id="range-from"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-3 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label
              className="mb-1.5 block text-xs font-medium text-zinc-400"
              htmlFor="range-to"
            >
              To
            </label>
            <input
              id="range-to"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-3 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </SheetModal>
    </div>
  );
}
