import { prisma } from "../lib/prisma";
import type { AdminUser } from "@prisma/client";

export const adminUserRepo = {
  findByEmail(email: string): Promise<AdminUser | null> {
    return prisma.adminUser.findUnique({ where: { email } });
  },

  findById(id: string): Promise<AdminUser | null> {
    return prisma.adminUser.findUnique({ where: { id } });
  },
};
