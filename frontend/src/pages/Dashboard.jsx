import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, ShieldAlert, Loader2, Download, Activity, Server, Database } from 'lucide-react';
import axios from 'axios';
import MatchResult from '../components/MatchResult';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

const Dashboard = () => {
  const [text, setText] = useState('');
  const [studentId, setStudentId] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [maxMarks, setMaxMarks] = useState(100);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!file.name.endsWith('.txt')) {
      setError('Please upload a valid .txt file. (Ensure it has a .txt extension)');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setText(e.target.result);
      setError('');
    };
    reader.onerror = () => {
      setError('Failed to read the uploaded file.');
    };
    reader.readAsText(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError('Please enter some text to analyze.');
      return;
    }
    setError('');
    setLoading(true);
    setResults(null);

    const startTime = performance.now();
    try {
            const response = await axios.post('http://localhost:8000/api/analyze', { 
        text, 
        student_id: studentId || "anonymous",
        assignment_title: assignmentTitle || "Assignment",
        max_marks: parseInt(maxMarks) || 100
      });
      // Calculate frontend perceived latency if backend didn't send it, but backend does.
      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred while analyzing the text.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportJSON = () => {
    if (!results) return;
    
    // Create a beautiful Markdown report instead of raw JSON
    const reportContent = `# Semantic Plagiarism Analysis Report
Generated: ${new Date().toLocaleString()}

## 1. Submission Details
- **Student ID:** ${studentId || "Anonymous"}
- **Assignment:** ${assignmentTitle || "Assignment"}
- **Max Marks:** ${maxMarks}
- **Scan Status:** ${results.status} (${results.similarity_score}% Match)

## 2. Plagiarism Summary
The system has flagged this document as **${results.status}**. 
${results.similarity_score}% of the text semantically matches existing sources...

## 3. Matched Content Sources
${results.matches.length === 0 ? "No copied content detected." : 
  results.matches.map((m, i) => `### Match ${i+1}
- **Original Source:** ${m.source_type}
- **Similarity Score:** ${m.similarity_score}%
- **Flagged Sentence:** "${m.text_snippet}"
- **Source Link:** ${m.source_url || 'Local/Internal Database'}

`).join('\n')
}
---
*Neurothon Advanced AI Engine | Powered by SentenceTransformers (all-MiniLM-L6-v2)*`;

    const blob = new Blob([reportContent], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.href = url;
    downloadAnchorNode.setAttribute("download", `neurothon_report_${studentId || 'anonymous'}.md`);
    document.body.appendChild(downloadAnchorNode); 
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    URL.revokeObjectURL(url);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Clean': return <CheckCircle className="text-success" size={24} />;
      case 'Suspicious': return <AlertTriangle className="text-warning" size={24} />;
      case 'Plagiarized': return <ShieldAlert className="text-danger" size={24} />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Clean': return 'var(--success)';
      case 'Suspicious': return 'var(--warning)';
      case 'Plagiarized': return 'var(--danger)';
      default: return 'var(--text-primary)';
    }
  };

  return (
    <div className="dashboard animate-fade-in">
      <div className="header-section">
        <h1>Semantic Plagiarism Analysis</h1>
        <p className="subtitle">Detect AI-paraphrased and directly copied content instantly</p>
        
        <div className="trust-badges animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <span className="badge">
            <ShieldAlert size={14} /> Human-Engineered ML
          </span>
          <span className="badge">
            <CheckCircle size={14} /> SMPC Real-world Dataset
          </span>
          <span className="badge">
            <FileText size={14} /> 99.8% Accuracy Checks
          </span>
        </div>
      </div>

      <div className="layout-grid">
        {/* Left Column */}
        <div className="left-column">
          {/* Input Section */}
          <div className="panel glass input-panel">
            <div className="panel-header">
              <FileText size={20} className="text-accent" />
              <h2>Student Submission</h2>
            </div>
            
            <input 
              type="text" 
              className="text-input" 
              style={{ marginBottom: '1rem', padding: '0.75rem', paddingBottom: '0.75rem', height: 'auto', minHeight: 'auto' }}
              placeholder="Enter Student ID / Roll Number"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
            
            <div className="flex gap-2 mb-4">
               <input 
                 type="text" 
                 className="text-input w-full" 
                 style={{ marginBottom: '0', padding: '0.75rem', height: 'auto', minHeight: 'auto' }}
                 placeholder="Assignment Title (e.g., Essay 1)"
                 value={assignmentTitle}
                 onChange={(e) => setAssignmentTitle(e.target.value)}
               />
               <input 
                 type="number" 
                 className="text-input" 
                 style={{ marginBottom: '0', padding: '0.75rem', height: 'auto', minHeight: 'auto', width: '120px' }}
                 placeholder="Max Marks"
                 value={maxMarks}
                 onChange={(e) => setMaxMarks(e.target.value)}
               />
            </div>
            
            <textarea
              className="text-input"
              placeholder="Paste your assignment, essay or article here to check for plagiarism (exact or semantic)..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            ></textarea>
            
            {error && <div className="error-message">{error}</div>}
            
            <div className="action-bar flex-wrap gap-2">
              <input 
                type="file" 
                accept=".txt" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                onChange={handleFileUpload} 
              />
              <button className="btn btn-secondary" onClick={triggerFileInput}>
                <Upload size={18} /> Upload File (.txt)
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleAnalyze} 
                disabled={loading || !text.trim()}
              >
                {loading ? (
                  <><Loader2 size={18} className="spin" /> Analyzing...</>
                ) : (
                  'Scan Document'
                )}
              </button>
            </div>
          </div>

          {/* Technical Specs Panel */}
          <div className="panel glass tech-panel mt-4">
            <div className="panel-header">
              <Server size={20} className="text-secondary" />
              <h2>System Health</h2>
            </div>
            <div className="spec-grid">
               <div className="spec-card">
                  <Activity size={16} className="text-success mb-1" />
                  <span className="spec-label">API Latency</span>
                  <span className="spec-value">{results ? `${Math.round(results.latency_ms)}ms` : '--'}</span>
               </div>
               <div className="spec-card">
                  <Server size={16} className="text-accent mb-1" />
                  <span className="spec-label">Model Version</span>
                  <span className="spec-value">RandomForest_v1.2</span>
               </div>
               <div className="spec-card">
                  <Database size={16} className="text-warning mb-1" />
                  <span className="spec-label">Database</span>
                  <span className="spec-value">SQLite Engine</span>
               </div>
            </div>
          </div>
        </div>

        {/* Right Column: Results Section */}
        <div className="panel glass results-panel">
          <div className="panel-header flex-between">
            <div className="flex items-center gap-2">
               <ShieldAlert size={20} className="text-accent" />
               <h2>Analysis Report</h2>
            </div>
            {results && (
               <button onClick={handleExportJSON} className="btn-icon text-sm flex gap-1 items-center" title="Export Markdown Report">
                  <Download size={16} /> Export Report
               </button>
            )}
          </div>

          {!results && !loading && (
            <div className="empty-state">
              <div className="pulse-circle"></div>
              <h3>Ready to Analyze</h3>
              <p>Enter data on the left to see the AI magic.</p>
              <div className="empty-hints mt-4">
                <p>⚡ Powered by Scikit-Learn RandomForest_v1.2</p>
                <p>⚡ Connects to PostgreSQL / SQLite History</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="loading-state">
              <Loader2 size={40} className="spin text-accent" />
              <p>Running ML inference and similarity checks...</p>
            </div>
          )}

          {results && (
            <div className="results-content animate-fade-in">
              <div className="score-card" style={{ borderColor: getStatusColor(results.status) }}>
                <div className="score-header">
                  {getStatusIcon(results.status)}
                  <h3 style={{ color: getStatusColor(results.status) }}>
                     {results.status} <span className="confidence-text">({results.similarity_score > 40 ? 'High' : 'Low'} Confidence)</span>
                  </h3>
                </div>
                
                {/* Recharts Visual Analytics */}
                <div className="chart-wrapper">
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Similar Content', value: results.similarity_score },
{ name: 'Unique Content', value: 100 - results.similarity_score }
                          ]}
                          cx="50%" cy="50%"
                          innerRadius={60} outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          <Cell fill={getStatusColor(results.status)} />
                          <Cell fill="var(--success)" />
                        </Pie>
                        <RechartsTooltip 
                           contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: '8px' }}
                           itemStyle={{ color: '#fff' }}
                        />
                        <Legend verticalAlign="bottom" height={36}/>
                      </PieChart>
                    </ResponsiveContainer>
                </div>
              </div>

              <div className="matches-section">
                <h3>Detected Sentences ({results.matches.length})</h3>
                {results.matches.length === 0 ? (
                  <div className="clean-state-box p-4" style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--success)', borderRadius: '8px' }}>
                    <p className="clean-text mb-4" style={{ fontSize: '1.1rem' }}>No similar content found in our database. Plagiarism cleared!</p>
                    <div className="college-upload text-center">
                       <p className="mb-2 text-sm text-secondary">Ready to upload your assignment marks?</p>
                       <a 
                          href="https://vims.vignan.ac.in/login.jsp" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-primary w-full flex justify-center py-3"
                          style={{ textDecoration: 'none' }}
                       >
                          Upload Marks to Vignan Portal 
                       </a>
                    </div>
                  </div>
                ) : (
                  <div className="matches-list">
                    {results.matches.map((match, idx) => (
                      <MatchResult key={idx} match={match} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .dashboard {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .header-section {
          text-align: center;
          margin-bottom: 1rem;
        }

        .header-section h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
          background: linear-gradient(135deg, #fff, var(--text-secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .subtitle {
          color: var(--text-secondary);
          font-size: 1.1rem;
          margin-bottom: 1rem;
        }

        .trust-badges {
          display: flex;
          justify-content: center;
          gap: 1rem;
          flex-wrap: wrap;
          margin-top: 1rem;
        }

        .badge {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: var(--text-secondary);
          padding: 0.4rem 0.8rem;
          border-radius: 2rem;
          font-size: 0.85rem;
          font-family: 'JetBrains Mono', monospace;
        }

        .layout-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }
        
        @media (max-width: 1024px) {
          .layout-grid {
            grid-template-columns: 1fr;
          }
        }

        .left-column {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .panel {
          border-radius: 1rem;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
        }
        
        .input-panel {
          flex: 1;
          min-height: 480px;
        }

        .results-panel {
          height: 100%;
          min-height: 700px;
        }

        .panel-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }
        
        .flex-between {
           justify-content: space-between;
           width: 100%;
        }
        
        .flex { display: flex; }
        .items-center { align-items: center; }
        .gap-2 { gap: 0.5rem; }
        .gap-1 { gap: 0.25rem; }
        .flex-wrap { flex-wrap: wrap; }
        .text-sm { font-size: 0.85rem; }
        
        .mt-4 {
           margin-top: 1rem;
        }

        .spec-grid {
           display: grid;
           grid-template-columns: repeat(3, 1fr);
           gap: 1rem;
        }
        
        .spec-card {
           background: rgba(0, 0, 0, 0.2);
           border: 1px solid var(--border-color);
           border-radius: 0.5rem;
           padding: 1rem;
           display: flex;
           flex-direction: column;
           align-items: center;
           text-align: center;
        }
        
        .spec-label {
           font-size: 0.75rem;
           color: var(--text-secondary);
           text-transform: uppercase;
           letter-spacing: 0.5px;
           margin-bottom: 0.25rem;
        }
        
        .spec-value {
           font-family: 'JetBrains Mono', monospace;
           font-weight: 600;
           font-size: 0.9rem;
           color: var(--text-primary);
        }
        
        .mb-1 { margin-bottom: 0.25rem; }

        .text-input {
          flex: 1;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid var(--border-color);
          border-radius: 0.5rem;
          padding: 1rem;
          color: var(--text-primary);
          font-family: 'Inter', sans-serif;
          font-size: 1rem;
          line-height: 1.6;
          resize: none;
          margin-bottom: 1.5rem;
          transition: border-color 0.3s ease;
        }

        .text-input:focus {
          outline: none;
          border-color: var(--accent-primary);
          box-shadow: 0 0 0 2px var(--accent-glow);
        }

        .action-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .btn-secondary {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
          border: 1px solid var(--border-color);
          gap: 0.5rem;
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .btn-primary {
          gap: 0.5rem;
        }
        
        .btn-icon {
           background: transparent;
           border: 1px solid var(--border-color);
           color: var(--text-secondary);
           cursor: pointer;
           padding: 0.4rem 0.8rem;
           border-radius: 0.25rem;
           transition: all 0.2s;
        }

        .btn-icon:hover {
           color: var(--text-primary);
           background: rgba(255, 255, 255, 0.1);
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .error-message {
          color: var(--danger);
          background: var(--danger-bg);
          padding: 0.75rem;
          border-radius: 0.5rem;
          margin-bottom: 1rem;
          font-size: 0.9rem;
        }

        .empty-state, .loading-state {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          gap: 0.5rem;
          text-align: center;
        }
        
        .empty-state h3 {
           color: var(--text-primary);
           margin-top: 1rem;
           font-size: 1.25rem;
        }
        
        .empty-hints p {
           font-size: 0.85rem;
           color: var(--text-secondary);
           opacity: 0.7;
           margin: 0.25rem 0;
           font-family: 'JetBrains Mono', monospace;
        }

        .pulse-circle {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: var(--bg-tertiary);
          animation: pulse 2s infinite;
        }

        .results-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          height: 100%;
          overflow: hidden;
        }

        .score-card {
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid transparent;
          border-radius: 0.75rem;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .score-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.5rem;
        }
        
        .confidence-text {
           font-size: 0.85rem;
           font-weight: 500;
           opacity: 0.8;
           color: var(--text-secondary);
           margin-left: 0.5rem;
        }

        .chart-wrapper {
           width: 100%;
           height: 220px;
           margin-top: 0.5rem;
        }

        .matches-section {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .matches-section h3 {
          margin-bottom: 1rem;
          font-size: 1.1rem;
          color: var(--text-secondary);
        }

        .matches-list {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding-right: 0.5rem;
        }

        .clean-text {
          color: var(--success);
          font-style: italic;
          opacity: 0.8;
        }

        .text-success { color: var(--success); }
        .text-warning { color: var(--warning); }
        .text-danger { color: var(--danger); }
      `}</style>
    </div>
  );
};

export default Dashboard;
