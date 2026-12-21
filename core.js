// 生命数字三角形：核心算法 + 农历换算。浏览器和 Node 测试共用。
(function (root) {
  'use strict';

  function reduce(n) {
    n = Math.abs(Math.trunc(n));
    while (n > 9) {
      n = String(n).split('').reduce(function (a, c) { return a + Number(c); }, 0);
    }
    return n;
  }

  // dateStr: 'YYYY-MM-DD'（公历）
  function compute(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
    if (!m) throw new Error('日期格式不对');
    var year = m[1], month = m[2], day = m[3];
    var I = reduce(Number(day));
    var J = reduce(Number(month));
    var K = reduce(Number(year.slice(0, 2)));
    var L = reduce(Number(year.slice(2, 4)));
    var M = reduce(I + J);
    var N = reduce(K + L);
    var O = reduce(M + N);
    var left = [reduce(I + M), reduce(J + M)];
    var top = [reduce(N + O), reduce(M + O)];
    var right = [reduce(K + N), reduce(L + N)];
    var leftSum = reduce(left[0] + left[1]);
    var topSum = reduce(top[0] + top[1]);
    var rightSum = reduce(right[0] + right[1]);
    function joint(a, b) { return '' + a + b + reduce(a + b); }
    var joints = [
      joint(I, J), joint(K, L), joint(M, N), joint(J, M),
      joint(I, M), '' + left[0] + left[1] + leftSum, joint(N, O), joint(M, O),
      '' + top[0] + top[1] + topSum, joint(I, N), joint(L, N),
      '' + right[0] + right[1] + rightSum
    ];
    var present = {};
    [I, J, K, L, M, N, O].forEach(function (n) { present[n] = true; });
    var missing = [];
    for (var d = 1; d <= 9; d++) if (!present[d]) missing.push(d);
    return {
      date: dateStr,
      raw: { day: day, month: month, yearHead: year.slice(0, 2), yearTail: year.slice(2, 4) },
      bottom: [I, J, K, L], mid: [M, N], main: O,
      outer: {
        left: { pair: left, sum: leftSum },
        top: { pair: top, sum: topSum },
        right: { pair: right, sum: rightSum }
      },
      inner: reduce(M + N + O),
      outerHeart: reduce(leftSum + topSum + rightSum),
      subconscious: reduce(I + L + O),
      late: '' + top[0] + top[1] + topSum,
      joints: joints,
      missing: missing
    };
  }

  var LUNAR_MONTHS = { '正月': 1, '一月': 1, '二月': 2, '三月': 3, '四月': 4, '五月': 5, '六月': 6, '七月': 7, '八月': 8, '九月': 9, '十月': 10, '冬月': 11, '十一月': 11, '腊月': 12, '十二月': 12 };

  // 农历 -> 公历。用系统自带的中国农历日历反查，不用自己维护历表。
  // 返回 'YYYY-MM-DD'，查不到（日期不存在/浏览器不支持）返回 null。
  function lunarToSolar(year, month, day, isLeap) {
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { year: 'numeric', month: 'numeric', day: 'numeric' });
    } catch (e) { return null; }
    var start = Date.UTC(year, 0, 1, 12);
    for (var i = 0; i < 440; i++) {
      var d = new Date(start + i * 86400000);
      var parts = fmt.formatToParts(d);
      var ry = null, rm = null, rd = null, leap = false;
      for (var p = 0; p < parts.length; p++) {
        if (parts[p].type === 'relatedYear') ry = Number(parts[p].value);
        if (parts[p].type === 'day') rd = Number(parts[p].value);
        if (parts[p].type === 'month') {
          var v = parts[p].value;
          leap = v.indexOf('闰') === 0;
          rm = LUNAR_MONTHS[leap ? v.slice(1) : v] || null;
        }
      }
      if (ry === year && rm === month && rd === day && leap === !!isLeap) {
        return d.toISOString().slice(0, 10);
      }
    }
    return null;
  }

  function isValidSolarDate(y, m, d) {
    if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
    var dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  var api = { reduce: reduce, compute: compute, lunarToSolar: lunarToSolar, isValidSolarDate: isValidSolarDate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LifeNumber = api;
})(typeof window !== 'undefined' ? window : globalThis);
