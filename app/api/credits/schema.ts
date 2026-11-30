import { z } from "zod";
import { dateRange, objectId } from "@/lib/query";

export const creditSchema = z.object({
  amount: z.number().positive("Amount must be greater than 0"),
  source: z.string().trim().optional().nullable(),
  description: z.string().trim().optional().nullable(),
  date: z.string().min(1, "Date is required"),
  method: z
    .enum(["cash", "upi", "bank_transfer", "other"])
    .optional()
    .default("upi"),
});

export function creditMatch(userId: string, params: URLSearchParams) {
  const match: Record<string, unknown> = { userId: objectId(userId) };

  const range = dateRange(params);
  if (range) match.date = range;

  const source = params.get("source");
  if (source) match.source = new RegExp(`^${source.trim()}$`, "i");

  return match;
}
