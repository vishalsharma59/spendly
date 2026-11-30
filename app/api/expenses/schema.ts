import { z } from "zod";
import { dateRange, objectId } from "@/lib/query";

export const expenseSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  amount: z.number().positive("Amount must be greater than 0"),
  description: z.string().trim().optional().nullable(),
  date: z.string().min(1, "Date is required"),
  paymentMethod: z
    .enum(["cash", "credit_card", "debit_card", "bank_transfer", "upi"])
    .optional()
    .default("cash"),
});

/** Match stage for the aggregation pipelines, which need real ObjectIds. */
export function expenseMatch(userId: string, params: URLSearchParams) {
  const match: Record<string, unknown> = { userId: objectId(userId) };

  const range = dateRange(params);
  if (range) match.date = range;

  const categoryId = params.get("categoryId");
  if (categoryId) match.categoryId = objectId(categoryId);

  return match;
}
