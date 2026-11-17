import React, { useContext } from 'react';
import { GoMarkGithub } from 'react-icons/go';
import { FiMoon, FiSun, FiSearch } from 'react-icons/fi';
import { GithubContext } from './context/GithubContext';
import useTheme from './hooks/useTheme';

function Navbar() {
  const { errMsg, showMsgBox, fetchGihubUser, dispatch, requests, limit } = useContext(GithubContext);
  const [theme, toggleTheme] = useTheme();

  const home = () => {
    fetchGihubUser('github');
    dispatch({ type: 'SEARCH_USER', payload: 'github' });
  };

  return (
    <>
    <header className="navbar">
      <div className="container navbar-inner">
        <button className="logo" onClick={home} aria-label="DevScope home">
          <span className="logo-mark"><FiSearch /></span> DevScope
        </button>
        <div className="nav-actions">
          <span className={`pill ${requests < 10 ? 'low' : ''}`} title="GitHub API requests the server has left this hour">
            ⚡ {requests}/{limit}
          </span>
          <a className="icon-btn" href="https://github.com/DeeptiBaghel-hub" aria-label="Author on GitHub"><GoMarkGithub /></a>
          <button className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>
        </div>
      </div>
    </header>
    <div className={`toast ${showMsgBox ? 'show' : ''}`} role="alert">{errMsg}</div>
    </>
  );
}

export default Navbar;
