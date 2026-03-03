import { adminUserRepo } from "../repositories/adminUser.repo";
import { comparePassword } from "../lib/password";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../lib/jwt";
import { AppError } from "../middlewares/error.middleware";
import { env } from "../config/env";

export const authService = {
  async login(email: string, password: string) {
    const user = await adminUserRepo.findByEmail(email);
    if (!user || !user.isActive) {
      throw new AppError(401, "Invalid credentials", "INVALID_CREDENTIALS");
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, "Invalid credentials", "INVALID_CREDENTIALS");
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = env.JWT_REFRESH_SECRET ? signRefreshToken(payload) : undefined;

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, role: user.role },
    };
  },

  async refresh(refreshToken: string) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError(401, "Invalid or expired refresh token", "INVALID_TOKEN");
    }

    const user = await adminUserRepo.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new AppError(401, "User not found or inactive", "UNAUTHORIZED");
    }

    const newPayload = { sub: user.id, email: user.email, role: user.role };
    return { accessToken: signAccessToken(newPayload) };
  },
};
