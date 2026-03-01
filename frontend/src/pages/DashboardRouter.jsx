import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import StudentDashboard from "./student/StudentDashboard";
import RecruiterDashboard from "./recruiter/RecruiterDashboard";
import AdminDashboard from "./admin/AdminDashboard";

const DashboardRouter = ({ user }) => {
  if (user.role === "STUDENT") {
    return (
      <Routes>
        <Route path="/" element={<StudentDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (user.role === "RECRUITER") {
    return (
      <Routes>
        <Route path="/" element={<RecruiterDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (user.role === "ADMIN") {
    return (
      <Routes>
        <Route path="/" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return <Navigate to="/login" replace />;
};

export default DashboardRouter;
