import { Router } from "express";
import {
  createCard,
  deleteCard,
  dislikeCard,
  getCardById,
  getCards,
  likeCard,
} from "../controllers/cards.js";

const cardsRouter = Router();

cardsRouter.get("/", getCards);
cardsRouter.post("/", createCard);
cardsRouter.get("/:id", getCardById);
cardsRouter.delete("/:id", deleteCard);
cardsRouter.put("/:id/likes", likeCard);
cardsRouter.delete("/:id/likes", dislikeCard);

export default cardsRouter;
