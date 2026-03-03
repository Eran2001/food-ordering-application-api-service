import { prisma } from "../lib/prisma";
import { STORE_SETTINGS_ID } from "../config/constants";
import type { StoreSettings } from "@prisma/client";

export type SettingsUpdateInput = Partial<{
  storeName: string;
  phone: string;
  address: string;
  isOpen: boolean;
  deliveryFee: number;
}>;

export const settingsRepo = {
  get(): Promise<StoreSettings | null> {
    return prisma.storeSettings.findUnique({ where: { id: STORE_SETTINGS_ID } });
  },

  update(data: SettingsUpdateInput): Promise<StoreSettings> {
    return prisma.storeSettings.upsert({
      where: { id: STORE_SETTINGS_ID },
      create: {
        id: STORE_SETTINGS_ID,
        storeName: data.storeName ?? "LankaBites",
        phone: data.phone ?? "",
        address: data.address ?? "",
        isOpen: data.isOpen ?? true,
        deliveryFee: data.deliveryFee ?? 0,
      },
      update: data,
    });
  },
};
