const express = require("express");
const router = express.Router();
const Offer = require("../models/Offer");
const Role = require("../models/Role");
const Round = require("../models/Round");
const Application = require("../models/Application");
const RoundOutcome = require("../models/RoundOutcome");
const User = require("../models/User");
const verifyToken = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

/**
 * GET /api/offers/eligible
 * STUDENT — returns all open offers the logged-in student is eligible for.
 * Excludes offers where the student is already placed.
 * Excludes offers where the student already has an active application.
 * If a student is placed (placedOfferId exists), returns empty list.
 */
router.get(
  "/eligible",
  verifyToken,
  requireRole("STUDENT"),
  async (req, res) => {
    try {
      const student = await User.findById(req.user.id);

      // Placed students cannot see upcoming offers
      if (student.placedOfferId) {
        return res.json([]);
      }

      // Offers the student already applied to
      const myApps = await Application.find({
        userId: student._id,
        status: "applied",
      }).select("offerId");
      const appliedOfferIds = myApps.map((a) => a.offerId.toString());

      // Open offers with matching branch eligibility and CGPA
      const openOffers = await Offer.find({ status: "open" }).populate(
        "companyId",
        "name companyType officialemail",
      );

      const eligible = openOffers.filter((offer) => {
        // Check deadline hasn't passed
        if (new Date() > new Date(offer.deadline)) return false;

        // Find branch-specific rule
        const rule = offer.cgpaReq.find((r) => r.branch === student.branch);
        if (!rule) return false; // branch not in eligibility list
        if (student.cgpa < rule.cgpa) return false; // CGPA too low

        return true;
      });

      // Enrich with applied flag
      const enriched = await Promise.all(
        eligible.map(async (offer) => {
          const roles = await Role.find({ offerId: offer._id });
          const existingApp = await Application.findOne({
            offerId: offer._id,
            userId: student._id,
          });
          return {
            ...offer.toObject(),
            roles,
            alreadyApplied: !!existingApp,
            appliedRoleId: existingApp ? existingApp.roleId : null,
            applicationId: existingApp ? existingApp._id : null,
          };
        }),
      );

      res.json(enriched);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

/**
 * GET /api/offers/:id
 * Public offer detail (for authenticated users).
 * Includes company info, roles, rounds, and student's application status.
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id).populate(
      "companyId",
      "name companyType officialemail companyDesc",
    );
    if (!offer) return res.status(404).json({ message: "Offer not found" });

    const [roles, rounds] = await Promise.all([
      Role.find({ offerId: offer._id }),
      Round.find({ offerId: offer._id }).sort({ roundNumber: 1 }),
    ]);

    let studentApp = null;
    if (req.user.role === "STUDENT") {
      studentApp = await Application.findOne({
        offerId: offer._id,
        userId: req.user.id,
      }).populate("roleId", "roleName");

      if (studentApp) {
        // Attach per-round outcomes for this student
        const outcomes = await RoundOutcome.find({
          applicationId: studentApp._id,
        }).populate("roundId", "roundName roundNumber");
        studentApp = { ...studentApp.toObject(), roundOutcomes: outcomes };
      }
    }

    res.json({
      ...offer.toObject(),
      roles,
      rounds,
      studentApplication: studentApp,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/offers/:id/apply
 * STUDENT — apply to an offer with a chosen role.
 * Body: { roleId }
 * Rules enforced:
 * - Offer must be open and before deadline
 * - Student must be eligible (branch + cgpa)
 * - No duplicate application allowed (unique index handles DB level too)
 * - Placed students cannot apply
 */
router.post(
  "/:id/apply",
  verifyToken,
  requireRole("STUDENT"),
  async (req, res) => {
    try {
      const { roleId } = req.body;

      const student = await User.findById(req.user.id);

      // Placed students cannot apply
      if (student.placedOfferId) {
        return res.status(403).json({
          message:
            "You have already been placed and cannot apply to more offers.",
        });
      }

      const offer = await Offer.findById(req.params.id);
      if (!offer) return res.status(404).json({ message: "Offer not found" });
      if (offer.status === "closed") {
        return res.status(400).json({ message: "Offer is closed" });
      }
      if (new Date() > new Date(offer.deadline)) {
        return res
          .status(400)
          .json({ message: "Application deadline has passed" });
      }

      // Eligibility check
      const rule = offer.cgpaReq.find((r) => r.branch === student.branch);
      if (!rule) {
        return res
          .status(403)
          .json({ message: "Your branch is not eligible for this offer" });
      }
      if (student.cgpa < rule.cgpa) {
        return res.status(403).json({
          message: `Minimum CGPA of ${rule.cgpa} required for ${student.branch}`,
        });
      }

      // Validate role belongs to offer
      const role = await Role.findOne({ _id: roleId, offerId: offer._id });
      if (!role) {
        return res
          .status(400)
          .json({ message: "Role not valid for this offer" });
      }

      // Create application (unique index prevents duplicate)
      const application = new Application({
        offerId: offer._id,
        userId: student._id,
        roleId: role._id,
        status: "applied",
      });
      await application.save();

      res.status(201).json({
        message: "Application submitted successfully",
        application,
      });
    } catch (err) {
      if (err.code === 11000) {
        return res
          .status(400)
          .json({ message: "You have already applied to this offer" });
      }
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

/**
 * PATCH /api/offers/:id/withdraw
 * STUDENT — withdraw application before placement.
 * This sets status to "withdrawn" and removes the offer from their dashboard.
 */
router.patch(
  "/:id/withdraw",
  verifyToken,
  requireRole("STUDENT"),
  async (req, res) => {
    try {
      const application = await Application.findOne({
        offerId: req.params.id,
        userId: req.user.id,
      });

      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      if (application.status === "withdrawn") {
        return res.status(400).json({ message: "Already withdrawn" });
      }

      // Cannot withdraw if the offer is closed (placed)
      const offer = await Offer.findById(req.params.id);
      if (offer && offer.status === "closed") {
        return res.status(400).json({
          message: "Cannot withdraw from a closed offer (drive completed)",
        });
      }

      application.status = "withdrawn";
      await application.save();

      res.json({ message: "Application withdrawn successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

/**
 * GET /api/offers/recruiter
 * RECRUITER — active offers for their company.
 */
router.get(
  "/recruiter",
  verifyToken,
  requireRole("RECRUITER"),
  async (req, res) => {
    try {
      const recruiter = await User.findById(req.user.id);
      if (!recruiter.companyId) {
        return res.json([]);
      }

      // Find open offers for this company
      const offers = await Offer.find({
        companyId: recruiter.companyId,
        status: "open",
      }).sort({ createdAt: -1 });

      const enriched = await Promise.all(
        offers.map(async (offer) => {
          const [roles, rounds, applications] = await Promise.all([
            Role.countDocuments({ offerId: offer._id }),
            Round.find({ offerId: offer._id })
              .sort({ roundNumber: -1 })
              .limit(1),
            Application.countDocuments({
              offerId: offer._id,
              status: "applied",
            }),
          ]);

          return {
            ...offer.toObject(),
            rolesCount: roles,
            currentRound: rounds.length > 0 ? rounds[0] : null,
            totalApplicants: applications,
          };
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
