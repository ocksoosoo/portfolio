import { fadeInUp, profileFadeIn } from "./common.js";

// DOM
const profileSection = document.querySelector("#profile")
const profileHeading = document.querySelector("#profile .heading");
const profileGroups = document.querySelectorAll(".profile__group");
const skillTitle = document.querySelector(".profile__skills > .profile__title");
const skillBoxs = document.querySelector(".skills__grid");


function initProfileAnimation() {
    profileFadeIn(profileHeading);

    profileGroups.forEach((group) => {
        profileFadeIn(group);
    });

    profileFadeIn(skillTitle);
    profileFadeIn(skillBoxs, skillTitle, { delay: 0.3 });
}


export function initProfile() {
    initProfileAnimation();
}