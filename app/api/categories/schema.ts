import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(1, "Name is required").trim(),
  icon: z.string().optional().default("📁"),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a valid hex code like #3B82F6")
    .optional()
    .default("#3B82F6"),
});
