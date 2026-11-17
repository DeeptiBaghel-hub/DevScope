import React, { useContext, useMemo, useState } from 'react';
import { GithubContext } from '../context/GithubContext';
import RepoCard from './RepoCard';

const SORTERS = {
  stars: (a, b) => b.stargazers_count - a.stargazers_count,
  forks: (a, b) => b.forks_count - a.forks_count,
  updated: (a, b) => new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0),
  name: (a, b) => a.name.localeCompare(b.name),
};

function RepoExplorer() {
  const { repos } = useContext(GithubContext);
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState('all');
  const [sort, setSort] = useState('stars');
  const [type, setType] = useState('all');

  const languages = useMemo(() => [...new Set(repos.map((r) => r.language).filter(Boolean))].sort(), [repos]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repos
      .filter((r) => lang === 'all' || r.language === lang)
      .filter((r) => type === 'all' || (type === 'forks' ? r.fork : !r.fork))
      .filter((r) => !q || r.name.toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q) || r.topics.some((t) => t.includes(q)))
      .sort(SORTERS[sort]);
  }, [repos, query, lang, sort, type]);

  return (
    <div className="fade-in">
      <div className="toolbar">
        <input type="search" placeholder="Filter by name, description or topic…" aria-label="Filter repositories" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
          <option value="all">All languages</option>
          {languages.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Repository type">
          <option value="all">All repos</option>
          <option value="sources">Original only</option>
          <option value="forks">Forks only</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
          <option value="stars">Most stars</option>
          <option value="forks">Most forks</option>
          <option value="updated">Recently pushed</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>
      <p className="muted section-gap">Showing {filtered.length} of {repos.length} repositories{repos.length === 100 ? ' (first 100 loaded)' : ''}</p>

      {filtered.length === 0 ? (
        <div className="card empty">No repositories match your filters.</div>
      ) : (
        <div className="repo-grid">
          {filtered.map((r) => <RepoCard key={r.name} repo={r} />)}
        </div>
      )}
    </div>
  );
}

export default RepoExplorer;
