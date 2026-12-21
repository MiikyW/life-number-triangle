(function () {
  'use strict';

  var tg = window.Telegram && window.Telegram.WebApp;
  if (tg) {
    try {
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor('#111936');
      if (tg.setBackgroundColor) tg.setBackgroundColor('#0b1026');
    } catch (e) { /* 普通浏览器打开时忽略 */ }
  }

  var MEANINGS = {
    1: '自己拿主意，想到就想先试。好处是行动快，难处是不太爱等别人。',
    2: '心思细，习惯先照顾气氛。适合配合别人，但别把自己的想法一直往后放。',
    3: '脑子转得快，表达和点子都多。事情一多，容易这里碰一下、那里碰一下。',
    4: '做事讲顺序，答应的事会放在心上。稳定可靠，只是变化来得太突然时会不舒服。',
    5: '喜欢新鲜感，适应力强。路子多是优点，定不下来时也容易把力气分散。',
    6: '重感情，也愿意照顾人。别人一有事就想帮忙，记得给自己留一点时间。',
    7: '喜欢想清楚再说，不太爱凑热闹。看事情有自己的角度，别把疑问全闷在心里。',
    8: '对结果有要求，做事想做到位。冲劲够，累的时候也要允许自己停一停。',
    9: '看得开，也容易体谅别人。心软是好事，遇到不合适的人和事要学会收手。'
  };

  var SHORT = {
    1: '独立、行动快',
    2: '细心、重配合',
    3: '点子多、会表达',
    4: '稳重、讲顺序',
    5: '灵活、爱变化',
    6: '重感情、会照顾人',
    7: '爱思考、有主见',
    8: '重结果、有冲劲',
    9: '体谅人、看得开'
  };

  var $ = function (id) { return document.getElementById(id); };
  var input = $('birth-input');
  var picker = $('date-picker');
  var clearBtn = $('clear-btn');
  var error = $('error');
  var calendar = 'solar';
  var current = null;

  function digitsOnly(value) {
    return String(value || '').replace(/\D/g, '').slice(0, 8);
  }

  function formatDigits(digits) {
    if (digits.length <= 4) return digits;
    if (digits.length <= 6) return digits.slice(0, 4) + '-' + digits.slice(4);
    return digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6);
  }

  function setCalendar(next) {
    calendar = next;
    $('cal-solar').classList.toggle('on', next === 'solar');
    $('cal-lunar').classList.toggle('on', next === 'lunar');
    $('cal-solar').setAttribute('aria-selected', String(next === 'solar'));
    $('cal-lunar').setAttribute('aria-selected', String(next === 'lunar'));
    $('leap-wrap').hidden = next !== 'lunar';
    hideError();
  }

  function showError(message) {
    error.textContent = message;
    error.hidden = false;
    input.focus();
  }

  function hideError() {
    error.hidden = true;
    error.textContent = '';
  }

  function outerText(group) {
    return group.pair[0] + ' · ' + group.pair[1] + ' → ' + group.sum;
  }

  function renderEmpty() {
    current = null;
    ['n-main', 'n-mid-l', 'n-mid-r', 'n-b1', 'n-b2', 'n-b3', 'n-b4', 'r1', 'r2', 'r3', 'r4'].forEach(function (id) {
      $(id).textContent = '';
    });
    ['outer-top', 'outer-left', 'outer-right'].forEach(function (id) {
      $(id).textContent = '-- · -- → --';
    });
    ['v-inner', 'v-outer', 'v-sub', 'v-late'].forEach(function (id) {
      $(id).textContent = '--';
    });
    $('joint-grid').innerHTML = Array.from({ length: 12 }, function () { return '<span>--</span>'; }).join('');
    $('chart-date').hidden = true;
    $('reading').hidden = true;
    $('share-note').hidden = true;
  }

  function render(result, originalText) {
    current = result;
    $('n-main').textContent = result.main;
    $('n-mid-l').textContent = result.mid[0];
    $('n-mid-r').textContent = result.mid[1];
    result.bottom.forEach(function (n, i) { $('n-b' + (i + 1)).textContent = n; });
    $('r1').textContent = result.raw.day;
    $('r2').textContent = result.raw.month;
    $('r3').textContent = result.raw.yearHead;
    $('r4').textContent = result.raw.yearTail;
    $('outer-top').textContent = outerText(result.outer.top);
    $('outer-left').textContent = outerText(result.outer.left);
    $('outer-right').textContent = outerText(result.outer.right);
    $('v-inner').textContent = result.inner;
    $('v-outer').textContent = result.outerHeart;
    $('v-sub').textContent = result.subconscious;
    $('v-late').textContent = result.late;
    $('joint-grid').innerHTML = result.joints.map(function (n) { return '<span>' + n + '</span>'; }).join('');

    var dateLine = $('chart-date');
    dateLine.textContent = originalText;
    dateLine.hidden = false;

    $('read-main').textContent = '主性格是 ' + result.main + '：' + MEANINGS[result.main];
    $('read-more').textContent = '内心 ' + result.inner + '（' + SHORT[result.inner] + '），外心 ' + result.outerHeart + '（' + SHORT[result.outerHeart] + '），潜意识 ' + result.subconscious + '（' + SHORT[result.subconscious] + '）。';
    $('read-ages').textContent = '三段路这样看：早年偏 ' + result.outer.left.sum + '（' + SHORT[result.outer.left.sum] + '），中年偏 ' + result.outer.right.sum + '（' + SHORT[result.outer.right.sum] + '），晚年偏 ' + result.outer.top.sum + '（' + SHORT[result.outer.top.sum] + '）。';
    $('read-missing').textContent = result.missing.length
      ? '图里没出现的数字是 ' + result.missing.join('、') + '，可以留意这些方面是不是平时比较少用。'
      : '1 到 9 在图里都出现了，算是比较齐。';
    $('reading').hidden = false;
    $('share-note').hidden = true;

    if (tg && tg.HapticFeedback) {
      try { tg.HapticFeedback.notificationOccurred('success'); } catch (e) { /* 忽略 */ }
    }
    $('chart').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function calculate() {
    hideError();
    var digits = digitsOnly(input.value);
    if (digits.length !== 8) {
      showError('生日要打满 8 位数字，例如 19800102。');
      return;
    }

    var year = Number(digits.slice(0, 4));
    var month = Number(digits.slice(4, 6));
    var day = Number(digits.slice(6, 8));
    var solarDate;
    var originalText;

    if (calendar === 'lunar') {
      var leap = $('leap-check').checked;
      solarDate = window.LifeNumber.lunarToSolar(year, month, day, leap);
      if (!solarDate) {
        showError('这个农历日期好像不存在，检查一下年月日和闰月有没有选对。');
        return;
      }
      originalText = '农历 ' + year + '-' + digits.slice(4, 6) + '-' + digits.slice(6, 8) + (leap ? '（闰月）' : '') + '，换算公历 ' + solarDate;
    } else {
      if (!window.LifeNumber.isValidSolarDate(year, month, day)) {
        showError('这个日期好像不存在，检查一下年月日。');
        return;
      }
      solarDate = digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6, 8);
      originalText = '公历 ' + solarDate;
    }

    render(window.LifeNumber.compute(solarDate), originalText);
  }

  input.addEventListener('input', function () {
    var digits = digitsOnly(input.value);
    input.value = formatDigits(digits);
    clearBtn.hidden = digits.length === 0;
    $('date-btn-text').textContent = digits.length === 8 ? formatDigits(digits) : '选日期';
    hideError();
    if (digits.length === 0) renderEmpty();
  });

  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') calculate();
  });

  clearBtn.addEventListener('click', function () {
    input.value = '';
    picker.value = '';
    clearBtn.hidden = true;
    $('date-btn-text').textContent = '选日期';
    hideError();
    renderEmpty();
    input.focus();
  });

  picker.addEventListener('change', function () {
    if (!picker.value) return;
    setCalendar('solar');
    input.value = picker.value;
    clearBtn.hidden = false;
    $('date-btn-text').textContent = picker.value;
    hideError();
  });

  $('cal-solar').addEventListener('click', function () { setCalendar('solar'); });
  $('cal-lunar').addEventListener('click', function () { setCalendar('lunar'); });
  $('go-btn').addEventListener('click', calculate);

  $('share-btn').addEventListener('click', async function () {
    if (!current) return;
    var text = '我的生命数字三角形：主性格 ' + current.main + '，内心 ' + current.inner + '，外心 ' + current.outerHeart + '，潜意识 ' + current.subconscious + '，晚年 ' + current.late + '。';
    var note = $('share-note');
    try {
      if (navigator.share) {
        await navigator.share({ title: '生命数字三角形', text: text, url: location.href });
        note.hidden = true;
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text + '\n' + location.href);
        note.textContent = '结果已经复制，可以粘贴发给朋友。';
        note.hidden = false;
      } else {
        note.textContent = text;
        note.hidden = false;
      }
    } catch (e) {
      if (e && e.name !== 'AbortError') {
        note.textContent = text;
        note.hidden = false;
      }
    }
  });

  $('quick-grid').innerHTML = Object.keys(SHORT).map(function (n) {
    return '<p><b>' + n + '</b><span>' + SHORT[n] + '。' + MEANINGS[n] + '</span></p>';
  }).join('');

  renderEmpty();
})();
