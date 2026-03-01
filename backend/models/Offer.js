const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema(
  {
    DriveName: {
      type: String,
      required: true,
    },
    offerDesc: {
      type: String,
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    cgpaReq: [
      {
        branch: {
          type: String,
          required: true,
          enum: ["CS", "IT", "MECH", "ELEC"],
        },
        cgpa: {
          type: Number,
          required: true,
        },
      },
    ],
    deadline: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["open", "closed"],
      default: "open",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Offer", offerSchema);
