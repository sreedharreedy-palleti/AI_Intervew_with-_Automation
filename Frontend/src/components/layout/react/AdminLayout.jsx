import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import Sidebar from "../../common/react/Sidebar";
import { Bell, Sparkles } from 'lucide-react';
import ChatbotWidget from "../../../chatbot/react/ChatbotWidget";
import "../css/AdminLayout.css";

const AdminLayout = () => {
  const location = useLocation();

  const getPageTitle = () => {
    if (location.pathname.includes('/admin/reports')) return 'AI Evaluation & Performance Reports';
    if (location.pathname.includes('/admin/enrollments')) return 'Course Enrollments & Shortlisting';
    if (location.pathname.includes('/admin/courses')) return 'Course & Roster Management';
    if (location.pathname.includes('/admin/users')) return 'Candidate & User Administration';
    if (location.pathname.includes('/admin/app-downloads')) return 'Windows Desktop App Downloads';
    return 'Executive Admin Dashboard';
  };

  return (
    <div
      className="admin-layout-s1" 
    >
      <Sidebar />

      <div
        className="admin-layout-s2" 
      >
        {/* Top Header Bar */}
        <header
          className="admin-layout-s3" 
        >
          <div>
            <h1 className="admin-layout-s4" >{getPageTitle()}</h1>
            <p className="admin-layout-s5" >
              Backend API Live Interface & Real-time Management
            </p>
          </div>

          <div className="admin-layout-s6" >
            <div
              className="admin-layout-s7" 
            >
              <span
                className="admin-layout-s8" 
              />
              <span>FastAPI Connected</span>
            </div>
          </div>
        </header>

        {/* Content body */}
        <main className="admin-layout-s9" >
          <Outlet />
        </main>
      </div>

      {/* HirePulse Platform AI Chatbot Widget - Placed at root layout level for full-screen dragging */}
      <ChatbotWidget />
    </div>
  );
};

export default AdminLayout;
