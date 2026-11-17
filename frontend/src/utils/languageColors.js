export const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572a5', Java: '#b07219',
  'C++': '#f34b7d', C: '#808080', 'C#': '#178600', HTML: '#e34c26', CSS: '#7c5cff',
  Shell: '#89e051', Go: '#00add8', Rust: '#dea584', PHP: '#4f5d95', Ruby: '#701516',
  Swift: '#f05138', Kotlin: '#a97bff', Dart: '#00b4ab', Vue: '#41b883', SCSS: '#c6538c',
  Jupyter_Notebook: '#da5b0b', 'Jupyter Notebook': '#da5b0b', Dockerfile: '#384d54',
};

const FALLBACK = ['#6d5efc', '#22d3ee', '#f472b6', '#fbbf24', '#34d399', '#fb7185', '#60a5fa', '#a78bfa'];

export const colorFor = (lang, i = 0) => LANG_COLORS[lang] || FALLBACK[i % FALLBACK.length];
