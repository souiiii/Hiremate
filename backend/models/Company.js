const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    officialemail: {
      type: String,
      required: true,
      unique: true,
    },
    companyDesc: {
      type: String,
      required: true,
    },
    companyType: {
      type: String,
      required: true,
      enum: ["TECH", "CORE"],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Company", companySchema);
