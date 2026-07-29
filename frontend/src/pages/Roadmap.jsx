import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Map,
  CheckCircle,
  Calendar,
  Layers,
  Award,
  Play,
  RotateCcw
} from 'lucide-react';
import api from '../utils/api';
import { CardSkeleton } from '../components/Skeleton';

const Roadmap = () => {
  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState(null);
  const [error, setError] = useState('');
  
  // Active plan selection tab
  const [activePlan, setActivePlan] = useState('30'); // '30', '60' or '90'
  
  // Interactive checklist checked items state
  // key format: '30-0', '60-1' etc.
  const [checkedItems, setCheckedItems] = useState({});
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/advisor/roadmap');
      const data = response.data;
      
      if (data.plan_30 && data.plan_30.length > 0) {
        setRoadmap(data);
        
        // Load checked items from local storage
        const storageKey = `roadmap_checked_${data.student_id}`;
        const savedChecked = localStorage.getItem(storageKey);
        if (savedChecked) {
          const parsed = JSON.parse(savedChecked);
          setCheckedItems(parsed);
          calculateAndSaveProgress(parsed, data);
        } else {
          // Initialize empty
          setCheckedItems({});
          setProgress(0);
        }
      } else {
        setError('Please perform a Placement Prediction to generate a personalized learning roadmap.');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch roadmap details.');
    } finally {
      setLoading(false);
    }
  };

  const calculateAndSaveProgress = async (checked, currentRoadmap) => {
    const r = currentRoadmap || roadmap;
    if (!r) return;
    
    const totalTasks = (r.plan_30?.length || 0) + (r.plan_60?.length || 0) + (r.plan_90?.length || 0);
    if (totalTasks === 0) return;
    
    // Count how many keys are checked true
    let completedCount = 0;
    Object.values(checked).forEach(val => {
      if (val === true) completedCount++;
    });
    
    const percentage = Math.round((completedCount / totalTasks) * 100);
    setProgress(percentage);
    
    // Save progress to database
    try {
      await api.put('/advisor/roadmap/progress', { progress: percentage });
    } catch (err) {
      console.error("Failed to sync roadmap progress to server:", err);
    }
  };

  const handleCheckboxChange = (planId, index) => {
    const key = `${planId}-${index}`;
    const updated = {
      ...checkedItems,
      [key]: !checkedItems[key]
    };
    
    setCheckedItems(updated);
    
    // Save to local storage
    if (roadmap) {
      const storageKey = `roadmap_checked_${roadmap.student_id}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    }
    
    calculateAndSaveProgress(updated);
  };

  const resetRoadmap = () => {
    if (window.confirm("Are you sure you want to reset all tasks in this roadmap?")) {
      setCheckedItems({});
      if (roadmap) {
        const storageKey = `roadmap_checked_${roadmap.student_id}`;
        localStorage.removeItem(storageKey);
      }
      setProgress(0);
      calculateAndSaveProgress({});
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  // Get active list elements based on tab selection
  let activeTasks = [];
  if (roadmap) {
    if (activePlan === '30') activeTasks = roadmap.plan_30 || [];
    else if (activePlan === '60') activeTasks = roadmap.plan_60 || [];
    else if (activePlan === '90') activeTasks = roadmap.plan_90 || [];
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0 border-b border-slate-200/60 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Personalized Preparation Roadmap</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Track and tick goals across your 90-day learning program</p>
        </div>
        {roadmap && (
          <button
            onClick={resetRoadmap}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-500 text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm transition"
          >
            <RotateCcw size={12} />
            <span>Reset Progress</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-4 shadow-premium max-w-md mx-auto">
          <Map size={32} className="text-primary mx-auto" />
          <h4 className="font-bold text-slate-700 text-sm">Roadmap Locked</h4>
          <p className="text-xs text-slate-400 leading-relaxed">{error}</p>
          <a href="/student/predict" className="inline-block px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary-hover shadow-premium">
            Predict Placement Now
          </a>
        </div>
      )}

      {roadmap && (
        <div className="space-y-6">
          {/* Progress Tracker Banner */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium space-y-3">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-650 dark:text-slate-400 uppercase tracking-wider">Overall Plan Progress</span>
              <span className="text-primary">{progress}% Completed</span>
            </div>
            
            <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-indigo-600 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            
            <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-1">
              <CheckCircle size={12} className="text-emerald-500" />
              <span>Checking off items updates progress in the database system.</span>
            </div>
          </div>

          {/* Plan tabs (30 days, 60 days, 90 days) */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActivePlan('30')}
              className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition ${
                activePlan === '30' ? 'bg-white dark:bg-slate-900 text-primary dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Calendar size={14} />
              <span>30 Day Plan (Basics)</span>
            </button>
            <button
              onClick={() => setActivePlan('60')}
              className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition ${
                activePlan === '60' ? 'bg-white dark:bg-slate-900 text-primary dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Layers size={14} />
              <span>60 Day Plan (Core)</span>
            </button>
            <button
              onClick={() => setActivePlan('90')}
              className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition ${
                activePlan === '90' ? 'bg-white dark:bg-slate-900 text-primary dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Award size={14} />
              <span>90 Day Plan (Advanced)</span>
            </button>
          </div>

          {/* Interactive Checklist list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium space-y-4">
            {activeTasks.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No tasks defined for this plan tier.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeTasks.map((task, idx) => {
                  const itemKey = `${activePlan}-${idx}`;
                  const isChecked = checkedItems[itemKey] || false;
                  
                  return (
                    <div
                      key={idx}
                      onClick={() => handleCheckboxChange(activePlan, idx)}
                      className={`flex items-start space-x-4 py-4 cursor-pointer select-none transition ${
                        isChecked ? 'opacity-50' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        readOnly
                        className="mt-1 rounded border-slate-300 text-primary focus:ring-primary w-4.5 h-4.5 cursor-pointer"
                      />
                      <div className="space-y-1">
                        <p className={`text-xs font-semibold ${isChecked ? 'line-through text-slate-400' : 'text-slate-750 dark:text-slate-200'}`}>
                          {task}
                        </p>
                        <span className="inline-block px-1.5 py-0.5 bg-slate-50 border text-[9px] text-slate-450 font-bold rounded">
                          Goal #{idx + 1}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Roadmap;
