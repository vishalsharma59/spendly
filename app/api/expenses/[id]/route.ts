import { Expense } from "@/lib/models/Expense";
import { Category } from "@/lib/models/Category";
import {
  ApiError,
  IdParams,
  ok,
  requireAuth,
  route,
} from "@/lib/api-helpers";
import { expenseSchema } from "../schema";

export const PUT = route<IdParams>(
  "Failed to update expense",
  async (request, { params }) => {
    const userId = requireAuth(request);
    const { id } = await params;
    const { categoryId, amount, description, date, paymentMethod } =
      expenseSchema.parse(await request.json());

    const category = await Category.findOne({ _id: categoryId, userId });
    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    const expense = await Expense.findOneAndUpdate(
      { _id: id, userId },
      {
        categoryId,
        amount,
        description,
        date: new Date(date),
        paymentMethod,
      },
      { new: true, runValidators: true },
    ).populate("categoryId", "name icon color");

    if (!expense) {
      throw new ApiError(404, "Expense not found");
    }

    return ok({ data: expense });
  },
);

export const DELETE = route<IdParams>(
  "Failed to delete expense",
  async (request, { params }) => {
    const userId = requireAuth(request);
    const { id } = await params;

    const expense = await Expense.findOneAndDelete({ _id: id, userId });
    if (!expense) {
      throw new ApiError(404, "Expense not found");
    }

    return ok({ message: "Expense deleted successfully" });
  },
);
