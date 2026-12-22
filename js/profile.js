import { fadeInUp, scrollFadeIn } from "./common.js";

// DOM
const profileHeading = document.querySelector("#profile .heading");
const profileGroups = document.querySelectorAll(".profile__group");
const skillTitle = document.querySelector(".profile__skills > .profile__title");
const skillBoxs = document.querySelector(".skills__grid");

function initProfileAnimation() {
  scrollFadeIn(profileHeading);

  profileGroups.forEach((group) => {
    scrollFadeIn(group);
  });

  scrollFadeIn(skillTitle);
  scrollFadeIn(skillBoxs, skillTitle, { delay: 0.3 });
}

export function initProfile() {
  initProfileAnimation();
}
