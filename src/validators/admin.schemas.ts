import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  sortOrder: z.number().int().nonnegative().default(0),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createAddonSchema = z.object({
  name: z.string().min(1).max(200),
  price: z.number().int().nonnegative(),
  isActive: z.boolean().default(true),
});

export const updateAddonSchema = createAddonSchema.partial();
