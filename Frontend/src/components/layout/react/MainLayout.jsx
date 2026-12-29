import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import Navbar from "../../common/react/Navbar";
import { Sparkles, Heart } from 'lucide-react';
import ChatbotWidget from "../../../chatbot/react/ChatbotWidget";
import "../css/MainLayout.css";

const MainLayout = () => {
  return (
    <div className="main-layout-s1" >
      <Navbar />

      <main className="main-layout-s2" >
        <Outlet />
      </main>

      <footer
        className="main-layout-s3" 
      >
        <div
          className="app-container main-layout-s4"
         
        >
          <div className="main-layout-s5" >
            <div
              className="main-layout-s6" 
            >
              <Sparkles size={16} color="#ffffff" />
            </div>
            <span className="main-layout-s7" >HirePulse AI Platform</span>
          </div>

          <p className="main-layout-s8" >
            Empowering talent with Gemini AI ATS intelligent matching & automated assessment.
          </p>

          <div className="main-layout-s9" >
            <Link to="/courses" className="main-layout-s10" >Courses</Link>
          </div>
        </div>
      </footer>

      {/* HirePulse Platform AI Chatbot Widget */}
      <ChatbotWidget />
    </div>
  );
};

export default MainLayout;
