
import mongoose, { InferSchemaType, Schema } from "mongoose";

const sectionSettingSchema = new Schema(
    {
        isVisible: {
            type: Boolean,
            default: true,
        },
        sortOrder: {
            type: Number,
            default: 0,
        },
    },
    { _id: false },
);

const heroButtonSchema = new Schema(
    {
        label: {
            type: String,
            required: true,
            trim: true,
            maxlength: 60,
        },
        href: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
    },
    { _id: false },
);

const socialLinkSchema = new Schema(
    {
        label: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50,
        },
        href: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        icon: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
    },
    { _id: false },
);

const heroSchema = new Schema(
    {
        badge: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        greeting: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        firstName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80,
        },
        lastName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80,
        },
        headline: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000,
        },
        profileImage: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        profileImageAlt: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        primaryButton: {
            type: heroButtonSchema,
            required: true,
        },
        secondaryButton: {
            type: heroButtonSchema,
            required: true,
        },
        socialLinks: {
            type: [socialLinkSchema],
            default: [],
        },
        floatingName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        floatingRole: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        floatingLabel: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
    },
    { _id: false },
);

const aboutHighlightSchema = new Schema(
    {
        number: {
            type: String,
            required: true,
            trim: true,
            maxlength: 10,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
    },
    { _id: true },
);

const aboutSchema = new Schema(
    {
        badge: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },
        subtitle: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        introductionTitle: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },
        paragraphs: {
            type: [String],
            default: [],
        },
        approachTitle: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        approachDescription: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        highlights: {
            type: [aboutHighlightSchema],
            default: [],
        },
        motivationTitle: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        motivationDescription: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
    },
    { _id: false },
);

const homepageSchema = new Schema(
    {
        key: {
            type: String,
            required: true,
            unique: true,
            default: "main",
            immutable: true,
        },
        sections: {
            hero: {
                type: sectionSettingSchema,
                default: () => ({}),
            },
            about: {
                type: sectionSettingSchema,
                default: () => ({}),
            },
            skills: {
                type: sectionSettingSchema,
                default: () => ({}),
            },
            projects: {
                type: sectionSettingSchema,
                default: () => ({}),
            },
            experience: {
                type: sectionSettingSchema,
                default: () => ({}),
            },
            education: {
                type: sectionSettingSchema,
                default: () => ({}),
            },
            blog: {
                type: sectionSettingSchema,
                default: () => ({}),
            },
            contact: {
                type: sectionSettingSchema,
                default: () => ({}),
            },
        },
        hero: {
            type: heroSchema,
            required: true,
        },
        about: {
            type: aboutSchema,
            required: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

export type HomePageDocument = InferSchemaType<typeof homepageSchema>;

const HomePage =
    mongoose.models.HomePage ||
    mongoose.model("HomePage", homepageSchema);

export default HomePage;
