import { Expense } from "@/lib/models/Expense";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { lastThirtyDays } from "@/lib/query";
import { expenseMatch } from "../../schema";

export const GET = route("Failed to fetch daily analytics", async (request) => {
  const userId = requireAuth(request);
  const match = expenseMatch(userId, new URL(request.url).searchParams);

  if (!match.date) match.date = lastThirtyDays();

  const data = await Expense.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
          day: { $dayOfMonth: "$date" },
        },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
    {
      $project: {
        _id: 0,
        date: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: {
              $dateFromParts: {
                year: "$_id.year",
                month: "$_id.month",
                day: "$_id.day",
              },
            },
          },
        },
        total: 1,
        count: 1,
      },
    },
  ]);

  return ok({ data });
});
