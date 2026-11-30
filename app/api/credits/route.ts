import { Credit } from "@/lib/models/Credit";
import { ok, requireAuth, route } from "@/lib/api-helpers";
import { pagination } from "@/lib/query";
import { creditMatch, creditSchema } from "./schema";

export const GET = route("Failed to fetch credits", async (request) => {
  const userId = requireAuth(request);
  const params = new URL(request.url).searchParams;
  const { page, limit, skip, sort } = pagination(params);
  const query = creditMatch(userId, params);

  const [credits, total, totalsAgg] = await Promise.all([
    Credit.find(query).sort(sort).skip(skip).limit(limit),
    Credit.countDocuments(query),
    Credit.aggregate([
      { $match: query },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  return ok({
    data: credits,
    meta: { filteredTotal: totalsAgg[0]?.total || 0 },
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const POST = route("Failed to create credit", async (request) => {
  const userId = requireAuth(request);
  const { amount, source, description, date, method } = creditSchema.parse(
    await request.json(),
  );

  const credit = new Credit({
    userId,
    amount,
    source,
    description,
    date: new Date(date),
    method,
  });

  await credit.save();

  return ok({ data: credit }, 201);
});
