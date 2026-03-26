// ─── app.js ───────────────────────────────────────────────
// Lógica principal de la aplicación DriveFin

import { gastosRef, ingresosRef } from './firebase-config.js';
import { push, onValue }          from "https://www.gstatic.com/firebasejs/11.5.0/firebase-database.js";

// ─── Constantes ───────────────────────────────────────────
export const catColors = {
  Combustible:  '#f5c518',
  Mantenimiento:'#3b82f6',
  Lavado:       '#22c55e',
  Seguro:       '#a78bfa',
  Multas:       '#ef4444',
  Peaje:        '#fb923c',
  Comida:       '#f472b6',
  Otro:         '#6b7280',
};

export const catBg = {
  Combustible:  'rgba(245,197,24,0.15)',
  Mantenimiento:'rgba(59,130,246,0.15)',
  Lavado:       'rgba(34,197,94,0.15)',
  Seguro:       'rgba(167,139,250,0.15)',
  Multas:       'rgba(239,68,68,0.15)',
  Peaje:        'rgba(251,146,60,0.15)',
  Comida:       'rgba(244,114,182,0.15)',
  Otro:         'rgba(107,114,128,0.15)',
};

export const catEmojis = {
  Combustible:  '⛽',
  Mantenimiento:'🔧',
  Lavado:       '🚿',
  Seguro:       '🛡️',
  Multas:       '📋',
  Peaje:        '🛣️',
  Comida:       '🍔',
  Otro:         '📦',
};

// ─── Estado de la app ─────────────────────────────────────
let expenses     = [];
let incomes      = [];
let selectedCat  = 'Combustible';
let activeFilter = 'Todos';
let dbReady      = false;
let loadedFlags  = { gastos: false, ingresos: false };

// ─── Helpers ──────────────────────────────────────────────
function totalExpenses() { return expenses.reduce((s, e) => s + e.amount, 0); }
function totalIncome()   { return incomes.reduce((s, i)  => s + i.amount, 0); }
function totalKm()       { return incomes.reduce((s, i)  => s + (i.km || 0), 0); }

function fmt(n) {
  return '$' + Math.round(n).toLocaleString('es-AR');
}

function formatDate(d) {
  const date = new Date(d + 'T12:00:00');
  return date.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
}

// ─── Loading ──────────────────────────────────────────────
function setLoading(on) {
  document.getElementById('loading-overlay').style.display = on ? 'flex' : 'none';
}

function showDbError() {
  const el = document.getElementById('loading-overlay');
  el.style.display = 'flex';
  el.innerHTML = `
    <div style="text-align:center;padding:20px">
      <div style="font-size:36px;margin-bottom:12px">🔥</div>
      <div style="font-family:'Syne',sans-serif;font-size:16px;font-weight:700;margin-bottom:8px">Error de conexión</div>
      <div style="font-size:12px;color:var(--muted);font-family:'DM Mono',monospace;max-width:260px">
        Verificá las reglas de la Realtime Database en Firebase Console.
      </div>
    </div>`;
}

function checkReady() {
  if (loadedFlags.gastos && loadedFlags.ingresos) {
    dbReady = true;
    setLoading(false);
    renderResumen();
  }
}

// ─── Firebase Listeners ───────────────────────────────────
onValue(gastosRef, snap => {
  const data = snap.val() || {};
  expenses = Object.entries(data).map(([id, v]) => ({ id, ...v }));
  loadedFlags.gastos = true;
  checkReady();
  if (dbReady) { renderResumen(); renderExpenses(activeFilter); }
}, err => { console.error('Error gastos:', err); showDbError(); });

onValue(ingresosRef, snap => {
  const data = snap.val() || {};
  incomes = Object.entries(data).map(([id, v]) => ({ id, ...v }));
  loadedFlags.ingresos = true;
  checkReady();
  if (dbReady) { renderResumen(); }
}, err => { console.error('Error ingresos:', err); showDbError(); });

// ─── Toast ────────────────────────────────────────────────
function showToast(msg, color = '#22c55e') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.background = color;
  t.style.color = color === '#ef4444' ? '#fff' : '#000';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ─── Tabs ─────────────────────────────────────────────────
window.switchTab = function(tab) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(t => t.classList.remove('active'));

  document.getElementById('tab-' + tab).classList.add('active');
  document.querySelectorAll('.tab').forEach(t => {
    if (t.textContent.toLowerCase().includes(tab) ||
       (tab === 'agregar' && t.textContent.includes('+'))) {
      t.classList.add('active');
    }
  });

  const navBtn = document.getElementById('nav-' + tab);
  if (navBtn) navBtn.classList.add('active');

  if (tab === 'resumen') renderResumen();
  if (tab === 'gastos')  renderExpenses(activeFilter);
  if (tab === 'stats')   renderStats();
};

// ─── Resumen ──────────────────────────────────────────────
function renderResumen() {
  const totalExp  = totalExpenses();
  const totalInc  = totalIncome();
  const totalK    = totalKm();
  const net       = totalInc - totalExp;
  const margin    = totalInc > 0 ? Math.round((net / totalInc) * 100) : 0;
  const daysWithKm = incomes.filter(i => i.km > 0).length;
  const avgKm     = daysWithKm > 0 ? Math.round(totalK / daysWithKm) : 0;
  const costPerKm = totalK > 0 ? (totalExp / totalK) : 0;

  document.getElementById('net-income').textContent      = fmt(net);
  document.getElementById('income-display').textContent  = fmt(totalInc);
  document.getElementById('expense-display').textContent = fmt(totalExp);
  document.getElementById('profit-bar').style.width      = Math.max(5, margin) + '%';
  document.getElementById('profit-pct').textContent      = margin + '% margen';
  document.getElementById('km-display').textContent      = totalK.toLocaleString('es-AR') + ' km';
  document.getElementById('km-avg-sub').textContent      = 'promedio/día: ' + avgKm + ' km';
  document.getElementById('km-cost-display').textContent = costPerKm > 0 ? '$' + Math.round(costPerKm) + '/km' : '—';

  // Desglose por categoría
  const cats   = {};
  expenses.forEach(e => { cats[e.cat] = (cats[e.cat] || 0) + e.amount; });
  const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const maxCat = sorted[0]?.[1] || 1;
  const list   = document.getElementById('cat-summary');

  if (!sorted.length) {
    list.innerHTML = `<div class="empty-state"><span class="emoji">📊</span><p>Aún no hay gastos registrados</p></div>`;
    return;
  }

  list.innerHTML = sorted.map(([cat, amt]) => `
    <div class="cat-item">
      <div class="cat-icon" style="background:${catBg[cat] || 'rgba(107,114,128,0.15)'}">
        ${catEmojis[cat] || '📦'}
      </div>
      <div class="cat-info">
        <div class="cat-name">${cat}</div>
        <div class="cat-bar-wrap">
          <div class="cat-bar-track">
            <div class="cat-bar-fill" style="width:${Math.round(amt / maxCat * 100)}%;background:${catColors[cat] || '#6b7280'}"></div>
          </div>
        </div>
      </div>
      <div>
        <div class="cat-amount" style="color:${catColors[cat] || '#6b7280'}">${fmt(amt)}</div>
        <div class="cat-pct">${Math.round(amt / totalExp * 100)}%</div>
      </div>
    </div>
  `).join('');
}

// ─── Lista de Gastos ──────────────────────────────────────
function renderExpenses(filter) {
  activeFilter = filter;
  const filtered = filter === 'Todos' ? expenses : expenses.filter(e => e.cat === filter);
  const list = document.getElementById('expense-list');

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state"><span class="emoji">📭</span><p>No hay gastos en esta categoría</p></div>`;
    return;
  }

  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));
  list.innerHTML = sorted.map(e => `
    <div class="expense-item">
      <div class="exp-icon" style="background:${catBg[e.cat] || 'rgba(107,114,128,0.15)'}">
        ${catEmojis[e.cat] || '📦'}
      </div>
      <div class="exp-info">
        <div class="exp-name">${e.desc}</div>
        <div class="exp-date">${formatDate(e.date)}</div>
      </div>
      <div class="exp-right">
        <div class="exp-amount">-${fmt(e.amount)}</div>
        <div class="exp-cat">${e.cat}</div>
      </div>
    </div>
  `).join('');
}

window.filterExpenses = function(cat, btn) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderExpenses(cat);
};

// ─── Seleccionar Categoría ────────────────────────────────
window.selectCat = function(btn) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedCat = btn.dataset.cat;
};

// ─── Guardar Gasto → Firebase ─────────────────────────────
window.addExpense = async function() {
  const amount = parseFloat(document.getElementById('form-amount').value);
  const desc   = document.getElementById('form-desc').value.trim();
  const date   = document.getElementById('form-date').value;

  if (!amount || amount <= 0) { showToast('⚠️ Ingresá un monto válido', '#ef4444'); return; }
  if (!desc)  { showToast('⚠️ Agregá una descripción', '#ef4444'); return; }
  if (!date)  { showToast('⚠️ Elegí una fecha', '#ef4444'); return; }

  const btn = document.querySelector('[onclick="addExpense()"]');
  btn.textContent = 'GUARDANDO...';
  btn.disabled    = true;

  try {
    await push(gastosRef, {
      amount,
      cat: selectedCat,
      desc,
      date,
      createdAt: Date.now()
    });
    document.getElementById('form-amount').value = '';
    document.getElementById('form-desc').value   = '';
    showToast('✅ Gasto guardado en Firebase');
  } catch (err) {
    showToast('❌ Error: ' + err.message, '#ef4444');
  } finally {
    btn.textContent = 'REGISTRAR GASTO';
    btn.disabled    = false;
  }
};

// ─── Guardar Ingreso + KM → Firebase ─────────────────────
window.addIncome = async function() {
  const amount = parseFloat(document.getElementById('form-income').value);
  const km     = parseFloat(document.getElementById('form-km').value) || 0;
  const date   = document.getElementById('form-income-date').value;

  if (!amount || amount <= 0) { showToast('⚠️ Ingresá un monto válido', '#ef4444'); return; }
  if (!date)  { showToast('⚠️ Elegí una fecha', '#ef4444'); return; }

  const btn = document.querySelector('[onclick="addIncome()"]');
  btn.textContent = 'GUARDANDO...';
  btn.disabled    = true;

  try {
    await push(ingresosRef, {
      amount,
      km,
      date,
      createdAt: Date.now()
    });
    document.getElementById('form-income').value = '';
    document.getElementById('form-km').value     = '';
    showToast('✅ Ingreso y KM guardados en Firebase', '#22c55e');
  } catch (err) {
    showToast('❌ Error: ' + err.message, '#ef4444');
  } finally {
    btn.textContent = 'REGISTRAR INGRESO + KM';
    btn.disabled    = false;
  }
};

// ─── Stats ────────────────────────────────────────────────
window.renderStats = function() {
  const totalExp   = totalExpenses();
  const totalInc   = totalIncome();
  const totalK     = totalKm();
  const avgIncome  = incomes.length ? totalInc / incomes.length : 0;
  const daysWithKm = incomes.filter(i => i.km > 0).length;
  const avgKm      = daysWithKm > 0 ? Math.round(totalK / daysWithKm) : 0;
  const costPerKm  = totalK > 0 ? Math.round(totalExp / totalK) : 0;

  document.getElementById('stat-km-total').textContent = totalK.toLocaleString('es-AR');
  document.getElementById('stat-avg').textContent      = fmt(avgIncome);
  document.getElementById('stat-km-cost').textContent  = costPerKm > 0 ? '$' + costPerKm : '—';

  // Últimos 7 días
  const kmData = [...incomes].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-7);
  const maxKm  = Math.max(...kmData.map(i => i.km || 0), 1);
  const maxAmt = Math.max(...kmData.map(i => i.amount), 1);
  const days7  = kmData.map(d => {
    const dt = new Date(d.date + 'T12:00:00');
    return dt.toLocaleDateString('es-AR', { weekday: 'short' }).slice(0, 1).toUpperCase();
  });

  // Gráfico KM
  const kmChart = document.getElementById('km-chart');
  if (kmData.length) {
    kmChart.innerHTML = kmData.map((d, i) => {
      const h = Math.max(4, Math.round(((d.km || 0) / maxKm) * 90));
      return `
        <div class="bar-col">
          <div style="font-size:9px;font-family:'DM Mono',monospace;color:var(--blue);margin-bottom:2px">${d.km || 0}</div>
          <div class="bar" style="height:${h}px;background:linear-gradient(180deg,#3b82f6,rgba(59,130,246,0.2))"></div>
          <div class="bar-label">${days7[i]}</div>
        </div>`;
    }).join('');
    document.getElementById('km-chart-max').textContent   = 'máx: ' + Math.max(...kmData.map(i => i.km || 0)) + ' km';
    document.getElementById('km-chart-avg').textContent   = 'prom: ' + avgKm + ' km';
    document.getElementById('km-chart-total').textContent = 'total: ' + totalK + ' km';
  } else {
    kmChart.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:20px">Sin datos aún</div>`;
  }

  // Gráfico Ingresos
  const chart = document.getElementById('bar-chart');
  if (kmData.length) {
    chart.innerHTML = kmData.map((inc, i) => {
      const h = Math.max(10, Math.round((inc.amount / maxAmt) * 90));
      return `
        <div class="bar-col">
          <div class="bar" style="height:${h}px;background:linear-gradient(180deg,var(--accent),rgba(245,197,24,0.3))"></div>
          <div class="bar-label">${days7[i]}</div>
        </div>`;
    }).join('');
  }

  // Distribución de gastos
  const cats      = {};
  expenses.forEach(e => { cats[e.cat] = (cats[e.cat] || 0) + e.amount; });
  const breakdown = document.getElementById('pie-breakdown');
  const sorted    = Object.entries(cats).sort((a, b) => b[1] - a[1]);

  if (!sorted.length) {
    breakdown.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">Sin datos aún</div>`;
    return;
  }

  breakdown.innerHTML = sorted.map(([cat, amt]) => `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
      <div style="width:10px;height:10px;border-radius:50%;background:${catColors[cat] || '#6b7280'};flex-shrink:0"></div>
      <span style="font-size:13px;flex:1">${catEmojis[cat]} ${cat}</span>
      <span style="font-family:'DM Mono',monospace;font-size:12px;color:var(--muted)">${Math.round(amt / totalExp * 100)}%</span>
      <span style="font-family:'DM Mono',monospace;font-size:13px;font-weight:500;color:${catColors[cat] || '#6b7280'}">${fmt(amt)}</span>
    </div>
    <div style="height:4px;background:var(--border);border-radius:2px;margin-bottom:12px">
      <div style="height:100%;width:${Math.round(amt / totalExp * 100)}%;background:${catColors[cat] || '#6b7280'};border-radius:2px"></div>
    </div>
  `).join('');
};

// ─── Init ─────────────────────────────────────────────────
document.getElementById('form-date').valueAsDate = new Date();
document.getElementById('form-income-date').valueAsDate = new Date();
setLoading(true);
