import { orderRepo } from "../repositories/order.repo";
import { productRepo } from "../repositories/product.repo";
import { addonRepo } from "../repositories/addon.repo";
import { settingsRepo } from "../repositories/settings.repo";
import { prisma } from "../lib/prisma";
import { AppError } from "../middlewares/error.middleware";
import { isFutureDate } from "../utils/time";
import type { z } from "zod";
import type { createOrderSchema } from "../validators/orders.schemas";

type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const ordersService = {
  async create(input: CreateOrderInput) {
    const settings = await settingsRepo.get();
    if (!settings?.isOpen) {
      throw new AppError(400, "Store is currently closed", "STORE_CLOSED");
    }

    if (input.scheduledTime) {
      const scheduled = new Date(input.scheduledTime);
      if (!isFutureDate(scheduled)) {
        throw new AppError(400, "scheduledTime must be in the future", "INVALID_SCHEDULED_TIME");
      }
    }

    // Fetch all products and addons in two queries
    const productIds = input.items.map((i) => i.productId);
    const addonIds = input.items.flatMap((i) => i.addons.map((a) => a.addonId));

    const [products, addons] = await Promise.all([
      productRepo.findByIds(productIds),
      addonIds.length > 0 ? addonRepo.findByIds(addonIds) : Promise.resolve([]),
    ]);

    const productMap = new Map(products.map((p) => [p.id, p]));
    const addonMap = new Map(addons.map((a) => [a.id, a]));

    // Validate products and build line items
    const lineItems = input.items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new AppError(400, `Product ${item.productId} not found or unavailable`, "INVALID_PRODUCT");
      }
      if (!product.isAvailable) {
        throw new AppError(400, `Product "${product.name}" is currently unavailable`, "PRODUCT_UNAVAILABLE");
      }

      const lineAddons = item.addons.map((a) => {
        const addon = addonMap.get(a.addonId);
        if (!addon) {
          throw new AppError(400, `Addon ${a.addonId} not found or inactive`, "INVALID_ADDON");
        }
        return { addonId: addon.id, nameSnapshot: addon.name, priceSnapshot: addon.price };
      });

      const addonsTotal = lineAddons.reduce((sum, a) => sum + a.priceSnapshot, 0);

      return {
        productId: product.id,
        nameSnapshot: product.name,
        priceSnapshot: product.price,
        qty: item.qty,
        selectedSpice: item.selectedSpice,
        note: item.note,
        addons: lineAddons,
        // line total for subtotal calc
        lineTotal: (product.price + addonsTotal) * item.qty,
      };
    });

    const subtotal = lineItems.reduce((sum, li) => sum + li.lineTotal, 0);
    const deliveryFee = input.type === "pickup" ? 0 : (settings?.deliveryFee ?? 0);

    // Apply promo code if provided
    let discount = 0;
    if (input.promoCode) {
      const promo = await prisma.promoCode.findFirst({
        where: {
          code: input.promoCode,
          isActive: true,
          OR: [{ startsAt: null }, { startsAt: { lte: new Date() } }],
          AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: new Date() } }] }],
        },
      });
      if (!promo) {
        throw new AppError(400, "Invalid or expired promo code", "INVALID_PROMO");
      }
      discount =
        promo.type === "percent"
          ? Math.floor((subtotal * promo.amount) / 100)
          : Math.min(promo.amount, subtotal);
    }

    const total = subtotal + deliveryFee - discount;

    const order = await orderRepo.create({
      type: input.type,
      paymentMethod: input.paymentMethod,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      address: input.address,
      city: input.city,
      landmark: input.landmark,
      scheduledTime: input.scheduledTime ? new Date(input.scheduledTime) : undefined,
      subtotal,
      deliveryFee,
      discount,
      total,
      notes: input.notes,
      // strip lineTotal before persisting
      items: lineItems.map(({ lineTotal: _, ...rest }) => rest),
    });

    return order;
  },

  async getByIdAndPhone(id: string, phone: string) {
    const order = await orderRepo.findByIdAndPhone(id, phone);
    if (!order) throw new AppError(404, "Order not found", "NOT_FOUND");
    return order;
  },
};
