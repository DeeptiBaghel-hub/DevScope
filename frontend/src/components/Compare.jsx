import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { FiLink, FiCheck } from 'react-icons/fi';
import { GithubContext } from '../context/GithubContext';
import { getProfile } from '../services/api';
import { computeInsights, formatNumber } from '../utils/insights';
import { toRadarData } from '../utils/compare';
import Radar from './charts/Radar';

async function loadProfile(username) {
  const { data: { user, repos } } = await getProfile(username);
  const stars = repos.reduce((t, r) => t + r.stargazers_count, 0);
  const forks = repos.reduce((t, r) => t + r.forks_count, 0);
  const insights = computeInsights(repos, user);
  return { user, stars, forks, topLanguage: insights.topLanguage || '—', age: insights.accountAgeYears };
}

const METRICS = [
  { label: 'Followers', get: (p) => p.user.followers, numeric: true },
  { label: 'Public repos', get: (p) => p.user.public_repos, numeric: true },
  { label: 'Total stars', get: (p) => p.stars, numeric: true },
  { label: 'Total forks', get: (p) => p.forks, numeric: true },
  { label: 'Account age (yrs)', get: (p) => p.age, numeric: true },
  { label: 'Top language', get: (p) => p.topLanguage, numeric: false },
];
const RADAR_METRICS = METRICS.filter((m) => m.numeric);

const fromUrl = () => {
  const [a = '', b = ''] = (new URLSearchParams(window.location.search).get('compare') || '').split(',');
  return [a.trim(), b.trim()];
};

function Compare() {
  const { githubUser, requests } = useContext(GithubContext);
  const [urlA, urlB] = fromUrl();
  const [a, setA] = useState(urlA || (githubUser && githubUser.login) || '');
  const [b, setB] = useState(urlB);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const autoRan = useRef(false);

  const run = useCallback(async (nameA, nameB) => {
    if (!nameA.trim() || !nameB.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const [pa, pb] = await Promise.all([loadProfile(nameA.trim()), loadProfile(nameB.trim())]);
      setResult([pa, pb]);
      const url = new URL(window.location);
      url.searchParams.set('compare', `${pa.user.login},${pb.user.login}`);
      window.history.replaceState({}, '', url);
    } catch (err) {
      const status = err.response && err.response.status;
      setError(
        status === 404 || status === 400 ? 'One of those users does not exist.'
          : status === 429 ? 'GitHub rate limit reached — try again later.'
            : err.response ? 'Could not load data. Please try again.'
              : 'Cannot reach the server. It may be waking up, try again in a minute.'
      );
    } finally { setLoading(false); }
  }, []);

  // Opened from a shared link (?compare=alice,bob): run the comparison automatically, once.
  useEffect(() => {
    if (!autoRan.current && urlA && urlB) {
      autoRan.current = true;
      run(urlA, urlB);
    }
  }, [urlA, urlB, run]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { window.prompt('Copy this link', window.location.href); }
  };

  return (
    <div className="fade-in">
      <form className="compare-form" onSubmit={(e) => { e.preventDefault(); run(a, b); }}>
        <input value={a} onChange={(e) => setA(e.target.value)} placeholder="First username" aria-label="First username" />
        <span className="vs">VS</span>
        <input value={b} onChange={(e) => setB(e.target.value)} placeholder="Second username" aria-label="Second username" />
        <button className="btn btn-primary" disabled={loading || requests < 4}>{loading ? 'Comparing…' : 'Compare'}</button>
      </form>

      {error && <div className="card error-card"><p>{error}</p></div>}
      {loading && <div className="skeleton" style={{ height: 360 }} />}

      {result && (
        <div className="grid two-col">
          <div className="card">
            <div className="compare-head">
              {result.map((p) => (
                <div key={p.user.login} className="compare-user">
                  <img src={p.user.avatar_url} alt={p.user.login} />
                  <h3>{p.user.name || p.user.login}</h3>
                  <span className="handle">@{p.user.login}</span>
                </div>
              ))}
            </div>
            <table className="compare-table">
              <tbody>
                {METRICS.map((m) => {
                  const [x, y] = result.map(m.get);
                  const win = m.numeric && x !== y ? (x > y ? 0 : 1) : -1;
                  return (
                    <tr key={m.label}>
                      <td className={win === 0 ? 'win' : ''}>{m.numeric ? formatNumber(x) : x}</td>
                      <td className="metric">{m.label}</td>
                      <td className={win === 1 ? 'win' : ''}>{m.numeric ? formatNumber(y) : y}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="card">
            <div className="card-title">Head-to-head profile shape</div>
            <Radar data={toRadarData(RADAR_METRICS, result[0], result[1])} names={result.map((p) => p.user.login)} />
            <p className="muted heat-note">Each axis is scaled so the leader of that metric = 100%. Hover to see the real numbers.</p>
            <button className="btn" onClick={copyLink}>{copied ? <><FiCheck /> Link copied</> : <><FiLink /> Copy comparison link</>}</button>
          </div>
        </div>
      )}
      {!result && !loading && !error && <p className="empty">Enter two usernames to compare them head-to-head.</p>}
    </div>
  );
}

export default Compare;
