import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";

export type OrderCreateInput = {
  type: "delivery" | "pickup";
  paymentMethod: "cash" | "card" | "online";
  customerName: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  landmark?: string;
  scheduledTime?: Date;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  notes?: string;
  items: {
    productId?: string;
    nameSnapshot: string;
    priceSnapshot: number;
    qty: number;
    selectedSpice?: string;
    note?: string;
    addons: {
      addonId?: string;
      nameSnapshot: string;
      priceSnapshot: number;
    }[];
  }[];
};

export type AdminOrderFilters = {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  paymentMethod?: string;
  search?: string;
  skip: number;
  limit: number;
};

const orderWithItems = Prisma.validator<Prisma.OrderInclude>()({
  items: { include: { addons: true } },
});

export const orderRepo = {
  async create(data: OrderCreateInput) {
    return prisma.order.create({
      data: {
        type: data.type,
        paymentMethod: data.paymentMethod,
        customerName: data.customerName,
        phone: data.phone,
        email: data.email,
        address: data.address,
        city: data.city,
        landmark: data.landmark,
        scheduledTime: data.scheduledTime,
        subtotal: data.subtotal,
        deliveryFee: data.deliveryFee,
        discount: data.discount,
        total: data.total,
        notes: data.notes,
        items: {
          create: data.items.map((item) => ({
            productId: item.productId,
            nameSnapshot: item.nameSnapshot,
            priceSnapshot: item.priceSnapshot,
            qty: item.qty,
            selectedSpice: item.selectedSpice,
            note: item.note,
            addons: {
              create: item.addons.map((a) => ({
                addonId: a.addonId,
                nameSnapshot: a.nameSnapshot,
                priceSnapshot: a.priceSnapshot,
              })),
            },
          })),
        },
      },
      include: orderWithItems,
    });
  },

  findById(id: string) {
    return prisma.order.findUnique({ where: { id }, include: orderWithItems });
  },

  findByIdAndPhone(id: string, phone: string) {
    return prisma.order.findFirst({ where: { id, phone }, include: orderWithItems });
  },

  async findMany(filters: AdminOrderFilters) {
    const where: Prisma.OrderWhereInput = {
      ...(filters.status && { status: filters.status as Prisma.EnumOrderStatusFilter }),
      ...(filters.paymentMethod && {
        paymentMethod: filters.paymentMethod as Prisma.EnumPaymentMethodFilter,
      }),
      ...(filters.search && {
        OR: [
          { id: { contains: filters.search, mode: "insensitive" } },
          { phone: { contains: filters.search } },
        ],
      }),
      ...((filters.dateFrom || filters.dateTo) && {
        createdAt: {
          ...(filters.dateFrom && { gte: new Date(filters.dateFrom) }),
          ...(filters.dateTo && { lte: new Date(filters.dateTo) }),
        },
      }),
    };

    const [items, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: filters.skip,
        take: filters.limit,
        include: orderWithItems,
      }),
      prisma.order.count({ where }),
    ]);

    return { items, total };
  },

  updateStatus(id: string, status: string) {
    return prisma.order.update({
      where: { id },
      data: { status: status as Prisma.EnumOrderStatusFilter },
      include: orderWithItems,
    });
  },
};
