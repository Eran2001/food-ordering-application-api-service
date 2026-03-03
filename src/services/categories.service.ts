import { categoryRepo } from "../repositories/category.repo";
import { AppError } from "../middlewares/error.middleware";

export const categoriesService = {
  async list() {
    return categoryRepo.findAll();
  },

  async create(data: { name: string; sortOrder: number }) {
    return categoryRepo.create(data);
  },

  async update(id: string, data: Partial<{ name: string; sortOrder: number }>) {
    await ensureExists(id);
    return categoryRepo.update(id, data);
  },

  async remove(id: string) {
    await ensureExists(id);
    return categoryRepo.delete(id);
  },
};

async function ensureExists(id: string) {
  const cat = await categoryRepo.findById(id);
  if (!cat) throw new AppError(404, "Category not found", "NOT_FOUND");
  return cat;
}
