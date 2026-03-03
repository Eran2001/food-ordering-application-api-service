import type { Request, Response } from "express";
import { categoriesService } from "../services/categories.service";
import { respond } from "../utils/response";

export const categoriesController = {
  async list(_req: Request, res: Response) {
    const data = await categoriesService.list();
    respond.ok(res, data);
  },

  async create(req: Request, res: Response) {
    const data = await categoriesService.create(req.body);
    respond.created(res, data, "Category created", data.id);
  },

  async update(req: Request, res: Response) {
    const data = await categoriesService.update(req.params.id, req.body);
    respond.ok(res, data, "Category updated", data.id);
  },

  async remove(req: Request, res: Response) {
    await categoriesService.remove(req.params.id);
    respond.ok(res, null, "Category deleted");
  },
};
