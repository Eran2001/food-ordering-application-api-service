import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";

export type ProductCreateInput = {
  name: string;
  description?: string;
  price: number;
  categoryId: string;
  imageUrl?: string;
  tags: string[];
  isVeg: boolean;
  isAvailable: boolean;
  spicyLevelsAllowed: string[];
};

export type ProductFilters = {
  categoryId?: string;
  search?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
  sort?: "popular" | "price_asc" | "price_desc" | "newest";
  skip: number;
  limit: number;
};

export const productRepo = {
  async findMany(filters: ProductFilters) {
    const where: Prisma.ProductWhereInput = {
      isDeleted: false,
      ...(filters.categoryId && { categoryId: filters.categoryId }),
      ...(filters.isVeg !== undefined && { isVeg: filters.isVeg }),
      ...(filters.isAvailable !== undefined && { isAvailable: filters.isAvailable }),
      ...(filters.search && {
        name: { contains: filters.search, mode: "insensitive" },
      }),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      filters.sort === "price_asc"
        ? { price: "asc" }
        : filters.sort === "price_desc"
        ? { price: "desc" }
        : { createdAt: "desc" }; // newest + popular fallback

    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        orderBy,
        skip: filters.skip,
        take: filters.limit,
        include: { category: true },
      }),
      prisma.product.count({ where }),
    ]);

    return { items, total };
  },

  findById(id: string) {
    return prisma.product.findFirst({
      where: { id, isDeleted: false },
      include: { category: true },
    });
  },

  create(data: ProductCreateInput) {
    return prisma.product.create({ data, include: { category: true } });
  },

  update(id: string, data: Partial<ProductCreateInput>) {
    return prisma.product.update({ where: { id }, data, include: { category: true } });
  },

  // Soft delete
  softDelete(id: string) {
    return prisma.product.update({ where: { id }, data: { isDeleted: true, isAvailable: false } });
  },

  findByIds(ids: string[]) {
    return prisma.product.findMany({ where: { id: { in: ids }, isDeleted: false } });
  },
};
