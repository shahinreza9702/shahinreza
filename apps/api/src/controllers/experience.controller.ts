import type { Request, Response } from "express";

import {
  createExperience,
  deleteExperience,
  getAllExperiences,
  getExperienceById,
  getPublicExperiences,
  updateExperience,
} from "../services/adminExperience.service.js";

import type {
  CreateExperienceInput,
  UpdateExperienceInput,
} from "../validators/experience.validator.js";

// Safely get experience ID from route params
const getExperienceId = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] ?? "" : id;
};

// Create experience
export const createExperienceController = async (
  req: Request,
  res: Response,
) => {
  const experience = await createExperience(
    req.body as CreateExperienceInput,
  );

  res.status(201).json({
    success: true,
    message: "Experience created successfully.",
    data: experience,
  });
};

// Get all experiences (admin)
export const getAllExperiencesController = async (
  _req: Request,
  res: Response,
) => {
  const experiences = await getAllExperiences();

  res.status(200).json({
    success: true,
    message: "Experiences fetched successfully.",
    data: experiences,
  });
};

// Get public experiences
export const getPublicExperiencesController = async (
  _req: Request,
  res: Response,
) => {
  const experiences = await getPublicExperiences();

  res.status(200).json({
    success: true,
    message: "Experiences fetched successfully.",
    data: experiences,
  });
};

// Get experience by ID
export const getExperienceByIdController = async (
  req: Request,
  res: Response,
) => {
  const experience = await getExperienceById(
    getExperienceId(req),
  );

  res.status(200).json({
    success: true,
    message: "Experience fetched successfully.",
    data: experience,
  });
};

// Update experience
export const updateExperienceController = async (
  req: Request,
  res: Response,
) => {
  const experience = await updateExperience(
    getExperienceId(req),
    req.body as UpdateExperienceInput,
  );

  res.status(200).json({
    success: true,
    message: "Experience updated successfully.",
    data: experience,
  });
};

// Delete experience
export const deleteExperienceController = async (
  req: Request,
  res: Response,
) => {
  const experience = await deleteExperience(
    getExperienceId(req),
  );

  res.status(200).json({
    success: true,
    message: "Experience deleted successfully.",
    data: experience,
  });
};