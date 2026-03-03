import { prisma } from "../lib/prisma";
import type { Category } from "@prisma/client";

export const categoryRepo = {
  findAll(): Promise<Category[]> {
    return prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  },

  findById(id: string): Promise<Category | null> {
    return prisma.category.findUnique({ where: { id } });
  },

  create(data: { name: string; sortOrder: number }): Promise<Category> {
    return prisma.category.create({ data });
  },

  update(id: string, data: Partial<{ name: string; sortOrder: number }>): Promise<Category> {
    return prisma.category.update({ where: { id }, data });
  },

  delete(id: string): Promise<Category> {
    return prisma.category.delete({ where: { id } });
  },
};
