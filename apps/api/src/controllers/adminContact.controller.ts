
import type { Request, Response, NextFunction } from "express";

import {
  archiveContact as archiveContactService,
  getAdminContactById as getAdminContactByIdService,
  getAdminContacts as getAdminContactsService,
  permanentlyDeleteContact as permanentlyDeleteContactService,
  replyToContact as replyToContactService,
  restoreContact as restoreContactService,
  trashContact as trashContactService,
  unarchiveContact as unarchiveContactService,
  updateContactReadStatus as updateContactReadStatusService,
} from "../services/adminContact.service.js";

import type {
  CreateContactReplyInput,
  GetAdminContactsQuery,
} from "../validators/contact.validator.js";

import ApiError from "../utils/ApiError.js";

// Get contacts with pagination and filters
export const getAdminContacts = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = res.locals.validatedQuery as GetAdminContactsQuery;

    const result = await getAdminContactsService(query);

    res.status(200).json({
      success: true,
      data: result.contacts,
      pagination: result.pagination,
      unreadCount: result.unreadCount,
    });
  } catch (error) {
    next(error);
  }
};

// Get contact conversation by ID
export const getAdminContactById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new ApiError(400, "Contact ID is required.");
    }

    const contact = await getAdminContactByIdService(id);

    res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

// Update contact read status
export const updateContactReadStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new ApiError(400, "Contact ID is required.");
    }

    const isRead = req.body.isRead;

    if (typeof isRead !== "boolean") {
      throw new ApiError(400, "Read status must be a boolean.");
    }

    const contact = await updateContactReadStatusService(id, isRead);

    res.status(200).json({
      success: true,
      message: `Contact marked as ${isRead ? "read" : "unread"}.`,
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

// Archive contact
export const archiveContact = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new ApiError(400, "Contact ID is required.");
    }

    const contact = await archiveContactService(id);

    res.status(200).json({
      success: true,
      message: "Contact archived successfully.",
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

// Unarchive contact
export const unarchiveContact = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new ApiError(400, "Contact ID is required.");
    }

    const contact = await unarchiveContactService(id);

    res.status(200).json({
      success: true,
      message: "Contact moved to Inbox.",
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

// Move contact to Trash
export const trashContact = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new ApiError(400, "Contact ID is required.");
    }

    const contact = await trashContactService(id);

    res.status(200).json({
      success: true,
      message: "Contact moved to Trash.",
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

// Restore contact from Trash
export const restoreContact = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new ApiError(400, "Contact ID is required.");
    }

    const contact = await restoreContactService(id);

    res.status(200).json({
      success: true,
      message: "Contact restored successfully.",
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

// Permanently delete contact
export const permanentlyDeleteContact = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new ApiError(400, "Contact ID is required.");
    }

    await permanentlyDeleteContactService(id);

    res.status(200).json({
      success: true,
      message: "Contact permanently deleted.",
    });
  } catch (error) {
    next(error);
  }
};

// Reply to visitor
export const replyToContact = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new ApiError(400, "Contact ID is required.");
    }

    const contact = await replyToContactService(
      id,
      req.body as CreateContactReplyInput,
    );

    const latestReply = contact.messages[contact.messages.length - 1];

    const emailSent = latestReply?.emailStatus === "sent";

    res.status(200).json({
      success: true,
      message: emailSent
        ? "Reply sent successfully."
        : "Reply saved, but email delivery failed.",
      emailStatus: latestReply?.emailStatus,
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};
