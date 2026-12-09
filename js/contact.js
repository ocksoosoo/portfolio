// contact section
import { fadeInUp } from "./common.js";

// DOM 요소
const contactSection = document.querySelector('#contact');
const contactTitle = contactSection.querySelector('.heading');
const contactSocials = document.querySelector('.contact__socials');
const mailCopyBtn = document.querySelector('.contact__email-copy');
const mailAddress = document.querySelector('.contact__email-address');
const mailTooltip = document.querySelector('.contact__tooltip');
const mailTooltipText = document.querySelector('.contact__tooltip-text');
const toastContainer = document.querySelector('.toast');
const toastMessage = document.querySelector('.toast__message');
const wordmarkMask = document.querySelector('.contact__workmark-mask')
const wordmark = document.querySelector('.contact__workmark')

// 상태 변수
let isHovered = false;
let toastTimer;

// 커서 추적은 768px 이상에서 호버와 정밀 포인터를 지원할 때 적용
const canTrackCursor = window.matchMedia(
    '(min-width: 768px) and (hover: hover) and (pointer: fine)'
);

const COPY_FEEDBACK = {
    default: { className: null, message: 'Copy Email' },
    copied: { className: 'is-copied', message: 'Copied!' },
    failed: { className: 'is-failed', message: 'Copy Failed. Please Retry.' }
};

// initContactAnimation: 타이틀 섹션과 콘텐츠에 fadeInUp 애니메이션를 적용 
function initContactAnimation() {
    fadeInUp(contactTitle, {
        scrollTrigger: {
            trigger: contactTitle,
            start: "top 70%",
            once: true,
            markers: true,
        }
    });

    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: mailCopyBtn,
            start: "top 80%",
            once: true,
            markers: true,
        }
    })

    tl.add(fadeInUp(mailCopyBtn));
    tl.add(fadeInUp(contactSocials));
    tl.add(gsap.from(wordmark, {
        yPercent: 100,
        duration: 0.8,
        ease: "power2.inout",
    }));
}

// copyEmailToClipboard: 이메일 주소를 클립보드에 복사
function copyEmailToClipboard() {
    return navigator.clipboard.writeText(mailAddress.textContent);
}

// handleEmailCopy: 복사 성공 또는 실패를 판단하고 결과를 전달
async function handleEmailCopy() {
    let feedback = COPY_FEEDBACK.copied;

    try {
        await copyEmailToClipboard();
    } catch(error) {
        feedback = COPY_FEEDBACK.failed;
        console.log(error);
    }

    showCopyFeedback(feedback);
}

// showCopyFeedback: 복사가 끝난 시점의 호버 상태에 따라 툴팁 또는 토스트를 선택
function showCopyFeedback(feedback) {
    if (isHovered && canTrackCursor.matches) {
        updateCopyFeedback(mailTooltip, mailTooltipText, feedback);
        return;
    }

    showToast(feedback);
}

// updateCopyFeedback: 표시 요소의 상태 클래스와 문구를 갱신
function updateCopyFeedback(container, textElement, feedback) {
    // 1. 기존 상태 클래스 모두 제거
    container.classList.remove(
        COPY_FEEDBACK.copied.className,
        COPY_FEEDBACK.failed.className
    );
    // 2. 새로운 상태 클래스 추가
    // feedback.className <=> 새로 추가할 클래스명이 있는가?
    if (feedback.className) {
        container.classList.add(feedback.className);
    }

    textElement.textContent = feedback.message;
}

// showToast: 토스트를 표시하고 숨김 타이머를 2초로 다시 설정
function showToast(feedback) {
    updateCopyFeedback(toastContainer, toastMessage, feedback);
    toastContainer.classList.add('is-visible');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toastContainer.classList.remove('is-visible');
    }, 2000);
}

// trackCursor: 버튼 내부의 포인터 좌표를 계산해 툴팁 위치를 갱신
function trackCursor(event) {
    if (!canTrackCursor.matches) {
        return;
    }

    const rect = mailCopyBtn.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mailTooltip.style.left = `${x}px`;
    mailTooltip.style.top = `${y}px`;
}

// handleEmailMouseEnter: 포인터가 이메일 버튼 위에 들어왔음을 기록
function handleEmailMouseEnter() {
    isHovered = true;
}

// resetTooltip: 포인터가 버튼을 벗어나면 툴팁의 상태와 좌표를 초기화
function resetTooltip() {
    isHovered = false;
    updateCopyFeedback(mailTooltip, mailTooltipText, COPY_FEEDBACK.default);

    mailTooltip.style.left = "";
    mailTooltip.style.top = "";
}

// initContact: 이메일 버튼의 클릭과 포인터 이벤트를 등록
export function initContact() {
    initContactAnimation();

    mailCopyBtn.addEventListener('click', handleEmailCopy);
    mailCopyBtn.addEventListener('mousemove', trackCursor);
    mailCopyBtn.addEventListener('mouseenter', handleEmailMouseEnter);
    mailCopyBtn.addEventListener('mouseleave', resetTooltip);
}
