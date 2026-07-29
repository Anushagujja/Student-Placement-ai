import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bar } from 'react-chartjs-2';
import {
  Sparkles,
  TrendingUp,
  Award,
  Users,
  Compass,
  Download,
  AlertCircle,
  HelpCircle,
  Play
} from 'lucide-react';
import api from '../utils/api';
import GaugeMeter from '../components/GaugeMeter';
import { CardSkeleton } from '../components/Skeleton';

const PredictionForm = () => {
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // 14 Prediction Input Parameters
  const [cgpa, setCgpa] = useState('');
  const [iqScore, setIqScore] = useState('110');
  const [communicationSkills, setCommunicationSkills] = useState('3');
  const [technicalSkills, setTechnicalSkills] = useState('3');
  const [codingScore, setCodingScore] = useState('65');
  const [internships, setInternships] = useState('0');
  const [projects, setProjects] = useState('0');
  const [hackathons, setHackathons] = useState('0');
  const [leadership, setLeadership] = useState('0');
  const [problemSolving, setProblemSolving] = useState('3');
  const [aptitudeScore, setAptitudeScore] = useState('70');
  const [attendance, setAttendance] = useState('85.0');
  const [certifications, setCertifications] = useState('0');
  const [softSkills, setSoftSkills] = useState('3');
  const [expectedRole, setExpectedRole] = useState('Software Engineer');

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const response = await api.get('/student/profile');
      const data = response.data;
      setProfile(data);
      
      // Auto-prefill form inputs based on profile data
      if (data.cgpa) setCgpa(data.cgpa.toString());
      if (data.projects) setProjects(data.projects.length.toString());
      if (data.internships) setInternships(data.internships.length.toString());
      if (data.certificates) setCertifications(data.certificates.length.toString());
      
      // Rough mapping of skills count to technical/coding scores
      if (data.skills && data.skills.length > 0) {
        const technicalRating = Math.min(5, Math.ceil(data.skills.length / 2));
        setTechnicalSkills(technicalRating.toString());
        setProblemSolving(technicalRating.toString());
        
        const estCoding = Math.min(100, 50 + (data.skills.length * 5));
        setCodingScore(estCoding.toString());
      }
    } catch (err) {
      console.error("Profile load failed for auto-fill:", err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!cgpa) {
      setError('Please provide your CGPA.');
      return;
    }

    setError('');
    setResult(null);
    setPredicting(true);

    const payload = {
      cgpa: parseFloat(cgpa),
      iq_score: parseFloat(iqScore),
      communication_skills: parseInt(communicationSkills),
      technical_skills: parseInt(technicalSkills),
      coding_score: parseInt(codingScore),
      internships: parseInt(internships),
      projects: parseInt(projects),
      hackathons: parseInt(hackathons),
      leadership: parseInt(leadership),
      problem_solving: parseInt(problemSolving),
      aptitude_score: parseInt(aptitudeScore),
      attendance: parseFloat(attendance),
      certifications: parseInt(certifications),
      soft_skills: parseInt(softSkills),
      expected_role: expectedRole
    };

    try {
      const response = await api.post('/predict/predict', payload);
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Prediction failed. Verify backend services are active.');
    } finally {
      setPredicting(false);
    }
  };

  // SHAP Chart Setup (Horizontal Bar Chart representing features contributions)
  let shapChartData = null;
  let shapChartOptions = null;

  if (result && result.explanation) {
    const explanation = result.explanation;
    // Sort features by impact magnitude
    const sortedFeatures = Object.entries(explanation)
      .map(([name, weight]) => ({
        name: name.replace('_', ' ').toUpperCase(),
        weight: weight * 100 // Convert to percentage contribution
      }))
      .sort((a, b) => b.weight - a.weight);

    shapChartData = {
      labels: sortedFeatures.map(f => f.name),
      datasets: [
        {
          label: 'Feature Contribution Impact (%)',
          data: sortedFeatures.map(f => f.weight),
          backgroundColor: sortedFeatures.map(f => f.weight >= 0 ? '#22C55E' : '#EF4444'), // Green for positive, Red for negative
          borderRadius: 4
        }
      ]
    };

    shapChartOptions = {
      indexAxis: 'y', // Makes the bar chart horizontal
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `Impact: ${context.parsed.x >= 0 ? '+' : ''}${context.parsed.x.toFixed(1)}%`
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(0,0,0,0.03)' },
          title: { display: true, text: 'Decrease Prob (-)  |  Increase Prob (+)', font: { size: 10 } }
        },
        y: {
          grid: { display: false },
          ticks: { font: { size: 9 } }
        }
      }
    };
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 fade-in">
      <div className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Predict Placement Probability</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">Run our ML algorithm to forecast recruitment eligibility and explain factors</p>
      </div>

      {error && <div className="p-3 bg-red-55/80 border border-red-200 text-danger text-xs rounded-xl font-medium">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Side: Parameters Input Form */}
        <div className="lg:col-span-3">
          <form onSubmit={handlePredict} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-premium p-6 space-y-4">
            <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Algorithm Predictors</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Academics */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Cumulative CGPA *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  placeholder="e.g. 8.4"
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">IQ Assessment Score</label>
                <input
                  type="number"
                  value={iqScore}
                  onChange={(e) => setIqScore(e.target.value)}
                  placeholder="80 - 140"
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>

              {/* Skills */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Technical Skills Rating (1-5)</label>
                <select
                  value={technicalSkills}
                  onChange={(e) => setTechnicalSkills(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                >
                  {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>{v} - {v === 5 ? 'Expert' : v === 1 ? 'Novice' : 'Intermediate'}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Coding Exam Score (0-100)</label>
                <input
                  type="number"
                  value={codingScore}
                  onChange={(e) => setCodingScore(e.target.value)}
                  placeholder="0 - 100"
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>

              {/* Counts */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Completed Internships</label>
                <input
                  type="number"
                  value={internships}
                  onChange={(e) => setInternships(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Completed Projects</label>
                <input
                  type="number"
                  value={projects}
                  onChange={(e) => setProjects(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Hackathons Participated</label>
                <input
                  type="number"
                  value={hackathons}
                  onChange={(e) => setHackathons(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Certifications Held</label>
                <input
                  type="number"
                  value={certifications}
                  onChange={(e) => setCertifications(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>

              {/* Behavioral */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Aptitude Test Score (0-100)</label>
                <input
                  type="number"
                  value={aptitudeScore}
                  onChange={(e) => setAptitudeScore(e.target.value)}
                  placeholder="0 - 100"
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Attendance rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={attendance}
                  onChange={(e) => setAttendance(e.target.value)}
                  placeholder="e.g. 90.0"
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Communication Skills (1-5)</label>
                <select
                  value={communicationSkills}
                  onChange={(e) => setCommunicationSkills(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                >
                  {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Problem Solving Rating (1-5)</label>
                <select
                  value={problemSolving}
                  onChange={(e) => setProblemSolving(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                >
                  {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Soft Skills Rating (1-5)</label>
                <select
                  value={softSkills}
                  onChange={(e) => setSoftSkills(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                >
                  {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Leadership Role / Post</label>
                <select
                  value={leadership}
                  onChange={(e) => setLeadership(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                >
                  <option value="0">No Leadership Role</option>
                  <option value="1">Held Leadership Position</option>
                </select>
              </div>
              <div className="col-span-1 sm:col-span-2">
                <label className="block text-[10px] font-semibold text-slate-650 dark:text-slate-400 mb-1">Target Expected Role</label>
                <select
                  value={expectedRole}
                  onChange={(e) => setExpectedRole(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                >
                  <option value="Software Engineer">Software Engineer</option>
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="AI Engineer">AI Engineer</option>
                  <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                  <option value="Data Scientist">Data Scientist</option>
                  <option value="Web Developer">Web Developer</option>
                  <option value="Cloud Engineer">Cloud Engineer</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={predicting}
              className="w-full py-2.5 bg-primary text-white rounded-xl font-bold text-xs hover:bg-primary-hover shadow-premium transition flex items-center justify-center space-x-1.5 disabled:opacity-50"
            >
              <Play size={12} fill="white" />
              <span>{predicting ? 'Executing Classifier...' : 'Run Placement Classifier'}</span>
            </button>
          </form>
        </div>

        {/* Right Side: Prediction outcomes & SHAP visualization */}
        <div className="lg:col-span-2 space-y-6">
          {predicting && (
            <div className="space-y-6">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          )}

          {!predicting && !result && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-8 text-center shadow-premium h-full flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 bg-primary-light text-primary rounded-full flex items-center justify-center animate-pulse">
                <Sparkles size={20} />
              </div>
              <h4 className="font-bold text-slate-700 dark:text-slate-200 text-sm">Awaiting Evaluation</h4>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Complete inputs on the left and execute the classification model to assess placement odds.
              </p>
            </div>
          )}

          {!predicting && result && (
            <div className="space-y-6">
              {/* Outcome status widget */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium flex flex-col items-center text-center space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 self-start">Classification Output</h3>
                
                <GaugeMeter value={result.probability} />
                
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase">Model Decision</p>
                  <p className={`text-lg font-bold ${result.is_placed === 1 ? 'text-success' : 'text-danger'}`}>
                    {result.is_placed === 1 ? '✔ Placed Tier Confirmed' : '⚠ Action Preparation Needed'}
                  </p>
                </div>

                <div className="text-[10px] text-slate-400 border-t border-slate-100 w-full pt-2">
                  Classifier: {result.model_used}
                </div>
              </div>

              {/* SHAP Chart widget */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium space-y-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Explainable AI (SHAP Plot)</h3>
                  <p className="text-[9px] text-slate-450 mt-0.5">Factor attributions contributing to the probability outcome</p>
                </div>
                <div className="h-72">
                  {shapChartData && <Bar data={shapChartData} options={shapChartOptions} />}
                </div>
              </div>

              {/* AI Career suggestions preview links */}
              {result.advisor_advice && (
                <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-premium space-y-4">
                  <div className="flex items-center space-x-2">
                    <Compass size={18} className="text-primary-light" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary-light">Advisor Summary</h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Target Certifications</p>
                    <p className="text-slate-200 font-medium">
                      {result.advisor_advice.recommended_certifications?.join(', ') || 'N/A'}
                    </p>
                    
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-3">Priority Gaps</p>
                    <p className="text-slate-200 font-medium">
                      {result.advisor_advice.missing_skills?.join(', ') || 'N/A'}
                    </p>
                  </div>
                  <Link
                    to="/student/roadmap"
                    className="block text-center py-2 bg-primary hover:bg-primary-hover text-xs font-semibold rounded-xl transition mt-2 shadow"
                  >
                    Open Active 90-Day Roadmap
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictionForm;
