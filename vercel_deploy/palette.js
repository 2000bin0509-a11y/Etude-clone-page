// 상품 상세 전용 (common.js 다음에 불러옵니다)
const media = document.querySelector('.pd-media');
const photos = [...media.querySelectorAll('.pd-view img')];
const thumbs = [...media.querySelectorAll('.pd-thumbs button')];
const short = media.querySelector('.pd-bar i');
let index = 0;
// 짧은 바 길이 = 긴 바 ÷ 이미지 개수
short.style.width = 100 / photos.length + '%';

function show(i) {
    index = (i + photos.length) % photos.length;
    photos.forEach((img, k) => img.classList.toggle('on', k === index));
    thumbs.forEach((b, k) => b.setAttribute('aria-current', k === index));
    short.style.transform = `translateX(${index * 100}%)`;
}
thumbs.forEach((b, k) => b.addEventListener('click', () => show(k)));
media.querySelector('.pd-prev').addEventListener('click', () => show(index - 1));
media.querySelector('.pd-next').addEventListener('click', () => show(index + 1));
// 손가락으로 밀어서 넘기기
let touchX = null;
media.addEventListener('touchstart', e => touchX = e.touches[0].clientX, { passive: true });
media.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
});

// 색상 선택
const colors = document.querySelectorAll('.pd-swatches button');
colors.forEach(b => b.addEventListener('click', () => {
    colors.forEach(o => o.setAttribute('aria-pressed', o === b));
    // OPTION 라벨 오른쪽에 번호, 색상 이름, 가격 표시
    const picked = document.querySelector('.pd-picked');
    if (picked) { // 번호·이름 표시가 없는 페이지는 이미지만 교체
    picked.querySelector('.pd-picked-num').textContent = b.dataset.num || '';
    picked.querySelector('.pd-picked-name').textContent = b.dataset.name;
    picked.querySelector('.pd-picked-price').textContent = b.dataset.price ? b.dataset.price + '원' : document.querySelector('.pd-price strong').textContent + '원';
    picked.hidden = false;
    }
    // 옵션 이미지가 있으면 첫 번째(상품) 이미지만 교체하고 그 화면으로 이동
    if (!b.dataset.img) return;
    [photos[0], thumbs[0].querySelector('img')].forEach(img => {
        img.src = b.dataset.img;
        img.classList.toggle('contain', b.dataset.fit === 'contain');
    });
    show(0);
}));

// 링크 버튼: 주소 복사
const copy = document.querySelector('.pd-copy');
copy.addEventListener('click', () => {
    navigator.clipboard?.writeText(location.href).then(() => {
        copy.classList.add('copied');
        setTimeout(() => copy.classList.remove('copied'), 1500);
    }).catch(() => {});
});

// 상단 검색창 (검색 결과 페이지가 아직 없어 이동하지 않음)
document.querySelector('.nav-search').addEventListener('submit', e => e.preventDefault());

// 휴대폰: 아래로 내리면 검색창을 접고, 서치 아이콘을 누르면 다시 펼치기
const search = document.querySelector('.nav-search');
const field = search.querySelector('input');
function compactSearch() {
    const down = scrollY > 12;
    nav.classList.toggle('pd-compact', down);
    if (!down || document.activeElement !== field) nav.classList.remove('pd-search-open');
}
addEventListener('scroll', compactSearch, { passive: true });
compactSearch();
const toggle = search.querySelector('button');
// 버튼을 누르는 순간 입력란이 먼저 닫히지 않도록 포커스 유지
toggle.addEventListener('mousedown', e => { if (mobile.matches) e.preventDefault(); });
toggle.addEventListener('click', e => {
    if (!mobile.matches) return;
    e.preventDefault();
    const open = !nav.classList.contains('pd-compact') || nav.classList.contains('pd-search-open');
    nav.classList.add('pd-compact');
    nav.classList.toggle('pd-search-open', !open);
    if (open) field.blur();
    else field.focus({ preventScroll: true });
});
// 비워 둔 채 다른 곳을 누르면 다시 접기
field.addEventListener('blur', () => { if (!field.value) nav.classList.remove('pd-search-open'); });

// 휴대폰: 좌우 버튼을 누르면 잠깐 진해지기
media.querySelectorAll('.pd-arrow').forEach(b => {
    let timer;
    b.addEventListener('click', () => {
        if (!mobile.matches) return;
        clearTimeout(timer);
        b.classList.add('tap');
        timer = setTimeout(() => { b.classList.remove('tap'); b.blur(); }, 350);
    });
});

// 검색창이 열리거나 닫힐 때 서치 아이콘 살짝 떨기
const searchIcon = search.querySelector('button');
const isOpen = () => !nav.classList.contains('pd-compact') || nav.classList.contains('pd-search-open');
let wasOpen = isOpen();
new MutationObserver(() => {
    if (isOpen() === wasOpen) return;
    wasOpen = isOpen();
    if (!mobile.matches) return;
    searchIcon.classList.remove('shake');
    void searchIcon.offsetWidth; // 애니메이션 다시 시작
    searchIcon.classList.add('shake');
}).observe(nav, { attributes: true, attributeFilter: ['class'] });

/* 뒤로 가기: 메인에서 들어왔으면 이전 화면으로 돌아감. 이전 화면이 없으면 메인(href)으로 이동 */
document.querySelector('.pd-back')?.addEventListener('click', e => {
    let fromMain = false;
    try { fromMain = !!sessionStorage.getItem('main-state'); sessionStorage.setItem('main-return', '1'); } catch { }
    const canBack = window.navigation ? navigation.canGoBack : fromMain && history.length > 1;
    if (canBack) {
        e.preventDefault();
        history.back();
    }
});
