import { Router } from "express";
import { requireAdminAuth, requireRole } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";

import { adminOrdersController } from "../controllers/adminOrders.controller";
import { productsController } from "../controllers/products.controller";
import { categoriesController } from "../controllers/categories.controller";
import { addonsController } from "../controllers/addons.controller";
import { settingsController } from "../controllers/settings.controller";

import { adminOrderQuerySchema, orderStatusSchema } from "../validators/orders.schemas";
import {
  createProductSchema,
  updateProductSchema,
  idParamSchema,
} from "../validators/products.schemas";
import { createCategorySchema, updateCategorySchema, createAddonSchema, updateAddonSchema } from "../validators/admin.schemas";
import { updateSettingsSchema } from "../validators/settings.schemas";

const router = Router();

// All admin routes require authentication
router.use(requireAdminAuth);

// Orders
router.get("/orders", validate({ query: adminOrderQuerySchema }), asyncHandler(adminOrdersController.list));
router.get("/orders/:id", validate({ params: idParamSchema }), asyncHandler(adminOrdersController.getById));
router.patch(
  "/orders/:id/status",
  validate({ params: idParamSchema, body: orderStatusSchema }),
  asyncHandler(adminOrdersController.updateStatus)
);

// Menu management (admin role only)
router.post(
  "/products",
  requireRole("admin"),
  validate({ body: createProductSchema }),
  asyncHandler(productsController.create)
);
router.patch(
  "/products/:id",
  requireRole("admin"),
  validate({ params: idParamSchema, body: updateProductSchema }),
  asyncHandler(productsController.update)
);
router.delete(
  "/products/:id",
  requireRole("admin"),
  validate({ params: idParamSchema }),
  asyncHandler(productsController.remove)
);

router.post(
  "/categories",
  requireRole("admin"),
  validate({ body: createCategorySchema }),
  asyncHandler(categoriesController.create)
);
router.patch(
  "/categories/:id",
  requireRole("admin"),
  validate({ params: idParamSchema, body: updateCategorySchema }),
  asyncHandler(categoriesController.update)
);
router.delete(
  "/categories/:id",
  requireRole("admin"),
  validate({ params: idParamSchema }),
  asyncHandler(categoriesController.remove)
);

router.post(
  "/addons",
  requireRole("admin"),
  validate({ body: createAddonSchema }),
  asyncHandler(addonsController.create)
);
router.patch(
  "/addons/:id",
  requireRole("admin"),
  validate({ params: idParamSchema, body: updateAddonSchema }),
  asyncHandler(addonsController.update)
);
router.delete(
  "/addons/:id",
  requireRole("admin"),
  validate({ params: idParamSchema }),
  asyncHandler(addonsController.remove)
);

// Settings
router.get("/settings", asyncHandler(settingsController.get));
router.patch(
  "/settings",
  requireRole("admin"),
  validate({ body: updateSettingsSchema }),
  asyncHandler(settingsController.update)
);

export default router;
