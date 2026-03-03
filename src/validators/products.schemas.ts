import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  price: z.number().int().nonnegative(),
  categoryId: z.string().min(1),
  imageUrl: z.string().url().optional(),
  tags: z.array(z.string()).default([]),
  isVeg: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  spicyLevelsAllowed: z.array(z.string()).default([]),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  categoryId: z.string().optional(),
  search: z.string().optional(),
  isVeg: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  isAvailable: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  sort: z.enum(["popular", "price_asc", "price_desc", "newest"]).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const idParamSchema = z.object({
  id: z.string().min(1),
});
