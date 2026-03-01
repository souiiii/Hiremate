const express = require("express");
const router = express.Router();
const Role = require("../models/Role");
const Offer = require("../models/Offer");
const verifyToken = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

/**
 * GET /api/roles/offer/:offerId
 * Roles for a specific offer. Any authenticated user can view.
 */
router.get("/offer/:offerId", verifyToken, async (req, res) => {
  try {
    const roles = await Role.find({ offerId: req.params.offerId });
    res.json(roles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/roles
 * Admin only — add a role to an offer.
 * Body: { roleName, offerId }
 */
router.post("/", verifyToken, requireRole("ADMIN"), async (req, res) => {
  try {
    const { roleName, offerId } = req.body;

    const offer = await Offer.findById(offerId);
    if (!offer) return res.status(404).json({ message: "Offer not found" });
    if (offer.status === "closed") {
      return res
        .status(400)
        .json({ message: "Cannot add role to a closed offer" });
    }

    const role = new Role({ roleName, offerId });
    await role.save();
    res.status(201).json({ message: "Role created", role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/roles/:id
 * Admin only — delete a role (only if offer is still open and no applications reference it).
 */
router.delete("/:id", verifyToken, requireRole("ADMIN"), async (req, res) => {
  try {
    const Application = require("../models/Application");
    const role = await Role.findById(req.params.id);
    if (!role) return res.status(404).json({ message: "Role not found" });

    const offer = await Offer.findById(role.offerId);
    if (offer && offer.status === "closed") {
      return res
        .status(400)
        .json({ message: "Cannot delete role from a closed offer" });
    }

    const hasApplications = await Application.exists({ roleId: role._id });
    if (hasApplications) {
      return res
        .status(400)
        .json({ message: "Cannot delete a role that has applications" });
    }

    await Role.findByIdAndDelete(req.params.id);
    res.json({ message: "Role deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
