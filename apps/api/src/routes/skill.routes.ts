
import { Router } from "express";

import { getPublicSkillsController } from "../controllers/skill.controller.js";

const router = Router();

// Public skill routes
router.get("/", getPublicSkillsController);

export default router;
