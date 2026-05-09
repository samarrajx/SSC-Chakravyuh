// js/views/dashboard.js — Command Center for SSC Chakravyuh

import { getState, getLevelInfo, getProgressStats, getSkillStats, getTodayCount, getDailyGoal, getDaysToExam, getBestMockScore, logCurrentAffairs } from '../store.js';
import { SKILL_LABELS } from '../data.js';
import { getTodayTasks, getSmartSuggestion, showToast, showXPFloat, checkBadges } from '../gamification.js';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function skillBar(skill, done, total) {
  const pct = total ? Math.round(done / total * 100) : 0;
  const colors = {
    quant:     'var(--s-qu-pr)',
    reasoning: 'var(--s-re-pr)',
    english:   'var(--s-en-pr)',
    ga:        'var(--s-ga-pr)',
    computer:  'var(--s-co-pr)'
  };
  return `
    <div class="skill-row">
      <div class="skill-row-top">
        <span class="skill-badge skill-${skill}">${SKILL_LABELS[skill] || skill}</span>
        <span class="skill-pct">${pct}%</span>
      </div>
      <div class="prog-wrap prog-sm" style="margin-top:6px; background:var(--surface-3);">
        <div class="prog-fill" style="width:${pct}%;background:${colors[skill] || 'var(--primary)'};"></div>
      </div>
    </div>`;
}

function renderTodayTask({ id, task, skill, monthTitle }) {
  const s = getState();
  const done = !!s.checked[id];
  return `
    <div class="task-row today-task" data-id="${id}" data-xp="${task.xp || 10}" style="${done ? 'opacity:.5' : ''}">
      <div class="task-check ${done ? 'done' : ''}">${done ? '<i data-lucide="check" style="width:12px;height:12px;"></i>' : ''}</div>
      <div class="task-info">
        <div class="task-name ${done ? 'done' : ''}">${task.t}</div>
        <div class="task-sub">${monthTitle} · <span class="skill-badge skill-${skill}" style="font-size:9px;padding:1px 6px;">${skill}</span></div>
      </div>
      <div class="task-xp">+${task.xp || 10} XP</div>
    </div>`;
}

export function render(months) {
  const s = getState();
  const lv = getLevelInfo();
  const prog = getProgressStats(months);
  const skills = getSkillStats(months);
  const todayTasks = getTodayTasks(months, 4);
  const suggestion = getSmartSuggestion(months);
  const todayCount = getTodayCount();
  const dailyGoal = getDailyGoal();
  const goalPct = Math.min(100, Math.round((todayCount / dailyGoal) * 100));
  const daysToExam = getDaysToExam();
  const bestMock = getBestMockScore('Tier 1') || 0;

  const sgIcon = { weak_skill: 'target', streak: 'flame', ca: 'newspaper', general: 'lightbulb' }[suggestion.type] || 'lightbulb';
  const todayKey = new Date().toISOString().split('T')[0];
  const caLogged = s.currentAffairsLog[todayKey];

  return `
<div class="view-dashboard">

  <div class="dash-header">
    <div>
      <div class="dash-greeting">${greeting()}, Samar <i data-lucide="sparkles" style="width:20px;height:20px;margin-left:4px;color:var(--amber);"></i></div>
      <div class="dash-date">${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
    </div>
    <div class="dash-streak ${s.streak > 0 ? 'active' : ''}">
      <i data-lucide="flame" class="flame-icon"></i>
      <span class="streak-num">${s.streak}</span>
      <span class="streak-label">day streak</span>
    </div>
  </div>

  ${!caLogged ? `
  <div class="ca-reminder-banner anim-fade-in" id="ca-log-banner">
    <div class="ca-reminder-content">
      <i data-lucide="zap" class="ca-zap-icon"></i>
      <span>Today's Current Affairs not logged yet — 20 minutes could be the difference.</span>
    </div>
    <button class="btn btn-sm btn-primary" id="ca-mark-done">Mark Done</button>
  </div>` : ''}

  <div class="grid-2" style="margin-bottom:var(--s5); gap:var(--s5);">
    <!-- XP Hero Card -->
    <div class="card xp-hero" style="margin-bottom:0;">
      <div class="xp-hero-top">
        <div>
          <div class="xp-title">Level ${lv.level} — <span style="color:var(--primary)">${lv.title}</span></div>
          <div class="xp-sub">${s.xp.toLocaleString()} XP total${lv.nextXP ? ` · ${lv.nextXP - s.xp} to next level` : ' · MAX LEVEL'}</div>
        </div>
        <div class="xp-badge-big">L${lv.level}</div>
      </div>
      <div class="prog-wrap" style="margin-top:var(--s5);height:8px; background:var(--surface-3);">
        <div class="prog-fill" style="width:${lv.pct}%;background:linear-gradient(90deg,var(--primary),var(--accent));border-radius:999px;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:8px;">
        <span style="font-size:10px;color:var(--tx-3)">PROGRESS TO L${lv.level + 1}</span>
        <span style="font-size:10px;color:var(--tx-3);font-weight:700;">${lv.pct}%</span>
      </div>
    </div>

    <!-- Daily Goal Card -->
    <div class="card" style="margin-bottom:0; display:flex; flex-direction:column; justify-content:center;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--s3);">
        <div style="font-weight:700; font-size:14px; color:var(--tx-2); text-transform:uppercase; letter-spacing:1px;">Today's Tasks</div>
        <div style="font-size:12px; color:var(--primary); font-weight:700;">${todayCount} / ${dailyGoal} TASKS</div>
      </div>
      <div style="display:flex; align-items:center; gap:var(--s5);">
         <div style="position:relative; width:60px; height:60px;">
            <svg viewBox="0 0 36 36" style="width:60px; height:60px; transform:rotate(-90deg);">
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--surface-3)" stroke-width="3" />
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--primary)" stroke-width="3" stroke-dasharray="${goalPct}, 100" stroke-linecap="round" />
            </svg>
            <div style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); font-size:12px; font-weight:800; color:var(--tx);">${goalPct}%</div>
         </div>
         <div style="flex:1;">
            <div style="font-size:13px; color:var(--tx-2); line-height:1.4;">
              ${goalPct >= 100 ? "Goal smashed! You're ahead of the curve today." : `Complete ${dailyGoal - todayCount} more tasks to hit your target.`}
            </div>
         </div>
      </div>
    </div>
  </div>

  <div class="grid-4 anim-stagger" style="margin-bottom:var(--s8);">
    <div class="stat-card">
      <div class="stat-card-icon" style="background:var(--primary-dim);"><i data-lucide="map"></i></div>
      <div class="stat-card-value">${prog.pct}%</div>
      <div class="stat-card-label">Roadmap</div>
      <div class="stat-card-sub">${prog.done}/${prog.total} tasks</div>
    </div>
    <div class="stat-card">
      <div class="stat-card-icon" style="background:var(--amber-dim);"><i data-lucide="flame"></i></div>
      <div class="stat-card-value">${s.streak}</div>
      <div class="stat-card-label">Streak</div>
      <div class="stat-card-sub">Best: ${s.longestStreak}</div>
    </div>
    <div class="stat-card" id="dash-exam-card" style="cursor:pointer;">
      <div class="stat-card-icon" style="background:var(--sky-dim);"><i data-lucide="calendar"></i></div>
      <div class="stat-card-value">${daysToExam}</div>
      <div class="stat-card-label">Days to Exam</div>
      <div class="stat-card-sub" style="color:var(--primary); font-weight:700;">Target: ${s.examDate}</div>
    </div>
    <div class="stat-card" style="cursor:pointer;" onclick="location.hash='#mocktest'">
      <div class="stat-card-icon" style="background:var(--accent-dim);"><i data-lucide="award"></i></div>
      <div class="stat-card-value">${bestMock}</div>
      <div class="stat-card-label">Best Mock (T1)</div>
      <div class="stat-card-sub">Out of 200</div>
    </div>
  </div>

  <div class="card suggestion-card" style="margin-bottom:var(--s8); border-left:4px solid var(--primary); background: linear-gradient(to right, var(--primary-dim), transparent);">
    <div style="display:flex;gap:var(--s4);align-items:center;">
      <div class="suggestion-icon-wrap" style="background:var(--surface-1); width:48px; height:48px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:var(--primary); box-shadow: var(--shadow-sm);">
        <i data-lucide="${sgIcon}"></i>
      </div>
      <div style="flex:1;">
        <div style="font-size:12px;font-weight:800;color:var(--primary);margin-bottom:2px; text-transform:uppercase; letter-spacing:1px;">Study Coach</div>
        <div style="font-size:14px;color:var(--tx); line-height:1.5; font-weight:500;">${suggestion.msg}</div>
      </div>
      ${suggestion.skill ? `<a class="btn btn-sm btn-primary" style="white-space:nowrap;" href="#planner">Resume Path</a>` : ''}
    </div>
  </div>

  <div class="grid-2" style="gap:var(--s8);margin-bottom:var(--s8);">
    <div>
      <div class="section-head">
        <div class="section-title"><i data-lucide="list-todo" style="width:16px;height:16px;"></i> High Priority</div>
        <a href="#focus" style="font-size:11px;color:var(--primary);">Open Focus Mode</a>
      </div>
      <div class="card card-sm today-tasks-list" style="background:var(--surface-1);">
        ${todayTasks.length
          ? todayTasks.map(renderTodayTask).join('')
          : `<div class="empty-state" style="padding:var(--s6);">
               <div class="empty-state-icon"><i data-lucide="check-circle"></i></div>
               <div class="empty-state-title">Daily Focus Cleared</div>
             </div>`
        }
      </div>
    </div>

    <div>
      <div class="section-head">
        <div class="section-title"><i data-lucide="bar-chart-3" style="width:16px;height:16px;"></i> Subject Mastery</div>
        <a href="#analytics" style="font-size:11px;color:var(--primary);">View Analytics</a>
      </div>
      <div class="card card-sm" style="background:var(--surface-1);">
        ${Object.entries(skills).map(([sk, { done, total }]) => skillBar(sk, done, total)).join('')}
      </div>
    </div>
  </div>

  <div class="section-head"><div class="section-title"><i data-lucide="zap" style="width:16px;height:16px;"></i> Quick Actions</div></div>
  <div class="quick-actions" style="margin-bottom:var(--s10);">
    <a href="#focus"       class="btn btn-primary"><i data-lucide="target"></i> Focus Mode</a>
    <a href="#planner"     class="btn btn-secondary"><i data-lucide="map"></i> Full Planner</a>
    <a href="#mocktest"    class="btn btn-secondary"><i data-lucide="clipboard-check"></i> Mock Test</a>
    <a href="#heatmap"     class="btn btn-secondary"><i data-lucide="calendar"></i> Heatmap</a>
    <a href="#settings"    class="btn btn-secondary"><i data-lucide="settings"></i> Settings</a>
  </div>

</div>

<style>
.dash-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--s8);flex-wrap:wrap;gap:var(--s3);}
.dash-greeting{font-size:28px;font-weight:900;letter-spacing:-.04em;}
.dash-date{font-size:13px;color:var(--tx-3);margin-top:4px; font-weight:500;}
.dash-streak{display:flex;align-items:center;gap:8px;background:var(--amber-dim);border:1px solid var(--amber);border-radius:50px;padding:var(--s2) var(--s5);}
.dash-streak.active{box-shadow: 0 0 15px rgba(251, 191, 36, 0.3);}
.streak-num{font-size:24px;font-weight:900;color:var(--amber);}
.streak-label{font-size:11px;color:var(--amber);font-weight:700; text-transform:uppercase; letter-spacing:1px;}
.xp-hero-top{display:flex;align-items:center;justify-content:space-between;}
.xp-title{font-size:18px;font-weight:800; letter-spacing:-0.02em;}
.xp-sub{font-size:12px;color:var(--tx-3);margin-top:4px;}
.xp-badge-big{font-size:24px;font-weight:900;color:var(--primary);background:var(--surface-1);width:64px;height:64px;border-radius:16px;display:flex;align-items:center;justify-content:center; box-shadow: var(--shadow-sm); border: 1px solid var(--surface-3);}
.skill-row{margin-bottom:var(--s4);}
.skill-row:last-child{margin-bottom:0;}
.skill-row-top{display:flex;align-items:center;justify-content:space-between;}
.skill-pct{font-size:11px;font-weight:800;color:var(--tx-2);}
.quick-actions{display:grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap:var(--s3);}
.quick-actions .btn { justify-content: flex-start; padding: var(--s4) var(--s5); height: auto; }
.quick-actions .btn i { margin-right: var(--s3); width: 18px; height: 18px; }

.ca-reminder-banner {
  background: linear-gradient(90deg, #E8621A 0%, #F59E0B 100%);
  padding: var(--s4) var(--s6);
  border-radius: var(--r-lg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--s8);
  box-shadow: 0 4px 20px rgba(232, 98, 26, 0.25);
  animation: caBannerPulse 3s infinite ease-in-out;
}
.ca-reminder-content {
  display: flex;
  align-items: center;
  gap: var(--s4);
  color: white;
  font-weight: 600;
  font-size: 14px;
}
.ca-zap-icon {
  width: 20px;
  height: 20px;
  color: #fff;
}
@keyframes caBannerPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.01); box-shadow: 0 4px 30px rgba(232, 98, 26, 0.4); }
}
</style>`;
}

export function mount(months) {
  // Exam Date Update
  const examCard = document.getElementById('dash-exam-card');
  if (examCard) {
    examCard.addEventListener('click', () => {
      const s = getState();
      window._openModal(`
        <div class="modal">
          <div class="modal-title">Set Exam Date</div>
          <form id="exam-date-form">
            <div class="form-group">
              <label class="form-label">Target Tier 1 Date</label>
              <input type="date" name="date" class="form-input" value="${s.examDate}" required>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-ghost" onclick="window._closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Date</button>
            </div>
          </form>
        </div>
      `);
      document.getElementById('exam-date-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        import('../store.js').then(m => {
          m.setExamDate(fd.get('date'));
          showToast('Exam date updated', 'success');
          window._closeModal();
          window._router.navigate('dashboard');
        });
      };
    });
  }

  // CA Mark Done
  const caBtn = document.getElementById('ca-mark-done');
  if (caBtn) {
    caBtn.addEventListener('click', () => {
      const today = new Date().toISOString().split('T')[0];
      logCurrentAffairs(today);
      showToast('Current Affairs logged!', 'newspaper');
      const banner = document.getElementById('ca-log-banner');
      if (banner) banner.remove();
      checkBadges(months);
    });
  }

  // Today's task toggles
  document.querySelectorAll('.today-task').forEach(row => {
    row.addEventListener('click', async (e) => {
      const id  = row.dataset.id;
      const xpv = parseInt(row.dataset.xp) || 10;
      const { toggleTask } = await import('../store.js');
      toggleTask(id, xpv);
      showXPFloat(row, xpv);
      checkBadges(months);
      
      const { navigate } = window._router || {};
      if (navigate) navigate('dashboard');
    });
  });

  if (window.lucide) window.lucide.createIcons();
}
