import { Expense } from "@/lib/models/Expense";
import { Credit } from "@/lib/models/Credit";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { dateRange, lastThirtyDays, objectId } from "@/lib/query";

const dayGroupStage = [
  {
    $group: {
      _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
      total: { $sum: "$amount" },
      count: { $sum: 1 },
    },
  },
];

export const GET = route("Failed to fetch daily balance", async (request) => {
  const userId = objectId(requireAuth(request));
  const params = new URL(request.url).searchParams;

  const match = {
    userId,
    date: dateRange(params) ?? lastThirtyDays(),
  };

  const [spentRows, receivedRows] = await Promise.all([
    Expense.aggregate([{ $match: match }, ...dayGroupStage]),
    Credit.aggregate([{ $match: match }, ...dayGroupStage]),
  ]);

  const byDate = new Map<string, { spent: number; received: number }>();
  for (const row of spentRows) {
    byDate.set(row._id, { spent: row.total, received: 0 });
  }
  for (const row of receivedRows) {
    const existing = byDate.get(row._id) || { spent: 0, received: 0 };
    existing.received = row.total;
    byDate.set(row._id, existing);
  }

  const data = [...byDate.entries()]
    .map(([date, v]) => ({
      date,
      spent: v.spent,
      received: v.received,
      net: v.spent - v.received,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return ok({ data });
});
