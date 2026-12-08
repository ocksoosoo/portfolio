// main.js: 각 JS 파일의 초기화 함수 관리

import { initContact } from './contact.js';

gsap.registerPlugin(ScrollTrigger);

function init() {
    initContact();
}

// app start
init();