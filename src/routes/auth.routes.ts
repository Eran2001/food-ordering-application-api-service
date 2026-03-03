import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { validate } from "../middlewares/validate.middleware";
import { requireAdminAuth } from "../middlewares/auth.middleware";
import { loginSchema, refreshSchema } from "../validators/auth.schemas";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.post("/admin/login", validate({ body: loginSchema }), asyncHandler(authController.login));
router.post("/admin/refresh", validate({ body: refreshSchema }), asyncHandler(authController.refresh));
router.post("/admin/logout", requireAdminAuth, asyncHandler(authController.logout));

export default router;
