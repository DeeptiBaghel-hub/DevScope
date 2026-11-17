import { createContext, useEffect, useCallback, useReducer } from 'react';
import GithubReducer from './GithubReducer';
import { getProfile, getRateLimit } from '../services/api';

const GithubContext = createContext();

const DEFAULT_USER = 'github';
const RECENT_KEY = 'devscope-recent';
const FAV_KEY = 'devscope-favorites';

const loadList = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
};

// Allows shareable links such as https://your-app.com/?user=torvalds
const initialUser = () => new URLSearchParams(window.location.search).get('user') || DEFAULT_USER;

const GithubProvider = ({ children }) => {
  const startUser = initialUser();
  const initialState = {
    searchUser: startUser,
    showSearch: startUser,
    githubUser: {},
    followersFile: [],
    followingsFile: [],
    language: {},
    starLang: {},
    repos: [],
    recent: loadList(RECENT_KEY),
    favorites: loadList(FAV_KEY),
    events: [],
    stars: [],
    forks: [],
    totalStars: 0,
    totalForks: 0,
    requests: 60,
    limit: 60,
    isLoading: true,
    slowServer: false,
    isError: false,
    errMsg: '',
    showMsgBox: false,
  };

  const [state, dispatch] = useReducer(GithubReducer, initialState);

  const showError = useCallback((type, payload) => {
    dispatch({ type, payload });
    setTimeout(() => dispatch({ type: 'CANCEL_BOX', payload: false }), 3000);
  }, []);

  const checkLimit = useCallback(async () => {
    try {
      const { data } = await getRateLimit();
      dispatch({ type: 'CHECK_LIMIT', payload: { remaining: data.remaining, limit: data.limit } });
    } catch {
      // The budget indicator is a nicety; never show an error toast for it.
    }
  }, []);

  const fetchGihubUser = useCallback(async (username) => {
    dispatch({ type: 'LOADING' });
    // Free hosting sleeps when idle; tell the user why the first request is slow.
    const wakeTimer = setTimeout(() => dispatch({ type: 'SLOW_SERVER', payload: true }), 4000);
    try {
      const { data } = await getProfile(username);
      dispatch({ type: 'GET_GITHUBER', payload: data.user });
      dispatch({ type: 'GET_REPOS', payload: data.repos });
      dispatch({ type: 'GET_FOLLOWERS', payload: [...data.followers].reverse() });
      dispatch({ type: 'GET_FOLLOWINGS', payload: [...data.following].reverse() });
      dispatch({ type: 'GET_EVENTS', payload: data.events });

      const url = new URL(window.location);
      url.searchParams.set('user', data.user.login);
      window.history.replaceState({}, '', url);
      dispatch({ type: 'ADD_RECENT', payload: data.user.login });
    } catch (err) {
      const status = err.response && err.response.status;
      const code = err.response && err.response.data && err.response.data.error && err.response.data.error.code;
      if (status === 404 || status === 400) {
        showError('NO_USER_ERROR', code === 'invalid_username' ? 'Invalid username' : 'No Such User');
      } else if (status === 429) {
        showError('REACH_LIMIT_ERROR', 'Rate limit reached, try again shortly');
      } else if (!err.response) {
        showError('FETCH_ERROR', 'Cannot reach the server. It may be waking up, try again in a minute.');
      } else {
        showError('FETCH_ERROR', 'errors in fetching data');
      }
    } finally {
      clearTimeout(wakeTimer);
      dispatch({ type: 'SLOW_SERVER', payload: false });
      checkLimit();
    }
  }, [checkLimit, showError]);

  useEffect(() => {
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(state.recent)); } catch { /* ignore */ }
  }, [state.recent]);

  useEffect(() => {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites)); } catch { /* ignore */ }
  }, [state.favorites]);

  useEffect(() => {
    fetchGihubUser(startUser);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchGihubUser]);

  return (
    <GithubContext.Provider value={{ ...state, fetchGihubUser, dispatch }}>
      {children}
    </GithubContext.Provider>
  );
};

export { GithubContext, GithubProvider };
