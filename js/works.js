import { fadeInUp, scrollFadeIn } from "./common.js";

const worksHeading = document.querySelector("#works .heading");
const worksContents = document.querySelectorAll(".works__content")
const worksList = document.querySelector(".works__list");
const worksItems = document.querySelectorAll(".works__item");
const worksNodes = document.querySelectorAll(".works__node");
const worksIndicator = document.querySelector(".works__indicator");
const worksTracks = document.querySelectorAll(".works__track");

function initWorksAnimation() {
    // selected works 타이틀 등장
    scrollFadeIn(worksHeading);

    // .works__content를 순회하여 works 콘텐츠와 썸네일 이미지를 선택
    worksContents.forEach((content) => {
        const info = content.querySelectorAll(":scope > :not(.works__folded-wrapper), .works__actions");
        const thum = content.querySelector(".works__image");

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: content,
                start: "top 60%",
                once: true,
                markers: true,
            }
        });
    
        tl.add(fadeInUp(info));
        tl.add(fadeInUp(thum), "+=0.3");
      });
}

function getNodePositionData(currentNode, targetNode) {
    const currentRect = currentNode.getBoundingClientRect();
    const targetRect = targetNode.getBoundingClientRect();

    const currentY = currentRect.y + currentRect.height / 2;
    const targetY = targetRect.y + targetRect.height / 2;

    // 노드(indicator) 이동 거리
    const distance = targetY - currentY;

    const worksListRect = worksList.getBoundingClientRect();
    const startY = currentY - worksListRect.y;

    return { distance, startY };
}

// moveNode: 이동 상태에 따라 노드(indicator)를 이동시키는 함수
function moveNode(distance) {
    return gsap.to(worksIndicator, {
        y: `+=${distance}`,
        ease: "none",
    });
}

function revealTracks(currentItem) {
    return gsap.fromTo(currentItem.querySelector(".works__track"),
    { scaleY: 0, transformOrigin: "top center",},
    { scaleY: 1, });
}

function animateHorizontalLine(item, fromScale, toScale) {
    return gsap.fromTo(item, {
        "--horizontal-line-scale": fromScale,
    }, {
        "--horizontal-line-scale": toScale,
    });
}

function initNodeAnimation(currentNode, targetNode) {
    const { distance, startY } = getNodePositionData(currentNode, targetNode);
    
    // CSS에서 활성화 조건이 .works__item에 붙어 있으므로 .works__item을 찾아와야 한다.
    const currentItem = currentNode.closest(".works__item");
    const targetItem = targetNode.closest(".works__item");

    const tl = gsap.timeline();

    // indicator 초기 세팅
    gsap.set(worksIndicator, {
        top: startY,
        y: 0,
        autoAlpha: 0,
    });
    
    tl.set(worksIndicator, {
        autoAlpha: 1,
    });

    // 가로선 표시
    tl.add(animateHorizontalLine(currentItem, 1, 0));

    tl.call(() => {
        worksList.classList.add("is-moving");
        currentItem.classList.remove("is-active");
        targetItem.classList.remove("is-active");
    });

    // 세로선 표시
    tl.add(revealTracks(currentItem));
    // 노드 이동
    tl.add(moveNode(distance));

    tl.call(() => {
        worksList.classList.remove("is-moving");
        currentItem.classList.remove("is-active");
        targetItem.classList.add("is-active");
    });

    tl.add(animateHorizontalLine(targetItem, 0, 1));

}


export function initWorks() {
  initWorksAnimation();
  initNodeAnimation(worksNodes[0], worksNodes[1]);
}
