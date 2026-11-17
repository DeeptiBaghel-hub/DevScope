import React from 'react';

class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error('DevScope crashed:', error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="card error-card" role="alert">
        <h2>Something broke 😕</h2>
        <p className="muted">An unexpected error occurred while drawing this page.</p>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}

export default ErrorBoundary;
