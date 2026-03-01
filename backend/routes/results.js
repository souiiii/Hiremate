const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Offer = require("../models/Offer");
const Round = require("../models/Round");
const RoundOutcome = require("../models/RoundOutcome");
const Application = require("../models/Application");
const User = require("../models/User");
const Role = require("../models/Role");
const verifyToken = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const requireApproved = require("../middleware/requireApproved");

/**
 * POST /api/results/finish-drive/:offerId
 * RECRUITER — finish a placement drive.
 *
 * What this does:
 * 1. Validates all rounds have published results (no pending outcomes).
 * 2. Marks the offer as "closed".
 * 3. For applicants who passed the LAST round → marks them as placed (sets placedCompanyId + placedOfferId).
 * 4. Locks applications (offer closed = no more changes).
 *
 * Business rules:
 * - "Selected" = passed every round (specifically the last round)
 * - Once placed, a student won't see new offers
 */
router.post(
  "/finish-drive/:offerId",
  verifyToken,
  requireRole("RECRUITER"),
  requireApproved,
  async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const offer = await Offer.findById(req.params.offerId).session(session);
      if (!offer) {
        await session.abortTransaction();
        return res.status(404).json({ message: "Offer not found" });
      }
      if (offer.status === "closed") {
        await session.abortTransaction();
        return res.status(400).json({ message: "Drive is already closed" });
      }

      // Recruiter scope check
      const recruiter = await User.findById(req.user.id).session(session);
      if (
        !recruiter.companyId ||
        recruiter.companyId.toString() !== offer.companyId.toString()
      ) {
        await session.abortTransaction();
        return res.status(403).json({ message: "Forbidden" });
      }

      // Fetch all rounds sorted
      const rounds = await Round.find({ offerId: offer._id })
        .sort({ roundNumber: 1 })
        .session(session);

      if (rounds.length === 0) {
        await session.abortTransaction();
        return res
          .status(400)
          .json({ message: "No rounds defined for this offer" });
      }

      // Ensure ALL rounds have been published (zero pending outcomes, and at least one outcome each)
      for (const round of rounds) {
        const total = await RoundOutcome.countDocuments({
          roundId: round._id,
        }).session(session);
        if (total === 0) {
          await session.abortTransaction();
          return res.status(400).json({
            message: `Round ${round.roundNumber} (${round.roundName}) has no results published yet.`,
          });
        }
        const pendingCount = await RoundOutcome.countDocuments({
          roundId: round._id,
          status: "pending",
        }).session(session);
        if (pendingCount > 0) {
          await session.abortTransaction();
          return res.status(400).json({
            message: `Round ${round.roundNumber} (${round.roundName}) still has pending outcomes.`,
          });
        }
      }

      // Final round = the round with the highest roundNumber
      const lastRound = rounds[rounds.length - 1];

      // Applicants who passed the last round = selected
      const selectedOutcomes = await RoundOutcome.find({
        roundId: lastRound._id,
        status: "passed",
      })
        .populate("applicationId")
        .session(session);

      const selectedApplicationIds = selectedOutcomes
        .filter((o) => o.applicationId)
        .map((o) => o.applicationId._id);

      // Mark those students as placed
      const selectedApps = await Application.find({
        _id: { $in: selectedApplicationIds },
        status: "applied",
      }).session(session);

      for (const app of selectedApps) {
        await User.findByIdAndUpdate(
          app.userId,
          {
            placedCompanyId: offer.companyId,
            placedOfferId: offer._id,
          },
          { session },
        );
      }

      // Close the offer
      offer.status = "closed";
      await offer.save({ session });

      await session.commitTransaction();

      res.json({
        message: "Drive finished successfully",
        selectedCount: selectedApps.length,
        offerId: offer._id,
      });
    } catch (err) {
      await session.abortTransaction();
      console.error(err);
      res.status(500).json({ message: "Server error" });
    } finally {
      session.endSession();
    }
  },
);

/**
 * GET /api/results/past-placements
 * Returns all closed offers with selected students.
 *
 * - ADMIN: all past drives
 * - RECRUITER: only their company's past drives
 * - STUDENT: all past drives (public results)
 *
 * Query param: ?year=2024 (optional, filters by academic year start)
 */
router.get("/past-placements", verifyToken, async (req, res) => {
  try {
    let filter = { status: "closed" };

    if (req.user.role === "RECRUITER") {
      const recruiter = await User.findById(req.user.id);
      if (!recruiter.companyId) {
        return res.json([]);
      }
      filter.companyId = recruiter.companyId;
    }

    const offers = await Offer.find(filter)
      .sort({ updatedAt: -1 })
      .populate("companyId", "name companyType officialemail");

    const enriched = await Promise.all(
      offers.map(async (offer) => {
        // Find all students placed via this offer
        const placedStudents = await User.find({
          placedOfferId: offer._id,
        }).select("fullName email branch cgpa");

        // Get all rounds with outcome summary
        const rounds = await Round.find({ offerId: offer._id }).sort({
          roundNumber: 1,
        });
        const roundSummary = await Promise.all(
          rounds.map(async (r) => {
            const [passed, failed] = await Promise.all([
              RoundOutcome.countDocuments({ roundId: r._id, status: "passed" }),
              RoundOutcome.countDocuments({ roundId: r._id, status: "failed" }),
            ]);
            return {
              roundName: r.roundName,
              roundNumber: r.roundNumber,
              passed,
              failed,
            };
          }),
        );

        // Get all roles
        const roles = await Role.find({ offerId: offer._id }).select(
          "roleName",
        );

        return {
          ...offer.toObject(),
          roles,
          rounds: roundSummary,
          placedStudents,
          selectedCount: placedStudents.length,
        };
      }),
    );

    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/results/offer/:offerId/selected
 * Get selected students for a specific closed offer.
 */
router.get("/offer/:offerId/selected", verifyToken, async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.offerId).populate(
      "companyId",
      "name companyType",
    );
    if (!offer) return res.status(404).json({ message: "Offer not found" });

    // Recruiter scope check
    if (req.user.role === "RECRUITER") {
      const recruiter = await User.findById(req.user.id);
      if (
        !recruiter.companyId ||
        recruiter.companyId.toString() !== offer.companyId._id.toString()
      ) {
        return res.status(403).json({ message: "Forbidden" });
      }
    }

    const selectedStudents = await User.find({
      placedOfferId: offer._id,
    }).select("fullName email branch cgpa");

    res.json({
      offer: {
        _id: offer._id,
        DriveName: offer.DriveName,
        company: offer.companyId,
      },
      selectedStudents,
      count: selectedStudents.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
