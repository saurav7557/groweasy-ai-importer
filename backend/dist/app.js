"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const error_handler_1 = require("./middleware/error-handler");
const index_1 = require("./routes/index");
const api_1 = require("./types/api");
function createApp() {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    app.get("/health", (_request, response) => {
        response.status(200).json((0, api_1.createSuccessResponse)("Service is healthy.", {
            status: "ok",
        }));
    });
    app.use("/api", index_1.apiRouter);
    app.use(error_handler_1.errorHandler);
    return app;
}
