import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";

// NOTE: This test requires DATABASE_URL to be set and migrations applied.
// For CI, point to a test DB and run: prisma migrate deploy

describe("Health check", () => {
  it("GET /api/health returns 200", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.env).toBeDefined();
  });
});
