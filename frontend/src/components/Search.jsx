import React, { useContext, useEffect, useRef, useState } from 'react';
import { GoMarkGithub } from 'react-icons/go';
import { GithubContext } from '../context/GithubContext';
import { searchUsers } from '../services/api';
import useDebouncedValue from '../hooks/useDebouncedValue';

const SUGGESTED = ['DeeptiBaghel-hub', 'torvalds', 'gaearon', 'sindresorhus', 'tj'];
const VALID_PREFIX = /^[a-z0-9-]{2,39}$/i;

function Search() {
  const { fetchGihubUser, requests, dispatch, showSearch, recent, favorites } = useContext(GithubContext);
  const inputRef = useRef(null);

  // Autocomplete state. `typing` is true only while the user edits the box, so selecting a
  // suggestion (or loading a profile) never triggers another suggestion request.
  const [typing, setTyping] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const query = useDebouncedValue(showSearch.trim(), 350);

  // Press "/" anywhere to focus the search box.
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current && inputRef.current.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Fetch suggestions once the debounced query has caught up with what is in the box
  // (otherwise we would search for stale text); ignore responses that arrive out of order.
  const current = showSearch.trim();
  useEffect(() => {
    if (!typing || query !== current || !VALID_PREFIX.test(query)) {
      setSuggestions([]);
      return undefined;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data } = await searchUsers(query);
        if (!cancelled) {
          setSuggestions(data.items || []);
          setActive(-1);
        }
      } catch {
        if (!cancelled) setSuggestions([]); // suggestions are a nicety, so fail silently
      }
    })();
    return () => { cancelled = true; };
  }, [query, current, typing]);

  const go = (name) => {
    const username = name.trim();
    setTyping(false);
    setOpen(false);
    if (requests > 0 && username) {
      fetchGihubUser(username);
      dispatch({ type: 'SEARCH_USER', payload: username });
    }
  };

  const showList = open && typing && suggestions.length > 0;

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (!showList) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % suggestions.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1)); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); go(suggestions[active].login); }
  };

  const chips = recent.length ? recent : SUGGESTED;

  return (
    <section className="hero">
      <div className="container">
        <h1>Explore any <span>GitHub profile</span></h1>
        <p>Languages, stars, forks, repositories and insights — all in one beautiful dashboard.</p>
        <div className="search-box">
          <form className="search" onSubmit={(e) => { e.preventDefault(); go(showSearch); }}>
            <GoMarkGithub className="lead" size={20} />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded={showList}
              aria-controls="user-suggestions"
              aria-autocomplete="list"
              aria-activedescendant={showList && active >= 0 ? `suggestion-${active}` : undefined}
              autoComplete="off"
              placeholder="Search a GitHub username…"
              aria-label="GitHub username"
              value={showSearch}
              onChange={(e) => {
                dispatch({ type: 'CHANGE_SEARCH', payload: e.target.value });
                setTyping(true);
                setOpen(true);
              }}
              onKeyDown={onKeyDown}
              onBlur={() => setOpen(false)}
              onFocus={() => setOpen(true)}
            />
            <span className="kbd" aria-hidden="true">/</span>
            <button className="btn btn-primary" disabled={requests === 0}>Search</button>
          </form>
          {showList && (
            <ul id="user-suggestions" className="suggest" role="listbox" aria-label="Username suggestions">
              {suggestions.map((u, i) => (
                <li
                  key={u.login}
                  id={`suggestion-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={i === active ? 'active' : ''}
                  onMouseDown={(e) => { e.preventDefault(); go(u.login); }}
                  onMouseEnter={() => setActive(i)}
                >
                  <img src={u.avatar_url} alt="" loading="lazy" />
                  <span>@{u.login}</span>
                  {u.type === 'Organization' && <span className="badge">Org</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
        {favorites.length > 0 && (
          <div className="chips">
            <span className="muted">★ Saved:</span>
            {favorites.map((u) => (
              <button key={u} className="chip saved" onClick={() => go(u)}>@{u}</button>
            ))}
          </div>
        )}
        <div className="chips">
          <span className="muted">{recent.length ? 'Recent:' : 'Try:'}</span>
          {chips.map((u) => (
            <button key={u} className="chip" onClick={() => go(u)}>@{u}</button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Search;
