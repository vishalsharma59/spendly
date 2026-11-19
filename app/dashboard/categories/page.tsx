"use client";

import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/store/slices/categoriesSlice";
import { AppHeader, Fab } from "@/components/dashboard/app-header";
import { SheetModal } from "@/components/common/sheet-modal";
import { toast } from "sonner";
import { Plus, Trash2, Tag, Loader2, Sparkles } from "lucide-react";
import type { Category } from "@/lib/api";

const ICONS = [
  "🍔", "🍕", "🍜", "☕", "🍺",
  "🥛", "🥚", "🍞", "🥣", "🌾", "🫘",
  "🛒", "🏠", "💡", "📱", "🌐",
  "🚗", "🚌", "✈️", "🚕", "⛽", "🚆",
  "💊", "🏥", "💪", "🏋️",
  "🎮", "🎬", "🎵", "👔", "👗", "💄", "💈", "🎁",
  "📚", "🎓", "🐶", "🌱", "🔧", "💰", "🏖️", "📝",
];

const COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#10b981",
  "#06b6d4", "#3b82f6", "#6366f1", "#8b5cf6", "#ec4899",
  "#f43f5e", "#84cc16", "#14b8a6", "#0ea5e9", "#a855f7",
];

const DEFAULT_CATEGORIES = [
  { name: "Groceries", icon: "🛒", color: "#22c55e" },
  { name: "Milk & Dairy", icon: "🥛", color: "#06b6d4" },
  { name: "Eggs", icon: "🥚", color: "#eab308" },
  { name: "Bakery (Bread)", icon: "🍞", color: "#f97316" },
  { name: "Curd / Yogurt", icon: "🥣", color: "#84cc16" },
  { name: "Healthy Food (Oats)", icon: "🌾", color: "#a3e635" },
  { name: "Protein (Soya)", icon: "🫘", color: "#65a30d" },
  { name: "House Rent", icon: "🏠", color: "#6366f1" },
  { name: "Electricity Bill", icon: "💡", color: "#facc15" },
  { name: "Mobile Recharge", icon: "📱", color: "#3b82f6" },
  { name: "Internet / WiFi", icon: "🌐", color: "#0ea5e9" },
  { name: "Transport (Bus)", icon: "🚌", color: "#f59e0b" },
  { name: "Cab / Auto", icon: "🚕", color: "#fb923c" },
  { name: "Fuel", icon: "⛽", color: "#ef4444" },
  { name: "Gym", icon: "🏋️", color: "#8b5cf6" },
  { name: "Medical", icon: "💊", color: "#ec4899" },
  { name: "Entertainment", icon: "🎬", color: "#f43f5e" },
  { name: "Shopping", icon: "👗", color: "#d946ef" },
  { name: "Savings", icon: "💰", color: "#10b981" },
];

const panel = {
  background: "rgb(15,15,18)",
  border: "1px solid rgb(28,28,35)",
};

function CategorySheet({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing: Category | null;
}) {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((s) => s.auth);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    icon: "📁",
    color: "#6366f1",
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({ name: editing.name, icon: editing.icon, color: editing.color });
    } else {
      setForm({ name: "", icon: "📁", color: "#6366f1" });
    }
  }, [editing, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!form.name.trim()) {
      toast.error("Give the category a name");
      return;
    }

    setSaving(true);
    try {
      const data = { ...form, name: form.name.trim() };
      if (editing) {
        await dispatch(
          updateCategory({ token, id: editing._id, data }),
        ).unwrap();
        toast.success("Category updated");
      } else {
        await dispatch(createCategory({ token, data })).unwrap();
        toast.success("Category created");
      }
      onClose();
    } catch (err: any) {
      toast.error(typeof err === "string" ? err : "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !editing) return;
    if (!confirm(`Delete "${editing.name}"?`)) return;
    setDeleting(true);
    try {
      await dispatch(deleteCategory({ token, id: editing._id })).unwrap();
      toast.success("Category deleted");
      onClose();
    } catch (err: any) {
      toast.error(typeof err === "string" ? err : "Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title={editing ? "Edit category" : "New category"}
      subtitle="Group your spending"
      footer={
        <div className="flex gap-3">
          {editing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete category"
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
            form="category-form"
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
              "Create category"
            )}
          </button>
        </div>
      }
    >
      <form id="category-form" onSubmit={handleSubmit} className="space-y-5">
        <div
          className="flex items-center gap-3 rounded-2xl p-4"
          style={{ background: "rgb(20,20,25)" }}
        >
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl"
            style={{ background: `${form.color}22` }}
          >
            {form.icon}
          </div>
          <div className="min-w-0">
            <div className="truncate font-semibold text-white">
              {form.name || "Category name"}
            </div>
            <div className="text-xs text-zinc-600">Preview</div>
          </div>
        </div>

        <div>
          <label
            className="mb-1.5 block text-xs font-medium text-zinc-400"
            htmlFor="category-name"
          >
            Name
          </label>
          <input
            id="category-name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Groceries"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-indigo-500"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-zinc-400">
            Icon
          </span>
          <div className="grid grid-cols-7 gap-1.5 min-[400px]:grid-cols-8">
            {ICONS.map((icon) => {
              const active = form.icon === icon;
              return (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setForm({ ...form, icon })}
                  className="flex aspect-square items-center justify-center rounded-xl text-lg tap-dim"
                  style={{
                    background: active ? `${form.color}22` : "rgb(25,25,30)",
                    border: `1px solid ${
                      active ? form.color : "rgb(38,38,50)"
                    }`,
                  }}
                >
                  {icon}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-zinc-400">
            Colour
          </span>
          <div className="flex flex-wrap gap-2.5">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm({ ...form, color })}
                aria-label={`Colour ${color}`}
                className="h-9 w-9 rounded-full tap-dim"
                style={{
                  background: color,
                  boxShadow:
                    form.color === color
                      ? `0 0 0 2px rgb(15,15,18), 0 0 0 4px ${color}`
                      : "none",
                }}
              />
            ))}
          </div>
        </div>
      </form>
    </SheetModal>
  );
}

export default function CategoriesPage() {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((s) => s.auth);
  const { items: categories, loading } = useAppSelector((s) => s.categories);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (token) dispatch(fetchCategories(token));
  }, [token, dispatch]);

  const handleAddDefaults = async () => {
    if (!token) return;
    setSeeding(true);
    try {
      const existing = new Set(categories.map((c) => c.name.toLowerCase()));
      const missing = DEFAULT_CATEGORIES.filter(
        (c) => !existing.has(c.name.toLowerCase()),
      );

      if (missing.length === 0) {
        toast.info("All the starter categories are already there");
        return;
      }

      await Promise.all(
        missing.map((data) => dispatch(createCategory({ token, data }))),
      );
      toast.success(`Added ${missing.length} categories`);
      dispatch(fetchCategories(token));
    } finally {
      setSeeding(false);
    }
  };

  const openSheet = (category: Category | null) => {
    setEditing(category);
    setSheetOpen(true);
  };

  return (
    <div className="pb-6">
      <AppHeader
        title="Categories"
        subtitle={`${categories.length} set up`}
        backHref="/dashboard"
        hideActionOnMobile
        action={
          <button
            onClick={() => openSheet(null)}
            aria-label="New category"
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

      <div className="mx-auto max-w-4xl space-y-4 px-4 pt-5 sm:px-6 lg:px-8 lg:pt-6">
        {loading && categories.length === 0 ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ background: "rgba(99,102,241,0.1)" }}
            >
              <Tag className="h-6 w-6 text-indigo-400" />
            </div>
            <p className="font-medium text-zinc-400">No categories yet</p>
            <p className="max-w-xs text-sm text-zinc-600">
              Categories are how expenses get grouped in your charts. Start
              with the ready-made set, then tweak it.
            </p>
            <button
              onClick={handleAddDefaults}
              disabled={seeding}
              className="mt-2 flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white tap-dim disabled:opacity-50"
              style={{
                background:
                  "linear-gradient(135deg, rgb(99,102,241), rgb(139,92,246))",
              }}
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Add starter set
            </button>
          </div>
        ) : (
          <>
            <div className="divide-hairline overflow-hidden rounded-2xl" style={panel}>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => openSheet(cat)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left tap-dim"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
                    style={{ background: `${cat.color}1f` }}
                  >
                    {cat.icon}
                  </div>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-200">
                    {cat.name}
                  </span>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: cat.color }}
                  />
                </button>
              ))}
            </div>

            <button
              onClick={handleAddDefaults}
              disabled={seeding}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 py-3.5 text-sm font-medium text-zinc-400 tap-dim disabled:opacity-50"
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Add missing starter categories
            </button>
          </>
        )}
      </div>

      <Fab
        onClick={() => openSheet(null)}
        label="Category"
        icon={<Plus className="h-5 w-5" />}
      />

      <CategorySheet
        open={sheetOpen}
        onClose={() => {
          setSheetOpen(false);
          setEditing(null);
        }}
        editing={editing}
      />
    </div>
  );
}
