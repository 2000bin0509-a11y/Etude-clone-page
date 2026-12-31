// 메인 페이지 전용 (common.js 다음에 불러옵니다)
const track = document.querySelector('.track'), bar = document.querySelector('.short'), hits = document.querySelector('.hits'), slides = [...track.children];
let now = 0, timer;
function go(i) {
    now = (i + slides.length) % slides.length;
    bar.style.transform = `translateX(${now * 100}%)`;
    slides.forEach((s, n) => { s.inert = n !== now; s.classList.toggle('on', n === now) });
    clearInterval(timer);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) timer = setInterval(() => go(now + 1), 7500);
}
slides.forEach((_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', `${i + 1}번 슬라이드`); b.onclick = () => go(i); b.onmouseenter = () => { go(i); clearInterval(timer) }; b.onmouseleave = () => go(now); hits.append(b) });
go(0);
// 옵션 버튼: 선택 테두리 표시 + 상품 이미지 교체
document.querySelectorAll('.swatches button').forEach(b => b.addEventListener('click', () => {
    const card = b.closest('.card, .new-card');
    card.querySelectorAll('.swatches button').forEach(o => o.setAttribute('aria-pressed', o === b));
    card.querySelector('.thumb').src = b.dataset.img;
    if (b.dataset.model) card.querySelector('.model').src = b.dataset.model;
    card.querySelector('.num').textContent = b.dataset.price;
    // 신상품: 상품명은 그대로 두고 아래에 색상명 표시 / 순정: 용량에 맞는 상품명으로 교체
    if (card.matches('.new-card')) {
        let color = card.querySelector('.new-color');
        if (!color) {
            color = document.createElement('p');
            color.className = 'new-color';
            color.setAttribute('aria-live', 'polite');
            card.querySelector('h3').after(color);
        }
        const no = [...b.parentElement.children].indexOf(b) + 1;
        color.textContent = b.dataset.color ? `${String(no).padStart(2, '0')} ${b.dataset.color}` : '';
    } else if (b.dataset.name) card.querySelector('h3').textContent = b.dataset.name;
}));
// 신상품 슬라이더: 한 칸씩 이동, 끝에서는 처음으로
let pos = 0;
const list = document.querySelector('.view ul'), phone = matchMedia('(max-width:600px)');
// 화면에 보이는 카드 수: 전체 화면 4, 태블릿 3, 휴대폰 2
const shown = () => phone.matches ? 2 : mobile.matches ? 3 : 4;
function move(d) {
    const last = list.children.length - shown();
    pos = d ? (pos + d + last + 1) % (last + 1) : Math.min(pos, last);
    list.style.setProperty('--n', pos);
    [...list.children].forEach((c, i) => c.inert = i < pos || i >= pos + shown());
}
document.querySelector('.prev').onclick = () => move(-1);
document.querySelector('.next-btn').onclick = () => move(1);
move(0);
// 화면 크기가 바뀌면 슬라이더 상태를 다시 맞춤
[mobile, phone].forEach(q => q.addEventListener('change', () => move(0)));
// 손가락으로 밀어서 넘기기
let startX = null;
const view = document.querySelector('.view');
view.addEventListener('touchstart', e => startX = e.touches[0].clientX, { passive: true });
view.addEventListener('touchend', e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1);
    startX = null;
});
// SNS 배너 슬라이더
const snsTrack = document.querySelector('.banner-track');
const snsDots = document.querySelectorAll('.sns-dots button');

let snsIndex = 0;
let snsTimer;

function moveSns(index) {
    snsIndex = index;

    snsTrack.style.transition = 'transform .5s ease';
    snsTrack.style.transform = `translateX(-${index * 25}%)`;

    // 현재 배너에 해당하는 점 활성화
    snsDots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index % 3);
    });
}

function startSns() {
    clearInterval(snsTimer);

    snsTimer = setInterval(() => {
        snsIndex++;

        if (snsIndex === 3) {
            moveSns(3);

            setTimeout(() => {
                snsTrack.style.transition = 'none';
                snsTrack.style.transform = 'translateX(0)';

                snsIndex = 0;

                snsDots.forEach((dot, i) => {
                    dot.classList.toggle('active', i === 0);
                });

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        snsTrack.style.transition = 'transform .5s ease';
                    });
                });
            }, 500);
        } else {
            moveSns(snsIndex);
        }
    }, 3000);
}

// 점 클릭 이벤트
snsDots.forEach((button, index) => {
    button.addEventListener('click', () => {
        moveSns(index);
        startSns();
    });
});

startSns();
// 인기 상품(작은 화면): 가운데 1개를 크게 보여주고 순환
const popular = document.querySelector('.popular'), pList = popular.querySelector('ul'), products = [...pList.children];
const dots = document.createElement('div');
dots.className = 'dots';
popular.append(dots);
let pNow = 0;
function showProduct(i) {
    const n = products.length;
    pNow = (i + n) % n;
    products.forEach((el, k) => {
        // 가운데에서 몇 칸 떨어졌는지 (-2 ~ 2)
        const o = ((k - pNow + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
        el.style.setProperty('--o', o); el.classList.toggle('on', !o);
        el.style.setProperty('--s', o ? .6 : 1);
        el.style.setProperty('--a', Math.abs(o) > 1 ? 0 : o ? .4 : 1);
        el.style.zIndex = 5 - Math.abs(o);
        el.inert = mobile.matches && Math.abs(o) > 1;
    });
    [...dots.children].forEach((d, k) => d.setAttribute('aria-current', k === pNow));
}
products.forEach((el, k) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', `${k + 1}번 상품`);
    d.onclick = () => showProduct(k);
    dots.append(d);
});
let downX = null, swiped = false;
pList.addEventListener('pointerdown', e => { downX = e.clientX; swiped = false; });
addEventListener('pointerup', e => {
    if (downX === null) return;
    const dx = e.clientX - downX;
    downX = null;
    if (mobile.matches && Math.abs(dx) > 40) { swiped = true; showProduct(pNow + (dx < 0 ? 1 : -1)); }
});
addEventListener('pointercancel', () => downX = null);
pList.addEventListener('dragstart', e => e.preventDefault());
// 양옆 상품을 누르면 가운데로
products.forEach((el, k) => el.addEventListener('click', e => {
    if (!mobile.matches) return;
    // 옆에 있는 상품을 누르거나 밀었을 때는 페이지를 이동하지 않음
    if (swiped || k !== pNow) e.preventDefault();
    if (!swiped) showProduct(k);
}));
mobile.addEventListener('change', () => showProduct(pNow));
showProduct(0);

/* 상품 페이지에서 돌아왔을 때: 보던 위치, 슬라이드, 선택한 색상 버튼을 그대로 되살림 */
const swatchButtons = [...document.querySelectorAll('.swatches button')];
addEventListener('pagehide', () => {
    const picked = swatchButtons.flatMap((b, i) => b.getAttribute('aria-pressed') === 'true' ? [i] : []);
    try { sessionStorage.setItem('main-state', JSON.stringify({ y: scrollY, pos, pNow, picked, now })); } catch { }
});
(() => {
    let state, back;
    try {
        state = JSON.parse(sessionStorage.getItem('main-state'));
        back = sessionStorage.getItem('main-return');
        sessionStorage.removeItem('main-return');
    } catch { }
    if (!state || !(back || performance.getEntriesByType('navigation')[0]?.type === 'back_forward')) return;
    history.scrollRestoration = 'manual';
    state.picked.forEach(i => swatchButtons[i]?.click());
    pos = state.pos;
    move(0);
    showProduct(state.pNow);
    go(state.now || 0);
    const restore = () => scrollTo({ top: state.y, behavior: 'instant' });
    restore();
    addEventListener('load', () => requestAnimationFrame(restore), { once: true });
})();

/* 휴대폰·터치 화면: 호버 대신 탭하면 이미지가 커짐. 링크가 있으면 커진 뒤에 이동 */
const touch = matchMedia('(hover:none), (max-width:600px)');
const zoomTargets = () => document.querySelectorAll('.zoom');
document.addEventListener('click', e => {
    if (!touch.matches || e.defaultPrevented) return;
    const el = e.target.closest('.product, .box, .gift-wrap');
    if (!el) return;
    const link = e.target.closest('a');
    const href = link?.getAttribute('href');
    zoomTargets().forEach(o => o !== el && o.classList.remove('zoom'));
    if (!href || href === '#') {
        e.preventDefault();
        el.classList.toggle('zoom');
        return;
    }
    e.preventDefault();
    el.classList.add('zoom');
    setTimeout(() => location.href = link.href, 350);
});
addEventListener('pageshow', () => zoomTargets().forEach(o => o.classList.remove('zoom')));
