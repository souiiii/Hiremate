const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    offerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["applied", "withdrawn"],
      default: "applied",
    },
  },
  { timestamps: true },
);

// A student cannot submit duplicate applications for the same offer
applicationSchema.index({ offerId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);
