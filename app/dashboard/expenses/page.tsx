"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "@/store/slices/expensesSlice";
import { fetchCategories } from "@/store/slices/categoriesSlice";
import { fetchAllAnalytics } from "@/store/slices/analyticsSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { AppHeader, Fab } from "@/components/dashboard/app-header";
import { SheetModal } from "@/components/common/sheet-modal";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Receipt,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  Trash2,
  Tag,
} from "lucide-react";
import type { Expense } from "@/lib/api";

const PAYMENT_LABELS: Record<string, string> = {
  cash: "Cash",
  upi: "UPI",
  credit_card: "Credit",
  debit_card: "Debit",
  bank_transfer: "Bank",
};

const PAGE_SIZE = 20;

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const inputClass =
  "w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-indigo-500";

const labelClass = "mb-1.5 block text-xs font-medium text-zinc-400";

const panel = {
  background: "rgb(15,15,18)",
  border: "1px solid rgb(28,28,35)",
};

function ExpenseSheet({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: (changed: boolean) => void;
  editing: Expense | null;
}) {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((s) => s.auth);
  const { items: categories } = useAppSelector((s) => s.categories);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    categoryId: "",
    amount: "",
    description: "",
    date: toIso(new Date()),
    paymentMethod: "cash",
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        categoryId: editing.categoryId?._id || "",
        amount: String(editing.amount),
        description: editing.description || "",
        date: toIso(new Date(editing.date)),
        paymentMethod: editing.paymentMethod || "cash",
      });
    } else {
      setForm({
        categoryId: "",
        amount: "",
        description: "",
        date: toIso(new Date()),
        paymentMethod: "cash",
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
    if (!form.categoryId) {
      toast.error("Pick a category");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        categoryId: form.categoryId,
        amount,
        description: form.description.trim(),
        date: form.date,
        paymentMethod: form.paymentMethod,
      };
      if (editing) {
        await dispatch(
          updateExpense({ token, id: editing._id, data: payload }),
        ).unwrap();
        toast.success("Expense updated");
      } else {
        await dispatch(createExpense({ token, data: payload })).unwrap();
        toast.success("Expense added");
      }
      onClose(true);
    } catch (err: any) {
      toast.error(typeof err === "string" ? err : "Failed to save expense");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !editing) return;
    if (!confirm("Delete this expense?")) return;
    setDeleting(true);
    try {
      await dispatch(deleteExpense({ token, id: editing._id })).unwrap();
      toast.success("Expense deleted");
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
      title={editing ? "Edit expense" : "Add expense"}
      subtitle="Money you paid out"
      footer={
        <div className="flex gap-3">
          {editing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete expense"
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
            form="expense-form"
            disabled={saving}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white tap-dim disabled:opacity-50"
            style={{
              background:
                "linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246))",
            }}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editing ? (
              "Save changes"
            ) : (
              "Add expense"
            )}
          </button>
        </div>
      }
    >
      <form id="expense-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="expense-amount">
            Amount
          </label>
          <div className="relative">
            <span className="font-syne pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-indigo-400">
              ₹
            </span>
            <input
              id="expense-amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="font-syne w-full rounded-2xl border border-zinc-800 bg-zinc-900 py-4 pl-11 pr-4 text-2xl font-bold text-white outline-none transition-colors placeholder:text-zinc-700 focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Category</span>
            <Link
              href="/dashboard/categories"
              className="text-xs text-indigo-400"
            >
              Manage
            </Link>
          </div>

          {categories.length === 0 ? (
            <Link
              href="/dashboard/categories"
              className="flex items-center gap-2 rounded-xl border border-dashed border-zinc-700 px-4 py-4 text-sm text-zinc-500"
            >
              <Tag className="h-4 w-4" />
              Create a category first →
            </Link>
          ) : (
            <div className="grid grid-cols-4 gap-2 min-[400px]:grid-cols-5">
              {categories.map((cat) => {
                const active = form.categoryId === cat._id;
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => setForm({ ...form, categoryId: cat._id })}
                    className="flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 tap-dim"
                    style={{
                      background: active ? `${cat.color}22` : "rgb(25,25,30)",
                      border: `1px solid ${
                        active ? cat.color : "rgb(38,38,50)"
                      }`,
                    }}
                  >
                    <span className="text-lg leading-none">{cat.icon}</span>
                    <span
                      className="w-full truncate text-center text-[0.625rem] leading-tight"
                      style={{ color: active ? cat.color : "#71717a" }}
                    >
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor="expense-desc">
            Description <span className="text-zinc-600">(optional)</span>
          </label>
          <input
            id="expense-desc"
            type="text"
            placeholder="What did you spend on?"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="expense-date">
            Date
          </label>
          <input
            id="expense-date"
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <span className={labelClass}>Paid with</span>
          <div className="grid grid-cols-3 gap-2 min-[400px]:grid-cols-5">
            {Object.entries(PAYMENT_LABELS).map(([value, label]) => {
              const active = form.paymentMethod === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: value })}
                  className="rounded-xl py-3 text-xs font-medium tap-dim"
                  style={{
                    background: active
                      ? "rgba(99,102,241,0.15)"
                      : "rgb(25,25,30)",
                    border: `1px solid ${
                      active ? "rgba(99,102,241,0.4)" : "rgb(38,38,50)"
                    }`,
                    color: active ? "rgb(165,180,252)" : "#71717a",
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </form>
    </SheetModal>
  );
}

export default function ExpensesPage() {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((s) => s.auth);
  const {
    items: expenses,
    pagination,
    loading,
  } = useAppSelector((s) => s.expenses);
  const { items: categories } = useAppSelector((s) => s.categories);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const load = () => {
    if (!token) return;
    dispatch(
      fetchExpenses({
        token,
        filters: {
          page,
          limit: PAGE_SIZE,
          ...(filterCategory && { categoryId: filterCategory }),
          ...(startDate && { startDate }),
          ...(endDate && { endDate }),
        },
      }),
    );
  };

  useEffect(() => {
    if (token) dispatch(fetchCategories(token));
  }, [token, dispatch]);

  useEffect(() => {
    load();
  }, [token, page, filterCategory, startDate, endDate]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return expenses;
    return expenses.filter(
      (e) =>
        (e.description || "").toLowerCase().includes(q) ||
        (e.categoryId?.name || "").toLowerCase().includes(q),
    );
  }, [expenses, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, Expense[]>();
    for (const e of filtered) {
      const key = toIso(new Date(e.date));
      map.set(key, [...(map.get(key) || []), e]);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const pageTotal = useMemo(
    () => filtered.reduce((t, e) => t + e.amount, 0),
    [filtered],
  );

  const activeFilterCount =
    (filterCategory ? 1 : 0) + (startDate ? 1 : 0) + (endDate ? 1 : 0);

  const clearFilters = () => {
    setFilterCategory("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const openSheet = (expense: Expense | null) => {
    setEditing(expense);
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

  return (
    <div className="pb-6">
      <AppHeader
        title="Expenses"
        subtitle={
          pagination?.total
            ? `${pagination.total} logged`
            : "Everything you paid out"
        }
        hideActionOnMobile
        action={
          <button
            onClick={() => openSheet(null)}
            aria-label="Add expense"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white tap-dim"
            style={{
              background:
                "linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246))",
            }}
          >
            <Plus className="h-5 w-5" />
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-4 px-4 pt-5 sm:px-6 lg:px-8 lg:pt-6">
        {/* Search + filter trigger */}
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
            <input
              placeholder="Search expenses…"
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
          <button
            onClick={() => setFiltersOpen(true)}
            aria-label="Filters"
            className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl tap-dim"
            style={{
              background:
                activeFilterCount > 0 ? "rgba(99,102,241,0.15)" : "rgb(20,20,25)",
              border: `1px solid ${
                activeFilterCount > 0 ? "rgba(99,102,241,0.4)" : "rgb(32,32,40)"
              }`,
              color: activeFilterCount > 0 ? "rgb(165,180,252)" : "#71717a",
            }}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {activeFilterCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[0.5625rem] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {activeFilterCount > 0 && (
          <div className="flex items-center justify-between rounded-xl px-3.5 py-2.5" style={panel}>
            <span className="truncate text-xs text-zinc-400">
              {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""} ·{" "}
              {formatCurrency(pageTotal)} shown
            </span>
            <button
              onClick={clearFilters}
              className="shrink-0 text-xs font-medium text-indigo-400"
            >
              Clear
            </button>
          </div>
        )}

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
          </div>
        ) : grouped.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ background: "rgba(99,102,241,0.1)" }}
            >
              <Receipt className="h-6 w-6 text-indigo-400" />
            </div>
            <p className="font-medium text-zinc-400">No expenses found</p>
            <p className="max-w-xs text-sm text-zinc-600">
              {search || activeFilterCount > 0
                ? "Try adjusting your search or filters."
                : "Log what you spend and it shows up here, grouped by day."}
            </p>
            {!search && activeFilterCount === 0 && (
              <button
                onClick={() => openSheet(null)}
                className="mt-1 text-sm font-medium text-indigo-400"
              >
                Add your first expense →
              </button>
            )}
          </div>
        ) : (
          /* One continuous ledger: day headings are rules inside the list,
             not a separate card per day. */
          <div className="overflow-hidden rounded-2xl" style={panel}>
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
                  <span className="font-syne shrink-0 text-xs font-semibold text-zinc-400">
                    {formatCurrency(rows.reduce((t, r) => t + r.amount, 0))}
                  </span>
                </div>

                <div className="divide-hairline">
                  {rows.map((exp) => (
                    <button
                      key={exp._id}
                      onClick={() => openSheet(exp)}
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left tap-dim"
                    >
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base"
                        style={{
                          background: `${exp.categoryId?.color || "#6366f1"}1f`,
                        }}
                      >
                        <span>{exp.categoryId?.icon || "💸"}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-zinc-200">
                          {exp.description ||
                            exp.categoryId?.name ||
                            "Expense"}
                        </div>
                        <div className="truncate text-xs text-zinc-600">
                          {exp.categoryId?.name || "Uncategorised"}
                          {exp.paymentMethod
                            ? ` · ${PAYMENT_LABELS[exp.paymentMethod] || exp.paymentMethod}`
                            : ""}
                        </div>
                      </div>
                      <div className="font-syne shrink-0 text-sm font-bold text-white">
                        {formatCurrency(exp.amount)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Previous page"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 text-zinc-400 tap-dim disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs text-zinc-500">
              Page {page} of {pagination.totalPages} · {pagination.total} total
            </span>
            <button
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
              disabled={page === pagination.totalPages}
              aria-label="Next page"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 text-zinc-400 tap-dim disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <Fab
        onClick={() => openSheet(null)}
        label="Expense"
        icon={<Plus className="h-5 w-5" />}
      />

      <ExpenseSheet open={sheetOpen} onClose={closeSheet} editing={editing} />

      <SheetModal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filters"
        subtitle="Narrow down the list"
        footer={
          <div className="flex gap-3">
            <button
              onClick={() => {
                clearFilters();
                setFiltersOpen(false);
              }}
              className="h-12 flex-1 rounded-xl border border-zinc-800 text-sm font-medium text-zinc-400 tap-dim"
            >
              Clear all
            </button>
            <button
              onClick={() => setFiltersOpen(false)}
              className="h-12 flex-1 rounded-xl text-sm font-semibold text-white tap-dim"
              style={{
                background:
                  "linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246))",
              }}
            >
              Show results
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <span className={labelClass}>Category</span>
            <div className="grid grid-cols-4 gap-2 min-[400px]:grid-cols-5">
              <button
                type="button"
                onClick={() => {
                  setFilterCategory("");
                  setPage(1);
                }}
                className="flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 tap-dim"
                style={{
                  background: !filterCategory
                    ? "rgba(99,102,241,0.15)"
                    : "rgb(25,25,30)",
                  border: `1px solid ${
                    !filterCategory ? "rgba(99,102,241,0.4)" : "rgb(38,38,50)"
                  }`,
                }}
              >
                <span className="text-lg leading-none">∗</span>
                <span
                  className="text-[0.625rem] leading-tight"
                  style={{
                    color: !filterCategory ? "rgb(165,180,252)" : "#71717a",
                  }}
                >
                  All
                </span>
              </button>
              {categories.map((cat) => {
                const active = filterCategory === cat._id;
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => {
                      setFilterCategory(cat._id);
                      setPage(1);
                    }}
                    className="flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 tap-dim"
                    style={{
                      background: active ? `${cat.color}22` : "rgb(25,25,30)",
                      border: `1px solid ${
                        active ? cat.color : "rgb(38,38,50)"
                      }`,
                    }}
                  >
                    <span className="text-lg leading-none">{cat.icon}</span>
                    <span
                      className="w-full truncate text-center text-[0.625rem] leading-tight"
                      style={{ color: active ? cat.color : "#71717a" }}
                    >
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} htmlFor="filter-from">
                From
              </label>
              <input
                id="filter-from"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="filter-to">
                To
              </label>
              <input
                id="filter-to"
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </SheetModal>
    </div>
  );
}
