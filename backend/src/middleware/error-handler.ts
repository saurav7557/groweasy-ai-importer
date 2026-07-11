import type { NextFunction, Request, Response } from "express";
import multer from "multer";

import { AppError } from "../utils/errors";
import { MAX_FILE_SIZE_BYTES } from "../utils/constants";
import { createErrorResponse } from "../types/api";

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction
): void {
  if (error instanceof AppError) {
    response
      .status(error.statusCode)
      .json(createErrorResponse(error.message, error.errors));
    return;
  }

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      const message = `File must be ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB or smaller.`;
      response.status(413).json(createErrorResponse(message));
      return;
    }

    response.status(400).json(createErrorResponse(error.message));
    return;
  }

  console.error("Unhandled error:", error);

  response
    .status(500)
    .json(createErrorResponse("An unexpected error occurred."));
}
