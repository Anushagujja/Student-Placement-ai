import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bar, Radar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import {
  LayoutDashboard,
  Users,
  Building2,
  Bookmark,
  Plus,
  Trash2,
  Trash,
  Sparkles,
  TrendingUp,
  Percent,
  CheckCircle,
  FileCheck
} from 'lucide-react';
import api from '../utils/api';
import { CardSkeleton, TableSkeleton, ChartSkeleton } from '../components/Skeleton';

// Register specific Admin chart modules
ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend);

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [courses, setCourses] = useState([]);

  const [activeTab, setActiveTab] = useState('analytics');

  // Form states for creating Companies & Courses
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyCgpa, setNewCompanyCgpa] = useState('');
  const [newCompanySkills, setNewCompanySkills] = useState('');
  
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseCategory, setNewCourseCategory] = useState('Python');
  const [newCourseProvider, setNewCourseProvider] = useState('');
  const [newCourseUrl, setNewCourseUrl] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data.statistics);
      setCharts(statsRes.data.charts);
      
      if (activeTab === 'students') {
        const stdRes = await api.get('/admin/students');
        setStudents(stdRes.data);
      } else if (activeTab === 'assets') {
        const [compRes, crsRes] = await Promise.all([
          api.get('/admin/companies'),
          api.get('/admin/courses')
        ]);
        setCompanies(compRes.data);
        setCourses(crsRes.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load administrative analytics. Verify admin session status.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm("Are you sure you want to delete this student profile and associated account? This action cascades all predictions and resumes.")) {
      try {
        await api.delete(`/admin/students/${id}`);
        setStudents(prev => prev.filter(s => s.id !== id));
        setSuccess('Student account successfully deleted.');
        setTimeout(() => setSuccess(''), 2000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete student account.');
      }
    }
  };

  const handleAddCompany = async (e) => {
    e.preventDefault();
    if (!newCompanyName || !newCompanyCgpa) return;

    try {
      const skillsList = newCompanySkills.split(',').map(s => s.trim()).filter(s => s.length > 0).join(', ');
      
      await api.post('/admin/companies', {
        name: newCompanyName,
        min_cgpa: parseFloat(newCompanyCgpa),
        required_skills: skillsList
      });
      
      setNewCompanyName('');
      setNewCompanyCgpa('');
      setNewCompanySkills('');
      setSuccess('Target company added successfully.');
      setTimeout(() => setSuccess(''), 2000);
      
      // Reload
      const compRes = await api.get('/admin/companies');
      setCompanies(compRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to add target company.');
    }
  };

  const handleDeleteCompany = async (id) => {
    if (window.confirm("Are you sure you want to delete this target company threshold?")) {
      try {
        await api.delete(`/admin/companies/${id}`);
        setCompanies(prev => prev.filter(c => c.id !== id));
        setSuccess('Company profile deleted.');
        setTimeout(() => setSuccess(''), 2000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete company.');
      }
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (!newCourseTitle || !newCourseUrl) return;

    try {
      await api.post('/admin/courses', {
        title: newCourseTitle,
        category: newCourseCategory,
        provider: newCourseProvider || 'Online Tutorial',
        url: newCourseUrl
      });
      
      setNewCourseTitle('');
      setNewCourseProvider('');
      setNewCourseUrl('');
      setSuccess('Course catalog updated.');
      setTimeout(() => setSuccess(''), 2000);
      
      // Reload
      const crsRes = await api.get('/admin/courses');
      setCourses(crsRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to add course.');
    }
  };

  const handleDeleteCourse = async (id) => {
    if (window.confirm("Are you sure you want to delete this course from the recommendations catalog?")) {
      try {
        await api.delete(`/admin/courses/${id}`);
        setCourses(prev => prev.filter(c => c.id !== id));
        setSuccess('Course item deleted.');
        setTimeout(() => setSuccess(''), 2000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete course.');
      }
    }
  };

  if (loading && !stats) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <ChartSkeleton />
      </div>
    );
  }

  // Setup analytics charts data
  let deptChartData = null;
  let eligibilityChartData = null;
  let skillChartData = null;

  if (charts) {
    // 1. Department-wise placed/not placed bar chart
    deptChartData = {
      labels: charts.department_wise?.map(d => d.department) || [],
      datasets: [
        {
          label: 'Placed Students',
          data: charts.department_wise?.map(d => d.placed) || [],
          backgroundColor: '#22C55E'
        },
        {
          label: 'Needs Prep',
          data: charts.department_wise?.map(d => d.not_placed) || [],
          backgroundColor: '#EF4444'
        }
      ]
    };

    // 2. Company eligibility bar chart
    eligibilityChartData = {
      labels: charts.company_eligibility?.map(c => c.company) || [],
      datasets: [
        {
          label: 'Eligible Candidates',
          data: charts.company_eligibility?.map(c => c.eligible_count) || [],
          backgroundColor: '#2563EB',
          borderRadius: 6
        }
      ]
    };

    // 3. Skills demand pie/radar chart
    skillChartData = {
      labels: charts.skill_analysis?.map(s => s.skill) || [],
      datasets: [
        {
          label: 'Students Possessing Skill',
          data: charts.skill_analysis?.map(s => s.count) || [],
          backgroundColor: [
            'rgba(37, 99, 235, 0.6)',
            'rgba(79, 70, 229, 0.6)',
            'rgba(6, 182, 212, 0.6)',
            'rgba(16, 185, 129, 0.6)',
            'rgba(245, 158, 11, 0.6)',
            'rgba(236, 72, 153, 0.6)',
            'rgba(100, 116, 139, 0.6)'
          ],
          borderColor: '#FFFFFF',
          borderWidth: 2
        }
      ]
    };
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 fade-in">
      <div className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">University Placement Admin Panel</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Manage student metrics, target cutoffs, recommended courses, and predictions</p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-danger text-xs rounded-xl font-medium">{error}</div>}
      {success && <div className="p-3 bg-emerald-50 border border-emerald-200 text-success text-xs rounded-xl font-medium">{success}</div>}

      {/* Aggregate Counters Row */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-5 rounded-2xl shadow-premium">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Registered Students</span>
            <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1.5">{stats.total_students}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-5 rounded-2xl shadow-premium">
            <span className="text-[10px] uppercase font-bold text-slate-400">Predictions Evaluated</span>
            <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1.5">{stats.total_predictions}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-5 rounded-2xl shadow-premium">
            <span className="text-[10px] uppercase font-bold text-slate-400">Average CGPA</span>
            <p className="text-2xl font-bold text-slate-850 dark:text-white mt-1.5">{stats.avg_cgpa.toFixed(2)}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-5 rounded-2xl shadow-premium">
            <span className="text-[10px] uppercase font-bold text-slate-400">Avg Resume ATS Score</span>
            <p className="text-2xl font-bold text-slate-850 dark:text-white mt-1.5">{stats.avg_resume_score}/100</p>
          </div>
        </div>
      )}

      {/* Tab select bar */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition ${
            activeTab === 'analytics' ? 'bg-white dark:bg-slate-900 text-primary dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <LayoutDashboard size={14} />
          <span>System Analytics</span>
        </button>
        <button
          onClick={() => setActiveTab('students')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition ${
            activeTab === 'students' ? 'bg-white dark:bg-slate-900 text-primary dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Users size={14} />
          <span>Manage Students</span>
        </button>
        <button
          onClick={() => setActiveTab('assets')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition ${
            activeTab === 'assets' ? 'bg-white dark:bg-slate-900 text-primary dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Building2 size={14} />
          <span>Companies & Courses</span>
        </button>
      </div>

      {/* 1. ANALYTICS CONTENT */}
      {activeTab === 'analytics' && charts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 fade-in">
          {/* Department Placement Bar Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 rounded-2xl shadow-premium">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">Department Wise Placements</h3>
            <div className="h-64">
              {deptChartData && (
                <Bar
                  data={deptChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { stacked: true }, x: { stacked: true } }
                  }}
                />
              )}
            </div>
          </div>

          {/* Company Eligibility Count bar chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 rounded-2xl shadow-premium">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">Candidate Eligibility per Company</h3>
            <div className="h-64">
              {eligibilityChartData && (
                <Bar
                  data={eligibilityChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } }
                  }}
                />
              )}
            </div>
          </div>

          {/* Skill demand pie chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 rounded-2xl shadow-premium lg:col-span-2 max-w-md mx-auto w-full">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 text-center">In-Demand Technical Skills</h3>
            <div className="h-64 flex justify-center">
              {skillChartData && <Pie data={skillChartData} options={{ responsive: true, maintainAspectRatio: false }} />}
            </div>
          </div>
        </div>
      )}

      {/* 2. MANAGE STUDENTS CONTENT */}
      {activeTab === 'students' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-premium overflow-hidden fade-in">
          {loading && <TableSkeleton cols={4} rows={3} />}
          
          {!loading && students.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-400">No students registered yet.</div>
          )}

          {!loading && students.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400">
                    <th className="p-4">Student Details</th>
                    <th className="p-4">Department / Sem</th>
                    <th className="p-4">Metrics</th>
                    <th className="p-4">Readiness</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((std) => (
                    <tr key={std.id} className="text-xs hover:bg-slate-55 transition">
                      <td className="p-4">
                        <div className="font-bold text-slate-800">{std.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{std.email} | Roll: {std.roll_number}</div>
                      </td>
                      <td className="p-4 text-slate-650">
                        {std.department} | Semester {std.current_semester}
                      </td>
                      <td className="p-4 text-slate-650">
                        CGPA: {std.cgpa?.toFixed(2) || '0.0'} | Tenth: {std.tenth_percent}%
                      </td>
                      <td className="p-4 font-bold text-primary">
                        {std.placement_ready_score}/100
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleDeleteStudent(std.id)}
                          className="p-1.5 text-slate-400 hover:text-danger rounded hover:bg-red-50 transition"
                          title="Delete Account"
                        >
                          <Trash size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. COMPANIES & COURSES CONTENT */}
      {activeTab === 'assets' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 fade-in">
          {/* Companies Grid */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 rounded-2xl shadow-premium space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450 border-b pb-2">Target Employer Thresholds</h3>
            
            <form onSubmit={handleAddCompany} className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="sm:col-span-3">
                <input
                  type="text"
                  required
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder="Company Name (e.g. Netflix)"
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div className="sm:col-span-1">
                <input
                  type="number"
                  step="0.1"
                  required
                  value={newCompanyCgpa}
                  onChange={(e) => setNewCompanyCgpa(e.target.value)}
                  placeholder="Min CGPA"
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={newCompanySkills}
                  onChange={(e) => setNewCompanySkills(e.target.value)}
                  placeholder="Req Skills (SQL, Python)"
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <button
                type="submit"
                className="sm:col-span-3 py-1.5 bg-primary hover:bg-primary-hover text-white text-[10px] font-bold rounded-lg flex items-center justify-center space-x-1 shadow"
              >
                <Plus size={12} />
                <span>Create Company Filter</span>
              </button>
            </form>

            <ul className="space-y-3 divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
              {companies.map((comp) => (
                <li key={comp.id} className="pt-3 flex justify-between items-center text-xs">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800">{comp.name}</p>
                    <p className="text-[10px] text-slate-400">Min CGPA: {comp.min_cgpa.toFixed(1)} | Skills: {comp.required_skills?.join(', ') || 'None'}</p>
                  </div>
                  <button onClick={() => handleDeleteCompany(comp.id)} className="text-slate-400 hover:text-danger p-1">
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Courses Catalog */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 rounded-2xl shadow-premium space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450 border-b pb-2">Course Catalog Recommendations</h3>

            <form onSubmit={handleAddCourse} className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  required
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="Course Title"
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <select
                  value={newCourseCategory}
                  onChange={(e) => setNewCourseCategory(e.target.value)}
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                >
                  <option value="Python">Python</option>
                  <option value="SQL">SQL</option>
                  <option value="DSA">DSA</option>
                  <option value="Machine Learning">Machine Learning</option>
                  <option value="Deep Learning">Deep Learning</option>
                  <option value="Communication Skills">Communication</option>
                  <option value="Interview Preparation">Interview Prep</option>
                </select>
              </div>
              <div>
                <input
                  type="text"
                  value={newCourseProvider}
                  onChange={(e) => setNewCourseProvider(e.target.value)}
                  placeholder="Provider (Coursera)"
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="url"
                  required
                  value={newCourseUrl}
                  onChange={(e) => setNewCourseUrl(e.target.value)}
                  placeholder="URL link (https://...)"
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <button
                type="submit"
                className="sm:col-span-2 py-1.5 bg-primary hover:bg-primary-hover text-white text-[10px] font-bold rounded-lg flex items-center justify-center space-x-1 shadow"
              >
                <Plus size={12} />
                <span>Add Course Resource</span>
              </button>
            </form>

            <ul className="space-y-3 divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
              {courses.map((crs) => (
                <li key={crs.id} className="pt-3 flex justify-between items-center text-xs">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800">{crs.title}</p>
                    <p className="text-[10px] text-slate-400">Category: {crs.category} | Provider: {crs.provider}</p>
                  </div>
                  <button onClick={() => handleDeleteCourse(crs.id)} className="text-slate-400 hover:text-danger p-1">
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
