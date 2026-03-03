import type { Request, Response } from "express";
import { adminOrdersService } from "../services/adminOrders.service";
import { respond } from "../utils/response";
import { parsePagination } from "../utils/pagination";

export const adminOrdersController = {
  async list(req: Request, res: Response) {
    const { page, limit, skip } = parsePagination(req.query);
    const { items, total } = await adminOrdersService.list({
      status: req.query.status as string | undefined,
      dateFrom: req.query.dateFrom as string | undefined,
      dateTo: req.query.dateTo as string | undefined,
      paymentMethod: req.query.paymentMethod as string | undefined,
      search: req.query.search as string | undefined,
      skip,
      limit,
    });
    respond.paged(res, items, total, limit);
  },

  async getById(req: Request, res: Response) {
    const order = await adminOrdersService.getById(req.params.id);
    respond.ok(res, order, "OK", order.id);
  },

  async updateStatus(req: Request, res: Response) {
    const order = await adminOrdersService.updateStatus(req.params.id, req.body.status);
    respond.ok(res, order, "Status updated", order.id);
  },
};
