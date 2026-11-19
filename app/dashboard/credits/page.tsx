"use client";

import { useState, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchCredits,
  fetchCreditsBySource,
  createCredit,
  updateCredit,
  deleteCredit,
} from "@/store/slices/creditsSlice";
import { fetchAllAnalytics } from "@/store/slices/analyticsSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { AppHeader, Fab } from "@/components/dashboard/app-header";
import { SheetModal } from "@/components/common/sheet-modal";
import { toast } from "sonner";
import {
  Plus,
  Loader2,
  ArrowDownLeft,
  Trash2,
  Users,
  Search,
  X,
} from "lucide-react";
import type { Credit, CreditMethod } from "@/lib/api";

const METHODS: { value: CreditMethod; label: string }[] = [
  { value: "upi", label: "UPI" },
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank" },
  { value: "other", label: "Other" },
];

const METHOD_LABELS: Record<string, string> = Object.fromEntries(
  METHODS.map((m) => [m.value, m.label]),
);

const RANGES = [
  { key: "month", label: "This month" },
  { key: "last", label: "Last month" },
  { key: "all", label: "All time" },
] as const;

type RangeKey = (typeof RANGES)[number]["key"];

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const rangeToDates = (key: RangeKey) => {
  const now = new Date();

  if (key === "month") {
    return {
      startDate: toIso(new Date(now.getFullYear(), now.getMonth(), 1)),
      endDate: toIso(now),
    };
  }
  if (key === "last") {
    return {
      startDate: toIso(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      endDate: toIso(new Date(now.getFullYear(), now.getMonth(), 0)),
    };
  }
  return {};
};

const inputClass =
  "w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-indigo-500";

const labelClass = "mb-1.5 block text-xs font-medium text-zinc-400";

function CreditSheet({
  open,
  onClose,
  editing,
  knownSources,
}: {
  open: boolean;
  onClose: (changed: boolean) => void;
  editing: Credit | null;
  knownSources: string[];
}) {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((s) => s.auth);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    amount: "",
    source: "",
    description: "",
    date: toIso(new Date()),
    method: "upi" as CreditMethod,
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        amount: String(editing.amount),
        source: editing.source || "",
        description: editing.description || "",
        date: toIso(new Date(editing.date)),
        method: editing.method || "upi",
      });
    } else {
      setForm({
        amount: "",
        source: "",
        description: "",
        date: toIso(new Date()),
        method: "upi",
      });
    }
  }, [editing, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) {
      toast.error("Enter an amount greater than 0");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        amount,
        source: form.source.trim(),
        description: form.description.trim(),
        date: form.date,
        method: form.method,
      };
      if (editing) {
        await dispatch(
          updateCredit({ token, id: editing._id, data: payload }),
        ).unwrap();
        toast.success("Credit updated");
      } else {
        await dispatch(createCredit({ token, data: payload })).unwrap();
        toast.success("Credit added");
      }
      onClose(true);
    } catch (err: any) {
      toast.error(typeof err === "string" ? err : "Failed to save credit");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !editing) return;
    if (!confirm("Delete this credit?")) return;
    setDeleting(true);
    try {
      await dispatch(deleteCredit({ token, id: editing._id })).unwrap();
      toast.success("Credit deleted");
      onClose(true);
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SheetModal
      open={open}
      onClose={() => onClose(false)}
      title={editing ? "Edit credit" : "Add credit"}
      subtitle="Money that came back to you"
      footer={
        <div className="flex gap-3">
          {editing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete credit"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-500/25 text-red-400 tap-dim disabled:opacity-50"
            >
              {deleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </button>
          )}
          <button
            type="submit"
            form="credit-form"
            disabled={saving}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white tap-dim disabled:opacity-50"
            style={{
              background:
                "linear-gradient(135deg, rgb(34,197,94), rgb(16,185,129))",
            }}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editing ? (
              "Save changes"
            ) : (
              "Add credit"
            )}
          </button>
        </div>
      }
    >
      <form id="credit-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="credit-amount">
            Amount received
          </label>
          <div className="relative">
            <span className="font-syne pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-green-400">
              ₹
            </span>
            <input
              id="credit-amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="font-syne w-full rounded-2xl border border-zinc-800 bg-zinc-900 py-4 pl-11 pr-4 text-2xl font-bold text-white outline-none transition-colors placeholder:text-zinc-700 focus:border-green-500"
            />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="credit-source">
            From <span className="text-zinc-600">(optional)</span>
          </label>
          <input
            id="credit-source"
            type="text"
            list="known-sources"
            placeholder="e.g. Rahul, Flatmates, Office"
            value={form.source}
            onChange={(e) => setForm({ ...form, source: e.target.value })}
            className={inputClass}
          />
          <datalist id="known-sources">
            {knownSources.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          {knownSources.length > 0 && !form.source && (
            <div className="no-scrollbar -mx-1 mt-2 flex gap-2 overflow-x-auto px-1">
              {knownSources.slice(0, 8).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm({ ...form, source: s })}
                  className="shrink-0 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400 tap-dim"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor="credit-date">
            Date
          </label>
          <input
            id="credit-date"
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <span className={labelClass}>Received via</span>
          <div className="grid grid-cols-4 gap-2">
            {METHODS.map(({ value, label }) => {
              const active = form.method === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, method: value })}
                  className="rounded-xl py-3 text-xs font-medium tap-dim"
                  style={{
                    background: active
                      ? "rgba(34,197,94,0.15)"
                      : "rgb(25,25,30)",
                    border: `1px solid ${
                      active ? "rgba(34,197,94,0.4)" : "rgb(38,38,50)"
                    }`,
                    color: active ? "rgb(134,239,172)" : "#71717a",
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="credit-note">
            Note <span className="text-zinc-600">(optional)</span>
          </label>
          <input
            id="credit-note"
            type="text"
            placeholder="What was this for?"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </div>
      </form>
    </SheetModal>
  );
}

export default function CreditsPage() {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((s) => s.auth);
  const {
    items: credits,
    bySource,
    filteredTotal,
    loading,
  } = useAppSelector((s) => s.credits);
  const { balance } = useAppSelector((s) => s.analytics);

  const [range, setRange] = useState<RangeKey>("month");
  const [search, setSearch] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Credit | null>(null);

  const load = () => {
    if (!token) return;
    const dates = rangeToDates(range);
    dispatch(fetchCredits({ token, filters: { ...dates, limit: 100 } }));
    dispatch(fetchCreditsBySource({ token, params: dates }));
  };

  useEffect(() => {
    load();
  }, [token, range]);

  useEffect(() => {
    if (token) dispatch(fetchAllAnalytics({ token }));
  }, [token, dispatch]);

  const knownSources = useMemo(
    () =>
      [
        ...new Set(
          bySource.map((s) => s.source).filter((s) => s !== "Unlabelled"),
        ),
      ],
    [bySource],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return credits;
    return credits.filter(
      (c) =>
        (c.source || "").toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q),
    );
  }, [credits, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, Credit[]>();
    for (const c of filtered) {
      const key = toIso(new Date(c.date));
      map.set(key, [...(map.get(key) || []), c]);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const openSheet = (credit: Credit | null) => {
    setEditing(credit);
    setSheetOpen(true);
  };

  const closeSheet = (changed: boolean) => {
    setSheetOpen(false);
    setEditing(null);
    if (changed) {
      load();
      if (token) dispatch(fetchAllAnalytics({ token }));
    }
  };

  const net = balance?.thisMonth?.net ?? 0;

  return (
    <div className="pb-6">
      <AppHeader
        title="Credits"
        subtitle={`${formatCurrency(filteredTotal)} received`}
        hideActionOnMobile
        action={
          <button
            onClick={() => openSheet(null)}
            aria-label="Add credit"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white tap-dim"
            style={{
              background:
                "linear-gradient(135deg, rgb(34,197,94), rgb(16,185,129))",
            }}
          >
            <Plus className="h-5 w-5" />
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-6 lg:space-y-6 lg:px-8 lg:pt-6">
        {/* Balance strip — hairline-split, not a grid of boxes. */}
        <div
          className="overflow-hidden rounded-2xl"
          style={{
            background: "rgb(15,15,18)",
            border: "1px solid rgb(28,28,35)",
          }}
        >
          <div
            className="grid grid-cols-3 divide-x"
            style={{ borderColor: "rgb(28,28,35)" }}
          >
            {[
              {
                label: "Paid out",
                value: balance?.thisMonth?.spent ?? 0,
                tone: "#f87171",
              },
              {
                label: "Received",
                value: balance?.thisMonth?.received ?? 0,
                tone: "#4ade80",
              },
              {
                label: "Net",
                value: net,
                tone: net > 0 ? "#e4e4e7" : "#4ade80",
              },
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
            className="border-t px-4 py-2.5 text-center text-[0.6875rem] text-zinc-600"
            style={{ borderColor: "rgb(28,28,35)" }}
          >
            This month · net is what actually left your pocket
          </div>
        </div>

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {RANGES.map(({ key, label }) => {
            const active = range === key;
            return (
              <button
                key={key}
                onClick={() => setRange(key)}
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
                {label}
              </button>
            );
          })}
        </div>

        {bySource.length > 0 && (
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Users className="h-4 w-4 text-zinc-600" />
              <h2 className="font-syne text-sm font-bold text-white">
                Who paid you
              </h2>
            </div>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              {bySource.map((s) => (
                <div
                  key={s.source}
                  className="w-36 shrink-0 rounded-2xl p-3.5"
                  style={{
                    background: "rgb(15,15,18)",
                    border: "1px solid rgb(28,28,35)",
                  }}
                >
                  <div
                    className="font-syne mb-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-green-300"
                    style={{ background: "rgba(34,197,94,0.14)" }}
                  >
                    {s.source.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="truncate text-xs text-zinc-400">
                    {s.source}
                  </div>
                  <div className="font-syne mt-0.5 text-base font-bold text-white">
                    {formatCurrency(s.total)}
                  </div>
                  <div className="mt-0.5 text-[0.625rem] text-zinc-600">
                    {s.count} {s.count === 1 ? "payment" : "payments"}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
          <input
            placeholder="Search credits…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-10 pr-10 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-indigo-500"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-500"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
          </div>
        ) : grouped.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ background: "rgba(34,197,94,0.1)" }}
            >
              <ArrowDownLeft className="h-6 w-6 text-green-400" />
            </div>
            <p className="font-medium text-zinc-400">No credits yet</p>
            <p className="max-w-xs text-sm text-zinc-600">
              Paid a group bill? Log each contribution you get back here and
              your net balance updates everywhere.
            </p>
            <button
              onClick={() => openSheet(null)}
              className="mt-1 text-sm font-medium text-green-400"
            >
              Add your first credit →
            </button>
          </div>
        ) : (
          /* One continuous ledger: day headings are rules inside the list,
             not a separate card per day. */
          <div
            className="overflow-hidden rounded-2xl"
            style={{
              background: "rgb(15,15,18)",
              border: "1px solid rgb(28,28,35)",
            }}
          >
            {grouped.map(([date, rows], groupIndex) => (
              <div key={date}>
                <div
                  className="flex items-baseline justify-between gap-3 px-4 py-2.5"
                  style={{
                    background: "rgb(13,13,16)",
                    borderTop:
                      groupIndex === 0 ? "none" : "1px solid rgb(28,28,35)",
                    borderBottom: "1px solid rgb(28,28,35)",
                  }}
                >
                  <h3 className="truncate text-[0.6875rem] font-medium uppercase tracking-wider text-zinc-500">
                    {formatDate(date)}
                  </h3>
                  <span className="font-syne shrink-0 text-xs font-semibold text-green-400">
                    +{formatCurrency(rows.reduce((t, r) => t + r.amount, 0))}
                  </span>
                </div>

                <div className="divide-hairline">
                  {rows.map((c) => (
                    <button
                      key={c._id}
                      onClick={() => openSheet(c)}
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left tap-dim"
                    >
                      <div
                        className="font-syne flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-green-300"
                        style={{ background: "rgba(34,197,94,0.14)" }}
                      >
                        {(c.source || "?").slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-zinc-200">
                          {c.source || "Unlabelled"}
                        </div>
                        <div className="truncate text-xs text-zinc-600">
                          {c.description || METHOD_LABELS[c.method] || "—"}
                        </div>
                      </div>
                      <div className="font-syne shrink-0 text-sm font-bold text-green-400">
                        +{formatCurrency(c.amount)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Fab
        onClick={() => openSheet(null)}
        label="Credit"
        tone="green"
        icon={<Plus className="h-5 w-5" />}
      />

      <CreditSheet
        open={sheetOpen}
        onClose={closeSheet}
        editing={editing}
        knownSources={knownSources}
      />
    </div>
  );
}
