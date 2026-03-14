import React, { useState, useEffect } from 'react';
import { Users, FileText, CheckCircle, AlertTriangle, ShieldAlert, Loader2, Edit3, Save, ExternalLink } from 'lucide-react';
import axios from 'axios';

const FacultyPortal = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSub, setSelectedSub] = useState(null);
  const [facultyAction, setFacultyAction] = useState('Warned');
  const [facultyComments, setFacultyComments] = useState('');
  const [marksAwarded, setMarksAwarded] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const fetchSubmissions = async () => {
    try {
      const resp = await axios.get('http://localhost:8005/api/faculty/submissions');
      setSubmissions(resp.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const handleReviewSubmit = async () => {
    if (!selectedSub) return;
    try {
      await axios.post('http://localhost:8005/api/faculty/review', {
        submission_id: selectedSub.id,
        faculty_id: "Admin Faculty",
        action_taken: facultyAction,
        comments: facultyComments,
        marks_awarded: marksAwarded === '' ? null : parseInt(marksAwarded)
      });
      setShowSuccess(true);
      fetchSubmissions(); // Refresh the list
    } catch (err) {
      console.error(err);
      alert('Error saving review');
    }
  };

  const closeSuccessAndContinue = () => {
    setShowSuccess(false);
    setSelectedSub(null);
    setFacultyComments('');
    setMarksAwarded('');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Clean': return <CheckCircle className="text-success" size={16} />;
      case 'Suspicious': return <AlertTriangle className="text-warning" size={16} />;
      case 'Plagiarized': return <ShieldAlert className="text-danger" size={16} />;
      default: return null;
    }
  };

  return (
    <div className="faculty-portal animate-fade-in">
      <div className="layout-grid" style={{ gridTemplateColumns: 'minmax(300px, 1fr) 2fr' }}>
        
        {/* Left Column - List of submissions */}
        <div className="panel glass">
          <div className="panel-header">
             <Users size={20} className="text-accent" />
             <h2>Global Submissions</h2>
          </div>
          
          {loading ? (
             <div className="flex items-center gap-2 justify-center p-4">
                <Loader2 className="spin text-accent" /> Loading...
             </div>
          ) : (
             <div className="submissions-list">
                {submissions.length === 0 ? <p className="text-secondary text-sm">No submissions found</p> : null}
                {submissions.map((sub) => (
                   <div 
                      key={sub.id} 
                      className={`submission-card ${selectedSub?.id === sub.id ? 'active' : ''}`}
                      onClick={() => setSelectedSub(sub)}
                   >
                      <div className="flex-between mb-1">
                         <span className="font-medium">{sub.student_id === "unknown" ? "Anonymous" : sub.student_id}</span>
                         <span className="flex items-center gap-1 text-sm font-medium">
                            {getStatusIcon(sub.status)} {sub.similarity_score.toFixed(1)}%
                         </span>
                      </div>
                      <p className="text-sm text-secondary truncate">{sub.text_input.substring(0, 50)}...</p>
                      <div className="text-xs text-secondary mt-2 opacity-70">
                         {new Date(sub.created_at).toLocaleString()}
                      </div>
                   </div>
                ))}
             </div>
          )}
        </div>

        {/* Right Column - Review Panel */}
        <div className="panel glass">
           <div className="panel-header">
              <Edit3 size={20} className="text-accent" />
              <h2>Manual Review Panel</h2>
           </div>

           {!selectedSub ? (
              <div className="empty-state">
                 <ShieldAlert size={48} className="text-secondary opacity-50 mb-4" />
                 <h3>Select a Submission</h3>
                 <p>Choose a student submission from the left to review and take action.</p>
              </div>
           ) : (
              <div className="review-content animate-fade-in">
                 <div className="review-details mb-4">
                    <h3 className="mb-2">Student ID: {selectedSub.student_id}</h3>
                    <p className="text-secondary mb-2 text-sm">{selectedSub.assignment_title} (Max Marks: {selectedSub.max_marks})</p>
                    <div className="flex items-center gap-2 mb-4">
                       <span className="badge">Status: {selectedSub.status}</span>
                       <span className="badge">Score: {selectedSub.similarity_score.toFixed(1)}%</span>
                    </div>
                    
                    <div className="text-box mb-4 p-4 rounded bg-dark" style={{ background: 'rgba(0,0,0,0.05)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                       <h4 className="text-sm mb-2 text-secondary">Submitted Text</h4>
                       <p className="text-sm leading-relaxed whitespace-pre-wrap">{selectedSub.text_input}</p>
                    </div>
                 </div>

                 <div className="faculty-action-form p-4 rounded" style={{ border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                    <h4 className="mb-4 flex items-center gap-2"><ShieldAlert size={16} className="text-danger"/> Disciplinary Action</h4>
                    
                    <div className="form-group mb-4">
                       <label className="text-sm text-secondary block mb-2">Action Taken</label>
                       <select 
                          className="text-input w-full" 
                          value={facultyAction} 
                          onChange={(e) => setFacultyAction(e.target.value)}
                          style={{ padding: '0.5rem', background: 'transparent' }}
                       >
                          <option value="Cleared">Cleared (Valid Source)</option>
                          <option value="Warned">Warning Issued</option>
                          <option value="Expelled">Expelled / Rejected</option>
                       </select>
                    </div>

                    <div className="form-group mb-4">
                       <label className="text-sm text-secondary block mb-2">Marks Awarded</label>
                       <input
                          type="number"
                          className="text-input w-full"
                          placeholder={`Max Marks: ${selectedSub.max_marks || 100}`}
                          value={marksAwarded}
                          onChange={(e) => setMarksAwarded(e.target.value)}
                          style={{ padding: '0.5rem', background: 'transparent' }}
                       />
                    </div>

                    <div className="form-group mb-4">
                       <label className="text-sm text-secondary block mb-2">Faculty Comments</label>
                       <textarea 
                          className="text-input w-full"
                          rows="4" 
                          placeholder="Manual notes on semantic meaning matching or valid references..."
                          value={facultyComments}
                          onChange={(e) => setFacultyComments(e.target.value)}
                          style={{ background: 'transparent' }}
                       ></textarea>
                    </div>

                    {!showSuccess ? (
                      <button 
                         className="btn btn-primary"
                         onClick={handleReviewSubmit}
                         disabled={!facultyComments.trim()}
                      >
                         <Save size={16}/> Save Record to Faculty DB
                      </button>
                    ) : (
                      <div className="success-dialogue p-4 mt-4 rounded border border-success bg-success-transparent animate-fade-in text-center">
                         <CheckCircle size={32} className="text-success mx-auto mb-2" />
                         <h4 className="text-success mb-2">Record Saved Successfully!</h4>
                         <p className="text-sm text-secondary mb-4">
                           The disciplinary action and awarded marks have been logged in the Faculty database.
                         </p>
                         <div className="flex flex-col gap-2 relative z-10">
                           <a 
                             href="https://vims.vignan.ac.in/login.jsp" 
                             target="_blank" 
                             rel="noopener noreferrer"
                             className="btn btn-primary flex justify-center items-center gap-2"
                           >
                              Upload Marks to Vignan Portal <ExternalLink size={16} />
                           </a>
                           <button 
                             className="btn btn-secondary w-full"
                             onClick={closeSuccessAndContinue}
                           >
                             Close & Continue Reviewing
                           </button>
                         </div>
                      </div>
                    )}
                 </div>
              </div>
           )}
        </div>
      </div>

      <style>{`
        .faculty-portal {
           display: flex;
           flex-direction: column;
           gap: 2rem;
           height: 100%;
        }
        
        .submissions-list {
           display: flex;
           flex-direction: column;
           gap: 0.75rem;
           height: 600px;
           overflow-y: auto;
           padding-right: 0.5rem;
        }

        .submission-card {
           padding: 1rem;
           background: rgba(0,0,0,0.03);
           border: 1px solid var(--border-color);
           border-radius: 0.5rem;
           cursor: pointer;
           transition: all 0.2s;
        }

        .submission-card:hover {
           background: rgba(0,0,0,0.06);
           border-color: var(--accent-glow);
        }

        .submission-card.active {
           border-color: var(--accent-primary);
           background: var(--accent-glow);
        }

        .truncate {
           white-space: nowrap;
           overflow: hidden;
           text-overflow: ellipsis;
        }
        
        .w-full { width: 100%; }
        .block { display: block; }
        .font-medium { font-weight: 500; }
        .leading-relaxed { line-height: 1.6; }
        .whitespace-pre-wrap { white-space: pre-wrap; }
        
        .bg-success-transparent { background-color: rgba(16, 185, 129, 0.1); }
      `}</style>
    </div>
  );
};

export default FacultyPortal;
