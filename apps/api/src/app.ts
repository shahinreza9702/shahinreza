
import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import connectDB from "./config/db.js";
import errorHandler from "./middlewares/errorHandler.js";
import notFound from "./middlewares/notFound.js";

import blogRoutes from "./routes/blog.routes.js";
import projectRoutes from "./routes/project.routes.js";
import authRoutes from "./routes/auth.routes.js";
import homepageRoutes from "./routes/homepage.routes.js";
import skillRoutes from "./routes/skill.routes.js";
import experienceRoutes from "./routes/experience.routes.js";

import adminBlogRoutes from "./routes/adminBlog.routes.js";
import adminProjectRoutes from "./routes/adminProject.routes.js";
import adminContactRoutes from "./routes/adminContact.routes.js";
import adminSkillRoutes from "./routes/adminSkill.routes.js";
import adminExperienceRoutes from "./routes/adminExperience.routes.js";

import educationRoutes from "./routes/education.routes.js";
import adminEducationRoutes from "./routes/adminEducation.routes.js";

import imageUploadRoutes from "./routes/imageUpload.routes.js";
import contactRoutes from "./routes/contact.routes.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Shahin Portfolio API is running.",
  });
});

// Ensure MongoDB is connected before database-dependent routes.
app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRoutes);

app.use("/api/admin/blogs", adminBlogRoutes);
app.use("/api/admin/projects", adminProjectRoutes);
app.use("/api/admin/contacts", adminContactRoutes);
app.use("/api/admin/skills", adminSkillRoutes);
app.use("/api/admin/experiences", adminExperienceRoutes);
app.use("/api/admin/uploads", imageUploadRoutes);

app.use("/api/homepage", homepageRoutes);

app.use("/api/blogs", blogRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/experiences", experienceRoutes);
app.use("/api/admin/education", adminEducationRoutes);
app.use("/api/education", educationRoutes);
app.use("/api/contact", contactRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
