import { fadeInUp, scrollFadeIn } from "./common.js";

const worksHeading = document.querySelector("#works .heading");
const worksContents = document.querySelectorAll(".works__content");
const worksList = document.querySelector(".works__list");
const worksItems = document.querySelectorAll(".works__item");
const worksNodes = document.querySelectorAll(".works__node");
const worksIndicator = document.querySelector(".works__indicator");
const worksMergeNode = document.querySelector(".works__merge-node");
const worksExitRoute = document.querySelector(".works__exit-route");
const worksExitPath = document.querySelector(".works__exit-path");
const worksExitPathInactive = document.querySelector(".works__exit-path--inactive");

let exitWrapperHeight = 0;
let exitStageHeight = 0;

// updateExitPath: 이탈 indicator 경로 좌표 계산
function updateExitPath() {
    const routeRect = worksExitRoute.getBoundingClientRect();
    const nodeRect = worksNodes[2].getBoundingClientRect();
    const wrapper = worksItems[2].querySelector(".works__folded-wrapper");
    const wrapperRect = wrapper.getBoundingClientRect();

    // 출발점
    const startX = nodeRect.left + nodeRect.width / 2 - routeRect.left;
    const startY = nodeRect.top + nodeRect.height / 2 - routeRect.top;

    // 접히기 전 Wrapper 하단
    const wrapperBottom = wrapperRect.top - routeRect.top + exitWrapperHeight;

    // 첫 번째 경유점
    const turnY = wrapperBottom + 40;

    // 뷰포트 가로 중앙
    const endX = window.innerWidth / 2 - routeRect.left;

    // 최종 도착점
    const endY = turnY + 80;

    worksExitPath.setAttribute(
        "d",
        `M ${startX} ${startY}
         V ${turnY}
         H ${endX}
         V ${endY}`
    );

    worksExitPathInactive.setAttribute(
        "d",
        `M ${startX} ${startY} V ${turnY}`
    );

    return {
        firstLength: turnY - startY,
        horizontalLength: Math.abs(endX - startX),
        lastLength: endY - turnY,
        turnY,
    };
}

// updateExitIndicator: indicator 이동 및 연결선 표시 함수
function updateExitIndicator(distance) {
    const totalLength = worksExitPath.getTotalLength();
    const point = worksExitPath.getPointAtLength(distance);

    gsap.set(worksIndicator, {
        left: point.x,
        top: point.y,
        autoRound: false,
    });

    gsap.set(worksExitPath, {
        opacity: 1,
        strokeDasharray: totalLength,
        strokeDashoffset: totalLength - distance,
    });
}

// moveExitIndicator: 이동 애니메이션 함수
function moveExitIndicator(movement) {
    return gsap.to(movement, {
        progress: 1,
        duration: 2.8,
        ease: "none",
    });
}

// initWorksAnimation: 섹션 타이틀, 프로젝트 순차 등장 애니메이션
function initWorksAnimation(desktop) {
    const entrances = [];

    // selected works 타이틀 등장
    scrollFadeIn(worksHeading);

    // .works__content를 순회하여 works 콘텐츠와 썸네일 이미지를 선택
    worksContents.forEach((content, index) => {
        const info = content.querySelectorAll(":scope > :not(.works__folded-wrapper), .works__actions");
        const thum = content.querySelector(".works__image");

        // 고정 중 상승하는 02, 03번은 render에서 실제 화면 진입 시 재생
        let tl;
        if (desktop && index > 0) {
            tl = gsap.timeline({ paused: true });
        } else {
            tl = gsap.timeline({
                scrollTrigger: {
                    trigger: content,
                    start: "top 60%",
                    once: true,
                }
            });
        }

        tl.add(fadeInUp(info));
        tl.add(fadeInUp(thum), "+=0.3");
        entrances.push(tl);
    });
    return entrances;
}

// updateNodePosition: 접힘에 따라 달라지는 세로선 길이를 기준으로 두 노드의 위치 계산
function updateNodePosition(currentTrack, movement) {
    const listRect = worksList.getBoundingClientRect();
    const trackRect = currentTrack.getBoundingClientRect();

    // works__list 상단을 기준으로 출발점과 도착점 계산
    const startY = trackRect.top - listRect.top;
    const mergeY = trackRect.bottom - listRect.top;
    // 현재 세로선 길이에 진행률을 곱해 검은색 선 끝까지의 거리 계산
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
        duration: 2.8,
        ease: "none",
    });
}

// revealTracks: 세로선(track)이 보이게 하는 함수
function revealTracks(currentItem) {
    return gsap.fromTo(currentItem.querySelector(".works__track"),
    { scaleY: 0, transformOrigin: "top center", opacity: 0, },
    { scaleY: 1, opacity: 1,});
}

// animateHorizontalLine: 가로선이 보이게 하는 함수
function animateHorizontalLine(item, fromScale, toScale) {
    return gsap.fromTo(item, {
        "--horizontal-line-scale": fromScale,
    }, {
        "--horizontal-line-scale": toScale,
        immediateRender: false,
        duration: 1.2,
        ease: "none",
    });
}


// animateNodeSize: 노드의 크기를 부드럽게 변경하는 함수
function animateNodeSize(node, fromWidth, toWidth, fromTop, toTop) {
    return gsap.fromTo(node, {
        width: fromWidth,
        top: fromTop,
    }, {
        width: toWidth,
        top: toTop,
        immediateRender: false,
        duration: 0.9,
        ease: "none",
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

function fadeFoldedContents(wrapper, duration) {
    return gsap.fromTo(wrapper, {
        opacity: 1,
        scale: 1,
    }, {
        opacity: 0, 
        scale: 0.96,
        transformOrigin: "top center",
        // duration: duration,
        ease: "sine.inOut",
        immediateRender: false,
    });
}

// initNodeAnimation: 현재 프로젝트에서 다음 프로젝트까지 노드 이동 및 콘텐츠 접힘 관리
function initNodeAnimation(currentNode, targetNode) {
    const currentItem = currentNode.closest(".works__item");
    const targetItem = targetNode.closest(".works__item");
    const currentTrack = currentItem.querySelector(".works__track");
    const wrapper = currentItem.querySelector(".works__folded-wrapper");
    const movement = { progress: 0 };
    const tl = gsap.timeline();

    // 가로선 숨김(1->0)
    tl.add(animateHorizontalLine(currentItem, 1, 0));

    // 노드 크기 축소
    tl.add(animateNodeSize(currentNode, "100%", "24px", "50%", "100%"), "+=0.2");

    // 세로선 표시
    tl.addLabel("moving");
    tl.add(revealTracks(currentItem));

    // 세로선 등장 후 노드 이동과 콘텐츠 접힘 시작
    tl.addLabel("moveStart");
    tl.addLabel("folding", "moveStart");
    const nodeMovement = moveNode(movement);
    
    const foldDuration = nodeMovement.duration();

    tl.add(nodeMovement, "moveStart");
    tl.add(foldWorksContents(wrapper, foldDuration), "folding");
    tl.add(fadeFoldedContents(wrapper, foldDuration * 0.25),
        `folding+=${foldDuration * 0.5}`
    );

    // 도착 시 세로선 숨김 및 다음 프로젝트의 가로선 초기화
    tl.addLabel("collapsed");
    tl.addLabel("arrived");
    tl.set(currentTrack, { opacity: 0 });
    tl.set(targetItem, { "--horizontal-line-scale": 0 });

    // 노드 크기 확대 및 가로선 표시(0->1)
    tl.add(animateNodeSize(targetNode, "24px", "100%", "12px", "50%"));
    tl.add(animateHorizontalLine(targetItem, 0, 1));

    // 상위 타임라인에서 현재 구간의 진행률과 위치를 확인하기 위한 정보 반환
    return { tl, currentItem, targetItem, currentTrack, wrapper, movement };
}

// initWorksExit: 03번 프로젝트 활성화 완료 이후부터 LAB 진입까지의 전환 Timeline을 생성
function initWorksExit(currentNode) {
    const currentItem = currentNode.closest(".works__item");
    const wrapper = currentItem.querySelector(".works__folded-wrapper");
    const movement = { progress: 0 };
    const tl = gsap.timeline();
    const foldDuration = 2.8;

    // 03번 프로젝트 감상 구간
    tl.addLabel("hold", 0);
    // 가로선 축소
    tl.add(animateHorizontalLine(currentItem, 1, 0), "hold+=1");
    // 노드 축소 및 하단 이동
    tl.add(animateNodeSize(currentNode, "100%", "24px", "50%", "100%"));
    // Indicator 이동 및 콘텐츠 접힘
    tl.addLabel("moving");
    tl.addLabel("folding", "moving");

    tl.add(moveExitIndicator(movement), "moving");
    tl.add(foldWorksContents(wrapper, foldDuration), "folding");
    tl.add(
        fadeFoldedContents(wrapper, foldDuration * 0.25),
        `folding+=${foldDuration * 0.5}`
    );

    tl.addLabel("collapsed", `folding+=${foldDuration}`);
    tl.addLabel("arrived");

    return { tl, currentItem, currentNode, wrapper, movement };
}

// initWorksPin: 두 프로젝트 전환을 하나의 고정 구간에서 재생
function initWorksPin(entrances) {
    const stage = document.querySelector(".works__stage");
    const header = document.querySelector("header");
    const scrollPerProject = 1.5; // 전환 한 번에 사용할 화면 높이의 배수

    // 동일한 길이의 두 타임라인을 01 → 02 → 03 순서로 연결
    const first = initNodeAnimation(worksNodes[0], worksNodes[1]);
    const second = initNodeAnimation(worksNodes[1], worksNodes[2]);
    const third = initWorksExit(worksNodes[2]);
    const master = gsap.timeline({ paused: true });
    master.add(first.tl);
    master.add(second.tl);
    master.addLabel("exitStart");
    master.add(third.tl);

    let pinTrigger;
    let horizontalScrollDistance = 0;

    // measureStage: 고정 해제 후 마지막 프로젝트만큼의 공간 확보
    function measureStage() {
        // 고정 중에는 이전 너비가 남아 있으므로 현재 컨테이너 너비로 측정
        const container = stage.closest(".works__container");
        worksList.style.width = container.getBoundingClientRect().width + "px";
        const lastHeight = worksItems[2].getBoundingClientRect().height;
        const wrapper = third.wrapper;

        if (!third.currentItem.classList.contains("is-folding") &&
            !third.currentItem.classList.contains("is-collapsed")) {
            exitWrapperHeight = wrapper.offsetHeight;
            exitStageHeight = lastHeight;
        }
        worksList.style.width = "";
        container.style.setProperty("--works-stage-height", lastHeight + "px");
    }

    // render: 현재 전환의 진행률로 목록 위치와 공유 노드 갱신
    function render() {
        // WORKS에서 새로고침하거나 INTRO 구간을 건너뛴 경우 헤더 표시
        if (master.progress() > 0) {
            header.classList.add("is-visible");
        }

        updateFoldState(third.tl, third.currentItem);

        // works -> lab 전환 구간
        if (master.time() >= master.labels.exitStart) {
            updateFoldState(first.tl, first.currentItem);
            updateFoldState(second.tl, second.currentItem);

            worksList.classList.remove("is-moving");

            worksItems.forEach(item => item.classList.remove("is-active"));
            third.currentItem.classList.add("is-active");

            // 03번 프로젝트 상단 위치 유지
            const listTop = worksList.getBoundingClientRect().top;
            const itemTop = third.currentItem.getBoundingClientRect().top;
            const offset = itemTop - listTop;

            worksList.style.transform = `translateY(${-offset}px)`;

            // Indicator 이동 구간 판별
            const isMoving = third.tl.time() >= third.tl.labels.moving;

            gsap.set(worksExitPathInactive, {
                opacity: isMoving ? 1 : 0,
            });

            gsap.set(third.currentNode, {
                autoAlpha: isMoving ? 0 : 1,
            });

            gsap.set(worksIndicator, {
                autoAlpha: isMoving ? 1 : 0,
            });

            gsap.set(worksMergeNode, { autoAlpha: 0 });

            // 이동 경로 및 Indicator 위치 갱신
            if (isMoving) {
                const route = updateExitPath();

                // 첫 번째 수직 이동
                let distance = route.firstLength * third.movement.progress;

                // Pin 해제 이후 이동
                if (pinTrigger && pinTrigger.scroll() >= pinTrigger.end) {
                    const scrolled = pinTrigger.scroll() - pinTrigger.end;

                    const horizontalProgress = gsap.utils.clamp(
                        0,
                        1,
                        scrolled / horizontalScrollDistance
                    );

                    const lastDistance = gsap.utils.clamp(
                        0,
                        route.lastLength,
                        scrolled - horizontalScrollDistance
                    );

                    distance = route.firstLength
                        + route.horizontalLength * horizontalProgress
                        + lastDistance;
                }

                updateExitIndicator(distance);
            } else {
                gsap.set([worksExitPath, worksExitPathInactive], { opacity: 0 });
            }

            if (entrances[2].paused()) {
               entrances[2].play();
            }

            return;
        }

        gsap.set(worksExitPath, { opacity : 0});
        gsap.set(worksIndicator, { clearProps: "left"});
        gsap.set(third.currentNode, {
            clearProps: "opacity, visibility",
        });

        // 첫 번째 전환의 종료 시간을 기준으로 공유 노드를 제어할 구간 선택
        const step = master.time() < first.tl.duration() ? first : second;
        const { tl, currentItem, targetItem, currentTrack, movement } = step;

        // 빠른 스크롤로 두 구간을 건너뛴 경우에도 각 래퍼의 접힘 상태 갱신
        updateFoldState(first.tl, first.currentItem);
        updateFoldState(second.tl, second.currentItem);
        worksItems.forEach(item => item.classList.remove("is-active"));
        updateNodeState(tl, currentItem, targetItem);

        // 접혀서 사라지는 높이를 제외한 정보 영역과 프로젝트 간격만 추가 이동
        const listTop = worksList.getBoundingClientRect().top;
        const itemTop = currentItem.getBoundingClientRect().top;
        const wrapperTop = step.wrapper.getBoundingClientRect().top;
        const gap = parseFloat(getComputedStyle(worksList).rowGap);

        // 목록 상단부터 현재 프로젝트까지 이미 올라온 거리
        const previousDistance = itemTop - listTop;

        // 현재 프로젝트 상단부터 래퍼까지의 높이와 다음 프로젝트까지의 간격 합산
        const infoHeight = wrapperTop - itemTop;
        const extraDistance = infoHeight + gap;

        // 이전 구간 이동량에 현재 구간의 진행률만큼 더해 목록을 위로 이동
        const offset = previousDistance + extraDistance * movement.progress;
        worksList.style.transform = "translateY(" + -offset + "px)";

        // 노드 축소 직후 Indicator 표시, 세로선 등장 완료 후 대기 노드 표시
        const time = tl.time();
        const showIndicator = time >= tl.labels.moving && time < tl.labels.arrived;
        const showMergeNode = time >= tl.labels.moveStart && time < tl.labels.arrived;
        if (showIndicator) updateNodePosition(currentTrack, movement);
        gsap.set(worksIndicator, { autoAlpha: showIndicator ? 1 : 0 });
        gsap.set(worksMergeNode, { autoAlpha: showMergeNode ? 1 : 0 });

        // 화면의 60% 지점에 진입한 프로젝트 정보와 썸네일 순차 등장
        for (let i = 1; i < worksItems.length; i++) {
            if (entrances[i].paused() && worksItems[i].getBoundingClientRect().top <= innerHeight * 0.6) {
                entrances[i].play();
            }
        }
    }

    master.eventCallback("onUpdate", render);

    measureStage();
    pinTrigger = ScrollTrigger.create({
        trigger: stage,
        pin: true,
        animation: master,
        // 01번 상단이 고정 헤더 하단에 닿는 위치에서 고정 시작
        start: () => "top " + header.offsetHeight + "px",
        // 화면 높이 × 전환당 배수 × 전환 횟수로 전체 스크롤 거리 계산
        end: () => "+=" + innerHeight * scrollPerProject * (master.duration() / first.tl.duration()),
        scrub: true,
        invalidateOnRefresh: true,
        onRefreshInit: measureStage,
        onRefresh: () => {
            render();

            horizontalScrollDistance = Math.max(
                1,
                header.offsetHeight
                    + exitStageHeight
                    + 40
                    - window.innerHeight / 2
            );
    },
})

    ScrollTrigger.create({
        start: () => pinTrigger.end,
        end: () => pinTrigger.end
            + horizontalScrollDistance
            + 80,
        onUpdate: render,
        onRefresh: render,            
    });

    // 고정 구간을 다시 생성한 뒤 문서 순서대로 위치 측정
    ScrollTrigger.sort();
}

// initWorks: 프로젝트 등장 효과 초기화 및 데스크톱 Pin 실행
export function initWorks() {
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    const entrances = initWorksAnimation(desktop);

    if (desktop) {
        initWorksPin(entrances);
    }
}
