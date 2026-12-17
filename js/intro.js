// Import
import { pauseFloatingAnimation, resumeFloatingAnimation } from "./hero.js";
import { fadeInUp } from "./common.js";
// DOM
const header = document.querySelector("header");
const introStage = document.querySelector(".intro-stage");
const introSection = document.querySelector("#intro");
const heroMain = document.querySelector(".hero__main");
const heroTitle = document.querySelector(".hero__main > h1");
const keywordGroup = document.querySelector(".hero__keywords");
const heroKeywords = document.querySelectorAll(".hero__keyword");
const introTrack = document.querySelector(".intro-track");
const introTitle = document.querySelector(".intro__contents > h3");
const introImage = document.querySelector(".intro__image");
const introRole = document.querySelector(".intro__contents > span");
const introParagraphs = document.querySelectorAll(".intro__contents > p");

const desktopMediaQuery = window.matchMedia("(min-width: 1024px)");

// getKeywordAligmentData: 플로팅 중단된 시점에서 키워드 정렬에 필요한 데이터 계산
function getKeywordAligmentData() {
    const gap = 16;
    const titleGap = 64;

    const mainRect = heroMain.getBoundingClientRect();
    const titleRect = heroTitle.getBoundingClientRect();
    // 키워드 6개 전체 너비
    let totalWidth = 0;
    heroKeywords.forEach((keyword) => {
        totalWidth += keyword.getBoundingClientRect().width;
    });
    totalWidth += gap * (heroKeywords.length - 1);

    // 첫 번째 키워드의 목표 X 좌표(중앙 정렬)
    const startX = mainRect.left + (mainRect.width - totalWidth) / 2;
    // 타이틀 하단을 기준으로 한 목표 Y 좌표
    const startY = titleRect.bottom + titleGap;

    // 각 키워드의 실제 이동 거리
    let targetX = startX;

    // 반환할 데이터 배열
    const alignmentData = [];

    heroKeywords.forEach((keyword) => {
        const keywordRect = keyword.getBoundingClientRect();
        // 이동 거리(목표 위치 - 현재 위치)
        const deltaX = targetX - keywordRect.left;
        const deltaY = startY - keywordRect.top;
        // 다음 키워드의 목표 위치
        targetX += keywordRect.width + gap;
        // 기존 GSAP의 좌표
        const currentX = gsap.getProperty(keyword, "x");
        const currentY = gsap.getProperty(keyword, "y");
        // 최종 GSAP 좌표
        const finalX = currentX + deltaX;
        const finalY = currentY + deltaY;

        alignmentData.push({
            keyword,
            x: finalX,
            y: finalY,
        });
    });

    return alignmentData;
}

// addKeywordTransition: 플로팅 중단 및 키워드 정렬·대기·퇴장 등록
function addKeywordTransition(tl) {
    pauseFloatingAnimation();

    const alignmentData = getKeywordAligmentData();

    const titleRect = heroTitle.getBoundingClientRect();
    const groupRect = keywordGroup.getBoundingClientRect();

    const clipTop = titleRect.top - groupRect.top;

    const exitDistance = titleRect.height + 64 + heroKeywords[0].getBoundingClientRect().height + 16;

    tl.to(heroKeywords, {
        x: (index) => alignmentData[index].x,
        y: (index) => alignmentData[index].y,
        duration: 1,
        ease: "power2.inOut",
    });

    tl.to({}, { duration: 0.5 });

    tl.set(keywordGroup, {
        clipPath: `inset(${clipTop}px 0 0 0)`,
    });

    tl.to(heroKeywords, {
        y: `-=${exitDistance}`,
        filter: "blur(4px)",
        autoAlpha: 0,
        duration: 1.2,
        ease: "power2.inOut",
    });
}

// addHeroTransition: HERO 타이틀 이동 및 동시 배경색 전환 등록
function addHeroTransition(tl) {
    const moveDistance = introSection.offsetTop - 200; // 요소의 offsetParent 상단을 기준으로 자신의 상단까지의 거리를 px 단위로 반환

    // HERO 타이틀 하향 이동
    tl.to(heroTitle, {
        y: moveDistance + 200,
        duration: 2,
        ease: "power2.inOut",
    }, "-=0.6");

    // 화면 이동
    tl.to(introTrack, {
        y: -moveDistance,
        duration: 2,
        ease: "power2.inOut",
    }, "<");

    tl.to(heroTitle, {
        filter: "blur(10px)",
        opacity: 0.8,
        duration: 1.5,
        ease: "power2.inOut",
    }, "-=1.5");

    

    // intro 배경 진입 시 herotitle 숨김
    tl.set(heroTitle, {
        autoAlpha: 0,
    });
}

function addIntroEntrance(tl) {
    const split = SplitText.create(introTitle, {
        type: "chars",
    });

    gsap.set(split.chars, {
        opacity: 0,
        y: 50,
    });

    gsap.set(introTitle, { opacity: 1});

    tl.add(fadeInUp(introImage, {
        y: 50,
        duration: 0.8,
    }));

    tl.add(fadeInUp(introRole, {
        y: 50,
        duration: 0.8,
    }));

    tl.to(split.chars, {
        y: 0,
        opacity: 1,
        stagger: 0.03,
        duration: 0.8,
        ease: "power2.out",
    });

    tl.add(fadeInUp(introParagraphs, {
        y: 50,
        duration: 0.8,
        stagger: 0.15,
    }));

    tl.to({}, { duration: 0.4 });
}

// initIntroTransition: 타임라인 생성 및 ScrollTrigger 진행률 연동
function initIntroTransition() {
    gsap.set(introTitle, { opacity: 0});
    const tl = gsap.timeline({ 
        paused: true, // 자동재생 방지
        onReverseComplete() {
            tl.clear();

            gsap.set([introImage, introRole, ...introParagraphs], {
                y: 0,
                opacity: 1,
            });

            isPrepared = false;
            resumeFloatingAnimation();
        }, // onReversedComplete: 타임라임이 역재생되어 시작 지점에 도달했을 때 실행되는 콜백
    }); 

    let isPrepared = false; // 첫 스크롤에서만 좌표 계산 및 전환 등록
    // ScrollTrigger 독립 생성
    ScrollTrigger.create({
        trigger: introStage,
        pin: true,
        start: "top -200px",
        end: "+=3000",
        markers: true,

        // 스크롤 진행률에 따른 타임라인 및 헤더 상태 갱신
        onUpdate({ progress }) {
            if (!isPrepared) {
                if (progress <= 0) return;

                addKeywordTransition(tl);
                addHeroTransition(tl);
                addIntroEntrance(tl);
                isPrepared = true;
            }

            // 스크롤 진행률에 맞춘 타임라인 재생 위치 보간
            if (progress === 1) {
                gsap.killTweensOf(tl);
                tl.progress(1);
            } else {
                gsap.to(tl, {
                    progress,
                    duration: 0.8,
                    ease: "power2.out",
                    overwrite: true,
                });

            header.classList.toggle("is-visible", progress >= 0.9);
        };
    }});
}

// initIntro: 데스크톱 INTRO 전환 초기화
export function initIntro() {
    if (desktopMediaQuery.matches) {
        initIntroTransition();
    }
}
