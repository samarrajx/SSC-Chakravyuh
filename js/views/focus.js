// js/views/focus.js — Deep work mode for SSC Chakravyuh

import {
  getState, toggleTask, getLevelInfo, getProgressStats,
  getSkillStats, getWeeklyData, getDailyLog, getTodayCount
} from '../store.js';
import { getTodayTasks, showXPFloat, checkBadges, showToast } from '../gamification.js';

let _mode       = 'work';   
let _running    = false;
let _timeLeft   = 25 * 60; 
let _totalTime  = 25 * 60; 
let _startEpoch = null;    
let _animId     = null;    
let _workDur    = 25;      
let _cyclePos   = 0;       
let _sessToday  = 0;       
let _focusMins  = 0;       

const CIRC = 2 * Math.PI * 45; 

const MODES = {
  work:  {
    label: 'Study Session',
    color: 'var(--primary)',
    glowColor: 'var(--primary-glow)',
    shellClass: 'mode-work'
  },
  short: {
    label: 'Short Break',
    color: 'var(--accent)',
    glowColor: 'hsla(162,76%,48%,.32)',
    shellClass: 'mode-short'
  },
  long:  {
    label: 'Long Break',
    color: 'var(--sky)',
    glowColor: 'hsla(200,88%,60%,.32)',
    shellClass: 'mode-long'
  }
};

function _modeDuration(mode) {
  if (mode === 'work')  return _workDur * 60;
  if (mode === 'short') return 5 * 60;
  return 15 * 60;
}

const MESSAGES = {
  work: [
    'Focus on the rank, not the task.',
    'Your future self will thank you for this.',
    'Consistency is the key to selection.',
    'Break the Chakravyuh, one topic at a time.',
    'No shortcuts to a Govt Job. Just hard work.',
    'Every 25 mins brings you closer to Inspector post.',
    'The list is being prepared. Is your name on it?',
  ],
  short: [
    'Good session. Stand up and stretch.',
    'Drink some water. Relax your mind.',
    'Rest your eyes. You are doing great.',
    'A fresh mind retains more. Take these 5 mins.',
  ],
  long: [
    'Great cycle! Take a longer walk.',
    '15 minutes of peace before the next battle.',
    'Recharge. You are winning this marathon.',
  ]
};

function _getMsg(mode) {
  const arr = MESSAGES[mode];
  return arr[Math.floor(Date.now() / 60000) % arr.length];
}

export function render(months) {
  return `
<div class="view-focus">

  <div class="pomo-shell mode-${_mode}" id="pomo-shell">
    <div class="pomo-header-row">
      <span class="pomo-header-label" id="pomo-phase-label">${_mode === 'work' ? 'STUDY SESSION' : (_mode === 'short' ? 'SHORT BREAK' : 'LONG BREAK')}</span>
      <div class="pomo-dots" id="pomo-dots">
        <div class="pomo-dot" id="pdot-0"></div>
        <div class="pomo-dot" id="pdot-1"></div>
        <div class="pomo-dot" id="pdot-2"></div>
        <div class="pomo-dot" id="pdot-3"></div>
      </div>
    </div>

    <div class="pomo-ring-wrap">
      <div class="pomo-ambient" id="pomo-ambient"></div>
      <svg class="pomo-svg" viewBox="0 0 100 100">
        <circle class="pomo-track" cx="50" cy="50" r="45"/>
        <circle class="pomo-arc" id="pomo-arc"
                cx="50" cy="50" r="45"
                stroke-dasharray="${CIRC}"
                stroke-dashoffset="0"/>
        <text class="pomo-time-text" id="pomo-time-text"
              x="50" y="45">25:00</text>
        <text class="pomo-mode-text" id="pomo-mode-text"
              x="50" y="60">Study Session</text>
      </svg>
    </div>

    <p class="pomo-msg" id="pomo-msg">${_getMsg(_mode)}</p>

    <div class="pomo-dur-row" id="pomo-dur-row">
      <button class="pomo-dur-btn active" data-min="25">25 min</button>
      <button class="pomo-dur-btn" data-min="50">50 min</button>
      <button class="pomo-dur-btn" data-min="90">90 min</button>
    </div>

    <div class="pomo-controls">
      <button class="pomo-ctrl pomo-ctrl-side" id="pomo-reset" title="Reset (R)">
        <i data-lucide="rotate-ccw"></i>
      </button>
      <button class="pomo-ctrl pomo-ctrl-main" id="pomo-toggle" title="Start/Pause (Space)">
        <i data-lucide="play" id="pomo-play-icon"></i>
      </button>
      <button class="pomo-ctrl pomo-ctrl-side" id="pomo-skip" title="Skip to next phase (S)">
        <i data-lucide="skip-forward"></i>
      </button>
    </div>

    <div class="pomo-tabs">
      <button class="pomo-tab active" data-mode="work">Study</button>
      <button class="pomo-tab" data-mode="short">Short Break</button>
      <button class="pomo-tab" data-mode="long">Long Break</button>
    </div>

    <div class="pomo-stats-row">
      <div class="pomo-stat">
        <span class="pomo-stat-val" id="stat-sess">0</span>
        <span class="pomo-stat-lbl">sessions today</span>
      </div>
      <div class="pomo-stat-sep"></div>
      <div class="pomo-stat">
        <span class="pomo-stat-val" id="stat-mins">0</span>
        <span class="pomo-stat-lbl">min focused</span>
      </div>
      <div class="pomo-stat-sep"></div>
      <div class="pomo-stat">
        <span class="pomo-stat-val" id="stat-cycle">1/4</span>
        <span class="pomo-stat-lbl">in cycle</span>
      </div>
    </div>

    <div class="pomo-kbd">
      <kbd>Space</kbd> play/pause &nbsp;·&nbsp;
      <kbd>R</kbd> reset &nbsp;·&nbsp;
      <kbd>S</kbd> skip
    </div>
  </div>

  <div class="pomo-tasks">
    <div class="pomo-tasks-header">
      <h3 class="section-title">
        <i data-lucide="list-checks" style="width:16px;height:16px;margin-right:6px;vertical-align:-2px;"></i>
        Current Focus Tasks
      </h3>
      <a href="#planner" class="pomo-all-link">Full Planner →</a>
    </div>
    <div class="card card-sm" id="focus-task-list"></div>
  </div>

</div>
`;
}

export function mount(months) {
  const shell = document.getElementById('pomo-shell');

  function _syncUI() {
    const cfg = MODES[_mode];
    const m = Math.floor(_timeLeft / 60);
    const s = _timeLeft % 60;
    const timeText = document.getElementById('pomo-time-text');
    if (timeText) {
        timeText.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    }
    const progress = _timeLeft / _totalTime;
    const offset   = CIRC * (1 - progress);
    const arc      = document.getElementById('pomo-arc');
    if (arc) {
        arc.style.strokeDashoffset = offset;
        arc.style.stroke = cfg.color;
    }
    const modeText = document.getElementById('pomo-mode-text');
    if (modeText) modeText.textContent = cfg.label;
    if (shell) shell.className = `pomo-shell mode-${_mode}`;
    const labels = { work:'STUDY SESSION', short:'SHORT BREAK', long:'LONG BREAK' };
    const phaseLabel = document.getElementById('pomo-phase-label');
    if (phaseLabel) phaseLabel.textContent = labels[_mode];
    const ambient = document.getElementById('pomo-ambient');
    if (ambient) {
      ambient.classList.toggle('is-active', _running);
      ambient.classList.toggle('is-break', _mode !== 'work');
    }
    const icon = document.getElementById('pomo-play-icon');
    if (icon) icon.setAttribute('data-lucide', _running ? 'pause' : 'play');
    const mainBtn = document.getElementById('pomo-toggle');
    if (mainBtn) mainBtn.classList.toggle('break-mode', _mode !== 'work');

    for (let i = 0; i < 4; i++) {
      const dot = document.getElementById(`pdot-${i}`);
      if (!dot) continue;
      dot.className = 'pomo-dot';
      if (i < _cyclePos)  dot.classList.add('done');
      if (i === _cyclePos && _mode === 'work') dot.classList.add('active');
    }

    const ss = document.getElementById('stat-sess');
    const sm = document.getElementById('stat-mins');
    const sc = document.getElementById('stat-cycle');
    if (ss) ss.textContent = _sessToday;
    if (sm) sm.textContent = _focusMins;
    if (sc) sc.textContent = `${_cyclePos + 1}/4`;

    const durRow = document.getElementById('pomo-dur-row');
    if (durRow) durRow.classList.toggle('hidden', _mode !== 'work');

    if (_running) {
      const min = String(Math.floor(_timeLeft/60)).padStart(2,'0');
      const sec = String(_timeLeft%60).padStart(2,'0');
      document.title = `${min}:${sec} — SSC Chakravyuh`;
    } else {
      document.title = 'SSC Chakravyuh';
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function _tick() {
    if (!_running) return;
    const elapsed  = Math.floor((Date.now() - _startEpoch) / 1000);
    const newLeft  = Math.max(0, _totalTime - elapsed);
    if (newLeft !== _timeLeft) {
      _timeLeft = newLeft;
      _syncUI();
      if (_timeLeft === 0) { _onComplete(); return; }
    }
    _animId = requestAnimationFrame(_tick);
  }

  function _onComplete() {
    _running = false;
    cancelAnimationFrame(_animId);
    if (_mode === 'work') {
      _sessToday++;
      _focusMins += _workDur;
      _cyclePos = (_cyclePos + 1) % 4;
      const nextBreak = _cyclePos === 0 ? 'long' : 'short';
      showToast(`Session complete! Starting break.`, 'flame');
      setTimeout(() => _setMode(nextBreak), 1500);
    } else {
      showToast('Break over. Back to study!', 'target');
      setTimeout(() => _setMode('work'), 1500);
    }
    _syncUI();
  }

  function _toggle() {
    if (_running) {
      _running = false;
      _totalTime = _timeLeft;
      _startEpoch = null;
      cancelAnimationFrame(_animId);
    } else {
      _running = true;
      _startEpoch = Date.now();
      _animId = requestAnimationFrame(_tick);
    }
    _syncUI();
  }

  function _reset() {
    _running = false;
    _startEpoch = null;
    cancelAnimationFrame(_animId);
    _timeLeft = _modeDuration(_mode);
    _totalTime = _timeLeft;
    document.title = 'SSC Chakravyuh';
    _syncUI();
  }

  function _skip() {
    _running = false;
    _startEpoch = null;
    cancelAnimationFrame(_animId);
    if (_mode === 'work') {
      _cyclePos = (_cyclePos + 1) % 4;
      _setMode(_cyclePos === 0 ? 'long' : 'short');
    } else {
      _setMode('work');
    }
  }

  function _setMode(mode) {
    _mode = mode;
    _running = false;
    _timeLeft = _modeDuration(mode);
    _totalTime = _timeLeft;
    _syncUI();
  }

  document.getElementById('pomo-toggle')?.addEventListener('click', _toggle);
  document.getElementById('pomo-reset')?.addEventListener('click',  _reset);
  document.getElementById('pomo-skip')?.addEventListener('click',   _skip);

  document.querySelectorAll('.pomo-tab').forEach(btn => {
    btn.addEventListener('click', () => _setMode(btn.dataset.mode));
  });

  document.querySelectorAll('.pomo-dur-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _workDur = parseInt(btn.dataset.min);
      if (_mode === 'work') _reset();
    });
  });

  const _onKey = (e) => {
    if (['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); _toggle(); }
    if (e.key === 'r' || e.key === 'R') _reset();
    if (e.key === 's' || e.key === 'S') _skip();
  };
  document.addEventListener('keydown', _onKey);

  window.addEventListener('hashchange', () => {
    document.removeEventListener('keydown', _onKey);
    document.title = 'SSC Chakravyuh';
  }, { once: true });

  const taskListEl = document.getElementById('focus-task-list');
  if (taskListEl) {
    const tasks = getTodayTasks(months, 4);
    taskListEl.innerHTML = tasks.length ? tasks.map(t => {
      const done = !!getState().checked[t.id];
      return `
        <div class="task-row focus-task${done ? ' task-done' : ''}" data-id="${t.id}" data-xp="${t.task.xp || 10}" style="${done ? 'opacity:0.45' : ''}">
          <div class="task-check${done ? ' done' : ''}" id="fchk-${t.id}">
            ${done ? '<i data-lucide="check" style="width:13px;height:13px;"></i>' : ''}
          </div>
          <div class="task-info" style="flex:1;min-width:0;">
            <div class="task-name${done ? ' done' : ''}" id="fnm-${t.id}">${t.task.t}</div>
            <div class="task-sub">${t.monthTitle} <span class="skill-badge skill-${t.skill}">${t.skill}</span></div>
          </div>
          <div class="task-xp">+${t.task.xp || 10} XP</div>
        </div>`;
    }).join('') : '<div class="empty-state">No focus tasks. Check Planner.</div>';

    document.querySelectorAll('.focus-task').forEach(row => {
      row.addEventListener('click', () => {
        const id = row.dataset.id;
        const xpv = parseInt(row.dataset.xp) || 10;
        toggleTask(id, xpv);
        showXPFloat(row, xpv);
        checkBadges(months);
        window._router.navigate('focus');
      });
    });
  }

  _syncUI();
}
