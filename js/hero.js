import { fadeInUp } from "./common.js";

// Hero DOM 요소
const heroTop = document.querySelector(".hero__top");
const heroTitle = document.querySelector(".hero__main > h1");
const heroKeywords = document.querySelectorAll(".hero__keyword");
const heroMain = document.querySelector(".hero__main");

const desktopMediaQuery = window.matchMedia("(min-width: 1024px)");

let isDragging = false;
let isTransitioning = false;
let heroEntranceTl;

// 키워드별 재생 중인 Tween과 이동 속도 저장
const animationMap = new Map();
const speedMap = new Map();

// getFloatingBounds: 왼쪽 이탈과 오른쪽 재등장에 필요한 x 좌표 계산
function getFloatingBounds(keyword) {
    const containerRect = heroMain.getBoundingClientRect();
    const keywordRect = keyword.getBoundingClientRect();

    const currentX = gsap.getProperty(keyword, "x");

    const endX = currentX + (containerRect.left - keywordRect.right);
    const startX = currentX + (containerRect.right - keywordRect.left);

    return { currentX, endX, startX };
}

// floatingKeyword: 개별 키워드 플로팅 동작 및 반복 제어
function floatingKeyword(keyword, speed) {
    if (isTransitioning) return;

    const { currentX, endX, startX } = getFloatingBounds(keyword);

    // 최초 이동과 오른쪽 재등장 이후의 반복 이동 시간을 각각 계산
    const moveDistance = Math.abs(endX - currentX);
    const moveDuration = moveDistance / speed;
    const repeatDistance = Math.abs(endX - startX);
    const repeatDuration = repeatDistance / speed;

    const firstTween = gsap.to(keyword, {
        x: endX,
        duration: moveDuration,
        ease: "none",
        onComplete: () => {
            // 오른쪽 경계로 옮긴 뒤 반복 이동 시작
            gsap.set(keyword, {
                x: startX,
            });

            const repeatTween = gsap.to(keyword, {
                x: endX,
                duration: repeatDuration,
                ease: "none",
                delay: 0.7,
                repeat: -1,
                repeatDelay: 0.7,
            });

            animationMap.set(keyword, repeatTween);
        },
    });
    animationMap.set(keyword, firstTween);
}

// initFloatingAnimation: 전체 키워드의 플로팅 애니메이션 초기화
function initFloatingAnimation() {
    if (isTransitioning) return;
    if (!desktopMediaQuery.matches) {
        return;
    }

    const speeds = [95, 80, 85, 100, 95, 80];

    heroKeywords.forEach((keyword, index) => {
        speedMap.set(keyword, speeds[index]);
        floatingKeyword(keyword, speeds[index]);
    });
}

// handleKeywordHover: 호버 상태에 따라 키워드 Tween 일시 정지 또는 재개
function handleKeywordHover(event) {
    if (isTransitioning) return;

    const keyword = event.currentTarget;
    const animation = animationMap.get(keyword);

    if (!animation || !desktopMediaQuery.matches || isDragging) {
        return;
    }

    if (event.type === "mouseenter") {
        animation.pause();
    } else if (event.type === "mouseleave") {
        animation.resume();
    }
}

// initKeywordDrag: 키워드 드래그 동작 등록 및 관리
function initKeywordDrag() {
    if (!desktopMediaQuery.matches) {
        return;
    }

    Draggable.create(heroKeywords, {
        type: "x, y",
        bounds: heroMain,
        onDragStart: function () {
            isDragging = true;

            const keyword = this.target;
            keyword.classList.add("is-dragging");

            const animation = animationMap.get(keyword);

            // 드래그가 끝난 위치에서 이동을 다시 계산할 수 있도록 기존 Tween 제거
            if (animation) {
                animation.kill();
                animationMap.delete(keyword);
            }
        },
        onDragEnd: function () {
            isDragging = false;

            const keyword = this.target;
            keyword.classList.remove("is-dragging");

            const speed = speedMap.get(keyword);

            floatingKeyword(keyword, speed);

            // 포인터가 키워드 위에 있으면 새 Tween도 일시 정지
            if (keyword.matches(":hover")) {
                const animation = animationMap.get(keyword);
                animation.pause();
            }
        },
    });
}

// initHeroAnimation: 상단 문구, 제목, 키워드 순서로 등장 효과 재생
function initHeroAnimation() {
    heroEntranceTl = gsap.timeline({
        onComplete: initFloatingAnimation,
    });

    heroEntranceTl.add(fadeInUp(heroTop));
    heroEntranceTl.add(fadeInUp(heroTitle));
    heroEntranceTl.add(fadeInUp(heroKeywords, {
        duration: 0.6,
        stagger: 0.1,
    }));
}

// pauseFloatingAnimation: 플로팅 애니메이션 중단. intro.js로 export
export function pauseFloatingAnimation() {
    isTransitioning = true;

    if (heroEntranceTl && heroEntranceTl.progress() < 1) {
        heroEntranceTl.progress(1); // 타임라인을 완료 지점으로 즉시 이동
    }

    heroMain.classList.add("is-transitioning");

    animationMap.forEach((animation) => {
        animation.pause();
    });

    heroKeywords.forEach((keyword) => {
        Draggable.get(keyword)?.disable();
    });
}

export function resumeFloatingAnimation() {
    isTransitioning = false;
    heroMain.classList.remove("is-transitioning");

    if (animationMap.size === 0) {
        initFloatingAnimation();
    } else {
        animationMap.forEach((animation) => {
            animation.resume();
    });

    heroKeywords.forEach((keyword) => {
        Draggable.get(keyword)?.enable();
    })};
}

export function initHero() {
    initHeroAnimation();
    heroKeywords.forEach((keyword) => {
        keyword.addEventListener("mouseenter", handleKeywordHover);
        keyword.addEventListener("mouseleave", handleKeywordHover);
    });
    initKeywordDrag();
}