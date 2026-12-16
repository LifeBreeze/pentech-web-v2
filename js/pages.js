/* 시공사례 · 회사소개 · 소식 · 고객지원 */
window.initPage = function () {
  var page = document.body.getAttribute('data-page');
  if (page === 'cases') initCases();
  if (page === 'about') initAbout();
  if (page === 'news' && $('#newsLead')) initNews();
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

/* ── 소식: 대표 기사(최신 1건) + 주제 버튼 + 상반기 · 하반기로 묶은 목록 ── */
function initNews() {
  function topic(t) {
    if (/수상|특허|대상/.test(t)) return '수상 · 특허';
    if (/전시|참가|산업전|빌드위크/.test(t)) return '전시 · 행사';
    if (/MOU|맞손|봉사|후원|간담회|나눔/.test(t)) return '협약 · 나눔';
    return '기술';
  }
  function related(t) {                                   // 기사와 이어지는 페이지
    if (/특허|수상|대상/.test(t)) return ['특허 · 인증 보기', 'cert.html'];
    if (/AI|드론|진단|에어레카|AIREKA/.test(t)) return ['AI 외벽 진단 보기', 'tech.html?id=wall#keys'];
    if (/MOU|맞손/.test(t)) return ['협력기업 보기', 'partners.html'];
    return ['기술공법 보기', 'tech.html?id=roof'];
  }
  function idOf(n) { var m = /id=(\d+)/.exec(n[4]); return m ? m[1] : ''; }
  function href(n) { var id = idOf(n); return id ? 'news-article.html?id=' + id : n[4]; }
  function ext(n) { return idOf(n) ? '' : ' target="_blank" rel="noopener"'; }
  function summary(n) {                                   // 기사 본문 첫 문단에서 '[신문=기자]' 를 빼고 두 문장 안쪽
    var a = window.NEWS_ARTICLES && NEWS_ARTICLES[idOf(n)], t = '';
    if (a && a.b) a.b.some(function (b) { if (b[0] === 'p' && b[1].trim()) { t = b[1]; return true; } return false; });
    t = t.replace(/^\s*\[[^\]]*\]\s*/, '').split('\n')[0];
    var ss = t.match(/[^.!?]+[.!?]/g) || [t];
    var out = ss[0] || '';
    if (ss[1] && (out + ss[1]).length < 140) out += ss[1];
    return out.trim();
  }
  function period(d) { var y = d.slice(0, 4), m = +d.slice(5, 7); return y + '년 ' + (m >= 7 ? '하반기' : '상반기'); }
  var ALL = NEWS.map(function (n, i) { return { n: n, i: i, tp: topic(n[2]) }; });
  var lead = ALL[0], rest = ALL.slice(1);

  // 대표 기사
  var r = related(lead.n[2]), sm = summary(lead.n);
  $('#newsLead').innerHTML = '<article class="nlead">' +
    '<a class="nl-im" href="' + href(lead.n) + '"' + ext(lead.n) + ' tabindex="-1" aria-hidden="true"><img src="' + lead.n[3] + '" alt=""></a>' +
    '<div class="nl-tx"><p class="nl-meta"><span class="nl-new">최신 기사</span><span class="npress">' + esc(lead.n[1] || '보도자료') + '</span><span class="nd">' + lead.n[0] + '</span></p>' +
    '<h3><a href="' + href(lead.n) + '"' + ext(lead.n) + '>' + esc(lead.n[2]) + '</a></h3>' +
    (sm ? '<p class="nl-sum">' + esc(sm) + '</p>' : '') +
    '<p class="nl-btns"><a class="btn btn-ink" href="' + href(lead.n) + '"' + ext(lead.n) + '>기사 읽기 <span class="arr">→</span></a>' +
    '<a class="btn btn-line" href="' + r[1] + '">' + r[0] + ' <span class="arr">→</span></a></p></div></article>';

  // 주제 버튼
  var TOPICS = ['수상 · 특허', '전시 · 행사', '협약 · 나눔', '기술'], cur = '전체', bar = $('#newsTopics'), box = $('#newsGroups');
  bar.innerHTML = ['전체'].concat(TOPICS).map(function (t) {
    var c = t === '전체' ? ALL.length : ALL.filter(function (x) { return x.tp === t; }).length;
    return c ? '<button type="button" class="ntp" aria-pressed="' + (t === '전체') + '" data-t="' + t + '"><span>' + t + '</span><em>' + c + '</em></button>' : '';
  }).join('');

  function card(x) {
    var n = x.n;
    return '<a class="ncard" data-i="' + x.i + '" href="' + href(n) + '"' + ext(n) + '><span class="im"><img src="' + n[3] + '" alt="" loading="lazy"></span>' +
      '<span class="meta"><span class="npress">' + esc(n[1] || '보도자료') + '</span><span class="nd">' + n[0] + '</span><span class="nt">' + x.tp + '</span></span><h3>' + esc(n[2]) + '</h3></a>';
  }
  // 좁은 화면(태블릿 · 휴대폰): 카드 대신 목록형, 묶음마다 6건씩 '더 보기' — PC 는 모두 보여 줌
  var narrow = window.matchMedia('(max-width: 980px)'), STEP = 6, shown = {};
  function render() {
    var list = cur === '전체' ? rest : ALL.filter(function (x) { return x.tp === cur; });   // 주제를 고르면 대표 기사도 목록에 함께
    var groups = [], by = {};
    list.forEach(function (x) { var k = period(x.n[0]); if (!by[k]) { by[k] = []; groups.push(k); } by[k].push(x); });
    box.innerHTML = groups.map(function (k) {
      var all = by[k], lim = narrow.matches ? (shown[k] || STEP) : all.length, vis = all.slice(0, lim);
      return '<div class="ngroup" data-g="' + k + '"><h3 class="ng-h"><span>' + k + '</span><em>' + all.length + '건</em></h3><div class="ngrid">' + vis.map(card).join('') + '</div>' +
        (lim < all.length ? '<div class="pmore nmore"><button type="button" class="btn btn-line" data-more="' + k + '"><span>더 보기</span> <span class="pm-n">' + vis.length + ' / ' + all.length + '</span></button></div>' : '') + '</div>';
    }).join('');
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-more]'); if (!b) return;
    var k = b.getAttribute('data-more'), g = b.closest('.ngroup'), before = g.querySelectorAll('.ncard').length;
    shown[k] = (shown[k] || STEP) + STEP;
    render();
    var c = box.querySelector('.ngroup[data-g="' + k + '"]').querySelectorAll('.ncard')[before];   // 새로 나온 첫 기사로 초점 이동
    if (c) c.focus({ preventScroll: true });
  });
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('.ntp'); if (!b) return;
    cur = b.getAttribute('data-t'); shown = {};
    $$('.ntp', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    render();
  });
  if (narrow.addEventListener) narrow.addEventListener('change', render); else narrow.addListener(render);
  var q0 = parseInt((location.search.match(/[?&]n=(\d+)/) || [])[1], 10);    // 홈에서 누른 기사가 접혀 있으면 그 묶음을 펼쳐 둠
  if (q0 > 0 && q0 < NEWS.length) shown[period(NEWS[q0][0])] = 99;
  render();

  var q = parseInt((location.search.match(/[?&]n=(\d+)/) || [])[1], 10);   // 홈에서 누른 기사: 잠깐 강조
  if (q >= 0 && q < NEWS.length) {
    var el = q === 0 ? $('.nlead') : box.querySelector('.ncard[data-i="' + q + '"]');
    if (el) {
      el.classList.add('hl');
      setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 200);
      setTimeout(function () { el.classList.remove('hl'); }, 3200);
    }
  }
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

/* ── 고객지원(견적 문의): 문의 종류별 양식 · 입력 즉시 확인 · 사진 올리기 · 개인정보 요약 · 완료 화면 · 많이 묻는 질문 ── */
function initContact() {
  var form = $('#inqForm');
  // 관심 공법 (공법 페이지에서 ?tech=roof 로 오면 미리 골라 둠)
  var sel = $('#f-tech');
  sel.innerHTML = '<option value="">' + T('공법을 고르세요 (모르면 비워 두세요)') + '</option>' + TECH.map(function (t) { return '<option value="' + t.id + '">' + t.name + ' — ' + t.area + '</option>'; }).join('') + '<option value="etc">' + T('잘 모르겠어요 · 진단 요청') + '</option>';
  var m = /[?&]tech=(\w+)/.exec(location.search); if (m) sel.value = m[1];

  // 문의 종류: 견적이면 '건물 정보', 협약이면 '회사 정보' 상자를 보여 줌
  function syncKind() {
    var k = (form.querySelector('input[name="kind"]:checked') || {}).value;
    $$('.iq-box', form).forEach(function (b) { b.hidden = b.getAttribute('data-kind') !== k; });
  }
  if (/kind=협약/.test(decodeURIComponent(location.search))) { var kr = form.querySelector('input[name="kind"][value="협약"]'); if (kr) kr.checked = true; }
  syncKind();
  form.addEventListener('change', function (e) {
    if (e.target.name === 'kind') syncKind();
    if (e.target.name === 'part') {                         // '잘 모르겠어요'와 다른 부위는 함께 고르지 않음
      var unk = e.target.value === '잘 모르겠어요';
      if (e.target.checked) $$('input[name="part"]', form).forEach(function (c) { if (c !== e.target && (unk || c.value === '잘 모르겠어요')) c.checked = false; });
    }
  });

  /* 입력 검사: 빈 칸 · 이메일 형식 · 전화번호 자릿수 · 동의 체크. 틀린 칸에 'bad' 를 달고 첫 틀린 칸을 돌려줌 */
  function bad(f) {
    var inp = $('input, textarea, select', f);
    if (inp.type === 'checkbox') return !inp.checked;
    if (inp.type === 'radio') return !f.querySelector('input:checked');
    if (inp.type === 'email') return !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value.trim());
    if (inp.type === 'tel') return inp.value.replace(/\D/g, '').length < 9;
    return !inp.value.trim();
  }
  function check(f) { var b = bad(f); f.classList.toggle('bad', b); var i = $('input:not([type=radio]):not([type=checkbox]), textarea', f); if (i) i.setAttribute('aria-invalid', b ? 'true' : 'false'); return b; }
  function validate() {
    var first = null;
    $$('[data-req]', form).forEach(function (f) { if (check(f) && !first) first = $('input, textarea, select', f); });
    return first;
  }
  // 칸을 떠날 때 바로 확인 (한 번 틀린 칸은 고치는 즉시 다시 확인)
  form.addEventListener('focusout', function (e) {
    var f = e.target.closest('[data-req]'); if (!f || e.target.type === 'checkbox' || e.target.type === 'radio') return;
    if (e.target.value.trim()) check(f);
  });
  form.addEventListener('input', function (e) {
    var f = e.target.closest('[data-req]');
    if (e.target.id === 'f-tel') {                          // 전화번호 '-' 자동 (02 · 010 · 031 · 1599 꼴)
      var d = e.target.value.replace(/\D/g, '').slice(0, 11), v;
      if (/^1[5-9]/.test(d)) v = d.slice(0, 8).replace(/^(\d{4})(\d{1,4})$/, '$1-$2');
      else if (/^02/.test(d)) v = d.length > 9 ? d.replace(/^(02)(\d{4})(\d{1,4})$/, '$1-$2-$3') : d.replace(/^(02)(\d{1,3})(\d{0,4})$/, function (_, a, b, c) { return a + (b ? '-' + b : '') + (c ? '-' + c : ''); });
      else v = d.length > 10 ? d.replace(/^(\d{3})(\d{4})(\d{1,4})$/, '$1-$2-$3') : d.replace(/^(\d{3})(\d{1,3})(\d{0,4})$/, function (_, a, b, c) { return a + (b ? '-' + b : '') + (c ? '-' + c : ''); });
      e.target.value = v;
    }
    if (f && f.classList.contains('bad')) check(f);
  });
  form.addEventListener('change', function (e) { var f = e.target.closest('[data-req]'); if (f && (e.target.type === 'checkbox' || e.target.type === 'radio')) check(f); });

  // 현장 사진: 최대 5장, 이름 · 크기를 목록으로 (시안이라 어디에도 올리지 않음)
  var files = [], fin = $('#f-photo'), flist = $('#fileList'), drop = $('.iq-drop', form);
  function drawFiles() {
    flist.innerHTML = files.map(function (f, i) {
      return '<li><img alt="" src="' + URL.createObjectURL(f) + '"><span>' + esc(f.name) + '</span><small>' + Math.max(1, Math.round(f.size / 1024)) + 'KB</small><button type="button" data-rm="' + i + '" aria-label="' + esc(f.name) + ' ' + T('빼기') + '">×</button></li>';
    }).join('');
  }
  function addFiles(list) {
    [].forEach.call(list, function (f) { if (/^image\//.test(f.type) && files.length < 5) files.push(f); });
    drawFiles(); fin.value = '';
  }
  fin.addEventListener('change', function () { addFiles(fin.files); });
  flist.addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.getAttribute('data-rm'), 1); drawFiles(); fin.focus(); } });
  ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (e) { if (e.dataTransfer) addFiles(e.dataTransfer.files); });

  // 개인정보: 요약 표 + 동의 + '전문 보기'를 누르면 원래 사이트 안내문 전체
  $$('.iq-pol td', form).forEach(function (td) { td.setAttribute('data-th', T(td.getAttribute('data-th'))); });   // 휴대폰에서 칸 앞에 붙는 제목 (영어 화면도)
  var pol = $('#policy'), more = $('.iq-pol-more', form);
  pol.innerHTML = PRIVACY.split('\n').map(function (ln) { return /^\d+\.\s/.test(ln) ? '<h4>' + esc(ln) + '</h4>' : '<p>' + esc(ln) + '</p>'; }).join('');
  more.addEventListener('click', function () {
    var open = pol.hidden; pol.hidden = !open; more.setAttribute('aria-expanded', open);
    more.textContent = T(open ? '전문 접기' : '전문 보기');
  });

  // 보내기 → 같은 자리에 완료 화면 (시안: 실제로 보내지 않음)
  var done = $('#inqDone');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = validate();
    if (first) { first.focus(); return; }
    var now = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var no = 'PT-' + now.getFullYear() + p2(now.getMonth() + 1) + p2(now.getDate()) + '-' + String(Math.floor(Math.random() * 9000) + 1000);
    var who = esc(form.elements.name.value.trim());
    done.innerHTML = '<span class="iq-ok" aria-hidden="true">✓</span>' +
      '<p class="iq-no">' + T('접수 번호') + ' <b>' + no + '</b></p>' +
      '<h3>' + T('문의가 접수되었습니다') + '</h3>' +
      '<p class="iq-msg">' + (window.LANG === 'en' ? 'Thank you, ' + who + '. We will review your inquiry and contact you at the number you left. For urgent matters, call ' : who + ' 님, 남겨 주신 내용을 확인한 뒤 적어 주신 연락처로 연락드립니다. 급한 경우 ') + '<a href="tel:' + PHONE + '">' + PHONE + '</a>' + (window.LANG === 'en' ? '.' : '로 전화 주세요.') + '</p>' +
      '<ol class="iq-prog"><li class="on"><small>STEP 1</small><b>' + T('문의 접수') + '</b><span>' + T('완료') + '</span></li><li><small>STEP 2</small><b>' + T('현장 진단') + '</b><span>' + T('일정 조율 연락') + '</span></li><li><small>STEP 3</small><b>' + T('공법 · 견적 제안') + '</b><span>' + T('진단 후 안내') + '</span></li></ol>' +
      '<div class="iq-done-go"><a class="btn btn-blue" href="faq.html">' + T('자주 묻는 질문 보기') + ' <span aria-hidden="true">→</span></a><a class="btn btn-line" href="cases.html">' + T('시공사례 둘러보기') + ' <span aria-hidden="true">→</span></a></div>' +
      '<p class="iq-demo">' + T('수업 과제용 시안이라 실제로 전송되지는 않았어요.') + ' <button type="button" class="iq-again">' + T('다시 작성하기') + '</button></p>';
    form.hidden = true; done.hidden = false;
    var y = done.getBoundingClientRect().top + window.pageYOffset - 120;
    if (done.getBoundingClientRect().top < 80) window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    done.focus({ preventScroll: true });
  });
  done.addEventListener('click', function (e) {
    if (!e.target.closest('.iq-again')) return;
    form.reset(); files = []; drawFiles(); syncKind(); $$('.bad', form).forEach(function (f) { f.classList.remove('bad'); });
    done.hidden = true; form.hidden = false; form.elements.name.focus();
  });

  // 문의 전에 많이 묻는 질문 3개 (첫 질문은 펼쳐 둠)
  $('#iqFaq').innerHTML = [13, 11, 24].filter(function (i) { return FAQ[i]; }).map(function (i, n) {
    return '<details' + (n ? '' : ' open') + '><summary><span class="q" aria-hidden="true">Q</span><span class="qt">' + esc(FAQ[i][2]) + '</span><span class="pm" aria-hidden="true"></span></summary><div class="a">' + esc(FAQ[i][3]) + '</div></details>';
  }).join('');

  // 휴대폰 아래 '문의 작성': 양식 첫 칸으로
  $('.iq-bar .go').addEventListener('click', function (e) {
    e.preventDefault();
    var tgt = form.hidden ? done : form;
    window.scrollTo({ top: tgt.getBoundingClientRect().top + window.pageYOffset - 90, behavior: 'smooth' });
    if (!form.hidden) setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, 500);
  });
}


/* ── 시방서(spec.html): 카드 + 미리보기(PDF.js) · 다운로드 ── */
function initSpec() {
  // 시방서 (기존 '다운로드'): 원래 사이트 Proposal 페이지처럼 카드 + 미리보기 · 다운로드
  var ICON_DOC = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/></svg>';
  var ICON_DL = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7.5 11 12 15.5 16.5 11"/><path d="M5 19h14"/></svg>';
  var dlist = $('#docList');
  dlist.innerHTML = DOCS.map(function (d) {
    var fname = d[5] || d[1].replace(/[\\/:*?"<>|]/g, '') + '.pdf';
    var meta = d[6] ? '<p class="pdoc-meta">' + d[6].map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + '</p>' : '';
    var toc = d[7] ? '<div class="pdoc-toc"><p class="pdoc-tt">담긴 내용</p><ul>' + d[7].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : '';
    return '<article class="pdoc"><span class="pdoc-tag">' + d[0] + '</span><h3>' + esc(d[1]) + '</h3>' + meta + toc +
      '<button type="button" class="pdoc-btn" data-preview="' + esc(d[3]) + '" data-title="' + esc(d[1]) + '" data-fname="' + esc(fname) + '" data-orig="' + esc(d[4]) + '"><span>미리보기</span>' + ICON_DOC + '</button>' +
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
    $('#pdfOpen').href = url; $('#pdfDl').href = url; $('#pdfDl').setAttribute('download', b.getAttribute('data-fname') || title.replace(/[\\/:*?"<>|]/g, '') + '.pdf');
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
  /* 자주 묻는 질문: 검색(모든 공법에서) + 공법 칸 + 8개씩 '더 보기' + 답변 아래 관련 공법 링크 + 많이 찾는 질문 */
  var NAME = { all: '전체', roof: '루프가드', wall: '월터가드', penter: '펜터가드', road: '로드가드', poly: '폴리우레아', '': '공통' };
  var DESC = { all: '모든 질문', roof: '옥상 · 지붕 방수', wall: '외벽 균열 · 도장', penter: '주차장 바닥', road: '도로 · 미끄럼 방지', poly: '특수 방수 도막', '': '용어 · 공정' };
  var KEYS = ['all', 'roof', 'wall', 'penter', 'road', 'poly', ''];
  var POP = [7, 1, 21, 25, 33];                               // 많이 찾는 질문 (직접 고른 목록)
  var TAGS = ['누수', '경사지붕', '겨울', '냄새', '폐기물', '7공정'];
  var STEP = 8;
  var cats = $('#faqFilter'), list = $('#faqList'), q = $('#faqSearch'), title = $('#faqTitle'), allBtn = $('#faqAll'),
      moreBox = $('#faqMoreBox'), more = $('#faqMore'), moreN = $('#faqMoreN'), cur = 'all', lim = STEP;
  function key(f) { return f[0] || ''; }
  function count(k) { return k === 'all' ? FAQ.length : FAQ.filter(function (f) { return key(f) === k; }).length; }
  function link(k) { return k ? ['이 공법 자세히 보기', 'tech.html?id=' + k] : ['견적 · 상담 문의하기', 'contact.html#inquiry']; }
  function mark(t, s) {                                       // 검색어 표시 (글을 먼저 안전하게 바꾼 뒤)
    t = esc(t);
    if (!s) return t;
    var e = esc(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return t.replace(new RegExp(e, 'gi'), function (m) { return '<mark>' + m + '</mark>'; });
  }

  cats.innerHTML = KEYS.map(function (k) {
    return '<button type="button" class="fq-cat" data-k="' + k + '" aria-pressed="' + (k === 'all') + '"><b>' + NAME[k] + '</b><span>' + DESC[k] + '</span><em>' + count(k) + '</em></button>';
  }).join('');
  $('#faqTags').innerHTML = '<span class="fq-tl">많이 찾는 낱말</span>' + TAGS.map(function (t) { return '<button type="button" class="fq-tag" data-tag="' + t + '">#' + t + '</button>'; }).join('');
  $('#faqPop').innerHTML = POP.map(function (i) { return '<li><a href="#faq-' + i + '" data-pop="' + i + '">' + esc(FAQ[i][2]) + '</a></li>'; }).join('');

  function render(openId) {
    var s = q.value.trim(), sl = s.toLowerCase();
    var items = FAQ.map(function (f, i) { return { f: f, i: i }; }).filter(function (x) {
      if (s) return (x.f[1] + ' ' + x.f[2] + ' ' + x.f[3]).toLowerCase().indexOf(sl) > -1;   // 검색은 모든 공법에서
      return cur === 'all' || key(x.f) === cur;
    });
    if (openId != null) items.some(function (x, n) { if (x.i === openId && n >= lim) lim = n + 1; return x.i === openId; });
    var vis = items.slice(0, lim);
    title.innerHTML = s ? '<span>검색 결과</span><em>' + items.length + '</em>' : '<span>' + NAME[cur] + '</span><em>' + items.length + '</em>';
    list.innerHTML = vis.length ? vis.map(function (x) {
      var f = x.f, k = key(f), l = link(k), lab = NAME[k] + (f[1] ? ' · ' + f[1] : '');
      return '<details id="faq-' + x.i + '"' + (x.i === openId ? ' open' : '') + '><summary><span class="q">Q</span><b><small>' + esc(lab) + '</small><span class="qt">' + mark(f[2], s) + '</span></b><span class="pm" aria-hidden="true"></span></summary>' +
        '<div class="a"><div class="a-tx">' + mark(f[3], s) + '</div><p class="a-go"><a href="' + l[1] + '">' + l[0] + ' <span class="arr">→</span></a></p></div></details>';
    }).join('') : '<div class="faq-empty"><p>찾는 질문이 없습니다. 다른 낱말로 찾아보시거나 직접 문의해 주세요.</p><a class="btn btn-line" href="contact.html#inquiry">직접 문의하기 <span class="arr">→</span></a></div>';
    moreBox.hidden = vis.length >= items.length;
    moreN.textContent = vis.length + ' / ' + items.length;
    allBtn.hidden = !vis.length;
    syncAll();
  }
  function syncAll() {
    var ds = $$('details', list), open = ds.length && ds.every(function (d) { return d.open; });
    allBtn.setAttribute('aria-pressed', open ? 'true' : 'false');
    allBtn.textContent = open ? '모두 접기' : '모두 펼치기';
  }
  function setCat(k) {
    cur = k; lim = STEP;
    $$('.fq-cat', cats).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === k); });
  }
  function go(i, first) {                                      // 특정 질문을 펼쳐서 보여 줌
    if (!FAQ[i]) return;
    q.value = ''; setCat('all'); render(i);
    var d = document.getElementById('faq-' + i);
    if (d) setTimeout(function () { var y = d.getBoundingClientRect().top + window.pageYOffset - Math.max(90, (window.innerHeight - d.offsetHeight) / 2); window.scrollTo({ top: Math.max(0, y), behavior: first ? 'instant' : 'smooth' }); d.querySelector('summary').focus({ preventScroll: true }); }, first ? 350 : 60);
  }

  cats.addEventListener('click', function (e) {
    var b = e.target.closest('.fq-cat'); if (!b) return;
    q.value = ''; setCat(b.getAttribute('data-k')); render();
  });
  $('#faqTags').addEventListener('click', function (e) {
    var b = e.target.closest('.fq-tag'); if (!b) return;
    q.value = b.getAttribute('data-tag'); setCat('all'); render(); q.focus();
  });
  var tm;
  q.addEventListener('input', function () {
    clearTimeout(tm);
    tm = setTimeout(function () { lim = STEP; if (q.value.trim()) setCat('all'); render(); }, 150);
  });
  more.addEventListener('click', function () {
    var n = $$('details', list).length; lim += STEP; render();
    var d = $$('details', list)[n]; if (d) d.querySelector('summary').focus({ preventScroll: true });
  });
  allBtn.addEventListener('click', function () {
    var open = allBtn.getAttribute('aria-pressed') !== 'true';
    $$('details', list).forEach(function (d) { d.open = open; });
    syncAll();
  });
  list.addEventListener('toggle', syncAll, true);
  $('#faqPop').addEventListener('click', function (e) {
    var a = e.target.closest('[data-pop]'); if (!a) return;
    e.preventDefault(); go(+a.getAttribute('data-pop'));
    history.replaceState(null, '', '#faq-' + a.getAttribute('data-pop'));
  });
  render();
  function fromHash(first) { var h = /^#faq-(\d+)$/.exec(location.hash); if (h) go(+h[1], first === true); }   // 주소로 바로 들어온 질문
  fromHash(true);
  window.addEventListener('hashchange', fromHash);
}


/* ── 협력기업: 지역 · 검색으로 협약사 찾기 (89곳, 한 장에 모두) ── */
function initPartners() {
  /* 협력기업: 요약 숫자 띠 + 왼쪽 지역 목록(업체 많은 순) + 오른쪽 업체 목록(10곳씩, '더 보기'로 이어 보기) */
  var side = $('#pRegions'), body = $('#pBody'), q = $('#pSearch'), cnt = $('#pCount'), rname = $('#pRegionName'),
      resName = $('#pResName'), resN = $('#pResN'), empty = $('#pEmpty'), more = $('#pMore'), moreN = $('#pMoreN'), cur = '전체';
  var order = ['서울', '인천', '경기도', '대전', '대구', '울산', '부산', '충청북도', '충청남도', '경상북도', '경상남도', '전라북도'];
  function region(p) { return p[0].indexOf('서울') === 0 ? '서울' : p[0]; }     // '서울 금천구'는 서울로 묶음
  function count(r) { return PARTNERS.filter(function (p) { return region(p) === r; }).length; }
  var regs = order.filter(function (r) { return count(r) > 0; })
    .sort(function (a, b) { return count(b) - count(a) || order.indexOf(a) - order.indexOf(b); });

  // 요약 숫자 띠
  var metro = count('서울') + count('인천') + count('경기도');
  $('#pStats').innerHTML = [
    [PARTNERS.length, '곳', '전국 협약사'],
    [regs.length, '', '협약 시 · 도'],
    [metro, '곳', '수도권 협약사']
  ].map(function (x) { return '<li><b>' + x[0] + '<small>' + x[1] + '</small></b><span>' + x[2] + '</span></li>'; }).join('') +
    '<li class="ps-call"><a href="tel:15997041"><b>1599-7041</b></a><span>협약 문의 · 평일 09:00 ~ 18:00</span></li>';

  side.innerHTML = ['전체'].concat(regs).map(function (r) {
    var n = r === '전체' ? PARTNERS.length : count(r);
    return '<button type="button" class="preg" aria-pressed="' + (r === '전체') + '" data-r="' + r + '"><span>' + r + '</span><span class="n">' + n + '</span></button>';
  }).join('');

  var per = 10, shown = per;
  function mapUrl(ad) { return 'https://map.naver.com/p/search/' + encodeURIComponent(ad.split(',')[0].replace(/\(.*$/, '').trim()); }
  var PHONE = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  function render() {
    var s = q.value.trim().toLowerCase();
    var items = PARTNERS.filter(function (p) { return (cur === '전체' || region(p) === cur) && (!s || (p[1] + p[3] + p[0]).toLowerCase().indexOf(s) > -1); });
    body.innerHTML = items.slice(0, shown).map(function (p) {
      var tel = p[2].replace(/~.*$/, '').replace(/[^\d]/g, '');
      return '<li class="pitem"><div class="pi-h"><b class="pi-nm">' + esc(p[1]) + '</b><span class="pi-rg">' + esc(region(p)) + '</span></div>' +
        '<p class="pi-ad"><span>' + esc(p[3]) + '</span> <a class="pi-map" href="' + mapUrl(p[3]) + '" target="_blank" rel="noopener">지도 보기</a></p>' +
        '<a class="pi-tel" href="tel:' + tel + '">' + PHONE + '<span>' + esc(p[2]) + '</span></a></li>';
    }).join('');
    cnt.textContent = items.length; resN.textContent = items.length;
    rname.textContent = cur === '전체' ? '전국' : cur;
    resName.textContent = cur;
    empty.hidden = items.length > 0;
    more.parentNode.hidden = items.length <= shown;
    moreN.textContent = '(' + Math.min(shown, items.length) + ' / ' + items.length + ')';
  }
  more.addEventListener('click', function () { shown += per; render(); });
  side.addEventListener('click', function (e) {
    var b = e.target.closest('.preg'); if (!b) return;
    cur = b.getAttribute('data-r'); shown = per;
    $$('.preg', side).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    render();
    if (window.innerWidth <= 980) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  });
  q.addEventListener('input', function () { shown = per; render(); });
  render();
}
