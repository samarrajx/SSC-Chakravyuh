// js/views/settings.js — App settings and data management for SSC Chakravyuh

import { 
  getState, setTheme, exportData, importData, resetAll, setDailyGoal, getDailyGoal,
  getLevelInfo, getProgressStats, getSkillStats, getWeeklyData, getBestMockScore
} from '../store.js';
import { showToast } from '../gamification.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawArc(ctx, cx, cy, r, start, end, color, width) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, start, end);
  ctx.strokeStyle = color;
  ctx.lineWidth   = width;
  ctx.lineCap     = 'round';
  ctx.stroke();
}

export async function generateReport(months) {
  const state    = getState();
  const level    = getLevelInfo();
  const progress = getProgressStats(months);
  const skills   = getSkillStats(months);
  const weekly   = getWeeklyData(12);
  const bestMock = getBestMockScore('Tier 1') || 0;

  const W = 1200, H = 1800;
  const canvas = document.createElement('canvas');
  canvas.width  = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const FONT = "'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', sans-serif";

  const C = {
    bg:       '#0D0F1A',
    bg2:      '#131627',
    surface:  '#1A1D2E',
    surface2: '#21253A',
    border:   'rgba(255,255,255,0.08)',
    primary:  '#E8621A',     
    accent:   '#1079D9',     
    amber:    '#F59E0B',
    rose:     '#F06080',
    sky:      '#38BDF8',
    tx:       '#EDF0F8',
    tx2:      '#9BA3C0',
    tx3:      '#5C6380',
    skillColors: {
      quant:     '#E8621A',
      reasoning: '#1079D9',
      english:   '#45a049',
      ga:        '#F59E0B',
      computer:  '#EC4899',
    }
  };

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(255,255,255,0.025)';
  ctx.lineWidth   = 1;
  for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  const headerGrad = ctx.createLinearGradient(0, 0, W, 160);
  headerGrad.addColorStop(0,   'rgba(232,98,26,0.25)');
  headerGrad.addColorStop(1,   'rgba(16,121,217,0.05)');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, 160);

  const topLine = ctx.createLinearGradient(0, 0, W, 0);
  topLine.addColorStop(0,   'rgba(232,98,26,0)');
  topLine.addColorStop(0.5, 'rgba(232,98,26,0.9)');
  topLine.addColorStop(1,   'rgba(16,121,217,0)');
  ctx.fillStyle = topLine;
  ctx.fillRect(0, 0, W, 3);

  ctx.font      = `800 52px ${FONT}`;
  ctx.fillStyle = C.tx;
  ctx.textAlign = 'left';
  ctx.fillText('SSC Chakravyuh', 60, 68);

  const badgeW = 240, badgeH = 36, badgeX = 60, badgeY = 84;
  ctx.fillStyle = 'rgba(232,98,26,0.18)';
  roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 18);
  ctx.fill();
  ctx.font      = `600 15px ${FONT}`;
  ctx.fillStyle = C.primary;
  ctx.fillText('CHSL PERFORMANCE REPORT', badgeX + 16, badgeY + 23);

  const dateStr = new Date().toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' });
  ctx.font      = `500 18px ${FONT}`;
  ctx.fillStyle = C.tx2;
  ctx.textAlign = 'right';
  ctx.fillText(dateStr, W - 60, 68);
  ctx.font      = `500 15px ${FONT}`;
  ctx.fillText('Target: SSC CHSL Selection · 2025/26', W - 60, 95);

  let y = 195;
  const heroStats = [
    { label:'Tasks Done',  value: progress.done,    sub: `of ${progress.total} total`, color: C.primary },
    { label:'XP Earned',   value: state.xp.toLocaleString(), sub: `Rank: ${level.title}`, color: C.accent },
    { label:'Day Streak',  value: state.streak,     sub: `best: ${state.longestStreak} days`, color: C.amber },
    { label:'Best Mock',   value: bestMock,         sub: 'Tier 1 Score', color: C.sky },
  ];
  const cardW = 248, cardH = 140, cardGap = 16;
  heroStats.forEach((stat, i) => {
    const cx = 60 + i * (cardW + cardGap);
    ctx.fillStyle = C.surface;
    roundRect(ctx, cx, y, cardW, cardH, 16);
    ctx.fill();
    ctx.fillStyle = stat.color;
    roundRect(ctx, cx, y, 4, cardH, 2);
    ctx.fill();
    ctx.font = `800 44px ${FONT}`;
    ctx.fillStyle = C.tx;
    ctx.textAlign = 'left';
    ctx.fillText(String(stat.value), cx + 22, y + 68);
    ctx.font = `600 13px ${FONT}`;
    ctx.fillStyle = stat.color;
    ctx.fillText(stat.label.toUpperCase(), cx + 22, y + 30);
    ctx.font = `400 13px ${FONT}`;
    ctx.fillStyle = C.tx2;
    ctx.fillText(stat.sub, cx + 22, y + 100);
  });

  y += cardH + 40;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillStyle = C.tx;
  ctx.fillText('Rank Progression', 60, y);
  y += 16;
  const barX = 60, barW = W - 120, barH = 28;
  ctx.fillStyle = C.surface2;
  roundRect(ctx, barX, y, barW, barH, 14);
  ctx.fill();
  const fillW = Math.round(barW * (level.pct / 100));
  const barGrad = ctx.createLinearGradient(barX, 0, barX + fillW, 0);
  barGrad.addColorStop(0, C.primary);
  barGrad.addColorStop(1, C.accent);
  ctx.fillStyle = barGrad;
  roundRect(ctx, barX, y, fillW, barH, 14);
  ctx.fill();
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(`Level ${level.level} — ${level.title}`, barX + barW / 2, y + 18);
  y += barH + 52;

  ctx.font = `700 22px ${FONT}`;
  ctx.fillStyle = C.tx;
  ctx.textAlign = 'left';
  ctx.fillText('Subject Mastery Breakdown', 60, y);
  y += 20;
  const skillKeys = Object.keys(skills).filter(k => skills[k].total > 0);
  skillKeys.forEach(skill => {
    const { done: sd, total: st } = skills[skill];
    const pct = st ? Math.round(sd / st * 100) : 0;
    const color = C.skillColors[skill] || C.primary;
    ctx.fillStyle = C.surface;
    roundRect(ctx, 60, y, W - 120, 36, 10);
    ctx.fill();
    ctx.font = `600 14px ${FONT}`;
    ctx.fillStyle = color;
    ctx.fillText(skill.toUpperCase(), 80, y + 23);
    ctx.fillStyle = C.surface2;
    roundRect(ctx, 200, y + 8, W - 340, 20, 10);
    ctx.fill();
    if (pct > 0) {
      ctx.fillStyle = color + 'CC';
      roundRect(ctx, 200, y + 8, Math.round((W - 340) * (pct / 100)), 20, 10);
      ctx.fill();
    }
    ctx.font = `700 14px ${FONT}`;
    ctx.fillStyle = C.tx;
    ctx.textAlign = 'right';
    ctx.fillText(`${pct}%  (${sd}/${st})`, W - 70, y + 23);
    y += 50;
  });

  y += 30;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillStyle = C.tx;
  ctx.textAlign = 'left';
  ctx.fillText('Weekly Intensity (Study Tasks)', 60, y);
  y += 22;
  const wData = weekly;
  const wMax = Math.max(...wData.map(d => d.count), 1);
  const wBarW = Math.floor((W - 160) / wData.length) - 6;
  wData.forEach((d, i) => {
    const bh = Math.round((d.count / wMax) * 100);
    const bx = 80 + i * (wBarW + 6);
    ctx.fillStyle = bh > 0 ? C.primary : C.surface2;
    roundRect(ctx, bx, y + 100 - bh, wBarW, bh || 4, 4);
    ctx.fill();
  });

  ctx.fillStyle = 'rgba(232,98,26,0.12)';
  ctx.fillRect(0, H - 80, W, 80);
  ctx.font = `500 16px ${FONT}`;
  ctx.fillStyle = C.tx3;
  ctx.textAlign = 'left';
  ctx.fillText('Generated by SSC Chakravyuh', 60, H - 30);
  ctx.textAlign = 'right';
  ctx.fillText('Keep going. The selection list is waiting.', W - 60, H - 30);

  const dataURL = canvas.toDataURL('image/png');
  const printWin = window.open('', '_blank');
  if (printWin) {
    printWin.document.write(`<html><body style="margin:0;background:#0D0F1A;display:flex;justify-content:center;"><img src="${dataURL}" style="width:100%;max-width:210mm;"></body><script>window.onload=()=>window.print();</script></html>`);
    printWin.document.close();
  } else {
    _showPdfFallback(dataURL, new Date().toISOString().split('T')[0]);
  }
}

function _showPdfFallback(dataURL, today) {
  const overlay = document.createElement('div');
  overlay.id = 'pdf-fallback-overlay';
  overlay.style.cssText = `position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;padding:16px;overflow-y:auto;`;
  overlay.innerHTML = `<div style="width:100%;max-width:480px;background:#1A1D2E;border-radius:16px;overflow:hidden;margin-bottom:16px;"><div style="padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;"><div><div style="font-size:15px;font-weight:700;color:#EDF0F8;">Report Ready</div><div style="font-size:12px;color:#9BA3C0;">Long press image to save</div></div><button id="pdf-close-btn" style="background:none;border:none;color:#9BA3C0;font-size:20px;cursor:pointer;">✕</button></div><div style="padding:16px;"><img src="${dataURL}" style="width:100%;border-radius:8px;"></div><div style="padding:16px;"><a href="${dataURL}" download="ssc-report-${today}.png" style="display:block;text-align:center;background:#E8621A;color:#fff;padding:12px;border-radius:10px;text-decoration:none;font-weight:600;">Download Image</a></div></div>`;
  document.body.appendChild(overlay);
  document.getElementById('pdf-close-btn').onclick = () => overlay.remove();
}

export function render(months) {
  const s = getState();
  const dailyGoal = getDailyGoal();
  return `
<div class="view-settings" style="max-width:640px;margin:0 auto; padding-bottom:var(--s12);">
  <div class="page-header" style="margin-bottom:var(--s8);">
    <div class="page-title"><i data-lucide="settings" style="width:24px;height:24px;margin-right:8px;vertical-align:text-bottom;"></i> Settings</div>
    <div class="page-subtitle">Configure your SSC Chakravyuh environment.</div>
  </div>
  <div class="card" style="margin-bottom:var(--s5);">
    <div class="section-head"><div class="section-title"><i data-lucide="target" style="width:16px;height:16px;margin-right:8px;"></i> Daily Target</div></div>
    <div class="form-group" style="margin-top:var(--s4);">
      <input type="number" id="daily-goal-input" class="form-input" value="${dailyGoal}" min="1" max="20" style="width:80px;">
      <span style="font-size:13px; color:var(--tx-3); margin-left:8px;">tasks per day</span>
    </div>
  </div>
  <div class="card" style="margin-bottom:var(--s5);">
    <div class="section-head"><div class="section-title"><i data-lucide="palette" style="width:16px;height:16px;margin-right:8px;"></i> Appearance</div></div>
    <div class="toggle-wrap" style="margin-top:var(--s4);">
      <div class="toggle-title">Dark Theme</div>
      <label class="toggle">
        <input type="checkbox" id="theme-toggle" ${s.theme==='dark'?'checked':''}>
        <div class="toggle-slider"></div>
      </label>
    </div>
  </div>
  <div class="card" style="margin-bottom:var(--s5);">
    <div class="section-head"><div class="section-title"><i data-lucide="database" style="width:16px;height:16px;margin-right:8px;"></i> Data & Backup</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--s3);margin-top:var(--s4);">
      <button class="btn btn-secondary" onclick="window._exportJSON()">Backup JSON</button>
      <button class="btn btn-primary" onclick="window._exportReport()" id="export-report-btn">Export PDF</button>
    </div>
    <div style="margin-top:var(--s4); border-top:1px solid var(--surface-3); padding-top:var(--s4);">
      <button class="btn btn-ghost" style="width:100%; color:var(--red);" onclick="window._resetConfirm()">Reset All Progress</button>
    </div>
  </div>
  <div style="text-align:center; padding:var(--s8) 0;">
    <div style="font-size:13px; font-weight:800; color:var(--primary);">SSC CHAKRAVYUH V1.0</div>
    <div style="font-size:11px; color:var(--tx-3);">Built for SSC Aspirants. All data stored locally.</div>
  </div>
</div>`;
}

export function mount(months) {
  const t = document.getElementById('theme-toggle');
  if(t) t.onchange = e => setTheme(e.target.checked ? 'dark' : 'light');
  const goalInput = document.getElementById('daily-goal-input');
  if(goalInput) goalInput.onchange = e => setDailyGoal(parseInt(e.target.value));
  window._exportJSON = () => exportData();
  window._exportReport = () => generateReport(months);
  window._resetConfirm = () => { if(confirm('Erase all progress? This cannot be undone.')) { resetAll(); window.location.reload(); }};
  if (window.lucide) window.lucide.createIcons();
}
