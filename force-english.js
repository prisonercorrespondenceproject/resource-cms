// HACK: sveltia follows the browser's language and has no option to force one. our field labels are
// all in english and the css rules in index.html match english button labels.
// the css rules are temporary hacks, but if anyone has their browser/OS set to French they won't work.
// we don't really want to make the css rules more broad, so here we are.
// i'll add a tracking issue reference here once i make a feature request for forcing language.
const PREFS_KEY = 'sveltia-cms.prefs';
const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
localStorage.setItem(PREFS_KEY, JSON.stringify({ ...prefs, locale: 'en-US' }));
