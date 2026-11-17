import React, { useContext, useMemo } from 'react';
import { FiHash } from 'react-icons/fi';
import { GithubContext } from '../context/GithubContext';
import { topTopics } from '../utils/insights';

function TopicsCard() {
  const { repos } = useContext(GithubContext);
  const topics = useMemo(() => topTopics(repos), [repos]);
  if (topics.length === 0) return null;

  return (
    <div className="card">
      <div className="card-title"><FiHash /> Top topics</div>
      <div className="tags">
        {topics.map(([t, n]) => <span key={t} className="tag">{t}{n > 1 ? ` · ${n}` : ''}</span>)}
      </div>
    </div>
  );
}

export default TopicsCard;
