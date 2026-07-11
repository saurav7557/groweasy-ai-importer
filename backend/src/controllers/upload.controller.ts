import type { Request, Response } from "express";

import { processCsvUpload } from "../services/upload.service";
import { createSuccessResponse } from "../types/api";
import { asyncHandler } from "../utils/async-handler";

export const uploadCsv = asyncHandler(async (request: Request, response: Response) => {
  const preview = processCsvUpload(request.file);

  response
    .status(200)
    .json(createSuccessResponse("CSV parsed successfully.", preview));
});
