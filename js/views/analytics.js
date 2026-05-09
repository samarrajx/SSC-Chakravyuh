// js/views/analytics.js — Charts and stats for SSC Chakravyuh

import { getState, getSkillStats, getWeeklyData, getMonthlyVelocity } from '../store.js';

function setupCanvas(id) {
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  return { ctx, w: rect.width, h: rect.height };
}

function drawBarChart(canvasId, data, colorStart = '#E8621A', colorEnd = '#F59E0B') {
  const res = setupCanvas(canvasId);
  if (!res) return;
  const { ctx, w, h } = res;

  const maxVal = Math.max(...data.map(d => d.count), 1);
  const pad = 30;
  const chartW = w - pad * 2;
  const chartH = h - pad * 2;
  const barW = (chartW / data.length) * 0.6;
  const gap = (chartW / data.length) * 0.4;

  ctx.clearRect(0, 0, w, h);

  data.forEach((d, i) => {
    const barH = (d.count / maxVal) * chartH;
    const x = pad + i * (barW + gap) + gap / 2;
    const y = pad + chartH - barH;

    const grad = ctx.createLinearGradient(0, y, 0, y + barH);
    grad.addColorStop(0, colorStart);
    grad.addColorStop(1, colorEnd);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
    ctx.fill();

    if (d.count > 0 && data.length < 20) {
      ctx.fillStyle = 'var(--tx-2)';
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(d.count, x + barW / 2, y - 5);
    }
  });
}

function drawLineChart(canvasId, actualData, expectedData, labels) {
  const res = setupCanvas(canvasId);
  if (!res) return;
  const { ctx, w, h } = res;

  const maxVal = Math.max(...actualData, ...expectedData, 1);
  const pad = 30;
  const chartW = w - pad * 2;
  const chartH = h - pad * 2;

  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = 'var(--surface-3)';
  ctx.beginPath();
  ctx.moveTo(pad, pad);
  ctx.lineTo(pad, pad + chartH);
  ctx.lineTo(pad + chartW, pad + chartH);
  ctx.stroke();

  function drawLine(data, color, dashed = false) {
    if (!data.length) return;
    ctx.strokeStyle = color;
    ctx.setLineDash(dashed ? [5, 5] : []);
    ctx.lineWidth = 2;
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = pad + (i / Math.max(1, data.length - 1)) * chartW;
      const y = pad + chartH - (v / maxVal) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  if (expectedData.length) drawLine(expectedData, 'rgba(232, 98, 26, 0.2)', true);
  drawLine(actualData, 'var(--primary)');
  ctx.setLineDash([]);
}

function drawRadarChart(canvasId, skillStats) {
  const res = setupCanvas(canvasId);
  if (!res) return;
  const { ctx, w, h } = res;

  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(cx, cy) - 45;

  const labels = ['quant', 'reasoning', 'english', 'ga', 'computer'];
  const values = labels.map(l => {
    const s = skillStats[l];
    return s ? (s.total ? s.done / s.total : 0) : 0;
  });

  const numPoints = labels.length;
  const angleStep = (Math.PI * 2) / numPoints;

  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = 'var(--surface-3)';
  ctx.lineWidth = 1;
  for (let level = 1; level <= 5; level++) {
    const r = radius * (level / 5);
    ctx.beginPath();
    for (let i = 0; i < numPoints; i++) {
      const x = cx + r * Math.cos(i * angleStep - Math.PI / 2);
      const y = cy + r * Math.sin(i * angleStep - Math.PI / 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  ctx.beginPath();
  values.forEach((v, i) => {
    const r = radius * Math.max(0.05, v);
    const x = cx + r * Math.cos(i * angleStep - Math.PI / 2);
    const y = cy + r * Math.sin(i * angleStep - Math.PI / 2);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(232, 98, 26, 0.2)';
  ctx.fill();
  ctx.strokeStyle = 'var(--primary)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = 'var(--tx-2)';
  ctx.font = '10px Inter';
  ctx.textAlign = 'center';
  labels.forEach((l, i) => {
    const r = radius + 20;
    const x = cx + r * Math.cos(i * angleStep - Math.PI / 2);
    const y = cy + r * Math.sin(i * angleStep - Math.PI / 2);
    ctx.fillText(l.toUpperCase(), x, y);
  });
}

export function render(months) {
  return `
<div class="view-analytics anim-stagger">
  <div class="page-header" style="margin-bottom:var(--s8);">
    <div class="page-title"><i data-lucide="trending-up" style="width:24px;height:24px;margin-right:8px;vertical-align:text-bottom;"></i> Strategy Insights</div>
    <div class="page-subtitle">Visualizing your path to breaking the SSC Chakravyuh.</div>
  </div>

  <div class="grid-2">
    <div class="card">
      <div class="section-head"><div class="section-title">Weekly Intensity</div></div>
      <canvas id="chart-weekly" style="width:100%;height:200px;"></canvas>
    </div>

    <div class="card">
      <div class="section-head"><div class="section-title">Subject Balance</div></div>
      <canvas id="chart-radar" style="width:100%;height:200px;"></canvas>
    </div>

    <div class="card">
      <div class="section-head"><div class="section-title">Mock Performance (Tier 1)</div></div>
      <canvas id="chart-mock" style="width:100%;height:200px;"></canvas>
    </div>

    <div class="card">
      <div class="section-head"><div class="section-title">Course Velocity (%)</div></div>
      <canvas id="chart-velocity" style="width:100%;height:200px;"></canvas>
    </div>
  </div>
</div>`;
}

export function mount(months) {
  setTimeout(() => {
    drawBarChart('chart-weekly', getWeeklyData(12));
    drawRadarChart('chart-radar', getSkillStats(months));
    
    const mockScores = getState().mockScores.filter(m => m.tier === 'Tier 1').map(m => m.score);
    drawLineChart('chart-mock', mockScores, [], []);

    const velocityData = getMonthlyVelocity(months).map(v => ({ count: v.pct }));
    drawBarChart('chart-velocity', velocityData, '#10d9a0', '#0ea5e9');

    if (window.lucide) window.lucide.createIcons();
  }, 100);
}
