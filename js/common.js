// fadeInUp: 아래에서 위로 등장하는 전환 효과
export function fadeInUp(target, options = {}) {
    // 1. 기본 애니메이션 옵션 설정
    const defaultOptions = {
        y: 30,
        opacity: 0,
        duration: 0.5,
        ease: "power2.out"
    }
    // 2. 기본 옵션과 전달받은 옵션 병합
    const mergedOptions = { ...defaultOptions, ...options };

    // 3. GSAP 애니메이션 생성 및 반환
    return gsap.from(target, mergedOptions);
}

export function profileFadeIn(target, trigger = target, options = {}) {
  fadeInUp(target, {
    ...options,
    scrollTrigger: {
        trigger: trigger,
        start: "top 80%",
        once: true,
    }
  });
}