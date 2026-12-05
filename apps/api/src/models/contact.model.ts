
import mongoose, { InferSchemaType, Schema } from "mongoose";

const contactMessageSchema = new Schema(
  {
    sender: {
      type: String,
      enum: ["visitor", "admin"],
      required: true,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },
    emailStatus: {
      type: String,
      enum: ["not_required", "pending", "sent", "failed"],
      default: "not_required",
    },
    emailMessageId: {
      type: String,
      trim: true,
    },
    emailError: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    sentAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

const contactSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    messages: {
      type: [contactMessageSchema],
      default: [],
    },
    notificationStatus: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
    },
    notificationMessageId: {
      type: String,
      trim: true,
    },
    notificationError: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    notificationSentAt: {
      type: Date,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    trashedAt: {
      type: Date,
      default: null,
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

contactSchema.index({ lastMessageAt: -1 });
contactSchema.index({ isRead: 1, trashedAt: 1 });
contactSchema.index({ archivedAt: 1, trashedAt: 1 });

export type ContactDocument = InferSchemaType<typeof contactSchema>;

const Contact =
  mongoose.models.Contact || mongoose.model("Contact", contactSchema);

export default Contact;
