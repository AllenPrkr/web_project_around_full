import { pathToFileURL } from "node:url";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { auth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/error-handler.js";
import { createUser, login } from "./controllers/users.js";
import {
  CLIENT_ORIGIN,
  DATABASE_URL,
  PORT,
  requireConfiguration,
} from "./config.js";
import router from "./routes/index.js";

export { PORT, DATABASE_URL };
export const app = express();
export default app;

app.set("trust proxy", 1);
app.use(express.json());
app.use(cors({ origin: CLIENT_ORIGIN || false }));

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Demasiados intentos de registro" },
});

const signinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Demasiados intentos de inicio de sesión" },
});

app.get("/health", (_req, res) => {
  res.status(200).send({ status: "ok" });
});

let databaseConnection: Promise<typeof mongoose> | null = null;

const connectToDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!databaseConnection) {
    requireConfiguration();
    databaseConnection = mongoose.connect(DATABASE_URL, { maxPoolSize: 10 });
  }

  try {
    await databaseConnection;
  } catch (error) {
    databaseConnection = null;
    throw error;
  }
};

if (process.env.VERCEL === "1") {
  app.use(async (_req, _res, next) => {
    try {
      await connectToDatabase();
      next();
    } catch (error) {
      next(error);
    }
  });
}

app.post("/signup", signupLimiter, createUser);
app.post("/signin", signinLimiter, login);

app.use(auth);
app.use(router);

app.use((_req, _res, next) => {
  next(
    Object.assign(new Error("Recurso solicitado no encontrado"), {
      statusCode: 404,
    }),
  );
});

app.use(errorHandler);

const startServer = async (): Promise<void> => {
  requireConfiguration();
  await mongoose.connect(DATABASE_URL, { maxPoolSize: 10 });
  app.listen(PORT, () => {
    console.warn(`Servidor escuchando en el puerto ${PORT}`);
  });
};

const entryPoint = process.argv[1];

if (entryPoint && import.meta.url === pathToFileURL(entryPoint).href) {
  startServer().catch(console.error);
}
