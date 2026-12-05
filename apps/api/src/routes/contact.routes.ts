import { Router } from "express";

import { createContactMessage } from "../controllers/contact.controller.js";
import contactLimiter from "../middlewares/contactLimiter.js";
import validate from "../middlewares/validate.js";
import { createContactSchema } from "../validators/contact.validator.js";

const router = Router();

router.post(
  "/",
  contactLimiter,
  validate(createContactSchema),
  createContactMessage,
);

export default router;