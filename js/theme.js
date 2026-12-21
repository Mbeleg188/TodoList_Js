// js/theme.js
import { loadTheme } from './storage.js';

const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const themeSelect = document.querySelector('#theme-select');

// 1. Applique le thème sur <html> et synchronise le <select>
export function applyTheme(theme) {
  const isDark = theme === 'dark' || (theme === 'system' && systemDarkQuery.matches);
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';

  if (themeSelect) themeSelect.value = theme;
}

// 2. Initialise le thème au démarrage et écoute le système
export function initTheme() {
  applyTheme(loadTheme());

  systemDarkQuery.addEventListener('change', () => {
    if (loadTheme() === 'system') applyTheme('system');
  });
}

