import mongoose from "mongoose";

import Experience from "../models/experience.model.js";
import ApiError from "../utils/ApiError.js";

import type {
  CreateExperienceInput,
  UpdateExperienceInput,
} from "../validators/experience.validator.js";

const validateExperienceId = (id: string): void => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid experience ID.");
  }
};

// Create experience
export const createExperience = async (
  input: CreateExperienceInput,
) => {
  return Experience.create(input);
};

// Get all experiences (admin)
export const getAllExperiences = async () => {
  return Experience.find()
    .sort({ sortOrder: 1, startDate: -1 })
    .lean();
};

// Get experience by ID
export const getExperienceById = async (id: string) => {
  validateExperienceId(id);

  const experience = await Experience.findById(id).lean();

  if (!experience) {
    throw new ApiError(404, "Experience not found.");
  }

  return experience;
};

// Update experience
export const updateExperience = async (
  id: string,
  input: UpdateExperienceInput,
) => {
  validateExperienceId(id);

  const experience = await Experience.findById(id);

  if (!experience) {
    throw new ApiError(404, "Experience not found.");
  }

  Object.assign(experience, input);

  await experience.save();

  return experience;
};

// Delete experience
export const deleteExperience = async (id: string) => {
  validateExperienceId(id);

  const experience = await Experience.findByIdAndDelete(id);

  if (!experience) {
    throw new ApiError(404, "Experience not found.");
  }

  return experience;
};

// Get public experiences (visible only)
export const getPublicExperiences = async () => {
  return Experience.find({ isVisible: true })
    .sort({ sortOrder: 1, startDate: -1 })
    .lean();
};