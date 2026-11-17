import React from 'react';

function Error({ message }) {
  return (
    <div className="card error-card fade-in">
      <h2>Oops! 😕</h2>
      <p className="muted">{message || 'Something went wrong.'}</p>
      <p className="muted" style={{ marginTop: '.5rem' }}>Check the username and try again.</p>
    </div>
  );
}

export default Error;
