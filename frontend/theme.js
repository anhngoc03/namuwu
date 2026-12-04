// Theme before first paint (no flash): saved ☼/☾ choice, else follow the system.
// A separate file (not inline) so the Content-Security-Policy can forbid inline scripts.
// colour theme (⚙︎ → Colours), Chocomint until one is picked
try { var pl = localStorage.getItem('namuwu_palette'); document.documentElement.setAttribute('data-palette', /^(chocomint|strawberry|blueberry|matcha|taro|peach)$/.test(pl) ? pl : 'chocomint'); } catch (e) { document.documentElement.setAttribute('data-palette', 'chocomint'); }
try { var t = localStorage.getItem('henlo_theme'); if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t); } catch (e) {}
// Until app.js has opened the page the URL asks for, show only the village sky —
// never a flash of the old Home page that's still in the HTML.
document.documentElement.classList.add('booting');
