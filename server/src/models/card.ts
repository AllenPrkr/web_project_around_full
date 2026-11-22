import { model, Schema, type Types } from "mongoose";
import { URL_PATTERN } from "./user.js";

export interface CardDocument {
  name: string;
  link: string;
  owner: Types.ObjectId;
  likes: Types.ObjectId[];
  createdAt: Date;
}

const cardSchema = new Schema<CardDocument>({
  name: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 30,
  },
  link: {
    type: String,
    required: true,
    validate: {
      validator: (value: string) => URL_PATTERN.test(value),
      message: "El enlace debe ser una URL válida",
    },
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  likes: {
    type: [Schema.Types.ObjectId],
    ref: "User",
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Card = model<CardDocument>("Card", cardSchema);

export default Card;
