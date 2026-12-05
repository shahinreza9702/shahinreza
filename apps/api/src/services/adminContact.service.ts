
import mongoose from "mongoose";

import Contact from "../models/contact.model.js";
import ApiError from "../utils/ApiError.js";

import { sendEmail } from "./email.service.js";

import type {
  CreateContactReplyInput,
  GetAdminContactsQuery,
} from "../validators/contact.validator.js";

const validateContactId = (id: string): void => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid contact ID.");
  }
};

const getContactOrThrow = async (id: string) => {
  validateContactId(id);

  const contact = await Contact.findById(id);

  if (!contact) {
    throw new ApiError(404, "Contact message not found.");
  }

  return contact;
};

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character] ?? character;
  });

const getErrorMessage = (error: unknown): string => {
  const message =
    error instanceof Error
      ? error.message
      : "An unknown email delivery error occurred.";

  return message.slice(0, 500);
};

// Get contacts with pagination and filters
export const getAdminContacts = async (
  query: GetAdminContactsQuery,
) => {
  const { view, page, limit, search, read } = query;

  const filter: Record<string, unknown> = {};

  if (view === "trash") {
    filter.trashedAt = { $ne: null };
  } else if (view === "archived") {
    filter.trashedAt = null;
    filter.archivedAt = { $ne: null };
  } else {
    filter.trashedAt = null;
    filter.archivedAt = null;
  }

  if (read === "read") {
    filter.isRead = true;
  } else if (read === "unread") {
    filter.isRead = false;
  }

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    filter.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { subject: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [contacts, total, unreadCount] = await Promise.all([
    Contact.find(filter)
      .sort({ lastMessageAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Contact.countDocuments(filter),

    Contact.countDocuments({
      isRead: false,
      archivedAt: null,
      trashedAt: null,
    }),
  ]);

  return {
    contacts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    unreadCount,
  };
};

// Get a contact conversation
export const getAdminContactById = async (id: string) => {
  validateContactId(id);

  const contact = await Contact.findById(id).lean();

  if (!contact) {
    throw new ApiError(404, "Contact message not found.");
  }

  return contact;
};

// Mark contact as read or unread
export const updateContactReadStatus = async (
  id: string,
  isRead: boolean,
) => {
  const contact = await getContactOrThrow(id);

  contact.isRead = isRead;

  await contact.save();

  return contact;
};

// Archive contact
export const archiveContact = async (id: string) => {
  const contact = await getContactOrThrow(id);

  if (contact.trashedAt) {
    throw new ApiError(400, "Restore this contact before archiving it.");
  }

  if (contact.archivedAt) {
    throw new ApiError(400, "Contact is already archived.");
  }

  contact.archivedAt = new Date();

  await contact.save();

  return contact;
};

// Unarchive contact
export const unarchiveContact = async (id: string) => {
  const contact = await getContactOrThrow(id);

  if (contact.trashedAt) {
    throw new ApiError(400, "Restore this contact before unarchiving it.");
  }

  if (!contact.archivedAt) {
    throw new ApiError(400, "Contact is not archived.");
  }

  contact.archivedAt = null;

  await contact.save();

  return contact;
};

// Move contact to Trash
export const trashContact = async (id: string) => {
  const contact = await getContactOrThrow(id);

  if (contact.trashedAt) {
    throw new ApiError(400, "Contact is already in Trash.");
  }

  contact.trashedAt = new Date();
  contact.archivedAt = null;

  await contact.save();

  return contact;
};

// Restore contact from Trash
export const restoreContact = async (id: string) => {
  const contact = await getContactOrThrow(id);

  if (!contact.trashedAt) {
    throw new ApiError(400, "Contact is not in Trash.");
  }

  contact.trashedAt = null;
  contact.archivedAt = null;

  await contact.save();

  return contact;
};

// Permanently delete a contact from Trash
export const permanentlyDeleteContact = async (id: string) => {
  validateContactId(id);

  const contact = await Contact.findOneAndDelete({
    _id: id,
    trashedAt: { $ne: null },
  });

  if (!contact) {
    throw new ApiError(
      404,
      "Contact not found in Trash. Only trashed contacts can be permanently deleted.",
    );
  }

  return contact;
};

// Reply to visitor through email
export const replyToContact = async (
  id: string,
  input: CreateContactReplyInput,
) => {
  const contact = await getContactOrThrow(id);

  if (contact.trashedAt) {
    throw new ApiError(400, "Restore this contact before replying.");
  }

  const reply = contact.messages.create({
    sender: "admin",
    body: input.message,
    emailStatus: "pending",
  });

  contact.messages.push(reply);
  contact.lastMessageAt = new Date();
  await contact.save();

  try {
    const safeName = escapeHtml(contact.name);
    const safeSubject = escapeHtml(contact.subject);
    const safeMessage = escapeHtml(input.message);

    const result = await sendEmail({
      to: contact.email,
      subject: `Re: ${contact.subject}`,
      text: [
        `Hello ${contact.name},`,
        "",
        input.message,
        "",
        "Regards,",
        "Shahin Reza",
      ].join("\n"),
      html: `
        <p>Hello ${safeName},</p>
        <p>${safeMessage.replace(/\n/g, "<br>")}</p>
        <br>
        <p>Regards,<br>Shahin Reza</p>
        <hr>
        <p><small>Regarding your message: ${safeSubject}</small></p>
      `,
    });

    const savedReply = contact.messages.id(reply._id);

    if (savedReply) {
      savedReply.emailStatus = "sent";
      savedReply.emailMessageId = result.messageId;
      savedReply.sentAt = new Date();
      savedReply.emailError = undefined;
    }
  } catch (error) {
    const savedReply = contact.messages.id(reply._id);

    if (savedReply) {
      savedReply.emailStatus = "failed";
      savedReply.emailError = getErrorMessage(error);
    }

    console.error("Contact reply email failed:", error);
  }

  await contact.save();

  return contact;
};
