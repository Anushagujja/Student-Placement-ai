import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileSpreadsheet,
  Upload,
  Download,
  Search,
  Filter,
  Trash,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import api from '../utils/api';
import { TableSkeleton } from '../components/Skeleton';

const AdminPredictions = () => {
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // CSV upload states
  const [uploading, setUploading] = useState(false);
  
  // Search/Filter states
  const [search, setSearch] = useState('');
  const [placedFilter, setPlacedFilter] = useState('');

  useEffect(() => {
    fetchPredictions();
  }, [placedFilter]);

  const fetchPredictions = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/predictions');
      // Apply local client search filter
      let filtered = response.data;
      if (search.trim() !== '') {
        filtered = filtered.filter(p =>
          (p.student_name && p.student_name.toLowerCase().includes(search.toLowerCase())) ||
          (p.expected_role && p.expected_role.toLowerCase().includes(search.toLowerCase()))
        );
      }
      if (placedFilter === '1') {
        filtered = filtered.filter(p => p.is_placed === 1);
      } else if (placedFilter === '0') {
        filtered = filtered.filter(p => p.is_placed === 0);
      }
      setPredictions(filtered);
    } catch (err) {
      console.error(err);
      setError('Failed to load predictions log.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPredictions();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this prediction record? This cannot be undone.")) {
      try {
        await api.delete(`/predict/history/${id}`);
        setPredictions(prev => prev.filter(p => p.id !== id));
        setSuccess('Prediction record deleted.');
        setTimeout(() => setSuccess(''), 2000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete prediction record.');
      }
    }
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.post('/predict/bulk', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        responseType: 'blob' // Expecting file download back
      });
      
      // Create local file pointer and download result CSV
      const blob = new Blob([response.data], { type: 'text/csv' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = 'bulk_placement_prediction_results.csv';
      link.click();
      window.URL.revokeObjectURL(link.href);
      
      setSuccess('Bulk CSV prediction completed! Download initiated.');
      setTimeout(() => setSuccess(''), 3000);
      
      // Reload predictions log
      fetchPredictions();
    } catch (err) {
      console.error(err);
      setError('Failed to process bulk CSV. Make sure headers strictly match predictors.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 fade-in">
      <div className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Placement Predictions Manager</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">Run bulk predictions via CSV files and manage historical student assessment logs</p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-danger text-xs rounded-xl font-medium">{error}</div>}
      {success && <div className="p-3 bg-emerald-50 border border-emerald-200 text-success text-xs rounded-xl font-medium">{success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* CSV Upload Column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 rounded-2xl shadow-premium space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">CSV Bulk Prediction</h3>
            
            <p className="text-[10px] text-slate-400 leading-normal">
              Upload a CSV file containing columns: <b>name, cgpa, iq_score, communication_skills, technical_skills, coding_score, internships, projects, hackathons, leadership, problem_solving, aptitude_score, attendance, certifications, soft_skills, expected_role</b>.
            </p>

            <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 hover:bg-slate-50 transition cursor-pointer text-center relative flex flex-col items-center justify-center">
              <input
                type="file"
                accept=".csv"
                onChange={handleCsvUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
                disabled={uploading}
              />
              <Upload size={24} className="text-primary mb-2" />
              <span className="text-[10px] font-bold text-slate-700">Upload CSV template</span>
            </div>

            {uploading && (
              <div className="flex items-center space-x-2 text-[10px] text-primary animate-pulse justify-center font-bold">
                <span className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
                <span>Calculating rows...</span>
              </div>
            )}
          </div>
        </div>

        {/* Prediction log table list */}
        <div className="lg:col-span-3 space-y-6">
          {/* Controls */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 shadow-premium flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <form onSubmit={handleSearch} className="flex-1 max-w-sm relative flex">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by student name or role..."
                className="w-full pl-9 pr-14 py-2 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
              />
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search size={14} />
              </span>
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 px-2 py-1 bg-primary text-white text-[9px] font-bold rounded-lg hover:bg-primary-hover shadow-sm"
              >
                Find
              </button>
            </form>

            <select
              value={placedFilter}
              onChange={(e) => setPlacedFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
            >
              <option value="">All Predictions</option>
              <option value="1">Outcome: Placed</option>
              <option value="0">Outcome: Needs Work</option>
            </select>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-premium overflow-hidden">
            {loading && <TableSkeleton cols={4} rows={3} />}

            {!loading && predictions.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-400">No predictions recorded in system matching filters.</div>
            )}

            {!loading && predictions.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[650px]">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400">
                      <th className="p-4">Student</th>
                      <th className="p-4">Target / CGPA</th>
                      <th className="p-4">Probability</th>
                      <th className="p-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {predictions.map((pred) => (
                      <tr key={pred.id} className="text-xs hover:bg-slate-55 transition">
                        <td className="p-4">
                          <div className="font-bold text-slate-850">{pred.student_name || 'Anonymous Student'}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">Date: {new Date(pred.created_at).toLocaleDateString()}</div>
                        </td>
                        <td className="p-4 text-slate-650 capitalize">
                          {pred.expected_role} | CGPA: {pred.cgpa.toFixed(2)}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-1.5">
                            {pred.is_placed === 1 ? (
                              <CheckCircle size={14} className="text-emerald-500" />
                            ) : (
                              <XCircle size={14} className="text-rose-500" />
                            )}
                            <span className="font-bold">{(pred.probability * 100).toFixed(1)}%</span>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleDelete(pred.id)}
                            className="p-1.5 text-slate-450 hover:text-danger rounded hover:bg-red-50 transition"
                            title="Delete Log"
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
        </div>
      </div>
    </div>
  );
};

export default AdminPredictions;
