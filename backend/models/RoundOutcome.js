const mongoose = require("mongoose");

const roundOutcomeSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    roundId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Round",
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "passed", "failed"],
      default: "pending",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("RoundOutcome", roundOutcomeSchema);
