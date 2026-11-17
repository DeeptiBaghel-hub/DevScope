import React from 'react';

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        Designed &amp; built by <strong>Deepti Baghel</strong> · B.Tech CSE, GLA University ·{' '}
        <a href="https://github.com/DeeptiBaghel-hub">GitHub</a> ·{' '}
        <a href="https://www.linkedin.com/in/deepti-baghel-a37491327">LinkedIn</a>
        <div style={{ marginTop: '.4rem' }}>DevScope © {new Date().getFullYear()}</div>
      </div>
    </footer>
  );
}

export default Footer;
