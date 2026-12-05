
import { Router } from "express";

import {
  createSkillController,
  deleteSkillController,
  getAllSkillsController,
  getSkillByIdController,
  updateSkillController,
} from "../controllers/skill.controller.js";

import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";

import {
  createSkillSchema,
  updateSkillSchema,
} from "../validators/skill.validator.js";

const router = Router();

// Protect all admin skill routes
router.use(authenticate);

// Get all skills
router.get("/", getAllSkillsController);

// Get skill by ID
router.get("/:id", getSkillByIdController);

// Create skill
router.post("/", validate(createSkillSchema), createSkillController);

// Update skill
router.patch("/:id", validate(updateSkillSchema), updateSkillController);

// Delete skill
router.delete("/:id", deleteSkillController);

export default router;
