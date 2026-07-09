"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadCsv = void 0;
const upload_service_1 = require("../services/upload.service");
const async_handler_1 = require("../utils/async-handler");
exports.uploadCsv = (0, async_handler_1.asyncHandler)(async (request, response) => {
    const preview = (0, upload_service_1.processCsvUpload)(request.file);
    response.status(200).json(preview);
});
