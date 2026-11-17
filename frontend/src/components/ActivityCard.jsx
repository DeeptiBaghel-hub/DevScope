import React, { useContext, useMemo } from 'react';
import { FiActivity, FiGitCommit, FiStar, FiGitBranch, FiGitPullRequest, FiAlertCircle, FiPlusCircle, FiCircle } from 'react-icons/fi';
import { GithubContext } from '../context/GithubContext';
import { buildHeatmap, heatLevel, describeEvent } from '../utils/activity';
import { timeAgo } from '../utils/insights';

const ICONS = { push: <FiGitCommit />, star: <FiStar />, fork: <FiGitBranch />, pr: <FiGitPullRequest />, issue: <FiAlertCircle />, create: <FiPlusCircle />, other: <FiCircle /> };

function ActivityCard() {
  const { events } = useContext(GithubContext);
  const cells = useMemo(() => buildHeatmap(events, 84), [events]);
  const max = Math.max(0, ...cells.map((c) => c.count));
  const active = cells.filter((c) => c.count > 0).length;
  const feed = events.slice(0, 6);

  return (
    <div className="card">
      <div className="card-title"><FiActivity /> Recent activity</div>
      {events.length === 0 ? (
        <p className="muted">No recent public activity.</p>
      ) : (
        <>
          <div className="heatmap" role="img" aria-label={`Activity over the last 12 weeks: ${active} active days`}>
            {cells.map((c) => (
              <i key={c.date} className={`heat l${heatLevel(c.count, max)}`} title={`${c.date}: ${c.count} event${c.count === 1 ? '' : 's'}`} />
            ))}
          </div>
          <p className="muted heat-note">{active} active days in the last 12 weeks · based on the latest 100 public events</p>
          <ul className="feed">
            {feed.map((e) => {
              const d = describeEvent(e);
              return (
                <li key={e.id}>
                  <span className={`feed-icon ${d.kind}`}>{ICONS[d.kind]}</span>
                  <span className="feed-text">{d.text}</span>
                  <span className="muted feed-time">{timeAgo(e.created_at)}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export default ActivityCard;
