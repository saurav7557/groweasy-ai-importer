import { Router } from "express";
import {
  importController,
  importStatusController,
} from "../controllers/import.controller";

const importRouter = Router();

importRouter.post("/import", importController);
importRouter.get("/import/:jobId/status", importStatusController);

export { importRouter };
