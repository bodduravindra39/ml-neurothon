import React from 'react';
import { BarChart, Activity, Users, ShieldAlert, Cpu } from 'lucide-react';

export default function Analytics() {
  return (
    <div className="fade-in">
      <div className="card glass mb-6">
        <div className="card-header border-bottom">
          <div className="flex items-center gap-2 w-full">
            <BarChart size={22} className="text-accent" />
            <h3 className="card-title">System Analytics & Reports</h3>
          </div>
        </div>
        
        <div className="card-body p-6">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
             <div className="stat-card glass p-4 text-center">
                <Users size={32} className="mx-auto mb-2 text-accent" />
                <h4 className="text-2xl font-bold">1,248</h4>
                <p className="text-secondary text-sm">Total Submissions</p>
             </div>
             <div className="stat-card glass p-4 text-center">
                <ShieldAlert size={32} className="mx-auto mb-2 text-warning" />
                <h4 className="text-2xl font-bold">142</h4>
                <p className="text-secondary text-sm">Action Alerts</p>
             </div>
             <div className="stat-card glass p-4 text-center border-accent">
                <Cpu size={32} className="mx-auto mb-2 text-primary" />
                <h4 className="text-2xl font-bold">5,000+</h4>
                <p className="text-secondary text-sm">Active Tensor Embeddings</p>
             </div>
           </div>
           
           <div className="bg-black/20 p-6 rounded-xl border border-white/5 text-center">
              <Activity size={48} className="mx-auto mb-4 opacity-50 text-accent" />
              <h3 className="mb-2 text-lg">Detailed Visualizations Coming Soon</h3>
              <p className="text-secondary text-sm">
                Advanced charting for Plagiarism frequency over time and department breakdowns are currently being constructed by the machine learning pipeline.
              </p>
           </div>
        </div>
      </div>
      <style jsx>{`
        .stat-card {
           border: 1px solid rgba(255, 255, 255, 0.05);
           border-radius: 12px;
           transition: all 0.3s ease;
        }
        .stat-card:hover {
           border-color: var(--accent-glow);
           transform: translateY(-2px);
        }
        .border-accent {
           border-color: rgba(var(--accent-rgb), 0.3);
           background: linear-gradient(145deg, rgba(var(--accent-rgb), 0.05) 0%, rgba(0,0,0,0) 100%);
        }
      `}</style>
    </div>
  );
}
