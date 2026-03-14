import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Search, ExternalLink } from 'lucide-react';

const History = () => {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://localhost:8005/api/history');
      setHistory(response.data);
      setFilteredHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    
    if (!term.trim()) {
      setFilteredHistory(history);
      return;
    }

    const filtered = history.filter(record => 
      (record.student_id && record.student_id.toLowerCase().includes(term)) ||
      (record.text_input && record.text_input.toLowerCase().includes(term)) ||
      (record.status && record.status.toLowerCase().includes(term))
    );
    setFilteredHistory(filtered);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Clean': return 'var(--success)';
      case 'Suspicious': return 'var(--warning)';
      case 'Plagiarized': return 'var(--danger)';
      default: return 'var(--text-secondary)';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="history-page animate-fade-in">
      <div className="page-header">
        <h1>Analysis History</h1>
        <p>Review past predictions and database records</p>
      </div>

      <div className="glass history-container">
        <div className="table-controls">
          <div className="search-bar">
            <Search size={18} className="text-secondary" />
            <input 
               type="text" 
               placeholder="Search by ID, text, or status..." 
               value={searchTerm}
               onChange={handleSearch}
            />
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
             <div className="pulse-circle"></div>
             <p>Loading records...</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Date</th>
                  <th>Text Snippet</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((record) => (
                  <tr key={record.id}>
                    <td className="monospace">{record.student_id === "unknown" ? "Anonymous" : record.student_id}</td>
                    <td>
                      <div className="date-cell">
                        <Clock size={14} />
                        {formatDate(record.created_at)}
                      </div>
                    </td>
                    <td className="snippet-cell">{record.text_input}</td>
                    <td>
                      <div className="score-badge" style={{ borderColor: getStatusColor(record.status), color: getStatusColor(record.status) }}>
                        {matchScoreFormat(record.similarity_score)}
                      </div>
                    </td>
                    <td>
                      <span className="status-dot" style={{ background: getStatusColor(record.status) }}></span>
                      {record.status}
                    </td>
                    <td>
                      <button className="btn-icon">
                        <ExternalLink size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                
                {filteredHistory.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center empty-row">
                      {searchTerm ? 'No matching records found for your search.' : 'No analysis records found in database.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .history-page {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .page-header h1 {
          font-size: 2rem;
          margin-bottom: 0.5rem;
        }

        .page-header p {
          color: var(--text-secondary);
        }

        .history-container {
          border-radius: 1rem;
          padding: 1.5rem;
          min-height: 500px;
          display: flex;
          flex-direction: column;
        }

        .table-controls {
          display: flex;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }

        .search-bar {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(0,0,0,0.3);
          border: 1px solid var(--border-color);
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          width: 300px;
        }

        .search-bar input {
          background: transparent;
          border: none;
          color: var(--text-primary);
          outline: none;
          width: 100%;
        }

        .table-responsive {
          flex: 1;
          overflow-x: auto;
        }

        .history-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .history-table th {
          padding: 1rem;
          color: var(--text-secondary);
          font-weight: 500;
          border-bottom: 1px solid var(--border-color);
          text-transform: uppercase;
          font-size: 0.8rem;
          letter-spacing: 0.5px;
        }

        .history-table td {
          padding: 1rem;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          vertical-align: middle;
        }

        .history-table tr:hover td {
          background: rgba(255,255,255,0.02);
        }

        .monospace {
          font-family: 'JetBrains Mono', monospace;
          color: var(--text-secondary);
        }

        .date-cell {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        .snippet-cell {
          max-width: 300px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-size: 0.9rem;
        }

        .score-badge {
          display: inline-flex;
          padding: 0.25rem 0.5rem;
          border-radius: 1rem;
          border: 1px solid;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.85rem;
          font-weight: 600;
          background: rgba(0,0,0,0.2);
        }

        .status-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 0.5rem;
          box-shadow: 0 0 8px currentColor;
        }

        .btn-icon {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 0.25rem;
          transition: all 0.2s;
        }

        .btn-icon:hover {
          color: var(--accent-primary);
          background: rgba(255,255,255,0.1);
        }

        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          flex: 1;
          gap: 1rem;
          color: var(--text-secondary);
        }

        .pulse-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--bg-tertiary);
          animation: pulse 2s infinite;
        }

        .empty-row {
          padding: 3rem !important;
          color: var(--text-secondary);
          font-style: italic;
        }
      `}</style>
    </div>
  );
};

const matchScoreFormat = (score) => {
    return Math.round(score) + "%";
}

export default History;
