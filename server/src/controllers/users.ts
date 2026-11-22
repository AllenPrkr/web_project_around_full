import type { Request, Response } from "express";
import User from "../models/user.js";

const throwUserNotFound = (): never => {
  throw Object.assign(new Error("No se encontró ningún usuario con ese id"), {
    statusCode: 404,
  });
};

export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  const users = await User.find({});
  res.send(users);
};

export const getUserById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throwUserNotFound();
  }

  res.send(user);
};

export const createUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { name, about, avatar } = req.body as {
    name?: string;
    about?: string;
    avatar?: string;
  };
  const user = await User.create({ name, about, avatar });
  res.status(201).send(user);
};

export const getCurrentUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await User.findById(req.user?._id);

  if (!user) {
    throwUserNotFound();
  }

  res.send(user);
};

export const updateProfile = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { name, about } = req.body as { name?: string; about?: string };
  const user = await User.findByIdAndUpdate(
    req.user?._id,
    { name, about },
    { new: true, runValidators: true },
  );

  if (!user) {
    throwUserNotFound();
  }

  res.send(user);
};

export const updateAvatar = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { avatar } = req.body as { avatar?: string };
  const user = await User.findByIdAndUpdate(
    req.user?._id,
    { avatar },
    { new: true, runValidators: true },
  );

  if (!user) {
    throwUserNotFound();
  }

  res.send(user);
};
