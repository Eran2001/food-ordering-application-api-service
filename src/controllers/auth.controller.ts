import type { Request, Response } from "express";
import { authService } from "../services/auth.service";
import { respond } from "../utils/response";

export const authController = {
  async login(req: Request, res: Response) {
    const result = await authService.login(req.body.email, req.body.password);
    respond.ok(res, result, "Login successful", result.user.id);
  },

  async refresh(req: Request, res: Response) {
    const result = await authService.refresh(req.body.refreshToken);
    respond.ok(res, result);
  },

  async logout(_req: Request, res: Response) {
    // Stateless JWT — client discards token. If refresh token blacklisting
    // is needed, add a token store (Redis) here.
    respond.ok(res, null, "Logged out");
  },
};
