
import mongoose, { InferSchemaType, Schema } from "mongoose";

const skillSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    category: {
      type: String,
      enum: ["Frontend", "Backend", "Database", "Tools"],
      required: true,
    },
    icon: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    shortName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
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

skillSchema.index({ isVisible: -1, sortOrder: 1 });

export type SkillDocument = InferSchemaType<typeof skillSchema>;

const Skill =
  mongoose.models.Skill || mongoose.model("Skill", skillSchema);

export default Skill;
