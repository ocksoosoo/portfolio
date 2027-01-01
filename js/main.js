// main.js: 각 JS 파일의 초기화 함수 관리
import { initHeader } from './header.js';
import { initHero } from './hero.js';
import { initIntro } from './intro.js';
import { initProfile } from './profile.js';
import { initWorks } from './works.js';
import { initLab } from './lab.js';
import { initContact } from './contact.js';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Draggable, SplitText );

function init() {
    initHero();
    initHeader();
    initIntro();
    initProfile();
    initLab();
    initWorks();
    initContact();
}

// app start
init();