"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_1 = require("./app");
const PORT = Number(process.env.PORT ?? 3001);
const app = (0, app_1.createApp)();
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
