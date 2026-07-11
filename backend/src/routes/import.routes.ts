import { Router } from "express";
import { importController } from "../controllers/import.controller";

const importRouter = Router();

importRouter.post("/import", importController);

export { importRouter };