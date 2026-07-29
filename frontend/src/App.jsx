import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Import components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Chatbot from './components/Chatbot';

// Import pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// Student pages
import StudentDashboard from './pages/StudentDashboard';
import Profile from './pages/Profile';
import PredictionForm from './pages/PredictionForm';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import SkillGap from './pages/SkillGap';
import Roadmap from './pages/Roadmap';
import InterviewPrep from './pages/InterviewPrep';
import CompanyEligibility from './pages/CompanyEligibility';
import PredictionHistory from './pages/PredictionHistory';

// Admin pages
import AdminDashboard from './pages/AdminDashboard';
import AdminPredictions from './pages/AdminPredictions';

// Protection Wrapper for Routes
const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <span className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect based on actual role
    return user.role === 'admin' 
      ? <Navigate to="/admin/dashboard" replace /> 
      : <Navigate to="/student/dashboard" replace />;
  }

  return <Outlet />;
};

// Main Layout Wrapper
const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-250 flex">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content grid */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Floating Chatbot for Students only */}
      {user && user.role === 'student' && <Chatbot />}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Student Panel Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route path="/student/profile" element={<Profile />} />
              <Route path="/student/predict" element={<PredictionForm />} />
              <Route path="/student/resume" element={<ResumeAnalyzer />} />
              <Route path="/student/skill-gap" element={<SkillGap />} />
              <Route path="/student/roadmap" element={<Roadmap />} />
              <Route path="/student/interview" element={<InterviewPrep />} />
              <Route path="/student/eligibility" element={<CompanyEligibility />} />
              <Route path="/student/history" element={<PredictionHistory />} />
            </Route>
          </Route>

          {/* Admin Panel Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/predictions" element={<AdminPredictions />} />
              <Route path="/admin/companies" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/courses" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
          </Route>

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
