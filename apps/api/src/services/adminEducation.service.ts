
import mongoose from "mongoose";

import Education from "../models/education.model.js";
import ApiError from "../utils/ApiError.js";

import type {
  CreateEducationInput,
  UpdateEducationInput,
} from "../validators/education.validator.js";

const validateEducationId = (id: string): void => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid education ID.");
  }
};

// Create education
export const createEducation = async (
  input: CreateEducationInput,
) => {
  return Education.create(input);
};

// Get all education records (admin)
export const getAllEducation = async () => {
  return Education.find()
    .sort({ sortOrder: 1, startDate: -1 })
    .lean();
};

// Get education by ID
export const getEducationById = async (id: string) => {
  validateEducationId(id);

  const education = await Education.findById(id).lean();

  if (!education) {
    throw new ApiError(404, "Education not found.");
  }

  return education;
};

// Update education
export const updateEducation = async (
  id: string,
  input: UpdateEducationInput,
) => {
  validateEducationId(id);

  const education = await Education.findById(id);

  if (!education) {
    throw new ApiError(404, "Education not found.");
  }

  Object.assign(education, input);

  await education.save();

  return education;
};

// Delete education
export const deleteEducation = async (id: string) => {
  validateEducationId(id);

  const education = await Education.findByIdAndDelete(id);

  if (!education) {
    throw new ApiError(404, "Education not found.");
  }

  return education;
};

// Get public education records (visible only)
export const getPublicEducation = async () => {
  return Education.find({ isVisible: true })
    .sort({ sortOrder: 1, startDate: -1 })
    .lean();
};
