import multer from "multer";

import { MAX_FILE_SIZE_BYTES } from "../utils/constants";
import { AppError, ErrorCodes } from "../utils/errors";

const storage = multer.memoryStorage();

export const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_request, file, callback) => {
    const isCsvFile = file.originalname.toLowerCase().endsWith(".csv");

    if (!isCsvFile) {
      callback(
        new AppError(
          "Only CSV files are allowed.",
          400,
          ErrorCodes.INVALID_FILE_TYPE
        )
      );
      return;
    }

    callback(null, true);
  },
});
