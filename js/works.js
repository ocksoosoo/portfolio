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

// updateNodePosition: 접힘에 따라 달라지는 세로선 길이를 기준으로 두 노드의 위치 계산
function updateNodePosition(currentTrack, movement) {
    const listRect = worksList.getBoundingClientRect();
    const trackRect = currentTrack.getBoundingClientRect();

    // works__list 상단을 기준으로 출발점과 도착점 계산
    const startY = trackRect.top - listRect.top;
    const mergeY = trackRect.bottom - listRect.top;
    const currentDistance = trackRect.height * movement.progress;

    gsap.set(worksIndicator, {
        top: startY + currentDistance,
        autoRound: false,
    });

    gsap.set(worksMergeNode, {
        top: mergeY,
        autoRound: false,
    });

    // Indicator의 이동 비율만큼 세로선을 검은색으로 채움
    currentTrack.style.setProperty("--vertical-line-scale", movement.progress);
}

// moveNode: 이동 상태에 따라 노드(indicator)를 이동시키는 함수
function moveNode(movement) {
    return gsap.to(movement, {
        progress: 1,
        duration: 3.8,
        ease: "power2.out",
    });
}

// revealTracks: 세로선(track)이 보이게 하는 함수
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

// updateFoldState: 재생 시간에 따른 is-folding, is-collapsed 클래스 상태 관리
function updateFoldState(tl, currentItem) {
    const time = tl.time();
    const folding = tl.labels.folding;
    const collapsed = tl.labels.collapsed;

    if(time < folding) {
        currentItem.classList.remove("is-folding", "is-collapsed");
    } else if(time >= folding && time < collapsed) {
        currentItem.classList.add("is-folding");
        currentItem.classList.remove("is-collapsed");
    } else {
        currentItem.classList.remove("is-folding");
        currentItem.classList.add("is-collapsed");
    }

}

// foldWorksContents: 노드가 이동하는 동안 링크와 썸네일 영역의 높이를 축소
function foldWorksContents(wrapper, duration) {
    return gsap.fromTo(wrapper, {
        // 화면 크기가 바뀌면 펼쳐진 상태의 높이를 다시 측정
        height: () => {
            wrapper.style.height = "auto";
            return wrapper.getBoundingClientRect().height;
        },
    }, {
        height: 0,
        autoRound: false,
        duration: duration,
        ease: "power1.inOut",
        immediateRender: false,
    });
}

// getScrollStart: 현재 래퍼 상단이 화면 중앙에 닿기 전 노드 이동 준비 시작점 계산
function getScrollStart(currentItem, prepareDistance) {
    let previousHeight = 0;
    const previousItem = currentItem.previousElementSibling;

    // 02번 구간의 좌표를 측정할 때 아직 펼쳐져 있는 01번 래퍼 높이 제외
    if (previousItem.classList.contains("works__item")) {
        const previousWrapper = previousItem.querySelector(".works__folded-wrapper");
        previousHeight = previousWrapper.getBoundingClientRect().height;
    }

    // 화면 중앙보다 아래에서 가로선 축소, 노드 축소, 세로선 등장 시작
    const centerY = window.innerHeight / 2;
    const startY = centerY + previousHeight + prepareDistance;

    return "top " + startY + "px";
}

// initNodeAnimation: 현재 프로젝트에서 다음 프로젝트까지 노드 이동 및 콘텐츠 접힘 관리
function initNodeAnimation(currentNode, targetNode) {
    const currentItem = currentNode.closest(".works__item");
    const targetItem = targetNode.closest(".works__item");
    const currentTrack = currentItem.querySelector(".works__track");
    const wrapper = currentItem.querySelector(".works__folded-wrapper");
    const movement = { progress: 0 };
    const tl = gsap.timeline({ paused: true });

    // 가로선 숨김(1->0)
    tl.add(animateHorizontalLine(currentItem, 1, 0));

    // 노드 크기 축소
    tl.add(animateNodeSize(currentNode, "100%", "24px"));

    // 세로선 표시
    tl.addLabel("moving");
    tl.add(revealTracks(currentItem));

    // 래퍼 상단이 화면 중앙에 도달하면 노드 이동과 콘텐츠 접힘 시작
    tl.addLabel("moveStart");
    tl.addLabel("folding", "moveStart");
    const nodeMovement = moveNode(movement);
    tl.add(nodeMovement, "moveStart");
    tl.add(foldWorksContents(wrapper, nodeMovement.duration()), "folding");

    // 도착 시 세로선 숨김 및 다음 프로젝트의 가로선 초기화
    tl.addLabel("collapsed");
    tl.addLabel("arrived");
    tl.set(currentTrack, { opacity: 0 });
    tl.set(targetItem, { "--horizontal-line-scale": 0 });

    // 노드 크기 확대 및 가로선 표시(0->1)
    tl.add(animateNodeSize(targetNode, "24px", "100%"));
    tl.add(animateHorizontalLine(targetItem, 0, 1));

    // 래퍼가 접히면 래퍼 상단부터 다음 프로젝트 상단까지 프로젝트 간격만 남음
    const projectGap = parseFloat(getComputedStyle(worksList).rowGap);
    const prepareTime = tl.labels.moveStart;
    const remainingTime = tl.duration() - prepareTime;

    // 남은 재생 시간에 프로젝트 간격을 배정하고 같은 비율로 준비 거리 계산
    const distancePerSecond = projectGap / remainingTime;
    const prepareDistance = distancePerSecond * prepareTime;
    const scrollDistance = prepareDistance + projectGap;

    // 현재 래퍼의 높이가 바뀌면서 위치가 달라진 다음 프로젝트와 이후 섹션의 기준점 갱신
    function refreshNextContents() {
        ScrollTrigger.getAll().forEach((trigger) => {
            const element = trigger.trigger;
            if (!element || element.classList.contains("works__folded-wrapper")) return;

            if (targetItem.contains(element) || element.closest("#lab, #contact")) {
                trigger.refresh();
            }
        });
    }

    ScrollTrigger.create({
        trigger: wrapper,
        animation: tl,
        start: () => getScrollStart(currentItem, prepareDistance),
        end: "+=" + scrollDistance,
        scrub: true,
        invalidateOnRefresh: true,
        onLeave: refreshNextContents,
        onLeaveBack: refreshNextContents,
        onUpdate() {
            updateNodeState(tl, currentItem, targetItem);
            updateFoldState(tl, currentItem);

            // 현재 이동 구간에서만 공유 노드 표시 및 위치 갱신
        const time = tl.time();
        const showIndicator = time >= tl.labels.moving && time < tl.labels.arrived;
        const showMergeNode = time >= tl.labels.moveStart && time < tl.labels.arrived;

        if (showIndicator) {
            updateNodePosition(currentTrack, movement);
        }

        gsap.set(worksIndicator, { autoAlpha: showIndicator ? 1 : 0 });
        gsap.set(worksMergeNode, { autoAlpha: showMergeNode ? 1 : 0 });        },
    });
}

export function initWorks() {
  initWorksAnimation();
  initNodeAnimation(worksNodes[0], worksNodes[1]);
  initNodeAnimation(worksNodes[1], worksNodes[2]);
}
