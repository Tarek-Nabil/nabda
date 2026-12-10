// Nabda Hospital Portal Layout
import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { HospitalSidebar } from "../modules/hospital/components/HospitalSidebar";
import { HospitalHeader } from "../modules/hospital/components/HospitalHeader";
import "../styles/admin.css";

export function HospitalLayout({ title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="nb-layout-wrapper">
      <HospitalSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="nb-main-content">
        <HospitalHeader onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} title={title} />
        <main className="nb-page-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
