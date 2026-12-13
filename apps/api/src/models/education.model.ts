
import mongoose, { InferSchemaType, Schema } from "mongoose";

const educationSchema = new Schema(
  {
    degree: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    institution: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    fieldOfStudy: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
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

educationSchema.index({
  isVisible: -1,
  sortOrder: 1,
  startDate: -1,
});

export type EducationDocument =
  InferSchemaType<typeof educationSchema>;

const Education =
  mongoose.models.Education ||
  mongoose.model("Education", educationSchema);

export default Education;
