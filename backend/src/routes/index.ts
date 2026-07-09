import { Router } from "express";

import { uploadRouter } from "./upload.routes";

const apiRouter = Router();

apiRouter.use(uploadRouter);

export { apiRouter };
