import React from 'react';
import { Settings as SettingsIcon, Database, Server, Shield, Bell } from 'lucide-react';

export default function Settings() {
  return (
    <div className="fade-in">
      <div className="card glass mb-6 max-w-4xl mx-auto">
        <div className="card-header border-bottom">
          <div className="flex items-center gap-2">
            <SettingsIcon size={22} className="text-accent" />
            <h3 className="card-title">System Settings</h3>
          </div>
        </div>
        
        <div className="card-body p-6">
           <div className="settings-group mb-8">
              <h4 className="flex items-center gap-2 mb-4 text-accent border-bottom pb-2">
                 <Server size={18} /> Deep Learning Engine Configuration
              </h4>
              <div className="grid gap-4 pl-4">
                 <div className="flex justify-between items-center">
                    <div>
                       <div className="font-semibold">Model Architecture</div>
                       <div className="text-sm text-secondary">Currently using SentenceTransformers (all-MiniLM-L6-v2)</div>
                    </div>
                    <span className="badge">Active</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <div>
                         <div className="font-semibold">Vector Database Integration</div>
                         <div className="text-sm text-secondary">Pre-computed embeddings map for TaPaCo external libraries</div>
                    </div>
                    <span className="badge">Loaded</span>
                 </div>
              </div>
           </div>

           <div className="settings-group mb-8">
              <h4 className="flex items-center gap-2 mb-4 text-warning border-bottom pb-2">
                 <Shield size={18} /> Security & Administrative
              </h4>
              <div className="grid gap-4 pl-4">
                 <div className="flex justify-between items-center">
                    <div>
                       <div className="font-semibold">Automatic Faculty Escalation</div>
                       <div className="text-sm text-secondary">Automatically alert faculty on submissions over 70% similarity</div>
                    </div>
                    <input type="checkbox" defaultChecked className="toggle" />
                 </div>
                 <div className="flex justify-between items-center">
                    <div>
                         <div className="font-semibold">VIMS Portal Sync</div>
                         <div className="text-sm text-secondary">Allow direct marking upload links to Vignan grading portal</div>
                    </div>
                    <input type="checkbox" defaultChecked className="toggle" />
                 </div>
              </div>
           </div>
        </div>
      </div>
      <style jsx>{`
        .max-w-4xl { max-width: 56rem; }
        .mx-auto { margin-left: auto; margin-right: auto; }
        .pb-2 { padding-bottom: 0.5rem; }
        .pl-4 { padding-left: 1rem; }
        
        .toggle {
           appearance: none;
           width: 40px;
           height: 20px;
           background: rgba(255,255,255,0.1);
           border-radius: 20px;
           position: relative;
           outline: none;
           cursor: pointer;
           transition: background 0.3s;
        }
        .toggle:checked {
           background: var(--accent-primary);
        }
        .toggle::after {
           content: '';
           position: absolute;
           top: 2px;
           left: 2px;
           width: 16px;
           height: 16px;
           background: white;
           border-radius: 50%;
           transition: transform 0.3s;
        }
        .toggle:checked::after {
           transform: translateX(20px);
        }
      `}</style>
    </div>
  );
}
