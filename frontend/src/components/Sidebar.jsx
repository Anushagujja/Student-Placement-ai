import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Sparkles,
  FileSpreadsheet,
  FileCheck,
  TrendingUp,
  Map,
  BookOpen,
  Briefcase,
  History,
  User,
  Settings,
  Building2,
  Bookmark
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  
  if (!user) return null;

  const studentLinks = [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/profile', label: 'Student Profile', icon: User },
    { to: '/student/predict', label: 'Predict Placement', icon: Sparkles },
    { to: '/student/resume', label: 'Resume Analyzer', icon: FileCheck },
    { to: '/student/skill-gap', label: 'Skill Gap Analysis', icon: TrendingUp },
    { to: '/student/roadmap', label: 'Career Roadmap', icon: Map },
    { to: '/student/interview', label: 'Interview Prep', icon: BookOpen },
    { to: '/student/eligibility', label: 'Company Eligibility', icon: Briefcase },
    { to: '/student/history', label: 'Prediction History', icon: History }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/predictions', label: 'Manage Predictions', icon: FileSpreadsheet },
    { to: '/admin/companies', label: 'Manage Companies', icon: Building2 },
    { to: '/admin/courses', label: 'Manage Courses', icon: Bookmark }
  ];

  const activeClassName = "flex items-center space-x-3 px-4 py-3 bg-primary text-white rounded-xl font-medium text-sm transition-all shadow-premium";
  const inactiveClassName = "flex items-center space-x-3 px-4 py-3 text-slate-650 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-primary rounded-xl font-medium text-sm transition-all";

  const links = user.role === 'admin' ? adminLinks : studentLinks;

  return (
    <>
      {/* Mobile Sidebar overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800 z-50 flex flex-col transform transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg shadow-premium">
              P
            </div>
            <span className="font-bold text-slate-800 dark:text-white text-base">Placement AI</span>
          </div>
        </div>

        {/* User Info Capsule */}
        <div className="p-4 mx-4 my-3 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Logged In As</p>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-250 truncate mt-0.5">{user.name}</p>
          <span className="inline-block px-1.5 py-0.2 mt-1 bg-primary-light text-primary text-[8px] font-bold rounded uppercase">
            {user.role}
          </span>
        </div>

        {/* Links Navigation */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) => (isActive ? activeClassName : inactiveClassName)}
            >
              <link.icon size={18} />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200/60 dark:border-slate-800 text-center text-[10px] text-slate-400">
          Placement AI © 2026
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
