import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import {
  Sparkles,
  FileCheck,
  TrendingUp,
  Map,
  BookOpen,
  History,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingDown,
  UserCheck
} from 'lucide-react';
import api from '../utils/api';
import GaugeMeter from '../components/GaugeMeter';
import CircularProgress from '../components/CircularProgress';
import { CardSkeleton, ChartSkeleton } from '../components/Skeleton';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const StudentDashboard = () => {
  const { user } = useAuth();
  
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [profileRes, historyRes] = await Promise.all([
        api.get('/student/profile'),
        api.get('/predict/history')
      ]);
      setProfile(profileRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  // Calculate profile completion percentage
  let profileCompPercent = 20; // Base score for account
  if (profile) {
    if (profile.roll_number) profileCompPercent += 15;
    if (profile.branch) profileCompPercent += 15;
    if (profile.cgpa > 0) profileCompPercent += 15;
    if (profile.skills && profile.skills.length > 0) profileCompPercent += 15;
    if (profile.projects && profile.projects.length > 0) profileCompPercent += 10;
    if (profile.internships && profile.internships.length > 0) profileCompPercent += 10;
  }
  profileCompPercent = Math.min(100, profileCompPercent);

  // Latest prediction details
  const latestPred = history[0] || null;
  const placementProb = latestPred ? latestPred.probability : 0.0;
  const isPlaced = latestPred ? latestPred.is_placed : 0;

  // Chart 1: Placement Probability Trend over past predictions
  const trendHistory = [...history].reverse();
  const probTrendData = {
    labels: trendHistory.map((h, i) => `Pred #${i + 1} (${new Date(h.created_at).toLocaleDateString()})`),
    datasets: [
      {
        label: 'Placement Probability',
        data: trendHistory.map(h => h.probability * 100),
        borderColor: '#2563EB',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: true,
        tension: 0.3,
        pointBackgroundColor: '#2563EB',
        pointHoverRadius: 6
      }
    ]
  };

  const probTrendOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Probability: ${context.parsed.y.toFixed(1)}%`
        }
      }
    },
    scales: {
      y: { min: 0, max: 100, grid: { color: 'rgba(0,0,0,0.03)' } },
      x: { grid: { display: false } }
    }
  };

  // Chart 2: Skill distribution bar chart (based on student skills list)
  const defaultSkills = ['Python', 'SQL', 'DSA', 'HTML/CSS', 'React', 'Git', 'System Design'];
  const skillMatch = defaultSkills.map(ds => {
    const isPresent = profile?.skills?.some(ps => ps.toLowerCase().includes(ds.toLowerCase())) || false;
    return isPresent ? 90 : 25; // 90% proficiency mock if present, 25% if absent
  });

  const skillsData = {
    labels: defaultSkills,
    datasets: [
      {
        label: 'Proficiency Level',
        data: skillMatch,
        backgroundColor: '#DBEAFE',
        hoverBackgroundColor: '#2563EB',
        borderRadius: 8,
        barThickness: 20
      }
    ]
  };

  const skillsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { min: 0, max: 100, grid: { color: 'rgba(0,0,0,0.03)' } },
      x: { grid: { display: false } }
    }
  };

  const quickActions = [
    { to: '/student/predict', label: 'Predict Placement', icon: Sparkles, color: 'bg-primary text-white' },
    { to: '/student/resume', label: 'Resume Analyzer', icon: FileCheck, color: 'bg-amber-500 text-white' },
    { to: '/student/skill-gap', label: 'Skill Gap Analysis', icon: TrendingUp, color: 'bg-emerald-500 text-white' },
    { to: '/student/roadmap', label: 'Career Roadmap', icon: Map, color: 'bg-indigo-500 text-white' },
    { to: '/student/interview', label: 'Interview Prep', icon: BookOpen, color: 'bg-indigo-600 text-white' },
    { to: '/student/history', label: 'Prediction History', icon: History, color: 'bg-slate-500 text-white' }
  ];

  return (
    <div className="p-6 space-y-6 fade-in">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-danger text-xs rounded-2xl font-semibold">
          {error}
        </div>
      )}

      {/* Top Welcome Card, Probability and Readiness score Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Welcome Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 shadow-premium flex flex-col justify-between">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-slate-850 dark:text-white">Welcome back, {user?.name}!</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Keep your profile updated to increase prediction accuracy.
            </p>
          </div>
          
          <div className="mt-6 space-y-3">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-650 dark:text-slate-400">Profile Completion</span>
              <span className="text-primary">{profileCompPercent}%</span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${profileCompPercent}%` }}
              ></div>
            </div>
            {profileCompPercent < 100 && (
              <Link to="/student/profile" className="inline-flex items-center text-xs font-bold text-primary hover:underline space-x-1 mt-1">
                <span>Complete profile</span>
                <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>

        {/* Placement Probability Gauge */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 shadow-premium flex flex-col items-center justify-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 self-start mb-2">
            Placement Probability
          </h3>
          {latestPred ? (
            <GaugeMeter value={placementProb} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
              <AlertTriangle size={32} className="text-amber-500 mb-2" />
              <p className="text-xs font-semibold text-slate-650 dark:text-slate-400">No predictions found.</p>
              <Link to="/student/predict" className="mt-2 px-3 py-1 bg-primary text-white text-xs rounded-lg font-semibold hover:bg-primary-hover shadow-sm">
                Run First Prediction
              </Link>
            </div>
          )}
        </div>

        {/* Interview Readiness Circular Gauge */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 shadow-premium flex flex-col justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Interview Readiness</h3>
          <div className="flex-1 flex items-center justify-center py-2">
            <CircularProgress
              value={profile ? profile.placement_ready_score : 0}
              size={100}
              strokeWidth={8}
              color={profile?.placement_ready_score >= 75 ? '#22C55E' : '#2563EB'}
            />
          </div>
          <p className="text-center text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            Based on skills count, projects, internships, and certifications uploaded.
          </p>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 shadow-premium">
        <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-4">Quick Preparation Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickActions.map((action, idx) => (
            <Link
              key={idx}
              to={action.to}
              className="p-4 bg-slate-55 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center hover:bg-slate-100 dark:hover:bg-slate-800 hover:-translate-y-0.5 transition duration-300 group"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-light dark:bg-primary/20 text-primary dark:text-primary-light flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition">
                <action.icon size={20} />
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-350">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Placement Probability progression & Skills charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 shadow-premium">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-1">Placement Probability History</h3>
          <p className="text-xs text-slate-400 dark:text-slate-550 mb-6">Track your prediction trends over time</p>
          <div className="h-64">
            {history.length > 0 ? (
              <Line data={probTrendData} options={probTrendOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Run predictions to view historical probability trends.
              </div>
            )}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 shadow-premium">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-1">Target Skill Distribution</h3>
          <p className="text-xs text-slate-400 dark:text-slate-550 mb-6">Benchmarked proficiency across core placement skills</p>
          <div className="h-64">
            <Bar data={skillsData} options={skillsOptions} />
          </div>
        </div>
      </div>

      {/* Latest Prediction Summary Card */}
      {latestPred && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 shadow-premium">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-850 dark:text-white">Latest Prediction Analysis</h3>
            <span className="text-xs text-slate-400 font-semibold">{new Date(latestPred.created_at).toLocaleDateString()}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800">
              {latestPred.is_placed === 1 ? (
                <CheckCircle className="text-emerald-500" size={24} />
              ) : (
                <Clock className="text-amber-500" size={24} />
              )}
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Prediction Outcome</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-250">
                  {latestPred.is_placed === 1 ? 'Placed Status Predicted' : 'Preparation Required'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800">
              <TrendingUp className="text-primary" size={24} />
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Expected LPA Package</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-250">
                  {latestPred.cgpa >= 8.5 ? '7.5 LPA - 12 LPA' : '4.5 LPA - 7 LPA'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800">
              <UserCheck className="text-indigo-500" size={24} />
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Target Expected Role</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-250 capitalize">{latestPred.expected_role}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
