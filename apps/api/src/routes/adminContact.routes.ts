
import { Router } from "express";

import {
  archiveContact,
  getAdminContactById,
  getAdminContacts,
  permanentlyDeleteContact,
  replyToContact,
  restoreContact,
  trashContact,
  unarchiveContact,
  updateContactReadStatus,
} from "../controllers/adminContact.controller.js";

import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";
import validateQuery from "../middlewares/validateQuery.js";

import {
  createContactReplySchema,
  getAdminContactsQuerySchema,
  updateContactReadStatusSchema,
} from "../validators/contact.validator.js";

const router = Router();

// Protect all admin contact routes
router.use(authenticate);

// Get contacts with filters and pagination
router.get(
  "/",
  validateQuery(getAdminContactsQuerySchema),
  getAdminContacts,
);

// Get contact conversation
router.get("/:id", getAdminContactById);

// Update read/unread status
router.patch(
  "/:id/read-status",
  validate(updateContactReadStatusSchema),
  updateContactReadStatus,
);

// Reply to visitor through email
router.post(
  "/:id/replies",
  validate(createContactReplySchema),
  replyToContact,
);

// Archive contact
router.patch("/:id/archive", archiveContact);

// Unarchive contact
router.patch("/:id/unarchive", unarchiveContact);

// Restore contact from Trash
router.patch("/:id/restore", restoreContact);

// Permanently delete contact from Trash
router.delete("/:id/permanent", permanentlyDeleteContact);

// Move contact to Trash
router.delete("/:id", trashContact);

export default router;
