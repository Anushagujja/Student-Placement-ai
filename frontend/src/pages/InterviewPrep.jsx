import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Filter,
  ChevronDown,
  ChevronUp,
  Award,
  AlertCircle
} from 'lucide-react';
import api from '../utils/api';
import CircularProgress from '../components/CircularProgress';
import { CardSkeleton } from '../components/Skeleton';

const InterviewPrep = () => {
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');
  
  // Filters
  const [role, setRole] = useState('Software Engineer');
  const [difficulty, setDifficulty] = useState('Medium');
  
  // Expanded QA index
  const [expandedIndex, setExpandedIndex] = useState(null);

  // Profile readiness details
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchInterviewQuestions();
    fetchStudentProfile();
  }, [role, difficulty]);

  const fetchInterviewQuestions = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/advisor/interview/prep?role=${role}&difficulty=${difficulty}`);
      setQuestions(response.data);
      setExpandedIndex(null);
    } catch (err) {
      console.error(err);
      setError('Failed to load interview questions.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentProfile = async () => {
    try {
      const response = await api.get('/student/profile');
      setProfile(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpand = (index) => {
    if (expandedIndex === index) {
      setExpandedIndex(null);
    } else {
      setExpandedIndex(index);
    }
  };

  // Calculate circular sub-readiness metrics based on profile parameters
  const getReadinessMetrics = () => {
    if (!profile) return { technical: 50, communication: 50, projects: 50, coding: 50, aptitude: 50, confidence: 50 };
    
    const skillsCount = profile.skills?.length || 0;
    const projCount = profile.projects?.length || 0;
    const internCount = profile.internships?.length || 0;
    const certCount = profile.certificates?.length || 0;
    
    return {
      technical: Math.min(100, 40 + skillsCount * 6),
      communication: Math.min(100, 60 + internCount * 15),
      projects: Math.min(100, 20 + projCount * 25),
      coding: profile.coding_platforms?.leetcode ? Math.min(100, 30 + (profile.coding_platforms.leetcode / 3)) : 50,
      aptitude: Math.min(100, 50 + certCount * 10),
      confidence: Math.min(100, 65 + (profile.placement_ready_score / 4))
    };
  };

  const metrics = getReadinessMetrics();

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 fade-in">
      <div className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Interview Preparation</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">Train with adaptive interview questions and assess technical readiness metrics</p>
      </div>

      {/* Circular Readiness indicators header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450 mb-6">Readiness Category Breakdown</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          <CircularProgress value={metrics.technical} size={70} strokeWidth={5} label="Technical" color="#2563EB" />
          <CircularProgress value={metrics.communication} size={70} strokeWidth={5} label="Communication" color="#4F46E5" />
          <CircularProgress value={metrics.projects} size={70} strokeWidth={5} label="Projects" color="#06B6D4" />
          <CircularProgress value={metrics.coding} size={70} strokeWidth={5} label="Coding" color="#10B981" />
          <CircularProgress value={metrics.aptitude} size={70} strokeWidth={5} label="Aptitude" color="#F59E0B" />
          <CircularProgress value={metrics.confidence} size={70} strokeWidth={5} label="Confidence" color="#EC4899" />
        </div>
      </div>

      {/* Question filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 shadow-premium flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        <div className="flex items-center space-x-2 text-slate-500">
          <Filter size={16} />
          <span className="text-xs font-bold uppercase tracking-wider">Configure Questionnaire</span>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
          >
            <optgroup label="Core Roles">
              <option value="Software Engineer">Software Engineer</option>
              <option value="Data Analyst">Data Analyst</option>
              <option value="AI Engineer">AI Engineer</option>
              <option value="Machine Learning Engineer">Machine Learning Engineer</option>
              <option value="Data Scientist">Data Scientist</option>
              <option value="Web Developer">Web Developer</option>
              <option value="Cloud Engineer">Cloud Engineer</option>
            </optgroup>
            <optgroup label="Target Companies">
              <option value="Google">Google</option>
              <option value="Microsoft">Microsoft</option>
              <option value="Amazon">Amazon</option>
              <option value="TCS">TCS</option>
              <option value="Infosys">Infosys</option>
              <option value="Accenture">Accenture</option>
            </optgroup>
          </select>
          
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
          >
            <option value="Easy">Difficulty: Easy</option>
            <option value="Medium">Difficulty: Medium</option>
            <option value="Hard">Difficulty: Hard</option>
          </select>
        </div>
      </div>

      {/* Question log cards */}
      <div className="space-y-4">
        {loading && <CardSkeleton />}

        {error && <div className="p-3 bg-red-50 border border-red-200 text-danger text-xs rounded-xl font-medium">{error}</div>}

        {!loading && questions.length === 0 && (
          <div className="p-12 text-center text-xs text-slate-400 bg-white border rounded-2xl shadow-premium">
            No practice questions found. Adjust filters to reload.
          </div>
        )}

        {!loading && questions.map((qa, idx) => {
          const isExpanded = expandedIndex === idx;
          
          return (
            <div
              key={qa.id || idx}
              className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-premium overflow-hidden transition-all duration-300"
            >
              {/* Question Header */}
              <div
                onClick={() => toggleExpand(idx)}
                className="p-4 flex items-center justify-between cursor-pointer select-none hover:bg-slate-50 transition"
              >
                <div className="flex items-center space-x-3 pr-4">
                  <span className={`px-2 py-0.5 text-[8px] font-bold rounded uppercase shrink-0 ${
                    qa.type === 'HR' || qa.type === 'Behavioral' ? 'bg-indigo-100 text-indigo-700' : 'bg-primary-light text-primary'
                  }`}>
                    {qa.type}
                  </span>
                  <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-250 leading-relaxed">
                    {qa.question}
                  </h4>
                </div>
                <button className="text-slate-450">
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>

              {/* Answer Content */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-slate-100 bg-slate-50 dark:bg-slate-850 p-4 text-xs text-slate-650 dark:text-slate-400 leading-relaxed"
                  >
                    <div className="font-bold text-slate-700 dark:text-slate-250 mb-1.5 uppercase text-[9px] tracking-wider">
                      Model Answer:
                    </div>
                    {qa.answer}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InterviewPrep;
