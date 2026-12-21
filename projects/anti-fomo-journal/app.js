const KEY = 'pretrade_calm_journal_v1';
const STATUSES = ['Planned', 'Open', 'Win', 'Loss', 'Skipped'];
const $ = (id) => document.getElementById(id);
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(d) ? d : []; } catch { return []; } };
const save = (list) => localStorage.setItem(KEY, JSON.stringify(list));

function readForm() {
  return {
    asset: $('asset').value.trim().toUpperCase(),
    side: $('side').value,
    mindset: $('mindset').value,
    entry: Number($('entry').value),
    stop: Number($('stop').value),
    target: Number($('target').value),
    thesis: $('thesis').value.trim(),
  };
}

function evaluatePlan({ side, mindset, entry, stop, target, thesis }) {
  if (!(entry > 0 && stop > 0 && target > 0)) {
    return { valid: false, tone: '', msg: 'Enter prices and thesis to calculate Risk/Reward and check FOMO risk.' };
  }
  const okOrder = side === 'Long' ? stop < entry && entry < target : target < entry && entry < stop;
  if (!okOrder) {
    return { valid: false, tone: 'bad', msg: `Invalid ${side} levels. Required: ${side === 'Long' ? 'Stop < Entry < Target' : 'Target < Entry < Stop'}.` };
  }
  const risk = Math.abs(entry - stop);
  const reward = Math.abs(target - entry);
  const rr = reward / risk;
  const stopPct = (risk / entry) * 100;
  const targetPct = (reward / entry) * 100;
  const warns = [];
  if (mindset !== 'Calm') warns.push(`mindset is ${mindset}`);
  if (rr < 1.5) warns.push(`R:R ${rr.toFixed(2)} < 1.5`);
  if (thesis.length < 15) warns.push('thesis is too short');
  const stats = `R:R ${rr.toFixed(2)}:1 | Risk ${stopPct.toFixed(1)}% | Target ${targetPct.toFixed(1)}%`;
  const flagged = warns.length > 0;
  return {
    valid: true, rr, stopPct, targetPct, flagged,
    tone: flagged ? 'warn' : 'ok',
    msg: flagged ? `Pause & breathe (${warns.join(', ')}). ${stats}` : `Calm check passed. ${stats}`,
  };
}

function updateLiveCheck() {
  const res = evaluatePlan(readForm());
  const box = $('live-check');
  box.className = `check ${res.tone}`.trim();
  box.textContent = res.msg;
  return res;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function render() {
  const entries = load();
  const calm = entries.filter((e) => !e.flagged).length;
  $('summary').textContent = entries.length ? `${entries.length} logged • ${Math.round((calm / entries.length) * 100)}% calm` : '0 logged';
  const listEl = $('entries');
  listEl.textContent = '';
  if (!entries.length) {
    listEl.appendChild(el('p', 'empty', 'No trade plans logged yet. Complete the calm check before your next setup.'));
    return;
  }
  entries.forEach((item) => {
    const card = el('article', 'entry');
    const head = el('div', 'entry-head');
    const badges = el('div', 'badges');
    badges.append(
      el('span', `pill ${item.mindset === 'Calm' ? 'calm' : 'alert'}`, item.mindset),
      el('span', `pill ${item.rr >= 1.5 ? 'calm' : 'alert'}`, `R:R ${item.rr.toFixed(2)}:1`),
      el('span', 'pill', item.status)
    );
    head.append(el('strong', '', `${item.asset} • ${item.side}`), badges);
    const meta = `Entry ${item.entry} | Stop ${item.stop} (-${item.stopPct.toFixed(1)}%) | Target ${item.target} (+${item.targetPct.toFixed(1)}%) • ${item.date}`;
    const actions = el('div', 'actions');
    const nextBtn = el('button', 'ghost', 'Next Status');
    nextBtn.type = 'button';
    nextBtn.onclick = () => {
      save(load().map((x) => (x.id === item.id ? { ...x, status: STATUSES[(STATUSES.indexOf(x.status) + 1) % STATUSES.length] } : x)));
      render();
    };
    const delBtn = el('button', 'ghost', 'Delete');
    delBtn.type = 'button';
    delBtn.onclick = () => { save(load().filter((x) => x.id !== item.id)); render(); };
    actions.append(nextBtn, delBtn);
    card.append(head, el('div', 'meta', meta), el('p', 'thesis', item.thesis), actions);
    listEl.appendChild(card);
  });
}

$('trade-form').addEventListener('input', updateLiveCheck);
$('trade-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = readForm();
  const check = updateLiveCheck();
  if (!check.valid || !data.asset) return;
  const entries = load();
  entries.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...data, rr: check.rr, stopPct: check.stopPct, targetPct: check.targetPct,
    flagged: check.flagged, status: 'Planned', date: new Date().toISOString().slice(0, 10),
  });
  save(entries);
  $('trade-form').reset();
  updateLiveCheck();
  render();
});

render();