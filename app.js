(function () {
  'use strict';

  var tg = window.Telegram && window.Telegram.WebApp;
  if (tg) {
    try {
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor('#101a30');
      if (tg.setBackgroundColor) tg.setBackgroundColor('#101a30');
    } catch (error) {
      // 普通浏览器打开时忽略 Telegram 适配。
    }
  }

  var MEANINGS = {
    1: {
      word: '独立',
      trait: '习惯自己拿主意，不爱等别人安排，认准了就往前走',
      shadow: '不太听得进劝，什么都自己扛',
      missing: '容易没主意，关键时刻总想找个人替自己决定'
    },
    2: {
      word: '配合',
      trait: '在意关系，懂得体谅人，合作的时候让人舒服',
      shadow: '怕冲突，容易犹豫，把自己的想法往后放',
      missing: '不太会照顾别人的感受，说话容易直来直去'
    },
    3: {
      word: '表达',
      trait: '想法多、嘴巴快，喜欢热闹，也有点子',
      shadow: '兴趣来得快去得也快，容易三分钟热度',
      missing: '心里有话说不出口，情绪容易闷在里面'
    },
    4: {
      word: '稳定',
      trait: '做事有条理，讲规矩，答应的事会落地',
      shadow: '怕变化，认死理，变通起来慢',
      missing: '不太爱被规矩绑，计划常常做到一半就散了'
    },
    5: {
      word: '自由',
      trait: '好奇心重，爱新鲜，适应新环境很快',
      shadow: '坐不住，耐心少，容易半途换方向',
      missing: '对新事物有点抗拒，习惯待在熟悉的范围里'
    },
    6: {
      word: '责任',
      trait: '顾家、靠得住，愿意为身边的人操心',
      shadow: '管得太多，操心过头，反而把自己累着',
      missing: '不太爱承担，遇到要负责的事容易往后躲'
    },
    7: {
      word: '探索',
      trait: '爱琢磨，凡事想弄个明白，不轻易下结论',
      shadow: '想得太多说得太少，容易跟人有距离感',
      missing: '不太爱深究，事情差不多就过去了'
    },
    8: {
      word: '目标',
      trait: '要结果，有野心，扛得住压力',
      shadow: '太用力，容易把关系也当成输赢',
      missing: '对钱和成就没什么执念，容易满足于现状'
    },
    9: {
      word: '大气',
      trait: '看得开，愿意成全别人，心里装得下事',
      shadow: '容易心软没边界，帮人帮到委屈自己',
      missing: '不太容易放下，旧事容易在心里留很久'
    }
  };

  function $(id) { return document.getElementById(id); }
  function meaning(n) { return MEANINGS[n] || MEANINGS[1]; }

  var input = $('birth-input');
  var birthLabel = $('birth-label');
  var clearButton = $('clear-btn');
  var solarTab = $('cal-solar');
  var lunarTab = $('cal-lunar');
  var solarHelp = $('solar-help');
  var lunarHelp = $('lunar-help');
  var datePicker = $('date-picker');
  var dateButtonText = $('date-button-text');
  var leapCheck = $('leap-check');
  var errorBox = $('error');
  var goButton = $('go-btn');
  var chartWrap = $('chart-wrap');
  var chart = $('chart');
  var chartResult = $('chart-result');
  var chartDate = $('chart-date');
  var jointGrid = $('joint-grid');
  var readings = $('readings');
  var readingList = $('reading-list');
  var missingContent = $('missing-content');
  var quickGrid = $('quick-grid');
  var quickDetail = $('quick-detail');

  var calendar = 'solar';
  var digits = '';
  var result = null;
  var selectedQuick = null;

  function formatDigits(value) {
    if (value.length <= 4) return value;
    if (value.length <= 6) return value.slice(0, 4) + '-' + value.slice(4);
    return value.slice(0, 4) + '-' + value.slice(4, 6) + '-' + value.slice(6);
  }

  function setError(message) {
    errorBox.textContent = message || '';
    errorBox.hidden = !message;
  }

  function updateInput() {
    input.value = formatDigits(digits);
    clearButton.hidden = digits.length === 0;

    if (digits.length === 8) {
      var year = digits.slice(0, 4);
      var month = Number(digits.slice(4, 6));
      var day = Number(digits.slice(6, 8));
      dateButtonText.textContent = year + '年' + month + '月' + day + '日';
      datePicker.value = digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6, 8);
    } else {
      dateButtonText.textContent = '选日期';
      datePicker.value = '';
    }
  }

  function setDigits(next) {
    digits = String(next || '').replace(/\D/g, '').slice(0, 8);
    setError('');
    updateInput();
  }

  function setCalendar(next) {
    calendar = next;
    var solar = next === 'solar';
    solarTab.classList.toggle('selected', solar);
    lunarTab.classList.toggle('selected', !solar);
    solarTab.setAttribute('aria-selected', String(solar));
    lunarTab.setAttribute('aria-selected', String(!solar));
    solarHelp.hidden = !solar;
    lunarHelp.hidden = solar;
    birthLabel.textContent = solar ? '公历生日，8位数字' : '农历生日，8位数字';
  }

  function setText(id, value) {
    $(id).textContent = value;
  }

  function renderJoints(values) {
    jointGrid.innerHTML = '';
    values.forEach(function (value) {
      var span = document.createElement('span');
      span.textContent = value;
      if (!result) span.className = 'empty-value';
      jointGrid.appendChild(span);
    });
  }

  function renderSummary() {
    var values = result ? [
      ['value-inner', result.inner],
      ['value-outer', result.outerHeart],
      ['value-subconscious', result.subconscious],
      ['value-late', result.late]
    ] : [
      ['value-inner', '--'],
      ['value-outer', '--'],
      ['value-subconscious', '--'],
      ['value-late', '--']
    ];

    values.forEach(function (item) {
      var element = $(item[0]);
      element.textContent = item[1];
      element.classList.toggle('empty-value', !result);
    });

    renderJoints(result ? result.joints : Array(12).fill('--'));
  }

  function renderChart() {
    if (!result) {
      chart.setAttribute('viewBox', '0 66 360 266');
      chart.setAttribute('aria-label', '还没有输入生日，三角形是空的');
      chartResult.hidden = true;
      chartDate.hidden = true;
      chartDate.textContent = '';
      return;
    }

    chart.setAttribute('viewBox', '0 0 360 332');
    chart.setAttribute('aria-label',
      '生命数字三角形，主性格' + result.O + '，底排' + result.bottom.join('、'));
    chartResult.hidden = false;

    setText('outer-u', result.u);
    setText('outer-s', result.s);
    setText('outer-t', result.t);
    setText('outer-r', result.r);
    setText('outer-p', result.p);
    setText('outer-q', result.q);
    setText('outer-v', result.v);
    setText('outer-w', result.w);
    setText('outer-x', result.x);

    setText('num-o', result.O);
    setText('num-m', result.M);
    setText('num-n', result.N);
    setText('num-i', result.I);
    setText('num-j', result.J);
    setText('num-k', result.K);
    setText('num-l', result.L);

    setText('raw-day', result.raw.day);
    setText('raw-month', result.raw.month);
    setText('raw-year-head', result.raw.yearHead);
    setText('raw-year-tail', result.raw.yearTail);
  }

  function ageHtml(range, place, group, sum) {
    return range + '看' + place + '一组 <span class="song-number">' + group +
      '</span>，' + (range === '21–40 岁'
        ? '多半落在工作和朋友上'
        : range === '41–60 岁'
          ? '是事业和家庭一起扛的阶段'
          : '重心回到家里') +
      '，带“' + meaning(sum).word + '”的性子。';
  }

  function readingRow(value, label, text) {
    var row = document.createElement('div');
    row.className = 'reading-row';

    var side = document.createElement('div');
    side.className = 'reading-side';

    var valueElement = document.createElement('div');
    valueElement.className = 'reading-value';
    valueElement.textContent = value;

    var labelElement = document.createElement('div');
    labelElement.className = 'reading-label';
    labelElement.textContent = label;

    var textElement = document.createElement('p');
    textElement.className = 'reading-text';
    textElement.textContent = text;

    side.appendChild(valueElement);
    side.appendChild(labelElement);
    row.appendChild(side);
    row.appendChild(textElement);
    return row;
  }

  function renderMissing() {
    missingContent.innerHTML = '';

    if (result.missing.length === 0) {
      var none = document.createElement('p');
      none.className = 'missing-none';
      none.textContent = '三角形里 1 到 9 都有，不缺数。性子比较齐全，什么场合都能接得住。';
      missingContent.appendChild(none);
      return;
    }

    var intro = document.createElement('p');
    intro.className = 'missing-intro';
    intro.appendChild(document.createTextNode('三角形里没出现的数字：'));
    result.missing.forEach(function (n, index) {
      if (index > 0) intro.appendChild(document.createTextNode('、'));
      var span = document.createElement('span');
      span.className = 'missing-number';
      span.textContent = n;
      intro.appendChild(span);
    });
    missingContent.appendChild(intro);

    var list = document.createElement('ul');
    list.className = 'missing-list';
    result.missing.forEach(function (n) {
      var item = document.createElement('li');
      item.className = 'missing-item';
      var strong = document.createElement('strong');
      strong.textContent = '缺' + n;
      item.appendChild(strong);
      item.appendChild(document.createTextNode(' ' + meaning(n).missing + '。'));
      list.appendChild(item);
    });
    missingContent.appendChild(list);

    var note = document.createElement('p');
    note.className = 'missing-note';
    note.textContent = '不是坏事，知道自己短在哪，补起来就有方向。';
    missingContent.appendChild(note);
  }

  function renderQuick() {
    quickGrid.innerHTML = '';
    for (var n = 1; n <= 9; n += 1) {
      (function (number) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'quick-button' + (selectedQuick === number ? ' selected' : '');
        button.textContent = number;
        button.setAttribute('aria-label', '看数字' + number + '的意思');
        button.setAttribute('aria-pressed', String(selectedQuick === number));
        button.addEventListener('click', function () {
          selectedQuick = number;
          renderQuick();
        });
        quickGrid.appendChild(button);
      })(n);
    }

    var item = meaning(selectedQuick);
    quickDetail.innerHTML = '';
    var strong = document.createElement('strong');
    strong.textContent = selectedQuick + ' · ' + item.word;
    quickDetail.appendChild(strong);
    quickDetail.appendChild(document.createTextNode(
      ' ' + item.trait + '。过了头就是：' + item.shadow + '。'
    ));
  }

  function renderReadings() {
    if (!result) {
      readings.hidden = true;
      return;
    }

    readings.hidden = false;
    $('age-left').innerHTML = ageHtml(
      '21–40 岁', '左边', '' + result.p + result.q + result.r, result.r);
    $('age-top').innerHTML = ageHtml(
      '41–60 岁', '上边', '' + result.s + result.t + result.u, result.u);
    $('age-right').innerHTML = ageHtml(
      '61 岁后', '右边', '' + result.v + result.w + result.x, result.x);

    var main = meaning(result.O);
    var inner = meaning(result.inner);
    var outer = meaning(result.outerHeart);
    var subconscious = meaning(result.subconscious);
    var lateWords = result.late.split('').map(function (digit) {
      return '“' + meaning(Number(digit)).word + '”';
    }).join('、');

    readingList.innerHTML = '';
    readingList.appendChild(readingRow(result.O, '主性格',
      '别人最先看到的你，带着“' + main.word + '”的劲：' + main.trait +
      '。要留意的是，' + main.shadow + '。'));
    readingList.appendChild(readingRow(result.inner, '内心',
      '没人看见的时候，你其实是“' + inner.word + '”那一面：' + inner.trait + '。'));
    readingList.appendChild(readingRow(result.outerHeart, '外心',
      '你在外人面前的样子偏“' + outer.word + '”：' + outer.trait + '。'));
    readingList.appendChild(readingRow(result.subconscious, '潜意识',
      '遇到事的第一反应带着“' + subconscious.word + '”：' + subconscious.trait + '。'));
    readingList.appendChild(readingRow(result.late, '晚年',
      '后半程的底色是' + result.late + '，' + lateWords +
      '这几样会越来越明显，日子过得顺不顺，多半看能不能把它们用在正地方。'));

    renderMissing();
    renderQuick();
  }

  function renderAll() {
    renderChart();
    renderSummary();
    renderReadings();
  }

  function clearAll() {
    digits = '';
    result = null;
    selectedQuick = null;
    setError('');
    updateInput();
    renderAll();
  }

  function todayString() {
    var now = new Date();
    return now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0');
  }

  function calculate() {
    if (digits.length !== 8) {
      setError('还没填完，要 8 位数字，比如 19931010');
      return;
    }

    var year = Number(digits.slice(0, 4));
    var month = Number(digits.slice(4, 6));
    var day = Number(digits.slice(6, 8));
    var inputDate = digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6, 8);

    if (year < 1900 || year > 2100) {
      setError('年份看着不对，检查一下');
      return;
    }
    if (month < 1 || month > 12) {
      setError('月份要在 1 到 12 之间');
      return;
    }
    if (day < 1 || day > 31) {
      setError('日子要在 1 到 31 之间');
      return;
    }

    var birthDate;
    var dateText;

    if (calendar === 'solar') {
      if (!window.LifeNumber.isValidSolarDate(year, month, day)) {
        setError('这一天在日历上不存在，检查一下');
        return;
      }
      birthDate = inputDate;
      var lunarText = window.LifeNumber.solarToLunarText(birthDate);
      dateText = '公历 ' + birthDate + (lunarText ? '，农历' + lunarText : '');
    } else {
      birthDate = window.LifeNumber.lunarToSolar(year, month, day, leapCheck.checked);
      if (!birthDate) {
        setError(leapCheck.checked
          ? '这一年没有这个闰月，或者日子不对'
          : '农历里没有这一天，检查一下');
        return;
      }
      dateText = '按农历 ' + inputDate + (leapCheck.checked ? '（闰月）' : '') +
        ' 输入，换算成公历 ' + birthDate + ' 来算';
    }

    if (birthDate > todayString()) {
      setError('生日不能是还没到的日子');
      return;
    }

    setError('');
    result = window.LifeNumber.compute(birthDate);
    selectedQuick = result.O;
    renderAll();
    chartDate.textContent = dateText;
    chartDate.hidden = false;

    window.requestAnimationFrame(function () {
      var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      chartWrap.scrollIntoView({
        block: 'start',
        behavior: reduced ? 'auto' : 'smooth'
      });
    });
  }

  input.addEventListener('input', function () {
    setDigits(input.value);
  });

  clearButton.addEventListener('click', clearAll);
  solarTab.addEventListener('click', function () { setCalendar('solar'); });
  lunarTab.addEventListener('click', function () { setCalendar('lunar'); });

  datePicker.addEventListener('change', function () {
    if (datePicker.value) setDigits(datePicker.value);
  });

  goButton.addEventListener('click', calculate);

  updateInput();
  renderAll();
})();
