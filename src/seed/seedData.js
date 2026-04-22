const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", "..", ".env") });

const connectDB = require("../config/db");
const User = require("../models/User");
const Scheme = require("../models/Scheme");
const Application = require("../models/Application");

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Application.deleteMany({}),
      Scheme.deleteMany({}),
      User.deleteMany({})
    ]);

    const admin = await User.create({
      name: "District Welfare Officer",
      email: "admin@publicschemes.gov.in",
      password: "Admin@123",
      role: "admin"
    });

    await User.create([
      {
        name: "Ravi Kumar",
        email: "ravi.kumar@example.com",
        password: "Citizen@123",
        role: "citizen"
      },
      {
        name: "Meena Sharma",
        email: "meena.sharma@example.com",
        password: "Citizen@123",
        role: "citizen"
      },
      {
        name: "Asha Patel",
        email: "asha.patel@example.com",
        password: "Citizen@123",
        role: "citizen"
      }
    ]);

    const schemes = [
      {
        title: "National Scholarship Scheme",
        description:
          "Financial assistance for meritorious students from low-income households pursuing higher education in accredited institutions.",
        eligibility: "Students with annual family income below Rs. 2 lakh.",
        deadline: daysFromNow(30),
        createdBy: admin._id
      },
      {
        title: "Farmer Support Scheme",
        description:
          "Seasonal support grant for small and marginal farmers to purchase seeds, fertilizers, and essential farming inputs.",
        eligibility: "Registered farmers owning or leasing up to 5 acres of land.",
        deadline: daysFromNow(45),
        createdBy: admin._id
      },
      {
        title: "Startup India Growth Assistance",
        description:
          "Seed support for early-stage startups working on innovation, employment generation, and local entrepreneurship.",
        eligibility: "Startups registered within the last 5 years with turnover below Rs. 25 crore.",
        deadline: daysFromNow(60),
        createdBy: admin._id
      },
      {
        title: "Women Empowerment Grant",
        description:
          "Grant support for women-led self-help groups and small enterprises to scale livelihood opportunities.",
        eligibility: "Women applicants or women-led groups with a valid local registration.",
        deadline: daysFromNow(35),
        createdBy: admin._id
      },
      {
        title: "Senior Citizen Healthcare Support",
        description:
          "Healthcare assistance for senior citizens requiring preventive checkups, diagnostics, and follow-up medical support.",
        eligibility: "Citizens aged 60 years or above with valid identity documents.",
        deadline: daysFromNow(50),
        createdBy: admin._id
      },
      {
        title: "Urban Housing Renovation Assistance",
        description:
          "Partial financial support for essential repairs and sanitation upgrades in low-income urban households.",
        eligibility: "Urban households in municipal areas with annual income below Rs. 3 lakh.",
        deadline: daysFromNow(75),
        createdBy: admin._id
      },
      {
        title: "Skill Development Fellowship",
        description:
          "Training stipend for youth enrolling in approved vocational skill and employability programs.",
        eligibility: "Applicants aged 18 to 30 enrolled in recognised training centres.",
        deadline: daysFromNow(40),
        createdBy: admin._id
      }
    ];

    await Scheme.insertMany(schemes);

    console.log("Seed completed successfully.");
    console.log("Admin login: admin@publicschemes.gov.in / Admin@123");
    console.log("Citizen login: ravi.kumar@example.com / Citizen@123");
  } catch (error) {
    console.error("Seed failed:", error);
  } finally {
    process.exit();
  }
};

seedData();
