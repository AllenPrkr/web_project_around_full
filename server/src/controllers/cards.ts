import type { Request, Response } from "express";
import type { HydratedDocument } from "mongoose";
import Card, { type CardDocument } from "../models/card.js";

const throwCardNotFound = (): never => {
  throw Object.assign(new Error("No se encontró ninguna tarjeta con ese id"), {
    statusCode: 404,
  });
};

const withIsLiked = (
  card: HydratedDocument<CardDocument>,
  userId?: string,
) => ({
  ...card.toObject(),
  isLiked: card.likes.some((id) => id.toString() === userId),
});

export const getCards = async (req: Request, res: Response): Promise<void> => {
  const cards = await Card.find({});
  res.send(cards.map((card) => withIsLiked(card, req.user?._id)));
};

export const getCardById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const card = await Card.findById(req.params.id);

  if (!card) {
    return throwCardNotFound();
  }

  res.send(withIsLiked(card, req.user?._id));
};

export const createCard = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { name, link } = req.body as { name?: string; link?: string };
  const card = await Card.create({ name, link, owner: req.user?._id });
  res.status(201).send(withIsLiked(card, req.user?._id));
};

export const deleteCard = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const card = await Card.findByIdAndDelete(req.params.id);

  if (!card) {
    return throwCardNotFound();
  }

  res.send(withIsLiked(card, req.user?._id));
};

export const likeCard = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const card = await Card.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { likes: req.user?._id } },
    { new: true },
  );

  if (!card) {
    return throwCardNotFound();
  }

  res.send(withIsLiked(card, req.user?._id));
};

export const dislikeCard = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const card = await Card.findByIdAndUpdate(
    req.params.id,
    { $pull: { likes: req.user?._id } },
    { new: true },
  );

  if (!card) {
    return throwCardNotFound();
  }

  res.send(withIsLiked(card, req.user?._id));
};
