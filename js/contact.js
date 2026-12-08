// contact section

// DOM elements
const mailCopyBtn = document.querySelector('.contact__email-copy');
const mailAddress = document.querySelector('.contact__email-address');
const mailTooltip = document.querySelector('.contact__tooltip');
const mailTooltipText = document.querySelector('.contact__tooltip-text');
const toastContainer = document.querySelector('.toast');
const toastMessage = document.querySelector('.toast__message');

let isHovered = false;
// 커서 추적 조건 추가: 768px 이상, 호버 가능 화면, 마우스로 조작 가능한 환경
const canTrackCursor = window.matchMedia(
    '(min-width: 768px) and (hover: hover) and (pointer: fine)'
);
// 커서의 현재 위치 좌표에 따라 툴팁을 표시하는 mousemove 이벤트 리스너 등록
mailCopyBtn.addEventListener('mousemove', (e) => {
    if(canTrackCursor.matches) {
        const rect = mailCopyBtn.getBoundingClientRect();
        // x, y 좌표값 구하기
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
    
        mailTooltip.style.left = `${x}px`
        mailTooltip.style.top = `${y}px`
    }
})

// showToast(): 복사 성공/실패 메시지를 출력하는 토스트 표시
let toastTimer;

function showToast(status) {
    toastContainer.classList.remove('is-copied', 'is-failed');
    toastContainer.classList.add(status, 'is-visible');

    if(status === 'is-copied') {
        toastMessage.textContent = "Copied!"
    } else if(status === 'is-failed') {
        toastMessage.textContent = "Copy Failed. Please Retry."
    }

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toastContainer.classList.remove('is-visible');
    }, 2000);
}

// copyEmailToClipboard(): 이메일 버튼 클릭 시 이메일 주소 복사
// navigator.clipboard API의 반환값은 promise이므로 async/await를 사용
function copyEmailToClipboard() {
    return navigator.clipboard.writeText(mailAddress.textContent);
}

// handleEmailCopy(): 이메일 복사 후 툴팁 텍스트 변경
async function handleEmailCopy() {
    try {
        await copyEmailToClipboard();
        if(isHovered && canTrackCursor.matches) {
            mailTooltipText.textContent = "Copied!";
            mailTooltip.classList.remove('is-failed');
            mailTooltip.classList.add('is-copied');
        } else {
            showToast('is-copied');
        }
    } catch(error) {
        if(isHovered && canTrackCursor.matches) {
            mailTooltipText.textContent = "Copy Failed. Please retry.";
            mailTooltip.classList.remove('is-copied');
            mailTooltip.classList.add('is-failed');
        } else {
            showToast('is-failed');
        }
        console.log(error);
    }
}

// resetTooltipText(): 마우스가 버튼에서 벗어날 때 툴팁 텍스트 초기화
function resetTooltip(){
    mailTooltipText.textContent = "Copy email";
    mailTooltip.classList.remove('is-copied', 'is-failed');

    mailTooltip.style.left = "";
    mailTooltip.style.top = "";
}

// initContact(): 초기화 함수
export function initContact(){
    mailCopyBtn.addEventListener('click', handleEmailCopy);

    mailCopyBtn.addEventListener('mouseleave', () => {
        isHovered = false;
        resetTooltip();
    });
    mailCopyBtn.addEventListener('mouseenter', () => {
         isHovered = true;
    });
} 