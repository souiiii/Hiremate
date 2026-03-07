const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Signup Route
router.post("/signup", async (req, res) => {
  try {
    const { fullName, email, password, role, branch, cgpa, pendingCompany } =
      req.body;

    // Admins cannot sign up via this endpoint
    if (role === "ADMIN") {
      return res.status(403).json({ message: "Admin signup is not allowed" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userData = {
      fullName,
      email,
      password: hashedPassword,
      role,
    };

    if (role === "STUDENT") {
      userData.branch = branch;
      userData.cgpa = cgpa;
      userData.approved = true;
    } else if (role === "RECRUITER") {
      userData.approved = "pending";
      if (pendingCompany) {
        userData.pendingCompany = pendingCompany;
      }
    }

    const newUser = new User(userData);
    await newUser.save();

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        email: newUser.email,
        role: newUser.role,
        approved: newUser.approved,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

// Login Route
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    const user = await User.findOne({ email, role });
    if (!user) {
      return res
        .status(400)
        .json({ message: "Invalid credentials or role mismatch" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const payload = {
      user: {
        id: user._id,
        role: user.role,
        approved: user.approved,
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "5h" },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: user._id,
            name: user.fullName,
            email: user.email,
            role: user.role,
            approved: user.approved,
            companyId: user.companyId,
          },
        });
      },
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

// Me Route — returns current user info from JWT
const verifyToken = require("../middleware/auth");
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("companyId", "name companyType")
      .populate("placedCompanyId", "name")
      .populate("placedOfferId", "DriveName");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
