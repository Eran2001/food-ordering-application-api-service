import { z } from "zod";
import { SRI_LANKA_PHONE_REGEX } from "../config/constants";

const addonItemSchema = z.object({
  addonId: z.string().min(1),
});

const orderItemSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().positive(),
  selectedSpice: z.string().optional(),
  note: z.string().optional(),
  addons: z.array(addonItemSchema).default([]),
});

export const createOrderSchema = z
  .object({
    type: z.enum(["delivery", "pickup"]),
    paymentMethod: z.enum(["cash", "card", "online"]),
    customerName: z.string().min(1).max(200),
    phone: z
      .string()
      .regex(SRI_LANKA_PHONE_REGEX, "Invalid Sri Lanka phone number"),
    email: z.string().email().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    landmark: z.string().optional(),
    scheduledTime: z.string().datetime().optional(),
    notes: z.string().optional(),
    promoCode: z.string().optional(),
    items: z.array(orderItemSchema).min(1),
  })
  .refine(
    (data) => data.type !== "delivery" || (!!data.address && !!data.city),
    { message: "address and city are required for delivery orders", path: ["address"] }
  );

export const publicOrderLookupSchema = z.object({
  phone: z.string().regex(SRI_LANKA_PHONE_REGEX, "Invalid Sri Lanka phone number"),
});

export const orderStatusSchema = z.object({
  status: z.enum(["accepted", "rejected", "preparing", "ready", "out_for_delivery", "delivered"]),
});

export const adminOrderQuerySchema = z.object({
  status: z
    .enum(["pending", "accepted", "rejected", "preparing", "ready", "out_for_delivery", "delivered"])
    .optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  paymentMethod: z.enum(["cash", "card", "online"]).optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});
