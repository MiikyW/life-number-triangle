// 生命数字三角形：与 Muse 原版空间相同的核心算法与农历换算。
(function (root) {
  'use strict';

  var LUNAR_MONTH_NAMES = [
    '正月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '十一月', '十二月'
  ];

  var LUNAR_MONTHS = {
    '正月': 1,
    '一月': 1,
    '二月': 2,
    '三月': 3,
    '四月': 4,
    '五月': 5,
    '六月': 6,
    '七月': 7,
    '八月': 8,
    '九月': 9,
    '十月': 10,
    '冬月': 11,
    '十一月': 11,
    '腊月': 12,
    '十二月': 12
  };

  function reduceNumber(value) {
    var n = Math.abs(Math.trunc(value));
    while (n > 9) {
      n = String(n).split('').reduce(function (sum, digit) {
        return sum + Number(digit);
      }, 0);
    }
    return n;
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function formatDate(year, month, day) {
    return year + '-' + pad2(month) + '-' + pad2(day);
  }

  function isValidSolarDate(year, month, day) {
    var date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day;
  }

  function compute(dateStr) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
    if (!match) throw new Error('日期格式不对');

    var year = match[1];
    var month = match[2];
    var day = match[3];

    var I = reduceNumber(Number(day));
    var J = reduceNumber(Number(month));
    var K = reduceNumber(Number(year.slice(0, 2)));
    var L = reduceNumber(Number(year.slice(2, 4)));
    var M = reduceNumber(I + J);
    var N = reduceNumber(K + L);
    var O = reduceNumber(M + N);

    var p = reduceNumber(I + M);
    var q = reduceNumber(J + M);
    var r = reduceNumber(p + q);
    var s = reduceNumber(N + O);
    var t = reduceNumber(M + O);
    var u = reduceNumber(s + t);
    var v = reduceNumber(K + N);
    var w = reduceNumber(L + N);
    var x = reduceNumber(v + w);

    var inner = reduceNumber(M + N + O);
    var outerHeart = reduceNumber(r + u + x);
    var subconscious = reduceNumber(I + L + O);
    var late = '' + s + t + u;

    var joints = [
      '' + I + J + M,
      '' + K + L + N,
      '' + M + N + O,
      '' + J + M + q,
      '' + I + M + p,
      '' + p + q + r,
      '' + N + O + s,
      '' + M + O + t,
      '' + s + t + u,
      '' + K + N + v,
      '' + L + N + w,
      '' + v + w + x
    ];

    var present = {};
    [I, J, K, L, M, N, O].forEach(function (n) { present[n] = true; });
    var missing = [];
    for (var digit = 1; digit <= 9; digit += 1) {
      if (!present[digit]) missing.push(digit);
    }

    return {
      date: dateStr,
      raw: {
        day: day,
        month: month,
        yearHead: year.slice(0, 2),
        yearTail: year.slice(2, 4)
      },
      I: I, J: J, K: K, L: L, M: M, N: N, O: O,
      p: p, q: q, r: r,
      s: s, t: t, u: u,
      v: v, w: w, x: x,
      bottom: [I, J, K, L],
      mid: [M, N],
      main: O,
      outer: {
        left: { pair: [p, q], sum: r },
        top: { pair: [s, t], sum: u },
        right: { pair: [v, w], sum: x }
      },
      inner: inner,
      outerHeart: outerHeart,
      subconscious: subconscious,
      late: late,
      joints: joints,
      missing: missing
    };
  }

  // 流年数：出生月 + 出生日 + 当年年份，各自归约后相加再归约。
  // 按公历年份走，1 月 1 日换年，九年一轮。出生年份不参与计算。
  function personalYear(dateStr, year) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
    if (!match) throw new Error('日期格式不对');

    var targetYear = Math.trunc(Number(year));
    if (!targetYear) throw new Error('年份不对');

    var monthPart = reduceNumber(Number(match[2]));
    var dayPart = reduceNumber(Number(match[3]));
    var yearPart = reduceNumber(targetYear);

    return {
      year: targetYear,
      number: reduceNumber(monthPart + dayPart + yearPart),
      monthPart: monthPart,
      dayPart: dayPart,
      yearPart: yearPart
    };
  }

  function personalYears(dateStr, startYear, count) {
    var years = [];
    var total = Math.max(1, Math.trunc(Number(count)) || 1);
    for (var i = 0; i < total; i += 1) {
      years.push(personalYear(dateStr, Number(startYear) + i));
    }
    return years;
  }

  function chineseCalendarFormatter() {
    try {
      return new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        timeZone: 'UTC'
      });
    } catch (error) {
      return null;
    }
  }

  function lunarParts(formatter, date) {
    var parts = formatter.formatToParts(date);
    var year = null;
    var month = null;
    var day = null;
    var leap = false;

    parts.forEach(function (part) {
      if (part.type === 'relatedYear') year = Number(part.value);
      if (part.type === 'day') day = Number(part.value);
      if (part.type === 'month') {
        leap = part.value.indexOf('闰') === 0;
        month = LUNAR_MONTHS[leap ? part.value.slice(1) : part.value] || null;
      }
    });

    if (!year || !month || !day) return null;
    return { year: year, month: month, day: day, leap: leap };
  }

  function lunarToSolar(year, month, day, isLeap) {
    var formatter = chineseCalendarFormatter();
    if (!formatter) return null;

    var start = Date.UTC(year, 0, 1, 12);
    for (var i = 0; i < 420; i += 1) {
      var date = new Date(start + i * 86400000);
      var parts = lunarParts(formatter, date);
      if (parts && parts.year === year && parts.month === month &&
          parts.day === day && parts.leap === !!isLeap) {
        return formatDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
      }
    }
    return null;
  }

  function solarToLunarText(dateStr) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
    var formatter = chineseCalendarFormatter();
    if (!match || !formatter) return null;

    var date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12));
    var parts = lunarParts(formatter, date);
    if (!parts) return null;

    return parts.year + '年' + (parts.leap ? '闰' : '') +
      LUNAR_MONTH_NAMES[parts.month - 1] + parts.day + '日';
  }

  var api = {
    reduceNumber: reduceNumber,
    compute: compute,
    personalYear: personalYear,
    personalYears: personalYears,
    isValidSolarDate: isValidSolarDate,
    lunarToSolar: lunarToSolar,
    solarToLunarText: solarToLunarText,
    lunarMonthNames: LUNAR_MONTH_NAMES.slice()
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LifeNumber = api;
})(typeof window !== 'undefined' ? window : globalThis);
