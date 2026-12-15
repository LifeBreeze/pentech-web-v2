/* 기술공법 페이지: 주소의 ?id= 값으로 공법을 골라 같은 틀에 그린다 */
window.initPage = function () {
  var m = /[?&]id=(\w+)/.exec(location.search);
  var t = techById(m ? m[1] : 'roof') || TECH[0];
  document.body.setAttribute('data-tech', t.id);   /* 공법별 CSS (배너 · 여백) 를 고를 수 있게 */
  document.title = t.name + ' (' + t.area + ') — (주)펜테크 | 리디자인 시안';
  var IMGB = IMG;
  var no = 0;
  function eb() { return ''; }   /* 제목 위 파란 작은 라벨(01 핵심 기술 등)은 쓰지 않음 */

  var h = '';
  /* 표: 모든 열 글자 시작 간격이 같도록 열 폭을 균등하게 (첫 열은 안쪽 여백만큼 더 넓게) — 폭은 fitTables() 가 정함 */
  function cols(n) { var c = '<colgroup>'; for (var i = 0; i < n; i++) c += '<col>'; return c + '</colgroup>'; }

  /* 머리: 글은 종이 칸, 사진은 옆 칸 */
  h += '<section class="page-head" style="--banner:url(\'' + new URL(hd(t.banner), location.href).href + '\')"><div class="wrap"><div>' +
    '<nav class="crumb" aria-label="현재 위치"><a href="index.html">홈</a><span><a href="tech.html?id=roof">기술공법</a></span><span>' + t.name + '</span></nav>' +
    '<h1 class="rv-h"><small>' + t.en.toUpperCase() + ' · ' + t.area + '</small>' + t.name + '</h1>' +
    '<p class="lead rv-h">' + esc(t.headLead || t.lead) + '</p>' +
    (t.keys && t.keys.length
      ? '<ul class="head-keys">' + t.keys.map(function (k) { return '<li><b>' + esc(k[0]) + '</b></li>'; }).join('') + '</ul>'
      : '<p class="define">' + t.define + '</p>') + '</div></div></section>';

  /* 페이지 안 목차 */
  var toc = [['why', '문제 원인'], ['method', '공법 개요'], ['keys', '핵심 기술'], ['process', '시공 과정'], ['cases', '적용 사례'], ['perf', '성능 · 특허']];
  var LOGO = { roof: 1, wall: 2, penter: 3, road: 4, poly: 5 };      // 원래 사이트의 공법 로고(images/tech-logo/logoN.svg)
  // 휴대폰(760px 이하): 로고 + 지금 보는 항목 이름 하나 + ∨ 단추. 누르면 아래로 전체 목록이 펼쳐짐 (PC는 탭 줄 그대로)
  var CHEV = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  h += '<nav class="toc toc-drop" aria-label="이 페이지 목차"><div class="wrap">' + (LOGO[t.id] ? '<span class="toc-logo"><img src="images/tech-logo/logo' + LOGO[t.id] + '.svg" alt="' + esc(t.name) + ' 로고" height="34"></span>' : '') +
    // 휴대폰: 로고 옆 공법 이름 + ∨ → 다른 공법 페이지로 가는 목록 (PC에서는 숨김)
    '<div class="toc-tech"><button type="button" class="toc-tbtn" aria-expanded="false" aria-controls="tocTech" aria-label="공법 선택: ' + esc(t.name) + '"><span>' + esc(t.name) + '</span>' + CHEV + '</button>' +
    '<ul id="tocTech">' + TECH.map(function (x) { return '<li><a href="tech.html?id=' + x.id + '"' + (x.id === t.id ? ' class="on" aria-current="page"' : '') + '>' + esc(x.name) + '<small>' + esc(x.area) + '</small></a></li>'; }).join('') + '</ul></div>' +
    '<button type="button" class="toc-cur" aria-expanded="false" aria-controls="tocList"><span>' + toc[0][1] + '</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>' +
    '<ul id="tocList">' + toc.map(function (x) { return '<li><a href="#' + x[0] + '">' + x[1] + '</a></li>'; }).join('') + '</ul></div></nav>';

  /* 왜 문제인가 */
  var p = t.problem;
  h += '<section class="sec" id="why"><div class="wrap why' + (p.photos.length ? '' : ' why-solo') + '"><div class="rv">' + eb('문제 원인') +
    '<p class="co-mark">' + esc(t.en.toUpperCase()) + '</p>' +   // 다른 세부 페이지처럼 본문 첫머리에 영문 이름
    '<h2 class="h2">' + esc(p.title) + '</h2><p class="lead">' + esc(p.text) + '</p>' +
    '<p class="causes-label" style="margin-top:28px;font-weight:800">' + esc(p.label) + '</p>' +
    '<ol class="causes" style="margin-top:10px">' + p.items.map(function (c, i) {
      return '<li><em>0' + (i + 1) + '</em><b>' + esc(c[0]) + '<small>' + esc(c[1]) + '</small></b><span>' + esc(c[2]) + '</span></li>';
    }).join('') + '</ol></div>' +
    (p.photos.length ? '<div class="why-photos rv' + (p.photos.length === 1 ? ' one' : (p.items.length >= 4 ? ' stack' : '')) + '">' + p.photos.map(function (x) { return ph(x[0], x[1], 'why'); }).join('') + '</div>' : '') + '</div></section>';

  /* 공법 개요 + 층 단면 */
  var md = t.method;
  var isSteps = /^\d차/.test(md.points[0]);
  var pts = isSteps
    ? '<ol class="steps-list">' + md.points.map(function (s) {
        var mm = /^(\d차):\s*(.*)$/.exec(s);
        return mm ? '<li><span><b>' + mm[1] + '</b> · ' + esc(mm[2]) + '</span></li>' : '<li class="note"><span>' + esc(s) + '</span></li>';
      }).join('') + '</ol>'
    : '<ul class="checks" style="margin-top:18px">' + md.points.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
  h += '<section class="sec alt" id="method"><div class="wrap"><div class="method fit"><div class="rv">' + eb('공법 개요') +
    '<h2 class="h2">' + esc(md.title) + '</h2>' + pts +
    '<p class="fields"><b>적용 분야</b>' + esc(md.fields) + '</p></div>' +
    '<div class="rv">' + strataHTML(t) + '</div></div>';
  if (t.compare) {
    var c = t.compare;
    h += '<div class="compare rv"><h3 class="h3" style="margin-bottom:30px">' + esc(c.title) + '</h3><div class="tbl tbl-scroll"><table>' + cols(c.head.length) +
      '<thead><tr>' + c.head.map(function (x) { return '<th scope="col">' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      c.rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td class="hi">' + esc(r[2]) + '</td></tr>'; }).join('') +
      '</tbody></table></div></div>';
  }
  h += '</div></section>';

  /* 핵심 기술: 기존 사이트 방식 (큰 도해 → 2열 설명 → 사진 옆 설명), 장점 4가지는 2×2, 아래에 블로그 링크 */
  h += '<section class="sec" id="keys"><div class="wrap"><div class="sec-head rv" style="margin-bottom:28px"><div>' + eb('핵심 기술') +
    '<h2 class="h2">' + t.name + ' 핵심 기술 요소<small class="en">(Key Technology)</small></h2>' +
    '<p class="fields-line">적용 분야: ' + esc(md.fields) + '</p></div></div>';
  if (md.diagram) h += '<figure class="diagram rv">' + ph((window.LANG === 'en' && md.imageEn) || md.image[0], md.image[1], 'diagram') + '</figure>';
  h += '<div class="keys">' + t.keys.map(function (k) {
      return '<article class="key rv"><h3>' + esc(k[0]) + '<small>(' + esc(k[1]) + ')</small></h3>' +
        '<ul class="dots">' + k[2].map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></article>';
    }).join('') + '</div>';
  if (t.proof) {
    h += '<div class="proof rv"><div><b>차열 상도, 열화상으로 확인했습니다</b><p>' + esc(t.proof.text) + '</p></div>' +
      '<div>' + ph(t.proof.img, '열화상 비교: 슁글 마감(오른쪽) vs 루프가드 차열 상도(왼쪽)', 'proof') + '</div></div>';
  }
  h += '<div class="keys-foot rv"><p>현장 이야기와 더 많은 시공 기록은 펜테크 블로그와 유튜브에 있습니다.</p><div class="btns">' +
    '<a class="btn btn-ink btn-sm" href="' + t.blog + '" target="_blank" rel="noopener">' + t.name + ' 블로그 바로가기 <span class="arr">↗</span></a>' +
    (t.blog2 ? '<a class="btn btn-line btn-sm" href="' + t.blog2 + '" target="_blank" rel="noopener">시공 현장 인터뷰 ↗</a>' : '') +
    '<a class="btn btn-line btn-sm" href="cases.html#' + t.videoCat + '">시공 영상 보기</a></div></div></div></section>';

  /* 시공 과정: 큰 사진 하나 + 차수 목록. 사진을 누르면 다음 단계로 넘어간다 */
  h += '<section class="sec alt" id="process"><div class="wrap"><div class="sec-head rv"><div>' + eb('시공 과정') +
    '<h2 class="h2">' + esc(t.name + ' 시공 과정') + '</h2><p class="lead">' + '차수를 고르거나, 사진을 누르면 다음 단계로 넘어갑니다.' + '</p></div></div>' +
    '<div id="procBox" class="rv"></div></div></section>';

  /* 적용 사례 */
  /* '시공 영상으로 보기' 링크: 사진 줄의 마지막 줄에 빈 칸이 있으면 그 빈 칸에 넣고, 빈 칸이 없으면 제목줄 오른쪽에 둠 */
  var cCols = casesCols(t.cases.items.length), cEmpty = t.cases.items.length % cCols !== 0;
  var vLink = '<a class="link-arrow" href="cases.html#' + t.videoCat + '">시공 영상으로 보기 →</a>';
  h += '<section class="sec" id="cases"><div class="wrap"><div class="sec-head rv"><div>' + eb('적용 사례') +
    '<h2 class="h2">' + t.name + '로 다시 태어난 현장</h2><p class="lead">사진을 누르면 크게 볼 수 있습니다.</p></div>' +
    (cEmpty ? '' : vLink) + '</div>' +
    '<div class="cases rv" style="grid-template-columns:repeat(' + cCols + ',minmax(0,1fr))">' + t.cases.items.map(function (c) { return ph(IMGB + t.cases.base + c[0] + '.webp', c[1], 'cases'); }).join('') +
    (cEmpty ? '<div class="cases-more">' + vLink + '</div>' : '') + '</div></div></section>';

  /* 성능 · 시험성적: 표는 양옆으로 */
  h += '<section class="sec alt" id="perf"><div class="wrap"><div class="sec-head rv"><div>' + eb('성능') +
    '<h2 class="h2">성능 · 시험성적 · 특허</h2></div></div>';
  if (t.tests) {
    h += '<div class="tests rv">' + t.tests.map(function (ts) {
      return '<div class="tbl tbl-scroll"><table><caption>' + esc(ts.title) + '</caption>' + cols(ts.head.length) + '<thead><tr>' +
        ts.head.map(function (x) { return '<th scope="col">' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        ts.rows.map(function (r) {
          return '<tr><th scope="row">' + esc(r[0]) + '</th>' + r.slice(1).map(function (v, vi) {
            if (v === '합격') return '<td><span class="pass">합격</span></td>';
            var last = vi === r.length - 2 && ts.head[ts.head.length - 1] === '결과';
            var res = ts.head[ts.head.length - 1] === '판정' && vi === r.length - 3;
            return '<td' + (last || res ? ' class="hi"' : '') + '>' + esc(v) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }).join('') + '</div>';
    if (t.tests[0].note) h += '<p class="warn">※ 기존 사이트에 적힌 수치를 그대로 옮겼습니다. 표 제목이 \'월터가드\'로 되어 있고 숫자가 루프가드 표와 같아, 실제 폴리우레아 성적인지 확인이 필요합니다.</p>';
  }
  if (t.metrics) {
    h += '<div class="metrics rv" style="margin-top:' + (t.tests ? '16px' : '0') + '">' + t.metrics.map(function (x) { return '<div class="metric"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>';
  }
  /* 특허: 성능과 같은 구역 안에 (따로 두면 한 줄짜리 구역이 생겨 허전함) */
  h += '<div class="sec-head rv" id="patent" style="margin:76px 0 30px"><h3 class="h3">' + t.name + ' 관련 특허 ' + t.patents.length + '건</h3>' +
    '<a class="link-arrow" href="cert.html">특허 및 인증 전체 →</a></div>' +
    '<div class="patents rv">' + t.patents.map(function (x) { return patentBtn(x, 'pat-' + t.id); }).join('') + '</div>' +
    '<div class="pat-more rv"><a class="link-arrow" href="cert.html">특허 및 인증 전체 →</a></div>';   // 휴대폰: 제목 옆 링크 대신 특허 상자 오른쪽 아래에 (같은 밑줄 글자)
  h += '</div></section>';

  /* 다른 공법 */
  h += '<section class="sec tight"><div class="wrap"><div class="sec-head rv" style="margin-bottom:30px"><h2 class="h3">다른 곳도 문제인가요?</h2></div>' +
    '<div class="solutions four rv" aria-label="다른 공법">' +
    TECH.filter(function (x) { return x.id !== t.id; }).map(function (x) {
      return '<a class="solution" href="tech.html?id=' + x.id + '" style="--c:' + x.color + '"><img src="' + x.card + '" alt="" loading="lazy"><div><small>' + x.where + '</small><b>' + x.name + '</b></div></a>';
    }).join('') + '</div></div></section>';

  /* 상담 띠 */
  h += '<section class="cta" style="--cta-img:url(\'' + new URL(hd(t.banner), location.href).href + '\')"><div class="wrap"><div><h2>' + esc(t.cta) + '</h2><p>현장 상태를 보고 ' + t.name + '가 맞는지부터 정직하게 말씀드립니다.</p></div>' +
    '<div class="btns"><a class="btn btn-light" href="contact.html?tech=' + t.id + '#inquiry">' + t.name + ' 견적 문의 <span class="arr">→</span></a>' +
    '<a class="btn btn-line" href="spec.html">시방서</a></div></div></section>';

  $('#tech').innerHTML = h;
  initProc(t);
  initWhyFit();
  initTableFit();
  initMethodFit();
  initAutoFit();
};

/* 왜 문제인가 (PC): 사진 묶음을 '5대 원인' 표와 위·아래 줄을 맞춤. 사진은 자르지 않고 폭만 조절 */
function fitWhy() {
  var box = document.querySelector('.why-photos'), list = document.querySelector('.why .causes');
  if (!box || !list) return;
  var phs = [].slice.call(box.querySelectorAll('.ph')), imgs = phs.map(function (p) { return p.querySelector('img'); });
  box.style.width = ''; box.style.marginTop = ''; box.style.gridTemplateColumns = '';
  imgs.forEach(function (m) { m.style.height = ''; m.style.objectFit = ''; });
  if (window.innerWidth <= 980) return;
  if (document.body.hasAttribute('data-tech')) return;   // 공법 페이지: 사진 칸 높이는 CSS 가 글 묶음에 맞춤
  if (imgs.some(function (m) { return !m.naturalWidth; })) return;          // 사진을 다 받은 뒤에 계산
  var n = phs.length, sumR = 0;
  imgs.forEach(function (m) { sumR += m.naturalHeight / m.naturalWidth; });
  var cs = getComputedStyle(box), gapY = (parseFloat(cs.rowGap) || 0) * (n - 1), gapX = parseFloat(cs.columnGap) || 0;
  function pageTop(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }   // 나타나기 움직임(transform)에 영향받지 않는 위치
  function caps() { var c = 0; phs.forEach(function (p, i) { c += p.offsetHeight - imgs[i].offsetHeight; }); return c; }
  box.style.width = '100%';
  var cw = box.offsetWidth, top = pageTop(list) - pageTop(box), target = list.offsetHeight;
  /* 1) 사진을 자르지 않고 위아래로 쌓았을 때 표 높이에 딱 맞는 폭 */
  var w = Math.min(cw, 500);
  for (var k = 0; k < 4; k++) {
    box.style.width = w + 'px';
    var nw = Math.floor(Math.max(300, Math.min(600, cw, (target - gapY - caps()) / sumR)));
    if (Math.abs(nw - w) < 1) break;
    w = nw;
  }
  box.style.marginTop = Math.max(0, top) + 'px';
  if (n === 1) { box.style.width = w + 'px'; return; }
  /* 2) 그 폭이 좁으면 루프가드처럼 넓게(540px) 키우고, 높이는 표에 맞춰 사진을 살짝 자름 */
  var wide = Math.max(w, Math.min(cw, 540)), avail = target - gapY - caps();
  if ((avail / n) / wide >= (sumR / n) * 0.6) {                     // 원래 높이의 60% 이상은 남을 때만
    box.style.width = wide + 'px';
    imgs.forEach(function (m) { m.style.height = Math.floor(avail * (m.naturalHeight / m.naturalWidth) / sumR) + 'px'; m.style.objectFit = 'cover'; });
    return;
  }
  /* 3) 표가 짧아 쌓으면 너무 많이 잘리면: 두 장을 나란히 놓아 칸 폭을 꽉 채움 (높이는 표에 맞추되 너무 길쭉해지진 않게) */
  box.style.width = '100%'; box.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
  var colW = (cw - gapX * (n - 1)) / n, capS = 0;
  phs.forEach(function (p, i) { capS = Math.max(capS, p.offsetHeight - imgs[i].offsetHeight); });
  var h = Math.floor(Math.min(target - capS, colW * 1.15));
  imgs.forEach(function (m) { m.style.height = h + 'px'; m.style.objectFit = 'cover'; });
}
function initWhyFit() {
  var box = document.querySelector('.why-photos'), list = document.querySelector('.why .causes');
  if (!box || !list) return;
  [].slice.call(box.querySelectorAll('img')).forEach(function (m) { m.loading = 'eager'; m.addEventListener('load', fitWhy); });
  window.addEventListener('resize', fitWhy);
  if (window.ResizeObserver) new ResizeObserver(fitWhy).observe(list);       // 글꼴 · 영어 전환으로 표 높이가 바뀌면 다시 맞춤
  fitWhy();
}

/* 적용 사례 칸 수: 마지막 줄에 사진 한 장만 남지 않게 (5장 → 5칸, 9장 → 5 + 4) */
function casesCols(n) {
  if (window.innerWidth <= 760) return 2;
  if (window.innerWidth <= 960) return 3;
  /* 사진 + '시공 영상으로 보기' 링크 칸이 마지막 줄을 딱 채우도록 (5장→3칸, 7장→4칸, 9장→5칸) */
  if ((n + 1) % 5 === 0) return 5;
  if ((n + 1) % 4 === 0) return 4;
  if ((n + 1) % 3 === 0) return 3;
  return 4;
}

/* ── 공정 보기 ── */
function procItems(pr) {
  var a = [];
  pr.steps.forEach(function (s) { a.push({ imgs: [hd(IMG + pr.base + s[0] + '.webp')], tag: /^\d+$/.test(s[1]) ? s[1] + '단계' : s[1], label: s[2], done: false }); });
  if (pr.done && pr.done.length) {                                   // 완료 사진은 한 단계로 합쳐서 함께 보여 줌
    var labels = [];
    pr.done.forEach(function (d) { if (labels.indexOf(d[1]) < 0) labels.push(d[1]); });
    a.push({ imgs: pr.done.map(function (d) { return hd(IMG + pr.base + d[0] + '.webp'); }), tag: '완료', label: labels.join(' · '), done: true });
  }
  return a;
}
function initProc(t) {
  var box = document.getElementById('procBox');
  if (!box) return;
  var g = 0, i = 0, pre = -1;
  /* 휴대폰(760px 이하) · 모든 공법: 사진 위 '1차 공정 | 단계 이름', 사진 아래 '< 단계 점 >' 한 줄 → 단계 설명 → 넓은 '다음 단계' 단추.
     이 방식에서는 사진 위 예전 제목줄 · 이전/다음 · 선택창을 CSS로 숨김. PC에서는 pv-stage · pv-pic 이 display: contents 라 예전 그대로 */
  var OVL = true, PHONE = window.matchMedia('(max-width: 760px)');
  /* PC(981px 이상) 시안 · 지금은 루프가드만: 왼쪽도 휴대폰과 같은 카드, 오른쪽 단계 목록에 작은 사진. 태블릿(761~980)은 예전 그대로 */
  var PCCARD = true,   /* 공법 5종 모두 루프가드와 같은 시공 과정 카드 */ WIDE = window.matchMedia('(min-width: 981px)');
  function cardOn() { return PHONE.matches || (PCCARD && WIDE.matches); }
  var ARR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function stepName(s) {   // '1차 공정 | 단계 이름' (완료 사진은 '시공 완료')
    return '<b>' + (s.done ? '시공 완료' : esc(s.tag)) + (/차$/.test(s.tag) ? '<span class="gj"> 공정</span>' : '') + '</b>' + (s.done ? '' : '<i></i><span class="lb">' + esc(s.label) + '</span>');
  }
  function tabsHtml(cls) {   // PC 카드(루프가드 시안): 왼쪽 단계 목록 위에 붙은 책갈피 탭 (슁글 지붕 · 슬라브 지붕). 휴대폰 · 태블릿에서는 숨기고 위의 단추 줄을 씀
    if (cls === 'pv-tabs-m' ? !t.process.length : (t.process.length < 2 || !PCCARD)) return '';   // 휴대폰 책갈피는 모든 공법 (종류가 하나뿐이어도 이름표처럼 하나), PC 책갈피는 루프가드만   // 휴대폰 책갈피(pv-tabs-m)는 모든 공법, PC 책갈피는 루프가드만
    return '<div class="pv-tabs n' + t.process.length + (cls ? ' ' + cls : '') + '" role="tablist" aria-label="시공 종류">' + t.process.map(function (p, pi) {
      return '<button type="button" role="tab" aria-selected="' + (pi === g) + '" data-g="' + pi + '">' + esc(p.title) + '</button>';
    }).join('') + '</div>';
  }
  function headHtml(it) {   // PC 카드에서는 앞에 지붕 종류 ('슁글 지붕 | 1차 공정 | 하도 도포'), 휴대폰에서는 CSS로 숨김 (위 단추 줄과 겹치므로)
    var grp = PCCARD && t.process.length > 1 ? '<em class="grp">' + esc(t.process[g].title) + '</em><i class="grp-i"></i>' : '';
    return '<div class="pv-head"><div class="pv-ov">' + grp + stepName(it) + '</div></div>';
  }
  function underHtml(it, items) {   // 사진 아래: < 점 > (지금 단계는 긴 남색 막대, 점을 누르면 그 단계로) → 설명 → 다음 단계 단추
    var n = items.length, note = t.stepNotes && t.stepNotes[it.done ? '완료' : it.label], nx = items[i + 1];
    var dots = '<div class="pv-dotrow"><button type="button" class="pv-arr prev" data-prev aria-label="이전 단계"' + (i === 0 ? ' disabled' : '') + '>' + ARR + '</button><div class="pv-dots">';
    for (var k = 0; k < n; k++) dots += '<button type="button" data-i="' + k + '"' + (k === i ? ' aria-current="step"' : '') + ' aria-label="' + (k + 1) + ' / ' + n + '"></button>';
    dots += '</div><button type="button" class="pv-arr next" data-next aria-label="다음 단계"' + (nx ? '' : ' disabled') + '>' + ARR + '</button></div>';
    // 다음 단계 띠 (남색): 왼쪽 다음 단계 작은 사진 · '다음 단계' / 단계 이름 · 오른쪽 >. 마지막 장에서는 첫 단계 사진 · '처음부터 다시'
    var to = nx || items[0];
    var go = '<button type="button" class="pv-go' + (nx ? '' : ' again') + '" data-next><img class="th" src="' + esc(to.imgs[0]) + '" alt="">' +
      '<span class="tx"><small>' + (nx ? '다음 단계' : '시공 완료') + '</small><span class="nm">' + (nx ? stepName(nx) : '<b>처음부터 다시 ↺</b>') + '</span></span>' + ARR + '</button>';
    return dots + (note ? '<p class="pv-note">' + esc(note) + '</p>' : '') + go;
  }
  var shown = null;   // 바로 전에 그린 { g, i } — 휴대폰 단계 전환 효과의 방향을 정함
  var CALM = window.matchMedia('(prefers-reduced-motion: reduce)');
  function slideIn(dir) {   // 휴대폰 루프가드: 단계 이름 · 사진 · 설명이 넘긴 방향에서 살짝 밀려 들어오며 나타남
    if (!box.animate || pcOn()) return;   // PC 카드는 crossFade · 선택 표시 이동으로 대신
    [].forEach.call(box.querySelectorAll('.pv-stage .pv-ov, .pv-stage .pv-photo, .pv-stage .pv-note'), function (el, k) {
      el.animate([{ opacity: 0, transform: 'translateX(' + (dir * 18) + 'px)' }, { opacity: 1, transform: 'none' }],
        { duration: 260, delay: k * 25, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    });
  }
  function selTab() { return [].filter.call(box.querySelectorAll('.pv-tabs [aria-selected="true"]'), function (b) { return b.offsetParent; })[0]; }
  function pcOn() { return PCCARD && WIDE.matches; }
  /* PC 루프가드: 선택된 줄 표시(연남색 배경 + 왼쪽 막대)를 따로 그려, 단계를 바꾸면 새 줄로 미끄러져 이동 */
  function placeInd(from) {
    var pv = box.querySelector('.procview'), ind = pv && pv.querySelector('.pv-ind'), cur = pv && pv.querySelector('.pv-steps button[aria-current="step"]');
    if (!ind) return;
    if (!cur || !pcOn()) { ind.style.display = 'none'; return; }
    var pr = pv.getBoundingClientRect(), r = cur.getBoundingClientRect(), last = !cur.parentNode.nextElementSibling;
    ind.style.display = ''; ind.style.left = (r.left - pr.left) + 'px'; ind.style.width = r.width + 'px';
    ind.style.top = (r.top - pr.top) + 'px'; ind.style.height = r.height + 'px'; ind.style.borderRadius = '0';
    if (from && ind.animate && !CALM.matches) ind.animate([{ top: from.top + 'px', height: from.h + 'px' }, { top: (r.top - pr.top) + 'px', height: r.height + 'px' }], { duration: 340, easing: 'cubic-bezier(.3,.7,.2,1)' });
  }
  function crossFade(src) {   // PC 루프가드: 전 사진이 새 사진 위에서 서서히 사라짐 (사진은 미리 받아 둠)
    var pic = box.querySelector('.pv-pic'); if (!pic || !src || !pic.animate || CALM.matches) return;
    var o = document.createElement('img'); o.className = 'pv-old'; o.src = src; o.alt = ''; pic.appendChild(o);
    o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: 'ease-out' }).onfinish = function () { o.remove(); };
  }
  /* 휴대폰: 단계마다 설명 길이가 달라 카드 높이(맨 아래 '다음 단계' 단추 위치)가 바뀌지 않게, 이 시공 종류에서 가장 긴 설명 높이로 설명 칸을 맞춤 */
  function fixNote() {
    var note = box.querySelector('.pv-stage .pv-note');
    if (!note) return;
    note.style.minHeight = '';
    if (!PHONE.matches || !t.stepNotes) return;
    var m = note.cloneNode(false); m.setAttribute('data-measure', ''); m.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;min-height:0;width:' + note.clientWidth + 'px';
    note.parentNode.appendChild(m);
    var h = 0;
    procItems(t.process[g]).forEach(function (s) { var tx = t.stepNotes[s.done ? '완료' : s.label]; if (tx) { m.textContent = (window.__tr ? window.__tr(tx) : tx); h = Math.max(h, m.offsetHeight); } });
    m.remove();
    if (h) note.style.minHeight = h + 'px';
    // 맨 아래 '다음 단계' 단추도: 다음 단계 이름이 길어 두 줄이 되는 단계가 있으면 모든 단계에서 그 높이로
    var go = box.querySelector('.pv-stage .pv-go'); if (!go) return;
    go.style.minHeight = '';
    var items = procItems(t.process[g]), c = go.cloneNode(true), gh = 0;
    c.setAttribute('data-measure', '');
    c.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;min-height:0;width:' + go.offsetWidth + 'px';
    go.parentNode.appendChild(c);
    var nm = c.querySelector('.nm'), sm = c.querySelector('small');
    items.forEach(function (s, k) {
      var nx = items[k + 1];
      if (sm) sm.textContent = trT(nx ? '다음 단계' : '시공 완료');
      if (nm) { nm.innerHTML = nx ? stepName(nx) : '<b>처음부터 다시 ↺</b>'; trIn(nm); }
      gh = Math.max(gh, c.offsetHeight);
    });
    c.remove();
    if (gh) go.style.minHeight = gh + 'px';
    // 단계 이름 줄(사진 위)도: 이름이 길어 두 줄이 되는 단계가 있으면 모든 단계에서 그 높이로
    var hd = box.querySelector('.pv-stage .pv-head'), ov = hd && hd.querySelector('.pv-ov'); if (!ov) return;
    hd.style.minHeight = '';
    var hc = hd.cloneNode(true), hh = 0; hc.setAttribute('data-measure', ''); hc.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;min-height:0;width:' + hd.offsetWidth + 'px';
    hd.parentNode.appendChild(hc);
    var ho = hc.querySelector('.pv-ov'), keep = ho.querySelector('.grp') ? ho.querySelector('.grp').outerHTML + ho.querySelector('.grp-i').outerHTML : '';
    items.forEach(function (s) { ho.innerHTML = keep + stepName(s); trIn(ho); hh = Math.max(hh, hc.offsetHeight); });
    hc.remove();
    if (hh) hd.style.minHeight = hh + 'px';
  }
  function trT(x) { return window.__tr ? window.__tr(x) : x; }
  function trIn(el) {   // 영어 화면: 잰 글이 실제 화면처럼 번역된 길이가 되도록
    if (!window.__tr) return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var v = n.nodeValue.trim(); if (v) n.nodeValue = n.nodeValue.replace(v, window.__tr(v)); }
  }
  var swipedAt = 0;
  function draw() {
    var items = procItems(t.process[g]), it = items[i], last = i === items.length - 1;
    var grpChanged = !!shown && shown.g !== g;
    var from = shown && shown.g === g ? shown.i : -1; shown = { g: g, i: i };
    var oInd = pcOn() && from >= 0 && from !== i && box.querySelector('.pv-ind'), oldInd = oInd ? { top: oInd.offsetTop, h: oInd.offsetHeight } : null;
    var oImg = pcOn() && from >= 0 && from !== i && box.querySelector('.pv-photo img'), oldSrc = oImg ? oImg.getAttribute('src') : '';
    if (pre !== g) { pre = g; items.forEach(function (s) { s.imgs.forEach(function (u) { new Image().src = u; }); }); }   // 이 그룹 사진을 미리 받아 둠
    var groups = t.process.length > 1 ? '<div class="pv-groups m-off' + (PCCARD ? ' pc-off' : '') + '" role="tablist" aria-label="시공 종류">' + t.process.map(function (p, pi) {
      return '<button class="chip" role="tab" aria-selected="' + (pi === g) + '" data-g="' + pi + '">' + esc(p.title).replace(/ · /g, ' · ') + '</button>';   // 가운뎃점이 줄 맨 앞으로 가지 않게 (휴대폰에서 이름이 두세 줄로 나뉠 때)
    }).join('') + '</div>' : '';
    var photo = it.done
      ? '<div class="pv-photo n' + it.imgs.length + '">' + it.imgs.map(function (u) {
          return '<button type="button" class="pv-img" data-zoom data-src="' + esc(u) + '" data-cap="' + esc(it.label) + '" data-group="pv" aria-label="사진 크게 보기"><img src="' + esc(u) + '" alt="' + esc(it.label) + '"></button>';
        }).join('') + '</div>'
      : '<button type="button" class="pv-photo" data-next aria-label="' + (cardOn() ? '사진 크게 보기' : '다음 단계 사진 보기') + '"><img src="' + esc(it.imgs[0]) + '" alt="' + esc(it.tag + ' ' + it.label) + '"></button>';
    box.innerHTML = groups + '<div class="procview' + (PCCARD ? ' pc-card' : '') + '"><div>' +
      '<div class="pv-cap" aria-live="polite"><b>' + esc(it.label) + '</b><span>' + (i + 1) + ' / ' + items.length + '</span></div>' + (OVL ? '<div class="pv-card">' + tabsHtml('pv-tabs-m') + '<div class="pv-stage">' + headHtml(it) + '<div class="pv-pic">' + photo + (PCCARD ? '<span class="pv-chip" aria-hidden="true">' + (it.done ? '<b>시공 완료</b>' : '<b>' + esc(it.tag) + '</b><i></i><span>' + esc(it.label) + '</span>') + '</span>' : '') + (it.done ? '' :   // 사진 오른쪽 위 돋보기: 누르면 크게 보기
      '<button type="button" class="pv-zoom" data-zoom data-src="' + esc(it.imgs[0]) + '" data-cap="' + esc(it.tag + ' · ' + it.label) + '" aria-label="사진 크게 보기"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20M10.5 7.8v5.4M7.8 10.5h5.4"/></g></svg></button>') + '</div>' + underHtml(it, items) + '</div></div>' : photo) +
      // 휴대폰: 단계 단추 줄 대신 단계 선택창 (이전 · 다음 단추 왼쪽). 사진이 바뀔 때마다 다시 그려지므로 늘 지금 단계가 선택돼 있음
      '<div class="pv-nav"><select class="pv-sel" aria-label="시공 단계 선택">' + items.map(function (s, si) {
        return '<option value="' + si + '"' + (si === i ? ' selected' : '') + '>' + esc(s.tag) + '</option>';
      }).join('') + '</select>' +
      '<button class="btn btn-line btn-sm" data-prev' + (i === 0 ? ' disabled style="opacity:.35"' : '') + '>← 이전</button>' +
      '<button class="btn btn-ink btn-sm" data-next>' + (last ? '처음으로' : '다음 단계 →') + '</button></div></div>' +
      tabsHtml() + '<ol class="pv-steps' + (items.length <= 5 ? ' few' : '') + '">' + items.map(function (s, si) {
        return '<li class="' + (s.done ? 'done' : '') + (si < i ? ' past' : '') + '"><button data-i="' + si + '"' + (si === i ? ' aria-current="step"' : '') + '>' + (PCCARD ? '<img class="st" src="' + esc(s.imgs[0]) + '" alt="">' : '') + '<span class="tg">' + esc(s.tag) + '</span><span class="lb">' + esc(s.label) + '</span>' +
          (PCCARD && si === i && t.stepNotes && t.stepNotes[s.done ? '완료' : s.label] ? '<span class="ds">' + esc(t.stepNotes[s.done ? '완료' : s.label]) + '</span>' : '') + '</button></li>';
      }).join('') + '</ol>' + (PCCARD ? '<div class="pv-ind" aria-hidden="true"></div>' : '') + '</div>';
    fitProc();
    placeInd(oldInd); crossFade(oldSrc); fixNote();
    if (grpChanged) [].forEach.call(box.querySelectorAll('.pv-tabs'), function (tm) { tm.classList.add('sw'); });   // 책갈피를 바꾼 직후에만 선택 선이 늘어나며 나타남 (단계만 넘길 때는 그대로)
    if (grpChanged && cardOn() && box.animate && !CALM.matches) {   // 책갈피를 바꾸면 카드(PC는 단계 목록 · 선택 표시도)가 살짝 떠오르며 나타남
      var fx = PHONE.matches ? [].slice.call((box.querySelector('.pv-stage') || {}).children || []) : [].slice.call(box.querySelectorAll('.pv-card, .pv-steps li, .pv-ind'));
      fx.forEach(function (el, k) { el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: PHONE.matches ? 0 : Math.min(k, 8) * 18, easing: 'ease-out', fill: 'backwards' }); });
    }
    var pim = box.querySelector('button.pv-photo img');   // 사진이 뜨면 불러오는 중 효과를 멈춤
    if (pim) { var ld = function () { pim.parentNode.classList.add('ld'); }; if (pim.complete && pim.naturalWidth) ld(); else pim.addEventListener('load', ld); }
    if (OVL && cardOn() && !CALM.matches && from >= 0 && from !== i) slideIn(i > from ? 1 : -1);
  }
  /* PC: 오른쪽 단계 표를 왼쪽 사진과 같은 위 · 아래 줄(같은 높이)에 맞춤 (사진 위 제목줄 · 아래 버튼줄은 비워 둠) */
  function fitProc() {
    var ov = box.querySelector('.pv-ov'), lb = ov && ov.querySelector('.lb'), tg = ov && ov.querySelector('b');
    if (lb && tg) { ov.classList.remove('wrapped'); ov.classList.toggle('wrapped', lb.offsetTop > tg.offsetTop + 4); }   // 단계 이름이 둘째 줄로 내려가면 줄 끝에 남는 | 막대를 숨김
    var pv = box.querySelector('.procview'), steps = pv && pv.querySelector('.pv-steps'), photo = pv && (pv.classList.contains('pc-card') ? pv.querySelector('.pv-stage') : pv.querySelector('.pv-photo'));   // PC 카드: 단계 목록을 카드 높이에 맞춤
    fixNote();
    if (!steps || !photo) return;
    steps.style.marginTop = ''; steps.style.height = ''; steps.style.alignSelf = ''; steps.style.gridAutoRows = '';
    if (window.innerWidth <= 980) return;
    function top(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
    steps.style.alignSelf = 'start';
    steps.style.marginTop = Math.max(0, top(photo) - top(steps)) + 'px';
    var natural = steps.offsetHeight;                                          // 목록 글이 사진보다 길면 잘리지 않게 목록 높이를 따름
    steps.style.height = Math.max(photo.offsetHeight, natural) + 'px';
    steps.style.gridAutoRows = '1fr';
    placeInd();
  }
  window.__fitProc = fitProc;
  window.addEventListener('resize', fitProc);
  if (window.ResizeObserver) new ResizeObserver(fitProc).observe(box);
  box.addEventListener('click', function (e) {
    var items = procItems(t.process[g]), c;
    if ((c = e.target.closest('[data-g]'))) { var tab = !!c.closest('.pv-tabs'); if (tab && +c.getAttribute('data-g') === g) return;   /* 이미 선택된 책갈피를 다시 누르면 그대로 (펜터가드처럼 하나뿐일 때 단계가 처음으로 돌아가지 않게) */ g = +c.getAttribute('data-g'); i = 0; draw(); if (tab) { var ft = selTab(); if (ft) ft.focus(); } return; }
    if ((c = e.target.closest('[data-i]'))) { var dot = !!c.closest('.pv-dots'); i = +c.getAttribute('data-i'); draw(); if (dot) { var f = box.querySelector('.pv-dots [aria-current]'); if (f) f.focus(); } else if (c.closest('.pv-steps')) { var fl = box.querySelector('.pv-steps button[aria-current="step"]'); if (fl) fl.focus({ preventScroll: true }); } return; }
    var arr = e.target.closest('.pv-arr');
    if (e.target.closest('[data-prev]')) { if (i > 0) { i--; draw(); } }
    else if (e.target.closest('[data-next]')) {
      if (OVL && e.target.closest('.pv-photo') && cardOn()) { if (Date.now() - swipedAt < 400) return; var zb = box.querySelector('.pv-zoom'); if (zb) zb.click(); return; }   // PC 루프가드 · 휴대폰: 사진을 누르면 크게 보기 (밀어서 넘긴 직후의 누름은 무시)
      i = (i + 1) % items.length; draw();
    }
    else return;
    if (arr) { var f = box.querySelector('.pv-arr.' + (arr.classList.contains('prev') ? 'prev' : 'next') + ':not(:disabled)') || box.querySelector('.pv-arr:not(:disabled)'); if (f) f.focus(); }   // < > 단추로 넘긴 뒤에도 단추에 머물게 (끝에 닿아 흐려진 단추면 반대쪽으로)
    else if (e.target.closest('.pv-go')) { var gb = box.querySelector('.pv-go'); if (gb) gb.focus({ preventScroll: true }); }
  });
  /* PC 루프가드: ← → 로 단계 넘기기.
     - 사진 카드 · 단계 목록 안에 초점이 있을 때, 또는 아무 곳에도 초점이 없고(본문) 시공 과정이 화면에 절반 이상 보일 때
     - 책갈피(슁글 · 슬라브)에 초점이 있으면 ← → 로 책갈피를 바꿈 (탭 목록의 일반적인 키 동작)
     - 입력칸 · 크게 보기 창이 열려 있을 때는 동작하지 않음 */
  function inView() {
    var pv = box.querySelector('.procview'); if (!pv) return false;
    var r = pv.getBoundingClientRect(), vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    return vis > Math.min(r.height, innerHeight) * 0.5;
  }
  document.addEventListener('keydown', function (e) {
    if (!pcOn() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    if (document.querySelector('.modal.open')) return;
    var tg = e.target, d = e.key === 'ArrowRight' ? 1 : -1;
    if (tg.closest && tg.closest('input, select, textarea, [contenteditable]')) return;
    if (tg.closest && tg.closest('.pv-tabs')) {
      var ng = g + d; if (ng < 0 || ng >= t.process.length) return;
      e.preventDefault(); g = ng; i = 0; draw();
      var ft = selTab(); if (ft) ft.focus({ preventScroll: true }); return;
    }
    var inBox = box.contains(tg), free = tg === document.body || tg === document.documentElement;
    if (!(inBox || (free && inView()))) return;
    var ni = i + d; if (ni < 0 || ni >= procItems(t.process[g]).length) return;
    e.preventDefault(); var inList = !!(tg.closest && tg.closest('.pv-steps')); i = ni; draw();
    if (!inBox) return;   // 초점이 없던 경우엔 초점을 옮기지 않음 (화면이 움직이지 않게)
    var f = inList ? box.querySelector('.pv-steps button[aria-current="step"]') : box.querySelector('.pv-photo, .pv-img'); if (f) f.focus({ preventScroll: true });
  });
  /* 휴대폰: 사진을 옆으로 밀어 단계 넘기기 — 사진이 손가락을 따라 움직이고, 60px 넘게 밀면 넘어감 (처음 · 끝에서는 덜 움직이고 되돌아옴). 세로로 미는 건 그대로 스크롤 */
  var sw = null;
  box.addEventListener('touchstart', function (e) {
    if (!PHONE.matches || e.touches.length !== 1) return;
    var ph = e.target.closest('.pv-stage .pv-photo'); if (!ph) return;
    sw = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, mode: '', el: ph };
  }, { passive: true });
  box.addEventListener('touchmove', function (e) {
    if (!sw) return;
    var dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
    if (!sw.mode) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; sw.mode = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
    if (sw.mode !== 'x') return;
    e.preventDefault();
    var n = procItems(t.process[g]).length, edge = (dx > 0 && i === 0) || (dx < 0 && i === n - 1);
    sw.dx = dx; sw.el.style.transition = 'none'; sw.el.style.transform = 'translateX(' + (edge ? dx * 0.25 : dx) + 'px)';
  }, { passive: false });
  function swipeEnd() {
    if (!sw) return; var s0 = sw; sw = null;
    if (s0.mode !== 'x') return;
    swipedAt = Date.now();
    var n = procItems(t.process[g]).length, ni = i + (s0.dx < 0 ? 1 : -1);
    if (Math.abs(s0.dx) > 60 && ni >= 0 && ni < n) { i = ni; draw(); return; }
    s0.el.style.transition = 'transform .25s ease'; s0.el.style.transform = '';
  }
  box.addEventListener('touchend', swipeEnd);
  box.addEventListener('touchcancel', swipeEnd);
  box.addEventListener('change', function (e) {
    if (!e.target.matches('.pv-sel')) return;
    i = +e.target.value; draw();
    var s = box.querySelector('.pv-sel'); if (s) s.focus();   // 다시 그린 뒤에도 선택창에 머물게
  });
  draw();
}

/* 표 열 폭: 첫 열 글자는 안쪽 여백(inset)만큼 들어가 있으므로, 첫 열을 그만큼 넓혀 모든 열의 글자 시작 간격을 같게 함 */
function fitTables() {
  [].slice.call(document.querySelectorAll('.tbl table')).forEach(function (tb) {
    var cs = [].slice.call(tb.querySelectorAll('col')), n = cs.length, th = tb.querySelector('thead th');
    if (!n || !th) return;
    var st = getComputedStyle(th), d = parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);   // 첫 열 안쪽 여백 - 기본 여백(18px)
    if (window.innerWidth <= 760) { cs.forEach(function (c) { c.style.width = ''; }); return; }   // 휴대폰: 열 폭은 글 길이에 맡김 (균등하게 나누면 글자가 한 글자씩 꺾임)
    var W = tb.offsetWidth;
    cs.forEach(function (c, i) { c.style.width = (i === 0 ? W / n + d * (n - 1) / n : W / n - d / n) + 'px'; });
  });
}
function initTableFit() {
  fitTables();
  window.addEventListener('resize', fitTables);
  if (window.ResizeObserver) [].slice.call(document.querySelectorAll('.tbl')).forEach(function (t) { new ResizeObserver(fitTables).observe(t); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTables);
}

/* 공법 개요 (PC): 층 단면(그라데이션) 칸의 윗줄을 제목 바로 아래 글(체크 목록 · 공정 목록 첫 줄)에 맞춤.
   단면 위 '마감 ↑' 글자는 제목 높이쯤에 남음. 사진 없이 단면만 있는 공법(.fit, 루프가드)은 아래도 적용 분야 칸 아래 끝까지 */
function fitMethod() {
  var m = document.querySelector('.method');
  if (!m) return;
  var left = m.children[0], right = m.children[1], list = left.querySelector('.checks, .steps-list'), cap = right.querySelector('.strata-cap');
  if (!list || !cap) return;
  right.style.paddingTop = '';
  if (window.innerWidth <= 980) return;
  function pageTop(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  var capH = cap.offsetHeight + (parseFloat(getComputedStyle(cap).marginBottom) || 0);
  right.style.paddingTop = Math.max(0, pageTop(list) - pageTop(left) - capH) + 'px';
}
function initMethodFit() {
  fitMethod();
  window.addEventListener('resize', fitMethod);
  var m = document.querySelector('.method');
  if (m && window.ResizeObserver) new ResizeObserver(fitMethod).observe(m.children[0]);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMethod);
}

/* 영어 전환 등으로 글이 바뀌면(글 길이 · 줄 수가 달라짐) 위치 · 높이 맞춤을 한꺼번에 다시 계산 */
function initAutoFit() {
  var root = document.getElementById('tech'), raf = 0;
  if (!root || !window.MutationObserver) return;
  /* fixNote() 가 높이를 재려고 잠깐 넣었다 빼는 복제본(data-measure)의 변화는 무시.
     이걸 세면 다시 맞춤 → 또 복제본 → 또 다시 맞춤이 매 프레임 끝없이 돈다 (휴대폰) */
  function isMeasure(n) { var e = n && (n.nodeType === 1 ? n : n.parentNode); return !!(e && e.closest && e.closest('[data-measure]')); }
  function onlyMeasure(mu) {
    if (!root.contains(mu.target) || isMeasure(mu.target)) return true;   // 이미 화면에서 빠진(복제본에서 떼어 낸) 조각의 변화도 무시
    var ns = [].slice.call(mu.addedNodes).concat([].slice.call(mu.removedNodes));
    return ns.length > 0 && ns.every(isMeasure);
  }
  new MutationObserver(function (muts) {
    if (muts.every(onlyMeasure)) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { fitWhy(); fitMethod(); fitTables(); if (window.__fitProc) window.__fitProc(); });
  }).observe(root, { subtree: true, childList: true, characterData: true });
}
