import type { Request, Response } from "express";
import { ordersService } from "../services/orders.service";
import { respond } from "../utils/response";

export const ordersController = {
  async create(req: Request, res: Response) {
    const order = await ordersService.create(req.body);
    respond.created(res, order, "Order placed", order.id);
  },

  async getByIdAndPhone(req: Request, res: Response) {
    const phone = req.query.phone as string;
    const order = await ordersService.getByIdAndPhone(req.params.id, phone);
    respond.ok(res, order, "OK", order.id);
  },
};
