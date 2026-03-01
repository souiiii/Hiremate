import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Student
import StudentDashboard from "./student/StudentDashboard";
import UpcomingOffers from "./student/UpcomingOffers";
import OfferDetailStudent from "./student/OfferDetail";
import PastPlacementsStudent from "./student/PastPlacements";

// Recruiter
import RecruiterDashboard from "./recruiter/RecruiterDashboard";
import RecruiterOfferDetail from "./recruiter/OfferDetail";
import RoundManage from "./recruiter/RoundManage";
import PastPlacementsRecruiter from "./recruiter/PastPlacements";
import ApprovalPending from "./recruiter/ApprovalPending";

// Admin
import AdminDashboard from "./admin/AdminDashboard";
import AdminOfferDetail from "./admin/OfferDetail";
import CreateOffer from "./admin/CreateOffer";
import EditOffer from "./admin/EditOffer";
import ApproveRecruiters from "./admin/ApproveRecruiters";
import PlacementStats from "./admin/PlacementStats";
import PastPlacementsAdmin from "./admin/PastPlacements";

const DashboardRouter = () => {
  const { user } = useAuth();

  if (user.role === "STUDENT") {
    return (
      <Routes>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/offers" element={<UpcomingOffers />} />
        <Route
          path="/student/offers/:offerId"
          element={<OfferDetailStudent />}
        />
        <Route
          path="/student/dashboard/:offerId"
          element={<OfferDetailStudent />}
        />
        <Route
          path="/student/past-placements"
          element={<PastPlacementsStudent />}
        />
        <Route path="*" element={<Navigate to="/student" replace />} />
      </Routes>
    );
  }

  if (user.role === "RECRUITER") {
    // Unapproved recruiter guard
    if (user.approved !== true) {
      return <ApprovalPending approved={user.approved} />;
    }
    return (
      <Routes>
        <Route path="/recruiter" element={<RecruiterDashboard />} />
        <Route
          path="/recruiter/offer/:offerId"
          element={<RecruiterOfferDetail />}
        />
        <Route
          path="/recruiter/offer/:offerId/round/:roundId"
          element={<RoundManage />}
        />
        <Route
          path="/recruiter/past-placements"
          element={<PastPlacementsRecruiter />}
        />
        <Route path="*" element={<Navigate to="/recruiter" replace />} />
      </Routes>
    );
  }

  if (user.role === "ADMIN") {
    return (
      <Routes>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/offer/:offerId" element={<AdminOfferDetail />} />
        <Route path="/admin/create-offer" element={<CreateOffer />} />
        <Route path="/admin/edit-offer/:offerId" element={<EditOffer />} />
        <Route path="/admin/recruiters" element={<ApproveRecruiters />} />
        <Route path="/admin/stats" element={<PlacementStats />} />
        <Route
          path="/admin/past-placements"
          element={<PastPlacementsAdmin />}
        />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    );
  }

  return <Navigate to="/login" replace />;
};

export default DashboardRouter;
