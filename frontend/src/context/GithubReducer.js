const sum = (arr, key) => arr.reduce((total, item) => total + (item[key] || 0), 0);

export const topBy = (repos, key, n = 10) =>
  [...repos].sort((a, b) => b[key] - a[key]).slice(0, n).filter((r) => r[key] !== 0);

export const countLanguages = (repos) =>
  repos
    .map((r) => r.language)
    .filter((lang) => typeof lang === 'string')
    .reduce((all, lang) => ({ ...all, [lang]: (all[lang] || 0) + 1 }), {});

export const starsByLanguage = (repos) =>
  repos
    .filter((r) => typeof r.language === 'string')
    .reduce((all, { language, stargazers_count }) => ({
      ...all,
      [language]: (all[language] || 0) + stargazers_count,
    }), {});

const GithubReducer = (state, action) => {
  switch (action.type) {
    case 'LOADING':
      return { ...state, isError: false, isLoading: true };
    case 'SLOW_SERVER':
      return { ...state, slowServer: action.payload };
    case 'CHANGE_SEARCH':
      return { ...state, isLoading: false, showSearch: action.payload };
    case 'SEARCH_USER':
      return { ...state, isLoading: true, isError: false, showSearch: action.payload, searchUser: action.payload };
    case 'GET_GITHUBER':
      return { ...state, githubUser: action.payload };
    case 'GET_REPOS':
      return {
        ...state,
        isLoading: false,
        repos: action.payload,
        language: countLanguages(action.payload),
        starLang: starsByLanguage(action.payload),
        stars: topBy(action.payload, 'stargazers_count'),
        forks: topBy(action.payload, 'forks_count'),
        totalStars: sum(action.payload, 'stargazers_count'),
        totalForks: sum(action.payload, 'forks_count'),
      };
    case 'GET_FOLLOWERS':
      return { ...state, isLoading: false, followersFile: action.payload };
    case 'GET_FOLLOWINGS':
      return { ...state, isLoading: false, followingsFile: action.payload };
    case 'CHECK_LIMIT':
      return { ...state, isLoading: false, requests: action.payload.remaining, limit: action.payload.limit };
    case 'GET_EVENTS':
      return { ...state, events: action.payload };
    case 'TOGGLE_FAVORITE': {
      const exists = state.favorites.some((u) => u.toLowerCase() === action.payload.toLowerCase());
      return {
        ...state,
        favorites: exists
          ? state.favorites.filter((u) => u.toLowerCase() !== action.payload.toLowerCase())
          : [action.payload, ...state.favorites].slice(0, 8),
      };
    }
    case 'ADD_RECENT':
      return { ...state, recent: [action.payload, ...state.recent.filter((u) => u.toLowerCase() !== action.payload.toLowerCase())].slice(0, 5) };
    case 'CANCEL_BOX':
      return { ...state, showMsgBox: action.payload };
    case 'NO_USER_ERROR':
    case 'REACH_LIMIT_ERROR':
    case 'FETCH_ERROR':
    case 'SERVER_ERROR':
      return { ...state, isLoading: false, isError: true, errMsg: action.payload, showMsgBox: true };
    default:
      return state;
  }
};

export default GithubReducer;
