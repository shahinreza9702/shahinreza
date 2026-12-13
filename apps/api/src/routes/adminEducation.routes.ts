
import { Router } from "express";

import {
  createEducationController,
  deleteEducationController,
  getAllEducationController,
  getEducationByIdController,
  updateEducationController,
} from "../controllers/education.controller.js";

import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";

import {
  createEducationSchema,
  updateEducationSchema,
} from "../validators/education.validator.js";

const router = Router();

router.use(authenticate);

router.get("/", getAllEducationController);
router.get("/:id", getEducationByIdController);

router.post(
  "/",
  validate(createEducationSchema),
  createEducationController,
);

router.patch(
  "/:id",
  validate(updateEducationSchema),
  updateEducationController,
);

router.delete("/:id", deleteEducationController);

export default router;
