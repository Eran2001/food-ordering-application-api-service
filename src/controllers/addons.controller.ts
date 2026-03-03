import type { Request, Response } from "express";
import { addonsService } from "../services/addons.service";
import { respond } from "../utils/response";

export const addonsController = {
  async list(_req: Request, res: Response) {
    const data = await addonsService.list();
    respond.ok(res, data);
  },

  async create(req: Request, res: Response) {
    const data = await addonsService.create(req.body);
    respond.created(res, data, "Addon created", data.id);
  },

  async update(req: Request, res: Response) {
    const data = await addonsService.update(req.params.id, req.body);
    respond.ok(res, data, "Addon updated", data.id);
  },

  async remove(req: Request, res: Response) {
    await addonsService.remove(req.params.id);
    respond.ok(res, null, "Addon deleted");
  },
};
