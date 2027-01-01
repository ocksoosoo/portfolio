import { fadeInUp, scrollFadeIn } from "./common.js";
import { playLabEntrance } from "./lab.js";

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

const exitVerticalLength = 80;
let exitWrapperHeight = 0;

// updateExitPath: 이탈 indicator 경로 좌표 계산
function updateExitPath(lowerLength) {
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
    const endX = document.documentElement.clientWidth / 2 - routeRect.left;

    // 뷰포트 중앙을 지나 LAB 상단까지 하단 패스 연결
    const centerY = turnY + exitVerticalLength;
    const endY = centerY + lowerLength;

    worksExitPath.setAttribute(
        "d",
        `M ${startX} ${startY}
         V ${turnY}
         H ${endX}
         V ${centerY}
         V ${endY}`
    );

    worksExitPathInactive.setAttribute(
        "d",
        `M ${startX} ${startY} V ${turnY}`
    );

    return {
        firstLength: turnY - startY,
        horizontalLength: Math.abs(endX - startX),
        lastLength: centerY - turnY,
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
        autoRound: false,
    });
}

// moveExitIndicator: 이동 애니메이션 함수
function moveExitIndicator(movement) {
    return gsap.fromTo(movement, { progress: 0 }, {
        immediateRender: false,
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
    return gsap.fromTo(movement, { progress: 0 }, {
        immediateRender: false,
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
function updateFoldState(tl, currentItem, time) {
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

    const lab = document.querySelector("#lab");
    const lastLeg = exitVerticalLength;
    let pinTrigger;
    let exitTrigger;
    let worksDistance = 0;
    let horizontalScrollDistance = 1;
    let horizontalRise = 0;

    // measureStage: 원래 펼친 래퍼 높이와 각 전환의 스크롤 거리 계산
    function measureStage() {
        const container = stage.closest(".works__container");
        worksList.style.width = container.getBoundingClientRect().width + "px";
        const wrapper = third.wrapper;
        const savedHeight = wrapper.style.height;
        wrapper.style.height = "auto";
        exitWrapperHeight = wrapper.offsetHeight;
        [first, second, third].forEach((step) => {
            const originalHeight = step.wrapper.style.height;
            const originalTransform = step.wrapper.style.transform;
            step.wrapper.style.height = "auto";
            step.wrapper.style.transform = "none";
            step.unfoldedHeight = step.wrapper.getBoundingClientRect().height;
            step.wrapper.style.height = originalHeight;
            step.wrapper.style.transform = originalTransform;
        });
        const wrapperTop = wrapper.getBoundingClientRect().top;
        const itemTop = third.currentItem.getBoundingClientRect().top;
        wrapper.style.height = savedHeight;
        worksList.style.width = "";

        const turnY = header.offsetHeight + wrapperTop - itemTop + exitWrapperHeight + 40;
        horizontalRise = turnY - innerHeight / 2;
        horizontalScrollDistance = Math.max(1, Math.abs(horizontalRise));
        worksDistance = innerHeight * scrollPerProject * master.duration() / first.tl.duration();
        // 원래 WORKS 높이를 유지하며 큰 화면에서도 LAB이 중앙 아래에 오도록 측정
        const projectHeight = wrapperTop - itemTop + third.unfoldedHeight;
        const stageHeight = Math.max(projectHeight, innerHeight / 2 - header.offsetHeight);
        container.style.setProperty("--works-stage-height", stageHeight + "px");
    }

    // renderFold: 타임라인 재생 위치를 기준으로 접힘 높이와 상태 갱신
    function renderFold(step) {
        const { tl, currentItem, wrapper, unfoldedHeight } = step;
        const start = tl.labels.folding;
        const duration = tl.labels.collapsed - start;
        const offset = step === first ? 0 : step === second ? first.tl.duration() : master.labels.exitStart;
        const time = master.time() - offset;
        const progress = gsap.utils.clamp(0, 1, (time - start) / duration);
        updateFoldState(tl, currentItem, time);
        const height = unfoldedHeight * (1 - gsap.parseEase("power1.inOut")(progress));
        wrapper.style.height = progress === 0 ? "" : height + "px";

        // 기존 래퍼 페이드의 시작 시점과 지속 시간 유지
        const fadeStart = start + duration * 0.5;
        const fadeProgress = gsap.utils.clamp(0, 1, (time - fadeStart) / 0.5);
        const fade = gsap.parseEase("sine.inOut")(fadeProgress);
        wrapper.style.opacity = fade === 0 ? "" : 1 - fade;
        wrapper.style.transformOrigin = "top center";
        wrapper.style.transform = fade === 0 ? "" : `scale(${1 - fade * 0.04})`;
    }

    // update: Pin 또는 일반 스크롤에서 공유할 화면 상태 갱신
    function update(self, phase = self.progress) {
        const travel = phase * (self.end - self.start);
        master.progress(gsap.utils.clamp(0, 1, travel / worksDistance));
        [first, second, third].forEach(renderFold);
        render(travel);
    }

    // render: 현재 전환의 진행률로 목록 위치와 공유 노드 갱신
    function render(travel) {
        // WORKS에서 새로고침하거나 INTRO 구간을 건너뛴 경우 헤더 표시
        if (master.progress() > 0) {
            header.classList.add("is-visible");
        }


        // works -> lab 전환 구간
        if (master.time() >= master.labels.exitStart) {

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

            // LAB 도착과 동시에 Indicator를 숨겨 배경색으로 이어지는 효과
            const reachedLab = exitTrigger && exitTrigger.scroll() >= exitTrigger.end;
            gsap.set(worksIndicator, {
                autoAlpha: isMoving && !reachedLab ? 1 : 0,
            });

            gsap.set(worksMergeNode, { autoAlpha: 0 });

            // 이동 경로 및 Indicator 위치 갱신
            if (isMoving) {
                // Pin 해제부터 LAB 상단의 중앙 도달까지 하단 패스 길이 계산
                const lowerLength = pinTrigger && exitTrigger
                    ? Math.max(0, exitTrigger.end - pinTrigger.end)
                    : 0;
                const route = updateExitPath(lowerLength);

                // 첫 번째 수직 이동
                const movingTime = third.tl.time() - third.tl.labels.moving;
                const moveDuration = third.tl.labels.arrived - third.tl.labels.moving;
                let distance = route.firstLength * gsap.utils.clamp(0, 1, movingTime / moveDuration);

                // 기존 WORKS 구간 끝 이후의 스크롤로 나머지 경로 재생
                const scrolled = Math.max(0, travel - worksDistance);
                const horizontalProgress = gsap.utils.clamp(0, 1, scrolled / horizontalScrollDistance);
                const lastDistance = gsap.utils.clamp(0, route.lastLength, scrolled - horizontalScrollDistance);

                distance += route.horizontalLength * horizontalProgress + lastDistance;

                // 중앙에 도달하기 전까지 WORKS 목록 내부 이동 보정
                const rise = horizontalRise * horizontalProgress + lastDistance;
                worksList.style.transform = `translateY(${-(offset + rise)}px)`;

                // Pin 해제 후 하단 패스의 시작점과 화면 중앙 사이를 매 프레임 측정
                const lowerStartY = worksExitRoute.getBoundingClientRect().top + route.turnY + route.lastLength;
                const lowerDistance = scrolled >= horizontalScrollDistance + lastLeg
                    ? gsap.utils.clamp(0, lowerLength, innerHeight / 2 - lowerStartY)
                    : 0;
                updateExitIndicator(distance + lowerDistance);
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
        const { tl, currentItem, targetItem, currentTrack } = step;
        const travelTime = tl.time() - tl.labels.moveStart;
        const moveDuration = tl.labels.arrived - tl.labels.moveStart;
        const progress = gsap.parseEase("power1.inOut")(gsap.utils.clamp(0, 1, travelTime / moveDuration));
        const movement = { progress };

        // 빠른 스크롤로 두 구간을 건너뛴 경우에도 각 래퍼의 접힘 상태 갱신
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

    measureStage();
    pinTrigger = ScrollTrigger.create({
        trigger: stage,
        pin: true,
        start: () => "top " + header.offsetHeight + "px",
        end: () => "+=" + (worksDistance + horizontalScrollDistance + lastLeg),
        onRefreshInit: measureStage,
        onRefresh(self) {
            master.invalidate();
            update(self);
        },
        onUpdate: update,
        onLeave: (self) => update(self, 1),
    });

    // LAB 상단이 화면 중앙에 닿는 위치까지 일반 스크롤로 하단 패스 이동
    function renderLowerPath(self) {
        if (self.scroll() < pinTrigger.end) return;

        const travel = self.scroll() - pinTrigger.start;
        master.progress(1);
        [first, second, third].forEach(renderFold);
        render(travel);
    }

    exitTrigger = ScrollTrigger.create({
        trigger: lab,
        start: () => pinTrigger.end,
        end: "top center",
        onUpdate: renderLowerPath,
        onRefresh: renderLowerPath,
    });

    // Indicator 도착점에서 라임색 레이어가 LAB 상단부터 아래로 펼쳐짐
    const labFill = lab.querySelector(".lab__color-fill");
    lab.classList.add("is-color-transition");
    gsap.fromTo(labFill, {
        "--ink-radius": "0%",
    }, {
        "--ink-radius": "106%",
        duration: 1,
        ease: "power2.inOut",
        onComplete: playLabEntrance,
        scrollTrigger: {
            trigger: lab,
            start: () => exitTrigger.end,
            end: exitTrigger.end,
            toggleActions: "play none none reverse",
        },
    });
    // pin이 추가한 스크롤 공간까지 포함해 후속 섹션의 트리거 위치 계산
    ScrollTrigger.sort();
    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
        cancelAnimationFrame(refreshFrame);
        lab.classList.remove("is-color-transition");
        stage.closest(".works__container").style.removeProperty("--works-stage-height");
        worksList.style.transform = "";
        worksList.classList.remove("is-moving");
        worksItems.forEach((item, index) => {
            item.classList.remove("is-folding", "is-collapsed");
            item.classList.toggle("is-active", index === 0);
        });
        [first, second, third].forEach((step) => {
            step.wrapper.style.height = "";
            step.wrapper.style.opacity = "";
            step.wrapper.style.transform = "";
            step.wrapper.style.transformOrigin = "";
        });
    };
}

// initWorks: 데스크톱 고정 전환 및 기본 프로젝트 등장 초기화
export function initWorks() {
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    const entrances = initWorksAnimation(desktop);

    if (desktop) {
        initWorksPin(entrances);
    }
}