import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { JWT_SECRET } from "../src/config.js";
import Card from "../src/models/card.js";
import User from "../src/models/user.js";

const currentUserId = "5d8b8592978f8bd833ca8133";
const otherUserId = "6d8b8592978f8bd833ca8133";
const cardId = "5d208fb50fdbbf001ffdf72a";

const tokenFor = (userId = currentUserId): string =>
  jwt.sign({ _id: userId }, JWT_SECRET, { expiresIn: "7d" });

const authenticated = (test: request.Test, userId = currentUserId) =>
  test.set("Authorization", `Bearer ${tokenFor(userId)}`);

describe("API de Around the U.S.", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("GET /health es publico y estable", async () => {
    await request(app).get("/health").expect(200, { status: "ok" });
  });

  it("rechaza una ruta protegida sin token", async () => {
    await request(app).get("/users").expect(401, {
      message: "No autorizado",
    });
  });

  it("GET /users devuelve perfiles sin email ni password", async () => {
    const users = [
      new User({
        _id: currentUserId,
        email: "ada@example.com",
        password: "hashed-password",
      }),
    ];
    vi.spyOn(User, "find").mockResolvedValue(users as never);

    const response = await authenticated(request(app).get("/users")).expect(200);

    expect(response.body).toEqual([
      expect.objectContaining({ name: "Jacques Cousteau" }),
    ]);
    expect(response.body[0]).not.toHaveProperty("email");
    expect(response.body[0]).not.toHaveProperty("password");
  });

  it("POST /signup valida, hashea y devuelve la cuenta", async () => {
    const user = new User({
      _id: currentUserId,
      email: "ada@example.com",
      password: "hashed-password",
    });
    const create = vi.spyOn(User, "create").mockResolvedValue(user as never);

    const response = await request(app)
      .post("/signup")
      .send({ email: "ada@example.com", password: "secret123" })
      .expect(201);

    expect(create).toHaveBeenCalledWith({
      email: "ada@example.com",
      password: expect.not.stringMatching(/^secret123$/),
    });
    expect(response.body).toMatchObject({
      _id: currentUserId,
      email: "ada@example.com",
      name: "Jacques Cousteau",
      about: "Explorador",
      avatar:
        "https://practicum-content.s3.us-west-1.amazonaws.com/web-lat/avatar.jpg",
    });
    expect(response.body).not.toHaveProperty("password");
  });

  it("POST /signin devuelve un JWT de siete dias", async () => {
    const password = await bcrypt.hash("secret123", 10);
    const user = new User({
      _id: currentUserId,
      email: "ada@example.com",
      password,
    });
    vi.spyOn(User, "findOne").mockResolvedValue(user as never);

    const response = await request(app)
      .post("/signin")
      .send({ email: "ada@example.com", password: "secret123" })
      .expect(200);

    expect(response.body.token).toEqual(expect.any(String));
    expect(jwt.verify(response.body.token, JWT_SECRET)).toMatchObject({
      _id: currentUserId,
    });
    expect(response.body).not.toHaveProperty("password");
  });

  it("GET /cards filtra por propietario y ordena por fecha", async () => {
    const card = new Card({
      _id: cardId,
      name: "White Sulphur Springs, WV",
      link: "https://example.com/image.jpg",
      owner: currentUserId,
      likes: [currentUserId],
    });
    const sort = vi.fn().mockResolvedValue([card]);
    vi.spyOn(Card, "find").mockReturnValue({ sort } as never);

    const response = await authenticated(request(app).get("/cards")).expect(200);

    expect(Card.find).toHaveBeenCalledWith({ owner: currentUserId });
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(response.body[0]).toMatchObject({
      name: "White Sulphur Springs, WV",
      isLiked: true,
    });
  });

  it("no permite editar likes de una tarjeta ajena", async () => {
    const card = new Card({
      _id: cardId,
      name: "White Sulphur Springs, WV",
      link: "https://example.com/image.jpg",
      owner: otherUserId,
    });
    const update = vi.spyOn(Card, "findByIdAndUpdate");
    vi.spyOn(Card, "findById").mockResolvedValue(card as never);

    await authenticated(request(app).put(`/cards/${cardId}/likes`)).expect(403);

    expect(update).not.toHaveBeenCalled();
  });

  it("comprueba primero que una tarjeta exista", async () => {
    vi.spyOn(Card, "findById").mockResolvedValue(null);

    await authenticated(request(app).delete(`/cards/${cardId}`)).expect(404);
  });

  it("devuelve 400 cuando el id tiene formato invalido", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await authenticated(
      request(app).get("/users/no-existe"),
    ).expect(400);

    expect(response.body.message).toMatch(/Cast to ObjectId failed/);
  });

  it("devuelve 404 para una ruta inexistente", async () => {
    const response = await authenticated(
      request(app).get("/ruta-inexistente"),
    ).expect(404);

    expect(response.body).toEqual({
      message: "Recurso solicitado no encontrado",
    });
  });
});
