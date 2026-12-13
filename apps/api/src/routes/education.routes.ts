
import { Router } from "express";

import {
  getPublicEducationController,
} from "../controllers/education.controller.js";

const router = Router();

router.get("/", getPublicEducationController);

export default router;
