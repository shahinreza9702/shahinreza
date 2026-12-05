import { Router } from "express";

import {
  getPublicExperiencesController,
} from "../controllers/experience.controller.js";

const router = Router();

router.get("/", getPublicExperiencesController);

export default router;