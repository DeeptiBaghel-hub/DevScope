import React, { useContext, useMemo, useState } from 'react';
import { FiHeart, FiCheck, FiCircle } from 'react-icons/fi';
import { GithubContext } from '../context/GithubContext';
import { computeHealth } from '../utils/health';

const R = 44;
const CIRC = 2 * Math.PI * R;

function HealthCard() {
  const { githubUser, repos, events } = useContext(GithubContext);
  const [showAll, setShowAll] = useState(false);
  const health = useMemo(() => computeHealth(githubUser, repos, events), [githubUser, repos, events]);
  const color = health.score >= 70 ? '#16a34a' : health.score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="card">
      <div className="card-title"><FiHeart /> Profile health</div>
      <div className="health">
        <div className="ring" role="img" aria-label={`Profile health score ${health.score} out of 100`}>
          <svg viewBox="0 0 100 100" width="120" height="120">
            <circle cx="50" cy="50" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="9" />
            <circle
              cx="50" cy="50" r={R} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"
              strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - health.score / 100)}
              transform="rotate(-90 50 50)" style={{ transition: 'stroke-dashoffset .8s' }}
            />
          </svg>
          <div className="ring-label"><strong>{health.score}</strong><span>/ 100</span></div>
        </div>
        <div className="health-body">
          <h3>{health.grade}</h3>
          {health.tips.length > 0 ? (
            <>
              <p className="muted">Biggest quick wins:</p>
              <ul className="tips">
                {health.tips.map((t) => <li key={t.id}><b>+{t.points}</b> {t.tip}</li>)}
              </ul>
            </>
          ) : (
            <p className="muted">Nothing to fix — this profile ticks every box. 🎉</p>
          )}
        </div>
      </div>
      <button className="link-btn" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
        {showAll ? 'Hide all checks' : 'Show all checks'}
      </button>
      {showAll && (
        <ul className="checks">
          {health.checks.map((c) => (
            <li key={c.id} className={c.earned ? 'done' : ''}>
              {c.earned ? <FiCheck className="ok" /> : <FiCircle />} <span>{c.label}</span> <em>{c.points}</em>
            </li>
          ))}
        </ul>
      )}
      <p className="muted heat-note">A friendly heuristic to help you improve your profile, not an official GitHub score.</p>
    </div>
  );
}

export default HealthCard;
