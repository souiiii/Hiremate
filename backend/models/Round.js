const mongoose = require("mongoose");

const roundSchema = new mongoose.Schema(
  {
    roundName: {
      type: String,
      required: true,
    },
    roundNumber: {
      type: Number,
      required: true,
    },
    offerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Round", roundSchema);
