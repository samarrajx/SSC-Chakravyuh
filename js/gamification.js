// js/gamification.js — XP, badges, streaks, confetti for SSC Chakravyuh

import { getState, awardBadge, getLevelInfo, getCAStreak } from './store.js';
import { SUBJECT_GROUPS } from './data.js';

// ── Badge definitions ──
export const BADGES = [
  { id: 'first_task',     icon: 'target',       name: 'First Attempt',     desc: 'Complete your first task' },
  { id: 'week_warrior',   icon: 'calendar',     name: 'Week Warrior',      desc: 'Complete a full study week' },
  { id: 'xp_100',         icon: 'zap',          name: 'Energized',         desc: 'Earn 100 XP' },
  { id: 'xp_500',         icon: 'flame',        name: 'On Fire',           desc: 'Earn 500 XP' },
  { id: 'xp_2000',        icon: 'diamond',      name: 'Diamond Grinder',   desc: 'Earn 2000 XP' },
  { id: 'streak_3',       icon: 'star',          name: '3-Day Streak',      desc: 'Study 3 days in a row' },
  { id: 'streak_7',       icon: 'rocket',        name: '7-Day Warrior',     desc: '7-day study streak' },
  { id: 'streak_30',      icon: 'trophy',        name: 'Iron Discipline',   desc: '30-day streak' },
  { id: 'mock_first',     icon: 'clipboard',    name: 'First Mock',        desc: 'Complete your first mock test' },
  { id: 'mock_5',         icon: 'award',         name: 'Mock Veteran',      desc: 'Complete 5 mock tests' },
  { id: 'mock_90',        icon: 'medal',         name: '90+ Scorer',        desc: 'Score 90%+ on a mock test' },
  { id: 'ca_7',           icon: 'newspaper',     name: 'News Hawk',         desc: '7-day Current Affairs streak' },
  { id: 'ca_30',          icon: 'globe',         name: 'CA Champion',       desc: '30-day Current Affairs streak' },
  { id: 'tier1_done',     icon: 'check-circle',  name: 'Tier 1 Ready',      desc: 'Complete all Tier 1 months' },
  { id: 'tier2_done',     icon: 'shield-check',  name: 'Tier 2 Conqueror',  desc: 'Complete all Tier 2 months' },
  { id: 'all_done',       icon: 'graduation-cap', name: 'Chakravyuh Broken', desc: 'Complete the entire 6-month plan' },
  { id: 'level_3',        icon: 'wrench',        name: 'Qualifier Rank',    desc: 'Reach Level 3' },
  { id: 'level_5',        icon: 'hard-hat',      name: 'Officer Rank',      desc: 'Reach Level 5' },
];

// ── Check & award badges ──
export function checkBadges(months) {
  const s = getState();
  const doneCount = Object.values(s.checked).filter(Boolean).length;
  const awarded = [];

  const give = (id) => { if (awardBadge(id)) awarded.push(id); };

  if (doneCount >= 1)  give('first_task');
  if (s.xp >= 100)   give('xp_100');
  if (s.xp >= 500)   give('xp_500');
  if (s.xp >= 2000)  give('xp_2000');
  if (s.streak >= 3)   give('streak_3');
  if (s.streak >= 7)   give('streak_7');
  if (s.streak >= 30)  give('streak_30');
  if (s.level >= 3)  give('level_3');
  if (s.level >= 5)  give('level_5');

  // Mock test badges
  if (s.mockScores.length >= 1) give('mock_first');
  if (s.mockScores.length >= 5) give('mock_5');
  if (s.mockScores.some(m => (m.score / m.total) >= 0.9)) give('mock_90');

  // CA badges
  const caStreak = getCAStreak();
  if (caStreak >= 7) give('ca_7');
  if (caStreak >= 30) give('ca_30');

  // Plan completion badges
  if (months) {
    // Week complete check
    months.forEach(m => {
      m.weeks.forEach((w, wi) => {
        const allDone = w.tasks.every((_, ti) => s.checked[`${m.id}_w${wi}_t${ti}`]);
        if (allDone) give('week_warrior');
      });
    });

    // Tier 1 complete
    const t1Months = months.filter(m => SUBJECT_GROUPS[0].ids.includes(m.id));
    const t1Done = t1Months.every(m => m.weeks.every((w, wi) => 
      w.tasks.every((_, ti) => s.checked[`${m.id}_w${wi}_t${ti}`])
    ));
    if (t1Done && t1Months.length > 0) give('tier1_done');

    // Tier 2 complete
    const t2Months = months.filter(m => SUBJECT_GROUPS[1].ids.includes(m.id));
    const t2Done = t2Months.every(m => m.weeks.every((w, wi) => 
      w.tasks.every((_, ti) => s.checked[`${m.id}_w${wi}_t${ti}`])
    ));
    if (t2Done && t2Months.length > 0) give('tier2_done');

    // All done
    if (t1Done && t2Done && months.length > 0) give('all_done');
  }

  return awarded;
}

export function getBadgeById(id) {
  return BADGES.find(b => b.id === id) || null;
}

// ── Smart suggestion engine ──
export function getSmartSuggestion(months) {
  const s = getState();
  const skillStats = {};

  months.forEach(m => m.weeks.forEach((w, wi) => {
    if (!skillStats[w.skill]) skillStats[w.skill] = { total: 0, done: 0 };
    w.tasks.forEach((_, ti) => {
      skillStats[w.skill].total++;
      if (s.checked[`${m.id}_w${wi}_t${ti}`]) skillStats[w.skill].done++;
    });
  }));

  // Find weakest skill
  let weakest = null, weakPct = 101;
  Object.entries(skillStats).forEach(([skill, { total, done }]) => {
    const pct = total ? done / total * 100 : 0;
    if (pct < weakPct) { weakPct = pct; weakest = skill; }
  });

  const TIPS = {
    quant: 'Arithmetic is the backbone of CHSL Quant. 45 minutes today could save you 8 marks.',
    reasoning: 'Non-verbal reasoning is all about practice. Spend 30 min on patterns today.',
    english: 'Grammar rules are finite but easy to forget. Quick 20 min review?',
    ga: 'Current Affairs compounds daily. Read today\'s news for 20 minutes.',
    computer: 'Computer proficiency is an easy Tier 2 win. Don\'t leave it for the last day.'
  };

  if (weakest && weakPct < 80) {
    return { type: 'weak_skill', skill: weakest, pct: Math.round(weakPct), msg: TIPS[weakest] || 'Keep pushing forward.' };
  }

  // Current Affairs reminder
  const today = new Date().toISOString().split('T')[0];
  if (!s.currentAffairsLog[today]) {
    return { type: 'ca', msg: 'Today\'s Current Affairs not logged yet — 20 minutes could be the difference.' };
  }

  // Streak encouragement
  if (s.streak === 0) return { type: 'streak', msg: 'Break the inertia — start your study streak today.' };
  if (s.streak >= 7)  return { type: 'streak', msg: `🔥 ${s.streak}-day warrior! The Selection List is getting closer.` };

  return { type: 'general', msg: 'Stay consistent. The rank list has your name if you keep moving.' };
}

// ── Today's suggested tasks ──
export function getTodayTasks(months, count = 4) {
  const s = getState();
  const pending = [];

  for (const m of months) {
    for (let wi = 0; wi < m.weeks.length; wi++) {
      const w = m.weeks[wi];
      for (let ti = 0; ti < w.tasks.length; ti++) {
        const id = `${m.id}_w${wi}_t${ti}`;
        if (!s.checked[id]) {
          pending.push({ id, task: w.tasks[ti], skill: w.skill, monthTitle: m.badge });
        }
      }
      if (pending.length >= count * 3) break;
    }
    if (pending.length >= count * 3) break;
  }

  // Prioritize variety of skills
  const chosen = [], seenSkills = new Set();
  for (const item of pending) {
    if (!seenSkills.has(item.skill)) { chosen.push(item); seenSkills.add(item.skill); }
    if (chosen.length >= count) break;
  }
  // Fill remaining slots
  for (const item of pending) {
    if (!chosen.includes(item)) chosen.push(item);
    if (chosen.length >= count) break;
  }
  return chosen.slice(0, count);
}

// ── XP float animation ──
export function showXPFloat(element, xp) {
  const el = document.createElement('div');
  el.textContent = `+${xp} XP`;
  el.style.cssText = `
    position:fixed; pointer-events:none; z-index:9000;
    font-size:13px; font-weight:700; color:var(--amber);
    text-shadow: 0 1px 8px rgba(0,0,0,.5);
    animation: xpFloat 1.2s ease-out both;
  `;
  const rect = element.getBoundingClientRect();
  el.style.left = (rect.left + rect.width / 2 - 20) + 'px';
  el.style.top  = (rect.top - 10) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

// ── Confetti ──
export function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const COLORS = ['#E8621A','#1079D9','#45a049','#f59e0b','#ec4899'];
  const pieces = Array.from({ length: 80 }, () => ({
    x: Math.random() * canvas.width,
    y: -20,
    r: Math.random() * 6 + 3,
    d: Math.random() * 4 + 1,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    tilt: Math.random() * 10 - 5,
    tiltSpeed: Math.random() * 0.1 + 0.05,
    angle: 0,
  }));

  let frame = 0;
  const MAX = 120;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.beginPath();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - frame / MAX);
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.5, p.angle, 0, Math.PI * 2);
      ctx.fill();
      p.y += p.d;
      p.x += Math.sin(p.angle) * 2;
      p.angle += p.tiltSpeed;
    });
    frame++;
    if (frame < MAX) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// ── Toast notification ──
export function showToast(msg, icon = 'info', duration = 3000) {
  const container = document.getElementById('toasts');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  const iconHtml = icon.length > 3 || ['cpu','zap','map','mic','briefcase','calendar','target','flame','award','settings','trending-up','star','rocket','trophy','terminal','medal','graduation-cap','wrench','hard-hat','diamond','shield-check', 'check-circle', 'newspaper', 'globe', 'clipboard-check', 'clipboard'].includes(icon) 
    ? `<i data-lucide="${icon}"></i>` 
    : icon;
  el.innerHTML = `<span class="toast-icon">${iconHtml}</span><span>${msg}</span>`;
  container.appendChild(el);
  if (window.lucide) window.lucide.createIcons();
  setTimeout(() => {
    el.classList.add('toast-exit');
    setTimeout(() => el.remove(), 300);
  }, duration);
}
