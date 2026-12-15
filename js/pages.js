/* 시공사례 · 회사소개 · 소식 · 고객지원 */
window.initPage = function () {
  var page = document.body.getAttribute('data-page');
  if (page === 'cases') initCases();
  if (page === 'about') initAbout();
  if (page === 'news' && $('#newsGrid')) initNews();
  if (page === 'news' && $('#artBox')) initArticle();
  if (page === 'contact' && $('#inqForm')) initContact();
  if (page === 'contact' && $('#faqList')) initFaq();
  if (page === 'contact' && $('#docList')) initSpec();
  if (page === 'partner') initPartners();
};

/* ── 시공사례: 공법 필터 + 하위 분류 묶음 ── */
function initCases() {
  var box = $('#videoList'), bar = $('#videoFilter');
  var cats = ['all', 'roof', 'wall', 'floor'];
  bar.innerHTML = cats.map(function (c) {
    var n = c === 'all' ? VIDEOS.length : VIDEOS.filter(function (v) { return v[0] === c; }).length;
    var name = c === 'all' ? '전체' : VIDEO_CATS[c].split(' (')[0];
    // 휴대폰(760px 이하) 목차 바에 보여 줄 짧은 이름 (네 칸이 한 줄에 다 들어가게. PC는 원래 이름)
    var mob = (window.LANG === 'en' ? { all: 'All', roof: 'Roofing', wall: 'Walls', floor: 'Flooring' } : { all: '전체', roof: '지붕 방수', wall: '외벽 보수', floor: '바닥재' })[c];
    return '<button class="chip' + (mob ? ' has-m' : '') + '" aria-pressed="false" data-cat="' + c + '"><span class="cn">' + name + '</span>' +
      (mob ? '<b class="cn-m" aria-hidden="true">' + mob + '</b>' : '') + '<span class="n">' + n + '</span></button>';
  }).join('');
  var FOLD = 3;
  function render(cat, fold) {
    $$('.chip', bar).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cat') === cat); });
    var groups = [];
    VIDEOS.forEach(function (v) {
      if (cat !== 'all' && v[0] !== cat) return;
      var key = v[0] + '|' + v[1], g = groups.filter(function (x) { return x.key === key; })[0];
      if (!g) { g = { key: key, cat: v[0], name: v[1], ids: [] }; groups.push(g); }
      g.ids.push(v[2]);
    });
    // 공법별로 묶음: '루프가드 | 지붕방수' 부제목 아래에 세부 묶음(이름 + 영상들). 세부 묶음이 하나뿐인 공법은 세부 제목 없이 영상만
    var FLOOR_TECH = { '주차장 (펜터가드)': 'penter', '로드가드 (관급)': 'road', '도막형 바닥재 (스텐실)': 'road', '폴리우레아 (관급)': 'poly' };
    var SUB_NAME = { '로드가드 (관급)': '미끄럼방지 포장 (관급)' };
    var methods = [];
    groups.forEach(function (g) {
      var tid = g.cat === 'floor' ? (FLOOR_TECH[g.name] || 'penter') : g.cat;
      var m = methods.filter(function (x) { return x.id === tid; })[0];
      if (!m) { m = { id: tid, t: TECH.filter(function (t) { return t.id === tid; })[0], groups: [] }; methods.push(m); }
      m.groups.push(g);
    });
    box.innerHTML = methods.map(function (m) {
      var n = m.groups.reduce(function (k, g) { return k + g.ids.length; }, 0), one = m.groups.length === 1;
      var no = ('0' + (TECH.indexOf(m.t) + 1)).slice(-2);
      return '<section class="vmethod" data-cat="' + m.groups[0].cat + '" id="vm-' + m.id + '"><div class="vmethod-head"><span class="vm-no" aria-hidden="true">' + no + '</span>' +
        '<h2><b>' + esc(m.t.name) + '</b><span class="sep" aria-hidden="true"></span><span>' + esc(m.t.area) + '</span><span class="vm-n">' + n + '편</span></h2>' +
        '</div>' +
        m.groups.map(function (g) {
          return '<div class="vgroup">' + (one ? '' : '<div class="vgroup-head"><h3>' + esc(SUB_NAME[g.name] || g.name) + '</h3><span>' + g.ids.length + '편</span></div>') +
            '<div class="vgrid">' + g.ids.map(function (id, i) { return fold && i >= FOLD ? vcard(id).replace('<a class="vcard"', '<a class="vcard vfold"') : vcard(id); }).join('') + '</div>' +
            (fold && g.ids.length > FOLD ? '<button type="button" class="vmore" aria-expanded="false"><span>더 보기</span> <b>+' + (g.ids.length - FOLD) + '</b></button>' : '') + '</div>';
        }).join('') +
        '<a class="vmethod-more" href="tech.html?id=' + m.id + '"><span><b>' + esc(m.t.name) + '</b> <span>공법 자세히 보기</span></span><span class="arr" aria-hidden="true">→</span></a></section>';
    }).join('');
  }
  // 분류 바 — PC: 목차처럼 영상은 늘 전부 보이고, 누르면 그 공법으로 내려감 + 스크롤하면 지금 공법 표시
  //          휴대폰: 거르기 — 누른 분류의 영상만 보이고(밑줄은 누른 항목에 고정), 세부 묶음마다 3편 + 더 보기
  var PH = window.matchMedia('(max-width: 760px)');
  var head = $('.head'), title = $('.cases-title');
  var stick = bar.closest('.toc') || bar;   // 머리글 아래에 붙는 목차 띠
  var cur = 'all';
  function offset() { return (head ? head.getBoundingClientRect().bottom : 0) + (getComputedStyle(stick).position === 'sticky' ? stick.offsetHeight : 0) + 16; }
  function target(c) { return c === 'all' || PH.matches ? title : $('.vmethod[data-cat="' + c + '"]', box); }
  // 지금 분류 밑줄: 하나의 막대가 누른(또는 지금 보는) 칸으로 미끄러져 감 (PC · 휴대폰 같음)
  var ind = document.createElement('span'); ind.className = 'cases-ind'; ind.setAttribute('aria-hidden', 'true'); bar.appendChild(ind);
  function placeInd() {
    var on = $('.chip[aria-pressed="true"]', bar); if (!on || !on.offsetWidth) return;
    ind.style.width = on.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    if (!ind.classList.contains('ready')) requestAnimationFrame(function () { requestAnimationFrame(function () { ind.classList.add('ready'); }); });   // 처음 자리 잡을 때는 미끄러지지 않게
  }
  window.addEventListener('resize', function () { ind.classList.remove('ready'); placeInd(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeInd);
  function mark(c) { $$('.chip', bar).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cat') === c); }); placeInd(); }
  function draw() { if (PH.matches) render(cur, true); else render('all', false); mark(cur); }   // 휴대폰: 어느 분류든 세부 묶음마다 3편 + 더 보기
  var lock = false, idle; function unlock() { lock = false; spy(); }
  function scrollTo(c, smooth) {
    var t = target(c); if (!t) return;
    var top = Math.max(0, t.getBoundingClientRect().top + window.scrollY - offset());
    if (PH.matches && window.scrollY < top) return;   // 휴대폰: 이미 목록 위쪽에 있으면 그대로 (괜히 내려가지 않게)
    lock = true; clearTimeout(idle); idle = setTimeout(unlock, 400);
    window.scrollTo({ top: top, behavior: smooth ? 'smooth' : 'auto' });
  }
  // 휴대폰: 분류를 바꾸면 목록이 옆 페이지로 넘어가듯 밀려남 (오른쪽 분류 → 왼쪽으로, 왼쪽 분류 → 오른쪽으로)
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)'), sliding = null;
  function slide(c, smooth) {
    var dir = cats.indexOf(c) > cats.indexOf(cur) ? 1 : -1, list = box.parentNode;
    mark(c); if (sliding) { sliding.cancel(); sliding = null; }
    var out = list.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + (-dir * 28) + '%)', opacity: 0 }], { duration: 160, easing: 'cubic-bezier(.4,0,1,1)' });
    sliding = out;
    out.onfinish = function () {
      cur = c; draw(); scrollTo(c, false);
      sliding = list.animate([{ transform: 'translateX(' + (dir * 28) + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
      sliding.onfinish = function () { sliding = null; };
    };
  }
  function choose(c, smooth) {
    if (smooth && PH.matches && c !== cur && list0.animate && !RM.matches) { slide(c, smooth); return; }
    cur = c; draw(); scrollTo(c, smooth);
  }
  var list0 = box.parentNode;
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    var c = b.getAttribute('data-cat'); choose(c, true);
    history.replaceState(null, '', c === 'all' ? 'cases.html' : '#' + c);
  });
  // 휴대폰 '전체'의 더 보기: 그 묶음의 나머지 영상을 펼침
  box.addEventListener('click', function (e) {
    var m = e.target.closest('.vmore'); if (!m) return;
    $$('.vfold', m.parentNode).forEach(function (v) { v.classList.remove('vfold'); });
    m.remove();
  });
  function spy() {
    if (PH.matches) return;   // 휴대폰은 누른 항목에 고정
    if (lock) { clearTimeout(idle); idle = setTimeout(unlock, 160); return; }   // 바를 눌러 내려가는 동안은 표시 고정, 스크롤이 멈추면 풀림
    // 기준선 = 분류 바 아래 ~ 화면 아래의 가운데: 화면 가운데쯤에 와 있는 공법의 분류를 표시 (펜터가드가 가운데면 '바닥재')
    var y = (offset() + window.innerHeight) / 2, c = 'all', all = $$('.vmethod', box);
    all.forEach(function (m) { if (m.getBoundingClientRect().top <= y) c = m.getAttribute('data-cat'); });
    var last = all[all.length - 1];   // 맨 아래까지 내리면 마지막 공법
    if (last && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2 && last.getBoundingClientRect().top < window.innerHeight) c = last.getAttribute('data-cat');
    cur = c; mark(c);
  }
  window.addEventListener('scroll', spy, { passive: true });
  if (PH.addEventListener) PH.addEventListener('change', draw); else if (PH.addListener) PH.addListener(draw);
  // 주소 끝 #roof · #wall · #floor (메뉴 · 공법 페이지에서 들어올 때): PC 는 그 공법으로 이동, 휴대폰은 그 분류만
  function fromHash(smooth) { var h = location.hash.slice(1); if (cats.indexOf(h) > 0) choose(h, smooth); else { draw(); spy(); } }
  window.addEventListener('hashchange', function () { fromHash(true); });
  draw();
  setTimeout(function () { fromHash(false); }, 150);
}

/* ── 회사소개 ── */
function initAbout() {
  // 대표 솔루션 5칸
  if ($('#solutions')) {
  $('#solutions').innerHTML = TECH.map(function (t) {
    return '<a class="solution" href="tech.html?id=' + t.id + '" style="--c:' + t.color + '"><img src="' + t.card + '" alt="" loading="lazy"><div><small>' + t.en + '</small><b>' + t.name + '</b><p>' + esc(t.area) + ' · ' + esc(t.where) + '</p></div></a>';
  }).join('');
  }

  // 연혁: 원래 펜테크 연혁 모양 — 왼쪽에 시기 탭(따라옴), 가운데 선을 두고 연도와 내용이 좌우로 번갈아 놓임
  if ($('#eraAll')) {
    $('#eraAll').innerHTML = '<div class="wrap hx"><nav class="hx-tab" aria-label="시기 선택"><ul>' + HISTORY.map(function (e, i) {
      // PC는 연도(2024~2026), 휴대폰(760px 이하)은 시기 이름(Infinity …)
      return '<li' + (i ? '' : ' class="on"') + '><a href="#era-' + i + '"><span class="hx-y">' + e.years + '</span><span class="hx-e" lang="en">' + e.era + '</span></a></li>';
    }).join('') + '</ul></nav><div class="hx-wrap"><i class="hx-bar" aria-hidden="true"></i>' + HISTORY.map(function (e, i) {
      return '<section class="hx-group" id="era-' + i + '" aria-label="' + esc(e.years) + '"><h3 class="hx-tit rv"><strong>PENTECH ' + e.era + '</strong><br>' + esc(e.title) + '</h3><div class="hx-content">' +
        e.list.map(function (y) {
          return '<div class="hx-item rv"><div class="hx-year">' + y[0] + '</div><div class="hx-desc"><ul>' + y[1].map(function (m) {
            return '<li><span class="hx-m">' + m[0] + '</span><dl>' + m.slice(1).map(function (t) { return '<dd>' + esc(t) + '</dd>'; }).join('') + '</dl></li>';
          }).join('') + '</ul></div></div>';
        }).join('') + '</div></section>';
    }).join('') + '</div></div>';
    var hxTabs = document.querySelectorAll('.hx-tab li'), hxGroups = document.querySelectorAll('.hx-group');
    var hxOn = function () {
      var cur = 0, line = window.innerHeight * 0.4;
      hxGroups.forEach(function (g, i) { if (g.getBoundingClientRect().top < line) cur = i; });
      hxTabs.forEach(function (li, i) { li.classList.toggle('on', i === cur); });
    };
    window.addEventListener('scroll', hxOn, { passive: true });
    hxOn();
  }

  // 특허: 공법 페이지에 적힌 특허 + 원래 사이트 인증 페이지에만 있는 특허증(영문 특허증 · 에어레카)
  if ($('#patentAll')) {
  $('#patentAll').innerHTML = allPatents().map(function (x) { return patentBtn(x, 'pat-all', x[3]); }).join('');
  // 특허증이 많아 쪽을 나눔: 한 쪽에 2줄(한 줄 2장이면 3줄, 휴대폰 한 줄 1장이면 5장). 크게 보기에서 ‹ › 로는 전체 특허증을 계속 넘김
  (function () {
    var grid = $('#patentAll'), pager = $('#patPager'), items = [].slice.call(grid.children), per = 0, page = 1;
    if (!pager) return;
    function perPage() {
      var cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      return cols >= 3 ? cols * 2 : cols === 2 ? 6 : 5;
    }
    function go(p, scroll) {
      var pages = Math.ceil(items.length / per);
      page = Math.min(Math.max(1, p), pages);
      items.forEach(function (it, i) { it.hidden = i < (page - 1) * per || i >= page * per; });
      var h = '<button type="button" aria-label="이전 쪽" ' + (page === 1 ? 'disabled' : '') + ' data-p="' + (page - 1) + '">‹</button>';
      for (var i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '"' + (i === page ? ' aria-current="page"' : '') + '>' + i + '</button>';
      h += '<button type="button" aria-label="다음 쪽" ' + (page === pages ? 'disabled' : '') + ' data-p="' + (page + 1) + '">›</button>';
      pager.innerHTML = h;
      pager.hidden = pages < 2;
      if (scroll) {
        var tabs = $('#docTabs'), top = tabs.getBoundingClientRect().top;
        if (top < 0) window.scrollTo({ top: top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head-h')) || 80) - 70, behavior: 'smooth' });
      }
    }
    function fit() {
      items.forEach(function (it) { it.hidden = false; });
      var np = perPage();
      if (np !== per) { var first = (page - 1) * per; per = np; go(Math.floor(first / per) + 1); }
      else go(page);
    }
    pager.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) go(+b.getAttribute('data-p'), true); });
    window.addEventListener('resize', fit);
    fit();
  })();
  certRoll($('#certRoll'));   // 표 아래 특허증 흐르는 띠

  // 특허증 · 상표등록증 · 환경표지 인증서 탭. 문서를 누르면 크게 보기
  if (typeof CERT_DOCS !== 'undefined' && $('#docTabs')) {
    var en = window.LANG === 'en';
    var docType = { tm: en ? 'trademark registration' : '상표등록증', eco: en ? 'eco-label certificate' : '환경표지 인증서' };
    ['tm', 'eco'].forEach(function (k) {
      $('#' + k + 'Grid').innerHTML = CERT_DOCS[k].map(function (d) {
        var num = en ? d[1] : d[0], name = en ? d[3] : d[2], sub = en ? d[5] : d[4];
        var cap = name + ' ' + docType[k] + ' (' + num + ')';
        return '<button type="button" class="doc" data-lightbox data-src="' + esc(d[6]) + '" data-cap="' + esc(cap) + '" data-group="doc-' + k + '">' +
          '<span class="doc-im"><img src="' + esc(d[6]) + '" alt="' + esc(cap) + '" loading="lazy"></span>' +
          '<small>' + esc(num) + '</small><b>' + esc(name) + '</b><em>' + esc(sub) + '</em></button>';
      }).join('');
    });
    var dTabs = $('#docTabs');
    var pick = function (b, focus) {
      $$('[role=tab]', dTabs).forEach(function (x) {
        var on = x === b;
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        $('#' + x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) b.focus();
    };
    dTabs.addEventListener('click', function (e) { var b = e.target.closest('[role=tab]'); if (b) pick(b); });
    dTabs.addEventListener('keydown', function (e) {
      var list = $$('[role=tab]', dTabs), i = list.indexOf(document.activeElement), n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (i < 0 || !n) return;
      e.preventDefault(); pick(list[(i + n + list.length) % list.length], true);
    });
  }
  }

  // 회사 위치: 지도 + 네이버 지도
  if ($('#offices')) {
  var offBox = $('#offices'), map = $('#mapFrame');
  offBox.innerHTML = OFFICES.map(function (o, i) {
    return '<button class="office" aria-pressed="' + (i === 0) + '" data-i="' + i + '"><b>' + o.name + '</b><span>' + addrText(o.addr) + '</span></button>';
  }).join('');
  function showOffice(i) {
    var o = OFFICES[i], q = encodeURIComponent(o.addr.replace('서해구', '서구'));
    $$('.office', offBox).forEach(function (b, bi) { b.setAttribute('aria-pressed', bi === i); });
    map.src = 'https://maps.google.com/maps?q=' + q + '&z=16&output=embed&hl=' + (window.LANG === 'en' ? 'en' : 'ko');   // 영어 화면은 지도 글자도 영어
    map.title = T(o.name + ' 위치 지도');
    $('#naverLink').href = 'https://map.naver.com/p/search/' + encodeURIComponent(o.addr);
    $('#kakaoLink').href = 'https://map.kakao.com/?q=' + encodeURIComponent(o.addr);
    $('#copyAddr').setAttribute('data-addr', o.addr);
  }
  offBox.addEventListener('click', function (e) { var b = e.target.closest('.office'); if (b) showOffice(+b.getAttribute('data-i')); });
  $('#copyAddr').addEventListener('click', function () {
    var btn = this, a = btn.getAttribute('data-addr');
    var lab = btn.querySelector('b') || btn;
    function done() { lab.textContent = '복사했어요'; setTimeout(function () { lab.textContent = '주소 복사'; }, 1600); }
    if (navigator.clipboard) navigator.clipboard.writeText(a).then(done, function () { prompt(T('주소를 복사하세요'), a); });
    else prompt(T('주소를 복사하세요'), a);
  });
  showOffice(0);
  }
}

/* ── 소식: 언론보도 3열 × 2행 ── */
function initNews() {
  // 넓은 화면(1280px 이상)에서는 한 줄 4장 × 2줄 = 8개씩, 그보다 좁으면 3장 × 2줄 = 6개씩
  function perPage() { return window.innerWidth >= 1280 ? 8 : 6; }
  var per = perPage(), pages = Math.ceil(NEWS.length / per), grid = $('#newsGrid'), pager = $('#pager');
  function go(p, scroll) {
    grid.innerHTML = NEWS.slice((p - 1) * per, p * per).map(newsCard).join('');
    var h = '<button aria-label="이전 쪽" ' + (p === 1 ? 'disabled' : '') + ' data-p="' + (p - 1) + '">‹</button>';
    for (var i = 1; i <= pages; i++) h += '<button data-p="' + i + '"' + (i === p ? ' aria-current="page"' : '') + '>' + i + '</button>';
    h += '<button aria-label="다음 쪽" ' + (p === pages ? 'disabled' : '') + ' data-p="' + (p + 1) + '">›</button>';
    pager.innerHTML = h;
    if (scroll) document.getElementById('press').scrollIntoView({ behavior: 'smooth' });
  }
  pager.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) go(+b.getAttribute('data-p'), true); });
  window.addEventListener('resize', function () {                 // 창 너비가 1280px 기준을 넘나들면 쪽 나누기를 다시 계산
    var np = perPage();
    if (np !== per) { per = np; pages = Math.ceil(NEWS.length / per); go(1); }
  });
  var q = parseInt((location.search.match(/[?&]n=(\d+)/) || [])[1], 10);
  if (q >= 0 && q < NEWS.length) {                       // 홈에서 누른 기사: 그 기사가 있는 쪽을 열고 카드를 잠깐 강조
    go(Math.floor(q / per) + 1);
    var card = grid.children[q % per];
    if (card) {
      card.classList.add('hl');
      setTimeout(function () { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 200);
      setTimeout(function () { card.classList.remove('hl'); }, 3200);
    }
  } else go(1);
}

/* ── 소식: 기사 보기 (원래 펜테크 사이트 언론보도에 올라온 글을 옮겨 온 것) ── */
function initArticle() {
  var id = (location.search.match(/[?&]id=(\d+)/) || [])[1], box = $('#artBox'), idx = -1;
  NEWS.forEach(function (n, i) { var m = /id=(\d+)/.exec(n[4]); if (m && m[1] === id) idx = i; });
  var a = window.NEWS_ARTICLES && NEWS_ARTICLES[id];
  if (!a || idx < 0) {
    $('#artTitle').innerHTML = T('언론보도');
    box.innerHTML = '<p>' + T('기사를 찾을 수 없습니다.') + '</p><div class="art-actions"><a class="btn btn-ink" href="news.html#press">' + T('언론보도 목록') + '</a></div>';
    return;
  }
  var n = NEWS[idx];
  document.title = a.t + ' — (주)펜테크 | 리디자인 시안';
  $('#artTitle').innerHTML = '<small>' + esc((a.s ? a.s + ' · ' : '') + a.d) + '</small>' + esc(a.t);
  var h = '';
  if (a.sub) h += '<p class="art-sub">' + esc(a.sub).replace(/\n/g, '<br>') + '</p>';
  a.b.forEach(function (b) {
    if (b[0] === 'i') h += '<figure class="art-fig"><img src="' + esc(b[1]) + '" alt="' + esc(b[2]) + '" loading="lazy" onerror="this.closest(\'figure\').style.display=\'none\'">' + (b[2] ? '<figcaption>' + esc(b[2]) + '</figcaption>' : '') + '</figure>';
    else if (b[0] === 'h') h += '<h3 class="art-h">' + esc(b[1]) + '</h3>';
    else b[1].split('\n').forEach(function (t) { if (t.trim()) h += '<p>' + esc(t) + '</p>'; });
  });
  if (a.note === 'stub') h += '<p class="art-note">' + T('원래 사이트에도 이 기사는 제목과 기자 이름만 올라와 있습니다. 기사 전문은 아래 원문 보기에서 확인하세요.') + '</p>';
  if (a.note === 'shared') h += '<p class="art-note">' + T('원래 사이트에는 이 기사의 본문이 따로 올라와 있지 않고 같은 안내 글이 공통으로 쓰입니다. 기사 전문은 아래 원문 보기에서 확인하세요.') + '</p>';
  h += '<div class="art-actions"><a class="btn btn-ink" href="' + esc(n[4]) + '" target="_blank" rel="noopener">' + T('원문 기사 보기') + ' <span class="arr">↗</span></a><a class="btn btn-line" href="news.html#press">' + T('언론보도 목록') + '</a></div>';
  var prev = NEWS[idx - 1], next = NEWS[idx + 1];
  function link(x, label) { var m = /id=(\d+)/.exec(x[4]); return '<a href="news-article.html?id=' + m[1] + '"><small>' + label + '</small><b>' + esc(x[2]) + '</b></a>'; }
  h += '<nav class="art-nav" aria-label="' + T('이전 · 다음 기사') + '">' + (prev ? link(prev, T('이전 기사')) : '<span></span>') + (next ? link(next, T('다음 기사')) : '<span></span>') + '</nav>';
  box.innerHTML = h;
}

/* ── 고객지원: 폼 · FAQ · 제안서 ── */
function initContact() {
  // 견적 문의 폼 (시안: 아무것도 보내지 않음)
  var sel = $('#f-tech');
  sel.innerHTML = '<option value="">공법을 고르세요 (모르면 비워 두세요)</option>' + TECH.map(function (t) { return '<option value="' + t.id + '">' + t.name + ' — ' + t.area + '</option>'; }).join('') + '<option value="etc">잘 모르겠어요 · 진단 요청</option>';
  var m = /[?&]tech=(\w+)/.exec(location.search); if (m) sel.value = m[1];
  if (/[?&]kind=/.test(decodeURIComponent(location.search)) && /kind=협약/.test(decodeURIComponent(location.search))) { var kr = document.querySelector('input[name="kind"][value="협약"]'); if (kr) kr.checked = true; }
  /* 입력 검사: 빈 칸 · 이메일 형식 · 전화번호 자릿수 · 동의 체크. 틀린 칸에 'bad' 를 달고 첫 틀린 칸을 돌려줌 */
  function validate(scope) {
    var first = null;
    $$('[data-req]', scope).forEach(function (f) {
      var inp = $('input, textarea, select', f), bad;
      if (inp.type === 'checkbox') bad = !inp.checked;
      else if (inp.type === 'email') bad = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value.trim());
      else if (inp.type === 'tel') bad = inp.value.replace(/\D/g, '').length < 9;
      else bad = !inp.value.trim();
      f.classList.toggle('bad', bad);
      if (bad && !first) first = inp;
    });
    return first;
  }
  function demoDone(msg) {
    msg.innerHTML = '<b>입력 확인 완료!</b> 이 화면은 수업 과제용 시안이라 실제로 전송되지 않습니다. 실제 상담은 <a href="tel:' + PHONE + '" style="text-decoration:underline">' + PHONE + '</a>로 연락해 주세요.';
    msg.classList.add('show'); msg.focus();
  }
  var form = $('#inqForm');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = validate(form), msg = $('#formMsg');
    if (first) { msg.classList.remove('show'); first.focus(); return; }
    demoDone(msg);
  });
  form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f) f.classList.remove('bad'); });

  // 개인정보 수집 동의 내용(원래 사이트 글 그대로): '1. ' 처럼 번호로 시작하는 줄은 제목으로
  $('#policy').innerHTML = PRIVACY.split('\n').map(function (ln) {
    return /^\d+\.\s/.test(ln) ? '<h4>' + esc(ln) + '</h4>' : '<p>' + esc(ln) + '</p>';
  }).join('');

}


/* ── 시방서(spec.html): 카드 + 미리보기(PDF.js) · 다운로드 ── */
function initSpec() {
  // 시방서 (기존 '다운로드'): 원래 사이트 Proposal 페이지처럼 카드 + 미리보기 · 다운로드
  var ICON_DOC = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/></svg>';
  var ICON_DL = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7.5 11 12 15.5 16.5 11"/><path d="M5 19h14"/></svg>';
  var dlist = $('#docList');
  dlist.innerHTML = DOCS.map(function (d) {
    var fname = d[1].replace(/[\\/:*?"<>|]/g, '') + '.pdf';
    return '<article class="pdoc"><span class="pdoc-tag">' + d[0] + '</span><h3>' + esc(d[1]) + '</h3>' +
      '<button type="button" class="pdoc-btn" data-preview="' + esc(d[3]) + '" data-title="' + esc(d[1]) + '" data-orig="' + esc(d[4]) + '"><span>미리보기</span>' + ICON_DOC + '</button>' +
      '<a class="pdoc-btn" href="' + esc(d[3]) + '" download="' + esc(fname) + '"><span>다운로드</span>' + ICON_DL + '</a></article>';
  }).join('');

  /* 시방서 미리보기: 우리 사이트에 둔 PDF 를 PDF.js 로 쪽마다 그려 창 안에서 바로 보여 줌.
     (브라우저에 PDF 보기 기능이 없어도 되고, PDF.js 를 못 받아 오면 원래 사이트 파일을 새 창으로 엶) */
  var pdfDlg = $('#pdfDlg'), pdfBody = $('#pdfBody'), pdfStatus = $('#pdfStatus'), pdfToken = 0, pdfUrl = '', pdfKeep = -1;
  var PDFJS_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  function loadPdfJs(ok, fail) {
    if (window.pdfjsLib) return ok();
    var sc = document.createElement('script');
    sc.src = PDFJS_BASE + 'pdf.min.js';
    sc.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_BASE + 'pdf.worker.min.js'; ok(); };
    sc.onerror = fail;
    document.head.appendChild(sc);
  }
  function renderPdf(url, token) {
    pdfStatus.textContent = T('불러오는 중…');
    window.pdfjsLib.getDocument(url).promise.then(function (pdf) {
      var n = pdf.numPages, i = 1;
      function next() {
        if (token !== pdfToken || i > n) { if (token === pdfToken) pdfStatus.textContent = ''; return; }
        pdf.getPage(i).then(function (page) {
          if (token !== pdfToken) return;
          var w = Math.max(280, pdfBody.clientWidth - 40), v1 = page.getViewport({ scale: 1 });
          var scale = w / v1.width, dpr = Math.min(window.devicePixelRatio || 1, 2), vp = page.getViewport({ scale: scale * dpr });
          var cv = document.createElement('canvas'); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
          cv.style.width = Math.floor(vp.width / dpr) + 'px'; cv.style.height = Math.floor(vp.height / dpr) + 'px';
          cv.setAttribute('aria-label', i + ' / ' + n);
          pdfBody.appendChild(cv);
          if (pdfKeep >= 0) { var goal = pdfKeep * pdfBody.scrollHeight; if (goal <= pdfBody.scrollHeight - pdfBody.clientHeight || i === n) { pdfBody.scrollTop = goal; pdfKeep = -1; } }
          pdfStatus.textContent = i + ' / ' + n;
          return page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise.then(function () { i++; next(); });
        });
      }
      next();
    }).catch(function () { pdfStatus.textContent = T('미리보기를 불러오지 못했습니다. 새 창에서 열어 보세요.'); });
  }
  dlist.addEventListener('click', function (e) {
    var b = e.target.closest('[data-preview]'); if (!b) return;
    var url = b.getAttribute('data-preview'), title = b.getAttribute('data-title'), orig = b.getAttribute('data-orig');
    $('#pdfOpen').href = url; $('#pdfDl').href = url; $('#pdfDl').setAttribute('download', title.replace(/[\\/:*?"<>|]/g, '') + '.pdf');
    $('#pdfTitle').textContent = title;
    pdfUrl = url; pdfKeep = -1; pdfDlg.classList.remove('is-max'); pdfDlg.removeAttribute('style'); setMaxLabel();
    pdfBody.innerHTML = ''; pdfBody.scrollTop = 0; pdfStatus.textContent = T('불러오는 중…');
    var token = ++pdfToken;
    if (pdfDlg.showModal) pdfDlg.showModal(); else pdfDlg.setAttribute('open', '');
    loadPdfJs(function () { renderPdf(url, token); }, function () { window.open(orig, '_blank', 'noopener'); pdfDlg.close(); });
  });
  var pdfJustDragged = false, pdfDownOut = false;
  pdfDlg.addEventListener('pointerdown', function (e) { pdfDownOut = e.target === pdfDlg; });
  pdfDlg.addEventListener('click', function (e) { if (pdfJustDragged) { pdfJustDragged = false; return; } if ((e.target === pdfDlg && pdfDownOut) || e.target.closest('[data-close]')) pdfDlg.close(); });
  pdfDlg.addEventListener('close', function () { pdfToken++; pdfBody.innerHTML = ''; });

  /* 미리보기 창 옮기기 · 크기 바꾸기 (PC): 위쪽 제목 줄을 끌면 이동, 오른쪽 아래 모서리를 끌면 크기 조절, 버튼으로 크게 / 원래 크기 */
  var pdfMax = $('#pdfMax'), pdfGrip = document.createElement('span');
  pdfGrip.className = 'pdf-grip'; pdfGrip.setAttribute('aria-hidden', 'true'); pdfDlg.appendChild(pdfGrip);
  function setMaxLabel() { var on = pdfDlg.classList.contains('is-max'), t = T(on ? '원래 크기' : '창 크게'); pdfMax.setAttribute('aria-label', t); pdfMax.title = t; pdfMax.classList.toggle('on', on); }
  function pdfRedraw() {
    if (!pdfUrl || !window.pdfjsLib) return;
    pdfKeep = pdfBody.scrollHeight ? pdfBody.scrollTop / pdfBody.scrollHeight : 0;
    pdfBody.innerHTML = ''; renderPdf(pdfUrl, ++pdfToken);
  }
  function pdfDrag(e, mode) {
    if (e.button !== 0 || window.matchMedia('(max-width: 760px)').matches) return;
    e.preventDefault();
    var r = pdfDlg.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, w0 = r.width;
    pdfDlg.classList.remove('is-max'); setMaxLabel();
    pdfDlg.style.cssText = 'margin:0;right:auto;bottom:auto;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    pdfDlg.classList.add('is-dragging');
    function mv(ev) {
      var dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (mode === 'move') {
        pdfDlg.style.left = Math.min(Math.max(r.left + dx, 100 - r.width), innerWidth - 100) + 'px';
        pdfDlg.style.top = Math.min(Math.max(r.top + dy, 0), innerHeight - 70) + 'px';
      } else {
        pdfDlg.style.width = Math.min(Math.max(r.width + dx, 420), innerWidth - r.left - 8) + 'px';
        pdfDlg.style.height = Math.min(Math.max(r.height + dy, 320), innerHeight - r.top - 8) + 'px';
      }
    }
    function up() {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
      pdfDlg.classList.remove('is-dragging');
      pdfJustDragged = true; setTimeout(function () { pdfJustDragged = false; }, 0);
      if (mode === 'size' && Math.abs(pdfDlg.getBoundingClientRect().width - w0) > 20) pdfRedraw();
    }
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  }
  $('.pdf-head', pdfDlg).addEventListener('pointerdown', function (e) { if (!e.target.closest('a, button')) pdfDrag(e, 'move'); });
  pdfGrip.addEventListener('pointerdown', function (e) { pdfDrag(e, 'size'); });
  pdfMax.addEventListener('click', function () {
    var on = !pdfDlg.classList.contains('is-max');
    pdfDlg.removeAttribute('style'); pdfDlg.classList.toggle('is-max', on); setMaxLabel(); pdfRedraw();
  });
}


/* ── 자주 묻는 질문(faq.html): 공법 필터 + 검색 + 10개씩 쪽 나누기 ── */
function initFaq() {
  // FAQ: 공법 필터 + 검색
  var techName = { '': '공통', roof: '루프가드', wall: '월터가드', penter: '펜터가드', road: '로드가드', poly: '폴리우레아' };
  var filt = $('#faqFilter'), list = $('#faqList'), q = $('#faqSearch'), cur = 'all', fper = 10, fpage = 1, fpager = $('#faqPager');
  var keys = ['all', 'roof', 'wall', 'penter', 'road', 'poly', ''];
  filt.innerHTML = keys.map(function (k) {
    var n = k === 'all' ? FAQ.length : FAQ.filter(function (f) { return f[0] === k; }).length;
    return '<button class="chip" aria-pressed="' + (k === 'all') + '" data-k="' + k + '">' + (k === 'all' ? '전체' : techName[k]) + '<span class="n">' + n + '</span></button>';
  }).join('');
  function renderFaq(scroll) {
    var s = q.value.trim().toLowerCase();
    var items = FAQ.filter(function (f) { return (cur === 'all' || f[0] === cur) && (!s || (f[2] + f[3] + f[1]).toLowerCase().indexOf(s) > -1); });
    var fpages = Math.max(1, Math.ceil(items.length / fper));
    if (fpage > fpages) fpage = fpages;
    items = items.slice((fpage - 1) * fper, fpage * fper);          // 10개씩 끊어서 보여 줌
    list.innerHTML = items.length ? items.map(function (f) {
      return '<details><summary><span class="q">Q</span><b><small>' + techName[f[0]] + (f[1] ? ' · ' + esc(f[1]) : '') + '</small>' + esc(f[2]) + '</b><span class="pm" aria-hidden="true"></span></summary><div class="a">' + esc(f[3]) + '</div></details>';
    }).join('') : '<p class="faq-empty">찾는 질문이 없나요? <a class="link-arrow" href="contact.html#inquiry">직접 문의하기 →</a></p>';
    var h = '';
    if (fpages > 1) {
      h = '<button aria-label="이전 쪽" ' + (fpage === 1 ? 'disabled' : '') + ' data-p="' + (fpage - 1) + '">‹</button>';
      for (var i = 1; i <= fpages; i++) h += '<button data-p="' + i + '"' + (i === fpage ? ' aria-current="page"' : '') + '>' + i + '</button>';
      h += '<button aria-label="다음 쪽" ' + (fpage === fpages ? 'disabled' : '') + ' data-p="' + (fpage + 1) + '">›</button>';
    }
    fpager.innerHTML = h;
    if (scroll === true) $('.faq-tools').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  fpager.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) { fpage = +b.getAttribute('data-p'); renderFaq(true); } });
  filt.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    cur = b.getAttribute('data-k'); fpage = 1;
    $$('.chip', filt).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    renderFaq();
  });
  q.addEventListener('input', function () { fpage = 1; renderFaq(); });
  renderFaq();

}


/* ── 협력기업: 지역 · 검색으로 협약사 찾기 (89곳, 한 장에 모두) ── */
function initPartners() {
  var bar = $('#pRegion'), body = $('#pBody'), q = $('#pSearch'), cnt = $('#pCount'), rname = $('#pRegionName'), empty = $('#pEmpty'), cur = '전체';
  // '서울 금천구'는 서울로 묶음
  var order = ['서울', '인천', '경기도', '대전', '대구', '울산', '부산', '충청북도', '충청남도', '경상북도', '경상남도', '전라북도'];
  function region(p) { return p[0].indexOf('서울') === 0 ? '서울' : p[0]; }
  var regs = order.filter(function (r) { return PARTNERS.some(function (p) { return region(p) === r; }); });
  bar.innerHTML = ['전체'].concat(regs).map(function (r) {
    var n = r === '전체' ? PARTNERS.length : PARTNERS.filter(function (p) { return region(p) === r; }).length;
    return '<button class="chip" aria-pressed="' + (r === '전체') + '" data-r="' + r + '">' + r + '<span class="n">' + n + '</span></button>';
  }).join('');
  /* 휴대폰(760px 이하): 지역 버튼 대신 검색 칸 왼쪽의 지역 선택창 (PC는 버튼 그대로) */
  var en = window.LANG === 'en';
  var RG_EN = { '서울': 'Seoul', '인천': 'Incheon', '경기도': 'Gyeonggi', '대전': 'Daejeon', '대구': 'Daegu', '울산': 'Ulsan', '부산': 'Busan', '충청북도': 'North Chungcheong', '충청남도': 'South Chungcheong', '경상북도': 'North Gyeongsang', '경상남도': 'South Gyeongsang', '전라북도': 'North Jeolla' };
  var sel = document.createElement('select');
  sel.id = 'pRegionSel'; sel.className = 'region-sel'; sel.setAttribute('aria-label', en ? 'Filter by region' : '지역 선택');
  sel.innerHTML = ['전체'].concat(regs).map(function (r) {
    var n = r === '전체' ? PARTNERS.length : PARTNERS.filter(function (p) { return region(p) === r; }).length;
    var name = r === '전체' ? (en ? 'All regions' : '지역 전체') : (en ? (RG_EN[r] || r) : r);
    return '<option value="' + r + '">' + name + ' (' + n + ')</option>';
  }).join('');
  var searchLab = document.querySelector('.partner-tools .search');
  if (searchLab) searchLab.parentNode.insertBefore(sel, searchLab);
  sel.addEventListener('change', function () { var b = bar.querySelector('[data-r="' + sel.value + '"]'); if (b) b.click(); });
  /* PC: 검색 칸의 바로 윗줄 맨 끝 칩 두 개(예: 충청남도 · 경상북도)의 왼쪽 끝 ~ 오른쪽 끝과 같은 폭 · 같은 자리에 맞춤.
     (검색 칸이 칩 줄 맨 끝에 같이 있든, 아래 줄에 따로 있든 같은 규칙. 윗줄에 칩이 둘 미만이면 기본 260px) */
  function fitPartnerSearch() {
    var box = document.querySelector('.partner-tools'), lab = box && box.querySelector('.search');
    if (!lab) return;
    lab.style.flex = ''; lab.style.width = ''; lab.style.marginLeft = ''; lab.style.marginRight = '';
    if (window.innerWidth <= 760) return;
    var chips = [].slice.call(bar.children);
    function apply() {
      var sr = lab.getBoundingClientRect();
      var above = chips.filter(function (c) { return c.getBoundingClientRect().bottom <= sr.top + 3; });
      if (above.length < 2) return false;
      var topY = Math.max.apply(null, above.map(function (c) { return c.getBoundingClientRect().top; }));
      var row = above.filter(function (c) { return Math.abs(c.getBoundingClientRect().top - topY) < 3; });
      if (row.length < 2) return false;
      var a = row[row.length - 2].getBoundingClientRect(), b = row[row.length - 1].getBoundingClientRect(), br = box.getBoundingClientRect();
      lab.style.flex = 'none'; lab.style.width = Math.round(b.right - a.left) + 'px';
      lab.style.marginLeft = 'auto'; lab.style.marginRight = Math.max(0, Math.round(br.right - b.right)) + 'px';
      return true;
    }
    var before = lab.getBoundingClientRect().top;
    if (apply() && Math.abs(lab.getBoundingClientRect().top - before) > 10) apply();   // 폭을 바꿨더니 다른 줄로 밀렸으면 한 번 더
  }
  fitPartnerSearch();
  window.addEventListener('resize', fitPartnerSearch);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPartnerSearch);
  if (window.MutationObserver) { var _pt = 0; new MutationObserver(function () { cancelAnimationFrame(_pt); _pt = requestAnimationFrame(fitPartnerSearch); }).observe(bar, { subtree: true, childList: true, characterData: true }); }
  var per = 10, page = 1, pager = $('#pPager');
  function render(scroll) {
    var s = q.value.trim().toLowerCase();
    var items = PARTNERS.filter(function (p) { return (cur === '전체' || region(p) === cur) && (!s || (p[1] + p[3] + p[0]).toLowerCase().indexOf(s) > -1); });
    var pages = Math.max(1, Math.ceil(items.length / per));
    if (page > pages) page = pages;
    var start = (page - 1) * per;
    body.innerHTML = items.slice(start, start + per).map(function (p, i) {
      var tel = p[2].replace(/~.*$/, '').replace(/[^\d]/g, '');
      return '<div class="prow" role="row"><span class="no">' + (start + i + 1) + '</span><span class="rg">' + esc(p[0]) + '</span><b class="nm">' + esc(p[1]) + '</b>' +
        '<a class="tl" href="tel:' + tel + '">' + esc(p[2]) + '</a><span class="ad">' + esc(p[3]) + '</span></div>';
    }).join('');
    cnt.textContent = items.length;
    rname.textContent = cur === '전체' ? '전국' : cur;          // 서울을 누르면 '서울 22개 협약사'
    empty.hidden = items.length > 0;
    // 쪽 번호: 20개씩 끊어서 다음 목록으로
    var h = '';
    if (pages > 1) {
      h = '<button aria-label="이전 쪽" ' + (page === 1 ? 'disabled' : '') + ' data-p="' + (page - 1) + '">‹</button>';
      for (var i = 1; i <= pages; i++) h += '<button data-p="' + i + '"' + (i === page ? ' aria-current="page"' : '') + '>' + i + '</button>';
      h += '<button aria-label="다음 쪽" ' + (page === pages ? 'disabled' : '') + ' data-p="' + (page + 1) + '">›</button>';
    }
    pager.innerHTML = h;
    if (scroll === true) $('#list .ptable').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  pager.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) { page = +b.getAttribute('data-p'); render(true); } });
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    cur = b.getAttribute('data-r'); page = 1;
    $$('.chip', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    sel.value = cur;
    render();
  });
  q.addEventListener('input', function () { page = 1; render(); });
  render();
}
