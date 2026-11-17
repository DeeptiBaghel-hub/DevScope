import React, { useEffect, useState } from 'react';
import { getTrending } from '../services/api';
import RepoCard from './RepoCard';

const LANGUAGES = ['', 'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Swift', 'Kotlin', 'Dart', 'HTML', 'Jupyter Notebook'];
const PERIODS = [['day', 'Today'], ['week', 'This week'], ['month', 'This month']];

function errorMessage(err) {
  const status = err.response && err.response.status;
  if (status === 429) return "GitHub's search limit was reached. Please try again in a minute.";
  if (!err.response) return 'Cannot reach the server. It may be waking up, try again in a minute.';
  return 'Could not load trending repositories.';
}

function Discover({ onOpenProfile }) {
  const [language, setLanguage] = useState('');
  const [period, setPeriod] = useState('week');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const { data } = await getTrending({ language, period });
        if (!cancelled) setItems(data.items);
      } catch (err) {
        if (!cancelled) { setItems([]); setError(errorMessage(err)); }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [language, period]);

  return (
    <div className="fade-in">
      <div className="toolbar">
        <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language">
          <option value="">All languages</option>
          {LANGUAGES.filter(Boolean).map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Time range">
          {PERIODS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </div>
      <p className="muted section-gap">Newest repositories ranked by stars · refreshed at most once an hour</p>

      {loading && <div className="repo-grid">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton" style={{ height: 170 }} />)}</div>}
      {!loading && error && <div className="card error-card" role="alert"><p>{error}</p></div>}
      {!loading && !error && items.length === 0 && <div className="card empty">No repositories found for this filter.</div>}
      {!loading && !error && items.length > 0 && (
        <div className="repo-grid">
          {items.map((r) => <RepoCard key={r.full_name} repo={r} onOwnerClick={onOpenProfile} />)}
        </div>
      )}
    </div>
  );
}

export default Discover;
