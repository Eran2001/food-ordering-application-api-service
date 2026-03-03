import { Router } from "express";
import { categoriesController } from "../controllers/categories.controller";
import { productsController } from "../controllers/products.controller";
import { addonsController } from "../controllers/addons.controller";
import { ordersController } from "../controllers/orders.controller";
import { validate } from "../middlewares/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import {
  createOrderSchema,
  publicOrderLookupSchema,
} from "../validators/orders.schemas";
import {
  idParamSchema,
  productQuerySchema,
} from "../validators/products.schemas";

const router = Router();

// Catalog
router.get("/categories", asyncHandler(categoriesController.list));
router.get("/products", validate({ query: productQuerySchema }), asyncHandler(productsController.list));
router.get(
  "/products/:id",
  validate({ params: idParamSchema }),
  asyncHandler(productsController.getById)
);
router.get("/addons", asyncHandler(addonsController.list));

// Orders
router.post("/orders", validate({ body: createOrderSchema }), asyncHandler(ordersController.create));
router.get(
  "/orders/:id",
  validate({ params: idParamSchema, query: publicOrderLookupSchema }),
  asyncHandler(ordersController.getByIdAndPhone)
);

export default router;
