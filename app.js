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

  var NUMBER_ADVICE = {
    1: '重要决定自己拍板，但拍板前先听一句不同意见',
    2: '先把自己的需求说清楚，再去照顾别人',
    3: '想法先写下来排个顺序，一次推进一件',
    4: '保留你的计划，也给变化留一点弹性',
    5: '新鲜感要有出口，承诺之前先给自己设个期限',
    6: '帮忙之前先分清，这是不是你该扛的责任',
    7: '想清楚之后要说出来，别只在心里打转',
    8: '冲目标的同时也经营关系，赢事也要赢人',
    9: '善良要有边界，先把自己照顾好再成全别人'
  };

  var FLOW_YEAR_MEANINGS = {
    1: {
      word: '开局',
      theme: '九年一轮的头一年，适合起头、定方向，把想了很久的事真正推起来。',
      focus: '主动争取、开始新项目、为自己做决定',
      watch: '别只开局不收尾，也别什么都自己扛、不听劝'
    },
    2: {
      word: '配合',
      theme: '节奏慢下来的一年，重心在关系和合作，很多事要靠耐心磨出来。',
      focus: '谈合作、修复关系、把细节慢慢对齐',
      watch: '别为了怕冲突一直退让，重要的事要说清楚'
    },
    3: {
      word: '表达',
      theme: '人气和表达欲都旺的一年，适合露面、创作、把想法说出来。',
      focus: '社交、创作、学习新东西、拓展圈子',
      watch: '兴趣容易太散，花钱和承诺之前先想一想'
    },
    4: {
      word: '打地基',
      theme: '踏实干活的一年，适合整理秩序、补基本功，把地基打牢。',
      focus: '财务规划、健康习惯、工作流程、长期投入',
      watch: '别把自己绷太紧，也别因为怕变化错过调整的机会'
    },
    5: {
      word: '变化',
      theme: '变动多的一年，环境、方向或节奏都可能换一换，灵活的人占便宜。',
      focus: '尝试新机会、旅行、学习、调整生活方式',
      watch: '大决定别冲动，辞职、借钱、重仓之前留个缓冲'
    },
    6: {
      word: '担当',
      theme: '家庭和责任浮上来的一年，很多事需要你出面扛，也适合把关系安顿好。',
      focus: '陪家人、处理家事、修复关系、承担该承担的',
      watch: '别什么都包揽，付出和边界要一起谈'
    },
    7: {
      word: '沉潜',
      theme: '向内走的一年，适合读书、复盘、想清楚，不必事事往外冲。',
      focus: '学习、体检、独处思考、整理过去几年的账',
      watch: '别钻牛角尖，也别用逃避代替真正的休息'
    },
    8: {
      word: '收成',
      theme: '前面几年的投入开始结算的一年，事业和钱的议题会比较突出。',
      focus: '推进事业、谈钱谈条件、把成果落袋',
      watch: '别贪快，也别把关系都过成输赢'
    },
    9: {
      word: '收尾',
      theme: '一轮的最后一年，适合清理、放下、把旧事做个了结，给下个开局腾地方。',
      focus: '断舍离、结清旧账、做公益、原谅和告别',
      watch: '别纠缠已经结束的事，心软也要有边界'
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
  var jointSummary = $('joint-summary');
  var jointCodeGrid = $('joint-code-grid');
  var jointDetail = $('joint-detail');
  var flowYears = $('flow-years');
  var flowDetail = $('flow-detail');

  var calendar = 'solar';
  var digits = '';
  var result = null;
  var selectedQuick = null;
  var selectedFlowYear = null;
  var selectedJoint = 2;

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

  var JOINT_LABELS = [
    '左下·根基', '右下·底色', '中央·主性格',
    '左侧·过程', '左侧·根基', '左外·21–40岁',
    '上方·过程', '上方·根基', '上外·41–60岁',
    '右侧·过程', '右侧·根基', '右外·61岁后'
  ];

  function renderJointCodes() {
    jointSummary.innerHTML = '';
    jointCodeGrid.innerHTML = '';
    jointDetail.innerHTML = '';
    if (!result) return;

    var counts = {};
    var codeCounts = {};
    result.joints.forEach(function (code) {
      codeCounts[code] = (codeCounts[code] || 0) + 1;
      code.split('').forEach(function (digit) {
        counts[digit] = (counts[digit] || 0) + 1;
      });
    });

    var ranked = Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a] || Number(a) - Number(b);
    });
    var top = ranked.slice(0, 2);
    var repeated = Object.keys(codeCounts).filter(function (code) {
      return codeCounts[code] > 1;
    });

    var summaryText = '12 组联合码里，出现最多的是 ' +
      top.map(function (digit) {
        return digit + ' 号（' + meaning(Number(digit)).word + '，' + counts[digit] + ' 次）';
      }).join('和 ') +
      '，这是你性格里最突出的优势底色：' +
      top.map(function (digit) { return meaning(Number(digit)).trait; }).join('；') + '。';
    if (repeated.length) {
      summaryText += '联合码 ' + repeated.join('、') +
        ' 重复出现，这几组特质会被放大，是你身上最容易被别人记住的地方。';
    }
    jointSummary.textContent = summaryText;

    result.joints.forEach(function (code, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'joint-code-button' + (index === selectedJoint ? ' selected' : '');
      button.setAttribute('aria-pressed', String(index === selectedJoint));
      button.setAttribute('aria-label', '联合码' + code + '，' + JOINT_LABELS[index]);

      var value = document.createElement('span');
      value.className = 'joint-code-value';
      value.textContent = code;

      var label = document.createElement('span');
      label.className = 'joint-code-label';
      label.textContent = JOINT_LABELS[index];

      button.appendChild(value);
      button.appendChild(label);
      button.addEventListener('click', function () {
        selectedJoint = index;
        renderJointCodes();
      });
      jointCodeGrid.appendChild(button);
    });

    var code = result.joints[selectedJoint];
    var a = Number(code[0]);
    var b = Number(code[1]);
    var c = Number(code[2]);
    var elements = window.LifeNumber.numberElements;

    var side = document.createElement('div');
    side.className = 'reading-side';

    var valueElement = document.createElement('div');
    valueElement.className = 'reading-value';
    valueElement.textContent = code;

    var labelElement = document.createElement('div');
    labelElement.className = 'reading-label';
    labelElement.textContent = JOINT_LABELS[selectedJoint];

    side.appendChild(valueElement);
    side.appendChild(labelElement);

    var textElement = document.createElement('div');
    textElement.className = 'flow-text';

    var strength = document.createElement('p');
    var strengthStrong = document.createElement('strong');
    strengthStrong.textContent = '优势：';
    strength.appendChild(strengthStrong);
    strength.appendChild(document.createTextNode(
      (a === b
        ? '两个 ' + a + ' 号（' + meaning(a).word + '）叠在一起，这份特质加倍，'
        : a + ' 号的“' + meaning(a).word + '”加上 ' + b + ' 号的“' + meaning(b).word + '”，') +
      '最后落在 ' + c + ' 号的“' + meaning(c).word + '”上：' + meaning(c).trait + '。' +
      (c === result.O ? '这组直接指向你的主性格，是核心优势。' : '') +
      (codeCounts[code] > 1 ? '这组联合码在三角形里出现 ' + codeCounts[code] + ' 次，会被放大。' : '')
    ));

    var elementLine = document.createElement('p');
    elementLine.textContent = '五行上是' + elements[a] + '、' + elements[b] +
      '合成' + elements[c] + '，做事时顺着“' + meaning(c).word + '”的劲走最省力。';

    var watch = document.createElement('p');
    var watchStrong = document.createElement('strong');
    watchStrong.textContent = '留意：';
    watch.appendChild(watchStrong);
    watch.appendChild(document.createTextNode(
      meaning(c).shadow + '。建议：' + NUMBER_ADVICE[c] + '。'));

    textElement.appendChild(strength);
    textElement.appendChild(elementLine);
    textElement.appendChild(watch);

    jointDetail.appendChild(side);
    jointDetail.appendChild(textElement);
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
      ' ' + item.trait + '。过了头就是：' + item.shadow +
      '。建议：' + NUMBER_ADVICE[selectedQuick] + '。'
    ));
  }

  function flowRelationText(mainNumber, flowNumber) {
    var relation = window.LifeNumber.flowRelation(mainNumber, flowNumber);
    var main = meaning(mainNumber);
    var flow = FLOW_YEAR_MEANINGS[flowNumber];
    var opening = '你是 ' + mainNumber + ' 号主性格（' + main.word + '，属' +
      relation.mainElement + '），' + selectedFlowYearText(flowNumber, flow) +
      '（属' + relation.flowElement + '）。';

    switch (relation.type) {
      case 'same-number':
        return opening + '流年和主性格同号，本性会被放大：' + main.trait +
          '，这一年顺着自己的性子走反而顺；但短板也会更明显，要留意' + main.shadow + '。';
      case 'same-element':
        return opening + '两个数字同属' + relation.mainElement +
          '，是同频的一年，流年的主题和你的性子合得来，做事比较顺，也容易遇到合拍的人。';
      case 'flow-generates-main':
        return opening + '流年' + relation.flowElement + '生你的' + relation.mainElement +
          '，外部环境在滋养你，容易有人帮、有机会找上门。这一年适合顺势借力，别什么都自己扛。';
      case 'main-generates-flow':
        return opening + '你的' + relation.mainElement + '生流年' + relation.flowElement +
          '，这一年多半是你在付出和耕耘，回报来得慢一点。适合播种打基础，但要留力气，别把自己透支。';
      case 'flow-controls-main':
        return opening + '流年' + relation.flowElement + '克你的' + relation.mainElement +
          '，这一年压力感会比较明显，外面的规则和变化会推着你走。稳住节奏，重要决定留个缓冲，磨过去就是成长。';
      default:
        return opening + '你的' + relation.mainElement + '克流年' + relation.flowElement +
          '，局面比较能由你掌控，适合主动推进、谈条件。只是别太强势，给身边的人留一点空间。';
    }
  }

  function selectedFlowYearText(flowNumber, flow) {
    return '走 ' + flowNumber + ' 号流年（' + flow.word + '）';
  }

  function renderFlow() {
    flowYears.innerHTML = '';
    flowDetail.innerHTML = '';
    if (!result) return;

    var currentFlowYear = window.LifeNumber.flowYearForDate(todayString());
    if (!selectedFlowYear) selectedFlowYear = currentFlowYear;

    var years = window.LifeNumber.personalYears(result.date, currentFlowYear, 5);
    var selected = null;

    years.forEach(function (item) {
      if (item.year === selectedFlowYear) selected = item;

      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'flow-year-button' +
        (item.year === selectedFlowYear ? ' selected' : '');
      button.setAttribute('aria-pressed', String(item.year === selectedFlowYear));
      button.setAttribute('aria-label',
        item.year + '年，流年数' + item.number +
        (item.year === currentFlowYear ? '，当前流年' : ''));

      var yearLabel = document.createElement('span');
      yearLabel.className = 'flow-year-label';
      yearLabel.textContent = item.year === currentFlowYear ? item.year + ' 当前' : item.year;

      var numberLabel = document.createElement('span');
      numberLabel.className = 'flow-year-number';
      numberLabel.textContent = '流年 ' + item.number;

      button.appendChild(yearLabel);
      button.appendChild(numberLabel);
      button.addEventListener('click', function () {
        selectedFlowYear = item.year;
        renderFlow();
      });
      flowYears.appendChild(button);
    });

    if (!selected) selected = years[0];
    var item = FLOW_YEAR_MEANINGS[selected.number];

    var side = document.createElement('div');
    side.className = 'reading-side';

    var valueElement = document.createElement('div');
    valueElement.className = 'reading-value';
    valueElement.textContent = selected.number;

    var labelElement = document.createElement('div');
    labelElement.className = 'reading-label';
    labelElement.textContent = selected.year + ' · ' + item.word;

    side.appendChild(valueElement);
    side.appendChild(labelElement);

    var textElement = document.createElement('div');
    textElement.className = 'flow-text';

    var theme = document.createElement('p');
    theme.textContent = item.theme;

    var focus = document.createElement('p');
    var focusStrong = document.createElement('strong');
    focusStrong.textContent = '适合：';
    focus.appendChild(focusStrong);
    focus.appendChild(document.createTextNode(item.focus + '。'));

    var watch = document.createElement('p');
    var watchStrong = document.createElement('strong');
    watchStrong.textContent = '留意：';
    watch.appendChild(watchStrong);
    watch.appendChild(document.createTextNode(item.watch + '。'));

    var formula = document.createElement('p');
    formula.className = 'flow-formula';
    formula.textContent = '运势期：' + selected.periodStart.replace(/-/g, '/') +
      ' 至 ' + selected.periodEnd.replace(/-/g, '/') +
      '（每年 10 月 1 日换流年）。算法：出生月归约 ' + selected.monthPart +
      ' + 出生日归约 ' + selected.dayPart +
      ' + ' + selected.year + ' 年归约 ' + selected.yearPart +
      '，再归约得 ' + selected.number + '。';

    var relation = document.createElement('p');
    var relationStrong = document.createElement('strong');
    relationStrong.textContent = '配合你的主性格：';
    relation.appendChild(relationStrong);
    relation.appendChild(document.createTextNode(
      flowRelationText(result.O, selected.number)));

    textElement.appendChild(theme);
    textElement.appendChild(relation);
    textElement.appendChild(focus);
    textElement.appendChild(watch);
    textElement.appendChild(formula);

    flowDetail.appendChild(side);
    flowDetail.appendChild(textElement);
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

    renderFlow();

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
      '。要留意的是，' + main.shadow + '。建议：' + NUMBER_ADVICE[result.O] + '。'));
    readingList.appendChild(readingRow(result.inner, '内心',
      '没人看见的时候，你其实是“' + inner.word + '”那一面：' + inner.trait +
      '。这一面不用藏，给它留一点自己的时间和空间。'));
    readingList.appendChild(readingRow(result.outerHeart, '外心',
      '你在外人面前的样子偏“' + outer.word + '”：' + outer.trait +
      '。人前这样没问题，累的时候记得切回真实的自己。'));
    readingList.appendChild(readingRow(result.subconscious, '潜意识',
      '遇到事的第一反应带着“' + subconscious.word + '”：' + subconscious.trait +
      '。第一反应不一定是对的，重要决定先停三秒再行动。'));
    readingList.appendChild(readingRow(result.late, '晚年',
      '后半程的底色是' + result.late + '，' + lateWords +
      '这几样会越来越明显，日子过得顺不顺，多半看能不能把它们用在正地方。'));

    renderJointCodes();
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
    selectedFlowYear = null;
    selectedJoint = 2;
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
    selectedFlowYear = null;
    selectedJoint = 2;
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
