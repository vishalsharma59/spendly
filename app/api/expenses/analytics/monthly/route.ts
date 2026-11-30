import { Expense } from "@/lib/models/Expense";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { objectId } from "@/lib/query";

export const GET = route(
  "Failed to fetch monthly analytics",
  async (request) => {
    const userId = objectId(requireAuth(request));

    const start = new Date();
    start.setMonth(start.getMonth() - 5);
    start.setDate(1);
    start.setHours(0, 0, 0, 0);

    const data = await Expense.aggregate([
      { $match: { userId, date: { $gte: start } } },
      {
        $group: {
          _id: { year: { $year: "$date" }, month: { $month: "$date" } },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          label: {
            $concat: [
              { $toString: "$_id.year" },
              "-",
              {
                $cond: [
                  { $lt: ["$_id.month", 10] },
                  { $concat: ["0", { $toString: "$_id.month" }] },
                  { $toString: "$_id.month" },
                ],
              },
            ],
          },
          total: 1,
          count: 1,
        },
      },
    ]);

    return ok({ data });
  },
);
