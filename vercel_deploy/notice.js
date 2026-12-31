/* 비공식 안내창: 처음 접속했을 때 한 번만 보여줍니다. 문구는 아래에서 고치세요. */
(() => {
    let seen;
    try { seen = sessionStorage.getItem('notice-seen'); } catch { }
    if (seen) return;
    const box = document.createElement('dialog');
    box.className = 'notice-modal';
    box.setAttribute('aria-labelledby', 'notice-title');
    box.innerHTML = `
        <h2 id="notice-title">비공식 리디자인 시안입니다</h2>
        <p>개인 학습·포트폴리오용으로 만든 페이지이며<br>에뛰드 공식 사이트가 아닙니다.</p>
        <form method="dialog"><button autofocus>확인</button></form>`;
    box.addEventListener('close', () => {
        try { sessionStorage.setItem('notice-seen', '1'); } catch { }
        box.remove();
    });
    document.body.append(box);
    box.showModal();
})();
