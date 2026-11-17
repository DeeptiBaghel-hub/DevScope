import React, { useContext, useState } from 'react';
import { GoLocation, GoBriefcase, GoLink, GoMarkGithub, GoCalendar } from 'react-icons/go';
import { FiShare2, FiCheck, FiDownload, FiStar } from 'react-icons/fi';
import { GithubContext } from '../context/GithubContext';

function ProfileCard() {
  const { githubUser: u, repos, totalStars, totalForks, favorites, dispatch } = useContext(GithubContext);
  const isFav = favorites.some((f) => f.toLowerCase() === u.login.toLowerCase());
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?user=${u.login}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { window.prompt('Copy this link', url); }
  };

  const exportJson = () => {
    const report = { profile: { login: u.login, name: u.name, followers: u.followers, following: u.following, public_repos: u.public_repos, created_at: u.created_at }, totalStars, totalForks, repositories: repos };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${u.login}-devscope-report.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const blog = u.blog && (u.blog.startsWith('http') ? u.blog : `https://${u.blog}`);

  return (
    <div className="card profile">
      <div className="profile-banner" />
      <div className="profile-body">
        <img className="profile-avatar" src={u.avatar_url} alt={u.name || u.login} />
        <h2>{u.name || u.login}</h2>
        <div className="handle">@{u.login} {u.type === 'Organization' && <span className="badge">Org</span>}</div>
        {u.bio && <p className="bio">{u.bio}</p>}
        <div className="meta">
          {u.location && <div><GoLocation /> {u.location}</div>}
          {u.company && <div><GoBriefcase /> {u.company}</div>}
          {blog && <div><GoLink /> <a href={blog} target="_blank" rel="noreferrer">{u.blog}</a></div>}
          {u.created_at && <div><GoCalendar /> Joined {new Date(u.created_at).toLocaleDateString('en', { month: 'short', year: 'numeric' })}</div>}
        </div>
        <div className="profile-actions">
          <a className="btn btn-primary" href={u.html_url} target="_blank" rel="noreferrer"><GoMarkGithub /> View on GitHub</a>
          <button className="btn icon" onClick={() => dispatch({ type: 'TOGGLE_FAVORITE', payload: u.login })} aria-pressed={isFav} aria-label={isFav ? 'Remove from saved profiles' : 'Save profile'} title={isFav ? 'Remove from saved' : 'Save profile'}>
            <FiStar style={isFav ? { fill: '#f59e0b', color: '#f59e0b' } : {}} />
          </button>
          <button className="btn icon" onClick={share} aria-label="Copy share link" title="Copy share link">{copied ? <FiCheck /> : <FiShare2 />}</button>
          <button className="btn icon" onClick={exportJson} aria-label="Export report as JSON" title="Download JSON report"><FiDownload /></button>
        </div>
      </div>
    </div>
  );
}

export default ProfileCard;
