// main.js: 각 JS 파일의 초기화 함수 관리
import { initContact } from './contact.js';
import { initHeader } from './header.js';
import { initHero } from './hero.js';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Draggable);

function init() {
    initHero();
    initHeader();
    initContact();
}

// app start
init();