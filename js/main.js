// main.js: 각 JS 파일의 초기화 함수 관리
import { initContact } from './contact.js';
import { initHeader } from './header.js';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

function init() {
    initContact();
    initHeader();
}

// app start
init();