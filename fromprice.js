// viphola.com/seoul/ — 일정 카드 아래 「From US$… per person」 + 말미에 그날 환율
//  · 11-30 사장님 「기본견적가격을 표시하는 게 좋을까?」 → 「달러로 표시하되 그날그날의 환율을 말미에 표시하자」 → 원화 기본값 「나로 해」(1인 1,300만 원, 2인 1팀)
//  · 달러 = 원화 기본값 ÷ 그날 환율(허브 /vip/fx — 관리 화면 견적과 같은 매매기준율, 못 받으면 마지막 값), 500달러 단위로 올림(…900 끝자리 안 나옴)
//  · 환율을 아예 못 받으면 칸을 숨긴다 · 글은 i18n-seoul.js 의 fp.* (언어 바꾸면 vip:lang 으로 다시 그림)
(function () {
  'use strict';
  var FROM_KRW = 13000000;   // 🔴 원화 기본값(1인) — 바꾸려면 이 숫자만
  var box = document.getElementById('from-price'); if (!box) return;
  var FX = null;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function grp(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function rate(r) { var s = (Math.round(r * 100) / 100).toFixed(2).split('.'); return '₩' + grp(+s[0]) + '.' + s[1]; }
  function day(L, ymd) {
    var y = +ymd.slice(0, 4), m = +ymd.slice(5, 7), d = +ymd.slice(8, 10);
    if (L === 'ja' || L === 'zhs' || L === 'zht') return y + '年' + m + '月' + d + '日';
    if (L === 'es') return d + ' de ' + MES[m - 1] + ' de ' + y;
    return MON[m - 1] + ' ' + d + ', ' + y;
  }
  function t(k) { return (window.VIPT && window.VIPT(k)) || ''; }
  function paint() {
    if (!FX) return;
    var L = window.VIP_LANG || 'en';
    var usd = Math.ceil(FROM_KRW / FX.rate / 500) * 500;
    var tpl = t('fp.main') || 'From {p} per person', i = tpl.indexOf('{p}');
    var main = document.getElementById('fp-main'); main.textContent = '';
    var b = document.createElement('b'); b.className = 'fp-usd latin'; b.textContent = 'US$' + grp(usd);
    main.appendChild(document.createTextNode(i < 0 ? tpl + ' ' : tpl.slice(0, i)));
    main.appendChild(b);
    if (i >= 0) main.appendChild(document.createTextNode(tpl.slice(i + 3)));
    document.getElementById('fp-fx').textContent = (t('fp.fx') || 'Exchange rate: US$1 = {r} ({src}, {d})')
      .replace('{r}', rate(FX.rate)).replace('{src}', t(FX.src === 'market' ? 'fp.mkt' : 'fp.base')).replace('{d}', day(L, FX.date));
    box.hidden = false;
    fit();
  }
  // 11-30 사장님 「붉은 어좌 사진을 정사각형으로 문단 높이에 맞춰」 — 사진 한 변 = 글 묶음(.fp-text) 높이 · 폰(720px 이하)은 CSS 96px 그대로
  var pic = box.querySelector('.fp-pic'), txt = box.querySelector('.fp-text');
  function fit() {
    if (!pic || !txt || box.hidden) return;
    if (window.matchMedia && window.matchMedia('(max-width: 720px)').matches) { pic.style.width = pic.style.height = ''; return; }
    var h = Math.round(txt.getBoundingClientRect().height);
    if (h > 40) { pic.style.width = h + 'px'; pic.style.height = h + 'px'; }
  }
  if (window.ResizeObserver && txt) new ResizeObserver(fit).observe(txt);
  window.addEventListener('resize', fit);
  document.addEventListener('vip:lang', paint);
  try {
    fetch((window.VIP_HUB || 'https://brief-live-hub.emhwang3.workers.dev') + '/vip/fx')
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.ok && j.rate > 500 && /^\d{4}-\d{2}-\d{2}$/.test(String(j.date || ''))) { FX = j; paint(); } })
      .catch(function () {});
  } catch (e) {}
})();
