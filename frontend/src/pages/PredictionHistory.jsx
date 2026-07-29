import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  History,
  Search,
  Filter,
  Download,
  Trash2,
  CheckCircle,
  XCircle,
  FileText
} from 'lucide-react';
import api from '../utils/api';
import { TableSkeleton } from '../components/Skeleton';

const PredictionHistory = () => {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  
  // Filters
  const [search, setSearch] = useState('');
  const [placedFilter, setPlacedFilter] = useState(''); // '1', '0' or empty

  useEffect(() => {
    fetchHistory();
  }, [placedFilter]); // Refetch if placed status changes

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/predict/history?search=${search}&placed=${placedFilter}`);
      setHistory(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch prediction history logs.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this prediction record from history?")) {
      try {
        await api.delete(`/predict/history/${id}`);
        setHistory(prev => prev.filter(p => p.id !== id));
      } catch (err) {
        console.error(err);
        alert('Failed to delete prediction record.');
      }
    }
  };

  const handleDownloadPdf = async (id) => {
    try {
      // Fetch token for auth header in dynamic download link
      const token = localStorage.getItem('token');
      // Simple direct download link using browser routing
      const downloadUrl = `http://localhost:5000/api/predict/history/${id}/report?token=${token}`;
      
      // Let's perform standard fetch to load file as blob so headers are attached properly!
      const response = await api.get(`/predict/history/${id}/report`, {
        responseType: 'blob'
      });
      
      // Create local file pointer and download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `Placement_Analysis_Report_${id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error(err);
      alert('Failed to generate and download PDF report.');
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 fade-in">
      <div className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Prediction History Logs</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">View and retrieve PDF reports of all past Machine Learning evaluations</p>
      </div>

      {error && <div className="p-3 bg-red-55/80 border border-red-200 text-danger text-xs rounded-xl font-medium">{error}</div>}

      {/* Filter and Search controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 shadow-premium flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative flex">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by target expected role..."
            className="w-full pl-9 pr-20 py-2 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
          />
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search size={14} />
          </span>
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 px-3 py-1 bg-primary text-white text-[10px] font-bold rounded-lg hover:bg-primary-hover shadow-sm"
          >
            Search
          </button>
        </form>

        {/* Filter status dropdown */}
        <div className="flex items-center space-x-2">
          <Filter size={14} className="text-slate-400" />
          <select
            value={placedFilter}
            onChange={(e) => setPlacedFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-55 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
          >
            <option value="">Filter: All Outcomes</option>
            <option value="1">Outcome: Placed</option>
            <option value="0">Outcome: Needs Work</option>
          </select>
        </div>
      </div>

      {/* History table list */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-premium overflow-hidden">
        {loading && <TableSkeleton cols={4} rows={3} />}

        {!loading && history.length === 0 && (
          <div className="p-12 text-center text-xs text-slate-400">
            No prediction logs found matching search criteria.
          </div>
        )}

        {!loading && history.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400">
                  <th className="p-4">Date Evaluated</th>
                  <th className="p-4">Target Role</th>
                  <th className="p-4">CGPA / Attendance</th>
                  <th className="p-4">Match Probability</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((pred) => (
                  <tr key={pred.id} className="text-xs hover:bg-slate-50/50 transition">
                    <td className="p-4 text-slate-500">
                      {new Date(pred.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 font-bold text-slate-800 capitalize">
                      {pred.expected_role}
                    </td>
                    <td className="p-4 text-slate-650">
                      CGPA: {pred.cgpa.toFixed(2)} | Att: {pred.attendance}%
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        {pred.is_placed === 1 ? (
                          <CheckCircle size={14} className="text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle size={14} className="text-rose-500 shrink-0" />
                        )}
                        <span className="font-bold">{(pred.probability * 100).toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="p-4 flex items-center justify-center space-x-2">
                      <button
                        onClick={() => handleDownloadPdf(pred.id)}
                        className="px-2.5 py-1.5 border border-slate-200 hover:border-primary text-slate-650 hover:text-primary rounded-lg flex items-center space-x-1 shadow-sm transition"
                        title="Download PDF Report"
                      >
                        <Download size={12} />
                        <span>PDF</span>
                      </button>
                      <button
                        onClick={() => handleDelete(pred.id)}
                        className="p-1.5 text-slate-400 hover:text-danger rounded-lg transition"
                        title="Delete Record"
                      >
                        <Trash2 size={14} />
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
  );
};

export default PredictionHistory;
