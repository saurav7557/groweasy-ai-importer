import { Router } from "express";

import { uploadCsv } from "../controllers/upload.controller";
import { uploadMiddleware } from "../middleware/upload";
import { CSV_FIELD_NAME } from "../utils/constants";

const uploadRouter = Router();

uploadRouter.post(
  "/upload",
  uploadMiddleware.single(CSV_FIELD_NAME),
  uploadCsv
);

export { uploadRouter };
