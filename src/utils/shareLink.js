import { CARD_THEMES } from '../data/presets';

export function readFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const rawName = (params.get('par') || '').trim().slice(0, 48);
  const theme = params.get('t');
  return {
    receivedName: rawName,
    theme: CARD_THEMES[theme] ? theme : 'disco-minuit',
  };
}

export function buildShareUrl(name, theme) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  const cleanName = (name || '').trim().slice(0, 48);
  if (cleanName) {
    url.searchParams.set('par', cleanName);
  }
  url.searchParams.set('t', theme);
  return url.toString();
}
