// Nabda Super Admin Layout
import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { AdminSidebar } from "../modules/admin/components/AdminSidebar";
import { AdminHeader } from "../modules/admin/components/AdminHeader";
import "../styles/admin.css";

export function AdminLayout({ title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="nb-layout-wrapper">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="nb-main-content">
        <AdminHeader onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} title={title} />
        <main className="nb-page-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
