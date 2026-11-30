import { Expense } from "@/lib/models/Expense";
import { Category } from "@/lib/models/Category";
import { ApiError, ok, requireAuth, route } from "@/lib/api-helpers";
import { dateRange, pagination } from "@/lib/query";
import { expenseSchema } from "./schema";

export const GET = route("Failed to fetch expenses", async (request) => {
  const userId = requireAuth(request);
  const params = new URL(request.url).searchParams;
  const { page, limit, skip, sort } = pagination(params);

  // find() casts string ids itself, so no ObjectId conversion needed here.
  const query: Record<string, unknown> = { userId };

  const range = dateRange(params);
  if (range) query.date = range;

  const categoryId = params.get("categoryId");
  if (categoryId) query.categoryId = categoryId;

  const [expenses, total] = await Promise.all([
    Expense.find(query)
      .populate("categoryId", "name icon color")
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Expense.countDocuments(query),
  ]);

  return ok({
    data: expenses,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const POST = route("Failed to create expense", async (request) => {
  const userId = requireAuth(request);
  const { categoryId, amount, description, date, paymentMethod } =
    expenseSchema.parse(await request.json());

  const category = await Category.findOne({ _id: categoryId, userId });
  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  const expense = new Expense({
    userId,
    categoryId,
    amount,
    description,
    date: new Date(date),
    paymentMethod,
  });

  await expense.save();
  await expense.populate("categoryId", "name icon color");

  return ok({ data: expense }, 201);
});
