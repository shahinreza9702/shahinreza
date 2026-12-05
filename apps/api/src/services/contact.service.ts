
import Contact from "../models/contact.model.js";
import { sendEmail } from "./email.service.js";

import type { CreateContactInput } from "../validators/contact.validator.js";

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

export const createContact = async (input: CreateContactInput) => {
  const contact = await Contact.create({
    name: input.name,
    email: input.email,
    subject: input.subject,
    messages: [
      {
        sender: "visitor",
        body: input.message,
        emailStatus: "not_required",
        sentAt: new Date(),
      },
    ],
    notificationStatus: "pending",
    lastMessageAt: new Date(),
  });

  const notificationEmail = process.env.ADMIN_EMAIL;

  if (!notificationEmail) {
    contact.notificationStatus = "failed";
    contact.notificationError = "ADMIN_EMAIL is not configured.";

    await contact.save();

    console.error("ADMIN_EMAIL is not configured.");

    return contact;
  }

  try {
    const safeName = escapeHtml(input.name);
    const safeEmail = escapeHtml(input.email);
    const safeSubject = escapeHtml(input.subject);
    const safeMessage = escapeHtml(input.message);

    const result = await sendEmail({
      to: notificationEmail,
      replyTo: input.email,
      subject: `New portfolio contact: ${input.subject}`,
      text: [
        "You received a new contact form submission.",
        "",
        `Name: ${input.name}`,
        `Email: ${input.email}`,
        `Subject: ${input.subject}`,
        "",
        "Message:",
        input.message,
      ].join("\n"),
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Subject:</strong> ${safeSubject}</p>
        <h3>Message</h3>
        <p>${safeMessage.replace(/\n/g, "<br>")}</p>
      `,
    });

    contact.notificationStatus = "sent";
    contact.notificationMessageId = result.messageId;
    contact.notificationSentAt = new Date();
    contact.notificationError = undefined;
  } catch (error) {
    contact.notificationStatus = "failed";
    contact.notificationError = getErrorMessage(error);

    console.error("Contact notification email failed:", error);
  }

  await contact.save();

  return contact;
};
