import React from 'react';
import { FiGrid, FiBookOpen, FiUsers, FiTrendingUp } from 'react-icons/fi';

const TABS = [
  { id: 'overview', label: 'Overview', icon: <FiGrid /> },
  { id: 'repos', label: 'Repos', icon: <FiBookOpen /> },
  { id: 'compare', label: 'Compare', icon: <FiUsers /> },
  { id: 'discover', label: 'Discover', icon: <FiTrendingUp /> },
];

function Tabs({ view, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {TABS.map((t) => (
        <button key={t.id} role="tab" aria-selected={view === t.id} className={`tab ${view === t.id ? 'active' : ''}`} onClick={() => onChange(t.id)}>
          {t.icon} {t.label}
        </button>
      ))}
    </div>
  );
}

export default Tabs;
