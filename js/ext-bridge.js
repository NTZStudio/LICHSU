/* Kết nối tiện ích Tab Copy (Chrome/Edge/Cốc Cốc). Lưu ID ở localStorage.sq_ext_id (dùng chung data.html và grade.html).
   Tiện ích phải cho phép trang này trong externally_connectable (xem manifest.json của Tab Copy). */
(function () {
  var KEY = 'sq_ext_id', KW = 'sq_ext_kw';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return ''; }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; }

  var E = window.SQExt = {
    get: function () { return ls(KEY); },
    set: function (v) { ls(KEY, v); },
    clear: function () { ls(KEY, null); },
    valid: function (v) { return /^[a-p]{32}$/.test(v); },
    has: function () { return !!(window.chrome && chrome.runtime && chrome.runtime.sendMessage); },
    call: function (msg) {
      return new Promise(function (res) {
        var id = E.get();
        if (!id) return res({ ok: false, error: 'Chưa nhập ID tiện ích.' });
        if (!E.has()) return res({ ok: false, error: 'Trình duyệt này không hỗ trợ (cần Chrome, Edge hoặc Cốc Cốc, mở trang bằng https).' });
        try {
          chrome.runtime.sendMessage(id, msg, function (r) {
            if (chrome.runtime.lastError || !r) return res({ ok: false, error: 'Không kết nối được. Kiểm tra ID, tiện ích đã bật chưa, và đã cập nhật bản Tab Copy mới chưa.' });
            res(r);
          });
        } catch (e) { res({ ok: false, error: 'ID không hợp lệ.' }); }
      });
    },
    ping: function () { return E.call({ type: 'ping' }); },
    /* Gửi ngân hàng đáp án (Phần I: QBANK1+QBANK2, Phần II: các bộ B) sang tiện ích để nó tô đáp án trên trang khác. */
    /* Các bài trọng tâm đang chọn (ntz-focus.js) — Tab Copy tra trong đó trước. */
    focusBank: function () {
      var F = window.sqFocus, ids = F && F.ids ? F.ids() : [], o = { names: [], p1: [], p2: [], p3: [] };
      ids.forEach(function (n) {
        var L = (window.ADV_BANK || {})[n]; if (!L) return;
        o.names.push(F.titleOf(n));
        (L.questions || []).forEach(function (q) { var a = q[2]['ABCDEFGH'.indexOf(q[3])]; if (a) o.p1.push([q[1], a]); });
        (L.part2 || []).forEach(function (p) { (p[2] || []).forEach(function (s) { o.p2.push([s[0], s[1], p[1]]); }); });
        (L.part3 || []).forEach(function (p) { if (p[2] != null) o.p3.push([p[1], String(p[2])]); });
      });
      return o.names.length ? o : null;
    },
    sendBank: function () {
      var p1 = [], p2 = [], p3 = [];
      try { (typeof QBANK1 !== 'undefined' ? QBANK1 : []).concat(typeof QBANK2 !== 'undefined' ? QBANK2 : []).forEach(function (e) { if (e && e[0] && e[1]) p1.push([e[0], e[1]]); }); } catch (x) {}
      try { if (typeof B !== 'undefined') Object.keys(B).forEach(function (k) { if (k === '__POOL__' || !Array.isArray(B[k])) return; B[k].forEach(function (e) { if (e && e[0] && (e[1] === 0 || e[1] === 1)) p2.push([e[0], e[1]]); }); }); } catch (x) {}
      /* mệnh đề kèm câu dẫn: cần cho các ý ngắn như "HCOOCH3." */
      try { var A = window.ADV_BANK || {}; Object.keys(A).forEach(function (n) { if (!A[n].grade) return; (A[n].part2 || []).forEach(function (p) { (p[2] || []).forEach(function (s) { p2.push([s[0], s[1], p[1]]); }); }); }); } catch (x) {}
      try { (window.QBANK3 || []).forEach(function (e) { if (e && e[0] && e[1] != null) p3.push([e[0], String(e[1])]); }); } catch (x) {}
      if (!p1.length && !p2.length && !p3.length) return Promise.resolve({ ok: false, error: 'Trang này chưa có ngân hàng đáp án để gửi.' });
      return E.call({ type: 'setBank', bank: { p1: p1, p2: p2, p3: p3, focus: E.focusBank() } });
    },
    pull: function (keyword) { return E.call({ type: 'pull', keyword: keyword }); },
    open: function (url) { return E.call({ type: 'open', url: url }); },

    /* Khung nhập + lưu ID. Trả về phần tử để chèn vào trang. */
    idBox: function () {
      var box = el('div', 'x-box');
      box.innerHTML =
        '<div class="x-lab"><label for="xId">ID tiện ích</label><span class="x-tag" id="xTag"></span></div>' +
        '<div class="x-row"><input id="xId" type="text" autocomplete="off" spellcheck="false" placeholder="32 ký tự, lấy ở trang tiện ích của trình duyệt">' +
        '<button type="button" class="mini" id="xSave">Lưu</button><button type="button" class="mini" id="xTest">Kiểm tra</button><button type="button" class="mini" id="xDel">Xóa</button></div>' +
        '<div class="x-msg" id="xMsg" role="status"></div>';
      var inp = box.querySelector('#xId'), tag = box.querySelector('#xTag'), msg = box.querySelector('#xMsg');
      function say(t, c) { msg.className = 'x-msg' + (c ? ' ' + c : ''); msg.textContent = t; }
      function paint() { var v = E.get(); inp.value = v; tag.textContent = v ? 'ĐÃ LƯU' : 'CHƯA LƯU'; tag.className = 'x-tag' + (v ? ' on' : ''); }
      box.querySelector('#xSave').onclick = function () {
        var v = inp.value.replace(/\s+/g, '').toLowerCase();
        if (!E.valid(v)) return say('ID phải gồm đúng 32 chữ cái (a đến p).', 'err');
        E.set(v); paint(); say('Đã lưu ID.', 'ok');
      };
      box.querySelector('#xDel').onclick = function () { E.clear(); paint(); say('Đã xóa ID.', ''); };
      box.querySelector('#xTest').onclick = async function () {
        var v = inp.value.replace(/\s+/g, '').toLowerCase();
        if (E.valid(v) && v !== E.get()) E.set(v);
        paint(); say('Đang kiểm tra...', '');
        var r = await E.ping();
        say(r.ok ? 'Kết nối được tiện ích (v' + (r.version || '?') + '), ngân hàng trong tiện ích: ' + (r.p1 || 0) + ' câu I, ' + (r.p2 || 0) + ' mệnh đề II, ' + (r.p3 || 0) + ' câu III.' : r.error, r.ok ? 'ok' : 'err');
      };
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') box.querySelector('#xSave').click(); });
      paint();
      return box;
    },

    /* Khung kéo nội dung tab vào ô nhập (trang Chấm). onText(text, autoGrade) được gọi mỗi khi kéo được chữ. */
    pullBox: function (onText) {
      var box = el('div', 'x-box x-pull');
      box.innerHTML =
        '<div class="x-lab"><label for="xKw">Kéo nội dung từ tab khác</label><a href="data.html" class="x-link">Đổi ID</a></div>' +
        '<div class="x-row"><input id="xKw" type="text" autocomplete="off" spellcheck="false" placeholder="Từ khóa trong tên tab / link, hoặc dán link https://...">' +
        '<button type="button" class="mini" id="xGo">Kéo</button><button type="button" class="mini" id="xSync">Đồng bộ đáp án</button></div>' +
        '<div class="x-opts"><label class="x-opt"><input type="checkbox" id="xAuto"> Tự chấm ngay sau khi kéo</label>' +
        '<label class="x-opt"><input type="checkbox" id="xWatch"> Theo dõi tab: tự kéo + chấm lại khi nội dung đổi</label></div>' +
        '<div class="x-msg" id="xPm" role="status"></div>';
      var kw = box.querySelector('#xKw'), msg = box.querySelector('#xPm'), go = box.querySelector('#xGo');
      var auto = box.querySelector('#xAuto'), watch = box.querySelector('#xWatch');
      kw.value = ls(KW);
      auto.checked = ls('sq_ext_auto') !== '0';
      auto.onchange = function () { ls('sq_ext_auto', auto.checked ? '1' : '0'); };
      var busy = false, last = '', timer = null;
      function say(t, c) { msg.className = 'x-msg' + (c ? ' ' + c : ''); msg.textContent = t; }
      async function doPull(silent) {
        var v = kw.value.trim();
        if (!E.get()) { say('Chưa có ID tiện ích. Vào trang Dữ liệu để nhập và lưu ID.', 'err'); return false; }
        if (!v) { say('Nhập từ khóa tab hoặc link.', 'err'); return false; }
        if (busy) return false;
        busy = true; ls(KW, v); if (!silent) { go.disabled = true; say('Đang kéo nội dung...', ''); }
        var r = /^https?:\/\//i.test(v) ? await E.open(v) : await E.pull(v);
        busy = false; go.disabled = false;
        if (!r.ok) { say(r.error || 'Không kéo được.', 'err'); return false; }
        if (!r.text || !r.text.trim()) { say('Tab này không có chữ để kéo.', 'err'); return false; }
        if (silent && r.text === last) return true;
        last = r.text;
        var t = new Date().toLocaleTimeString('vi-VN');
        say('Đã kéo ' + r.text.length + ' ký tự từ: ' + (r.title || 'tab') + (auto.checked ? ' và chấm lúc ' : ' lúc ') + t, 'ok');
        onText(r.text, auto.checked);
        return true;
      }
      var sync = box.querySelector('#xSync');
      async function doSync(silent) {
        if (!E.get()) return;
        if (!silent) say('Đang gửi ngân hàng đáp án...', '');
        var r = await E.sendBank();
        var fb = E.focusBank();
        if (r.ok) say('Đã gửi ' + r.p1 + ' câu Phần I, ' + r.p2 + ' mệnh đề Phần II, ' + (r.p3 || 0) + ' câu Phần III cho tiện ích' + (fb ? ' (trọng tâm: ' + fb.names.join(', ') + ')' : '') + '. Mở tab đề, bấm tiện ích → "Bật đánh dấu".', 'ok');
        else if (!silent) say(r.error, 'err');
      }
      sync.onclick = function () { doSync(false); };
      document.addEventListener('sq:focus', function () { doSync(false); });   /* đổi bài trọng tâm là gửi lại ngay */
      setTimeout(function () { doSync(true); }, 1500);   /* tự đồng bộ một lần khi mở trang, im lặng nếu lỗi */
      go.onclick = function () { last = ''; doPull(false); };
      watch.onchange = function () {
        clearInterval(timer);
        if (watch.checked) { if (!auto.checked) { auto.checked = true; auto.onchange(); } last = ''; doPull(false); timer = setInterval(function () { doPull(true); }, 4000); }
        else say('Đã tắt theo dõi.', '');
      };
      kw.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.click(); });
      return box;
    }
  };
})();
