// js/app.js — Application Entry Point for SSC Chakravyuh

import { initStore, getState } from './store.js';
import { ROADMAP_DATA } from './data.js';
import { initRouter } from './router.js';

// Views
import * as DashboardView from './views/dashboard.js';
import * as PlannerView from './views/planner.js';
import * as AnalyticsView from './views/analytics.js';
import * as FocusView from './views/focus.js';
import * as HeatmapView from './views/heatmap.js';
import * as MocktestView from './views/mocktest.js';
import * as SettingsView from './views/settings.js';

const routes = {
  'dashboard': DashboardView,
  'planner':   PlannerView,
  'analytics': AnalyticsView,
  'focus':     FocusView,
  'heatmap':   HeatmapView,
  'mocktest':  MocktestView,
  'settings':  SettingsView
};

function init() {
  initStore();
  const state = getState();
  document.documentElement.setAttribute('data-theme', state.theme);
  initRouter(routes, ROADMAP_DATA);
  updateHeader(state);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('Service Worker Registered'))
      .catch(err => console.error('SW Registration Failed', err));
  }
}

function updateHeader(state) {
  const lvlEls = document.querySelectorAll('#hdr-lvl, #sidebar-lvl');
  const xpEls = document.querySelectorAll('#hdr-xp, #sidebar-xp');
  lvlEls.forEach(el => el.textContent = state.level);
  xpEls.forEach(el => el.textContent = state.xp.toLocaleString());
}

// Global update hooks
['store:change', 'store:task-complete', 'store:task-uncomplete'].forEach(ev => {
  window.addEventListener(ev, () => updateHeader(getState()));
});

// Level Up Celebration
window.addEventListener('store:level-up', (e) => {
  const { level, title } = e.detail;
  import('./gamification.js').then(m => {
    m.launchConfetti();
    window._openModal(`
      <div class="modal text-center" style="padding:var(--s10);">
        <div style="font-size:64px; margin-bottom:var(--s4);">🎉</div>
        <div class="modal-title" style="font-size:28px; margin-bottom:var(--s2);">Rank Up!</div>
        <div style="font-size:18px; color:var(--primary); font-weight:800; text-transform:uppercase; letter-spacing:2px; margin-bottom:var(--s6);">
          NEW RANK: ${title}
        </div>
        <p style="color:var(--tx-2); line-height:1.6; margin-bottom:var(--s8);">
          Congratulations Samar! You've reached <b>Level ${level}</b>. Your mastery of the SSC syllabus is deepening.
        </p>
        <button class="btn btn-primary" onclick="window._closeModal()" style="width:100%; justify-content:center;">Continue Study</button>
      </div>
    `);
  });
});

// Badge Notification
window.addEventListener('store:badge', (e) => {
  const { id } = e.detail;
  import('./gamification.js').then(m => {
    const badge = m.getBadgeById(id);
    if (badge) {
      m.showToast(`New Badge: ${badge.name}`, badge.icon);
    }
  });
});

// PWA Install Logic
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  window.dispatchEvent(new CustomEvent('pwa:install-available'));
});

window._getPwaPrompt = () => deferredPrompt;
window._clearPwaPrompt = () => { deferredPrompt = null; };

document.addEventListener('DOMContentLoaded', init);

// Global Modal System
window._openModal = (html) => {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'active-modal';
  overlay.innerHTML = html;
  document.body.appendChild(overlay);
  
  overlay.addEventListener('click', (e) => { if (e.target === overlay) window._closeModal(); });
  
  const escHandler = (e) => {
    if (e.key === 'Escape') {
      window._closeModal();
      document.removeEventListener('keydown', escHandler);
    }
  };
  document.addEventListener('keydown', escHandler);

  setTimeout(() => {
    const firstInput = overlay.querySelector('input:not([type="hidden"]), select, textarea');
    if (firstInput) firstInput.focus();
  }, 100);

  if (window.lucide) window.lucide.createIcons();
};

window._closeModal = () => {
  document.getElementById('active-modal')?.remove();
};
