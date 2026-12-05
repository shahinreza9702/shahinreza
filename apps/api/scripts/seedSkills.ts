import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import Skill from "../src/models/skill.model.js";

const initialSkills = [
  {
    name: "HTML5",
    category: "Frontend",
    icon: "/assets/icons/html-5.svg",
    shortName: "HTML",
    sortOrder: 1,
  },
  {
    name: "CSS3",
    category: "Frontend",
    icon: "/assets/icons/css3.svg",
    shortName: "CSS",
    sortOrder: 2,
  },
  {
    name: "JavaScript",
    category: "Frontend",
    icon: "/assets/icons/js.png",
    shortName: "JS",
    sortOrder: 3,
  },
  {
    name: "TypeScript",
    category: "Frontend",
    icon: "",
    shortName: "TS",
    sortOrder: 4,
  },
  {
    name: "React",
    category: "Frontend",
    icon: "/assets/icons/react.png",
    shortName: "R",
    sortOrder: 5,
  },
  {
    name: "Next.js",
    category: "Frontend",
    icon: "",
    shortName: "N",
    sortOrder: 6,
  },
  {
    name: "Tailwind CSS",
    category: "Frontend",
    icon: "",
    shortName: "TW",
    sortOrder: 7,
  },
  {
    name: "Node.js",
    category: "Backend",
    icon: "/assets/icons/nodejs.png",
    shortName: "Node",
    sortOrder: 8,
  },
  {
    name: "Express.js",
    category: "Backend",
    icon: "",
    shortName: "Ex",
    sortOrder: 9,
  },
  {
    name: "MongoDB",
    category: "Database",
    icon: "/assets/icons/mongo.png",
    shortName: "DB",
    sortOrder: 10,
  },
  {
    name: "Git",
    category: "Tools",
    icon: "",
    shortName: "Git",
    sortOrder: 11,
  },
  {
    name: "GitHub",
    category: "Tools",
    icon: "/assets/icons/github.svg",
    shortName: "GH",
    sortOrder: 12,
  },
  {
    name: "VS Code",
    category: "Tools",
    icon: "",
    shortName: "VS",
    sortOrder: 13,
  },
] as const;

const seedSkills = async () => {
  try {
    await connectDB();

    const existingCount = await Skill.countDocuments();

    if (existingCount > 0) {
      console.log(
        `Seed skipped: ${existingCount} skills already exist.`,
      );
      return;
    }

    await Skill.insertMany(initialSkills);

    console.log(
      `Successfully seeded ${initialSkills.length} skills.`,
    );
  } catch (error) {
    console.error("Skill seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

await seedSkills();