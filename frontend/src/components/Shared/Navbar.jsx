import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, FolderGit2, Trophy, Users, LogOut, Menu, X, Upload, Bell, Settings, User, Award, BarChart3, Shield } from 'lucide-react';

const Navbar = () => {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleLogout = () => { // Handle logout
    logout();
    navigate('/login');
  };

  const isActive = (path) => { // Check if link is active (exact or starts with)
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const getNavLinks = () => { // Navigation links based on user role
    if (!user) return [];
    const links = [];
    if (hasRole('student')) { // Student links
      links.push(
        { path: '/dashboard', label: 'Dashboard', icon:  LayoutDashboard },
        { path: '/projects', label:  'Projects', icon: FolderGit2 },
        { path:  '/projects/upload', label: 'Upload', icon: Upload, highlight: true },
        { path: '/achievements', label: 'Achievements', icon: Trophy },
        { path: '/student/evaluations', label: 'Evaluations', icon: Award }
      );
    }
    if (hasRole('staff')) { // Teacher/Staff links
      links.push(
        { path: '/teacher/dashboard', label: 'Dashboard', icon:  LayoutDashboard },
        { path: '/teacher/students', label: 'Students', icon: Users },
        { path: '/teacher/evaluations', label: 'Evaluations', icon: Award },
        { path: '/teacher/analytics', label: 'Analytics', icon: BarChart3 }
      );
    }
    if (hasRole('admin')) { // Admin links
      links.push(
        { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/admin/users', label: 'Users', icon: Users },
        { path: '/admin/projects', label:  'Projects', icon: FolderGit2 }
      );
    }
    return links;
  };

  const navLinks = getNavLinks();
  const getRoleBadgeColor = () => { // Role badge colors
    const colors = { student: 'bg-blue-100 text-blue-700', staff: 'bg-purple-100 text-purple-700', admin: 'bg-red-100 text-red-700' };
    return colors[user?. role] || 'bg-gray-100 text-gray-700';
  };

  if (!user) return null;

  return (
    <nav className="bg-white shadow-md sticky top-0 z-40 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8"> {/* Logo & Brand */}
            <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <div className="hidden sm:block">
                <span className="text-xl font-bold text-gray-800 block leading-tight">CI/CD Platform</span>
                <span className="text-xs text-gray-500">Deploy with Confidence</span>
              </div>
            </Link>
            <div className="hidden lg:flex items-center gap-1"> {/* Desktop Navigation */}
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link key={link.path} to={link.path} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${active ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'} ${link.highlight ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700' :  ''}`}>
                    <Icon size={18} />
                    <span className="text-sm">{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3"> {/* Desktop User Menu */}
            <button className="p-2 rounded-lg text-gray-600 hover: bg-gray-100 transition-colors relative"> {/* Notifications (placeholder) */}
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="relative"> {/* User Profile Dropdown */}
              <button onClick={() => setProfileMenuOpen(!profileMenuOpen)} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">{user.name?. charAt(0).toUpperCase()}</div>
                <div className="text-left hidden lg:block">
                  <p className="text-sm font-medium text-gray-800 leading-tight">{user.name}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${getRoleBadgeColor()}`}>{user.role}</span>
                </div>
              </button>
              {profileMenuOpen && ( // Dropdown Menu
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2 animate-fade-in">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <Link to="/profile" onClick={() => setProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover: bg-gray-100">
                    <User size={16} />
                    Profile
                  </Link>
                  <Link to="/settings" onClick={() => setProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover: bg-gray-100">
                    <Settings size={16} />
                    Settings
                  </Link>
                  {hasRole('student') && (
                    <Link to="/achievements" onClick={() => setProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover: bg-gray-100">
                      <Award size={16} />
                      My Achievements
                    </Link>
                  )}
                  <hr className="my-2" />
                  <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left">
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="md:hidden"> {/* Mobile Menu Button */}
            <button onClick={() => setMobileMenuOpen(! mobileMenuOpen)} className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors">
              {mobileMenuOpen ?  <X size={24} /> :  <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && ( // Mobile Menu
        <div className="md: hidden bg-white border-t border-gray-200 shadow-lg">
          <div className="px-4 py-4 space-y-2">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-200 mb-3"> {/* User Info Mobile */}
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">{user.name?.charAt(0).toUpperCase()}</div>
              <div>
                <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
                <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium capitalize mt-1 ${getRoleBadgeColor()}`}>{user.role}</span>
              </div>
            </div>
            {navLinks.map((link) => { // Nav Links Mobile
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link key={link.path} to={link.path} onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${active ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-100'} ${link.highlight ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : ''}`}>
                  <Icon size={20} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <hr className="my-3" />
            <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100">
              <User size={20} />
              Profile
            </Link>
            <Link to="/settings" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100">
              <Settings size={20} />
              Settings
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 w-full text-left font-medium mt-2">
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;