import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Lock, BookOpen, GraduationCap, Percent } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [branch, setBranch] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [currentSemester, setCurrentSemester] = useState('6');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !rollNumber || !cgpa) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      const parsedCgpa = parseFloat(cgpa);
      if (isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
        setError('CGPA must be a decimal between 0 and 10.');
        return;
      }
    } catch {
      setError('Invalid CGPA format.');
      return;
    }

    setError('');
    setSuccessMsg('');
    setLoading(true);

    const details = {
      roll_number: rollNumber,
      department,
      branch,
      cgpa: parseFloat(cgpa),
      current_semester: parseInt(currentSemester),
      role: 'student'
    };

    const result = await register(name, email, password, 'student', details);
    setLoading(false);

    if (result.success) {
      setSuccessMsg('Account registered successfully! Redirecting to login page...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 transition-colors duration-200">
      <div className="absolute top-6 flex items-center space-x-2">
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg">
            P
          </div>
          <span className="font-bold text-slate-800 dark:text-white text-base">Placement AI</span>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-xl p-8 my-10"
      >
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Create Student Profile</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Register your credentials and academic standing to start predictions
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-danger text-xs rounded-xl font-medium">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-250 text-success text-xs rounded-xl font-medium animate-pulse">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Section 1: Authentication */}
          <div className="col-span-1 md:col-span-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="text-xs font-bold text-primary uppercase tracking-wider">Account Credentials</h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Full Name *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <User size={15} />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Mercer"
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Email Address *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Mail size={15} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@university.edu"
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Password *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Lock size={15} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
          </div>

          {/* Section 2: Academics */}
          <div className="col-span-1 md:col-span-2 border-b border-slate-100 dark:border-slate-800 pb-2 pt-2">
            <h3 className="text-xs font-bold text-primary uppercase tracking-wider">Academic Records</h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Roll Number *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <GraduationCap size={15} />
              </span>
              <input
                type="text"
                required
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="e.g. 2023CS101"
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Electronics & Communication">Electronics & Communication</option>
              <option value="Electrical Engineering">Electrical Engineering</option>
              <option value="Mechanical Engineering">Mechanical Engineering</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Branch / Specialization</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <BookOpen size={15} />
              </span>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="e.g. Software Engineering"
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 col-span-1">
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Current CGPA *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Percent size={14} />
                </span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  placeholder="e.g. 8.4"
                  className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Semester</label>
              <select
                value={currentSemester}
                onChange={(e) => setCurrentSemester(e.target.value)}
                className="w-full px-2 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <option key={i} value={i + 1}>Sem {i + 1}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="col-span-1 md:col-span-2 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-primary-hover shadow-premium transition disabled:opacity-50"
            >
              {loading ? 'Creating Profile...' : 'Complete Profile & Register'}
            </button>
          </div>
        </form>

        <div className="text-center text-xs text-slate-400 mt-6 font-medium">
          Already registered?{' '}
          <Link to="/login" className="text-primary hover:underline font-bold">
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
