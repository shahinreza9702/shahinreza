
import type { Request, Response } from "express";

import {
  createSkill,
  deleteSkill,
  getAllSkills,
  getPublicSkills,
  getSkillById,
  updateSkill,
} from "../services/adminSkill.service.js";

import type {
  CreateSkillInput,
  UpdateSkillInput,
} from "../validators/skill.validator.js";

// Safely get skill ID from route params
const getSkillId = (req: Request): string => {
  const id = req.params.id;

  return Array.isArray(id) ? id[0] ?? "" : id;
};

// Create skill
export const createSkillController = async (
  req: Request,
  res: Response,
) => {
  const skill = await createSkill(req.body as CreateSkillInput);

  res.status(201).json({
    success: true,
    message: "Skill created successfully.",
    data: skill,
  });
};

// Get all skills (admin)
export const getAllSkillsController = async (
  _req: Request,
  res: Response,
) => {
  const skills = await getAllSkills();

  res.status(200).json({
    success: true,
    message: "Skills fetched successfully.",
    data: skills,
  });
};

// Get public skills
export const getPublicSkillsController = async (
  _req: Request,
  res: Response,
) => {
  const skills = await getPublicSkills();

  res.status(200).json({
    success: true,
    message: "Skills fetched successfully.",
    data: skills,
  });
};

// Get skill by ID
export const getSkillByIdController = async (
  req: Request,
  res: Response,
) => {
  const skill = await getSkillById(getSkillId(req));

  res.status(200).json({
    success: true,
    message: "Skill fetched successfully.",
    data: skill,
  });
};

// Update skill
export const updateSkillController = async (
  req: Request,
  res: Response,
) => {
  const skill = await updateSkill(
    getSkillId(req),
    req.body as UpdateSkillInput,
  );

  res.status(200).json({
    success: true,
    message: "Skill updated successfully.",
    data: skill,
  });
};

// Delete skill
export const deleteSkillController = async (
  req: Request,
  res: Response,
) => {
  const skill = await deleteSkill(getSkillId(req));

  res.status(200).json({
    success: true,
    message: "Skill deleted successfully.",
    data: skill,
  });
};
