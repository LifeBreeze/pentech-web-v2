/* 언어: 한국어(기본) / 영어. 고른 언어는 이 브라우저에 기억한다. 영어로 바꾸는 일은 i18n.js가 맡는다 */
var LANG = (function () {
  try {
    var m = /[?&]lang=(en|ko)/.exec(location.search);
    if (m) { localStorage.setItem('pentech-lang', m[1]); return m[1]; }
    return localStorage.getItem('pentech-lang') === 'en' ? 'en' : 'ko';
  } catch (e) { return 'ko'; }
})();
document.documentElement.lang = LANG;
function T(s) { return window.__tr ? window.__tr(s) : s; }
function setLang(l) {
  try { localStorage.setItem('pentech-lang', l); } catch (e) {}
  var u = new URL(location.href); u.searchParams.delete('lang');
  if (u.href === location.href) location.reload(); else location.href = u.href;
}

/* 모든 페이지 공통: 머리 · 푸터 · ☰ · 맨 위로 · 사진 크게 보기 · 영상 창 · 나타나기 효과 */
document.documentElement.classList.add('js', 'navy-head');   // navy-head: 모든 페이지 같은 남색 머리글 (style.css 맨 끝)

function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function $(s, el) { return (el || document).querySelector(s); }
function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
/* 주소 화면 표시용: '27-1' 같은 번지가 '-' 뒤에서 줄이 나뉘지 않게 보이지 않는 연결 글자(U+2060)를 끼움. 복사 · 지도 검색에는 원래 주소를 씀 */
function addrText(a) { var wj = String.fromCharCode(0x2060); return a.replace(/(\d)-(\d)/g, '$1' + wj + '-' + wj + '$2'); }
function techById(id) { for (var i = 0; i < TECH.length; i++) if (TECH[i].id === id) return TECH[i]; return null; }
function ytThumb(id) { return 'https://img.youtube.com/vi/' + id + '/hqdefault.jpg'; }
function videoById(id) { for (var i = 0; i < VIDEOS.length; i++) if (VIDEOS[i][2] === id) return VIDEOS[i]; return null; }

var ICON = {
  caret: '<svg class="caret" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  arr: '<span class="arr" aria-hidden="true">→</span>',
  phone: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
  up: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  zoom: '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 16l4.5 4.5M11 8v6M8 11h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  prev: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  next: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
};

var NAV = [
  { key: 'tech', label: '기술공법', href: 'tech.html?id=roof', sub: TECH.map(function (t) { return [t.name, 'tech.html?id=' + t.id, t.area]; }) },
  { key: 'cases', label: '시공사례', href: 'cases.html', sub: [['지붕방수', 'cases.html#roof', '루프가드'], ['외벽보수 · 방수', 'cases.html#wall', '월터가드'], ['바닥재', 'cases.html#floor', '펜터가드 외']] },
  { key: 'about', label: '회사소개', href: 'ceo.html', sub: [['CEO 인사말', 'ceo.html'], ['회사소개', 'company.html'], ['연혁', 'history.html'], ['비전 · ESG', 'vision.html'], ['특허 및 인증', 'cert.html'], ['회사 위치', 'location.html']] },
  { key: 'partner', label: '협력기업', href: 'partners.html', sub: [['협약사 리스트', 'partners.html#list'], ['협약 문의', 'contact.html?kind=협약#inquiry']] },
  { key: 'news', label: '소식', href: 'news.html', sub: [['언론보도', 'news.html#press'], ['블로그 · 유튜브', 'news.html#channels']] },
  { key: 'contact', label: '고객지원', href: 'contact.html', sub: [['견적/협약 문의', 'contact.html#inquiry'], ['시방서', 'spec.html'], ['자주 묻는 질문', 'faq.html']] }
];

function logoHTML() {
  // 회사 원래 로고 (pentech.kr)
  // 영어 화면에서는 영문 로고(PENTECH PAINT TECHNOLOGY)
  if (LANG === 'en') return '<a class="logo logo-en" href="index.html" aria-label="Pentech home"><img src="images/logo-en.png" alt="Pentech Paint Technology" width="950" height="226"></a>';
  return '<a class="logo" href="index.html" aria-label="(주)펜테크 홈"><img src="images/logo.png" alt="(주)펜테크 Paint Technology" width="632" height="172"></a>';
}

function buildChrome() {
  var page = document.body.getAttribute('data-page');

  var gnb = NAV.map(function (n) {
    var cur = n.key === page ? ' aria-current="page"' : '';
    var sub = '<div class="sub">' + n.sub.map(function (s) { return '<a href="' + s[1] + '">' + esc(s[0]) + (s[2] ? '<small>' + esc(s[2]) + '</small>' : '') + '</a>'; }).join('') + '</div>';
    return '<li><a href="' + n.href + '"' + cur + '>' + n.label + ICON.caret + '</a>' + sub + '</li>';
  }).join('');
  var head = document.createElement('header');
  head.className = 'head';
  head.innerHTML = '<div class="wrap">' + logoHTML() +
    '<nav aria-label="주 메뉴" style="height:100%"><ul class="gnb">' + gnb + '</ul></nav>' +
    '<div class="head-cta"><a class="tel-pill" href="contact.html#inquiry">견적 · 협약 문의 <span class="arr">→</span></a>' +
    '<div class="lang" role="group" aria-label="언어 선택"><button type="button" data-l="ko" aria-pressed="' + (LANG === 'ko') + '" lang="ko">KR</button><span aria-hidden="true"></span><button type="button" data-l="en" aria-pressed="' + (LANG === 'en') + '" lang="en">EN</button></div></div>' +
    '<button class="burger" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mnav"><span></span><span></span><span></span></button></div>';

  var mnav = document.createElement('nav');
  mnav.className = 'mnav'; mnav.id = 'mnav'; mnav.setAttribute('aria-label', '휴대폰 메뉴');
  mnav.innerHTML = '<ul>' + NAV.map(function (n) {
    return '<li><a href="' + n.href + '">' + n.label + '</a><div class="msub">' + n.sub.map(function (s) { return '<a href="' + s[1] + '">' + esc(s[0]) + '</a>'; }).join('') + '</div></li>';
  }).join('') + '</ul><a class="btn btn-blue" href="contact.html#inquiry">견적 문의하기</a><a class="btn btn-line" href="tel:' + PHONE + '">' + ICON.phone + ' ' + PHONE + '</a>';

  document.body.insertBefore(mnav, document.body.firstChild);
  document.body.insertBefore(head, document.body.firstChild);

  var foot = document.createElement('footer');
  foot.className = 'foot';
  foot.innerHTML = '<div class="wrap">' +
    '<div>' + logoHTML() + '<p style="margin-top:16px;max-width:360px">건물의 상처를 발견하고, 치유하며, 오래도록 지켜냅니다. 지붕부터 외벽, 바닥, 지하주차장까지 — 건설보수 전문 기업 (주)펜테크.</p></div>' +
    '<div><h4>찾아오시는 곳</h4><ul>' + OFFICES.map(function (o) { return '<li><b>' + o.name + '</b><br>' + addrText(o.addr) + '</li>'; }).join('') + '</ul></div>' +
    '<div><h4>고객 문의</h4><a class="big-tel" href="tel:' + PHONE + '">' + PHONE + '</a><ul><li><a href="contact.html#inquiry">견적 문의</a><span class="sep"> · </span><a href="faq.html">자주 묻는 질문</a></li>' +
    '<li><a href="' + BLOG + '" target="_blank" rel="noopener">네이버 블로그</a><span class="sep"> · </span><a href="' + YOUTUBE + '" target="_blank" rel="noopener">유튜브 옥상남TV</a></li></ul></div>' +
    '</div>' +
    '<div class="ft-bot"><div class="wrap"><p>© Pentech Co., Ltd. All rights reserved.</p></div></div>';   // 글씨는 위 소개 글과 같은 왼쪽 선
  document.body.appendChild(foot);
  // 바닥글 '고객 문의' 링크 첫 줄을 왼쪽 '찾아오시는 곳'의 제2공장 줄에 맞춤 (두 칸이 옆으로 나란할 때만, 큰 전화번호 높이가 화면마다 달라 재서 맞춤)
  function alignFoot() {
    var cols = foot.querySelectorAll('.wrap > div'), L = cols[1], Rt = cols[2];
    var li2 = L && L.querySelectorAll('li')[1], ul = Rt && Rt.querySelector('ul');
    if (!li2 || !ul) return;
    var tel = Rt.querySelector('.big-tel');
    ul.style.marginTop = ''; if (tel) tel.style.marginBottom = '';
    foot.classList.remove('is-split');
    if (Math.abs(L.getBoundingClientRect().top - Rt.getBoundingClientRect().top) > 2) return;   // 위아래로 쌓인 화면은 그대로
    if (tel) tel.style.marginBottom = '0px';   // 전화번호 아래 여백과 겹치지(마진 상쇄) 않게, 간격은 아래 margin-top 하나로만
    // 왼쪽 제2공장 주소가 두 줄이면(좁은 화면) 오른쪽도 '네이버 블로그 / 유튜브 옥상남TV' 두 줄로 나눠 줄 수를 맞춤
    var rr = document.createRange(); rr.selectNodeContents(li2);
    var tops = {}; [].forEach.call(rr.getClientRects(), function (c) { tops[Math.round(c.top / 4)] = 1; });
    if (Object.keys(tops).length >= 3) foot.classList.add('is-split');
    // 칸 위치가 아니라 글자 줄 위치로 맞춤 (왼쪽 칸 안쪽 여백이 화면마다 달라도 글자 줄끼리 맞음)
    function lineTop(el) { var r = document.createRange(); r.selectNodeContents(el); var c = r.getClientRects(); return c.length ? c[0].top : el.getBoundingClientRect().top; }
    // 나타나는 효과(살짝 위로 움직임) 도중에 재도 어긋나지 않게, 움직임과 상관없는 문서 속 위치(offsetTop)를 기준으로
    function docTop(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
    var a = ul.querySelector('a') || ul;
    // 맞춘 뒤 다시 재서 남은 차이를 더함 (소수점 · 줄바꿈 변화 대비)
    var mt = 0;
    for (var i = 0; i < 3; i++) {
      var want = docTop(li2) + lineTop(li2) - li2.getBoundingClientRect().top;
      var now = docTop(ul) + lineTop(a) - ul.getBoundingClientRect().top;
      if (Math.abs(want - now) < 0.5) break;
      mt += want - now;
      ul.style.marginTop = mt.toFixed(1) + 'px';
    }
  }
  alignFoot();
  window.addEventListener('resize', alignFoot);
  window.addEventListener('load', function () { alignFoot(); setTimeout(alignFoot, 400); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignFoot);
  /* 빠른 메뉴: 맨 위로 버튼 위에 자료실 · 진단문의 · 전화 (PC 만, 휴대폰은 아래 띠가 대신) */
  var quick = document.createElement('nav');
  quick.className = 'quick'; quick.setAttribute('aria-label', '빠른 메뉴');
  quick.innerHTML =
    '<a href="spec.html"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg><span>자료실</span></a>' +
    '<a href="contact.html#inquiry"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 5.5h15v10.5h-9l-4.5 3.5v-3.5h-1.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg><span>진단문의</span></a>' +
    '<a href="contact.html#call"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 3.8l2.4.4 1.2 3.7-1.9 1.6a12.5 12.5 0 0 0 5.6 5.6l1.6-1.9 3.7 1.2.4 2.4c.1.9-.6 1.7-1.5 1.8C10.6 19.2 4.8 13.4 5.4 5.3c.1-.9.9-1.6 1.8-1.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><span>전화</span></a>';
  document.body.appendChild(quick);

  var top = document.createElement('button');
  top.className = 'to-top'; top.setAttribute('aria-label', '맨 위로'); top.innerHTML = ICON.up;
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(top);

  var bar = document.createElement('div');
  bar.className = 'mbar';
  bar.innerHTML = '<a class="btn btn-line" href="tel:' + PHONE + '">' + ICON.phone + ' 전화</a><a class="btn btn-blue" href="contact.html#inquiry">견적 문의</a>';
  document.body.appendChild(bar);

  // 휴대폰: 아래 전화 · 견적 문의 띠 대신 오른쪽 아래 둥근 버튼 하나. 누르면 자료실 · 견적 문의 · 전화 세 개가 위로 펼쳐짐
  var qs = quick.querySelectorAll('svg');
  var fab = document.createElement('div');
  fab.className = 'qfab';
  fab.innerHTML =
    '<nav class="qfab-menu" id="qfabMenu" aria-label="' + T('빠른 메뉴') + '">' +
      '<a href="spec.html"><span>자료실</span><i>' + qs[0].outerHTML + '</i></a>' +
      '<a href="contact.html#inquiry"><span>견적 문의</span><i>' + qs[1].outerHTML + '</i></a>' +
      '<a href="tel:' + PHONE + '"><span>전화</span><i>' + qs[2].outerHTML + '</i></a>' +
    '</nav>' +
    '<button type="button" class="qfab-btn" aria-expanded="false" aria-controls="qfabMenu" aria-label="' + T('문의 메뉴 열기') + '">' +
      '<svg class="ic" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 5.5h15v10.5h-9l-4.5 3.5v-3.5h-1.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="8.5" cy="10.8" r="1.1" fill="currentColor"/><circle cx="12" cy="10.8" r="1.1" fill="currentColor"/><circle cx="15.5" cy="10.8" r="1.1" fill="currentColor"/></svg>' +
      '<svg class="x" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' +
    '</button>';
  var dim = document.createElement('div'); dim.className = 'qfab-dim';
  document.body.appendChild(dim); document.body.appendChild(fab);
  var fabBtn = fab.querySelector('.qfab-btn');
  // PC에서는 전화를 걸 수 없으니 '전화'는 고객지원 전화 안내로 (휴대폰은 바로 전화 걸기)
  var fabTel = fab.querySelector('.qfab-menu a:last-child'), TELQ = window.matchMedia('(max-width: 760px)');
  function telHref() { fabTel.setAttribute('href', TELQ.matches ? 'tel:' + PHONE : 'contact.html#call'); }
  telHref(); if (TELQ.addEventListener) TELQ.addEventListener('change', telHref);
  function setFab(open) {
    fab.classList.toggle('open', open); dim.classList.toggle('show', open); document.body.classList.toggle('qfab-open', open);
    fabBtn.setAttribute('aria-expanded', open); fabBtn.setAttribute('aria-label', T(open ? '문의 메뉴 닫기' : '문의 메뉴 열기'));
    [].forEach.call(fab.querySelectorAll('.qfab-menu a'), function (a) { a.tabIndex = open ? 0 : -1; });
  }
  setFab(false);
  fabBtn.addEventListener('click', function () { setFab(!fab.classList.contains('open')); });
  dim.addEventListener('click', function () { setFab(false); });
  fab.querySelector('.qfab-menu').addEventListener('click', function (e) { if (e.target.closest('a')) setFab(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fab.classList.contains('open')) { setFab(false); fabBtn.focus(); } });

  // ☰
  var burger = $('.burger', head);
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', T(open ? '메뉴 닫기' : '메뉴 열기'));
    if (open) mnav.scrollTop = 0; mnav.classList.toggle('open', open); document.documentElement.style.overflow = open ? 'hidden' : '';   // 스크롤 잠금은 html 에 (body 에 걸면 위에 붙는 머리글이 같이 밀려 올라감)
    document.body.classList.toggle('menu-open', open); topState();
    document.documentElement.style.setProperty('--note-h', '0px');   // 맨 위 안내 띠를 뺐으므로 0
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  mnav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  window.addEventListener('scroll', function () { top.classList.toggle('show', window.scrollY > 500); }, { passive: true });

  // 휴대폰 아래 전화 · 견적 문의 바: 아래로 읽어 내려갈 때는 숨기고, 위로 조금 올리거나 맨 위 · 맨 끝 근처에서는 다시 보여줌
  var lastY = window.scrollY, barHidden = false;
  function setBar(h) { if (h === barHidden) return; barHidden = h; bar.classList.toggle('hide', h); document.body.classList.toggle('mbar-hidden', h); }
  window.addEventListener('scroll', function () {
    var y = window.scrollY, d = y - lastY;
    var nearEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 80;
    if (y < 120 || nearEnd) setBar(false);
    else if (d > 6) setBar(true);
    else if (d < -6) setBar(false);
    if (Math.abs(d) > 6 || y < 120 || nearEnd) lastY = y;   // 아주 작은 흔들림은 무시
  }, { passive: true });
  bar.addEventListener('focusin', function () { setBar(false); });   // 키보드로 들어오면 항상 보이게

  // 페이지 맨 위에서는 헤더를 투명하게 해서 배너 사진과 이어 보이게, 조금만 내려도 흰 헤더로
  function topState() {
    var home = document.body.getAttribute("data-page") === "home";     // 모든 페이지가 흰 헤더 아래에 둥근 배너가 놓이는 구성이라 헤더는 항상 흰색
    head.classList.toggle('is-top', false && window.scrollY < 10 && !home && !document.body.classList.contains('menu-open'));
    head.classList.toggle('scrolled', window.scrollY > 6);
  }
  window.addEventListener('scroll', topState, { passive: true });
  topState();
}

/* ── 사진 칸: 누르면 크게 보기. group이 같은 사진끼리 넘겨 본다 ── */
/* 보정본(2배 확대 + 선명도 보정)이 있는 원래 사이트 사진은 images/hd/ 아래 같은 경로로 바꿔 준다 (목록: js/hd-images.js) */
function hd(u) {
  if (typeof IMG === 'undefined' || typeof HD_IMG === 'undefined' || !u || u.indexOf(IMG) !== 0) return u;
  var r = u.slice(IMG.length);
  return HD_IMG[r] ? 'images/hd/' + r + '?v=3' : u;                  // ?v=2: 사진을 새로 만들었을 때 브라우저가 옛 사진을 쓰지 않게
}

function ph(src, cap, group, extraClass, badge) {
  src = hd(src);
  return '<button type="button" class="ph ' + (extraClass || '') + '" data-src="' + esc(src) + '" data-cap="' + esc(cap || '') + '" data-group="' + esc(group || '') + '">' +
    '<span class="im"><img src="' + esc(src) + '" alt="' + esc(cap || '') + '" loading="lazy"></span>' +
    (badge ? '<span class="badge">' + esc(badge) + '</span>' : '') +
    '<span class="zoom" aria-hidden="true">' + ICON.zoom + '</span>' +
    (cap ? '<span class="cap">' + esc(cap) + '</span>' : '') + '</button>';
}

var modal, modalBox, lastFocus, gallery = [], gIndex = 0;
function buildModal() {
  modal = document.createElement('div');
  modal.className = 'modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', '크게 보기');
  modal.innerHTML = '<div class="modal-box"><button class="modal-x" aria-label="닫기">' + ICON.x + '</button><div class="modal-in"></div></div>';
  document.body.appendChild(modal);
  modalBox = $('.modal-in', modal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal || e.target.closest('.modal-x')) closeModal();
    if (e.target.closest('.modal-nav.prev')) showImg(gIndex - 1);
    if (e.target.closest('.modal-nav.next')) showImg(gIndex + 1);
  });
  document.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft' && gallery.length > 1) showImg(gIndex - 1);
    if (e.key === 'ArrowRight' && gallery.length > 1) showImg(gIndex + 1);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.ph, [data-lightbox], [data-zoom]');
    if (b) {
      var g = b.getAttribute('data-group');
      gallery = g ? $$('[data-group="' + g + '"]') : [b];
      openModal(); showImg(gallery.indexOf(b)); return;
    }
    var v = e.target.closest('[data-video]');
    if (v) { e.preventDefault(); openVideo(v.getAttribute('data-video')); }
  });
}
function openModal() { lastFocus = document.activeElement; modal.classList.add('open'); document.body.style.overflow = 'hidden'; setTimeout(function () { $('.modal-x', modal).focus(); }, 10); }
function closeModal() { modal.classList.remove('open', 'photo', 'wide'); placeX(); modalBox.innerHTML = ''; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
function showImg(i) {
  gIndex = (i + gallery.length) % gallery.length;
  var b = gallery[gIndex];
  var nav = gallery.length > 1 ? '<button class="modal-nav prev" aria-label="이전 사진">' + ICON.prev + '</button><button class="modal-nav next" aria-label="다음 사진">' + ICON.next + '</button>' : '';
  modalBox.innerHTML = '<img' + (b.hasAttribute('data-lightbox') ? ' class="cert"' : '') + ' src="' + esc(b.getAttribute('data-src')) + '" alt="' + esc(b.getAttribute('data-cap')) + '">' + nav +
    '<p class="modal-cap">' + esc(b.getAttribute('data-cap')) + (gallery.length > 1 ? '<small>' + (gIndex + 1) + ' / ' + gallery.length + '</small>' : '') + '</p>';
  modal.classList.add('photo'); modal.classList.toggle('wide', !!b.closest('.diagram')); placeX();
}
/* 닫기(X)는 사진의 오른쪽 위 모서리 안쪽에 얹는다 (영상일 때는 위쪽 바깥) */
function placeX() {
  var x = $('.modal-x', modal), im = $('img', modalBox);
  if (!x) return;
  if (!im || !modal.classList.contains('photo')) { x.style.top = ''; x.style.right = ''; return; }
  function set() {
    var box = x.parentNode, w = im.offsetWidth, h = im.offsetHeight, r = im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : w / h;
    var vw = w / h > r ? h * r : w, vh = w / h > r ? h : w / r;
    var left = im.offsetLeft + (w - vw) / 2, top = im.offsetTop + (h - vh) / 2;
    var gapR = box.clientWidth - left - vw, xw = x.offsetWidth || 42, xh = x.offsetHeight || 42;
    if (gapR >= xw + 10) { x.style.top = (top - xh - 6) + 'px'; x.style.right = (gapR - xw - 6) + 'px'; }   // 넓은 화면: 사진 바깥 오른쪽 위 대각선
    else { x.style.top = (top - xh - 10) + 'px'; x.style.right = gapR + 'px'; }                              // 좁은 화면: 사진 바깥 위, 오른쪽 끝에 맞춤
  }
  if (im.complete && im.naturalWidth) set(); else im.addEventListener('load', set);
}
window.addEventListener('resize', function () { if (modal && modal.classList.contains('open')) placeX(); });
function openVideo(id) {
  var v = videoById(id);
  gallery = [];
  modal.classList.remove('photo'); placeX();
  openModal();
  modalBox.innerHTML = '<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) + '?autoplay=1&rel=0" title="' + esc(v ? v[3] : '시공 영상') + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
    '<p class="modal-cap">' + esc(v ? v[3] : '') + '<small>재생이 안 되면 <a href="https://www.youtube.com/watch?v=' + esc(id) + '" target="_blank" rel="noopener">유튜브에서 보기</a></small></p>';
}

/* 특허 카드: 누르면 기존 사이트의 특허증 사진이 크게 열린다 */
function patentBtn(x, group, techName) {
  var cap = '제 ' + x[0] + ' 호 · ' + x[1];
  return '<button type="button" class="patent" data-lightbox data-src="' + esc(x[2]) + '" data-cap="' + esc(cap) + '" data-group="' + esc(group) + '">' +
    '<span class="seal"><img src="images/kipo-symbol.svg" alt="" width="26" height="26"><i>특허청</i></span><span class="pt"><small>제 ' + x[0] + ' 호' + (techName ? ' · ' + esc(techName) : '') + '</small>' +
    '<b>' + esc(x[1]) + '</b><em>특허증 보기 →</em></span></button>';
}

/* 특허증 전체 목록: 공법별 특허 + PATENT_EXTRA(영문 특허증은 같은 번호 뒤에, 에어레카 특허는 맨 뒤). 각 항목 [번호, 이름, 사진, 공법 이름] */
function allPatents() {
  var extra = typeof PATENT_EXTRA !== 'undefined' ? PATENT_EXTRA : [], out = [];
  TECH.forEach(function (t) {
    (t.patents || []).forEach(function (x) {
      out.push([x[0], x[1], x[2], t.name]);
      extra.forEach(function (e) { if (e[3] === t.id && e[0] === x[0]) out.push([e[0], e[1], e[2], t.name]); });
    });
  });
  extra.forEach(function (e) { if (!e[3]) out.push([e[0], e[1], e[2], e[4] || '']); });
  return out;
}

/* 특허증이 옆으로 천천히 흐르는 띠 (메인 · 특허 및 인증). 똑같은 줄을 두 번 이어 붙여 끊김 없이 돎, 누르면 크게 보기 */
function certRoll(el) {
  if (!el || typeof TECH === 'undefined') return;
  var pats = allPatents();
  function row(copy) {
    return '<div class="cr-set"' + (copy ? ' aria-hidden="true"' : '') + '>' + pats.map(function (x) {
      return '<button type="button" class="cr-item" data-lightbox data-src="' + esc(x[2]) + '" data-cap="' + esc('제 ' + x[0] + ' 호 · ' + x[1]) + '" data-group="cert-roll' + (copy ? '-b' : '') + '"' + (copy ? ' tabindex="-1"' : '') + '>' +
        '<img src="' + esc(x[2]) + '" alt="' + (copy ? '' : esc(x[1])) + '" loading="lazy" width="120" height="170"></button>';
    }).join('') + '</div>';
  }
  el.innerHTML = '<div class="cr-track">' + row(false) + row(true) + '</div>';
}

/* 영상 카드 */
function vcard(id, showCat) {
  var v = videoById(id);
  if (!v) return '';
  return '<a class="vcard" href="https://www.youtube.com/watch?v=' + id + '" data-video="' + id + '">' +
    // 고화질 썸네일(1280px)을 먼저, 없는 영상(유튜브가 120px 회색 그림을 줌)은 기본 썸네일로
    '<span class="vthumb"><img src="https://img.youtube.com/vi/' + id + '/maxresdefault.jpg" data-fb="' + ytThumb(id) + '" alt="" loading="lazy" onload="if(this.naturalWidth<=120&&this.dataset.fb){this.src=this.dataset.fb;this.removeAttribute(\'data-fb\')}" onerror="if(this.dataset.fb){this.src=this.dataset.fb;this.removeAttribute(\'data-fb\')}"></span>' +
    '<span><p>' + esc(v[3]) + '</p>' + (showCat ? '<small>' + esc(v[1]) + '</small>' : '') + '</span></a>';
}

/* 언론보도 카드: 누르면 우리 사이트의 기사 페이지(news-article.html)로 간다. 원문은 기사 페이지 아래 '원문 기사 보기'에서 */
function newsCard(n) {
  var m = /id=(\d+)/.exec(n[4]);
  var href = m ? 'news-article.html?id=' + m[1] : n[4];
  return '<a class="ncard" href="' + href + '"' + (m ? '' : ' target="_blank" rel="noopener"') + '><span class="im"><img src="' + n[3] + '" alt="" loading="lazy"></span>' +
    '<span class="meta"><b>' + esc(n[1] || '보도') + '</b><span>' + n[0] + '</span></span><h3>' + esc(n[2]) + '</h3></a>';
}

/* 층 단면: 위(마감)부터 아래(바탕) 순서로 그린다 */
function strataHTML(t, compact) {
  var n = t.layers.length;
  var items = t.layers.map(function (name, i) {
    var depth = i === 0 ? 0 : i / (n - 1);          // 0 = 바탕, 1 = 마감
    var mix = Math.round(14 + depth * 86);          // 맨 위(마감) = 100% → 로고 남색 그대로
    var cls = i === 0 ? 'base' : (mix > 58 ? 'dark' : '');
    return '<li class="' + cls + '" style="--m:' + mix + '%"><em>' + (i === 0 ? '—' : i) + '</em>' + esc(name) + '</li>';
  }).reverse().join('');
  return '<div class="strata-cap"><span>' + (compact ? esc(t.name) + ' 단면' : '마감 ↑') + '</span><span>' + (compact ? '마감 ↑ 바탕 ↓' : '') + '</span></div>' +
    '<ol class="strata" style="--c:' + t.color + '" aria-label="' + esc(t.name) + ' 층 구성, 위가 마감">' + items + '</ol>';
}

/* 나타나기 */
function reveal() {
  var els = $$('.rv:not(.in)');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (e) { io.observe(e); });
}

/* 페이지 안 목차: 지금 보는 구역 표시 */
function tocSpy() {
  var links = $$('.toc a').filter(function (a) { return !a.closest('.toc-tech'); });   // 공법 고르기 목록(휴대폰)은 구역 표시에서 뺌
  if (!links.length) return;
  var secs = links.map(function (a) { var h = a.getAttribute('href'); return h.charAt(0) === '#' ? document.getElementById(h.slice(1)) : null; });   // 다른 페이지로 가는 링크는 건너뜀
  var first = 0; for (var k = 0; k < secs.length; k++) { if (secs[k]) { first = k; break; } }
  /* 휴대폰 펼침 목차(기술공법): ∨ 단추로 목록 열고 닫기, 항목을 누르거나 바깥을 누르면 닫힘 */
  var drop = document.querySelector('.toc-drop'), curBtn = drop && drop.querySelector('.toc-cur'), curLab = curBtn && curBtn.querySelector('span');
  var tech = drop && drop.querySelector('.toc-tech'), techBtn = tech && tech.querySelector('.toc-tbtn');
  // 펼친 목록 글자를 지금 항목 이름 글자 바로 아래에 맞춤 (이름이 칸 가운데에 있어 이름이 바뀌면 시작점도 바뀜 → 그때마다 다시 잼)
  /* 휴대폰 기술공법 목차: 공법 이름 · 구역 이름 아래를 오가는 파란 밑줄 하나.
     누르면 누른 쪽, 안 누른 상태에서는 배너가 화면을 더 차지하면 공법 이름 아래, 본문으로 내려가면 구역 이름 아래로 미끄러짐 */
  var ind = null, banner = document.querySelector('.page-head');
  if (drop && curBtn && techBtn) { ind = document.createElement('span'); ind.className = 'toc-ind'; ind.setAttribute('aria-hidden', 'true'); drop.querySelector('.wrap').appendChild(ind); }
  function placeInd() {
    if (!ind || !techBtn.offsetWidth) return;
    var which;
    if (tech.classList.contains('open')) which = techBtn;
    else if (drop.classList.contains('open')) which = curBtn;
    else {
      var top = drop.getBoundingClientRect().top, vis = 0, room = window.innerHeight - top;
      if (banner) { var b = banner.getBoundingClientRect(); vis = Math.max(0, Math.min(b.bottom, window.innerHeight) - Math.max(b.top, 0)); }
      which = vis > room / 2 ? techBtn : curBtn;   // 화면에서 배너가 본문보다 크게 보이면 공법 이름 쪽
    }
    var cell = which === techBtn ? tech : curBtn, r = cell.getBoundingClientRect(), w = ind.parentNode.getBoundingClientRect();   // 글자가 아니라 칸 폭에 맞춤
    ind.style.width = Math.round(r.width) + 'px';
    ind.style.transform = 'translateX(' + Math.round(r.left - w.left) + 'px)';
    if (!ind.classList.contains('ready')) requestAnimationFrame(function () { ind.classList.add('ready'); });   // 처음 자리 잡을 때는 미끄러지지 않게
  }
  function alignList() { if (drop && curLab) drop.style.setProperty('--cur-x', Math.round(curLab.getBoundingClientRect().left - drop.getBoundingClientRect().left) + 'px'); }
  function setOpen(v) {
    if (!drop) return;
    if (v) alignList();
    drop.classList.toggle('open', v); curBtn.setAttribute('aria-expanded', v); if (v) setTech(false); placeInd(); }
  function setTech(v) {
    if (!tech) return;
    if (v) drop.style.setProperty('--tech-x', Math.round(techBtn.querySelector('span').getBoundingClientRect().left - drop.getBoundingClientRect().left) + 'px');   // 공법 목록 글자도 공법 이름 글자 바로 아래에서 시작
    tech.classList.toggle('open', v); techBtn.setAttribute('aria-expanded', v); if (v) setOpen(false); placeInd(); }
  if (curBtn) {
    curBtn.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!drop.classList.contains('open')); });
    drop.querySelector('#tocList').addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    if (techBtn) techBtn.addEventListener('click', function (e) { e.stopPropagation(); setTech(!tech.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!drop.contains(e.target)) { setOpen(false); setTech(false); } });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (drop.classList.contains('open')) { setOpen(false); curBtn.focus(); }
      if (tech && tech.classList.contains('open')) { setTech(false); techBtn.focus(); }
    });
  }
  function on() {
    var y = window.scrollY + window.innerHeight * 0.3, cur = first;
    secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    if (curLab && links[cur]) { curLab.textContent = links[cur].textContent; alignList(); }   // 휴대폰 펼침 목차: 지금 항목 이름
    placeInd();
    var act = links[cur]; if (act && act.parentNode.parentNode.scrollWidth > act.parentNode.parentNode.clientWidth) {
      var ul = act.parentNode.parentNode; var ar = act.getBoundingClientRect(), ur = ul.getBoundingClientRect(); ul.scrollLeft += (ar.left + ar.width / 2) - (ur.left + ur.width / 2);   // 지금 항목(누른 항목)을 바 가운데로
    }
  }
  // 스크롤이 멈춘 뒤 · 사진이 다 뜬 뒤에도 한 번 더 맞춤 (한 번에 멀리 이동하거나 사진이 늦게 떠 위치가 밀릴 때 대비)
  var _ts = 0;
  window.addEventListener('scroll', function () { on(); clearTimeout(_ts); _ts = setTimeout(on, 150); }, { passive: true });
  window.addEventListener('load', on); window.addEventListener('resize', on);
  on();
}

document.addEventListener('DOMContentLoaded', function () {
  buildChrome();
  buildModal();
  if (window.initPage) window.initPage();
  reveal();
  tocSpy();
  // 다른 페이지에서 #구역 으로 들어왔을 때, 내용이 그려진 뒤 다시 맞춰 이동
  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 60); }
});


document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.lang button');
  if (b && b.getAttribute('aria-pressed') !== 'true') setLang(b.getAttribute('data-l'));
});

/* 배너 사진(--banner)이 상대 주소면 css/ 폴더 기준으로 풀려서 안 보임 → 페이지 기준 절대 주소로 바꿔 둔다 */
(function () {
  document.querySelectorAll('[style*="--banner"]').forEach(function (el) {
    var m = /url\(['"]?([^'")]+)/.exec(el.style.getPropertyValue('--banner'));
    if (m && !/^[a-z][a-z0-9+.-]*:/i.test(m[1])) el.style.setProperty('--banner', "url('" + new URL(m[1], location.href).href + "')");
  });
})();
