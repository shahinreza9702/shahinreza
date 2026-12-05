
import type { Request, Response, NextFunction } from "express";

import { createContact } from "../services/contact.service.js";
import type { CreateContactInput } from "../validators/contact.validator.js";

export const createContactMessage = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const contact = await createContact(req.body as CreateContactInput);

    res.status(201).json({
      success: true,
      message: "Your message has been submitted successfully.",
      data: {
        id: contact._id,
      },
    });
  } catch (error) {
    next(error);
  }
};
