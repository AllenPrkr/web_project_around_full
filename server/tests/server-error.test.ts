import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import User from "../src/models/user.js";

describe("manejo centralizado de errores", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("devuelve 500 y oculta el detalle de un error inesperado", async () => {
    vi.spyOn(User, "find").mockRejectedValue(new Error("Fallo simulado"));
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const response = await request(app).get("/users").expect(500);

    expect(response.body).toEqual({
      message: "Ha ocurrido un error en el servidor",
    });
    expect(consoleError).toHaveBeenCalledOnce();
  });
});
