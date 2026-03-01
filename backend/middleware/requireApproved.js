/**
 * Ensures a RECRUITER is approved before accessing guarded routes.
 * Admins and Students always pass through (their approved field is always true).
 */
const requireApproved = (req, res, next) => {
  const { role, approved } = req.user;

  if (role === "RECRUITER" && approved !== true) {
    return res.status(403).json({
      message:
        approved === "denied"
          ? "Your recruiter account has been denied."
          : "Your recruiter account is pending approval.",
    });
  }
  next();
};

module.exports = requireApproved;
