import GithubReducer, { countLanguages, starsByLanguage, topBy } from './GithubReducer';

const repos = [
  { name: 'a', language: 'JavaScript', stargazers_count: 10, forks_count: 2 },
  { name: 'b', language: 'Python', stargazers_count: 5, forks_count: 0 },
  { name: 'c', language: 'JavaScript', stargazers_count: 1, forks_count: 7 },
  { name: 'd', language: null, stargazers_count: 0, forks_count: 0 },
];

describe('repo helpers', () => {
  test('countLanguages ignores repos without a language', () => {
    expect(countLanguages(repos)).toEqual({ JavaScript: 2, Python: 1 });
  });

  test('starsByLanguage sums stars per language', () => {
    expect(starsByLanguage(repos)).toEqual({ JavaScript: 11, Python: 5 });
  });

  test('topBy sorts descending, drops zeros and does not mutate input', () => {
    const copy = [...repos];
    expect(topBy(repos, 'stargazers_count').map((r) => r.name)).toEqual(['a', 'b', 'c']);
    expect(repos).toEqual(copy);
  });
});

describe('GithubReducer', () => {
  const base = { isLoading: false, isError: false, totalStars: 0, totalForks: 0 };

  test('GET_REPOS computes totals and chart data', () => {
    const next = GithubReducer(base, { type: 'GET_REPOS', payload: repos });
    expect(next.totalStars).toBe(16);
    expect(next.totalForks).toBe(9);
    expect(next.forks[0].name).toBe('c');
  });

  test('NO_USER_ERROR sets error state', () => {
    const next = GithubReducer(base, { type: 'NO_USER_ERROR', payload: 'No Such User' });
    expect(next).toMatchObject({ isError: true, errMsg: 'No Such User', showMsgBox: true });
  });

  test('CHECK_LIMIT stores remaining and limit', () => {
    const next = GithubReducer(base, { type: 'CHECK_LIMIT', payload: { remaining: 42, limit: 60 } });
    expect(next).toMatchObject({ requests: 42, limit: 60 });
  });

  test('unknown action returns same state', () => {
    expect(GithubReducer(base, { type: 'NOPE' })).toBe(base);
  });
});
