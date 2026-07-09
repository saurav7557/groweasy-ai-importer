import type { NextFunction, Request, Response } from "express";
import multer from "multer";

import { AppError, ErrorCodes } from "../utils/errors";
import { MAX_FILE_SIZE_BYTES } from "../utils/constants";

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction
): void {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: error.message,
      code: error.code,
    });
    return;
  }

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      response.status(413).json({
        error: `File must be ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB or smaller.`,
        code: ErrorCodes.FILE_TOO_LARGE,
      });
      return;
    }

    response.status(400).json({
      error: error.message,
      code: ErrorCodes.INVALID_CSV,
    });
    return;
  }

  console.error("Unhandled error:", error);

  response.status(500).json({
    error: "An unexpected error occurred.",
    code: ErrorCodes.PARSE_ERROR,
  });
}
