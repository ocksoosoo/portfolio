// main.js: 각 JS 파일의 초기화 함수 관리
import { initHeader } from './header.js';
import { initHero } from './hero.js';
import { initIntro } from './intro.js';
import { initContact } from './contact.js';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Draggable, SplitText );

function init() {
    initHero();
    initHeader();
    initIntro();
    initContact();
}

// app start
init();