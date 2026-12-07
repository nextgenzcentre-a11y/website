import {mountNexo} from './nexo-perch.js';

const main = document.querySelector('main.nz-home');
const bird = document.getElementById('public-nexo-mascot');
const toggle = document.getElementById('public-nexo-switch');
if (main && bird && toggle) {
  const controller = new AbortController();
  mountNexo(main, bird, toggle, controller.signal);
}
