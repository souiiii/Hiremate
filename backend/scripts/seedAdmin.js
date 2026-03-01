const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/placement_system";

const seedAdmin = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    const adminExists = await User.findOne({ email: "admin@placement.com" });
    if (adminExists) {
      console.log("Admin already exists");
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("admin123", salt);

    const admin = new User({
      fullName: "System Admin",
      email: "admin@placement.com",
      password: hashedPassword,
      role: "ADMIN",
      approved: true,
    });

    await admin.save();
    console.log(
      "Master Admin Created. Email: admin@placement.com, Password: admin123",
    );
    process.exit(0);
  } catch (err) {
    console.error("Error seeding admin", err);
    process.exit(1);
  }
};

seedAdmin();
