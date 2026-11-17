import React, { useContext, useState } from 'react';
import { GithubProvider, GithubContext } from './context/GithubContext';
import Navbar from './Navbar';
import Search from './components/Search';
import Tabs from './components/Tabs';
import Dashboard from './Dashboard';
import Compare from './components/Compare';
import Discover from './components/Discover';
import Footer from './Footer';
import ErrorBoundary from './ErrorBoundary';

// Deep link: /?compare=alice,bob opens the Compare tab directly.
const initialView = () => (new URLSearchParams(window.location.search).get('compare') ? 'compare' : 'overview');

function Content({ view, setView }) {
  const { fetchGihubUser, dispatch } = useContext(GithubContext);

  // From the Discover tab: open a repo owner's profile on the Overview tab.
  const openProfile = (login) => {
    fetchGihubUser(login);
    dispatch({ type: 'SEARCH_USER', payload: login });
    setView('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="container">
      <Tabs view={view} onChange={setView} />
      <ErrorBoundary>
        {view === 'compare' && <Compare />}
        {view === 'discover' && <Discover onOpenProfile={openProfile} />}
        {(view === 'overview' || view === 'repos') && <Dashboard view={view} />}
      </ErrorBoundary>
    </main>
  );
}

function App() {
  const [view, setView] = useState(initialView);
  return (
    <GithubProvider>
      <Navbar />
      <Search />
      <Content view={view} setView={setView} />
      <Footer />
    </GithubProvider>
  );
}

export default App;
