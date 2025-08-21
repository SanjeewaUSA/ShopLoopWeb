import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaMobile, 
  FaUsers, 
  FaHeadset, 
  FaChartBar, 
  FaUser, 
  FaCog, 
  FaBars, 
  FaTimes,
  FaSignOutAlt
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import MobileApps from '../components/MobileApps';
import './Dashboard.css';

const Dashboard = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleMenuClick = (menu) => {
    setActiveMenu(menu);
    setSidebarOpen(false); // Close sidebar on mobile after menu selection
  };

  const menuItems = [
    { id: 'mobile-apps', label: 'My Mobile Apps---', icon: <FaMobile />, path: '/dashboard/mobile-apps' },
    { id: 'users', label: 'Users', icon: <FaUsers />, path: '/dashboard/users' },
    { id: 'support', label: 'Support', icon: <FaHeadset />, path: '/dashboard/support' },
    { id: 'reports', label: 'Reports', icon: <FaChartBar />, path: '/dashboard/reports' },
  ];

  const renderContent = () => {
    switch (activeMenu) {
      case 'mobile-apps':
        return <MobileApps />;
      case 'users':
        return (
          <div className="dashboard-content">
            <h2>Users</h2>
            <p>Manage user accounts and permissions.</p>
            {/* Add your users content */}
          </div>
        );
      case 'support':
        return (
          <div className="dashboard-content">
            <h2>Support</h2>
            <p>Get help and support for your applications.</p>
            {/* Add your support content */}
          </div>
        );
      case 'reports':
        return (
          <div className="dashboard-content">
            <h2>Reports</h2>
            <p>View analytics and generate reports.</p>
            {/* Add your reports content */}
          </div>
        );
      default:
        return (
          <div className="dashboard-content">
            <h2>Welcome to ShopLoop Dashboard</h2>
            <p>Select a menu item from the sidebar to get started.</p>
            {/* Content placeholder - will be added later */}
          </div>
        );
    }
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <button 
            className="mobile-menu-toggle"
            onClick={toggleSidebar}
            aria-label="Toggle menu"
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
          <div className="logo-section">
            <div className="logo">
              <FaMobile />
            </div>
            <h1 className="header-title">One Click to Mobile Success</h1>
          </div>
        </div>
        
        <div className="header-right">
          <div className="user-info">
            <span className="user-email">{user?.email || 'User'}</span>
            <span className="user-role">{user?.role || 'USER'}</span>
          </div>
          <div className="header-actions">
            <button className="header-btn" aria-label="Profile">
              <FaUser />
            </button>
            <button className="header-btn" aria-label="Settings">
              <FaCog />
            </button>
            <button 
              className="header-btn logout-btn" 
              onClick={handleLogout}
              aria-label="Logout"
            >
              <FaSignOutAlt />
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <nav className="sidebar-nav">
          <ul className="nav-menu">
            {menuItems.map((item) => (
              <li key={item.id} className="nav-item">
                <button
                  className={`nav-link ${activeMenu === item.id ? 'active' : ''}`}
                  onClick={() => handleMenuClick(item.id)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {renderContent()}
      </main>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="mobile-overlay" onClick={toggleSidebar}></div>
      )}
    </div>
  );
};

export default Dashboard;
