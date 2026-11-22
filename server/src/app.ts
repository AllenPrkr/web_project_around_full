import { pathToFileURL } from "node:url";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { errorHandler } from "./middleware/error-handler.js";
import router from "./routes/index.js";

export const PORT = 3001;
export const DATABASE_URL = "mongodb://127.0.0.1:27017/aroundb";
export const app = express();

app.use(express.json());
app.use(cors({ origin: "http://localhost:3000" }));

app.use((req, _res, next) => {
  req.user = {
    _id: "5d8b8592978f8bd833ca8133",
  };
  next();
});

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
  await mongoose.connect(DATABASE_URL);
  app.listen(PORT, () => {
    console.warn(`Servidor escuchando en http://localhost:${PORT}`);
  });
};

const entryPoint = process.argv[1];

if (entryPoint && import.meta.url === pathToFileURL(entryPoint).href) {
  startServer().catch(console.error);
}
