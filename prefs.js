// ═══════════════════════════════════════════════
// CFA.DUO — Preferências compartilhadas (tema, cor, meta, nome)
// Incluído no <head> de index/lesson/review e aplicado antes do paint.
// ═══════════════════════════════════════════════
window.CFA_PREFS_DEFAULT = { name:'Candidato CFA', dailyGoal:20, theme:'dark', accent:'gold' };

window.CFA_ACCENTS = {
  gold:   ['#f0a500', '#c88000'],
  blue:   ['#4a9eff', '#2d7fd6'],
  green:  ['#00d97e', '#00a85f'],
  purple: ['#a06bff', '#7b45e0'],
  pink:   ['#ff5d8f', '#e03a6e'],
};

window.CFA_THEMES = {
  dark:  { bg:'#0f0f1a', surface:'#1a1a2e', surface2:'#252540', text:'#e8e8f0', muted:'#7878a0', border:'#2a2a48', nav:'rgba(26,26,46,.92)' },
  light: { bg:'#f4f5fb', surface:'#ffffff', surface2:'#eef0f7', text:'#1a1a2e', muted:'#6b6b85', border:'#d9dcea', nav:'rgba(255,255,255,.92)' },
};

function loadPrefs() {
  try {
    const r = localStorage.getItem('cfa_prefs');
    return Object.assign({}, window.CFA_PREFS_DEFAULT, r ? JSON.parse(r) : {});
  } catch(e) { return Object.assign({}, window.CFA_PREFS_DEFAULT); }
}
function savePrefs(p) { try { localStorage.setItem('cfa_prefs', JSON.stringify(p)); } catch(e){} }

function applyPrefs(p) {
  p = p || loadPrefs();
  const root = document.documentElement;
  const acc = window.CFA_ACCENTS[p.accent] || window.CFA_ACCENTS.gold;
  root.style.setProperty('--gold', acc[0]);
  root.style.setProperty('--gold-dk', acc[1]);
  const th = window.CFA_THEMES[p.theme] || window.CFA_THEMES.dark;
  root.style.setProperty('--bg', th.bg);
  root.style.setProperty('--surface', th.surface);
  root.style.setProperty('--surface2', th.surface2);
  root.style.setProperty('--text', th.text);
  root.style.setProperty('--muted', th.muted);
  root.style.setProperty('--border', th.border);
  root.style.setProperty('--nav-bg', th.nav);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', th.bg);
}

// aplica imediatamente para evitar flash
applyPrefs();
