import { Expense } from "@/lib/models/Expense";
import { Credit } from "@/lib/models/Credit";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { objectId } from "@/lib/query";

const monthGroupStage = [
  {
    $group: {
      _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
      total: { $sum: "$amount" },
    },
  },
];

export const GET = route("Failed to fetch monthly balance", async (request) => {
  const userId = objectId(requireAuth(request));
  const params = new URL(request.url).searchParams;

  const months = Math.min(
    Math.max(parseInt(params.get("months") || "6", 10) || 6, 1),
    24,
  );

  const start = new Date();
  start.setMonth(start.getMonth() - (months - 1));
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const match = { userId, date: { $gte: start } };

  const [spentRows, receivedRows] = await Promise.all([
    Expense.aggregate([{ $match: match }, ...monthGroupStage]),
    Credit.aggregate([{ $match: match }, ...monthGroupStage]),
  ]);

  const spentByMonth = new Map(spentRows.map((r) => [r._id, r.total]));
  const receivedByMonth = new Map(receivedRows.map((r) => [r._id, r.total]));

  const data = [];
  for (let i = 0; i < months; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const spent = spentByMonth.get(label) || 0;
    const received = receivedByMonth.get(label) || 0;
    data.push({
      label,
      month: d.toLocaleDateString("en-IN", { month: "short" }),
      spent,
      received,
      net: spent - received,
    });
  }

  return ok({ data });
});
