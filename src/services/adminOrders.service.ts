import { orderRepo, type AdminOrderFilters } from "../repositories/order.repo";
import { AppError } from "../middlewares/error.middleware";
import { ORDER_STATUS_TRANSITIONS } from "../config/constants";

export const adminOrdersService = {
  async list(filters: AdminOrderFilters) {
    return orderRepo.findMany(filters);
  },

  async getById(id: string) {
    const order = await orderRepo.findById(id);
    if (!order) throw new AppError(404, "Order not found", "NOT_FOUND");
    return order;
  },

  async updateStatus(id: string, newStatus: string) {
    const order = await orderRepo.findById(id);
    if (!order) throw new AppError(404, "Order not found", "NOT_FOUND");

    const allowed = ORDER_STATUS_TRANSITIONS[order.status] ?? [];
    if (!allowed.includes(newStatus)) {
      throw new AppError(
        400,
        `Cannot transition from "${order.status}" to "${newStatus}"`,
        "INVALID_STATUS_TRANSITION"
      );
    }

    return orderRepo.updateStatus(id, newStatus);
  },
};
