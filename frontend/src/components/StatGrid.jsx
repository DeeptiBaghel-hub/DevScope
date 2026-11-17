import React, { useContext } from 'react';
import { GoBroadcast, GoTelescope, GoRepo, GoGist, GoStar, GoRepoForked } from 'react-icons/go';
import { GithubContext } from '../context/GithubContext';
import { formatNumber } from '../utils/insights';

function StatGrid() {
  const { githubUser: u, totalStars, totalForks } = useContext(GithubContext);
  const isOrg = u.type === 'Organization';

  const stats = [
    { label: 'followers', value: isOrg ? 'N/A' : formatNumber(u.followers), icon: <GoBroadcast />, color: 'c-purple' },
    { label: 'following', value: isOrg ? 'N/A' : formatNumber(u.following), icon: <GoTelescope />, color: 'c-cyan' },
    { label: 'repositories', value: formatNumber(u.public_repos), icon: <GoRepo />, color: 'c-pink' },
    { label: 'gists', value: formatNumber(u.public_gists), icon: <GoGist />, color: 'c-amber' },
    { label: 'total stars', value: formatNumber(totalStars), icon: <GoStar />, color: 'c-amber' },
    { label: 'total forks', value: formatNumber(totalForks), icon: <GoRepoForked />, color: 'c-green' },
  ];

  return (
    <div className="stats">
      {stats.map((s) => (
        <div key={s.label} className="card stat">
          <div className={`stat-icon ${s.color}`}>{s.icon}</div>
          <div><strong>{s.value}</strong><span className="label">{s.label}</span></div>
        </div>
      ))}
    </div>
  );
}

export default StatGrid;
