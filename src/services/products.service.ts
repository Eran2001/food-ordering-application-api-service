import { productRepo, type ProductFilters } from "../repositories/product.repo";
import { categoryRepo } from "../repositories/category.repo";
import { AppError } from "../middlewares/error.middleware";

export const productsService = {
  async list(filters: Omit<ProductFilters, "skip" | "limit"> & { page?: number; limit?: number }) {
    const limit = filters.limit ?? 10;
    const page = filters.page ?? 1;
    const skip = (page - 1) * limit;
    return productRepo.findMany({ ...filters, skip, limit });
  },

  async getById(id: string) {
    const product = await productRepo.findById(id);
    if (!product) throw new AppError(404, "Product not found", "NOT_FOUND");
    return product;
  },

  async create(data: {
    name: string;
    description?: string;
    price: number;
    categoryId: string;
    imageUrl?: string;
    tags: string[];
    isVeg: boolean;
    isAvailable: boolean;
    spicyLevelsAllowed: string[];
  }) {
    const category = await categoryRepo.findById(data.categoryId);
    if (!category) throw new AppError(400, "Category not found", "INVALID_CATEGORY");
    return productRepo.create(data);
  },

  async update(id: string, data: Partial<Parameters<typeof productsService.create>[0]>) {
    await ensureExists(id);
    if (data.categoryId) {
      const category = await categoryRepo.findById(data.categoryId);
      if (!category) throw new AppError(400, "Category not found", "INVALID_CATEGORY");
    }
    return productRepo.update(id, data);
  },

  async remove(id: string) {
    await ensureExists(id);
    return productRepo.softDelete(id);
  },
};

async function ensureExists(id: string) {
  const product = await productRepo.findById(id);
  if (!product) throw new AppError(404, "Product not found", "NOT_FOUND");
  return product;
}
