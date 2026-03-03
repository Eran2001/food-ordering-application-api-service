import { prisma } from "../lib/prisma";
import type { Addon } from "@prisma/client";

export type AddonCreateInput = { name: string; price: number; isActive: boolean };

export const addonRepo = {
  findAll(): Promise<Addon[]> {
    return prisma.addon.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  },

  findById(id: string): Promise<Addon | null> {
    return prisma.addon.findUnique({ where: { id } });
  },

  findByIds(ids: string[]): Promise<Addon[]> {
    return prisma.addon.findMany({ where: { id: { in: ids }, isActive: true } });
  },

  create(data: AddonCreateInput): Promise<Addon> {
    return prisma.addon.create({ data });
  },

  update(id: string, data: Partial<AddonCreateInput>): Promise<Addon> {
    return prisma.addon.update({ where: { id }, data });
  },

  delete(id: string): Promise<Addon> {
    return prisma.addon.delete({ where: { id } });
  },
};
