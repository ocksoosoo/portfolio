import { fadeInUp, scrollFadeIn } from "./common.js";

const worksHeading = document.querySelector("#works .heading");
const worksContents = document.querySelectorAll(".works__content")
const worksList = document.querySelector(".works__list");
const worksItems = document.querySelectorAll(".works__item");
const worksNodes = document.querySelectorAll(".works__node");
const worksIndicator = document.querySelector(".works__indicator");
const worksTracks = document.querySelectorAll(".works__track");
const worksMergeNode = document.querySelector(".works__merge-node");

// initWorksAnimation: 섹션 타이틀, 프로젝트 순차 등장 애니메이션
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
            }
        });
    
        tl.add(fadeInUp(info));
        tl.add(fadeInUp(thum), "+=0.3");
      });
}

// getNodePositionData: 노드의 이동 및 거리 정보를 현재 노드와 목표 노드를 이용해 계산
function getNodePositionData(currentNode, targetNode) {
    const currentRect = currentNode.getBoundingClientRect();
    const currentTrack = currentNode.closest(".works__item")
    .querySelector(".works__track");
    const trackRect = currentTrack.getBoundingClientRect();

    const targetRect = targetNode.getBoundingClientRect();

    const currentY = trackRect.top;
    const targetY = targetRect.y + targetRect.height / 2;
    
    // 노드(indicator) 이동 거리
    const distance = targetY - currentY;
    
    const worksListRect = worksList.getBoundingClientRect();
    const startY = currentY - worksListRect.y;
    // merge-node의 y 좌표
    const mergeY = startY + distance;

    return { distance, startY, mergeY };
}

// moveNode: 이동 상태에 따라 노드(indicator)를 이동시키는 함수
function moveNode(distance) {
    return gsap.to(worksIndicator, {
        y: `+=${distance}`,
        duration: 3.8,
        ease: "power2.out",
    });
}

// reavealTracks: 세로선이 보이게 하는 함수
function revealTracks(currentItem) {
    return gsap.fromTo(currentItem.querySelector(".works__track"),
    { scaleY: 0, transformOrigin: "top center", opacity: 0, },
    { scaleY: 1, opacity: 1, });
}

// animateHorizontalLine: 가로선이 보이게 하는 함수
function animateHorizontalLine(item, fromScale, toScale) {
    return gsap.fromTo(item, {
        "--horizontal-line-scale": fromScale,
    }, {
        "--horizontal-line-scale": toScale,
        immediateRender: false,
    });
}

function animateVerticalLine(track, fromScale, toScale) {
    return gsap.fromTo(track, {
        "--vertical-line-scale": fromScale,
    }, {
        "--vertical-line-scale": toScale,
        duration: 3.8,
        ease: "power2.out",
    });
}

// animateNodeSize: 노드의 크기를 부드럽게 변경하는 함수
function animateNodeSize(node, fromWidth, toWidth) {
    return gsap.fromTo(node, {
        width: fromWidth,
    }, {
        width: toWidth,
        immediateRender: false,
    });
}

// updateNodeState: 노드 상태 관리 함수
function updateNodeState(tl, currentItem, targetItem) {
    const time = tl.time();
    const moving = tl.labels.moving;
    const arrived = tl.labels.arrived;

    if(time < moving) {
        worksList.classList.remove("is-moving");
        currentItem.classList.add("is-active");
        targetItem.classList.remove("is-active");
    } else if(moving <= time && time < arrived) {
        worksList.classList.add("is-moving");
        currentItem.classList.remove("is-active");
        targetItem.classList.remove("is-active");
    } else {
        worksList.classList.remove("is-moving");
        currentItem.classList.remove("is-active");
        targetItem.classList.add("is-active");
    }
}

// initNodeAnimation: 노드 이동을 총괄 관리하는 함수
function initNodeAnimation(currentNode, targetNode) {
    const { distance, startY, mergeY } = getNodePositionData(currentNode, targetNode);
    
    // CSS에서 활성화 조건이 .works__item에 붙어 있으므로 .works__item을 찾아와야 한다.
    const currentItem = currentNode.closest(".works__item");
    const targetItem = targetNode.closest(".works__item");

    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: currentItem,
            endTrigger: targetItem,
            start: "top 15%",
            end: "top center",
            scrub: 0.6,
            markers: true,
        }
    });

    // indicator 초기 세팅
    tl.set(worksIndicator, {
        top: startY,
        y: 0,
        autoAlpha: 0,
    });
    
    // 가로선 숨김(1->0)
    tl.add(animateHorizontalLine(currentItem, 1, 0));
    
    // 노드 크기 축소
    tl.add(animateNodeSize(currentNode, "100%", "24px"));

    // 노드 이동 직전 상태 관리
    tl.addLabel("moving");

    // gsap opacity inline style 제거
    tl.set(currentNode, {
        clearProps: "opacity",
    });
    
    tl.set(worksIndicator, {
        autoAlpha: 1,
    });

    // 세로선 표시
    tl.add(revealTracks(currentItem));
    
    // merge node 표시
    tl.set(worksMergeNode, {
	    top: mergeY,
	    autoAlpha: 1,
    });

    // 노드 이동
    tl.add(moveNode(distance));
    tl.add(animateVerticalLine(currentItem.querySelector(".works__track"), 0, 1), "<");

    // 목표 노드 표시
    tl.set(targetNode, {
        opacity: 1,
    });

    tl.set([worksMergeNode, worksIndicator], {
        autoAlpha: 0,
    });

    // 가로선 초기화
    tl.set(targetItem, {
        "--horizontal-line-scale": 0,
    });

    // 노드 이동 후 상태 관리
    tl.addLabel("arrived");

    // indicator 노드 숨김
    tl.set(worksIndicator, {
        autoAlpha: 0,
    });

    // 노드 크기 확대
    tl.add(animateNodeSize(targetNode, "24px", "100%"));

    // 가로선 표시(0->1)
    tl.add(animateHorizontalLine(targetItem, 0, 1));

    tl.eventCallback("onUpdate", () => {
        updateNodeState(tl, currentItem, targetItem);
    })

}


export function initWorks() {
  initWorksAnimation();
  initNodeAnimation(worksNodes[0], worksNodes[1]);
  initNodeAnimation(worksNodes[1], worksNodes[2]);
}
