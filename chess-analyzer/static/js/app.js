/**
 * app.js
 * Связка UI: доска, анализ, список ходов, ввод PGN.
 * Логика разбора партии остаётся на бэкенде (app/analyzer.py).
 * Здесь только интерфейс + запрос к API + демо-данные.
 */
(function () {
  'use strict';

  var state = window.AppState.state;

  // ---------- Утилиты ----------
  function $(id) { return document.getElementById(id); }

  function setStatus(kind, text) {
    var pill = $('statusPill');
    var dot = $('statusDot');
    var label = $('statusText');
    if (pill) pill.setAttribute('data-status', kind || '');
    if (label) label.textContent = text || '';
    // dot цвет управляется CSS по data-status
  }

  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  // ---------- Рендер ----------
  function getMoveByPly(ply) {
    if (ply <= 0) return null;
    return state.analysis[ply - 1] || null;
  }

  function renderAll(opts) {
    opts = opts || {};
    var entry = getMoveByPly(state.currentPly);
    var meta = state.meta;
    var summary = state.summary;

    // Игроки
    window.AnalysisUI.renderPlayers(meta, entry);

    // Анализ
    window.AnalysisUI.render(entry, meta, summary);

    // Ходы
    window.MovesUI.setActivePly(state.currentPly);
    if (opts.scrollMoves) window.MovesUI.scrollActiveIntoView();

    // Индикатор хода
    updatePlyIndicator(entry);

    // Кнопки
    updateNavButtons();
  }

  function updatePlyIndicator(entry) {
    var el = $('plyIndicator');
    if (!el) return;
    if (!entry) {
      el.textContent = 'Начальная позиция';
      return;
    }
    var prefix = entry.side === 'b' ? (entry.move_number + '... ') : (entry.move_number + '. ');
    el.textContent = prefix + entry.san;
  }

  function updateNavButtons() {
    var total = state.analysis.length;
    var atStart = state.currentPly <= 0;
    var atEnd = state.currentPly >= total;

    setDisabled('btnFirst', atStart);
    setDisabled('btnPrev', atStart);
    setDisabled('btnNext', atEnd);
    setDisabled('btnLast', atEnd);

    var playIcon = $('playIcon');
    if (playIcon) {
      if (state.isPlaying) {
        playIcon.innerHTML = '<path d="M8 7h2.5v10H8V7zm5.5 0H16v10h-2.5V7z" fill="currentColor"/>';
      } else {
        playIcon.innerHTML = '<path d="M8 6.5v11l9-5.5L8 6.5z" fill="currentColor"/>';
      }
    }
  }

  function setDisabled(id, disabled) {
    var el = $(id);
    if (el) el.disabled = !!disabled;
  }

  // ---------- Навигация по ходам ----------
  function stopAutoplay() {
    state.isPlaying = false;
    if (state.playTimer) {
      clearTimeout(state.playTimer);
      state.playTimer = null;
    }
    updateNavButtons();
  }

  function goToPly(targetPly, opts) {
    opts = opts || {};
    var total = state.analysis.length;
    targetPly = clamp(targetPly, 0, total);
    if (targetPly === state.currentPly && !opts.force) return Promise.resolve();

    var prevPly = state.currentPly;
    var prevFen = window.AppState.getCurrentFen();
    state.currentPly = targetPly;
    var nextFen = window.AppState.getCurrentFen();

    var shouldAnimate = opts.animate !== false && Math.abs(targetPly - prevPly) === 1;

    var p;
    if (shouldAnimate) {
      p = window.BoardUI.animateTransition(prevFen, nextFen, state.orientation, false);
    } else {
      // При прыжке через несколько ходов анимацию не делаем (так понятнее)
      window.BoardUI.setPositionFen(nextFen);
      // Подсветим последний ход
      var entry = getMoveByPly(targetPly);
      if (entry) {
        var diff = computeLastMoveSquares(prevPly, targetPly);
        if (diff) window.BoardUI.highlightMove(diff.from, diff.to);
        else window.BoardUI.clearHighlights();
      } else {
        window.BoardUI.clearHighlights();
      }
      p = Promise.resolve();
    }

    renderAll({ scrollMoves: !!opts.scrollMoves });
    return p;
  }

  function computeLastMoveSquares(prevPly, targetPly) {
    // Пытаемся вычислить from/to по разнице FEN для подсветки при прыжках
    if (targetPly <= 0) return null;
    var prevFen = (targetPly === 1) ? window.MockData.START_FEN : (state.analysis[targetPly - 2] ? state.analysis[targetPly - 2].fen : window.MockData.START_FEN);
    var nextFen = state.analysis[targetPly - 1] ? state.analysis[targetPly - 1].fen : null;
    if (!nextFen) return null;
    var prevMap = window.BoardUI.parseFenBoard(prevFen);
    var nextMap = window.BoardUI.parseFenBoard(nextFen);
    // простой поиск: клетка откуда исчезла фигура стороны, которая ходила, и куда появилась
    var entry = state.analysis[targetPly - 1];
    var side = entry ? entry.side : null;
    var movedFrom = null;
    var movedTo = null;
    var keys = {};
    Object.keys(prevMap).forEach(function (k) { keys[k] = true; });
    Object.keys(nextMap).forEach(function (k) { keys[k] = true; });
    Object.keys(keys).forEach(function (sq) {
      var p = prevMap[sq] || null;
      var n = nextMap[sq] || null;
      if (p === n) return;
      if (n && (!p || p !== n)) {
        // фигура появилась/заменилась
        if (!side || n[0] === side) movedTo = sq;
      }
      if (p && (!n || p !== n)) {
        if (!side || p[0] === side) movedFrom = sq;
      }
    });
    if (movedFrom && movedTo) return { from: movedFrom, to: movedTo };
    return null;
  }

  function step(delta) {
    stopAutoplay();
    return goToPly(state.currentPly + delta, { animate: true, scrollMoves: true });
  }

  function goFirst() { stopAutoplay(); return goToPly(0, { animate: false, scrollMoves: true }); }
  function goLast() { stopAutoplay(); return goToPly(state.analysis.length, { animate: false, scrollMoves: true }); }

  function togglePlay() {
    if (state.isPlaying) {
      stopAutoplay();
      return;
    }
    if (state.analysis.length === 0) return;
    // Если в конце — начнём сначала
    if (state.currentPly >= state.analysis.length) {
      state.currentPly = 0;
      window.BoardUI.setPositionFen(window.MockData.START_FEN);
      window.BoardUI.clearHighlights();
      renderAll({ scrollMoves: true });
    }
    state.isPlaying = true;
    updateNavButtons();
    scheduleAutoplayStep();
  }

  function scheduleAutoplayStep() {
    if (!state.isPlaying) return;
    if (state.currentPly >= state.analysis.length) {
      stopAutoplay();
      return;
    }
    state.playTimer = setTimeout(function () {
      if (!state.isPlaying) return;
      goToPly(state.currentPly + 1, { animate: true, scrollMoves: true }).then(function () {
        if (!state.isPlaying) return;
        if (state.currentPly >= state.analysis.length) {
          stopAutoplay();
          return;
        }
        scheduleAutoplayStep();
      });
    }, 750);
  }

  // ---------- Загрузка / анализ ----------
  function loadExample() {
    var input = $('pgnInput');
    if (input) input.value = window.MockData.EXAMPLE_PGN;

    // Загружаем готовый демо-разбор (мок), чтобы интерфейс сразу был живым.
    window.AppState.loadResult(window.MockData.MOCK_ANALYSIS_RESULT, 'mock');
    window.MovesUI.build(state.analysis);
    state.currentPly = 0;
    window.BoardUI.setPositionFen(window.MockData.START_FEN);
    window.BoardUI.clearHighlights();
    renderAll({ scrollMoves: false });
    setStatus('ready', 'Демо-разбор загружен');
  }

  function extractGameText() {
    var input = $('pgnInput');
    return input ? input.value.trim() : '';
  }

  async function analyzeCurrentPgn() {
    var pgn = extractGameText();
    if (!pgn) {
      setStatus('error', 'Вставьте PGN или ходы партии');
      var input = $('pgnInput');
      if (input) input.focus();
      return;
    }

    stopAutoplay();
    state.isLoading = true;
    setStatus('loading', 'Анализируем партию...');
    var btn = $('btnAnalyze');
    if (btn) { btn.disabled = true; btn.textContent = 'Анализ...'; }

    try {
      var result = await requestAnalysis(pgn);
      window.AppState.loadResult(result, 'api');
      window.MovesUI.build(state.analysis);
      state.currentPly = 0;
      window.BoardUI.setPositionFen(window.MockData.START_FEN);
      window.BoardUI.clearHighlights();
      renderAll();
      setStatus('ready', 'Анализ готов');
    } catch (err) {
      console.warn('Ошибка анализа:', err);

      // Дружелюбный fallback для демо: если бэкенд не запущен, показываем мок.
      var isNetwork = (err && (err.name === 'TypeError' || /Failed to fetch|NetworkError|fetch/i.test(String(err.message || err))));
      if (isNetwork) {
        window.AppState.loadResult(window.MockData.MOCK_ANALYSIS_RESULT, 'mock');
        window.MovesUI.build(state.analysis);
        state.currentPly = 0;
        window.BoardUI.setPositionFen(window.MockData.START_FEN);
        window.BoardUI.clearHighlights();
        renderAll();
        setStatus('ready', 'Демо-режим: бэкенд недоступен');
        showInlineHint('Сервер анализа не ответил. Показан демо-разбор. Когда бэкенд будет запущен, кнопка «Анализировать» отправит PGN на /analyze.');
      } else {
        setStatus('error', 'Не удалось разобрать партию');
        showInlineHint('Ошибка: ' + (err && err.message ? err.message : 'неизвестная ошибка'));
      }
    } finally {
      state.isLoading = false;
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12l4 4 10-9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg> Анализировать';
      }
    }
  }

  async function requestAnalysis(pgn) {
    // Контракт запроса можно подстроить под ваш app/main.py.
    // По умолчанию отправляем JSON: { pgn: "..." } на POST /analyze.
    var response = await fetch('/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ pgn: pgn })
    });

    if (!response.ok) {
      var text = '';
      try { text = await response.text(); } catch (e) { /* ignore */ }
      throw new Error('Сервер вернул ' + response.status + (text ? ': ' + text.slice(0, 120) : ''));
    }

    var data = await response.json();
    return normalizeResult(data);
  }

  function normalizeResult(data) {
    // Поддержка нескольких возможных форматов ответа бэкенда.
    if (!data) throw new Error('Пустой ответ сервера');

    // Формат 1: { meta, summary, analysis: [...] } — как в нашем мокe
    if (Array.isArray(data.analysis)) {
      return {
        meta: data.meta || {},
        summary: data.summary || {},
        analysis: data.analysis
      };
    }

    // Формат 2: { moves: [...] } или просто массив ходов
    var moves = Array.isArray(data.moves) ? data.moves : (Array.isArray(data) ? data : null);
    if (moves) {
      return {
        meta: data.meta || {},
        summary: data.summary || {},
        analysis: moves
      };
    }

    // Формат 3: { result: { ... } }
    if (data.result && Array.isArray(data.result.analysis)) {
      return data.result;
    }

    throw new Error('Неожиданный формат ответа от /analyze');
  }

  function showInlineHint(message) {
    var hint = $('pgnHint');
    if (!hint) return;
    var span = hint.querySelector('span');
    if (span) span.textContent = message;
  }

  // ---------- События ----------
  function bindEvents() {
    $('btnFirst').addEventListener('click', goFirst);
    $('btnPrev').addEventListener('click', function () { step(-1); });
    $('btnNext').addEventListener('click', function () { step(1); });
    $('btnLast').addEventListener('click', goLast);
    $('btnPlay').addEventListener('click', togglePlay);

    $('btnFlip').addEventListener('click', function () {
      state.orientation = state.orientation === 'w' ? 'b' : 'w';
      window.BoardUI.buildBoard(state.orientation);
      window.BoardUI.setPositionFen(window.AppState.getCurrentFen());
      // восстановим подсветку текущего хода
      var targetPly = state.currentPly;
      if (targetPly > 0) {
        var diff = computeLastMoveSquares(targetPly - 1, targetPly);
        if (diff) window.BoardUI.highlightMove(diff.from, diff.to);
      }
    });

    $('btnLoadExample').addEventListener('click', loadExample);
    $('btnAnalyze').addEventListener('click', analyzeCurrentPgn);

    $('btnOpenPgn').addEventListener('click', function () {
      var panel = $('pgnCard');
      var input = $('pgnInput');
      if (panel) panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (input) input.focus();
    });

    // Клик по ходу в списке (делегирование)
    $('movesList').addEventListener('click', function (e) {
      var btn = e.target.closest('.move-cell[data-ply]');
      if (!btn) return;
      var ply = parseInt(btn.dataset.ply, 10);
      if (isNaN(ply)) return;
      stopAutoplay();
      goToPly(ply, { animate: Math.abs(ply - state.currentPly) === 1, scrollMoves: false });
    });

    // Клавиатура
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'textarea' || tag === 'input' || e.target.isContentEditable) return;

      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'Home') { e.preventDefault(); goFirst(); }
      else if (e.key === 'End') { e.preventDefault(); goLast(); }
      else if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); togglePlay(); }
      else if (e.key === 'f' || e.key === 'F') { $('btnFlip').click(); }
    });
  }

  // ---------- Инициализация ----------
  function init() {
    window.BoardUI.buildBoard(state.orientation);
    window.BoardUI.setPositionFen(window.MockData.START_FEN);
    window.MovesUI.build([]);
    window.AnalysisUI.render(null, state.meta, state.summary);
    window.AnalysisUI.renderPlayers(state.meta, null);
    renderAll();

    bindEvents();
    setStatus('', 'Готов к анализу');

    // Сразу показываем пример, чтобы интерфейс был понятен новичку.
    loadExample();
    // После загрузки примера возвращаем статус в нейтрально-понятный
    setStatus('ready', 'Демо-разбор загружен');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
