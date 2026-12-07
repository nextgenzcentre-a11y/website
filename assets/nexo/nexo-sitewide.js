import {mountNexo} from './nexo-perch.js?v=sitewide1';

const privateRoute = /(?:^|\/)(?:admin|portal-app|student|agent|studentportal|agentportal|registerasstudent|registerasagent|login|account|dashboard|checkout|cart|payment)(?:\/|\.html|$)/i;
const lang = document.documentElement.lang.toLowerCase().split('-')[0];
const labels = {en:'Nexo motion',ar:'حركة نيكسو',zh:'Nexo 动画',fr:'Animation de Nexo',ms:'Gerakan Nexo'};
const root = document.getElementById('root');
let bird, toggle, current, controller, frame = 0;
const canMount = () => !privateRoute.test(location.pathname) &&
  new URLSearchParams(location.search).get('open') !== 'admin';

function surface() {
  const app = root?.querySelector('.ng-market');
  // The English app swaps public sections without reloading the document.
  return app?.querySelector('main, [class^="ng-route-"]') ||
    document.querySelector('main, [role="main"], #main-content') || document.body;
}

function remount() {
  frame = 0;
  if (!canMount()) {
    controller?.abort();
    current = null;
    return;
  }
  const next = surface();
  if (current === next) return;
  controller?.abort();
  current = next;
  controller = new AbortController();
  mountNexo(next, bird, toggle, controller.signal);
}

function refresh() {
  if (!frame) frame = requestAnimationFrame(remount);
}

if (canMount() && !document.querySelector('[data-nexo-roamer]')) {
  bird = document.createElement('div');
  bird.className = 'nexo-mascot';
  bird.dataset.nexoRoamer = '';
  bird.setAttribute('aria-hidden','true');
  bird.hidden = true;
  // This is fixed, local artwork; no user-supplied markup goes into the overlay.
  bird.innerHTML = `<svg class="nexo-shape" viewBox="0 0 100 82" focusable="false">
    <path fill="#0F1F38" stroke="#C5A059" stroke-width="1.4" d="M46 46c-12 1-25 8-32 16 8 2 16 1 23-1-5 4-7 7-8 11 14-1 29-9 36-21z"/>
    <path fill="#0F1F38" d="M40 54c-2-12 8-23 21-22 12 0 17 10 12 20-4 10-17 14-27 11-4-2-6-5-6-9z"/>
    <g class="nexo-head"><image href="/assets/nexo/nexo.webp" x="30" y="-7" width="74" height="74"/></g>
    <g class="nexo-flap">
      <path fill="#0F1F38" stroke="#C5A059" stroke-width="1.5" stroke-linejoin="round" d="M57 48c-11-14-20-20-38-22 2 6 6 11 10 15l-8-2c3 7 9 12 16 15l-7 1c9 8 21 10 30 2z"/>
      <path fill="none" stroke="#C5A059" stroke-width="1.5" stroke-linecap="round" d="M31 36c8 2 17 9 21 15"/>
    </g></svg>`;
  toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nexo-switch nexo-sitewide-switch';
  toggle.textContent = labels[lang] || labels.en;
  toggle.hidden = true;
  document.body.append(bird, toggle);
  remount();
  if (root) new MutationObserver(refresh).observe(root,{childList:true,subtree:true});
  addEventListener('hashchange',refresh);
  addEventListener('pageshow',refresh);
}
