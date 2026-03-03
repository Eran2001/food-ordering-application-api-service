import { addonRepo, type AddonCreateInput } from "../repositories/addon.repo";
import { AppError } from "../middlewares/error.middleware";

export const addonsService = {
  list() {
    return addonRepo.findAll();
  },

  async create(data: AddonCreateInput) {
    return addonRepo.create(data);
  },

  async update(id: string, data: Partial<AddonCreateInput>) {
    await ensureExists(id);
    return addonRepo.update(id, data);
  },

  async remove(id: string) {
    await ensureExists(id);
    return addonRepo.delete(id);
  },
};

async function ensureExists(id: string) {
  const addon = await addonRepo.findById(id);
  if (!addon) throw new AppError(404, "Addon not found", "NOT_FOUND");
  return addon;
}
