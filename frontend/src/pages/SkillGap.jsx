import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Layers,
  ChevronRight
} from 'lucide-react';
import api from '../utils/api';
import { CardSkeleton } from '../components/Skeleton';

const SkillGap = () => {
  const [loading, setLoading] = useState(true);
  const [gapData, setGapData] = useState(null);
  const [error, setError] = useState('');
  
  // Selected role to display detailed checklist
  const [selectedRole, setSelectedRole] = useState(null);

  useEffect(() => {
    fetchSkillGaps();
  }, []);

  const fetchSkillGaps = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/advisor/skillgap');
      setGapData(response.data);
      // Auto select first role
      const roles = Object.keys(response.data);
      if (roles.length > 0) {
        setSelectedRole(roles[0]);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to compute skill gap matches.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  // Priority badge styling helper
  const getPriorityStyle = (priority) => {
    switch (priority.toLowerCase()) {
      case 'completed':
        return 'bg-emerald-100 text-emerald-700';
      case 'low (refining)':
        return 'bg-blue-100 text-blue-700';
      case 'medium':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-red-100 text-red-700'; // High (Critical)
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 fade-in">
      <div className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Skill Gap Analysis</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">Benchmark your technical capabilities against standard industry roles</p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-danger text-xs rounded-xl font-medium">{error}</div>}

      {gapData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Role index cards */}
          <div className="lg:col-span-1 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450 px-2 mb-2">Industry Roles</h3>
            {Object.entries(gapData).map(([role, metrics]) => (
              <div
                key={role}
                onClick={() => setSelectedRole(role)}
                className={`p-4 border rounded-2xl cursor-pointer select-none transition flex justify-between items-center ${
                  selectedRole === role
                    ? 'bg-primary text-white border-primary shadow-premium'
                    : 'bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800 text-slate-850 hover:bg-slate-55'
                }`}
              >
                <div className="space-y-1">
                  <h4 className="text-xs font-bold truncate max-w-[150px]">{role}</h4>
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                    selectedRole === role ? 'bg-white/20 text-white' : getPriorityStyle(metrics.learning_priority)
                  }`}>
                    {metrics.learning_priority}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold">{metrics.match_percentage}%</p>
                  <p className="text-[9px] uppercase tracking-wider opacity-60">Match</p>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Selected Role detailed comparison */}
          {selectedRole && gapData[selectedRole] && (
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-850 dark:text-white capitalize">{selectedRole} Matrix</h3>
                    <p className="text-[10px] text-slate-400">Match score: {gapData[selectedRole].match_percentage}%</p>
                  </div>
                  <span className={`px-2.5 py-0.8 rounded-lg text-xs font-bold capitalize ${getPriorityStyle(gapData[selectedRole].learning_priority)}`}>
                    Priority: {gapData[selectedRole].learning_priority}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  {/* Matched skills */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-emerald-600">
                      <CheckCircle size={16} />
                      <h4 className="text-xs font-bold uppercase tracking-wider">Matched Skills</h4>
                    </div>
                    <ul className="space-y-2">
                      {gapData[selectedRole].matched_skills.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No skills matched yet.</p>
                      ) : (
                        gapData[selectedRole].matched_skills.map((skill, i) => (
                          <li key={i} className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl flex items-center space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                            <span>{skill}</span>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>

                  {/* Missing skills */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-rose-550">
                      <AlertCircle size={16} className="text-danger" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-danger">Missing Skills</h4>
                    </div>
                    <ul className="space-y-2">
                      {gapData[selectedRole].missing_skills.length === 0 ? (
                        <li className="text-xs font-semibold text-emerald-700 bg-emerald-50/50 border border-emerald-100/50 px-3 py-2 rounded-xl flex items-center space-x-2">
                          <CheckCircle size={14} className="text-emerald-500" />
                          <span>All skills matched! Ready for applications.</span>
                        </li>
                      ) : (
                        gapData[selectedRole].missing_skills.map((skill, i) => (
                          <li key={i} className="text-xs font-semibold text-danger bg-red-50/50 border border-red-100/50 px-3 py-2 rounded-xl flex items-center space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></span>
                            <span>{skill}</span>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Action plan summary */}
              {gapData[selectedRole].missing_skills.length > 0 && (
                <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-premium space-y-4">
                  <div className="flex items-center space-x-2">
                    <Layers size={18} className="text-primary-light" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary-light">Bridging the Gap</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    To be eligible for a <b>{selectedRole}</b> position, you should prioritize learning the missing skills: <b>{gapData[selectedRole].missing_skills.join(', ')}</b>. 
                    Search for online courses or adjust your prediction parameters to test new hypothetical scenarios.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SkillGap;
