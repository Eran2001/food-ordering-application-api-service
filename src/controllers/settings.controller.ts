import type { Request, Response } from "express";
import { settingsService } from "../services/settings.service";
import { respond } from "../utils/response";

export const settingsController = {
  async get(_req: Request, res: Response) {
    const data = await settingsService.get();
    respond.ok(res, data);
  },

  async update(req: Request, res: Response) {
    const data = await settingsService.update(req.body);
    respond.ok(res, data, "Settings updated");
  },
};
