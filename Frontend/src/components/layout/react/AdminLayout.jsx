import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from "../../common/react/Sidebar";
import ChatbotWidget from "../../../chatbot/react/ChatbotWidget";
import "../css/AdminLayout.css";

const AdminLayout = () => {
  return (
    <div
      className="admin-layout-s1" 
    >
      <Sidebar />

      <div
        className="admin-layout-s2" 
      >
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
