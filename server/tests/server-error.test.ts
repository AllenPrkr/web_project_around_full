import request from "supertest";
import jwt from "jsonwebtoken";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import User from "../src/models/user.js";
import { JWT_SECRET } from "../src/config.js";

describe("manejo centralizado de errores", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("devuelve 500 y oculta el detalle de un error inesperado", async () => {
    vi.spyOn(User, "find").mockRejectedValue(new Error("Fallo simulado"));
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const token = jwt.sign({ _id: "5d8b8592978f8bd833ca8133" }, JWT_SECRET);
    const response = await request(app)
      .get("/users")
      .set("Authorization", `Bearer ${token}`)
      .expect(500);

    expect(response.body).toEqual({
      message: "Ha ocurrido un error en el servidor",
    });
    expect(consoleError).toHaveBeenCalledOnce();
  });
});
