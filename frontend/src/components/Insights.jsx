import React, { useContext, useMemo } from 'react';
import { FiZap } from 'react-icons/fi';
import { GithubContext } from '../context/GithubContext';
import { computeInsights, timeAgo } from '../utils/insights';

function Insights() {
  const { repos, githubUser } = useContext(GithubContext);
  const i = useMemo(() => computeInsights(repos, githubUser), [repos, githubUser]);

  const rows = [
    ['Top language', i.topLanguage || '—'],
    ['Languages used', i.languageCount],
    ['Most starred repo', i.topRepo ? `${i.topRepo.name} (★ ${i.topRepo.stargazers_count})` : '—'],
    ['Avg. stars / repo', i.avgStars],
    ['Original vs forked', `${i.originalRepos} / ${i.forkedRepos}`],
    ['Last pushed', timeAgo(i.lastPush)],
    ['Account age', i.accountAgeYears === null ? '—' : `${i.accountAgeYears} yrs`],
  ];

  return (
    <div className="card">
      <div className="card-title"><FiZap /> Profile insights</div>
      <div className="insights">
        {rows.map(([k, v]) => (
          <div className="insight" key={k}><span>{k}</span><b>{v}</b></div>
        ))}
      </div>
    </div>
  );
}

export default Insights;
