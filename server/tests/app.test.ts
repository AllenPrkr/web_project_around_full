import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import Card from "../src/models/card.js";
import User from "../src/models/user.js";

const currentUserId = "5d8b8592978f8bd833ca8133";
const cardId = "5d208fb50fdbbf001ffdf72a";

describe("API de Around the U.S.", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("GET /users devuelve todos los usuarios", async () => {
    const users = [
      new User({
        _id: currentUserId,
        name: "Jacques Cousteau",
        about: "Explorer",
        avatar: "https://example.com/avatar.jpg",
      }),
    ];
    vi.spyOn(User, "find").mockResolvedValue(users as never);

    const response = await request(app).get("/users").expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe("Jacques Cousteau");
  });

  it("POST /users crea un usuario", async () => {
    const user = new User({
      _id: currentUserId,
      name: "Jacques Cousteau",
      about: "Explorer",
      avatar: "https://example.com/avatar.jpg",
    });
    vi.spyOn(User, "create").mockResolvedValue(user as never);

    const response = await request(app)
      .post("/users")
      .send({
        name: "Jacques Cousteau",
        about: "Explorer",
        avatar: "https://example.com/avatar.jpg",
      })
      .expect(201);

    expect(response.body.name).toBe("Jacques Cousteau");
  });

  it("GET /cards calcula isLiked", async () => {
    const card = new Card({
      _id: cardId,
      name: "White Sulphur Springs, WV",
      link: "https://example.com/image.jpg",
      owner: currentUserId,
      likes: [currentUserId],
    });
    vi.spyOn(Card, "find").mockResolvedValue([card] as never);

    const response = await request(app).get("/cards").expect(200);

    expect(response.body[0]).toMatchObject({
      name: "White Sulphur Springs, WV",
      isLiked: true,
    });
  });

  it("PUT /cards/:id/likes no duplica likes", async () => {
    const card = new Card({
      _id: cardId,
      name: "White Sulphur Springs, WV",
      link: "https://example.com/image.jpg",
      owner: currentUserId,
      likes: [currentUserId],
    });
    const update = vi
      .spyOn(Card, "findByIdAndUpdate")
      .mockResolvedValue(card as never);

    const response = await request(app)
      .put(`/cards/${cardId}/likes`)
      .expect(200);

    expect(update).toHaveBeenCalledWith(
      cardId,
      { $addToSet: { likes: currentUserId } },
      { new: true },
    );
    expect(response.body.isLiked).toBe(true);
  });

  it("devuelve 400 cuando el id tiene formato inválido", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app).get("/users/no-existe").expect(400);

    expect(response.body.message).toMatch(/Cast to ObjectId failed/);
  });

  it("devuelve 404 cuando no existe una tarjeta", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(Card, "findById").mockResolvedValue(null);

    const response = await request(app).get(`/cards/${cardId}`).expect(404);

    expect(response.body).toEqual({
      message: "No se encontró ninguna tarjeta con ese id",
    });
  });

  it("devuelve 404 para una ruta inexistente", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app).get("/ruta-inexistente").expect(404);

    expect(response.body).toEqual({
      message: "Recurso solicitado no encontrado",
    });
  });
});
