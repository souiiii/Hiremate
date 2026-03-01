const express = require("express");
const router = express.Router();
const Round = require("../models/Round");
const Offer = require("../models/Offer");
const Application = require("../models/Application");
const RoundOutcome = require("../models/RoundOutcome");
const verifyToken = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const requireApproved = require("../middleware/requireApproved");

/**
 * GET /api/rounds/offer/:offerId
 * All rounds for an offer, with their published outcome summary.
 * Accessible by Admin, Recruiter (own company), and Student.
 */
router.get("/offer/:offerId", verifyToken, async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.offerId);
    if (!offer) return res.status(404).json({ message: "Offer not found" });

    // Recruiter scope check: must belong to this offer's company
    if (req.user.role === "RECRUITER") {
      const User = require("../models/User");
      const recruiter = await User.findById(req.user.id);
      if (
        !recruiter.companyId ||
        recruiter.companyId.toString() !== offer.companyId.toString()
      ) {
        return res.status(403).json({ message: "Forbidden" });
      }
    }

    const rounds = await Round.find({ offerId: req.params.offerId }).sort({
      roundNumber: 1,
    });

    // Attach summary stats per round
    const enriched = await Promise.all(
      rounds.map(async (round) => {
        const [passed, failed, pending] = await Promise.all([
          RoundOutcome.countDocuments({ roundId: round._id, status: "passed" }),
          RoundOutcome.countDocuments({ roundId: round._id, status: "failed" }),
          RoundOutcome.countDocuments({
            roundId: round._id,
            status: "pending",
          }),
        ]);
        return {
          ...round.toObject(),
          outcomeStats: { passed, failed, pending },
          isPublished: pending === 0 && passed + failed > 0,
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
 * POST /api/rounds
 * Admin only — add a round to an offer.
 * Body: { roundName, roundNumber, offerId }
 */
router.post("/", verifyToken, requireRole("ADMIN"), async (req, res) => {
  try {
    const { roundName, roundNumber, offerId } = req.body;

    const offer = await Offer.findById(offerId);
    if (!offer) return res.status(404).json({ message: "Offer not found" });
    if (offer.status === "closed") {
      return res
        .status(400)
        .json({ message: "Cannot add rounds to a closed offer" });
    }

    const round = new Round({ roundName, roundNumber, offerId });
    await round.save();
    res.status(201).json({ message: "Round created", round });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/rounds/:roundId/outcomes
 * Recruiter (own company) or Admin — see all outcomes for a round.
 * Each entry includes the student's basic info.
 */
router.get(
  "/:roundId/outcomes",
  verifyToken,
  requireRole("ADMIN", "RECRUITER"),
  async (req, res) => {
    try {
      const round = await Round.findById(req.params.roundId);
      if (!round) return res.status(404).json({ message: "Round not found" });

      // Recruiter scope check
      if (req.user.role === "RECRUITER") {
        const User = require("../models/User");
        const offer = await Offer.findById(round.offerId);
        const recruiter = await User.findById(req.user.id);
        if (
          !recruiter.companyId ||
          recruiter.companyId.toString() !== offer.companyId.toString()
        ) {
          return res.status(403).json({ message: "Forbidden" });
        }
      }

      const outcomes = await RoundOutcome.find({ roundId: round._id }).populate(
        {
          path: "applicationId",
          populate: [
            { path: "userId", select: "fullName email branch cgpa" },
            { path: "roleId", select: "roleName" },
          ],
        },
      );

      res.json(outcomes);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

/**
 * POST /api/rounds/:roundId/outcomes/publish
 * Recruiter (own company) — publish results for a round.
 * Creates or updates RoundOutcome records for ALL active applicants in the offer.
 *
 * Body: { results: [{ applicationId, status: "passed" | "failed" }] }
 *
 * Rules enforced:
 * - Offer must be open
 * - Previous rounds must all have had their results published (no pending)
 * - Only non-withdrawn applications are included
 */
router.post(
  "/:roundId/outcomes/publish",
  verifyToken,
  requireRole("RECRUITER"),
  requireApproved,
  async (req, res) => {
    try {
      const round = await Round.findById(req.params.roundId);
      if (!round) return res.status(404).json({ message: "Round not found" });

      const offer = await Offer.findById(round.offerId);
      if (!offer) return res.status(404).json({ message: "Offer not found" });
      if (offer.status === "closed") {
        return res.status(400).json({ message: "Offer is closed" });
      }

      // Recruiter scope check
      const User = require("../models/User");
      const recruiter = await User.findById(req.user.id);
      if (
        !recruiter.companyId ||
        recruiter.companyId.toString() !== offer.companyId.toString()
      ) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Ensure all prior rounds are finalized
      const priorRounds = await Round.find({
        offerId: offer._id,
        roundNumber: { $lt: round.roundNumber },
      });
      for (const pr of priorRounds) {
        const pendingPrior = await RoundOutcome.exists({
          roundId: pr._id,
          status: "pending",
        });
        // If no outcomes at all for a prior round, it's unpublished
        const priorCount = await RoundOutcome.countDocuments({
          roundId: pr._id,
        });
        if (priorCount === 0 || pendingPrior) {
          return res.status(400).json({
            message: `Round ${pr.roundNumber} (${pr.roundName}) results must be published before this round.`,
          });
        }
      }

      const { results } = req.body;
      if (!Array.isArray(results) || results.length === 0) {
        return res.status(400).json({ message: "results array is required" });
      }

      // Upsert outcomes
      const ops = results.map(({ applicationId, status }) => ({
        updateOne: {
          filter: { applicationId, roundId: round._id },
          update: { $set: { status } },
          upsert: true,
        },
      }));
      await RoundOutcome.bulkWrite(ops);

      res.json({ message: "Round results published" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

/**
 * GET /api/rounds/:roundId/eligible-applicants
 * Recruiter — get active applicants eligible to be evaluated in a specific round.
 *
 * For round 1 → all non-withdrawn applicants for the offer.
 * For round N → applicants who passed round N-1.
 */
router.get(
  "/:roundId/eligible-applicants",
  verifyToken,
  requireRole("RECRUITER", "ADMIN"),
  requireApproved,
  async (req, res) => {
    try {
      const round = await Round.findById(req.params.roundId);
      if (!round) return res.status(404).json({ message: "Round not found" });

      const offer = await Offer.findById(round.offerId);

      // Recruiter scope check
      if (req.user.role === "RECRUITER") {
        const User = require("../models/User");
        const recruiter = await User.findById(req.user.id);
        if (
          !recruiter.companyId ||
          recruiter.companyId.toString() !== offer.companyId.toString()
        ) {
          return res.status(403).json({ message: "Forbidden" });
        }
      }

      let applicationIds;

      if (round.roundNumber === 1) {
        // All active applications
        const apps = await Application.find({
          offerId: offer._id,
          status: "applied",
        });
        applicationIds = apps.map((a) => a._id);
      } else {
        // Find the previous round
        const prevRound = await Round.findOne({
          offerId: offer._id,
          roundNumber: round.roundNumber - 1,
        });
        if (!prevRound) {
          return res.status(400).json({ message: "Previous round not found" });
        }
        // Applicants who passed the previous round
        const passedOutcomes = await RoundOutcome.find({
          roundId: prevRound._id,
          status: "passed",
        });
        applicationIds = passedOutcomes.map((o) => o.applicationId);
      }

      const applicants = await Application.find({
        _id: { $in: applicationIds },
      })
        .populate("userId", "fullName email branch cgpa")
        .populate("roleId", "roleName");

      res.json(applicants);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

module.exports = router;
