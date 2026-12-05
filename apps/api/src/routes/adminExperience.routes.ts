import { Router } from "express";

import {
  createExperienceController,
  deleteExperienceController,
  getAllExperiencesController,
  getExperienceByIdController,
  updateExperienceController,
} from "../controllers/experience.controller.js";

import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";

import {
  createExperienceSchema,
  updateExperienceSchema,
} from "../validators/experience.validator.js";

const router = Router();

router.use(authenticate);

router.get("/", getAllExperiencesController);
router.get("/:id", getExperienceByIdController);

router.post(
  "/",
  validate(createExperienceSchema),
  createExperienceController,
);

router.patch(
  "/:id",
  validate(updateExperienceSchema),
  updateExperienceController,
);

router.delete("/:id", deleteExperienceController);

export default router;