import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Shield, Clock, Activity, Users, BookOpen, Settings, BarChart } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import FacultyPortal from './pages/FacultyPortal';
import Literature from './pages/Literature';
import Analytics from './pages/Analytics';
import SettingsPage from './pages/Settings';

function App() {
  const location = useLocation();

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar glass border-right">
        <div className="sidebar-brand">
          <Shield className="brand-icon" size={28} color="var(--accent-primary)" />
          <span className="brand-name">Neurothon<span className="glow-text text-accent">AI</span></span>
        </div>
        
        <div className="sidebar-links">
          <span className="nav-label">PORTALS</span>
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            <Activity size={18} /> Student Submission
          </Link>
          <Link to="/faculty" className={`nav-link ${location.pathname === '/faculty' ? 'active' : ''}`}>
            <Users size={18} /> Faculty Review
          </Link>
          <Link to="/history" className={`nav-link ${location.pathname === '/history' ? 'active' : ''}`}>
            <Clock size={18} /> Submission History
          </Link>

          <span className="nav-label mt-4">ARCHIVES</span>
          <Link to="/literature" className={`nav-link ${location.pathname === '/literature' ? 'active' : ''}`}>
            <BookOpen size={18} /> Novels Database
          </Link>
          
          <span className="nav-label mt-4">MANAGEMENT</span>
          <Link to="/analytics" className={`nav-link ${location.pathname === '/analytics' ? 'active' : ''}`}>
            <BarChart size={18} /> Analytics & Reports
          </Link>
          <Link to="/settings" className={`nav-link ${location.pathname === '/settings' ? 'active' : ''}`}>
            <Settings size={18} /> System Settings
          </Link>
        </div>
        
        <div className="sidebar-footer">
           <div className="system-status">
              <span className="status-dot online"></span>
              <span className="status-text">System Online</span>
           </div>
           <span className="human-tag">⚡ Academic Integrity</span>
        </div>
      </aside>

      <div className="main-wrapper">
        {/* Topbar */}
        <header className="topbar glass border-bottom">
          <div className="topbar-left">
             <h2 className="page-title">
                {location.pathname === '/faculty' ? 'Faculty Admin Portal' : 
                 location.pathname === '/literature' ? 'Literature & Novels Database' :
                 location.pathname === '/analytics' ? 'System Analytics' :
                 location.pathname === '/settings' ? 'System Settings' :
                 location.pathname === '/history' ? 'Submission History' :
                 'Student Submissions'}
             </h2>
          </div>
          <div className="topbar-right">
            <div className="user-profile">
               <div className="avatar">U</div>
               <span className="username">Academic User</span>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/history" element={<History />} />
            <Route path="/faculty" element={<FacultyPortal />} />
            <Route path="/literature" element={<Literature />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>

      <style>{`
        .app-container {
          display: grid;
          grid-template-columns: 260px 1fr;
          min-height: 100vh;
          background: var(--bg-primary);
        }

        /* Sidebar Styles */
        .sidebar {
          display: flex;
          flex-direction: column;
          padding: 1.5rem;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
          z-index: 100;
        }

        .border-right {
          border-right: 1px solid var(--border-color);
          border-radius: 0;
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.5rem;
          font-weight: 700;
          letter-spacing: -0.5px;
          margin-bottom: 2.5rem;
          padding-left: 0.5rem;
        }

        .text-accent {
          color: var(--accent-primary);
        }

        .sidebar-links {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }

        .nav-label {
          font-size: 0.75rem;
          color: var(--text-secondary);
          font-weight: 600;
          letter-spacing: 1px;
          margin-bottom: 0.5rem;
          padding-left: 1rem;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 500;
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          transition: all 0.2s ease;
        }

        .nav-link:hover:not(.disabled) {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.05);
        }

        .nav-link.active {
          color: var(--accent-primary);
          background: var(--accent-glow);
          border-left: 3px solid var(--accent-primary);
        }
        
        .disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .mt-4 {
          margin-top: 1rem;
        }

        .sidebar-footer {
          margin-top: auto;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }
        
        .system-status {
           display: flex;
           align-items: center;
           gap: 0.5rem;
           padding-left: 1rem;
        }
        
        .status-dot {
           width: 8px;
           height: 8px;
           border-radius: 50%;
        }
        
        .status-dot.online {
           background: var(--success);
           box-shadow: 0 0 8px var(--success);
        }
        
        .status-text {
           font-size: 0.85rem;
           color: var(--text-secondary);
           font-family: 'JetBrains Mono', monospace;
        }

        .human-tag {
          font-size: 0.8rem;
          color: var(--accent-primary);
          font-family: 'JetBrains Mono', monospace;
          background: var(--accent-glow);
          padding: 0.25rem 0.75rem;
          border-radius: 4px;
          text-align: center;
        }

        /* Main Wrapper */
        .main-wrapper {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        /* Topbar Styles */
        .topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 2rem;
          position: sticky;
          top: 0;
          z-index: 90;
          border-radius: 0;
          backdrop-filter: blur(12px);
        }
        
        .border-bottom {
           border-bottom: 1px solid var(--border-color);
        }
        
        .page-title {
           font-size: 1.25rem;
           font-weight: 600;
           color: var(--text-primary);
        }

        .user-profile {
           display: flex;
           align-items: center;
           gap: 0.75rem;
           background: rgba(255, 255, 255, 0.05);
           padding: 0.4rem 1rem 0.4rem 0.4rem;
           border-radius: 2rem;
           border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .avatar {
           width: 28px;
           height: 28px;
           border-radius: 50%;
           background: var(--accent-primary);
           color: white;
           display: flex;
           align-items: center;
           justify-content: center;
           font-weight: bold;
           font-size: 0.9rem;
        }
        
        .username {
           font-size: 0.9rem;
           font-weight: 500;
           color: var(--text-primary);
        }

        /* Main Content */
        .main-content {
          flex: 1;
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
        }

        @media (max-width: 1024px) {
          .app-container {
            grid-template-columns: 1fr;
          }
          .sidebar {
            display: none; /* In a real app, implement hamburger menu */
          }
        }
      `}</style>
    </div>
  );
}

export default App;
