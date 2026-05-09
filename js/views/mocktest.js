// js/views/mocktest.js — Mock Test Tracker

import { getState, addMockScore, deleteMockScore, getBestMockScore, getAverageMockScore } from '../store.js';
import { showToast, checkBadges, launchConfetti } from '../gamification.js';

export function render(months) {
  const s = getState();
  const tier1Mocks = s.mockScores.filter(m => m.tier === 'Tier 1');
  const bestT1 = getBestMockScore('Tier 1') || 0;
  const avgT1 = getAverageMockScore('Tier 1');

  return `
<div class="view-mocktest">
  <div class="page-header">
    <div style="display:flex; justify-content:space-between; align-items:flex-start;">
      <div>
        <div class="page-title"><i data-lucide="clipboard-check" style="width:24px;height:24px;margin-right:8px;vertical-align:text-bottom;"></i> Mock Tracker</div>
        <div class="page-subtitle">Visualize your growth and identify weak spots</div>
      </div>
      <button class="btn btn-primary" id="add-mock-btn"><i data-lucide="plus"></i> Log Mock</button>
    </div>
  </div>

  <div class="grid-3" style="margin-bottom:var(--s8);">
    <div class="stat-card">
      <div class="stat-card-value">${bestT1}</div>
      <div class="stat-card-label">Best Tier 1</div>
      <div class="stat-card-sub">Out of 200</div>
    </div>
    <div class="stat-card">
      <div class="stat-card-value">${avgT1}</div>
      <div class="stat-card-label">Avg. Tier 1</div>
      <div class="stat-card-sub">Last 10 tests</div>
    </div>
    <div class="stat-card">
      <div class="stat-card-value">${tier1Mocks.length}</div>
      <div class="stat-card-label">Total Tests</div>
      <div class="stat-card-sub">Tier 1 Attempts</div>
    </div>
  </div>

  <div class="card" style="margin-bottom:var(--s8);">
    <div class="section-title" style="margin-bottom:var(--s4);">Performance Curve</div>
    <div class="chart-container" style="height:200px; position:relative;">
      <canvas id="mock-chart"></canvas>
    </div>
  </div>

  <div class="section-head">
    <div class="section-title">Recent Attempts</div>
  </div>
  <div class="mock-list">
    ${tier1Mocks.length ? tier1Mocks.slice().reverse().map(m => `
      <div class="card card-sm mock-item">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-weight:800; font-size:16px;">${m.score} / ${m.total}</div>
            <div style="font-size:12px; color:var(--tx-3);">${new Date(m.date).toLocaleDateString()} · ${m.timeTaken} min</div>
          </div>
          <div style="text-align:right;">
             <div class="badge ${m.score >= 150 ? 'badge-success' : 'badge-neutral'}">${Math.round((m.score/m.total)*100)}%</div>
             <button class="btn btn-ghost btn-sm" style="color:var(--red); padding:4px;" onclick="window._deleteMock(${m.id})"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
          </div>
        </div>
        ${m.weakSubjects?.length ? `<div style="margin-top:8px; font-size:11px; color:var(--red); font-weight:600;">Weak Spots: ${m.weakSubjects.join(', ')}</div>` : ''}
      </div>
    `).join('') : `
      <div class="empty-state">
        <div class="empty-state-icon"><i data-lucide="clipboard"></i></div>
        <div class="empty-state-title">No mock tests logged yet</div>
        <div class="empty-state-desc">Logging your scores helps track your journey to selection.</div>
      </div>
    `}
  </div>

</div>

<style>
.mock-item { margin-bottom: var(--s3); border-left: 4px solid var(--primary); transition: transform 0.2s; }
.mock-item:hover { transform: translateX(4px); }
.chart-container canvas { width: 100%; height: 100%; }
.badge-success { background: var(--green-dim); color: var(--green); border: 1px solid var(--green); padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 800; }
.badge-neutral { background: var(--surface-3); color: var(--tx-2); border: 1px solid var(--surface-4); padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 800; }
</style>
`;
}

export function mount(months) {
  const s = getState();
  
  // Log Mock Button
  const addBtn = document.getElementById('add-mock-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      window._openModal(`
        <div class="modal">
          <div class="modal-title">Log Mock Test Score</div>
          <form id="mock-form">
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Tier</label>
                <select name="tier" class="form-input">
                  <option>Tier 1</option>
                  <option>Tier 2</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Score</label>
                <input type="number" name="score" class="form-input" placeholder="e.g. 145" required min="0" max="200">
              </div>
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Total Marks</label>
                <input type="number" name="total" class="form-input" value="200" required>
              </div>
              <div class="form-group">
                <label class="form-label">Time Taken (min)</label>
                <input type="number" name="time" class="form-input" placeholder="60" required>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Weak Subjects (Optional)</label>
              <div style="display:flex; flex-wrap:wrap; gap:8px;">
                ${['Quant', 'Reasoning', 'English', 'GA'].map(subj => `
                  <label style="display:flex; align-items:center; gap:4px; font-size:12px; cursor:pointer;">
                    <input type="checkbox" name="weak" value="${subj}"> ${subj}
                  </label>
                `).join('')}
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-ghost" onclick="window._closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Score</button>
            </div>
          </form>
        </div>
      `);

      document.getElementById('mock-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const weak = Array.from(fd.getAll('weak'));
        const score = parseInt(fd.get('score'));
        const total = parseInt(fd.get('total'));
        
        addMockScore({
          tier: fd.get('tier'),
          score: score,
          total: total,
          timeTaken: fd.get('time'),
          weakSubjects: weak
        });

        showToast('Mock score saved!', 'success');
        if (score / total >= 0.8) launchConfetti();
        checkBadges(months);
        window._closeModal();
        window._router.navigate('mocktest');
      };
    });
  }

  window._deleteMock = (id) => {
    if (confirm('Delete this mock record?')) {
      deleteMockScore(id);
      window._router.navigate('mocktest');
    }
  };

  _drawChart();
  if (window.lucide) window.lucide.createIcons();
}

function _drawChart() {
  const canvas = document.getElementById('mock-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const parent = canvas.parentElement;
  canvas.width = parent.clientWidth;
  canvas.height = parent.clientHeight;

  const s = getState();
  const data = s.mockScores.filter(m => m.tier === 'Tier 1').slice(-10);
  if (data.length < 2) {
    ctx.fillStyle = 'var(--tx-3)';
    ctx.textAlign = 'center';
    ctx.fillText('Need at least 2 tests to show curve', canvas.width/2, canvas.height/2);
    return;
  }

  const padding = 30;
  const w = canvas.width - padding * 2;
  const h = canvas.height - padding * 2;
  const maxScore = 200;

  // Draw Grid
  ctx.strokeStyle = 'var(--surface-3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for(let i=0; i<=4; i++) {
    const y = padding + (h * (i/4));
    ctx.moveTo(padding, y); ctx.lineTo(canvas.width - padding, y);
  }
  ctx.stroke();

  // Draw Line
  ctx.strokeStyle = 'var(--primary)';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();

  data.forEach((m, i) => {
    const x = padding + (w * (i / (data.length - 1)));
    const y = canvas.height - padding - (h * (m.score / maxScore));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Draw Dots
  data.forEach((m, i) => {
    const x = padding + (w * (i / (data.length - 1)));
    const y = canvas.height - padding - (h * (m.score / maxScore));
    ctx.fillStyle = 'var(--primary)';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'var(--surface-1)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}
