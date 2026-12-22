import { fadeInUp, scrollFadeIn } from "./common.js";

const worksHeading = document.querySelector("#works .heading");
const worksContents = document.querySelectorAll(".works__content")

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

export function initWorks() {
  initWorksAnimation();
}
