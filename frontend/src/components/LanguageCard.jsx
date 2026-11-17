import React, { useContext } from 'react';
import { GoKeyboard } from 'react-icons/go';
import { GithubContext } from '../context/GithubContext';
import { colorFor } from '../utils/languageColors';

function LanguageCard() {
  const { language } = useContext(GithubContext);
  const entries = Object.entries(language).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, n]) => s + n, 0);

  return (
    <div className="card">
      <div className="card-title"><GoKeyboard /> Languages</div>
      {total === 0 ? (
        <p className="muted">No language data available.</p>
      ) : (
        <>
          <div className="lang-bar" role="img" aria-label="Language distribution">
            {entries.map(([lang, n], idx) => (
              <div key={lang} style={{ width: `${(n / total) * 100}%`, background: colorFor(lang, idx) }} title={`${lang}: ${n}`} />
            ))}
          </div>
          <div className="lang-legend">
            {entries.slice(0, 10).map(([lang, n], idx) => (
              <span key={lang}><i className="dot" style={{ background: colorFor(lang, idx) }} /> {lang} <b>{Math.round((n / total) * 100)}%</b></span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default LanguageCard;
