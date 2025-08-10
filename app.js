// ===== Simple state =====
const KEY = 'trip.app.settings.v1';
let S = JSON.parse(localStorage.getItem(KEY) || '{}');

// ==== Helpers ====
const $ = (s) => document.querySelector(s);
const el = (tag, attrs={}, children=[]) => {
  const n = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v]) => {
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else n.setAttribute(k, v);
  });
  children.forEach(c => n.appendChild(c));
  return n;
};

function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
function currency(n) { return (Number(n)||0).toFixed(2) + ' €'; }

// ==== Settings panel ====
function toggleSettings(show) {
  const p = $('#settingsPanel');
  p.classList.toggle('hidden', show === false ? true : show === true ? false : p.classList.contains('hidden') ? false : true);
}
$('#openSettings').addEventListener('click', () => toggleSettings(true));

function loadSettingsForm() {
  $('#bgUrl').value = S.bgUrl || '';
  $('#departDate').value = S.departDate || '';
  $('#membersInput').value = (S.members || []).join(', ');
  $('#startYear').value = S.startYear || new Date().getFullYear();
  $('#calendarUrl').value = S.calendarUrl || '';
  $('#pollUrl').value = S.pollUrl || '';
  $('#sheetUrl').value = S.sheetUrl || '';
  $('#chatCode').value = S.chatCode || '';
  $('#mapUrl').value = S.mapUrl || '';
  $('#weatherUrl').value = S.weatherUrl || '';
  $('#storiesUrl').value = S.storiesUrl || '';
  renderAlbumsEditor();
}
function addAlbum(a={year:'2025', title:'Dovolenka', url:''}) {
  S.albums = S.albums || [];
  S.albums.push(a);
  renderAlbumsEditor();
}
function removeAlbum(i) {
  S.albums.splice(i,1);
  renderAlbumsEditor();
}
function renderAlbumsEditor() {
  const box = $('#albumsList'); box.innerHTML='';
  (S.albums||[]).forEach((a, i) => {
    const row = el('div', {class:'grid md:grid-cols-12 gap-2'} , [
      el('input', {class:'md:col-span-2 px-3 py-2 rounded-lg bg-white/10 border border-white/20', value:a.year, placeholder:'Rok'}),
      el('input', {class:'md:col-span-3 px-3 py-2 rounded-lg bg-white/10 border border-white/20', value:a.title, placeholder:'Názov'}),
      el('input', {class:'md:col-span-6 px-3 py-2 rounded-lg bg-white/10 border border-white/20', value:a.url, placeholder:'Embed URL alebo link'}),
      el('button', {class:'btn md:col-span-1', html:'Zmazať'})
    ]);
    const [year,title,url,del] = row.children;
    year.addEventListener('input', e=>a.year=e.target.value);
    title.addEventListener('input', e=>a.title=e.target.value);
    url.addEventListener('input', e=>a.url=e.target.value);
    del.addEventListener('click', ()=>removeAlbum(i));
    box.appendChild(row);
  });
}

function resetSettings() {
  if (confirm('Naozaj vymazať lokálne nastavenia?')) {
    localStorage.removeItem(KEY); location.reload();
  }
}
function saveSettings() {
  S.bgUrl = $('#bgUrl').value.trim();
  const file = $('#bgFile').files[0];
  if (file) {
    const r = new FileReader();
    r.onload = () => { S.bgUrl = r.result; save(); applyAll(); };
    r.readAsDataURL(file);
  }
  S.departDate = $('#departDate').value;
  S.members = $('#membersInput').value.split(',').map(s=>s.trim()).filter(Boolean);
  S.startYear = parseInt($('#startYear').value||new Date().getFullYear(),10);
  S.calendarUrl = $('#calendarUrl').value.trim();
  S.pollUrl = $('#pollUrl').value.trim();
  S.sheetUrl = $('#sheetUrl').value.trim();
  S.chatCode = $('#chatCode').value.trim();
  S.mapUrl = $('#mapUrl').value.trim();
  S.weatherUrl = $('#weatherUrl').value.trim();
  S.storiesUrl = $('#storiesUrl').value.trim();
  save(); applyAll(); toggleSettings(false);
}

// ==== Apply UI ====
function applyBackground() {
  const bg = $('#bgImg');
  if (S.bgUrl) bg.style.backgroundImage = `url('${S.bgUrl}')`;
}
function applyCountdown() {
  const elC = $('#countdown');
  if (!S.departDate) { elC.textContent = '—'; return; }
  function tick() {
    const target = new Date(S.departDate + 'T00:00:00');
    const now = new Date(); const diff = target - now;
    if (diff <= 0) { elC.textContent = 'Je to tu! 🎉'; return; }
    const d = Math.floor(diff/86400000);
    const h = Math.floor((diff%86400000)/3600000);
    const m = Math.floor((diff%3600000)/60000);
    const s = Math.floor((diff%60000)/1000);
    elC.textContent = `${d} dní ${h}h ${m}m ${s}s`;
  }
  tick(); clearInterval(window.__cd); window.__cd = setInterval(tick, 1000);
}
function applyMembers() {
  const year = new Date().getFullYear();
  $('#yearNow').textContent = year;
  $('#rotationStart').textContent = S.startYear || year;
  const list = $('#membersList'); list.innerHTML='';
  (S.members||[]).forEach(n=>list.appendChild(el('li', {html:n})));
  let chooser = '—';
  if (S.members && S.members.length) {
    const idx = ((year - (S.startYear||year)) % S.members.length + S.members.length) % S.members.length;
    chooser = S.members[idx];
  }
  $('#chooser').textContent = chooser || '—';
  // Fill payer & checkboxes
  const payer = $('#payer'); payer.innerHTML='';
  (S.members||[]).forEach(n=>payer.appendChild(el('option', {html:n, value:n})));
  const share = $('#shareAmong'); share.innerHTML='';
  (S.members||[]).forEach(n=>{
    const id = 'share_'+n.replace(/\s+/g,'_');
    const w = el('label', {class:'inline-flex items-center gap-2 chip'} , [
      el('input', {type:'checkbox', id, checked:true}),
      el('span', {html:n})
    ]);
    share.appendChild(w);
  });
}

function iframeOrMsg(url, targetId, msg) {
  const box = $(targetId); box.innerHTML='';
  if (!url) { box.innerHTML = `<div class="p-4 text-center opacity-80">${msg}</div>`; return; }
  const iframe = el('iframe', {src:url, class:'w-full h-iframe', allow:'clipboard-write; encrypted-media'});
  box.appendChild(iframe);
}
function applyEmbeds() {
  iframeOrMsg(S.calendarUrl, '#calendarEmbed', 'V nastaveniach vlož odkaz na Google Calendar „Embed“.');
  iframeOrMsg(S.pollUrl, '#pollEmbed', 'V nastaveniach vlož odkaz na Google Forms / Tally.');
  if (S.sheetUrl) iframeOrMsg(S.sheetUrl, '#expensesTable', '—');
  iframeOrMsg(S.storiesUrl, '#storiesEmbed', 'V nastaveniach vlož Google Doc (embed) alebo použi lokálne poznámky.');
  const chatBox = $('#chatEmbed'); chatBox.innerHTML='';
  if (S.chatCode) {
    if (S.chatCode.trim().startsWith('<')) chatBox.innerHTML = S.chatCode;
    else iframeOrMsg(S.chatCode, '#chatEmbed', '');
  } else {
    chatBox.innerHTML = `<div class="p-4 text-center opacity-80">V nastaveniach vlož Chatango / Tawk.to embed.</div>`;
  }
  iframeOrMsg(S.mapUrl, '#mapEmbed', 'V nastaveniach vlož Google Maps embed.');
  iframeOrMsg(S.weatherUrl, '#weatherEmbed', 'V nastaveniach vlož forecast7/OpenWeather widget.');
  const box = $('#albums'); box.innerHTML='';
  (S.albums||[]).forEach(a=>{
    const card = el('div', {class:'glass card p-4'});
    card.appendChild(el('div', {class:'font-semibold'}, [document.createTextNode(`${a.year} – ${a.title}`)]));
    if (a.url) {
      if (a.url.includes('<iframe')) {
        const wrap = el('div', {class:'rounded-2xl overflow-hidden border border-white/10 mt-2'});
        wrap.innerHTML = a.url; card.appendChild(wrap);
      } else {
        const iframe = el('iframe', {src:a.url, class:'w-full h-[360px] mt-2'});
        card.appendChild(iframe);
      }
    } else {
      card.appendChild(el('div', {class:'opacity-80 text-sm mt-2', html:'Pridaj embed/url v nastaveniach.'}));
    }
    box.appendChild(card);
  });
}

// ==== Local stories ====
$('#saveLocalStories').addEventListener('click', ()=>{
  localStorage.setItem('trip.app.localStories', $('#localStories').value);
  alert('Poznámky uložené (lokálne).');
});
$('#localStories').value = localStorage.getItem('trip.app.localStories') || '';

// ==== Expenses ====
let EXP = JSON.parse(localStorage.getItem('trip.app.expenses')||'[]');
function renderExpenses() {
  if (S.sheetUrl) return; // external sheet in use
  const tbl = el('table', {class:'w-full text-sm'});
  const thead = el('thead', {}, [ el('tr', {}, [
    el('th', {class:'text-left p-2 border-b border-white/10', html:'Platí'}),
    el('th', {class:'text-left p-2 border-b border-white/10', html:'Popis'}),
    el('th', {class:'text-right p-2 border-b border-white/10', html:'Suma'}),
    el('th', {class:'text-left p-2 border-b border-white/10', html:'Zdieľané s'}),
    el('th', {class:'p-2 border-b border-white/10'}),
  ]) ]);
  const tbody = el('tbody');
  EXP.forEach((x,i)=>{
    const row = el('tr', {}, [
      el('td', {class:'p-2', html:x.payer}),
      el('td', {class:'p-2', html:x.desc || '—'}),
      el('td', {class:'p-2 text-right', html:currency(x.amount)}),
      el('td', {class:'p-2', html:(x.share||[]).join(', ')}),
      el('td', {class:'p-2 text-right'}, [ el('button',{class:'btn', html:'Zmazať'}) ])
    ]);
    row.querySelector('button').addEventListener('click', ()=>{ EXP.splice(i,1); saveExp(); });
    tbody.appendChild(row);
  });
  tbl.appendChild(thead); tbl.appendChild(tbody);
  $('#expensesTable').innerHTML=''; $('#expensesTable').appendChild(tbl);
  renderSettlement();
}
function saveExp(){ localStorage.setItem('trip.app.expenses', JSON.stringify(EXP)); renderExpenses(); }
$('#expenseForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const payer = $('#payer').value;
  const amount = parseFloat($('#amount').value||'0');
  const desc = $('#desc').value.trim();
  const share = Array.from(document.querySelectorAll('#shareAmong input:checked')).map(i=>i.nextSibling.textContent.trim());
  if (!payer || !amount || !share.length) return alert('Doplň platcu, sumu a aspoň jedného účastníka.');
  EXP.push({payer, amount, desc, share});
  saveExp();
  e.target.reset();
  applyMembers();
});
$('#clearExpenses').addEventListener('click', ()=>{
  if (confirm('Zmazať všetky lokálne výdavky?')) { EXP = []; saveExp(); }
});

function renderSettlement() {
  const members = S.members||[];
  const net = Object.fromEntries(members.map(m=>[m,0]));
  EXP.forEach(x=>{
    const n = x.share.length;
    const per = x.amount / n;
    members.forEach(m=>{ if (x.share.includes(m)) net[m] -= per; });
    net[x.payer] += x.amount;
  });
  const creditors = []; const debtors = [];
  Object.entries(net).forEach(([m,v])=>{
    if (v > 0.005) creditors.push({m, v});
    else if (v < -0.005) debtors.push({m, v: -v});
  });
  const out = [];
  let i=0,j=0;
  while (i<debtors.length && j<creditors.length) {
    const d = debtors[i], c = creditors[j];
    const pay = Math.min(d.v, c.v);
    out.push(`${d.m} ➜ ${c.m}: ${pay.toFixed(2)} €`);
    d.v -= pay; c.v -= pay;
    if (d.v < 0.005) i++;
    if (c.v < 0.005) j++;
  }
  $('#settlements').innerHTML = out.length ? out.map(s=>`<div>• ${s}</div>`).join('') : '<div class="opacity-80">Všetko vyrovnané.</div>';
}

// ==== Tasks ====
let TASKS = JSON.parse(localStorage.getItem('trip.app.tasks')||'[]');
function saveTasks(){ localStorage.setItem('trip.app.tasks', JSON.stringify(TASKS)); renderTasks(); }
function addTask(){
  const title = prompt('Názov úlohy');
  if (!title) return;
  TASKS.push({title, status:'todo'}); saveTasks();
}
function moveTask(idx, status){ TASKS[idx].status = status; saveTasks(); }
function deleteTask(idx){ TASKS.splice(idx,1); saveTasks(); }
function renderTasks(){
  const cols = {todo:$('#todo'), doing:$('#doing'), done:$('#done')};
  Object.values(cols).forEach(c=>c.innerHTML='');
  TASKS.forEach((t,i)=>{
    const card = el('div', {class:'glass card p-3'});
    card.appendChild(el('div', {class:'font-semibold mb-1', html:t.title}));
    const bar = el('div', {class:'flex gap-2 text-sm'});
    ['todo','doing','done'].forEach(st=>{
      const b = el('button', {class:'btn', html: st===t.status ? `✓ ${st}` : st});
      b.addEventListener('click', ()=>moveTask(i, st));
      bar.appendChild(b);
    });
    const del = el('button', {class:'btn ml-auto', html:'🗑️'});
    del.addEventListener('click', ()=>deleteTask(i));
    bar.appendChild(del);
    cols[t.status].appendChild(card);
  });
}

// ==== Apply all ====
function applyAll() {
  applyBackground();
  applyCountdown();
  applyMembers();
  applyEmbeds();
  renderExpenses();
  renderTasks();
}
document.addEventListener('DOMContentLoaded', ()=>{
  if (!S.members) S.members = ['Erik','Kamoš 2','Kamoš 3'];
  if (!S.startYear) S.startYear = new Date().getFullYear();
  save();
  applyAll();
  loadSettingsForm();
});
