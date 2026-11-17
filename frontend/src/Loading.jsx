import React, { useContext } from 'react';
import { GithubContext } from './context/GithubContext';

function Loading() {
  const { slowServer } = useContext(GithubContext);
  return (
    <div aria-busy="true" aria-label="Loading profile">
      {slowServer && (
        <div className="card wake-note" role="status">
          ⏳ The free server is waking up after being idle — this can take up to a minute. Hang tight!
        </div>
      )}
      <div className="grid profile-layout">
        <div className="skeleton" style={{ height: 420 }} />
        <div className="stack">
          <div className="skeleton" style={{ height: 120 }} />
          <div className="skeleton" style={{ height: 280 }} />
        </div>
      </div>
    </div>
  );
}

export default Loading;
