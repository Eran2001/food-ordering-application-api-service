import { z } from "zod";

export const updateSettingsSchema = z.object({
  storeName: z.string().min(1).max(200).optional(),
  phone: z.string().min(1).optional(),
  address: z.string().min(1).optional(),
  isOpen: z.boolean().optional(),
  deliveryFee: z.number().int().nonnegative().optional(),
});
