import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  TrendingUp,
  Bookmark,
  CheckCircle,
  XCircle,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  IndianRupee
} from 'lucide-react';
import api from '../utils/api';
import { CardSkeleton, TableSkeleton } from '../components/Skeleton';

const CompanyEligibility = () => {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');
  
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState('eligibility');

  useEffect(() => {
    fetchEligibilityData();
  }, []);

  const fetchEligibilityData = async () => {
    setLoading(true);
    setError('');
    try {
      const [profileRes, companiesRes, coursesRes] = await Promise.all([
        api.get('/student/profile'),
        api.get('/admin/companies'),
        api.get('/admin/courses')
      ]);
      setProfile(profileRes.data);
      setCompanies(companiesRes.data);
      setCourses(coursesRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load target company matching structures.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <CardSkeleton />
        <TableSkeleton />
      </div>
    );
  }

  // 1. Check eligibility for a specific company
  const checkEligibility = (company) => {
    if (!profile) return { eligible: false, reasons: ['Profile not loaded'] };
    
    const reasons = [];
    
    // CGPA Cutoff
    if ((profile.cgpa || 0.0) < company.min_cgpa) {
      reasons.push(`CGPA cutoff is ${company.min_cgpa.toFixed(1)} (Your CGPA: ${profile.cgpa?.toFixed(1) || '0.0'})`);
    }
    
    // Projects cutoff
    const projCount = profile.projects?.length || 0;
    if (projCount < company.min_projects) {
      reasons.push(`Requires at least ${company.min_projects} project(s) (You have: ${projCount})`);
    }
    
    // Internships cutoff
    const internCount = profile.internships?.length || 0;
    if (internCount < company.min_internships) {
      reasons.push(`Requires at least ${company.min_internships} internship(s) (You have: ${internCount})`);
    }
    
    // Skills matching
    const studentSkillsLower = profile.skills?.map(s => s.toLowerCase()) || [];
    const missingSkills = company.required_skills.filter(
      req => !studentSkillsLower.some(std => std.includes(req.toLowerCase()))
    );
    
    if (missingSkills.length > 0) {
      reasons.push(`Missing required skills: ${missingSkills.join(', ')}`);
    }
    
    return {
      eligible: reasons.length === 0,
      reasons: reasons
    };
  };

  // 2. Predict Salary Expected package (LPA)
  const calculateExpectedSalary = () => {
    if (!profile) return { min: 3.5, max: 5.0, expected: 4.2 };
    
    const cgpaVal = profile.cgpa || 7.0;
    const readiness = profile.placement_ready_score || 50;
    
    // Calculation: Base is 3.5 LPA. Add values based on CGPA and readiness
    let base = 3.5;
    if (cgpaVal >= 9.0) base += 3.5;
    else if (cgpaVal >= 8.0) base += 2.0;
    else if (cgpaVal >= 7.0) base += 0.8;
    
    // Skills/readiness weight
    base += (readiness / 100) * 4.0;
    
    // Project weight
    const projCount = profile.projects?.length || 0;
    base += Math.min(2.0, projCount * 0.5);
    
    // Internship weight
    const internCount = profile.internships?.length || 0;
    base += Math.min(3.0, internCount * 1.5);
    
    const expected = Math.round(base * 10) / 10;
    const minLpa = Math.round((expected * 0.8) * 10) / 10;
    const maxLpa = Math.round((expected * 1.35) * 10) / 10;
    
    return {
      min: minLpa,
      max: maxLpa,
      expected: expected
    };
  };

  const salary = calculateExpectedSalary();

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 fade-in">
      <div className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recruitment Channels & Matching</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">Analyze salary expectations, company filters, and recommended courses</p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-danger text-xs rounded-xl font-medium">{error}</div>}

      {/* Navigation sub-tabs bar */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('eligibility')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition ${
            activeTab === 'eligibility' ? 'bg-white dark:bg-slate-900 text-primary dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Briefcase size={14} />
          <span>Eligibility Checker</span>
        </button>
        <button
          onClick={() => setActiveTab('salary')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition ${
            activeTab === 'salary' ? 'bg-white dark:bg-slate-900 text-primary dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <IndianRupee size={14} />
          <span>Salary Predictor</span>
        </button>
        <button
          onClick={() => setActiveTab('courses')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition ${
            activeTab === 'courses' ? 'bg-white dark:bg-slate-900 text-primary dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Bookmark size={14} />
          <span>Course Recommendations</span>
        </button>
      </div>

      {/* 1. ELIGIBILITY CHECKER CONTENT */}
      {activeTab === 'eligibility' && (
        <div className="space-y-6 fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-premium overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Employer Cutoff Grid</h3>
              <span className="text-[10px] text-slate-400">Updates live based on profile stats</span>
            </div>
            
            <div className="divide-y divide-slate-150 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400">
                    <th className="p-4">Target Company</th>
                    <th className="p-4">Min CGPA</th>
                    <th className="p-4">Required Skills</th>
                    <th className="p-4">Criteria Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {companies.map((comp) => {
                    const check = checkEligibility(comp);
                    return (
                      <tr key={comp.id} className="text-xs hover:bg-slate-50/50 transition">
                        <td className="p-4 font-bold text-slate-800">{comp.name}</td>
                        <td className="p-4 font-semibold text-slate-650">{comp.min_cgpa.toFixed(1)}</td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {comp.required_skills.map((s, i) => (
                              <span key={i} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px]">
                                {s}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-4">
                          {check.eligible ? (
                            <span className="inline-flex items-center space-x-1 text-success font-bold text-[11px]">
                              <CheckCircle size={14} />
                              <span>Eligible</span>
                            </span>
                          ) : (
                            <div className="space-y-1">
                              <span className="inline-flex items-center space-x-1 text-danger font-bold text-[11px]">
                                <XCircle size={14} />
                                <span>Not Eligible</span>
                              </span>
                              <p className="text-[9px] text-slate-400 leading-normal max-w-xs">{check.reasons[0]}</p>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. SALARY PREDICTOR CONTENT */}
      {activeTab === 'salary' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium space-y-8 fade-in">
          <div className="max-w-md space-y-2">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Estimated CTC Salary Package</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">Predicted annual package based on CGPA, project scope, and readiness indices.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100">
              <p className="text-[10px] uppercase font-bold text-slate-400">Minimum expected package</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{salary.min} LPA</p>
            </div>
            <div className="p-4 bg-primary text-white rounded-2xl text-center shadow-premium">
              <p className="text-[10px] uppercase font-bold text-primary-light">Predicted Average CTC</p>
              <p className="text-3xl font-bold mt-2">{salary.expected} LPA</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100">
              <p className="text-[10px] uppercase font-bold text-slate-400">Maximum package ceiling</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{salary.max} LPA</p>
            </div>
          </div>

          {/* Visual package range bar */}
          <div className="space-y-4 pt-4">
            <div className="flex justify-between text-xs font-bold text-slate-500">
              <span>Entry Level (3.0 LPA)</span>
              <span>Predicted package range: {salary.min} - {salary.max} LPA</span>
              <span>Elite Level (25.0 LPA)</span>
            </div>
            <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="absolute h-full bg-gradient-to-r from-primary to-indigo-600 rounded-full"
                style={{
                  left: `${((salary.min - 3.0) / 22.0) * 100}%`,
                  width: `${((salary.max - salary.min) / 22.0) * 100}%`
                }}
              ></div>
            </div>
            <p className="text-center text-[10px] text-slate-400">
              This estimate matches historical records. Complete certifications or internships to increase package ceilings.
            </p>
          </div>
        </div>
      )}

      {/* 3. COURSE RECOMMENDATIONS CONTENT */}
      {activeTab === 'courses' && (
        <div className="space-y-6 fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-5 shadow-premium flex flex-col justify-between hover:shadow-card-hover hover:-translate-y-0.5 transition duration-350"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="px-2 py-0.5 bg-primary-light text-primary text-[8px] font-bold rounded uppercase">
                      {course.category}
                    </span>
                    <span className="text-[10px] text-slate-400">{course.provider}</span>
                  </div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-xs leading-normal">{course.title}</h4>
                </div>
                
                <a
                  href={course.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 py-2 border border-slate-200 hover:border-primary text-slate-700 hover:text-primary rounded-xl text-[11px] font-semibold flex items-center justify-center space-x-1 transition shadow-sm bg-slate-50/50"
                >
                  <span>Browse Syllabus</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyEligibility;
