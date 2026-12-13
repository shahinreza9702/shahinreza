
import type { Request, Response } from "express";

import {
  createEducation,
  deleteEducation,
  getAllEducation,
  getEducationById,
  getPublicEducation,
  updateEducation,
} from "../services/adminEducation.service.js";

import type {
  CreateEducationInput,
  UpdateEducationInput,
} from "../validators/education.validator.js";

// Safely get education ID from route params
const getEducationId = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] ?? "" : id;
};

// Create education
export const createEducationController = async (
  req: Request,
  res: Response,
) => {
  const education = await createEducation(
    req.body as CreateEducationInput,
  );

  res.status(201).json({
    success: true,
    message: "Education created successfully.",
    data: education,
  });
};

// Get all education records (admin)
export const getAllEducationController = async (
  _req: Request,
  res: Response,
) => {
  const education = await getAllEducation();

  res.status(200).json({
    success: true,
    message: "Education records fetched successfully.",
    data: education,
  });
};

// Get public education records
export const getPublicEducationController = async (
  _req: Request,
  res: Response,
) => {
  const education = await getPublicEducation();

  res.status(200).json({
    success: true,
    message: "Education records fetched successfully.",
    data: education,
  });
};

// Get education by ID
export const getEducationByIdController = async (
  req: Request,
  res: Response,
) => {
  const education = await getEducationById(
    getEducationId(req),
  );

  res.status(200).json({
    success: true,
    message: "Education record fetched successfully.",
    data: education,
  });
};

// Update education
export const updateEducationController = async (
  req: Request,
  res: Response,
) => {
  const education = await updateEducation(
    getEducationId(req),
    req.body as UpdateEducationInput,
  );

  res.status(200).json({
    success: true,
    message: "Education updated successfully.",
    data: education,
  });
};

// Delete education
export const deleteEducationController = async (
  req: Request,
  res: Response,
) => {
  const education = await deleteEducation(
    getEducationId(req),
  );

  res.status(200).json({
    success: true,
    message: "Education deleted successfully.",
    data: education,
  });
};
