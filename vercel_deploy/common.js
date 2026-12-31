// 모든 페이지에서 쓰는 기능 (네비게이션, 메뉴, 검색, 푸터, FAB)
const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 0);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
// 스크롤바를 뺀 실제 너비로 배율 계산
const mobile = matchMedia('(max-width:1024px)');
// 전체 메뉴를 세로 목록으로 보여주는 너비
const compactNav = matchMedia('(max-width:1200px)');
function fit() {
    const r = document.documentElement;
    r.style.setProperty('--cw', document.body.clientWidth + 'px'); // 스크롤바를 뺀 너비
    if (mobile.matches) r.style.removeProperty('--u');
    else r.style.setProperty('--u', r.clientWidth / 1920 + 'px');
}
addEventListener('resize', fit); fit();
// 전체 메뉴 모달
const gnb = document.getElementById('gnb'), menuBtn = document.querySelector('.menu-btn'), rows = [...gnb.querySelectorAll('.gnb-list>li')];
function showSub(row) {
    rows.forEach(r => {
        r.classList.toggle('on', r === row);
        const b = r.querySelector('.gnb-main');
        if (b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', r === row);
    });
}
function setMenu(open) {
    gnb.classList.toggle('open', open);
    nav.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴');
    if (!open) showSub(null);
}
menuBtn.onclick = () => setMenu(!gnb.classList.contains('open'));
rows.forEach(r => {
    const b = r.querySelector('.gnb-main');
    b.addEventListener('mouseenter', () => showSub(r));
    b.addEventListener('focus', () => showSub(r));
    b.addEventListener('click', () => showSub(r));
});
gnb.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false) });
// 호버 영역을 벗어나면 원래 상태로. 메뉴 줄 사이, 서브로 가는 길은 유지
const gnbList = gnb.querySelector('.gnb-list');
gnb.addEventListener('mousemove', e => {
    const row = rows.find(r => r.classList.contains('on'));
    if (!row || compactNav.matches || e.target.closest('.gnb-main,.gnb-sub')) return;
    const l = gnbList.getBoundingClientRect(), x = e.clientX, y = e.clientY;
    if (x <= l.right && y >= l.top && y <= l.bottom) return;
    const sub = row.querySelector('.gnb-sub');
    if (sub) {
        const s = sub.getBoundingClientRect();
        if (x > l.right && x <= s.right + 20 && y >= l.top - 20 && y <= Math.max(s.bottom, row.getBoundingClientRect().bottom)) return;
    }
    showSub(null);
});
gnb.addEventListener('mouseleave', () => { if (!compactNav.matches) showSub(null) });
addEventListener('keydown', e => { if (e.key === 'Escape' && gnb.classList.contains('open')) { setMenu(false); menuBtn.focus() } });
// 검색 모달: 열려 있는 동안 뒤 페이지 스크롤 잠금
if (document.getElementById('search')) {
    const search = document.getElementById('search'), searchBtn = document.querySelector('.search-btn'), input = search.querySelector('input');
    function setSearch(open) {
        if (open) setMenu(false);
        search.classList.toggle('open', open);
        document.documentElement.classList.toggle('lock', open);
        document.querySelectorAll('.nav,.gnb,main,.footer').forEach(el => el.inert = open);
        if (open) setTimeout(() => input.focus({ preventScroll: true }), 50); else searchBtn.focus({ preventScroll: true });
    }
    searchBtn.onclick = () => setSearch(true);
    search.querySelector('.q-close').onclick = () => setSearch(false);
    search.addEventListener('click', e => { if (e.target === search) setSearch(false) });
    search.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    search.querySelector('form').onsubmit = e => e.preventDefault();
    search.querySelectorAll('.q-chip').forEach(c => c.onclick = () => { input.value = c.textContent; input.focus() });
    addEventListener('keydown', e => { if (e.key === 'Escape' && search.classList.contains('open')) { e.preventDefault(); setSearch(false) } });
}
// 푸터의 Family site / site Map: 바깥을 누르거나 Esc를 누르면 닫기
const dropMenus = document.querySelectorAll('.drop-menu');
document.addEventListener('pointerdown', e => dropMenus.forEach(m => { if (!m.contains(e.target)) m.open = false; }));
addEventListener('keydown', e => { if (e.key === 'Escape') dropMenus.forEach(m => m.open = false); });

// 우측 하단 FAB
if (document.querySelector('.fab')) {
    const fab = document.querySelector('.fab');
    const fabDim = document.querySelector('.fab-dim');
    const fabToggle = fab.querySelector('.fab-toggle');
    const fabTop = fab.querySelector('.fab-top');
    function openFab(on) {
        fab.classList.toggle('open', on);
        fabDim.classList.toggle('open', on);
        fabToggle.setAttribute('aria-expanded', on);
        fabToggle.setAttribute('aria-label', on ? '빠른 메뉴 닫기' : '빠른 메뉴 열기');
    }
    const goTop = () => scrollTo({ top: 0, behavior: 'smooth' });
    fabToggle.addEventListener('click', () => openFab(!fab.classList.contains('open')));
    fabDim.addEventListener('click', () => openFab(false));
    addEventListener('keydown', e => { if (e.key === 'Escape') openFab(false); });
    fab.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
        openFab(false);
        if (b.dataset.go === 'top') goTop();
        else document.querySelector(b.dataset.go).scrollIntoView({ behavior: 'smooth' });
    }));
    fabTop.addEventListener('click', goTop);
    // 맨 위에서는 위로 가기 버튼을 숨김
    const showTop = () => fabTop.classList.toggle('hide', scrollY < 200);
    addEventListener('scroll', showTop, { passive: true });
    showTop();
}

// 상단 메뉴 모달 (메뉴가 보이는 1200px 초과 화면)
const megas = [...document.querySelectorAll('.mega-btn')].map(btn => ({ btn, panel: document.getElementById(btn.getAttribute('aria-controls')) }));
let megaTimer;
// target만 열고 나머지는 닫기 (없으면 모두 닫기)
function setMega(target) {
    clearTimeout(megaTimer);
    megas.forEach(m => {
        m.panel.classList.toggle('open', m === target);
        m.btn.setAttribute('aria-expanded', m === target);
    });
    nav.classList.toggle('mega-open', !!target);
}
const openMega = () => megas.find(m => m.panel.classList.contains('open'));
const leaveMega = () => { clearTimeout(megaTimer); megaTimer = setTimeout(() => setMega(), 200); };
megas.forEach(m => {
    const { btn, panel } = m;
    btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') setMega(m); });
    panel.addEventListener('pointerenter', () => clearTimeout(megaTimer));
    [btn, panel].forEach(el => el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leaveMega(); }));
    btn.addEventListener('click', e => {
        e.preventDefault();
        if (e.pointerType === 'mouse') return setMega(m);
        const open = openMega() !== m;
        setMega(open ? m : null);
        if (e.detail === 0 && open) setTimeout(() => panel.querySelector('a').focus(), 50); // 키보드로 연 경우
    });
    panel.addEventListener('focusout', e => { if (e.relatedTarget && !panel.contains(e.relatedTarget) && e.relatedTarget !== btn) setMega(); });
});
document.addEventListener('pointerdown', e => { if (!megas.some(m => m.btn.contains(e.target) || m.panel.contains(e.target))) setMega(); });
document.querySelectorAll('.menu a:not(.mega-btn), .icons button').forEach(el => el.addEventListener('pointerenter', () => setMega()));
document.querySelectorAll('.icons button').forEach(el => el.addEventListener('click', () => setMega()));
addEventListener('keydown', e => { const m = openMega(); if (e.key === 'Escape' && m) { setMega(); m.btn.focus(); } });
compactNav.addEventListener('change', () => setMega());
