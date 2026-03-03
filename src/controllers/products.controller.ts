import type { Request, Response } from "express";
import { productsService } from "../services/products.service";
import { respond } from "../utils/response";
import { parsePagination } from "../utils/pagination";

export const productsController = {
  async list(req: Request, res: Response) {
    const { page, limit } = parsePagination(req.query);
    const { items, total } = await productsService.list({
      categoryId: req.query.categoryId as string | undefined,
      search: req.query.search as string | undefined,
      isVeg: req.query.isVeg as unknown as boolean | undefined,
      isAvailable: req.query.isAvailable as unknown as boolean | undefined,
      sort: req.query.sort as "popular" | "price_asc" | "price_desc" | "newest" | undefined,
      page,
      limit,
    });
    respond.paged(res, items, total, limit);
  },

  async getById(req: Request, res: Response) {
    const data = await productsService.getById(req.params.id);
    respond.ok(res, data, "OK", data.id);
  },

  async create(req: Request, res: Response) {
    const data = await productsService.create(req.body);
    respond.created(res, data, "Product created", data.id);
  },

  async update(req: Request, res: Response) {
    const data = await productsService.update(req.params.id, req.body);
    respond.ok(res, data, "Product updated", data.id);
  },

  async remove(req: Request, res: Response) {
    await productsService.remove(req.params.id);
    respond.ok(res, null, "Product deleted");
  },
};
