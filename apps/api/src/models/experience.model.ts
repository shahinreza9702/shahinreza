import mongoose, { InferSchemaType, Schema } from "mongoose";

const experienceSchema = new Schema(
  {
    jobTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    employmentType: {
      type: String,
      enum: [
        "Full-time",
        "Part-time",
        "Internship",
        "Freelance",
        "Contract",
      ],
      required: true,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      default: null,
    },
    isCurrent: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

experienceSchema.index({
  isVisible: -1,
  sortOrder: 1,
  startDate: -1,
});

export type ExperienceDocument =
  InferSchemaType<typeof experienceSchema>;

const Experience =
  mongoose.models.Experience ||
  mongoose.model("Experience", experienceSchema);

export default Experience;