import { Router } from "express";
import authRoutes from "./auth.routes";
import publicRoutes from "./public.routes";
import adminRoutes from "./admin.routes";
import { env } from "../config/env";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ ok: true, env: env.NODE_ENV });
});

router.use("/auth", authRoutes);
router.use("/public", publicRoutes);
router.use("/admin", adminRoutes);

export default router;
