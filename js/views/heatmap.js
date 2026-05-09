// js/views/heatmap.js — Dual Consistency Heatmaps (Study + Current Affairs)

import { getState, getDailyLog } from '../store.js';

function renderHeatmap(log, title, colorScale) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 180); // Show last 6 months for SSC

  while (startDate.getDay() !== 0) {
    startDate.setDate(startDate.getDate() - 1);
  }

  const days = [];
  let curr = new Date(startDate);
  while (curr <= today) {
    const key = curr.toISOString().split('T')[0];
    const val = log[key] ? (Array.isArray(log[key]) ? log[key].length : 1) : 0;
    days.push({ date: key, count: val, day: curr.getDay() });
    curr.setDate(curr.getDate() + 1);
  }

  const weeks = [];
  let w = [];
  days.forEach(d => {
    w.push(d);
    if (w.length === 7) { weeks.push(w); w = []; }
  });
  if (w.length) weeks.push(w);

  let html = `<div class="heatmap-title" style="font-size:14px; font-weight:700; margin-bottom:var(--s4); color:var(--tx-2); display:flex; align-items:center; gap:8px;">
    <div style="width:4px; height:16px; background:${colorScale.max}; border-radius:2px;"></div>
    ${title}
  </div>`;
  html += '<div style="display:flex; gap:4px; overflow-x:auto; padding-bottom:var(--s2);">';

  // Day labels
  html += '<div style="display:flex; flex-direction:column; gap:4px; margin-right:8px; margin-top:20px; font-size:9px; color:var(--tx-3); font-weight:600;">';
  ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((l, i) => {
    html += `<div style="height:12px; display:flex; align-items:center; justify-content:flex-end;">${i % 2 === 1 ? l : ''}</div>`;
  });
  html += '</div>';

  weeks.forEach(week => {
    html += '<div style="display:flex; flex-direction:column; gap:4px;">';
    const d1 = new Date(week[0].date);
    if (d1.getDate() <= 7) {
      html += `<div style="font-size:9px; color:var(--tx-3); height:16px; font-weight:700;">${d1.toLocaleString('default', { month: 'short' })}</div>`;
    } else {
      html += `<div style="height:16px;"></div>`;
    }

    week.forEach(d => {
      let color = 'var(--surface-3)';
      let opacity = '1';
      if (d.count > 0) { color = colorScale.low; opacity = '0.6'; }
      if (d.count > colorScale.midThreshold) { color = colorScale.mid; opacity = '0.8'; }
      if (d.count > colorScale.highThreshold) { color = colorScale.max; opacity = '1'; }

      html += `<div 
        title="${d.count} recorded on ${new Date(d.date).toLocaleDateString()}" 
        style="width:12px; height:12px; border-radius:3px; background:${color}; opacity:${opacity}; cursor:pointer; border: 1px solid rgba(0,0,0,0.05);">
      </div>`;
    });
    html += '</div>';
  });
  html += '</div>';
  return html;
}

export function render() {
  return `
<div class="view-heatmap">
  <div class="page-header" style="margin-bottom:var(--s8);">
    <div class="page-title"><i data-lucide="calendar-days" style="width:24px;height:24px;margin-right:8px;vertical-align:text-bottom;"></i> Consistency Grid</div>
    <div class="page-subtitle">Dual-track visualization of your study and awareness habits.</div>
  </div>

  <div class="card" style="padding:var(--s6); background:var(--surface-1); margin-bottom:var(--s6);">
    <div id="study-heatmap"></div>
  </div>

  <div class="card" style="padding:var(--s6); background:var(--surface-1);">
    <div id="ca-heatmap"></div>
  </div>

  <div style="display:flex; align-items:center; justify-content:space-between; margin-top:var(--s4);">
    <div style="font-size:11px; color:var(--tx-3); font-weight:500;">
      Showing last 180 days of activity
    </div>
    <div style="display:flex; align-items:center; gap:8px; font-size:11px; color:var(--tx-3); font-weight:600;">
      <span>Intensity: Low</span>
      <div style="display:flex; gap:3px;">
        <div style="width:10px; height:10px; border-radius:2px; background:var(--surface-3);"></div>
        <div style="width:10px; height:10px; border-radius:2px; background:var(--primary); opacity:0.6;"></div>
        <div style="width:10px; height:10px; border-radius:2px; background:var(--primary); opacity:1;"></div>
      </div>
      <span>High</span>
    </div>
  </div>
</div>`;
}

export function mount() {
  const s = getState();
  const studyContainer = document.getElementById('study-heatmap');
  const caContainer = document.getElementById('ca-heatmap');

  if (studyContainer) {
    studyContainer.innerHTML = renderHeatmap(getDailyLog(), 'Study Intensity (Tasks)', {
      low: 'var(--primary)',
      mid: 'var(--primary)',
      max: 'var(--accent)',
      midThreshold: 2,
      highThreshold: 5
    });
  }

  if (caContainer) {
    caContainer.innerHTML = renderHeatmap(s.currentAffairsLog, 'Current Affairs Consistency', {
      low: 'var(--amber)',
      mid: 'var(--amber)',
      max: 'var(--amber)',
      midThreshold: 0,
      highThreshold: 0
    });
  }

  if (window.lucide) window.lucide.createIcons();
}
