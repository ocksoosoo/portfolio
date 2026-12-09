const headerSection = document.querySelector("header");
const nav = document.querySelector("header > nav")
const navLinks = document.querySelectorAll("header a");

let isNavigating = false;
let navLine = null;
// 현재 실행 중인 Timeline
let navTimeline = null;
// 현재 이동 중인 목적지 메뉴
let navigatingLink = null;

const isDesktop = window.matchMedia("(min-width: 1024px)");

// createNavLine: 메뉴 연결선 생성
function createNavLine() {
    const navLine = document.createElement("span");
    navLine.classList.add("nav__line");
    navLine.setAttribute("aria-hidden", "true");
    nav.appendChild(navLine);

    return navLine;
}

// getNavNodePoisition: 노드의 상대 좌표 계산
function getNavNodePosition(link) {
    const node = link.querySelector(".nav__node");
    const nodeRect = node.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect()
    const centerX = nodeRect.left + nodeRect.width / 2;
    const centerY = nodeRect.top + nodeRect.height / 2

    const relativeX = centerX - navRect.left;
    const relativeY = centerY - navRect.top;

    return { relativeX, relativeY };
}

// getNavLineInfo: 연결선의 시작점과 길이 계산
function getNavLineInfo(targetLink) {
    // 현재 활성화된 메뉴 가져오기
    const activeLink = nav.querySelector("a.is-active");
    // 출발 노드와 도착 노드
    const start = getNavNodePosition(activeLink);
    const end = getNavNodePosition(targetLink);
    // 출발 노드와 도착 노드의 좌표 계산
    const startX = start.relativeX;
    const endX = end.relativeX;
    // 연결선의 길이와 왼쪽 좌표
    const width = Math.abs(startX - endX);
    const left = Math.min(startX, endX);
    const top = start.relativeY;
    const origin = startX < endX ? "left center" : "right center"; 

    return { startX, endX, width, left, top, origin };
}

function setNavLine(targetLink) {
    const lineInfo = getNavLineInfo(targetLink);
    // 연결선 초기 상태 설정
    gsap.set(navLine, {
        left: lineInfo.left,
        top: lineInfo.top,
        width: lineInfo.width,
        transformOrigin: lineInfo.origin,
        scaleX: 0,
        opacity: 1,
        yPercent: -50,
    });
}

// setActiveNav: 메뉴 활성화
function setActiveNav(activeLink) {
    // 1. 모든 메뉴의 is-active 클래스 제거
    navLinks.forEach((link) => {
        link.classList.remove("is-active");
        
    });
    // 2. 전달받은 메뉴에 is-active 클래스 추가
    activeLink.classList.add("is-active");
}

// initNavScrollTrigger: 현재 섹션 감지
function initNavScrollTrigger() {
    // 1. href 속성 값 가져오기
    navLinks.forEach((link, index) => {
        const href = link.getAttribute("href");
        // 2. href에 대응하는 섹션 탐색
        const section = document.querySelector(href);
        // 현재 섹션을 감지하는 ScrollTrigger 등록
        ScrollTrigger.create({
            trigger: section,
            start: "top 30%",
            onEnter: () => {
                if(!isNavigating) {
                    setActiveNav(link);
                }
            },
            onLeaveBack: () => {
                // 인덱스 번호로 이전 섹션을 감지, Home일 때에는 이전 인덱스가 없으므로 조건문을 추가함
                if(index > 0 && !isNavigating) {
                    setActiveNav(navLinks[index - 1]);
                }
            }
        })
    });
}

// finishNavigation: 이동 완료 처리 함수. 정상적으로 이동을 완료했을 때와 화면 크기가 변경됐을 때 사용할 함수
function finishNavigation(link) {
    setActiveNav(link);

    gsap.set(navLine, {
        opacity: 0,
        scaleX: 0,
    });

    isNavigating = false;
    navTimeline = null;
    navigatingLink = null;
}

// initNavClick: 메뉴 클릭 시 해당 섹션으로 부드럽게 이동
function initNavClick() {
    navLinks.forEach((link) => {
        link.addEventListener("click", (e) => {
            // 기본 앵커 이동 방지
            e.preventDefault();
            // 타임라인 애니메이션을 중단
            if(navTimeline) {
                navTimeline.kill();
            }

            // href 속성값 가져오기
            const href = link.getAttribute("href");
            isNavigating = true;
            navigatingLink = link;

            // desktop에서만 연결선 활성화
            if(isDesktop.matches) {
                setNavLine(link);
            } else {
                gsap.set(navLine, {
                    opacity: 0,
                    scaleX: 0,
                });
            }

            // timeline으로 연결선 펼치기 + 스크롤 이동 동시 진행, 완료 상태 저장
            navTimeline = gsap.timeline({
                onComplete: () => {
                    finishNavigation(link);
                }
            });

            // 선 연결
            if(isDesktop.matches) {
                navTimeline.to(navLine, {
                    scaleX: 1,
                    duration: 1.15,
                    ease: "power2.inOut",
                }, 0);
            }

            // 스크롤 이동
            navTimeline.to(window, {
                scrollTo: {
                    y: href,
                    offsetY: headerSection.offsetHeight,
                },
                duration: 1,
                ease: "power2.inOut",
            }, 0);
        });
    });
}

export function initHeader() {
    initNavScrollTrigger();
    initNavClick();
    navLine = createNavLine();
}