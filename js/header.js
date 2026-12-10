const headerSection = document.querySelector("header");
const nav = document.querySelector("header > nav");
const navLinks = document.querySelectorAll("header a");

const body = document.querySelector("body");
const toggleMenuBtn = document.querySelector(".nav__toggle");
const toggleMenu = document.querySelector(".nav__toggle > span");

let isNavigating = false;
let navLine = null;

// 현재 실행 중인 Timeline
let navTimeline = null;
let navigatingLink = null;

// media query
const navLineMediaQuery = window.matchMedia("(min-width: 768px)");


function setScrollLock(isOpen) {
    if(isOpen) {
        body.classList.add("is-scroll-locked");
    } else {
        body.classList.remove("is-scroll-locked");
    }
}

// closeMobileMenu: 상태 상관 없이 메뉴를 닫음
function closeMobileMenu() {
    toggleMenuBtn.setAttribute("aria-expanded", false);
    setScrollLock(false);
}

function toggleMobileMenu() {
    const wasOpen = toggleMenuBtn.getAttribute("aria-expanded") === "true";

    if(wasOpen) {
        closeMobileMenu();
    } else {
        toggleMenuBtn.setAttribute("aria-expanded", !wasOpen);
        setScrollLock(true);
    }

    console.log(wasOpen);
}

function initMobileMenu() {
    toggleMenuBtn.addEventListener("click", toggleMobileMenu);

    document.addEventListener("click", (e) => {
        const wasOpen = toggleMenuBtn.getAttribute("aria-expanded") === "true";
        if(wasOpen && !headerSection.contains(e.target)) {
            closeMobileMenu();
        }
    });

    navLineMediaQuery.addEventListener("change", (e) => {
        if(e.matches) {
            closeMobileMenu();
        }
    });
}

// === Navigation State ===
// setActiveNav: 메뉴 활성화
function setActiveNav(activeLink) {
    // 모든 메뉴의 is-active 클래스 제거
    navLinks.forEach((link) => {
        link.classList.remove("is-active");
    });
    // 전달받은 메뉴에 is-active 클래스 추가
    activeLink.classList.add("is-active");

    // 모바일 드롭다운 메뉴명 동기화
    toggleMenu.textContent = activeLink.textContent.trim();
}

// === Navigation Line ===
// createNavLine: 메뉴 연결선(동적 요소) 생성
function createNavLine() {
    const line = document.createElement("span");
    line.classList.add("nav__line");
    line.setAttribute("aria-hidden", "true");
    nav.appendChild(line);

    return line;
}

// getNavNodePoisition: 노드의 상대 좌표 계산
function getNavNodePosition(link) {
    const node = link.querySelector(".nav__node");
    const nodeRect = node.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    // 요소 중심 계산
    const centerX = nodeRect.left + nodeRect.width / 2;
    const centerY = nodeRect.top + nodeRect.height / 2;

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

    return { width, left, top, origin };
}

// setNavLine: 연결선의 위치와 길이 설정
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

// hideNavLine: 연결선 숨김
function hideNavLine() {
    gsap.set(navLine, {
        opacity: 0,
        scaleX: 0,
    });
}

// === ScrollTrigger ===
// initNavScrollTrigger: 스크롤이 있는 현재 섹션 감지
function initNavScrollTrigger() {
    // href 속성 값 가져오기
    navLinks.forEach((link, index) => {
        const href = link.getAttribute("href");
        // href에 대응하는 섹션 탐색
        const section = document.querySelector(href);
        // 현재 섹션을 감지하는 ScrollTrigger 등록. 애니메이션 등록이 아니기 때문에 create() 메서드만 사용
        ScrollTrigger.create({
            trigger: section,
            start: "top 30%",
            onEnter: () => {
                if (!isNavigating) {
                    setActiveNav(link);
                }
            },
            onLeaveBack: () => {
                // 인덱스 번호로 이전 섹션을 감지, Home일 때에는 이전 인덱스가 없으므로 조건문을 추가함
                if (index > 0 && !isNavigating) {
                    setActiveNav(navLinks[index - 1]);
                }
            }
        });
    });
}

// === Click Navigation ===
// finishNavigation: 이동 완료 처리 함수. 정상적으로 이동을 완료했을 때와 화면 크기가 변경됐을 때 사용할 함수
function finishNavigation(link) {
    setActiveNav(link);
    hideNavLine();

    isNavigating = false;
    navTimeline = null;
    navigatingLink = null;
}

// initNavClick: 메뉴 클릭 시 해당 섹션으로 부드럽게 이동하는 이벤트 리스너 등록
function initNavClick() {
    navLinks.forEach((link) => {
        link.addEventListener("click", handleNavClick);
    });
}

// handleNavClick: 실제 메뉴 클릭 이벤트 처리 함수
function handleNavClick(e) {
    // 기본 앵커 이동 방지
    e.preventDefault();
    // cf. 타임라인 애니메이션을 중단
    if (navTimeline) {
        navTimeline.kill();
    }

    const link = e.currentTarget;
    // href 속성값 가져오기
    const href = link.getAttribute("href");
    isNavigating = true;
    navigatingLink = link;

    // desktop, tablet에서만 연결선 활성화
    if (navLineMediaQuery.matches) {
        setNavLine(link);
    } else {
        hideNavLine();
        setActiveNav(link);
        closeMobileMenu();
    }

    // timeline으로 연결선 펼치기 + 스크롤 이동 동시 진행, 완료 시 완료 함수 호출
    navTimeline = gsap.timeline({
        onComplete: () => {
            finishNavigation(link);
        }
    });

    // 선 연결
    if (navLineMediaQuery.matches) {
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
}

export function initHeader() {
    navLine = createNavLine();
    initNavScrollTrigger();
    initNavClick();
    initMobileMenu();
}