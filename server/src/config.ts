import dotenv from "dotenv";
import { resolve } from "node:path";

dotenv.config({ path: resolve(process.cwd(), ".env") });
dotenv.config({ path: resolve(process.cwd(), "server/.env") });

export const PORT = Number(process.env.PORT);
export const DATABASE_URL = process.env.DATABASE_URL ?? "";
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "";
export const JWT_SECRET = process.env.JWT_SECRET ?? "";

export const requireConfiguration = (): void => {
  if (!DATABASE_URL || !JWT_SECRET || !CLIENT_ORIGIN || !Number.isInteger(PORT)) {
    throw new Error(
      "La configuración requiere PORT, DATABASE_URL, CLIENT_ORIGIN y JWT_SECRET",
    );
  }
};
