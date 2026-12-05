
import mongoose from "mongoose";

import Skill from "../models/skill.model.js";
import ApiError from "../utils/ApiError.js";

import type {
  CreateSkillInput,
  UpdateSkillInput,
} from "../validators/skill.validator.js";

const validateSkillId = (id: string): void => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid skill ID.");
  }
};

// Create skill
export const createSkill = async (input: CreateSkillInput) => {
  return Skill.create(input);
};

// Get all skills (visible + hidden)
export const getAllSkills = async () => {
  return Skill.find()
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();
};

// Get skill by ID
export const getSkillById = async (id: string) => {
  validateSkillId(id);

  const skill = await Skill.findById(id).lean();

  if (!skill) {
    throw new ApiError(404, "Skill not found.");
  }

  return skill;
};

// Update skill
export const updateSkill = async (
  id: string,
  input: UpdateSkillInput,
) => {
  validateSkillId(id);

  const skill = await Skill.findById(id);

  if (!skill) {
    throw new ApiError(404, "Skill not found.");
  }

  Object.assign(skill, input);

  await skill.save();

  return skill;
};

// Delete skill
export const deleteSkill = async (id: string) => {
  validateSkillId(id);

  const skill = await Skill.findByIdAndDelete(id);

  if (!skill) {
    throw new ApiError(404, "Skill not found.");
  }

  return skill;
};

// Get public skills (visible only)
export const getPublicSkills = async () => {
  return Skill.find({ isVisible: true })
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();
};
