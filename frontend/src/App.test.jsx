import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';
import * as api from './services/api';

vi.mock('chart.js/auto', () => ({
  default: function Chart() { this.destroy = () => {}; },
}));
vi.mock('./services/api');

const user = {
  login: 'octo', name: 'Octo Cat', bio: 'Builds things', avatar_url: 'x.png', html_url: 'https://github.com/octo',
  followers: 12, following: 3, public_repos: 2, public_gists: 0, type: 'User', created_at: '2020-01-01T00:00:00Z',
};
const repos = [
  { name: 'alpha', description: 'First repo', html_url: 'u', language: 'JavaScript', topics: ['react'], fork: false, stargazers_count: 5, forks_count: 1, updated_at: '2025-01-01T00:00:00Z', pushed_at: '2025-01-01T00:00:00Z' },
  { name: 'beta', description: 'Second repo', html_url: 'u', language: 'Python', topics: [], fork: true, stargazers_count: 1, forks_count: 0, updated_at: '2025-01-01T00:00:00Z', pushed_at: '2025-01-01T00:00:00Z' },
];

const trendingRepo = {
  name: 'hot', full_name: 'someone/hot', description: 'Trending thing', html_url: 'h', language: 'Python', topics: ['ai'],
  stargazers_count: 900, forks_count: 40, created_at: '2025-01-01T00:00:00Z', owner: { login: 'someone', avatar_url: 'o.png' },
};

const profile = {
  user, repos,
  followers: [{ login: 'fan1', avatar_url: 'a' }], following: [], events: [],
  meta: { partial: false },
};

beforeEach(() => {
  HTMLCanvasElement.prototype.getContext = () => ({ createLinearGradient: () => ({ addColorStop: () => {} }) });
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');
  api.getProfile.mockResolvedValue({ data: profile });
  api.getRateLimit.mockResolvedValue({ data: { remaining: 50, limit: 60 } });
  api.searchUsers.mockResolvedValue({ data: { items: [] } });
  api.getTrending.mockResolvedValue({ data: { items: [trendingRepo] } });
});

test('loads and shows the default profile with totals', async () => {
  render(<App />);
  expect(await screen.findByText('Octo Cat')).toBeInTheDocument();
  expect(screen.getByText('total stars')).toBeInTheDocument();
  expect(screen.getByText('50/60', { exact: false })).toBeInTheDocument();
});

test('searching an unknown user shows a friendly error', async () => {
  render(<App />);
  await screen.findByText('Octo Cat');
  api.getProfile.mockRejectedValueOnce({ response: { status: 404, data: { error: { code: 'not_found' } } } });
  fireEvent.change(screen.getByLabelText('GitHub username'), { target: { value: 'nobody-here' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  expect(await screen.findByText('Oops! 😕')).toBeInTheDocument();
  expect(api.getProfile).toHaveBeenLastCalledWith('nobody-here');
});

test('an unreachable backend shows a "waking up" style message', async () => {
  render(<App />);
  await screen.findByText('Octo Cat');
  api.getProfile.mockRejectedValueOnce(new Error('Network Error')); // no err.response => server unreachable
  fireEvent.change(screen.getByLabelText('GitHub username'), { target: { value: 'someone' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  expect((await screen.findAllByText(/Cannot reach the server/)).length).toBeGreaterThan(0);
});

test('repository explorer filters by text', async () => {
  render(<App />);
  await screen.findByText('Octo Cat');
  fireEvent.click(screen.getByRole('tab', { name: /Repos/ }));
  expect(await screen.findByText('alpha')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Filter repositories'), { target: { value: 'beta' } });
  await waitFor(() => expect(screen.queryByText('alpha')).not.toBeInTheDocument());
  expect(screen.getByText('beta')).toBeInTheDocument();
});

test('saving a profile persists it in localStorage', async () => {
  render(<App />);
  await screen.findByText('Octo Cat');
  fireEvent.click(screen.getByLabelText('Save profile'));
  await waitFor(() => expect(JSON.parse(localStorage.getItem('devscope-favorites'))).toEqual(['octo']));
});

test('shows a profile health score with improvement tips', async () => {
  render(<App />);
  await screen.findByText('Octo Cat');
  expect(screen.getByRole('img', { name: /Profile health score \d+ out of 100/ })).toBeInTheDocument();
  expect(screen.getByText('Biggest quick wins:')).toBeInTheDocument();
});

test('autocomplete suggests usernames and opens the chosen one', async () => {
  api.searchUsers.mockResolvedValue({ data: { items: [{ login: 'octocat', avatar_url: 'a', type: 'User' }, { login: 'octopus', avatar_url: 'b', type: 'User' }] } });
  render(<App />);
  await screen.findByText('Octo Cat');
  fireEvent.change(screen.getByLabelText('GitHub username'), { target: { value: 'octo' } });
  const option = await screen.findByRole('option', { name: /octocat/ });
  expect(api.searchUsers).toHaveBeenCalledWith('octo'); // debounced: one call for the final text
  fireEvent.mouseDown(option);
  await waitFor(() => expect(api.getProfile).toHaveBeenLastCalledWith('octocat'));
  await waitFor(() => expect(screen.queryByRole('option')).not.toBeInTheDocument());
});

test('autocomplete does not call the API for a single character', async () => {
  render(<App />);
  await screen.findByText('Octo Cat');
  fireEvent.change(screen.getByLabelText('GitHub username'), { target: { value: 'o' } });
  await new Promise((r) => setTimeout(r, 500));
  expect(api.searchUsers).not.toHaveBeenCalled();
});

test('Discover tab lists trending repos and opens an owner profile', async () => {
  render(<App />);
  await screen.findByText('Octo Cat');
  fireEvent.click(screen.getByRole('tab', { name: /Discover/ }));
  expect(await screen.findByText('someone/hot')).toBeInTheDocument();
  expect(api.getTrending).toHaveBeenLastCalledWith({ language: '', period: 'week' });

  fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'Python' } });
  await waitFor(() => expect(api.getTrending).toHaveBeenLastCalledWith({ language: 'Python', period: 'week' }));

  fireEvent.click(await screen.findByRole('button', { name: /@someone/ }));
  await waitFor(() => expect(api.getProfile).toHaveBeenLastCalledWith('someone'));
  expect(await screen.findByRole('tab', { name: /Overview/, selected: true })).toBeInTheDocument();
});

test('Discover shows a friendly message when GitHub search is rate limited', async () => {
  api.getTrending.mockRejectedValue({ response: { status: 429 } });
  render(<App />);
  await screen.findByText('Octo Cat');
  fireEvent.click(screen.getByRole('tab', { name: /Discover/ }));
  expect(await screen.findByText(/search limit was reached/)).toBeInTheDocument();
});

test('a shared compare link opens the Compare tab and runs the comparison', async () => {
  window.history.replaceState({}, '', '/?compare=octo,other');
  render(<App />);
  expect(await screen.findByText('Head-to-head profile shape')).toBeInTheDocument();
  expect(api.getProfile).toHaveBeenCalledWith('other');
});
