import React from 'react';
import { AlertCircle, FileSearch } from 'lucide-react';

const MatchResult = ({ match }) => {
  const isSemantic = match.similarity_percentage < 95 && match.is_plagiarized;

  return (
    <div className={`match-card ${match.is_plagiarized ? 'plagiarized' : 'suspicious'}`}>
      <div className="match-header">
        <div className="badge">
          {isSemantic ? 
            <><AlertCircle size={14} /> Semantic Match</> : 
            <><FileSearch size={14} /> Exact Match</>}
        </div>
        <span className="similarity">{match.similarity_percentage}% Similar</span>
      </div>
      
      <div className="match-content">
        <div className="text-group">
          <span className="label">Your Text:</span>
          <p className="highlighted-text my-text">
            {match.sentence}
          </p>
        </div>
        
        <div className="text-group">
          <span className="label flex-between">
            <span>Source Document:</span>
            {match.source_type && (
              <span className="flex items-center gap-1" style={{color: 'var(--accent-primary)'}}>
                [{match.source_type}]
                {match.source_url && (
                  <a href={match.source_url} target="_blank" rel="noopener noreferrer" style={{color: 'var(--accent-primary)', textDecoration: 'underline'}}>
                    View Link
                  </a>
                )}
              </span>
            )}
          </span>
          <p className="highlighted-text source-text">
            {match.source_sentence}
          </p>
        </div>
      </div>

      <style>{`
        .match-card {
          background: rgba(0, 0, 0, 0.2);
          border-left: 4px solid;
          border-radius: 0.5rem;
          padding: 1rem;
          transition: transform 0.2s ease;
        }

        .match-card:hover {
          transform: translateX(4px);
        }

        .match-card.plagiarized {
          border-left-color: var(--danger);
          background: linear-gradient(90deg, var(--danger-bg) 0%, rgba(0,0,0,0) 100%);
        }

        .match-card.suspicious {
          border-left-color: var(--warning);
          background: linear-gradient(90deg, var(--warning-bg) 0%, rgba(0,0,0,0) 100%);
        }

        .match-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
        }

        .badge {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 1rem;
          text-transform: uppercase;
        }

        .plagiarized .badge {
          background: rgba(239, 68, 68, 0.2);
          color: #fca5a5;
        }

        .suspicious .badge {
          background: rgba(245, 158, 11, 0.2);
          color: #fcd34d;
        }

        .similarity {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .match-content {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .text-group {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .label {
          font-size: 0.75rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .highlighted-text {
          font-size: 0.9rem;
          line-height: 1.5;
          padding: 0.5rem;
          border-radius: 0.25rem;
          font-family: 'Inter', sans-serif;
        }

        .my-text {
          background: rgba(255, 255, 255, 0.05);
        }

        .source-text {
          background: rgba(139, 92, 246, 0.1);
          border-left: 2px solid var(--accent-primary);
        }
      `}</style>
    </div>
  );
};

export default MatchResult;
