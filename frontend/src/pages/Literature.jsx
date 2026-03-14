import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Search, ExternalLink, Library, Languages } from 'lucide-react';

export default function Literature() {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchLiterature();
  }, []);

  const fetchLiterature = async () => {
    try {
      const response = await axios.get('http://localhost:8005/api/literature');
      setSources(response.data);
    } catch (err) {
      console.error('Failed to fetch literature archive:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSources = sources.filter(src => 
    src.source.toLowerCase().includes(searchQuery.toLowerCase()) || 
    src.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fade-in">
      <div className="card glass mb-6">
        <div className="card-header border-bottom">
          <div className="flex justify-between items-center w-full">
            <h3 className="card-title flex items-center gap-2">
              <Library size={22} className="text-accent" />
              Literature Archive & Database
            </h3>
            <div className="search-box glass">
               <Search size={18} className="text-secondary" />
               <input 
                 type="text" 
                 placeholder="Search literature, languages..." 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="search-input bg-transparent border-none outline-none text-primary ml-2 w-64"
               />
            </div>
          </div>
        </div>
        
        <div className="card-body p-6">
           <p className="text-secondary mb-6">
             The Neurothon system is connected to a growing database of diverse text sources. This includes Wikipedia archives, multi-language libraries (Telugu, Hindi), and peer-reviewed journals.
           </p>

           {loading ? (
             <div className="flex justify-center items-center py-12">
               <div className="loading-spinner"></div>
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {filteredSources.map((source, index) => (
                 <div key={index} className="literature-card glass p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                       <h4 className="font-semibold text-lg flex items-center gap-2">
                          <BookOpen size={18} className="text-accent" />
                          {source.source}
                       </h4>
                       <a 
                         href={source.source_url} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="view-link-btn flex items-center gap-1 text-sm bg-accent/10 text-accent px-3 py-1 rounded-full hover:bg-accent/20 transition-colors"
                       >
                         <ExternalLink size={14} /> View Web
                       </a>
                    </div>
                    <div className="bg-black/20 p-3 rounded-lg border border-white/5 relative mt-auto">
                       <Languages size={14} className="absolute top-2 right-2 opacity-30" />
                       <p className="text-secondary text-sm italic">"{source.text}"</p>
                    </div>
                 </div>
               ))}
               {filteredSources.length === 0 && (
                 <div className="col-span-full text-center py-12 text-secondary bg-black/10 rounded-xl">
                    <Library size={48} className="mx-auto mb-4 opacity-50" />
                    <p>No literature sources matching your search.</p>
                 </div>
               )}
             </div>
           )}
        </div>
      </div>

      <style jsx>{`
        .search-box {
           display: flex;
           align-items: center;
           padding: 0.5rem 1rem;
           border-radius: 2rem;
           border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .literature-card {
           border: 1px solid rgba(255, 255, 255, 0.05);
           border-radius: 12px;
           transition: all 0.3s ease;
        }
        
        .literature-card:hover {
           border-color: var(--accent-primary);
           transform: translateY(-2px);
           box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        }
        
        /* Utility classes to avoid importing full tailwind */
        .flex { display: flex; }
        .flex-col { flex-direction: column; }
        .justify-between { justify-content: space-between; }
        .justify-center { justify-content: center; }
        .items-center { align-items: center; }
        .items-start { align-items: flex-start; }
        .w-full { width: 100%; }
        .w-64 { width: 16rem; }
        .grid { display: grid; }
        .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
        @media (min-width: 768px) {
           .md\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        .gap-2 { gap: 0.5rem; }
        .gap-3 { gap: 0.75rem; }
        .gap-4 { gap: 1rem; }
        .mb-4 { margin-bottom: 1rem; }
        .mb-6 { margin-bottom: 1.5rem; }
        .ml-2 { margin-left: 0.5rem; }
        .mx-auto { margin-left: auto; margin-right: auto; }
        .p-3 { padding: 0.75rem; }
        .p-4 { padding: 1rem; }
        .p-6 { padding: 1.5rem; }
        .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
        .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
        .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
        .top-2 { top: 0.5rem; }
        .right-2 { right: 0.5rem; }
        .bg-transparent { background-color: transparent; }
        .bg-black\\/10 { background-color: rgba(0, 0, 0, 0.1); }
        .bg-black\\/20 { background-color: rgba(0, 0, 0, 0.2); }
        .bg-accent\\/10 { background-color: rgba(var(--accent-rgb), 0.1); }
        .bg-accent\\/20 { background-color: rgba(var(--accent-rgb), 0.2); }
        .hover\\:bg-accent\\/20:hover { background-color: rgba(var(--accent-rgb), 0.2); }
        .text-accent { color: var(--accent-primary); }
        .text-secondary { color: var(--text-secondary); }
        .text-primary { color: var(--text-primary); }
        .font-semibold { font-weight: 600; }
        .text-sm { font-size: 0.875rem; }
        .text-lg { font-size: 1.125rem; }
        .italic { font-style: italic; }
        .text-center { text-align: center; }
        .rounded-xl { border-radius: 0.75rem; }
        .rounded-lg { border-radius: 0.5rem; }
        .rounded-full { border-radius: 9999px; }
        .border { border-width: 1px; }
        .border-white\\/5 { border-color: rgba(255, 255, 255, 0.05); }
        .relative { position: relative; }
        .absolute { position: absolute; }
        .opacity-50 { opacity: 0.5; }
        .opacity-30 { opacity: 0.3; }
        .mt-auto { margin-top: auto; }
        .col-span-full { grid-column: 1 / -1; }
        .border-none { border: none; }
        .outline-none { outline: none; }
        .transition-colors { transition-property: color, background-color, border-color, text-decoration-color, fill, stroke; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms; }
      `}</style>
    </div>
  );
}
