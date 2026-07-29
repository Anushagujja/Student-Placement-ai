import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  GraduationCap,
  Percent,
  Plus,
  Trash2,
  Upload,
  FileCheck,
  ChevronRight,
  Code2,
  Award,
  BookOpen
} from 'lucide-react';
import api from '../utils/api';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  
  // Basic Form States
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [branch, setBranch] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [tenthPercent, setTenthPercent] = useState('');
  const [twelfthPercent, setTwelfthPercent] = useState('');
  const [currentSemester, setCurrentSemester] = useState('6');
  
  // Complex Lists States
  const [skills, setSkills] = useState('');
  const [projects, setProjects] = useState([]);
  const [internships, setInternships] = useState([]);
  const [codingPlatforms, setCodingPlatforms] = useState({ leetcode: '', hackerrank: '', codechef: '' });
  const [certificates, setCertificates] = useState([]);
  
  // Avatar & Resume Files States
  const [profilePicUrl, setProfilePicUrl] = useState('');
  const [resumePath, setResumePath] = useState('');
  const [picUploading, setPicUploading] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await api.get('/student/profile');
      const data = response.data;
      setProfile(data);
      
      setName(data.name || '');
      setRollNumber(data.roll_number || '');
      setDepartment(data.department || 'Computer Science');
      setBranch(data.branch || '');
      setCgpa(data.cgpa || '');
      setTenthPercent(data.tenth_percent || '');
      setTwelfthPercent(data.twelfth_percent || '');
      setCurrentSemester(data.current_semester || '6');
      setSkills(data.skills?.join(', ') || '');
      setProjects(data.projects || []);
      setInternships(data.internships || []);
      setCodingPlatforms(data.coding_platforms || { leetcode: '', hackerrank: '', codechef: '' });
      setCertificates(data.certificates || []);
      setProfilePicUrl(data.profile_picture_path || '');
      setResumePath(data.resume_path || '');
    } catch (err) {
      console.error(err);
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    // Parse skills
    const skillsList = skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
    
    const payload = {
      name,
      roll_number: rollNumber,
      department,
      branch,
      cgpa: cgpa ? parseFloat(cgpa) : 0.0,
      tenth_percent: tenthPercent ? parseFloat(tenthPercent) : 0.0,
      twelfth_percent: twelfthPercent ? parseFloat(twelfthPercent) : 0.0,
      current_semester: parseInt(currentSemester),
      skills: skillsList,
      projects,
      internships,
      coding_platforms: codingPlatforms,
      certificates
    };

    try {
      const response = await api.put('/student/profile', payload);
      setSuccess(response.data.message);
      refreshUser({ name, profile_complete: true });
      fetchProfile(); // Reload
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  // Profile picture upload handler
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    setPicUploading(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await api.post('/student/profile-pic', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfilePicUrl(response.data.profile_picture_path);
      setSuccess('Profile picture updated!');
    } catch (err) {
      setError('Failed to upload picture.');
    } finally {
      setPicUploading(false);
    }
  };

  // Add Item Helpers
  const addProject = () => {
    setProjects([...projects, { title: '', description: '', skills: '' }]);
  };
  
  const removeProject = (index) => {
    setProjects(projects.filter((_, i) => i !== index));
  };
  
  const handleProjectChange = (index, field, value) => {
    const updated = [...projects];
    updated[index][field] = value;
    setProjects(updated);
  };

  const addInternship = () => {
    setInternships([...internships, { company: '', role: '', duration: '', description: '' }]);
  };
  
  const removeInternship = (index) => {
    setInternships(internships.filter((_, i) => i !== index));
  };
  
  const handleInternshipChange = (index, field, value) => {
    const updated = [...internships];
    updated[index][field] = value;
    setInternships(updated);
  };

  const addCertificate = () => {
    setCertificates([...certificates, { title: '', provider: '', date: '' }]);
  };
  
  const removeCertificate = (index) => {
    setCertificates(certificates.filter((_, i) => i !== index));
  };
  
  const handleCertificateChange = (index, field, value) => {
    const updated = [...certificates];
    updated[index][field] = value;
    setCertificates(updated);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0 pb-4 border-b border-slate-200/60 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Student Profile Manager</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Provide accurate details to score placement compatibility</p>
        </div>
        <div className="flex items-center space-x-2">
          {profile && (
            <div className="px-3 py-1 bg-primary-light dark:bg-primary/20 text-primary dark:text-primary-light text-xs font-bold rounded-full">
              Readiness Score: {profile.placement_ready_score}/100
            </div>
          )}
        </div>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-danger text-xs rounded-xl font-medium">{error}</div>}
      {success && <div className="p-3 bg-emerald-55/80 border border-emerald-250 text-success text-xs rounded-xl font-medium">{success}</div>}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Left Side Tab Navigation & Avatar Widget */}
        <div className="space-y-6 col-span-1">
          {/* Avatar widget */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium flex flex-col items-center justify-center text-center">
            <div className="relative w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-primary flex items-center justify-center overflow-hidden">
              {profilePicUrl ? (
                <img src={`http://localhost:5000${profilePicUrl}`} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User size={40} className="text-slate-350" />
              )}
              {picUploading && <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center text-[10px] text-white">Uploading...</div>}
            </div>
            
            <label className="mt-4 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl cursor-pointer shadow-sm transition">
              <Upload size={12} className="inline mr-1" />
              <span>Upload Photo</span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>

          {/* Navigation vertical list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-2 shadow-premium space-y-1">
            <button
              onClick={() => setActiveTab('personal')}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                activeTab === 'personal' ? 'bg-primary text-white' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center space-x-2">
                <User size={14} />
                <span>Personal & Bio</span>
              </span>
              <ChevronRight size={12} />
            </button>
            <button
              onClick={() => setActiveTab('academics')}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                activeTab === 'academics' ? 'bg-primary text-white' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center space-x-2">
                <GraduationCap size={14} />
                <span>Academic Info</span>
              </span>
              <ChevronRight size={12} />
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                activeTab === 'projects' ? 'bg-primary text-white' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center space-x-2">
                <BookOpen size={14} />
                <span>Projects & Jobs</span>
              </span>
              <ChevronRight size={12} />
            </button>
            <button
              onClick={() => setActiveTab('achievements')}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                activeTab === 'achievements' ? 'bg-primary text-white' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center space-x-2">
                <Award size={14} />
                <span>Certs & Coding</span>
              </span>
              <ChevronRight size={12} />
            </button>
          </div>
        </div>

        {/* Right Side - Active Tab Forms Panel */}
        <div className="col-span-1 md:col-span-3">
          <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-premium p-6 space-y-6">
            
            {/* Personal Details Tab */}
            {activeTab === 'personal' && (
              <div className="space-y-4 fade-in">
                <h3 className="text-sm font-bold text-slate-850 dark:text-white border-b pb-2">Personal Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Student Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Roll Number</label>
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="e.g. 2023CS101"
                      className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Technical Skills (Comma Separated)</label>
                  <textarea
                    rows="3"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Python, SQL, React, Node.js, DSA, Git"
                    className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                  />
                  <span className="text-[10px] text-slate-400">List tools and languages separated by commas to matching ATS profiles.</span>
                </div>
              </div>
            )}

            {/* Academic Details Tab */}
            {activeTab === 'academics' && (
              <div className="space-y-4 fade-in">
                <h3 className="text-sm font-bold text-slate-850 dark:text-white border-b pb-2">Academic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Department</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Electronics & Communication">Electronics & Communication</option>
                      <option value="Electrical Engineering">Electrical Engineering</option>
                      <option value="Mechanical Engineering">Mechanical Engineering</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Branch / Stream</label>
                    <input
                      type="text"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      placeholder="Software Engineering"
                      className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Current CGPA</label>
                    <input
                      type="number"
                      step="0.01"
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      placeholder="e.g. 8.4"
                      className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Current Semester</label>
                    <select
                      value={currentSemester}
                      onChange={(e) => setCurrentSemester(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                    >
                      {Array.from({ length: 8 }).map((_, i) => (
                        <option key={i} value={i + 1}>Semester {i + 1}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">10th Score (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={tenthPercent}
                      onChange={(e) => setTenthPercent(e.target.value)}
                      placeholder="e.g. 88.5"
                      className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">12th Score (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={twelfthPercent}
                      onChange={(e) => setTwelfthPercent(e.target.value)}
                      placeholder="e.g. 85.0"
                      className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Projects & Internships Tab */}
            {activeTab === 'projects' && (
              <div className="space-y-6 fade-in">
                {/* Projects Section */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h3 className="text-sm font-bold text-slate-850 dark:text-white">Academic/Personal Projects</h3>
                    <button
                      type="button"
                      onClick={addProject}
                      className="px-2 py-1 bg-primary text-white text-[10px] font-bold rounded-lg flex items-center space-x-1"
                    >
                      <Plus size={12} />
                      <span>Add Project</span>
                    </button>
                  </div>
                  
                  {projects.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No projects added yet.</p>
                  ) : (
                    projects.map((proj, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-3 relative">
                        <button
                          type="button"
                          onClick={() => removeProject(idx)}
                          className="absolute top-4 right-4 p-1 text-slate-400 hover:text-danger"
                          title="Remove Project"
                        >
                          <Trash2 size={14} />
                        </button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-8">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Project Title</label>
                            <input
                              type="text"
                              value={proj.title}
                              onChange={(e) => handleProjectChange(idx, 'title', e.target.value)}
                              placeholder="e.g. E-Commerce Portal"
                              className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Technologies Used</label>
                            <input
                              type="text"
                              value={proj.skills}
                              onChange={(e) => handleProjectChange(idx, 'skills', e.target.value)}
                              placeholder="e.g. React, SQL, Node"
                              className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Short Description</label>
                          <textarea
                            rows="2"
                            value={proj.description}
                            onChange={(e) => handleProjectChange(idx, 'description', e.target.value)}
                            placeholder="Describe what you built and how it works..."
                            className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Internships Section */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-2 pt-2">
                    <h3 className="text-sm font-bold text-slate-850 dark:text-white">Internships & Work History</h3>
                    <button
                      type="button"
                      onClick={addInternship}
                      className="px-2 py-1 bg-primary text-white text-[10px] font-bold rounded-lg flex items-center space-x-1"
                    >
                      <Plus size={12} />
                      <span>Add Internship</span>
                    </button>
                  </div>
                  
                  {internships.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No internships added yet.</p>
                  ) : (
                    internships.map((intern, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-3 relative">
                        <button
                          type="button"
                          onClick={() => removeInternship(idx)}
                          className="absolute top-4 right-4 p-1 text-slate-400 hover:text-danger"
                          title="Remove Internship"
                        >
                          <Trash2 size={14} />
                        </button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pr-8">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Company Name</label>
                            <input
                              type="text"
                              value={intern.company}
                              onChange={(e) => handleInternshipChange(idx, 'company', e.target.value)}
                              placeholder="e.g. Google India"
                              className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Role / Designation</label>
                            <input
                              type="text"
                              value={intern.role}
                              onChange={(e) => handleInternshipChange(idx, 'role', e.target.value)}
                              placeholder="e.g. SDE Intern"
                              className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Duration</label>
                            <input
                              type="text"
                              value={intern.duration}
                              onChange={(e) => handleInternshipChange(idx, 'duration', e.target.value)}
                              placeholder="e.g. 2 months"
                              className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Key Contributions</label>
                          <textarea
                            rows="2"
                            value={intern.description}
                            onChange={(e) => handleInternshipChange(idx, 'description', e.target.value)}
                            placeholder="Explain your key contributions..."
                            className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Certifications and Coding details Tab */}
            {activeTab === 'achievements' && (
              <div className="space-y-6 fade-in">
                {/* Coding Solved metrics */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-850 dark:text-white border-b pb-2">Coding Platform Metrics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">LeetCode Solved Problems</label>
                      <input
                        type="number"
                        value={codingPlatforms.leetcode}
                        onChange={(e) => setCodingPlatforms({ ...codingPlatforms, leetcode: e.target.value })}
                        placeholder="e.g. 150"
                        className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">HackerRank Solved Questions</label>
                      <input
                        type="number"
                        value={codingPlatforms.hackerrank}
                        onChange={(e) => setCodingPlatforms({ ...codingPlatforms, hackerrank: e.target.value })}
                        placeholder="e.g. 200"
                        className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">CodeChef Rating</label>
                      <input
                        type="number"
                        value={codingPlatforms.codechef}
                        onChange={(e) => setCodingPlatforms({ ...codingPlatforms, codechef: e.target.value })}
                        placeholder="e.g. 1450"
                        className="w-full px-3 py-2 bg-slate-55 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                </div>

                {/* Certificates Section */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h3 className="text-sm font-bold text-slate-850 dark:text-white">Professional Certifications</h3>
                    <button
                      type="button"
                      onClick={addCertificate}
                      className="px-2 py-1 bg-primary text-white text-[10px] font-bold rounded-lg flex items-center space-x-1"
                    >
                      <Plus size={12} />
                      <span>Add Certificate</span>
                    </button>
                  </div>
                  
                  {certificates.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No certificates added yet.</p>
                  ) : (
                    certificates.map((cert, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center justify-between space-x-4 relative">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Certificate Title</label>
                            <input
                              type="text"
                              value={cert.title}
                              onChange={(e) => handleCertificateChange(idx, 'title', e.target.value)}
                              placeholder="AWS Certified Practitioner"
                              className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Issuing Provider</label>
                            <input
                              type="text"
                              value={cert.provider}
                              onChange={(e) => handleCertificateChange(idx, 'provider', e.target.value)}
                              placeholder="Amazon Web Services"
                              className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Date Received</label>
                            <input
                              type="text"
                              value={cert.date}
                              onChange={(e) => handleCertificateChange(idx, 'date', e.target.value)}
                              placeholder="e.g. Feb 2024"
                              className="w-full px-2 py-1 bg-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:border-primary"
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCertificate(idx)}
                          className="text-slate-400 hover:text-danger p-1 self-end mb-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Save Buttons Footer */}
            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary-hover shadow-premium transition"
              >
                {loading ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
