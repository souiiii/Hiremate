const express = require("express");
const router = express.Router();
const Company = require("../models/Company");
const verifyToken = require("../middleware/auth");

/**
 * GET /api/companies
 * Shared endpoint — any authenticated user can list companies.
 * Used by admin/recruiter dropdowns.
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const companies = await Company.find()
      .select("name officialemail companyType companyDesc")
      .sort({ name: 1 });
    res.json(companies);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/companies/:id
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json(company);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
