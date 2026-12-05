
import type { RequestHandler } from "express";

import {
  getHomepage,
  updateHomepage,
} from "../services/homepage.service.js";

// Get homepage data
export const getHomepageController: RequestHandler = async (
  _req,
  res,
) => {
  const homepage = await getHomepage();

  res.status(200).json({
    success: true,
    message: "Homepage data retrieved successfully.",
    data: homepage,
  });
};

// Update homepage data
export const updateHomepageController: RequestHandler = async (
  req,
  res,
) => {
  const homepage = await updateHomepage(req.body);

  res.status(200).json({
    success: true,
    message: "Homepage updated successfully.",
    data: homepage,
  });
};
