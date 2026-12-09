import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";

const unauthorizedError = (): Error & { statusCode: number } =>
  Object.assign(new Error("No autorizado"), { statusCode: 401 });

export const auth = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const authorization = req.get("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    next(unauthorizedError());
    return;
  }

  const token = authorization.slice("Bearer ".length).trim();

  if (!token) {
    next(unauthorizedError());
    return;
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    if (
      typeof payload === "string" ||
      typeof (payload as JwtPayload)._id !== "string"
    ) {
      throw unauthorizedError();
    }

    req.user = { _id: (payload as JwtPayload)._id as string };
    next();
  } catch {
    next(unauthorizedError());
  }
};
