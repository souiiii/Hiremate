const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const User = require("../models/User");
const Company = require("../models/Company");
const Offer = require("../models/Offer");
const Role = require("../models/Role");
const Round = require("../models/Round");
const Application = require("../models/Application");
const verifyToken = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

// All admin routes require authentication + ADMIN role
router.use(verifyToken, requireRole("ADMIN"));

// ─────────────────────────────────────────────
// RECRUITER MANAGEMENT
// ─────────────────────────────────────────────

/**
 * GET /api/admin/recruiters
 * List all recruiter accounts with their approval status.
 */
router.get("/recruiters", async (req, res) => {
  try {
    const recruiters = await User.find({ role: "RECRUITER" })
      .select("-password")
      .populate("companyId", "name officialemail companyType");
    res.json(recruiters);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PATCH /api/admin/recruiters/:id/approve
 * Body: { approved: true | "denied" }
 * Approve or deny a recruiter account. Also links recruiter to companyId if provided.
 */
router.patch("/recruiters/:id/approve", async (req, res) => {
  try {
    const { approved } = req.body;

    if (approved !== true && approved !== "denied") {
      return res
        .status(400)
        .json({ message: "approved must be true or 'denied'" });
    }

    const recruiter = await User.findOne({
      _id: req.params.id,
      role: "RECRUITER",
    });
    if (!recruiter) {
      return res.status(404).json({ message: "Recruiter not found" });
    }

    if (approved === true) {
      // Auto-map or create company if pendingCompany exists
      if (recruiter.pendingCompany && recruiter.pendingCompany.name) {
        let company = await Company.findOne({
          $or: [
            { officialemail: recruiter.pendingCompany.officialemail },
            {
              name: {
                $regex: new RegExp(
                  "^" + recruiter.pendingCompany.name + "$",
                  "i",
                ),
              },
            },
          ],
        });

        if (!company) {
          company = new Company({
            name: recruiter.pendingCompany.name,
            officialemail: recruiter.pendingCompany.officialemail,
            companyDesc: recruiter.pendingCompany.companyDesc || "",
            companyType: recruiter.pendingCompany.companyType || "Product",
          });
          await company.save();
        }
        recruiter.companyId = company._id;
      } else if (!recruiter.companyId) {
        return res
          .status(400)
          .json({ message: "Recruiter has no company details to link." });
      }
      recruiter.approved = true;
    } else {
      recruiter.approved = "denied";
    }

    await recruiter.save();

    res.json({ message: "Recruiter updated", recruiter });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ─────────────────────────────────────────────
// COMPANY MANAGEMENT
// ─────────────────────────────────────────────

/**
 * GET /api/admin/companies
 */
router.get("/companies", async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json(companies);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/admin/companies
 * Body: { name, officialemail, companyDesc, companyType }
 */
router.post("/companies", async (req, res) => {
  try {
    const { name, officialemail, companyDesc, companyType } = req.body;
    const company = new Company({
      name,
      officialemail,
      companyDesc,
      companyType,
    });
    await company.save();
    res.status(201).json({ message: "Company created", company });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(400)
        .json({ message: "Company name or email already exists" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PATCH /api/admin/companies/:id
 */
router.patch("/companies/:id", async (req, res) => {
  try {
    const { name, officialemail, companyDesc, companyType } = req.body;
    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { name, officialemail, companyDesc, companyType },
      { new: true, runValidators: true },
    );
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json({ message: "Company updated", company });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/admin/companies/:id
 * Deletes a company only if it has no offers.
 */
router.delete("/companies/:id", async (req, res) => {
  try {
    const hasOffers = await Offer.exists({ companyId: req.params.id });
    if (hasOffers) {
      return res
        .status(400)
        .json({ message: "Cannot delete company with existing offers" });
    }
    await Company.findByIdAndDelete(req.params.id);
    res.json({ message: "Company deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ─────────────────────────────────────────────
// OFFER MANAGEMENT
// ─────────────────────────────────────────────

/**
 * GET /api/admin/offers
 * All offers with company info, roles, and round count.
 */
router.get("/offers", async (req, res) => {
  try {
    const offers = await Offer.find()
      .sort({ createdAt: -1 })
      .populate("companyId", "name companyType officialemail");

    // Enrich with role and round counts
    const enriched = await Promise.all(
      offers.map(async (offer) => {
        const [roleCount, roundCount] = await Promise.all([
          Role.countDocuments({ offerId: offer._id }),
          Round.countDocuments({ offerId: offer._id }),
        ]);
        return { ...offer.toObject(), roleCount, roundCount };
      }),
    );
    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/admin/offers/:id
 * Full detail of one offer including roles and rounds.
 */
router.get("/offers/:id", async (req, res) => {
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

    res.json({ ...offer.toObject(), roles, rounds });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/admin/offers
 * Creates an offer along with its roles and rounds in one shot.
 * Body: { DriveName, offerDesc, companyId, cgpaReq, deadline, roles: [{ roleName }], rounds: [{ roundName, roundNumber }] }
 */
router.post("/offers", async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const {
      DriveName,
      offerDesc,
      companyId,
      cgpaReq,
      deadline,
      roles,
      rounds,
    } = req.body;

    // Validate company
    const company = await Company.findById(companyId).session(session);
    if (!company) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Company not found" });
    }

    // Create offer
    const [offer] = await Offer.create(
      [{ DriveName, offerDesc, companyId, cgpaReq, deadline }],
      { session },
    );

    // Create roles
    let createdRoles = [];
    if (Array.isArray(roles) && roles.length > 0) {
      createdRoles = await Role.create(
        roles.map((r) => ({ roleName: r.roleName, offerId: offer._id })),
        { session },
      );
    }

    // Create rounds
    let createdRounds = [];
    if (Array.isArray(rounds) && rounds.length > 0) {
      createdRounds = await Round.create(
        rounds.map((r) => ({
          roundName: r.roundName,
          roundNumber: r.roundNumber,
          offerId: offer._id,
        })),
        { session },
      );
    }

    await session.commitTransaction();
    res.status(201).json({
      message: "Offer created",
      offer,
      roles: createdRoles,
      rounds: createdRounds,
    });
  } catch (err) {
    await session.abortTransaction();
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    session.endSession();
  }
});

/**
 * PATCH /api/admin/offers/:id
 * Update offer metadata only (not roles/rounds — those have dedicated endpoints).
 * Cannot edit a closed offer.
 */
router.patch("/offers/:id", async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: "Offer not found" });
    if (offer.status === "closed") {
      return res.status(400).json({ message: "Cannot edit a closed offer" });
    }

    const { DriveName, offerDesc, cgpaReq, deadline } = req.body;
    Object.assign(offer, { DriveName, offerDesc, cgpaReq, deadline });
    await offer.save();
    res.json({ message: "Offer updated", offer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ─────────────────────────────────────────────
// PLACEMENT STATISTICS (current year)
// ─────────────────────────────────────────────

/**
 * GET /api/admin/stats
 * Current academic year summary.
 */
router.get("/stats", async (req, res) => {
  try {
    const now = new Date();
    // Academic year: Aug 1 of current or previous calendar year
    const yearStart = new Date(
      now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1,
      7,
      1,
    );

    const [totalOffers, closedOffers, totalApplications, placedStudents] =
      await Promise.all([
        Offer.countDocuments({ createdAt: { $gte: yearStart } }),
        Offer.countDocuments({
          createdAt: { $gte: yearStart },
          status: "closed",
        }),
        Application.countDocuments({ createdAt: { $gte: yearStart } }),
        User.countDocuments({
          role: "STUDENT",
          placedOfferId: { $exists: true, $ne: null },
        }),
      ]);

    res.json({
      academicYearStart: yearStart,
      totalOffers,
      closedOffers,
      openOffers: totalOffers - closedOffers,
      totalApplications,
      placedStudents,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
