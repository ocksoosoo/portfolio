import { fadeInUp } from "./common.js";

// DOM
const heroTop = document.querySelector(".hero__top");
const heroTypo = document.querySelector(".hero__main > h1");
const heroKeywords = document.querySelectorAll(".hero__keyword");
const container = document.querySelector(".hero__main");

const isDesktop = window.matchMedia("(min-width: 1024px)");

let isDragging = false;

// 애니메이션 인스턴스 저장을 위한 map 객체 생성
const animationMap = new Map();
// speed map 객체 생성
const speedMap = new Map();

// getFloatingBounds: 왼쪽 이탈 및 오른쪽 재등장에 필요한 x 이동거리 계산
function getFloatingBounds(keyword) {
    const containerRect = container.getBoundingClientRect();
    const keywordRect = keyword.getBoundingClientRect();

    const currentX = gsap.getProperty(keyword, "x");

    const endX = currentX + (containerRect.left - keywordRect.right);
    const startX = currentX + (containerRect.right - keywordRect.left);

    return { currentX, endX, startX };
}

// floatingKeyword: 개별 키워드 플로팅 동작 및 반복 제어
function floatingKeyword(keyword, speed) {
    // 이동 거리
    const keywordBounds = getFloatingBounds(keyword);
    // 최초 이동 거리
    const moveDistance = Math.abs(keywordBounds.endX - keywordBounds.currentX);
    const moveDuration = moveDistance / speed;
    // 재등장 이후의 이동 거리(오른쪽)
    const repeatDistance = Math.abs(keywordBounds.endX - keywordBounds.startX);
    const repeatDuration = repeatDistance / speed;

    const firstTween = gsap.to(keyword, {
        x: keywordBounds.endX,
        duration: moveDuration,
        ease: "none",
        onComplete: () => {
            // 오른쪽 재배치
            gsap.set(keyword, {
                x: keywordBounds.startX,
            });

            // 재등장 및 무한 반복
            const repeatTween = gsap.to(keyword, {
                x: keywordBounds.endX,
                duration: repeatDuration,
                ease: "none",
                delay: 0.8,
                repeat: -1,
                repeatDelay: 0.7,
            });

            animationMap.set(keyword, repeatTween);
        }
    })
    animationMap.set(keyword, firstTween);
};

// initFloatingAnimation: 전체 키워드의 플로팅 애니메이션 초기화
function initFloatingAnimation() {
    if(!isDesktop.matches) return;

    const speeds = [95, 80, 85, 100, 95, 80];

    heroKeywords.forEach((keyword, index) => {
        speedMap.set(keyword, speeds[index]);
        floatingKeyword(keyword, speeds[index]);
    });
}


// handleKeywordHover: 부유 중인 키워드들의 동작을 일시정지/재개
function handleKeywordHover(event) {
    const keyword = event.currentTarget; // 이벤트가 발생한 키워드(DOM)를 바로 반환
    const animation = animationMap.get(keyword); // 해당 키워드의 Tween 가져오기

    // animation(Tween)이 없거나 desktop 실행 조건이 아니거나, 드래그 진행 중일 때 조기 반환
    if(!animation || !isDesktop.matches || isDragging) return;

    if(event.type === "mouseenter") {
        animation.pause();
    } else if(event.type === "mouseleave") {
        animation.resume();
    } 
}


// initKeywordDrag: 키워드 드래그 동작 등록 및 관리
function initKeywordDrag() {
    if(!isDesktop.matches) return;
     
    Draggable.create(heroKeywords, {
        type: "x, y",
        bounds: container,
        onDragStart: function() {
            isDragging = true;

            const keyword = this.target; // 개별 키워드를 가져옴
            keyword.classList.add("is-dragging");

            const animation = animationMap.get(keyword);

            // 기존 Tween을 제거하고 다시 계산해야함
            if(animation) {
                animation.kill();
                animationMap.delete(keyword);
            }
        },
        onDragEnd: function() { 
            isDragging = false;

            const keyword = this.target;
            keyword.classList.remove("is-dragging");

            const speed = speedMap.get(keyword);

            floatingKeyword(keyword, speed);

            // 키워드 호버 상태라면 새 Tween도 일시정지 상태여야함
            if(keyword.matches(":hover")) {
                const animation = animationMap.get(keyword);
                animation.pause();
            }
        },
    });
}

// initHeroAnimation: fadeInUp 전환 효과
function initHeroAnimation() {
    const tl = gsap.timeline({
        onComplete: initFloatingAnimation,
    });

    tl.add(fadeInUp(heroTop));
    tl.add(fadeInUp(heroTypo));
    tl.add(fadeInUp(heroKeywords, {
        duration: 0.6,
        stagger: 0.1,
    }));
}

export function initHero() {
    initHeroAnimation();
    heroKeywords.forEach((keyword) => {
        keyword.addEventListener("mouseenter", handleKeywordHover);
        keyword.addEventListener("mouseleave", handleKeywordHover);
    });
    initKeywordDrag();
}