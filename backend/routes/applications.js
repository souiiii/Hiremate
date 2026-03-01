const express = require("express");
const router = express.Router();
const Application = require("../models/Application");
const RoundOutcome = require("../models/RoundOutcome");
const Round = require("../models/Round");
const Offer = require("../models/Offer");
const User = require("../models/User");
const verifyToken = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const requireApproved = require("../middleware/requireApproved");

/**
 * GET /api/applications/my
 * STUDENT — get their own active applications (dashboard).
 */
router.get("/my", verifyToken, requireRole("STUDENT"), async (req, res) => {
  try {
    const applications = await Application.find({
      userId: req.user.id,
      status: "applied",
    })
      .populate({
        path: "offerId",
        populate: { path: "companyId", select: "name companyType" },
      })
      .populate("roleId", "roleName")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/applications/offer/:offerId
 * RECRUITER (own company) or ADMIN — all applications for an offer,
 * with each applicant's current round progress.
 */
router.get(
  "/offer/:offerId",
  verifyToken,
  requireRole("ADMIN", "RECRUITER"),
  requireApproved,
  async (req, res) => {
    try {
      const offer = await Offer.findById(req.params.offerId);
      if (!offer) return res.status(404).json({ message: "Offer not found" });

      // Recruiter scope check
      if (req.user.role === "RECRUITER") {
        const recruiter = await User.findById(req.user.id);
        if (
          !recruiter.companyId ||
          recruiter.companyId.toString() !== offer.companyId.toString()
        ) {
          return res.status(403).json({ message: "Forbidden" });
        }
      }

      const applications = await Application.find({
        offerId: offer._id,
        status: "applied",
      })
        .populate("userId", "fullName email branch cgpa")
        .populate("roleId", "roleName");

      // For each application, fetch all round outcomes
      const rounds = await Round.find({ offerId: offer._id }).sort({
        roundNumber: 1,
      });

      const enriched = await Promise.all(
        applications.map(async (app) => {
          const outcomes = await RoundOutcome.find({
            applicationId: app._id,
          }).populate("roundId", "roundName roundNumber");
          return { ...app.toObject(), roundOutcomes: outcomes, rounds };
        }),
      );

      res.json(enriched);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

module.exports = router;
