import { settingsRepo, type SettingsUpdateInput } from "../repositories/settings.repo";
import { AppError } from "../middlewares/error.middleware";

export const settingsService = {
  async get() {
    const settings = await settingsRepo.get();
    if (!settings) throw new AppError(404, "Store settings not initialised", "NOT_FOUND");
    return settings;
  },

  async update(data: SettingsUpdateInput) {
    return settingsRepo.update(data);
  },
};
