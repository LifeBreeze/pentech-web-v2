/* 크기는 css 반응형 단위(--k · --u, portal.css 맨 아래)로 맞춤 — 여기서는 확대 · 축소하지 않음 */
/* 포털형 메인 시안 (portal-layout 브랜치): 큰 배너 넘김 + 펜테크 소식 3개 */
(function () {
  var box = document.getElementById('ptlBanner');
  if (box) {
    var slides = [].slice.call(box.querySelectorAll('.ptl-slide')), dots = [].slice.call(box.querySelectorAll('.ptl-dots button'));
    var i = 0;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 지금 배너 칸이 7초 동안 차오르면(css 애니메이션 끝) 다음 배너로. 같은 칸을 다시 누르면 처음부터 다시 차오름
    var go = function (k) {
      i = (k + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle('on', j === i); if ('inert' in s) s.inert = j !== i; });
      dots.forEach(function (d, j) { d.classList.remove('on'); d.setAttribute('aria-selected', j === i); });
      void box.offsetWidth;
      dots[i].classList.add('on');
      place();
    };
    // 지금 배너 막대를 그 배너 링크 길이만큼 늘리고, 링크를 그 막대 바로 위로 (앞 막대 수만큼 오른쪽으로)
    // 링크 글자가 실제로 그려진 왼쪽 끝 · 오른쪽 끝(화살표 끝)이 글자 상자 끝에서 얼마나 안쪽인지 (글자 모양마다 양옆 빈 공간이 있음)
    var inkCtx = document.createElement('canvas').getContext('2d');
    function inkInset(more) {
      var cs = getComputedStyle(more), txt = more.textContent.replace(/\s+$/, '').replace(/^\s+/, '');
      if (!txt || !inkCtx) return { l: 0, r: 0 };
      var BIG = 200, k = parseFloat(cs.fontSize) / BIG;   // 실제 크기(17px)로 재면 1px 아래 값이 반올림돼 사라져서, 200px 로 재고 줄여 씀
      inkCtx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + BIG + 'px ' + cs.fontFamily;
      var a = inkCtx.measureText(txt.charAt(0)), b = inkCtx.measureText(txt.charAt(txt.length - 1));
      return { l: -a.actualBoundingBoxLeft * k, r: (b.width - b.actualBoundingBoxRight) * k + (parseFloat(cs.letterSpacing) || 0) };
    }
    function place() {
      dots.forEach(function (d) { d.style.width = ''; d.style.removeProperty('--ink-l'); d.style.removeProperty('--ink-r'); });
      var rest = dots[(i + 1) % dots.length].getBoundingClientRect().width;   // 쉬는 막대 폭 + 사이 간격 (화면 크기에 따라 달라서 실제로 잼)
      var step = rest + (parseFloat(getComputedStyle(dots[0].parentElement).columnGap) || 0);
      var more = slides[i].querySelector('.ptl-more');
      if (!more) return;
      dots[i].style.width = parseFloat(getComputedStyle(more).width) + 'px';   // 반올림 없이 링크 폭 그대로
      var ink = inkInset(more);                            // 보이는 막대는 글자가 그려진 왼쪽 끝 ~ 화살표 끝에 딱 맞춤
      dots[i].style.setProperty('--ink-l', ink.l.toFixed(2) + 'px');
      dots[i].style.setProperty('--ink-r', ink.r.toFixed(2) + 'px');
      // 막대가 글 왼쪽에서 시작하면 앞 막대 수만큼 오른쪽으로. 휴대폰처럼 막대 묶음이 배너 가운데에 있으면
      // 그 배너 차례일 때의 막대 묶음 폭(앞뒤 쉬는 막대 + 지금 막대 = 링크 폭)으로 가운데 자리를 계산해서 그 막대 바로 위로
      var centered = getComputedStyle(dots[0].parentElement).left !== '' && dots[0].parentElement.style && getComputedStyle(dots[0].parentElement).transform !== 'none';
      var br = box.getBoundingClientRect();
      slides.forEach(function (s, j) {
        var m = s.querySelector('.ptl-more');
        if (!m) return;
        if (!centered) { m.style.marginLeft = j * step + 'px'; return; }
        m.style.marginLeft = '0px';
        var w = parseFloat(getComputedStyle(m).width), groupW = (dots.length - 1) * step + w;
        var left = br.left + br.width / 2 - groupW / 2 + j * step;
        m.style.marginLeft = (left - m.getBoundingClientRect().left) + 'px';
      });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    var placeRaf = 0;
    window.addEventListener('resize', function () { cancelAnimationFrame(placeRaf); placeRaf = requestAnimationFrame(place); });
    dots.forEach(function (d, j) {
      d.addEventListener('click', function () { slideGo(j, j > i ? 1 : -1); });
      d.addEventListener('animationend', function (e) { if (e.animationName === 'ptlFill' && !reduce && j === i) slideGo(i + 1, 1); });
    });
    // 마우스를 올려 두면 막대 멈춤 (원래 메인처럼)
    var hold = function (on) { box.classList.toggle('hold', on); };
    box.addEventListener('mouseenter', function () { hold(true); });
    box.addEventListener('mouseleave', function () { hold(false); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); slideGo(i - 1, -1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); slideGo(i + 1, 1); }
    });
    // 옆으로 밀면 다음 · 이전 배너로 (손가락 · 마우스 모두). 미는 동안 배너가 손가락을 따라 움직이고 옆 배너가 함께 들어옴
    // 40px 넘게 밀고 놓으면 옆 배너로 넘어가고, 덜 밀면 제자리로. 세로로 미는 건 그대로 화면 스크롤
    // 배너 빈 곳을 눌러도 페이지로 이동하지 않음 ('회사소개 보기' 같은 링크는 그대로)
    var n = slides.length, sx = 0, sy = 0, dx = 0, down = false, drag = false, moved = false, peek = null, dir = 0;
    var EASE = 'transform .45s cubic-bezier(.22,.7,.2,1)';
    var put = function (el, x, anim) { el.style.transition = anim ? EASE : 'none'; el.style.transform = 'translateX(' + x + 'px)'; el.style.opacity = '1'; el.style.visibility = 'visible'; };
    var free = function (el) {
      if (!el) return;
      el.style.transition = 'none'; el.style.transform = ''; el.style.opacity = ''; el.style.visibility = '';
      requestAnimationFrame(function () { el.style.transition = ''; });
    };
    // 자동 넘김 · 막대 누르기 · 화살표 키도 옆으로 미끄러져 넘어감 (d = 1 이면 다음 배너가 오른쪽에서, -1 이면 왼쪽에서 들어옴)
    // 같은 막대를 다시 누르면 지금처럼 그 배너 막대가 처음부터 다시 차오름. 움직임 줄이기 설정이면 바로 바뀜
    function slideGo(k, d) {
      k = (k + n) % n;
      if (k === i || reduce) { go(k); return; }
      var cur = slides[i], nxt = slides[k], w = box.clientWidth;
      put(cur, 0, false); put(nxt, d * w, false);
      void box.offsetWidth;
      put(cur, -d * w, true); put(nxt, 0, true);
      go(k);
      setTimeout(function () { free(cur); free(nxt); }, 470);
    }
    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = true; drag = false; moved = false; dx = 0; sx = e.clientX; sy = e.clientY;
    });
    box.addEventListener('pointermove', function (e) {
      if (!down) return;
      dx = e.clientX - sx;
      var dy = e.clientY - sy;
      if (!drag) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        drag = moved = true; hold(true);
        try { box.setPointerCapture(e.pointerId); } catch (err) {}
      }
      var d = dx < 0 ? 1 : -1, p = slides[(i + d + n) % n];
      if (peek && peek !== p) free(peek);
      peek = p; dir = d;
      put(slides[i], dx, false);
      put(p, dx + d * box.clientWidth, false);
    });
    var end = function () {
      if (!down) return;
      down = false;
      if (!drag) return;
      drag = false; hold(false);
      var cur = slides[i], nxt = peek, w = box.clientWidth;
      if (Math.abs(dx) > 40 && nxt) {
        put(cur, -dir * w, true); put(nxt, 0, true);
        go(i + dir);
        setTimeout(function () { free(cur); free(nxt); }, 470);
      } else {
        put(cur, 0, true); if (nxt) put(nxt, dir * w, true);
        setTimeout(function () { free(cur); free(nxt); }, 470);
      }
      peek = null;
    };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
    box.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);   // 밀고 난 뒤 링크가 눌리지 않게
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });
    go(0);
  }

  var list = document.getElementById('ptlNews');
  if (list && window.NEWS) {
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var kind = function (t) { return /수상|대상/.test(t) ? '수상' : /MOU|협약|업무협약/.test(t) ? '협약' : '언론'; };
    list.innerHTML = NEWS.slice(0, 3).map(function (n) {
      var m = /id=(\d+)/.exec(n[4]), href = m ? 'news-article.html?id=' + m[1] : n[4];
      return '<li><a href="' + href + '"' + (m ? '' : ' target="_blank" rel="noopener"') + '><span class="k">' + kind(n[2]) + '</span><span class="t">' + esc(n[2]) + '</span><span class="d">' + n[0] + '</span></a></li>';
    }).join('');
  }
})();

/* 로고: 이 포털형 메인 자신으로 (머리글 · 바닥글 모두). 머리글은 common.js 가 페이지를 다 읽은 뒤 만들어서 그때 고침 */
window.initPage = function () {
  var self = location.pathname.split('/').pop() || 'index.html';
  [].forEach.call(document.querySelectorAll('.head .logo, .foot .logo'), function (a) { a.setAttribute('href', self); });
};

/* 첫 화면 ↔ 핵심 솔루션 화면: 아래 화살표 버튼을 누르거나, PC 에서 첫 화면에서 아래로 어느 정도 굴리면 솔루션 화면이 머리글 아래에 통째로 보이게.
   솔루션 화면 맨 위에서 위로 굴리면 첫 화면으로. 그 아래(바닥글)는 보통 스크롤 */
(function () {
  var sol = document.getElementById('ptlSol'), btn = document.querySelector('.ptl-down');
  if (!sol) return;
  var PC = window.matchMedia('(min-width: 981px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var busy = false, acc = 0, accT = 0;
  function headH() { var h = document.querySelector('.head'); return h ? h.offsetHeight : 0; }
  function solTop() { return Math.floor(sol.getBoundingClientRect().top + window.scrollY - headH()); }
  var DUR = 800;                                          // 화면이 넘어가는 시간 (ms)
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }   // 천천히 출발 → 빠르게 → 천천히 도착
  function go(y) {
    busy = true;
    if (y === 0) clear();                                // 첫 화면으로 올라가면 선택 풀림
    var from = window.scrollY, dist = y - from, t0 = performance.now();
    function done() { setTimeout(function () { busy = false; }, 120); }
    if (reduce.matches || Math.abs(dist) < 2) { window.scrollTo({ top: y, behavior: 'instant' }); done(); return; }
    (function step(now) {                                // html 의 scroll-behavior: smooth 에 겹치지 않게 매 프레임 'instant' 로 옮김
      var p = Math.min(1, (now - t0) / DUR);
      window.scrollTo({ top: from + dist * ease(p), behavior: 'instant' });
      if (p < 1) requestAnimationFrame(step); else done();
    })(t0);
  }

  if (btn) btn.addEventListener('click', function () { go(solTop()); });

  /* 첫 화면 기술공법 카드(지붕 · 외벽 · 바닥재) → 솔루션 화면으로 내려가며 그 분야를 '선택된 것처럼' 표시
     (분야 막대가 금색으로 차오르고 그 분야 카드가 떠오름). 다른 카드에 마우스를 올리거나 첫 화면으로 올라가면 풀림. 주소 끝 #sol-roof 등 */
  var GROUPS = { roof: [0], wall: [1], floor: [2, 3, 4] };
  var cards = [].slice.call(sol.querySelectorAll('.card'));
  function select(key) {
    sol.removeAttribute('data-sel');
    cards.forEach(function (c) { c.classList.remove('is-sel'); c.style.removeProperty('--d'); });
    if (!GROUPS[key]) return;
    void sol.offsetWidth;                                  // 같은 분야를 다시 눌러도 차오르는 움직임이 처음부터
    sol.setAttribute('data-sel', key);
    GROUPS[key].forEach(function (n, i) { cards[n].style.setProperty('--d', (0.25 + i * 0.12) + 's'); cards[n].classList.add('is-sel'); });
  }
  function clear() {
    if (!sol.hasAttribute('data-sel')) return;
    select(null);
    if (/^#sol-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  }
  [].slice.call(document.querySelectorAll('.ptl-tech > a')).slice(0, 3).forEach(function (a, i) {
    var key = ['roof', 'wall', 'floor'][i];
    a.addEventListener('click', function (e) {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;   // 새 탭 열기 등은 원래 링크(기술공법 페이지)대로
      e.preventDefault();
      select(key);
      history.replaceState(null, '', '#sol-' + key);
      go(solTop());
      var first = cards[GROUPS[key][0]];
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 700);
    });
  });
  /* 선택은 첫 화면으로 돌아가거나 다른 공법을 고를 때만 풀림 (마우스를 올려도 그대로) */
  window.addEventListener('scroll', function () { if (!busy && window.scrollY < solTop() - window.innerHeight / 2) clear(); }, { passive: true });
  var m = /^#sol-(roof|wall|floor)$/.exec(location.hash);
  if (m) {                                               // #sol-… 주소로 바로 들어오면: 솔루션 화면으로 옮긴 뒤에야 스크롤 감지(선택 풀기)를 켬
    busy = true; select(m[1]);
    window.addEventListener('load', function () { window.scrollTo(0, solTop()); setTimeout(function () { busy = false; }, 300); });
  }
  /* 한 번 굴리면 한 화면씩: 첫 화면 → 핵심 솔루션 → AI 외벽 진단 → 특허 · 인증 · 협력기업 → 바닥글(맨 아래) */
  var pages = [sol, document.getElementById('ptlAi'), document.getElementById('ptlTrust')].filter(Boolean);
  function topOf(el) { return Math.floor(el.getBoundingClientRect().top + window.scrollY - headH()); }
  function points() {
    var maxY = document.documentElement.scrollHeight - window.innerHeight, a = [0];
    pages.forEach(function (el) {
      a.push(Math.min(topOf(el), maxY));
      var over = el.offsetHeight - (window.innerHeight - headH());   // 화면보다 긴 화면(영어 등)은 그 아래끝에도 한 번 멈춤
      if (over > 40) a.push(Math.min(topOf(el) + over, maxY));
    });
    a.push(maxY);
    return a.filter(function (v, i) { return i === 0 || v > a[i - 1] + 2; });
  }
  function target(down) {                               // 지금 위치에서 다음(아래) / 앞(위) 화면 위치. 없으면 undefined
    var y = window.scrollY, P = points();
    if (down) { for (var i = 0; i < P.length; i++) if (P[i] > y + 2) return P[i]; }
    else { for (var k = P.length - 1; k >= 0; k--) if (P[k] < y - 2) return P[k]; }
  }
  var aiLink = document.querySelector('.ptl-tech > a.ai'), aiSec = document.getElementById('ptlAi');
  if (aiLink && aiSec) aiLink.addEventListener('click', function (e) {   // 첫 화면 'AI 외벽 진단' → 3번째 화면
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(topOf(aiSec));
  });
  window.addEventListener('wheel', function (e) {
    if (!PC.matches || e.ctrlKey) return;
    var t = target(e.deltaY > 0);
    if (t === undefined) { acc = 0; return; }
    e.preventDefault();
    if (busy) return;
    if (Date.now() - accT > 300) acc = 0;              // 잠깐 멈췄다 굴리면 새로 셈
    accT = Date.now(); acc += Math.abs(e.deltaY);
    if (acc < 60) return;                              // 아주 살짝 닿은 터치패드 움직임은 무시
    acc = 0;
    go(t);
  }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (!PC.matches || busy || e.altKey || e.ctrlKey || e.metaKey) return;
    var el = e.target; if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    if (e.key === ' ' && el && el.closest && el.closest('button, a')) return;   // 버튼 · 링크 위 스페이스는 그 버튼을 누르는 것
    var down = e.key === 'PageDown' || e.key === 'ArrowDown' || (e.key === ' ' && !e.shiftKey);
    var up = e.key === 'PageUp' || e.key === 'ArrowUp' || (e.key === ' ' && e.shiftKey);
    if (!down && !up) return;
    var t = target(down);
    if (t === undefined) return;
    e.preventDefault(); go(t);
  });
})();



/* 4번째 화면 내용 채우기: 특허증 흐르는 띠 · 지역별 협력기업 막대 */
(function () {
  var sec = document.getElementById('ptlTrust');
  if (!sec) return;
  if (typeof certRoll === 'function') certRoll(document.getElementById('ptlCertRoll'));
  if (typeof PARTNERS !== 'undefined') {
    var n = PARTNERS.length, cnt = {};
    PARTNERS.forEach(function (p) { var r = p[0].split(' ')[0]; cnt[r] = (cnt[r] || 0) + 1; });
    var rows = Object.keys(cnt).map(function (k) { return [k, cnt[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var top = rows.slice(0, 6), rest = rows.slice(6).reduce(function (s, r) { return s + r[1]; }, 0);
    if (rest) top.push(['그 외 지역', rest]);
    var max = top[0][1];
    // 영어 화면: 메인 막대 그래프만 짧은 영어 지역 이름 (협력기업 페이지는 긴 이름 그대로)
    var SHORT = { '경상남도': 'Gyeongnam', '경상북도': 'Gyeongbuk', '충청남도': 'Chungnam', '충청북도': 'Chungbuk', '전라남도': 'Jeonnam', '전라북도': 'Jeonbuk', '그 외 지역': 'Others' };
    var nm = function (k) { return (typeof LANG !== 'undefined' && LANG === 'en' && SHORT[k]) ? SHORT[k] : k; };
    document.getElementById('ptlRegions').innerHTML = top.map(function (r, i) {
      return '<li style="--n:' + i + '"><span>' + nm(r[0]) + '</span><span class="bar"><i style="--w:' + (r[1] / max * 100).toFixed(1) + '%"></i></span><em>' + r[1] + '</em></li>';
    }).join('');
    var a = document.getElementById('ptlPartnerN'), b = document.getElementById('ptlPartnerN2');
    if (a) a.firstChild.nodeValue = n; if (b) b.textContent = n;
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { sec.classList.add('is-in'); o.disconnect(); } }); }, { threshold: .35 }).observe(sec);
  } else sec.classList.add('is-in');
})();

/* 첫 화면 남는 높이: 내용이 화면 폭에 맞춰 작아져 위아래가 남을 때, 그 높이를 재서 --ex 로 넘김 (나누는 비율은 portal.css) */
(function () {
  var sec = document.querySelector('.ptl'), grid = sec && sec.querySelector(':scope > .ptl-grid');
  if (!grid) return;
  var PC = window.matchMedia('(min-width: 981px)'), raf = 0;
  function fit() {
    sec.classList.remove('is-fill');
    sec.style.setProperty('--ex', '0px');
    if (!PC.matches) return;
    var cs = getComputedStyle(sec);
    var room = sec.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    // 세로로 긴 화면: 내용이 늘어나는 높이에 상한 (portal.css 의 max-height), 나머지는 위아래 여백
    var cap = parseFloat(getComputedStyle(grid).maxHeight);
    if (cap > 0) room = Math.min(room, cap);
    var extra = Math.max(0, room - grid.getBoundingClientRect().height);
    sec.style.setProperty('--ex', extra.toFixed(1) + 'px');
    sec.classList.add('is-fill');
  }
  function soon() { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }
  fit();
  window.addEventListener('resize', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  window.addEventListener('load', soon);
})();

/* 에어레카 화면: 창이 넓고 낮으면(1920 × 1080 등) 글이 칸보다 길어져 아래 여백을 먹음 → 넘친 비율만큼 글 단위(--u)를 줄여 칸 안에 맞춤 (--fitk, portal.css) */
(function () {
  var sec = document.getElementById('ptlAi'), copy = sec && sec.querySelector('.ptl-ai-copy');
  if (!copy) return;
  var PC = window.matchMedia('(min-width: 981px)'), raf = 0;
  function fit() {
    if (document.documentElement.lang === 'en') return;   // 영어 화면은 아래 '영어 화면 한 화면 맞춤'이 맡음
    sec.style.removeProperty('--fitk');
    if (!PC.matches) return;
    var f = 1;
    for (var i = 0; i < 4 && copy.scrollHeight - copy.clientHeight > 1; i++) {
      f *= Math.max(0.85, copy.clientHeight / copy.scrollHeight - 0.004);
      sec.style.setProperty('--fitk', f.toFixed(4));
    }
  }
  function soon() { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }
  fit();
  window.addEventListener('resize', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  window.addEventListener('load', soon);
  new MutationObserver(soon).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });   // 한국어 ↔ 영어 바뀌면 다시 잼
})();

/* 영어 화면 한 화면 맞춤: 영어 글이 길어 2 · 3 · 4번째 화면이 한 화면보다 길어지면(1920 × 1080 · 1366 × 768 등)
   넘친 비율만큼 그 화면의 글 단위(--fitk)를 줄여 한 화면에 맞춤. 위아래 여백(--k)은 그대로 */
(function () {
  var secs = ['ptlSol', 'ptlAi', 'ptlTrust'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (!secs.length) return;
  var PC = window.matchMedia('(min-width: 981px)'), raf = 0;
  function fit() {
    var en = document.documentElement.lang === 'en';
    if (!en) { secs.forEach(function (s) { if (s.id !== 'ptlAi') s.style.removeProperty('--fitk'); }); return; }   // 한국어 에어레카는 위 맞춤이 맡음
    var head = document.querySelector('.head'), view = window.innerHeight - (head ? head.offsetHeight : 0);
    secs.forEach(function (sec) {
      sec.style.removeProperty('--fitk');
      if (!PC.matches) return;
      var wrap = sec.querySelector(':scope > .wrap'), copy = sec.querySelector('.ptl-ai-copy'), f = 1;
      if (!wrap) return;
      for (var i = 0; i < 5; i++) {
        // 넘친 높이 = 화면보다 긴 만큼 · 내용 칸(높이 상한)보다 긴 만큼 · 에어레카 글 칸보다 긴 만큼 중 큰 값
        var over = Math.max(sec.offsetHeight - view, wrap.scrollHeight - wrap.clientHeight, copy ? copy.scrollHeight - copy.clientHeight : 0);
        if (over <= 1) break;
        f *= Math.max(0.85, 1 - over / wrap.scrollHeight - 0.004);
        sec.style.setProperty('--fitk', f.toFixed(4));
      }
    });
  }
  function soon() { clearTimeout(raf); raf = setTimeout(fit, 50); }
  fit();
  window.addEventListener('resize', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  window.addEventListener('load', soon);
  new MutationObserver(soon).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();

/* 핵심 솔루션 화면 남는 높이: 사진을 기준 높이로 두고 카드 안에 남는 높이를 재서 --ex 로 넘김 (나누는 비율은 portal.css) */
(function () {
  var sec = document.getElementById('ptlSol'), card = sec && sec.querySelector('.card');
  if (!card) return;
  var PC = window.matchMedia('(min-width: 981px)'), raf = 0;
  function fit() {
    sec.style.setProperty('--ex', '0px');
    if (!PC.matches) { sec.classList.remove('is-fill'); return; }
    sec.classList.add('is-fill');
    // 카드 묶음 칸 높이 - 카드 높이 (카드 줄은 글이 가장 긴 카드에 맞춰짐 → 넘치지 않음)
    var grid = sec.querySelector('.ptl-sol-grid');
    var extra = grid.clientHeight - card.offsetHeight;
    sec.style.setProperty('--ex', Math.max(0, extra).toFixed(1) + 'px');
  }
  function soon() { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }
  fit();
  window.addEventListener('resize', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  window.addEventListener('load', soon);
})();
