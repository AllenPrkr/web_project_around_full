import type { Request, Response } from "express";
import type { HydratedDocument } from "mongoose";
import Card, { type CardDocument } from "../models/card.js";

const throwError = (message: string, statusCode: number): never => {
  throw Object.assign(new Error(message), { statusCode });
};

const throwCardNotFound = (): never =>
  throwError("No se encontró ninguna tarjeta con ese id", 404);

const throwForbidden = (): never =>
  throwError("No tienes permiso para realizar esta acción", 403);

const getUserId = (req: Request): string => {
  if (!req.user?._id) {
    return throwError("No autorizado", 401);
  }

  return req.user._id;
};

const withIsLiked = (
  card: HydratedDocument<CardDocument>,
  userId?: string,
) => ({
  ...card.toObject(),
  isLiked: card.likes.some((id) => id.toString() === userId),
});

const assertCardOwner = (
  card: HydratedDocument<CardDocument>,
  userId: string,
): void => {
  if (card.owner.toString() !== userId) {
    throwForbidden();
  }
};

export const getCards = async (req: Request, res: Response): Promise<void> => {
  const userId = getUserId(req);
  const cards = await Card.find({ owner: userId }).sort({ createdAt: -1 });
  res.send(cards.map((card) => withIsLiked(card, userId)));
};

export const getCardById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const card = await Card.findById(req.params.id);

  if (!card) {
    return throwCardNotFound();
  }

  res.send(withIsLiked(card, getUserId(req)));
};

export const createCard = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { name, link } = req.body as { name?: string; link?: string };
  const card = await Card.create({ name, link, owner: getUserId(req) });
  res.status(201).send(withIsLiked(card, req.user?._id));
};

export const deleteCard = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getUserId(req);
  const existingCard = await Card.findById(req.params.id);

  if (!existingCard) {
    return throwCardNotFound();
  }

  assertCardOwner(existingCard, userId);

  const card = await Card.findByIdAndDelete(req.params.id);

  if (!card) {
    return throwCardNotFound();
  }

  res.send(withIsLiked(card, userId));
};

const updateLike = async (
  req: Request,
  res: Response,
  update: { $addToSet?: { likes: string }; $pull?: { likes: string } },
): Promise<void> => {
  const userId = getUserId(req);
  const existingCard = await Card.findById(req.params.id);

  if (!existingCard) {
    return throwCardNotFound();
  }

  assertCardOwner(existingCard, userId);

  const card = await Card.findByIdAndUpdate(
    req.params.id,
    update,
    { new: true },
  );

  if (!card) {
    return throwCardNotFound();
  }

  res.send(withIsLiked(card, userId));
};

export const likeCard = async (
  req: Request,
  res: Response,
): Promise<void> =>
  updateLike(req, res, { $addToSet: { likes: getUserId(req) } });

export const dislikeCard = async (
  req: Request,
  res: Response,
): Promise<void> =>
  updateLike(req, res, { $pull: { likes: getUserId(req) } });
