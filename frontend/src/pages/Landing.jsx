import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  TrendingUp,
  FileCheck,
  BookOpen,
  ArrowRight,
  Shield,
  Zap,
  Globe,
  Award
} from 'lucide-react';

const Landing = () => {
  const features = [
    {
      icon: TrendingUp,
      title: 'AI Placement Analytics',
      desc: 'Predict your recruitment probability using advanced Machine Learning classifiers trained on real-world placement records.'
    },
    {
      icon: Sparkles,
      title: 'Explainable AI Recommendations',
      desc: 'Understand the specific drivers behind your score using local feature attribution contributions (SHAP-like waterfall models).'
    },
    {
      icon: FileCheck,
      title: 'ATS Resume Analyzer',
      desc: 'Upload your PDF resume to extract key tech skills, compute ATS compatibility scores, and identify structural resume gaps.'
    },
    {
      icon: BookOpen,
      title: 'Adaptive Interview Preparation',
      desc: 'Generate tailored technical, coding, HR, and behavioral questions with model answers generated dynamically by Gemini AI.'
    },
    {
      icon: Zap,
      title: 'Personalized Career Advisor',
      desc: 'Receive missing skill recommendations, target job profiles, and a tailored 90-day learning roadmap matching your gaps.'
    },
    {
      icon: Award,
      title: 'Gamified Readiness tracking',
      desc: 'Unlock badges, track your profile readiness score out of 100, and benchmark your progress on a student leaderboard.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Top Header Navbar */}
      <header className="h-20 max-w-7xl w-full mx-auto px-6 flex items-center justify-between border-b border-slate-200/60 dark:border-slate-900">
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl shadow-premium">
            P
          </div>
          <span className="font-bold text-slate-800 dark:text-white text-lg">Placement AI</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="text-sm font-medium text-slate-650 dark:text-slate-400 hover:text-primary dark:hover:text-white transition">
            Sign In
          </Link>
          <Link to="/register" className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-xl hover:bg-primary-hover shadow-premium transition">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 bg-primary-light/50 dark:bg-primary/20 text-primary dark:text-primary-light rounded-full text-xs font-semibold">
              <Sparkles size={14} />
              <span>Next-Gen Machine Learning Pipeline</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Student Placement <br />
              <span className="text-gradient">Prediction AI</span>
            </h1>
            <p className="text-base md:text-lg text-slate-500 dark:text-slate-400 leading-relaxed">
              Predict placement opportunities using Machine Learning and Artificial Intelligence. Complete your profile, analyze resume ATS compatibility, run local SHAP predictions, and generate customized career roadmaps.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
              <Link
                to="/register"
                className="px-6 py-3.5 bg-primary text-white font-medium text-sm rounded-xl hover:bg-primary-hover shadow-premium transition flex items-center justify-center space-x-2"
              >
                <span>Register Your Profile</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 shadow-sm transition text-center"
              >
                Sign In to Dashboard
              </Link>
            </div>
            
            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200/60 dark:border-slate-900">
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">93.5%</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">Model Accuracy</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">10+</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">Target Companies</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">90 Days</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">Custom Roadmap</p>
              </div>
            </div>
          </motion.div>

          {/* Graphical Mockup (using pure CSS premium widgets) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative lg:block hidden"
          >
            {/* Background elements */}
            <div className="absolute -top-10 -left-10 w-48 h-48 bg-primary/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl"></div>

            {/* Glassmorphic dashboard widget container */}
            <div className="glass-card rounded-2xl border border-white/60 p-8 shadow-2xl relative overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Placement Readiness Score</span>
                <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 text-[10px] font-bold rounded">Active Tier</span>
              </div>
              
              <div className="flex justify-between items-center space-x-6">
                <div className="space-y-2">
                  <h3 className="text-3xl font-bold text-slate-800">84%</h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase">Placement Probability</p>
                  <p className="text-xs text-emerald-500 font-semibold">✔ Highly eligible for Microsoft & TCS</p>
                </div>
                {/* Visual Circle Meter */}
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-24 h-24 transform -rotate-90">
                    <circle cx="48" cy="48" r="40" stroke="#E2E8F0" strokeWidth="6" fill="none" />
                    <circle cx="48" cy="48" r="40" stroke="#2563EB" strokeWidth="6" fill="none" strokeDasharray="251.2" strokeDashoffset="40" strokeLinecap="round" />
                  </svg>
                  <span className="absolute text-sm font-bold text-slate-850">84%</span>
                </div>
              </div>

              {/* Progress bars list */}
              <div className="mt-8 space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5 text-slate-650">
                    <span>Technical Capabilities</span>
                    <span>88%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: '88%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5 text-slate-650">
                    <span>Communication & Interview Skills</span>
                    <span>75%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Features grid section */}
        <section className="mt-24 py-12 border-t border-slate-200/60 dark:border-slate-900">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Everything You Need to Succeed</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              A comprehensive ML-powered preparation tool designed to bridge the gaps between academic scores and professional recruitments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium hover:shadow-card-hover hover:-translate-y-1 transition duration-300 group"
              >
                <div className="w-10 h-10 bg-primary-light dark:bg-primary/20 text-primary dark:text-primary-light rounded-xl flex items-center justify-center mb-4 transition-colors group-hover:bg-primary group-hover:text-white">
                  <feat.icon size={20} />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-white text-base mb-2">{feat.title}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-450 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200/60 dark:border-slate-900 py-8 px-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center text-white font-bold text-xs">
              P
            </div>
            <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">Placement AI</span>
          </div>
          <p>Placement AI Portal © 2026. Made with ❤️ for Universities and Career Advisors.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
