/* Sử Quán · MÔN HỌC. Mặc định Lịch sử. Nạp NGAY SAU sq-config.js, TRƯỚC mọi file data.
   - window.SQ_SUBJECT / SQSubject.id : mã môn đang dùng (lưu ở localStorage 'sq_subject').
   - File/project không gắn nhãn môn = Lịch sử ('su'). Muốn thêm môn: thêm một dòng vào LIST bên dưới
     (và danh sách bài của môn đó ở js/lessons.js).
   - Đổi môn = tải lại trang: mọi trang (Chấm, Lookup Basic/Advance, QUEST…) chỉ nạp dữ liệu của môn đó. */
(function () {
  var LIST = [['su', 'Lịch sử'], ['hoa', 'Hóa học'], ['toan', 'Toán'], ['van', 'Ngữ văn'], ['ly', 'Vật lí'], ['sinh', 'Sinh học'], ['dia', 'Địa lí'], ['anh', 'Tiếng Anh']];
  var READY = { su: 1, hoa: 1 };   /* môn đã ra mắt; môn còn lại bị khóa */
  var KEY = 'sq_subject', cur = 'su';
  try { var v = localStorage.getItem(KEY); if (READY[v] && LIST.some(function (x) { return x[0] === v; })) cur = v; } catch (e) {}
  function labelOf(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i][0] === id) return LIST[i][1]; return LIST[0][1]; }
  var S = window.SQSubject = {
    id: cur, label: labelOf(cur), list: LIST, labelOf: labelOf,
    valid: function (id) { return LIST.some(function (x) { return x[0] === id; }) ? id : 'su'; },
    dir: cur === 'su' ? 'data/' : 'data/' + cur + '/',
    ready: function (id) { return !!READY[id]; },
    set: function (id) { if (id === cur || !READY[id]) return; try { localStorage.setItem(KEY, id); sessionStorage.removeItem('sq_ct_rl'); } catch (e) {} location.reload(); }
  };
  window.SQ_SUBJECT = cur;
  document.documentElement.setAttribute('data-subject', cur);

  var ICON = {
    su: '<path d="M3 9l9-5 9 5"/><path d="M5.5 10v8M9.8 10v8M14.2 10v8M18.5 10v8"/><path d="M3 21h18"/>',
    hoa: '<path d="M9 3h6"/><path d="M10 3v6l-5.4 9.4A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-2.6L14 9V3"/><path d="M7.4 15h9.2"/>',
    toan: '<path d="M18 5H6.5l5.8 7-5.8 7H18"/>',
    van: '<path d="M20.2 12.2a6 6 0 0 0-8.5-8.5L5 10.5V19h8.5z"/><path d="M16 8L2 22"/><path d="M17.5 15H9"/>',
    ly: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.7"/><ellipse cx="12" cy="12" rx="9" ry="3.7" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.7" transform="rotate(120 12 12)"/>',
    sinh: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-13 15z"/><path d="M5 21c1-5 4-9 8-11"/>',
    dia: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18"/>',
    anh: '<path d="M4 5h16v11H9.5L4 20z"/><path d="M9.6 13.4L12 8l2.4 5.4M10.5 11.8h3"/>'
  };
  function svg(id, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[id] || ICON.su) + '</svg>'; }
  S.icon = svg;
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var css = document.createElement('style');
  css.textContent = [
    /* tên web: nhấn giữ thì thu nhỏ, đủ lâu thì bật ra lại (lò xo) */
    '.brand{position:relative;transform-origin:left center;transition:transform .6s cubic-bezier(.34,1.75,.5,1);-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;will-change:transform}',
    '.brand.sq-hold{transform:scale(.84);transition:transform .46s cubic-bezier(.3,0,.4,1)}',
    '.brand span{position:relative}',
    '.brand.has-tm span{margin-right:15px}',
    '.sq-tm{position:absolute;top:-9px;right:-17px;width:14px;height:14px;fill:none;stroke:var(--a1,#ffc23d);stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px rgba(var(--ar,255,138,31),.7));animation:sqTm .7s cubic-bezier(.34,1.8,.5,1) .12s both}',
    '@keyframes sqTm{from{opacity:0;transform:scale(0) rotate(-70deg)}to{opacity:1;transform:none}}',
    /* bảng: cùng công thức kính của các khung (.glass) trong web */
    '.sq-sj{position:fixed;z-index:90;box-sizing:border-box;width:min(316px,calc(100vw - 24px));max-height:calc(100vh - 84px);overflow-y:auto;padding:14px 12px 12px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--text,#f1ebe2);',
    'background:linear-gradient(135deg,rgba(255,255,255,.10),rgba(255,255,255,.03) 45%,rgba(18,18,28,.36)),radial-gradient(90% 45% at 100% 0%,rgba(var(--ar,255,138,31),.14),transparent 65%),rgba(var(--fr,12,12,18),.74);',
    '-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);border:1px solid var(--glb,rgba(255,255,255,.18));',
    'box-shadow:0 18px 50px -16px rgba(0,0,0,.85),0 0 30px -16px rgba(var(--ar,255,138,31),.5),inset 0 1px 0 rgba(255,255,255,.18);',
    'transform-origin:var(--ox,30px) var(--oy,-8px);animation:sqSjIn .62s cubic-bezier(.2,.95,.3,1) both}',
    '.sq-sj[hidden]{display:none}',
    '.sq-sj.out{animation:sqSjOut .28s cubic-bezier(.5,0,.8,.4) both;pointer-events:none}',
    '@keyframes sqSjIn{0%{opacity:0;transform:scale(.38);filter:blur(14px)}38%{opacity:1;filter:blur(0)}62%{transform:scale(1.04)}82%{transform:scale(.992)}100%{opacity:1;transform:none;filter:none}}',
    '@keyframes sqSjOut{0%{opacity:1;transform:none;filter:none}100%{opacity:0;transform:scale(.4);filter:blur(12px)}}',
    '.sq-sj h2{margin:0 0 12px;padding:0 4px;font-family:inherit;font-size:.66rem;font-weight:700;line-height:1;letter-spacing:.24em;text-transform:uppercase;color:var(--accent,#ffa62b)}',
    '.sq-sj ul{display:flex;flex-direction:column;gap:7px;margin:0;padding:0;list-style:none}',
    '.sq-sj li{animation:sqRow .55s cubic-bezier(.2,.9,.3,1.15) both;animation-delay:calc(.1s + var(--i,0) * .045s)}',
    '.sq-sj.out li{animation:none}',
    '@keyframes sqRow{from{opacity:0;transform:translateY(14px) scale(.92)}to{opacity:1;transform:none}}',
    /* mỗi môn: tấm kính nổi nhỏ, cùng ngôn ngữ với ô gói trong bảng so sánh */
    '.sq-sj .sj-r{position:relative;display:grid;grid-template-columns:40px 1fr auto;align-items:center;gap:14px;width:100%;margin:0;padding:8px 14px 8px 8px;border:1px solid rgba(255,255,255,.1);color:inherit;text-align:left;cursor:pointer;font-family:inherit;overflow:hidden;',
    'background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(255,255,255,.02) 60%),rgba(10,10,15,.42);',
    'box-shadow:0 8px 16px -10px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.14);',
    'transition:transform .42s cubic-bezier(.34,1.6,.5,1),box-shadow .3s,background .3s,opacity .3s,border-color .3s}',
    '.sq-sj .sj-r::before{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.14),transparent);transform:skewX(-18deg);transition:left .7s ease;pointer-events:none}',
    '.sq-sj .sj-r:not([aria-disabled="true"]):hover,.sq-sj .sj-r:not([aria-disabled="true"]):focus-visible{transform:translateY(-2px) scale(1.025);outline:0;border-color:rgba(var(--ar,255,138,31),.6);background:linear-gradient(135deg,rgba(var(--ar,255,138,31),.14),rgba(255,255,255,.02) 60%),rgba(10,10,15,.42);box-shadow:0 14px 24px -12px rgba(0,0,0,.9),0 0 22px -8px rgba(var(--ar,255,138,31),.7),inset 0 1px 0 rgba(255,255,255,.2)}',
    '.sq-sj .sj-r:not([aria-disabled="true"]):hover::before,.sq-sj .sj-r:not([aria-disabled="true"]):focus-visible::before{left:125%}',
    '.sq-sj .sj-r:not([aria-disabled="true"]):active{transform:scale(.96);transition-duration:.12s}',
    '.sq-sj .sj-m{display:grid;place-items:center;width:40px;height:40px;color:var(--a1,#ffc23d);border:1px solid rgba(var(--ar,255,138,31),.5);background:rgba(255,255,255,.05);box-shadow:inset 0 1px 0 rgba(255,255,255,.18);transition:transform .5s cubic-bezier(.34,1.9,.5,1)}',
    '.sq-sj .sj-m svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}',
    '.sq-sj .sj-r:not([aria-disabled="true"]):hover .sj-m,.sq-sj .sj-r:not([aria-disabled="true"]):focus-visible .sj-m{transform:scale(1.12) rotate(-7deg)}',
    '.sq-sj .sj-n{font-size:.86rem;font-weight:650;letter-spacing:.12em;text-transform:uppercase}',
    '.sq-sj .sj-s{display:inline-flex;align-items:center;gap:5px;font-size:.7rem;font-weight:600;letter-spacing:.03em;color:var(--sub,#9b948a)}',
    '.sq-sj .sj-s svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.sq-sj .sj-r.on{border-color:rgba(var(--ar,255,138,31),.55);background:linear-gradient(135deg,rgba(var(--ar,255,138,31),.2),rgba(var(--ar,255,138,31),.04) 70%),rgba(10,10,15,.42);box-shadow:inset 3px 0 0 var(--a2,#ff8a1f),0 8px 18px -10px rgba(var(--ar,255,138,31),.7),inset 0 1px 0 rgba(255,255,255,.16)}',
    '.sq-sj .sj-r.on .sj-m{background:var(--btn,linear-gradient(135deg,#ffc23d,#ff8a1f));border-color:transparent;color:#1a0d05;box-shadow:0 0 18px -4px rgba(var(--ar,255,138,31),.85)}',
    '.sq-sj .sj-r.on .sj-n,.sq-sj .sj-r.on .sj-s{color:var(--a1,#ffc23d)}',
    '.sq-sj .sj-r[aria-disabled="true"]{cursor:not-allowed;opacity:.5;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}',
    '.sq-sj .sj-r[aria-disabled="true"] .sj-m{color:rgba(255,255,255,.5);border-color:rgba(255,255,255,.14);box-shadow:none}',
    '.sq-sj .sj-r.shake{animation:sqShake .42s cubic-bezier(.36,.07,.19,.97)}',
    '@keyframes sqShake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}',
    /* chọn xong: môn được chọn sáng lên, các môn khác mờ đi, rồi bảng thu lại */
    '.sq-sj.picking .sj-r{pointer-events:none}',
    '.sq-sj.picking li:not(.pick) .sj-r{opacity:.28;transform:scale(.92);filter:blur(1px)}',
    '.sq-sj li.pick .sj-r{transform:scale(1.06);border-color:rgba(255,255,255,.7);box-shadow:0 0 0 3px rgba(var(--ar,255,138,31),.35),0 16px 34px -8px rgba(var(--ar,255,138,31),.85),inset 0 1.5px 0 rgba(255,255,255,.7)}',
    '.sq-sj li.pick .sj-r::before{left:120%;transition-duration:.45s}',
    '.sq-sj li.pick .sj-m{animation:sqPick .5s cubic-bezier(.34,1.9,.5,1)}',
    '@keyframes sqPick{0%{transform:scale(1)}45%{transform:scale(1.4) rotate(12deg)}100%{transform:scale(1.14) rotate(0)}}',
    '.sq-noblur .sq-sj{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(var(--fr,12,12,18),.96)}',
    '@media(prefers-reduced-motion:reduce){.brand,.brand.sq-hold{transition:none;transform:none}.sq-sj,.sq-sj li,.sq-sj.out,.sq-tm{animation:none}.sq-sj .sj-r,.sq-sj .sj-m{transition:none}.sq-sj .sj-r:hover{transform:none}}'
  ].join('');
  (document.head || document.documentElement).appendChild(css);

  /* Chọn môn: nhấn giữ tên web (hoặc chuột phải / phím mũi tên xuống) để mở bảng. Môn chưa ra mắt bị khóa. */
  S.mount = function () {
    var hd = document.querySelector('header.top'), br = hd && hd.querySelector('.brand'); if (!br || br.dataset.sj) return; br.dataset.sj = 1;
    br.title = 'Nhấn giữ để đổi môn học'; br.draggable = false; br.setAttribute('aria-haspopup', 'dialog');
    if (cur !== 'su') { var sp = br.querySelector('span'); if (sp) { br.classList.add('has-tm'); var tm = document.createElement('span'); tm.innerHTML = svg(cur, 'sq-tm'); tm.firstChild.setAttribute('aria-label', S.label); tm.style.cssText = 'position:static'; sp.appendChild(tm.firstChild); } }
    var pn = document.createElement('div'); pn.className = 'sq-sj'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Chọn môn học'); pn.hidden = true;
    var hh = document.createElement('h2'); hh.textContent = 'Chọn môn học'; pn.appendChild(hh);
    var ul = document.createElement('ul'); pn.appendChild(ul);
    LIST.forEach(function (x, i) {
      var li = document.createElement('li'), b = document.createElement('button'), on = x[0] === cur, ok = !!READY[x[0]];
      li.style.setProperty('--i', i);
      b.type = 'button'; b.className = 'sj-r' + (on ? ' on' : ''); if (!ok) b.setAttribute('aria-disabled', 'true'); if (on) b.setAttribute('aria-current', 'true');
      b.innerHTML = '<span class="sj-m">' + svg(x[0]) + '</span><span class="sj-n"></span><span class="sj-s"></span>';
      b.children[1].textContent = x[1];
      if (!ok) { b.children[2].innerHTML = LOCK + '<span>Chưa ra mắt</span>'; b.title = x[1] + ' chưa ra mắt'; } else if (on) b.children[2].textContent = 'Đang dùng';
      b.onclick = function () {
        if (!ok) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
        if (x[0] === cur) { close(); return; }
        pn.classList.add('picking'); li.classList.add('pick');
        setTimeout(function () { close(function () { S.set(x[0]); }); }, 460);
      };
      li.appendChild(b); ul.appendChild(li);
    });
    document.body.appendChild(pn);
    var closing = false;
    function isOpen() { return !pn.hidden && !closing; }
    function close(cb) {
      if (pn.hidden) { if (cb) cb(); return; } if (closing) return; closing = true; pn.classList.add('out');
      var done = false;
      function fin() { if (done) return; done = true; pn.hidden = true; pn.classList.remove('out', 'picking'); [].forEach.call(ul.children, function (l) { l.classList.remove('pick'); }); closing = false; if (cb) cb(); }
      pn.addEventListener('animationend', function h(e) { if (e.target !== pn) return; pn.removeEventListener('animationend', h); fin(); });
      setTimeout(fin, 380);
    }
    function open() {
      if (!pn.hidden || closing) return; pn.hidden = false;
      var r = br.getBoundingClientRect(), w = pn.offsetWidth, left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12)), top = Math.round(r.bottom + 12);
      pn.style.left = left + 'px'; pn.style.top = top + 'px'; pn.style.maxHeight = (window.innerHeight - top - 12) + 'px';
      pn.style.setProperty('--ox', Math.max(14, r.left + r.width / 2 - left) + 'px'); pn.style.setProperty('--oy', '-10px');
      var f = pn.querySelector('.sj-r.on') || pn.querySelector('.sj-r:not([aria-disabled="true"])'); if (f) f.focus({ preventScroll: true });
    }
    var T = 0, fired = false, sx = 0, sy = 0;
    function cancel() { clearTimeout(T); br.classList.remove('sq-hold'); }
    br.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return; fired = false; sx = e.clientX; sy = e.clientY; br.classList.add('sq-hold');
      T = setTimeout(function () { fired = true; br.classList.remove('sq-hold'); open(); }, 480);
    });
    br.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 12) cancel(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { br.addEventListener(n, cancel); });
    br.addEventListener('click', function (e) { if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
    br.addEventListener('contextmenu', function (e) { e.preventDefault(); open(); });
    br.addEventListener('dragstart', function (e) { e.preventDefault(); });
    br.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ContextMenu') { e.preventDefault(); open(); } });
    document.addEventListener('pointerdown', function (e) { if (isOpen() && !pn.contains(e.target) && !br.contains(e.target)) close(); }, true);
    var W0 = window.innerWidth; window.addEventListener('resize', function () { if (window.innerWidth !== W0) { W0 = window.innerWidth; close(); } }); window.addEventListener('scroll', function () { if (isOpen()) close(); }, { passive: true });
    pn.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); br.focus(); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault();
      var L = [].slice.call(pn.querySelectorAll('.sj-r:not([aria-disabled="true"])')), i = L.indexOf(document.activeElement);
      L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus();
    });
  };

  /* môn khác Lịch sử: đổi chữ "Lịch sử" trên giao diện tĩnh thành tên môn */
  S.retitle = function () {
    if (cur === 'su') return;
    var L = S.label, SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, NOSCRIPT: 1 };
    function fix(s) { return s.replace(/Lịch sử/g, L).replace(/LỊCH SỬ/g, L.toUpperCase()).replace(/lịch sử/g, L.toLowerCase()); }
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return p && !SKIP[p.nodeName] && !(p.closest && p.closest('[contenteditable="true"],.sq-doc,.sq-sj')) && /ịch sử|ỊCH SỬ/.test(n.data) ? 1 : 3; } }), a = [], n;
    while ((n = w.nextNode())) a.push(n);
    a.forEach(function (x) { x.data = fix(x.data); });
    document.title = fix(document.title);
  };
  document.addEventListener('DOMContentLoaded', function () { S.retitle(); });
})();
