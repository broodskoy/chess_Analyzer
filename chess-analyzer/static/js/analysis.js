/**
 * analysis.js
 * Отображение оценки позиции, качества хода, лучшего хода и PV.
 */
(function () {
  'use strict';

  var QUALITY_LABELS = {
    best: 'Лучший ход',
    good: 'Хороший ход',
    inaccuracy: 'Неточность',
    mistake: 'Ошибка',
    blunder: 'Грубая ошибка',
    book: 'Теория'
  };

  function formatEval(entry) {
    if (!entry) return '0.0';
    if (entry.mate !== null && entry.mate !== undefined) {
      if (entry.mate === 0) return '#';
      var m = entry.mate;
      // В контракте mate даём со знаком/направлением: положительное = мат белым, отрицательное = мат чёрным
      var sign = m > 0 ? '+' : '-';
      return 'M' + sign + Math.abs(m);
    }
    var cp = typeof entry.eval_cp === 'number' ? entry.eval_cp : 0;
    var pawns = cp / 100;
    var sign2 = pawns > 0 ? '+' : '';
    return sign2 + pawns.toFixed(1);
  }

  function formatEvalForBar(entry) {
    if (!entry) return '0.0';
    if (entry.mate !== null && entry.mate !== undefined) {
      if (entry.mate === 0) return '#';
      return 'M' + Math.abs(entry.mate);
    }
    var cp = typeof entry.eval_cp === 'number' ? entry.eval_cp : 0;
    var pawns = Math.abs(cp / 100);
    // короткий формат для шкалы
    if (pawns >= 10) return Math.round(pawns).toString();
    return pawns.toFixed(1);
  }

  function evalToWhitePercent(entry) {
    // Процент высоты белой части шкалы (0..100), 50 = равенство.
    if (!entry) return 50;
    if (entry.mate !== null && entry.mate !== undefined) {
      if (entry.mate === 0) {
        // мат уже поставлен: смотрим по оценке/стороне не можем точно, но оставим край
        return 50;
      }
      return entry.mate > 0 ? 100 : 0;
    }
    var cp = typeof entry.eval_cp === 'number' ? entry.eval_cp : 0;
    // Сигмоида для плавного сжатия. 300 cp ~ 85%
    var p = 50 + 50 * (2 / (1 + Math.exp(-0.004 * cp)) - 1);
    return Math.max(3, Math.min(97, p));
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function renderEvalBar(entry) {
    var fill = document.getElementById('evalBarFill');
    var top = document.getElementById('evalBarTop');
    var bottom = document.getElementById('evalBarBottom');
    var bar = document.querySelector('.eval-bar');
    if (!fill || !top || !bottom || !bar) return;

    var pct = evalToWhitePercent(entry);
    fill.style.height = pct + '%';

    var label = formatEvalForBar(entry);
    var cp = entry && typeof entry.eval_cp === 'number' ? entry.eval_cp : 0;
    var mate = entry ? entry.mate : null;
    var whiteWinning = (mate !== null && mate !== undefined) ? (mate > 0) : (cp >= 0);

    // Показываем число на стороне того, у кого перевес (как в Lichess)
    if (whiteWinning) {
      bottom.textContent = label;
      top.textContent = '';
      bar.classList.add('white-adv');
      bar.classList.remove('black-adv');
      bottom.style.color = pct > 88 ? '#5a5a5a' : '#4a4a4a';
    } else {
      top.textContent = label;
      bottom.textContent = '';
      bar.classList.add('black-adv');
      bar.classList.remove('white-adv');
      top.style.color = pct < 12 ? '#d8d8d8' : '#d0d0d0';
    }
  }

  function renderAnalysis(entry, meta, summary) {
    // Заголовок
    var subtitle = document.getElementById('analysisSubtitle');
    if (subtitle) {
      if (!entry) {
        subtitle.textContent = (meta && meta.white && meta.white !== 'Белые')
          ? (meta.white + ' — ' + meta.black)
          : 'Выберите ход для просмотра';
      } else {
        var side = entry.side === 'w' ? 'Белые' : 'Чёрные';
        subtitle.textContent = side + ', ход ' + entry.move_number + (entry.side === 'b' ? '...' : '.');
      }
    }

    // Оценка
    setText('evalScore', formatEval(entry));

    // Качество хода
    var badge = document.getElementById('moveQualityBadge');
    var badgeText = document.getElementById('moveQualityText');
    var quality = entry && entry.tag ? entry.tag : 'none';
    if (badge) badge.setAttribute('data-quality', quality);
    if (badgeText) badgeText.textContent = QUALITY_LABELS[quality] || '—';

    // Детали
    setText('detailMove', entry ? entry.san : '—');
    setText('detailBest', entry && entry.best ? entry.best : '—');

    var pvText = '—';
    if (entry && Array.isArray(entry.pv) && entry.pv.length > 0) {
      pvText = entry.pv.join(' ');
    }
    setText('detailPv', pvText);

    // Сводка
    var wa = summary && typeof summary.white_accuracy === 'number' ? summary.white_accuracy + '%' : '—';
    var ba = summary && typeof summary.black_accuracy === 'number' ? summary.black_accuracy + '%' : '—';
    setText('whiteAccuracy', wa);
    setText('blackAccuracy', ba);

    // Шкала
    renderEvalBar(entry);
  }

  function renderPlayers(meta, entry) {
    var whiteName = document.getElementById('whiteName');
    var blackName = document.getElementById('blackName');
    var whiteSub = document.getElementById('whiteSub');
    var blackSub = document.getElementById('blackSub');
    var whiteAdv = document.getElementById('whiteAdvantage');
    var blackAdv = document.getElementById('blackAdvantage');

    if (whiteName) whiteName.textContent = (meta && meta.white) || 'Белые';
    if (blackName) blackName.textContent = (meta && meta.black) || 'Чёрные';

    var result = (meta && meta.result) || '*';
    var eventText = (meta && meta.event) ? meta.event : '';
    if (whiteSub) whiteSub.textContent = eventText || (result !== '*' ? 'Результат: ' + result : 'Белые');
    if (blackSub) blackSub.textContent = eventText ? (result !== '*' ? 'Результат: ' + result : 'Чёрные') : 'Чёрные';

    // Материальный/оценочный перевес показывать не будем (нет данных), показываем оценку у лидера
    if (whiteAdv) whiteAdv.textContent = '';
    if (blackAdv) blackAdv.textContent = '';
    if (entry) {
      var cp = typeof entry.eval_cp === 'number' ? entry.eval_cp : 0;
      var mate = entry.mate;
      if (mate !== null && mate !== undefined && mate !== 0) {
        if (mate > 0) { if (whiteAdv) whiteAdv.textContent = 'M' + Math.abs(mate); }
        else { if (blackAdv) blackAdv.textContent = 'M' + Math.abs(mate); }
      } else if (Math.abs(cp) >= 100) {
        var v = '+' + (Math.abs(cp) / 100).toFixed(1);
        if (cp > 0) { if (whiteAdv) whiteAdv.textContent = v; }
        else { if (blackAdv) blackAdv.textContent = v; }
      }
    }
  }

  window.AnalysisUI = {
    render: renderAnalysis,
    renderPlayers: renderPlayers,
    formatEval: formatEval
  };
})();
