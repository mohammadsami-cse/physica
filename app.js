/* Physica user interface. Uses PE (engine.js) and FORMULAS (formulas.js). */
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('physica.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('physica.' + k, JSON.stringify(v)); } catch (e) {} }
};
const { LIST, SUBJECTS } = FORMULAS;
const SUP = {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','-':'⁻','.':'·'};
const GREEK = {theta:'θ',th1:'θ₁',th2:'θ₂',thc:'θc',omega:'ω',tau:'τ',tau_c:'τ',rho:'ρ',rhoe:'ρe',lam:'λ',lamd:'λ',dlam:'Δλ',mu:'μ',eta:'η',alpha:'α',gam:'γ',gm:'γ',beta:'β',phi:'φ',Phi:'Φ',dPhi:'ΔΦ',sigma:'σ',pi:'π',eps0:'ε₀',mu0:'μ₀',k_B:'k_B',k_e:'kₑ',b_W:'b',g0:'g',lmax:'λmax',dx:'Δx',dL:'ΔL',dT:'ΔT',dU:'ΔU',dS:'ΔS'};
function pretty(eq) {
  return esc(eq)
    .replace(/sqrt\(/g, '√(')
    .replace(/\^\(([^()]*)\)/g, (m, p) => /^[-0-9.]+$/.test(p) ? [...p].map(c => SUP[c] || c).join('') : '^(' + p + ')')
    .replace(/\^(-?[0-9.]+)/g, (m, p) => [...p].map(c => SUP[c] || c).join(''))
    .replace(/[A-Za-z_][A-Za-z0-9_]*/g, w => GREEK[w] || w)
    .replace(/\*/g, '·');
}
const supify = t => String(t).replace(/\^(-?[0-9.]+)/g, (m, p) => [...p].map(c => ({'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','.':'·'})[c] || c).join(''));
const fmt = (x, sig) => supify(PE.fmt(x, sig));

// ---------- state ----------
let state = { id: 1, subj: 'All', q: '', vals: {}, units: {}, target: null, xvar: null };
let current, lastResult = null;

// ---------- formula list ----------
function renderChips() {
  $('chips').innerHTML = ['All', ...SUBJECTS].map(s => `<button class="chip" data-s="${esc(s)}" aria-pressed="${s === state.subj}">${esc(s)}</button>`).join('');
}
function matches(f) {
  if (state.subj !== 'All' && f.subj !== state.subj) return false;
  const q = state.q.trim().toLowerCase(); if (!q) return true;
  return [f.name, f.topic, f.subj, f.eq, ...Object.values(f.vars).map(v => v.name)].join(' ').toLowerCase().includes(q);
}
function renderList() {
  const items = LIST.filter(matches);
  $('fcount').textContent = items.length + ' of ' + LIST.length + ' formulas';
  $('flist').innerHTML = items.map(f => `<li><button data-id="${f.id}" aria-current="${f.id === state.id}">${esc(f.name)}<small>${esc(f.subj)} · ${esc(f.topic)}</small></button></li>`).join('') || '<li class="count">No formula matches.</li>';
}

// ---------- formula card ----------
function openFormula(id, keep) {
  current = LIST.find(f => f.id === id) || LIST[0];
  state.id = current.id;
  if (!keep) {
    state.vals = {}; state.units = {};
    for (const [s, v] of Object.entries(current.vars)) { state.vals[s] = s === current.find ? '' : String(v.def); state.units[s] = PE.Q[v.q].units[0][0]; }
    state.target = current.find; state.xvar = null;
  }
  lastResult = null;
  renderCard(); renderList(); snap();
}
function renderCard() {
  const f = current;
  let dimText;
  try { dimText = 'Dimension check passed: both sides are ' + supify(PE.checkDims(f)); } catch (e) { dimText = 'Dimension check: ' + e.message; }
  const rows = Object.entries(f.vars).map(([s, v]) => {
    const units = PE.Q[v.q].units.map(u => `<option ${u[0] === state.units[s] ? 'selected' : ''}>${esc(u[0])}</option>`).join('');
    const find = s === state.target;
    return `<div class="vrow ${find ? 'find' : ''}">
      <label for="v_${s}"><b>${pretty(s)}</b><span>${esc(v.name)}</span></label>
      <input id="v_${s}" data-s="${s}" type="text" inputmode="decimal" value="${esc(state.vals[s] ?? '')}" placeholder="${find ? 'unknown' : 'value'}" aria-label="${esc(v.name)}">
      <select id="u_${s}" data-u="${s}" aria-label="${esc(v.name)} unit">${units}</select>
      <button class="fb" data-f="${s}" aria-pressed="${find}">${find ? 'Find' : 'Find?'}</button>
    </div>`;
  }).join('');
  $('work').innerHTML = `<article class="fcard">
    <div class="fhead"><div class="tag">${esc(f.subj)} · ${esc(f.topic)}</div><h2>${esc(f.name)}</h2>
      <div class="eqbox eq">${pretty(f.eq)}</div><p class="note">${esc(f.note)}</p><div class="dim">${esc(dimText)}</div></div>
    <div class="vars">${rows}</div>
    <div class="acts"><button class="btn go" id="solve">Solve for ${pretty(state.target)}</button><button class="btn" id="example">Load example</button><button class="btn" id="clear">Clear values</button></div>
    <div id="out"></div></article>`;
}
function readInputs() {
  const known = {};
  for (const s of Object.keys(current.vars)) known[s] = { value: s === state.target ? '' : (state.vals[s] || '').trim(), unit: state.units[s] };
  return known;
}
function doSolve(save = true) {
  const out = $('out');
  try {
    const known = readInputs();
    const r = PE.solve(current, known, state.target);
    lastResult = r;
    const tv = current.vars[state.target];
    const alt = r.alternatives.length ? `<div class="alt">Other valid roots: ${r.alternatives.map(a => fmt(a) + ' ' + esc(r.unit)).join(', ')}</div>` : '';
    const steps = [
      ['Equation', pretty(current.eq)],
      ...r.steps.map(s => [{convert:'Convert to SI',rearrange:'Rearrange',substitute:'Substitute',numeric:'Method'}[s.kind], pretty(s.text)]),
      ['Result', `${pretty(state.target)} = ${fmt(r.si)} ${esc(r.siUnit)}` + (r.unit !== r.siUnit ? ` = ${fmt(r.value)} ${esc(r.unit)}` : '')]
    ];
    const knownVars = Object.keys(current.vars).filter(s => s !== state.target && +known[s].value !== 0);
    if (!state.xvar || !knownVars.includes(state.xvar)) state.xvar = knownVars[0] || null;
    out.innerHTML = `<div class="result"><span>${esc(tv.name)}</span><span class="big">${fmt(r.value)} ${esc(r.unit)}</span>${r.unit !== r.siUnit ? `<span class="si">= ${fmt(r.si)} ${esc(r.siUnit)}</span>` : ''}${alt}</div>
      <div class="steps">${steps.map(([a, b]) => `<div class="step"><span>${a}</span><code>${b}</code></div>`).join('')}</div>
      ${state.xvar ? `<div class="plot"><div class="pbar"><label for="xv">Graph ${esc(tv.name.toLowerCase())} against</label><select id="xv">${knownVars.map(s => `<option value="${s}" ${s === state.xvar ? 'selected' : ''}>${esc(current.vars[s].name)}</option>`).join('')}</select></div><canvas id="plot" height="260" aria-label="Graph of the result"></canvas></div>` : ''}`;
    if (state.xvar) drawPlot();
    if (save) addHistory(r);
  } catch (e) {
    lastResult = null;
    out.innerHTML = `<p class="err" role="alert">${esc(e.message)}</p>`;
  }
  snap();
}

// ---------- plot ----------
function drawPlot() {
  const cv = $('plot'); if (!cv) return;
  const known = readInputs();
  const pts = PE.sweep(current, known, state.target, state.xvar, 60);
  const w = cv.clientWidth, h = 260, dpr = window.devicePixelRatio || 1;
  cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
  const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, w, h);
  const css = getComputedStyle(document.body);
  const ink = css.color, soft = getComputedStyle(document.documentElement).getPropertyValue('--soft').trim() || '#888';
  if (pts.length < 2) { g.fillStyle = soft; g.fillText('Not enough valid points to draw a graph.', 10, 20); return; }
  const L = 64, R = 16, T = 12, B = 40;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (y0 === y1) { y0 -= 1; y1 += 1; }
  const pad = (y1 - y0) * 0.08; y0 -= pad; y1 += pad;
  const X = x => L + (x - x0) / (x1 - x0) * (w - L - R), Y = y => T + (1 - (y - y0) / (y1 - y0)) * (h - T - B);
  g.strokeStyle = 'rgba(128,128,128,.25)'; g.lineWidth = 1; g.font = '12px Inter, sans-serif'; g.fillStyle = soft;
  for (let i = 0; i <= 4; i++) {
    const yv = y0 + (y1 - y0) * i / 4, yy = Y(yv);
    g.beginPath(); g.moveTo(L, yy); g.lineTo(w - R, yy); g.stroke();
    g.textAlign = 'right'; g.fillText(fmt(yv, 3), L - 6, yy + 4);
    const xv = x0 + (x1 - x0) * i / 4; g.textAlign = 'center'; g.fillText(fmt(xv, 3), X(xv), h - B + 16);
  }
  const xu = state.units[state.xvar], yu = state.units[state.target];
  g.fillText(current.vars[state.xvar].name + ' (' + xu + ')', L + (w - L - R) / 2, h - 6);
  g.save(); g.translate(12, T + (h - T - B) / 2); g.rotate(-Math.PI / 2); g.fillText(current.vars[state.target].name + ' (' + yu + ')', 0, 0); g.restore();
  g.strokeStyle = '#00a862'; g.lineWidth = 2.5; g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke();
  if (lastResult) {
    const xv = +known[state.xvar].value; g.fillStyle = ink; g.beginPath(); g.arc(X(xv), Y(lastResult.value), 5, 0, 7); g.fill();
  }
}
const plotObs = new ResizeObserver(() => drawPlot());

// ---------- history ----------
function addHistory(r) {
  const h = store.get('history', []);
  h.unshift({ t: new Date().toLocaleString(), id: current.id, name: current.name, target: state.target, vals: { ...state.vals }, units: { ...state.units }, ans: fmt(r.value) + ' ' + r.unit });
  store.set('history', h.slice(0, 25)); renderHistory();
}
function renderHistory() {
  const h = store.get('history', []);
  $('htab').innerHTML = h.length ? h.map((x, i) => `<tr><td>${esc(x.t)}</td><td><button class="btn" data-h="${i}" style="min-height:36px">${esc(x.name)}</button></td><td>${pretty(x.target)} = ${esc(x.ans)}</td></tr>`).join('') : '<tr><td colspan="3" class="count">Nothing solved yet.</td></tr>';
}

// ---------- events: solver ----------
$('chips').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; state.subj = b.dataset.s; renderChips(); renderList(); snap(); });
$('q').addEventListener('input', e => { state.q = e.target.value; renderList(); });
$('flist').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) { openFormula(+b.dataset.id); doSolve(false); if (innerWidth < 860) $('work').scrollIntoView({ behavior: 'smooth' }); } });
$('work').addEventListener('input', e => { const s = e.target.dataset.s; if (s) { state.vals[s] = e.target.value; snap(); } });
$('work').addEventListener('change', e => {
  if (e.target.dataset.u) { state.units[e.target.dataset.u] = e.target.value; if (lastResult) doSolve(false); snap(); }
  if (e.target.id === 'xv') { state.xvar = e.target.value; drawPlot(); snap(); }
});
$('work').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.f) { state.target = t.dataset.f; state.vals[t.dataset.f] = ''; lastResult = null; renderCard(); snap(); }
  if (t.id === 'solve') doSolve();
  if (t.id === 'example') { openFormula(current.id); doSolve(false); }
  if (t.id === 'clear') { for (const s in state.vals) state.vals[s] = ''; lastResult = null; renderCard(); snap(); }
});
$('work').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) doSolve(); });
$('htab').addEventListener('click', e => {
  const b = e.target.closest('[data-h]'); if (!b) return; const x = store.get('history', [])[+b.dataset.h]; if (!x) return;
  state.vals = x.vals; state.units = x.units; state.target = x.target; openFormula(x.id, true); doSolve(false); $('solver').scrollIntoView({ behavior: 'smooth' });
});
$('hclear').addEventListener('click', () => { store.set('history', []); renderHistory(); });
$('hcopy').addEventListener('click', async e => {
  const h = store.get('history', []); const csv = ['time,formula,answer', ...h.map(x => [x.t, x.name, x.target + ' = ' + x.ans].map(v => '"' + String(v).replace(/"/g, '""').replace(/^[=+\-@]/, "'$&") + '"').join(','))].join('\n');
  try { await navigator.clipboard.writeText(csv); e.target.textContent = 'Copied'; } catch (err) { e.target.textContent = 'Copy not allowed here'; }
  setTimeout(() => e.target.textContent = 'Copy as CSV', 1800);
});

// ---------- simulations ----------
const LABS = [
  { id: 'proj', title: 'Projectile motion', text: 'Range, height and flight time without air resistance.',
    s: [['v', 'Launch speed (m/s)', 5, 50, 1, 25], ['a', 'Launch angle (°)', 5, 85, 1, 45]],
    draw(g, w, h, p, t) {
      const th = p.a * Math.PI / 180, gr = 9.80665, T = 2 * p.v * Math.sin(th) / gr, R = p.v * p.v * Math.sin(2 * th) / gr, H = (p.v * Math.sin(th)) ** 2 / (2 * gr);
      const sc = Math.min((w - 30) / Math.max(R, 1), (h - 30) / Math.max(H * 1.1, 1));
      const X = x => 15 + x * sc, Y = y => h - 15 - y * sc;
      line(g, X(0), Y(0), w - 10, Y(0), 'rgba(128,128,128,.4)');
      g.strokeStyle = '#00a862'; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 60; i++) { const tt = T * i / 60, x = p.v * Math.cos(th) * tt, y = p.v * Math.sin(th) * tt - gr * tt * tt / 2; i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); }
      g.stroke();
      const tt = (t % (T + 0.8)); const tc = Math.min(tt, T); dot(g, X(p.v * Math.cos(th) * tc), Y(p.v * Math.sin(th) * tc - gr * tc * tc / 2), 6);
      return [['Range', fmt(R, 4) + ' m'], ['Max height', fmt(H, 4) + ' m'], ['Flight time', fmt(T, 4) + ' s']];
    } },
  { id: 'pend', title: 'Simple pendulum', text: 'Period depends on length, not on mass (small angles).',
    s: [['L', 'Length (m)', 0.2, 3, 0.1, 1], ['a', 'Amplitude (°)', 2, 30, 1, 12]],
    draw(g, w, h, p, t) {
      const T = 2 * Math.PI * Math.sqrt(p.L / 9.80665), ang = p.a * Math.PI / 180 * Math.cos(2 * Math.PI * t / T);
      const len = (h - 50) * p.L / 3 + 20, ox = w / 2, oy = 14, bx = ox + len * Math.sin(ang), by = oy + len * Math.cos(ang);
      line(g, ox - 40, oy, ox + 40, oy, 'rgba(128,128,128,.6)'); line(g, ox, oy, bx, by, getComputedStyle(document.body).color); dot(g, bx, by, 11);
      return [['Period', fmt(T, 4) + ' s'], ['Frequency', fmt(1 / T, 4) + ' Hz']];
    } },
  { id: 'gas', title: 'Ideal gas in a piston', text: 'Change temperature or volume; pressure follows PV = nRT.',
    s: [['n', 'Amount (mol)', 0.2, 3, 0.1, 1], ['T', 'Temperature (K)', 100, 800, 10, 300], ['V', 'Volume (L)', 5, 40, 1, 20]],
    draw(g, w, h, p, t) {
      const P = p.n * 8.314462618 * p.T / (p.V / 1000);
      const bw = Math.min(w * 0.42, 200), bx = 12, by = 12, bh = h - 24, pist = by + bh * (1 - p.V / 40);
      g.strokeStyle = 'rgba(128,128,128,.7)'; g.lineWidth = 2; g.strokeRect(bx, by, bw, bh);
      g.fillStyle = 'rgba(128,128,128,.45)'; g.fillRect(bx, pist - 6, bw, 8);
      const N = Math.round(12 + p.n * 14), sp = Math.sqrt(p.T / 300);
      for (let i = 0; i < N; i++) {
        const fx = ((i * 0.6180339 + t * sp * (0.3 + (i % 5) * 0.1)) % 2), fy = ((i * 0.381966 + t * sp * (0.25 + (i % 3) * 0.12)) % 2);
        const x = bx + 6 + (bw - 12) * (fx < 1 ? fx : 2 - fx), y = pist + 6 + (by + bh - pist - 12) * (fy < 1 ? fy : 2 - fy);
        dot(g, x, y, 3);
      }
      const gx = bx + bw + 24, gw = w - gx - 10, X = v => gx + (v - 5) / 35 * gw, Pm = p.n * 8.314462618 * p.T / 0.005 * 1.05, Y = q => by + bh - q / Pm * bh;
      line(g, gx, by + bh, gx + gw, by + bh, 'rgba(128,128,128,.5)'); line(g, gx, by, gx, by + bh, 'rgba(128,128,128,.5)');
      g.strokeStyle = '#00a862'; g.lineWidth = 2; g.beginPath();
      for (let v = 5; v <= 40; v += 0.5) { const q = p.n * 8.314462618 * p.T / (v / 1000); v === 5 ? g.moveTo(X(v), Y(q)) : g.lineTo(X(v), Y(q)); } g.stroke();
      dot(g, X(p.V), Y(P), 6);
      g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--soft'); g.font = '12px Inter'; g.fillText('P–V isotherm', gx + 6, by + 14);
      return [['Pressure', fmt(P / 1000, 4) + ' kPa'], ['RMS speed (N₂)', fmt(Math.sqrt(3 * 8.314462618 * p.T / 0.028), 4) + ' m/s']];
    } },
  { id: 'rc', title: 'Charging a capacitor', text: 'Voltage rises to 63% of the supply after one time constant τ = RC.',
    s: [['R', 'Resistance (kΩ)', 0.5, 10, 0.5, 2], ['C', 'Capacitance (µF)', 50, 1000, 50, 200], ['V', 'Supply (V)', 1, 24, 1, 12]],
    draw(g, w, h, p, t) {
      const tau = p.R * 1e3 * p.C * 1e-6, tmax = 5 * tau, X = s => 34 + s / tmax * (w - 44), Y = v => h - 20 - v / p.V * (h - 36);
      line(g, 34, h - 20, w - 10, h - 20, 'rgba(128,128,128,.5)'); line(g, 34, 10, 34, h - 20, 'rgba(128,128,128,.5)');
      g.setLineDash([4, 4]); line(g, X(tau), 10, X(tau), h - 20, 'rgba(128,128,128,.7)'); line(g, 34, Y(0.632 * p.V), w - 10, Y(0.632 * p.V), 'rgba(128,128,128,.7)'); g.setLineDash([]);
      const run = (t % 4) / 4 * tmax;
      g.strokeStyle = '#00a862'; g.lineWidth = 2.5; g.beginPath();
      for (let i = 0; i <= 100; i++) { const s = run * i / 100, v = p.V * (1 - Math.exp(-s / tau)); i ? g.lineTo(X(s), Y(v)) : g.moveTo(X(s), Y(v)); } g.stroke();
      g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--soft'); g.font = '12px Inter'; g.fillText('τ', X(tau) + 4, h - 26); g.fillText('63%', 38, Y(0.632 * p.V) - 4);
      return [['Time constant τ', fmt(tau, 4) + ' s'], ['Voltage at τ', fmt(0.632 * p.V, 3) + ' V']];
    } },
  { id: 'decay', title: 'Radioactive decay', text: 'Each nucleus has the same chance to decay; half remain after each half-life.',
    s: [['T', 'Half-life (s)', 1, 10, 0.5, 3], ['N', 'Starting nuclei', 50, 400, 10, 200]],
    draw(g, w, h, p, t) {
      const run = t % (5 * p.T + 1), lam = Math.LN2 / p.T, left = p.N * Math.exp(-lam * run);
      const cols = Math.ceil(Math.sqrt(p.N * 1.6)), cell = Math.min((w * 0.45) / cols, (h - 10) / Math.ceil(p.N / cols));
      for (let i = 0; i < p.N; i++) {
        const life = -Math.log(1 - ((i * 0.6180339887) % 1)) / lam;
        g.fillStyle = life > run ? '#00a862' : 'rgba(128,128,128,.35)';
        g.beginPath(); g.arc(8 + (i % cols) * cell + cell / 2, 8 + Math.floor(i / cols) * cell + cell / 2, cell * 0.34, 0, 7); g.fill();
      }
      const gx = w * 0.52, gw = w - gx - 10, X = s => gx + s / (5 * p.T) * gw, Y = n => h - 16 - n / p.N * (h - 30);
      line(g, gx, h - 16, gx + gw, h - 16, 'rgba(128,128,128,.5)');
      g.strokeStyle = '#00a862'; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 80; i++) { const s = 5 * p.T * i / 80; i ? g.lineTo(X(s), Y(p.N * Math.exp(-lam * s))) : g.moveTo(X(s), Y(p.N)); } g.stroke();
      dot(g, X(Math.min(run, 5 * p.T)), Y(left), 5);
      return [['Time', fmt(run, 3) + ' s'], ['Expected left', Math.round(left) + ''], ['Decay constant', fmt(lam, 4) + ' 1/s']];
    } },
  { id: 'wave', title: 'Travelling wave', text: 'Wave speed equals frequency times wavelength.',
    s: [['f', 'Frequency (Hz)', 0.2, 3, 0.1, 1], ['L', 'Wavelength (m)', 0.5, 4, 0.1, 2], ['A', 'Amplitude (m)', 0.1, 1, 0.05, 0.6]],
    draw(g, w, h, p, t) {
      const span = 8, X = x => 10 + x / span * (w - 20), Y = y => h / 2 - y * (h / 2 - 16);
      line(g, 10, h / 2, w - 10, h / 2, 'rgba(128,128,128,.4)');
      g.strokeStyle = '#00a862'; g.lineWidth = 2.5; g.beginPath();
      for (let i = 0; i <= 200; i++) { const x = span * i / 200, y = p.A * Math.sin(2 * Math.PI * (x / p.L - p.f * t)); i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); } g.stroke();
      dot(g, X(2), Y(p.A * Math.sin(2 * Math.PI * (2 / p.L - p.f * t))), 6);
      return [['Wave speed', fmt(p.f * p.L, 4) + ' m/s'], ['Period', fmt(1 / p.f, 4) + ' s']];
    } },
];
function line(g, a, b, c, d, col) { g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
function dot(g, x, y, r) { g.fillStyle = '#00a862'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
const labVals = store.get('labs', {});
$('labgrid').innerHTML = LABS.map(L => `<div class="lab"><h3>${esc(L.title)}</h3><p>${esc(L.text)}</p><canvas id="c_${L.id}" aria-label="${esc(L.title)} simulation"></canvas>
  ${L.s.map(([k, lab, mn, mx, st, d]) => { const v = labVals[L.id + k] ?? d; return `<div class="sl"><label for="s_${L.id}_${k}">${esc(lab)}</label><input type="range" id="s_${L.id}_${k}" min="${mn}" max="${mx}" step="${st}" value="${v}"><output id="o_${L.id}_${k}">${v}</output></div>`; }).join('')}
  <div class="read" id="r_${L.id}"></div></div>`).join('');
$('labgrid').addEventListener('input', e => { const m = e.target.id.match(/^s_(\w+)_(\w+)$/); if (!m) return; $('o_' + m[1] + '_' + m[2]).textContent = e.target.value; labVals[m[1] + m[2]] = +e.target.value; store.set('labs', labVals); });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let visible = new Set();
const labObs = new IntersectionObserver(es => es.forEach(x => x.isIntersecting ? visible.add(x.target.id) : visible.delete(x.target.id)));
LABS.forEach(L => labObs.observe($('c_' + L.id)));
let lastRead = {};
function frame(ms) {
  const t = reduce ? 1.2 : ms / 1000;
  for (const L of LABS) {
    const cv = $('c_' + L.id); if (!visible.has(cv.id) && lastRead[L.id]) continue;
    const w = cv.clientWidth, h = 220, dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const p = {}; L.s.forEach(([k]) => p[k] = +$('s_' + L.id + '_' + k).value);
    const rd = L.draw(g, w, h, p, t); const txt = rd.map(([a, b]) => `<div>${esc(a)}<b>${esc(b)}</b></div>`).join('');
    if (lastRead[L.id] !== txt) { $('r_' + L.id).innerHTML = txt; lastRead[L.id] = txt; }
  }
  if (!reduce) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if (reduce) $('labgrid').addEventListener('input', () => requestAnimationFrame(frame));

// ---------- practice ----------
let prob = null;
const prog = store.get('progress', { att: 0, ok: 0, by: {} });
$('psub').innerHTML = ['All subjects', ...SUBJECTS].map(s => `<option>${esc(s)}</option>`).join('');
function round3(x) { return +x.toPrecision(3); }
function newProblem() {
  const sub = $('psub').value;
  const pool = LIST.filter(f => sub === 'All subjects' || f.subj === sub);
  for (let tries = 0; tries < 40; tries++) {
    const f = pool[Math.floor(Math.random() * pool.length)];
    const syms = Object.keys(f.vars); const target = syms[Math.floor(Math.random() * syms.length)];
    const known = {}; let ok = true;
    for (const s of syms) {
      const v = f.vars[s], u = PE.Q[v.q].units[0][0];
      if (s === target) { known[s] = { value: '', unit: u }; continue; }
      let val = v.def;
      if (v.q !== 'count' && v.q !== 'angle' && val !== 0) val = round3(val * (0.7 + Math.random() * 0.6));
      known[s] = { value: val, unit: u };
    }
    try { const r = PE.solve(f, known, target); if (!isFinite(r.value)) ok = false; if (ok) { prob = { f, target, known, r }; break; } } catch (e) {}
  }
  if (!prob) return;
  const { f, target, known } = prob;
  const given = Object.keys(known).filter(s => s !== target).map(s => `${esc(f.vars[s].name.toLowerCase())} = ${fmt(+known[s].value)} ${esc(known[s].unit)}`).join(', ');
  $('pq').innerHTML = `<b>${esc(f.name)}</b> <span class="count">(${esc(f.subj)})</span><br><span class="eq">${pretty(f.eq)}</span><br>Given ${given}. Find the <b>${esc(f.vars[target].name.toLowerCase())}</b>.`;
  $('punit').textContent = known[target].unit; $('pans').value = ''; $('pfb').textContent = '';
}
function check() {
  if (!prob) return; const a = parseFloat($('pans').value); if (!isFinite(a)) { $('pfb').innerHTML = '<span class="no">Type a number first.</span>'; return; }
  const ans = [prob.r.value, ...prob.r.alternatives]; const good = ans.some(x => Math.abs(a - x) <= 0.01 * Math.abs(x) + 1e-12);
  prog.att++; if (good) prog.ok++; const s = prob.f.subj; prog.by[s] = prog.by[s] || [0, 0]; prog.by[s][0]++; if (good) prog.by[s][1]++; store.set('progress', prog);
  const work = prob.r.steps.filter(x => x.kind !== 'convert').map(x => pretty(x.text)).join('<br>');
  $('pfb').innerHTML = `<span class="${good ? 'ok' : 'no'}">${good ? 'Correct.' : 'Not quite.'}</span> Answer: ${fmt(prob.r.value)} ${esc(prob.r.unit)}<br><code>${work}</code>`;
  renderProgress();
}
function renderProgress() {
  $('sAtt').textContent = prog.att; $('sOk').textContent = prog.ok; $('sPct').textContent = prog.att ? Math.round(100 * prog.ok / prog.att) + '%' : '—';
  $('sBars').innerHTML = SUBJECTS.map(s => { const [a, o] = prog.by[s] || [0, 0]; const p = a ? Math.round(100 * o / a) : 0;
    return `<div style="margin:8px 0;font-size:14px"><div class="row" style="justify-content:space-between"><span>${esc(s)}</span><span>${o}/${a}</span></div><div style="height:8px;background:var(--line);border-radius:4px"><div style="height:8px;width:${p}%;background:var(--green);border-radius:4px"></div></div></div>`; }).join('');
}
$('pnew').addEventListener('click', newProblem); $('pcheck').addEventListener('click', check);
$('pans').addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
$('sReset').addEventListener('click', () => { prog.att = 0; prog.ok = 0; prog.by = {}; store.set('progress', prog); renderProgress(); });

// ---------- calculator ----------
function runCalc() {
  const vals = {}; let err = '';
  $('cvals').value.split('\n').forEach(l => { if (!l.trim()) return; const m = l.match(/^\s*([A-Za-z_]\w*)\s*=\s*(.+)$/); if (!m) { err = 'Write each value as name = number'; return; }
    try { vals[m[1]] = PE.calc(m[2]).value; } catch (e) { err = e.message; } });
  const out = $('cout');
  if (err) { out.innerHTML = `<p class="err" style="padding:0">${esc(err)}</p>`; return; }
  try {
    const r = PE.calc($('cexpr').value, vals);
    if (r.target) out.innerHTML = `<p class="count">Solved for ${esc(r.target)} (${esc(r.method)})</p><p style="font:700 34px 'Space Grotesk',sans-serif;margin:6px 0">${esc(r.target)} = ${fmt(r.si)}</p>${r.alternatives.length ? `<p>Other roots: ${r.alternatives.map(x => fmt(x)).join(', ')}</p>` : ''}<code>${r.steps.map(s => pretty(s.text)).join('<br>')}</code>`;
    else out.innerHTML = `<p class="count">Value</p><p style="font:700 34px 'Space Grotesk',sans-serif;margin:6px 0">${fmt(r.value, 8)}</p>`;
  } catch (e) { out.innerHTML = `<p class="err" style="padding:0">${esc(e.message)}</p>`; }
}
$('crun').addEventListener('click', runCalc);
$('cexpr').addEventListener('keydown', e => { if (e.key === 'Enter') runCalc(); });
document.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => { $('cexpr').value = b.dataset.ex; $('cvals').value = ''; runCalc(); }));

// ---------- unit converter ----------
const QNAMES = { length: 'Length', mass: 'Mass', time: 'Time', temp: 'Temperature', pressure: 'Pressure', volume: 'Volume', energy: 'Energy', power: 'Power', force: 'Force', velocity: 'Speed', accel: 'Acceleration', angle: 'Angle', area: 'Area', frequency: 'Frequency', charge: 'Charge', capacitance: 'Capacitance', bfield: 'Magnetic field', wavelength: 'Wavelength', density: 'Density', angvel: 'Angular velocity' };
$('uq').innerHTML = Object.entries(QNAMES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
function fillUnits() { const u = PE.Q[$('uq').value].units.map(x => `<option>${esc(x[0])}</option>`).join(''); $('uf').innerHTML = u; $('ut').innerHTML = u; $('ut').selectedIndex = Math.min(1, PE.Q[$('uq').value].units.length - 1); convert(); }
function convert() {
  const q = $('uq').value, x = parseFloat($('uv').value);
  if (!isFinite(x)) { $('uout').textContent = 'Enter a number'; return; }
  try { const si = PE.toSI(q, $('uf').value, x); if (PE.Q[q].pos && si <= 0) throw new Error('Must be above absolute zero'); $('uout').textContent = `${fmt(x)} ${$('uf').value} = ${fmt(PE.fromSI(q, $('ut').value, si))} ${$('ut').value}`; }
  catch (e) { $('uout').textContent = e.message; }
}
$('uq').addEventListener('change', fillUnits); ['uv', 'uf', 'ut'].forEach(id => $(id).addEventListener('input', convert));
$('uq').value = 'temp'; fillUnits(); $('uf').value = '°C'; $('ut').value = '°F'; convert();

// ---------- constants ----------
$('ctab').innerHTML = Object.entries(PE.CONST).map(([k, c]) => `<tr><td>${esc(c.name)}</td><td><code>${esc(k)}</code></td><td>${fmt(c.v, 10)}</td><td>${esc(supify(PE.dimStr(c.d)))}</td></tr>`).join('');

// ---------- keep state across reloads ----------
function snap() { store.set('state', state); }
function start(saved) {
  const s = saved && saved.id ? saved : store.get('state', null);
  if (s && LIST.some(f => f.id === s.id)) { state = { ...state, ...s }; $('q').value = state.q || ''; }
  renderChips(); openFormula(state.id, !!(s && s.vals && Object.keys(s.vals).length)); doSolve(false); renderHistory(); renderProgress(); newProblem(); runCalc();

  plotObs.observe($('work'));
}
start(null);
}
