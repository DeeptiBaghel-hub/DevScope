import React from 'react';
import { GoStar, GoRepoForked } from 'react-icons/go';
import { FiClock, FiExternalLink } from 'react-icons/fi';
import { colorFor } from '../utils/languageColors';
import { timeAgo, formatNumber } from '../utils/insights';

// Shared by the Repositories tab and the Discover tab.
// The title link is stretched over the whole card (CSS), while the owner button stays clickable.
function RepoCard({ repo, onOwnerClick }) {
  const when = repo.pushed_at || repo.created_at;
  const title = onOwnerClick ? repo.full_name : repo.name;
  return (
    <div className="card repo">
      <h3>
        <a className="stretched" href={repo.html_url} target="_blank" rel="noreferrer">{title}</a>
        {repo.fork && <span className="badge">fork</span>} <FiExternalLink size={13} className="muted" />
      </h3>
      {onOwnerClick && repo.owner && (
        <button className="owner" onClick={() => onOwnerClick(repo.owner.login)} title={`View @${repo.owner.login}'s profile`}>
          <img src={repo.owner.avatar_url} alt="" loading="lazy" /> @{repo.owner.login}
        </button>
      )}
      <p>{repo.description || 'No description provided.'}</p>
      {repo.topics && repo.topics.length > 0 && (
        <div className="tags">{repo.topics.slice(0, 4).map((t) => <span key={t} className="tag">{t}</span>)}</div>
      )}
      <div className="repo-foot">
        {repo.language && <span><i className="dot" style={{ background: colorFor(repo.language) }} /> {repo.language}</span>}
        <span><GoStar /> {formatNumber(repo.stargazers_count)}</span>
        <span><GoRepoForked /> {formatNumber(repo.forks_count)}</span>
        <span><FiClock /> {timeAgo(when)}</span>
      </div>
    </div>
  );
}

export default RepoCard;
