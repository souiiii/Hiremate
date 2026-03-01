import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

const MainLayout = ({ user, onLogout }) => {
  return (
    <>
      <Navbar user={user} onLogout={onLogout} />
      <main
        className="container animate-fade-in"
        style={{ paddingBottom: "60px", paddingTop: "12px" }}
      >
        <Outlet />
      </main>
    </>
  );
};
export default MainLayout;
