const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
      enum: ["STUDENT", "RECRUITER", "ADMIN"],
      default: "STUDENT",
    },
    approved: {
      // true for admin(seeder) and student by default, pending or denied for recruiter
      type: mongoose.Schema.Types.Mixed,
      default: function () {
        if (this.role === "ADMIN" || this.role === "STUDENT") return true;
        return "pending"; // for RECRUITER
      },
    },
    // fields for STUDENTS
    branch: {
      type: String,
      enum: ["CS", "IT", "MECH", "ELEC"],
      required: function () {
        return this.role === "STUDENT";
      },
    },
    cgpa: {
      type: Number,
      required: function () {
        return this.role === "STUDENT";
      },
    },
    // fields for RECRUITER
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },
    pendingCompany: {
      name: String,
      officialemail: String,
      companyDesc: String,
      companyType: {
        type: String,
        enum: ["Product", "Service", "Startup", "MNC", "Other"],
      },
    },
    // placement fields
    placedCompanyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },
    placedOfferId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
