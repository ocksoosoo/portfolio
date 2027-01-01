import { fadeInUp } from "./common.js";

// DOM
const labHeader = document.querySelector(".lab__header");
const labShowcase = document.querySelector(".lab__showcase");
const labList = document.querySelector(".lab__list");
const labItems = document.querySelectorAll(".lab__item");
const labSelectItems = document.querySelectorAll(".lab__item-select");
const labPreview = document.querySelector(".lab__preview");

let activeIndex = 0;

// 모듈 스코프로 타임라인 저장
const labTl = gsap.timeline({ paused: true });

// setActiveItem: 실험 목록 활성화 상태 관리 함수
function setActiveItem(index) {
    // 1. 유효한 인덱스가 아니라면 조기 반환하고, 유효한 인덱스라면 기존 활성화 클래스 제거
    if(index < 0 || index >= labItems.length) return;
    // 2. 기존 활성 클래스 제거
    labItems.forEach((item) => {
        item.classList.remove("is-active");
    });
    // 3. 선택된 항목 활성화 클래스 추가
    labItems[index].classList.add("is-active");
    // 4. activeIndex 갱신
    activeIndex = index;
}

// initLabClick: 클릭 이벤트 등록
function initLabClick() {
    labSelectItems.forEach((item, index) => {
        item.addEventListener("click", () => setActiveItem(index));
    });
}

// 등장 모션 등록
function appearLabContents() {
    labTl.add(fadeInUp(labHeader));
    labTl.add(fadeInUp(labShowcase), "+=0.2");
}
// 타임라인 재생 및 work.js로 export
export function playLabEntrance() {
    labTl.play();
}

export function initLab() {
    appearLabContents();
    setActiveItem(activeIndex);
    initLabClick();
}