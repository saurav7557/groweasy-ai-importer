import cors from "cors";
import express from "express";

import { errorHandler } from "./middleware/error-handler";
import { apiRouter } from "./routes/index";
import { createSuccessResponse } from "./types/api";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_request, response) => {
    response.status(200).json(createSuccessResponse("Service is healthy.", {
      status: "ok",
    }));
  });

  app.use("/api", apiRouter);
  app.use(errorHandler);

  return app;
}
