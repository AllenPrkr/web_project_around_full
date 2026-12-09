import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Request, Response } from "express";
import User, { type UserDocument } from "../models/user.js";
import { JWT_SECRET } from "../config.js";

type UserWithId = UserDocument & { _id: { toString: () => string } };

const throwError = (message: string, statusCode: number): never => {
  throw Object.assign(new Error(message), { statusCode });
};

const throwUserNotFound = (): never =>
  throwError("No se encontró ningún usuario con ese id", 404);

const throwBadRequest = (message: string): never =>
  throwError(message, 400);

const getUserId = (req: Request): string => {
  if (!req.user?._id) {
    return throwError("No autorizado", 401);
  }

  return req.user._id;
};

const publicUser = (user: UserWithId, includeEmail = false) => {
  const response: {
    _id: string;
    name: string;
    about: string;
    avatar: string;
    email?: string;
  } = {
    _id: user._id.toString(),
    name: user.name,
    about: user.about,
    avatar: user.avatar,
  };

  if (includeEmail) {
    response.email = user.email;
  }

  return response;
};

const isDuplicateEmailError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === 11000;

export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  const users = await User.find({});
  res.send(users.map((user) => publicUser(user as UserWithId)));
};

export const getUserById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throwUserNotFound();
  }

  res.send(publicUser(user as UserWithId));
};

export const createUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    throwBadRequest("El correo y la contraseña son obligatorios");
  }

  const validEmail = email as string;
  const validPassword = password as string;

  if (validPassword.length < 8) {
    throwBadRequest("La contraseña debe tener al menos 8 caracteres");
  }

  const passwordHash = await bcrypt.hash(validPassword, 10);

  try {
    const user = await User.create({ email: validEmail, password: passwordHash });
    res.status(201).send(publicUser(user as UserWithId, true));
  } catch (error) {
    if (isDuplicateEmailError(error)) {
      throwError("Ya existe un usuario con ese correo", 409);
    }

    throw error;
  }
};

export const login = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    throwBadRequest("El correo y la contraseña son obligatorios");
  }

  const user = await User.findOne({ email });
  const isPasswordValid = user
    ? await bcrypt.compare(password as string, user.password)
    : false;

  if (!user || !isPasswordValid) {
    return throwError("Correo o contraseña incorrectos", 401);
  }

  const token = jwt.sign({ _id: user._id.toString() }, JWT_SECRET, {
    expiresIn: "7d",
  });

  res.send({ token, ...publicUser(user as UserWithId, true) });
};

export const getCurrentUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await User.findById(getUserId(req));

  if (!user) {
    throwUserNotFound();
  }

  res.send(publicUser(user as UserWithId, true));
};

export const updateProfile = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { name, about } = req.body as { name?: string; about?: string };
  const user = await User.findByIdAndUpdate(
    getUserId(req),
    { name, about },
    { new: true, runValidators: true },
  );

  if (!user) {
    throwUserNotFound();
  }

  res.send(publicUser(user as UserWithId, true));
};

export const updateAvatar = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { avatar } = req.body as { avatar?: string };
  const user = await User.findByIdAndUpdate(
    getUserId(req),
    { avatar },
    { new: true, runValidators: true },
  );

  if (!user) {
    throwUserNotFound();
  }

  res.send(publicUser(user as UserWithId, true));
};
