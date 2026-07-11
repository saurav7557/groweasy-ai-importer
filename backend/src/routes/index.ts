import { Router } from "express";

import { uploadRouter } from "./upload.routes";
import { importRouter } from "./import.routes";

const apiRouter = Router();

apiRouter.use(uploadRouter);
apiRouter.use(importRouter);

export { apiRouter };