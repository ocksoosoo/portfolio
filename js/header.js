const headerSection = document.querySelector("header");
const navLinks = document.querySelectorAll("header a");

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

        ScrollTrigger.create({
            trigger: section,
            start: "top 30%",
            onEnter: () => {
                setActiveNav(link);
            },
            onLeaveBack: () => {
                if(index > 0) {
                    setActiveNav(navLinks[index - 1]);
                }
            }
        })
    });
}

export function initHeader() {
    initNavScrollTrigger();
}