import { fadeInUp } from "./common.js";

// DOM
const labHeader = document.querySelector(".lab__header");
// const labSvg = document.querySelector(".lab__entry");
const labShowcase = document.querySelector(".lab__showcase");

// 모듈 스코프로 타임라인 저장
const labTl = gsap.timeline({ paused: true });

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
}