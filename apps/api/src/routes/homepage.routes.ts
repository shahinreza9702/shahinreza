
import { Router } from "express";

import {
  getHomepageController,
  updateHomepageController,
} from "../controllers/homepage.controller.js";

import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";

import { updateHomepageSchema } from "../validators/homepage.validator.js";

const router = Router();

// Public: Get homepage data
router.get("/", getHomepageController);

// Admin: Update homepage data
router.patch(
  "/",
  authenticate,
  validate(updateHomepageSchema),
  updateHomepageController,
);

export default router;
