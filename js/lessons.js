/* Danh sách bài nạp cho trang mới, THEO MÔN (xem js/subject.js). Thêm bài mới chỉ ở đây (Legacy không đọc file này, nên dừng ở Bài 6).
   - Lịch sử: file ở data/lessonN.js. Môn khác: data/<mã môn>/lessonN.js, trong file ghi thêm  subject: '<mã môn>'.
   - Môn khác Lịch sử không dùng ngân hàng nền (answers.js/statements.js của Lịch sử): bộ chấm và Lookup Cơ bản/Nâng cao chỉ dùng các bài liệt kê dưới đây. */
(function () {
  var S = window.SQ_SUBJECT || 'su';
  var M = { su: [4, 5, 6, 6.2, 7, 8, 9, 10], hoa: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], toan: [], van: [], ly: [], sinh: [], dia: [], anh: [] };
  if (S !== 'su') {
    try {
      if (window.QBANK1) QBANK1.length = 0; if (window.QBANK2) QBANK2.length = 0; if (window.ANS1) ANS1.length = 0;
      if (window.B) Object.keys(B).forEach(function (k) { delete B[k]; });
    } catch (e) {}
  }
  (M[S] || []).forEach(function (n) { document.write('<script src="' + (S === 'su' ? 'data/' : 'data/' + S + '/') + 'lesson' + n + '.js?v=8"><\/script>'); });
})();
