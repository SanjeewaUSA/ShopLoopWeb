import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaMobile, 
  FaUsers, 
  FaHeadset, 
  FaChartBar, 
  FaBars, 
  FaTimes,
  FaSignOutAlt,
  FaUser,
  FaCog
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
    { id: 'profile', label: 'Profile', icon: <FaUser />, path: '/dashboard/profile' },
    { id: 'settings', label: 'Settings', icon: <FaCog />, path: '/dashboard/settings' },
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
      case 'profile':
        return (
          <div className="dashboard-content">
            <h2>Profile</h2>
            <p>Manage your profile information and preferences.</p>
            {/* Add your profile content */}
          </div>
        );
      case 'settings':
        return (
          <div className="dashboard-content">
            <h2>Settings</h2>
            <p>Configure application settings and preferences.</p>
            {/* Add your settings content */}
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
          <div className="user-section">
            <div className="user-info">
              <span className="user-email">{user?.email || 'User'}</span>
            </div>
            <div className="header-actions">
              <button 
                className="header-btn logout-btn" 
                onClick={handleLogout}
                aria-label="Logout"
                title="Logout"
              >
                <FaSignOutAlt />
              </button>
            </div>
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
