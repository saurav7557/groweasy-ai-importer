import cors from "cors";
import express from "express";

import { errorHandler } from "./middleware/error-handler";
import { apiRouter } from "./routes/index";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_request, response) => {
    response.status(200).json({ status: "ok" });
  });

  app.use("/api", apiRouter);
  app.use(errorHandler);

  return app;
}
