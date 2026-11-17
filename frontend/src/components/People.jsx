import React, { useContext, useState } from 'react';
import { FiUsers } from 'react-icons/fi';
import { GithubContext } from '../context/GithubContext';

const PAGE_SIZE = 10;

function People() {
  const { followersFile, followingsFile, fetchGihubUser, dispatch } = useContext(GithubContext);
  const [tab, setTab] = useState('followers');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const list = tab === 'followers' ? followersFile : followingsFile;

  const open = (login) => {
    fetchGihubUser(login);
    dispatch({ type: 'SEARCH_USER', payload: login });
  };

  const switchTab = (t) => { setTab(t); setVisible(PAGE_SIZE); };

  // Infinite scroll: reveal 10 more people when scrolled to the bottom.
  const onScroll = (e) => {
    const el = e.currentTarget;
    if (el.scrollHeight - el.scrollTop <= el.clientHeight + 1) setVisible((v) => v + PAGE_SIZE);
  };

  return (
    <div className="card">
      <div className="card-title"><FiUsers /> Network</div>
      <div className="people-tabs">
        <button className={tab === 'followers' ? 'active' : ''} onClick={() => switchTab('followers')}>Followers ({followersFile.length})</button>
        <button className={tab === 'following' ? 'active' : ''} onClick={() => switchTab('following')}>Following ({followingsFile.length})</button>
      </div>
      <div className="people-list" onScroll={onScroll}>
        {list.length === 0 ? (
          <p className="empty">{tab === 'followers' ? 'No followers yet' : 'Not following anyone'}</p>
        ) : (
          list.slice(0, visible).map(({ login, avatar_url }) => (
            <button key={login} className="person" onClick={() => open(login)}>
              <img src={avatar_url} alt="" loading="lazy" />
              <span>@{login}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default People;
