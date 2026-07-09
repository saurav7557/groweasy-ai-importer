"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadMiddleware = void 0;
const multer_1 = __importDefault(require("multer"));
const constants_1 = require("../utils/constants");
const errors_1 = require("../utils/errors");
const storage = multer_1.default.memoryStorage();
exports.uploadMiddleware = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: constants_1.MAX_FILE_SIZE_BYTES,
        files: 1,
    },
    fileFilter: (_request, file, callback) => {
        const isCsvFile = file.originalname.toLowerCase().endsWith(".csv");
        if (!isCsvFile) {
            callback(new errors_1.AppError("Only CSV files are allowed.", 400, errors_1.ErrorCodes.INVALID_FILE_TYPE));
            return;
        }
        callback(null, true);
    },
});
