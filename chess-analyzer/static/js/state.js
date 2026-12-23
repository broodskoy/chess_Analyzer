/**
 * state.js
 * Простое состояние приложения (без фреймворков).
 */
(function () {
  'use strict';

  const initialState = function () {
    return {
      // Данные партии/анализа (формат как в mock.js / от бэкенда)
      meta: { white: 'Белые', black: 'Чёрные', result: '*', event: '' },
      summary: { white_accuracy: null, black_accuracy: null },
      analysis: [], // массив полуходов

      // Навигация
      currentPly: 0, // 0 = начальная позиция, 1 = после первого полухода
      orientation: 'w', // 'w' | 'b' (какая сторона внизу)

      // UI
      isLoading: false,
      isPlaying: false,
      playTimer: null,
      lastError: null,
      source: 'none' // 'none' | 'mock' | 'api'
    };
  };

  const state = initialState();

  function resetForNewGame() {
    state.meta = { white: 'Белые', black: 'Чёрные', result: '*', event: '' };
    state.summary = { white_accuracy: null, black_accuracy: null };
    state.analysis = [];
    state.currentPly = 0;
    state.isPlaying = false;
    state.lastError = null;
    state.source = 'none';
    if (state.playTimer) {
      clearTimeout(state.playTimer);
      state.playTimer = null;
    }
  }

  function loadResult(result, source) {
    resetForNewGame();
    state.meta = Object.assign({ white: 'Белые', black: 'Чёрные', result: '*', event: '' }, result.meta || {});
    state.summary = Object.assign({ white_accuracy: null, black_accuracy: null }, result.summary || {});
    state.analysis = Array.isArray(result.analysis) ? result.analysis.slice() : [];
    state.source = source || 'api';
    // показываем стартовую позицию (пользователь может сам листать/нажать play)
    state.currentPly = 0;
  }

  function getCurrentEntry() {
    if (state.currentPly <= 0) return null;
    return state.analysis[state.currentPly - 1] || null;
  }

  function getCurrentFen() {
    const entry = getCurrentEntry();
    return entry ? entry.fen : window.MockData.START_FEN;
  }

  function getPrevFen() {
    if (state.currentPly <= 1) return window.MockData.START_FEN;
    const prev = state.analysis[state.currentPly - 2];
    return prev ? prev.fen : window.MockData.START_FEN;
  }

  window.AppState = {
    state: state,
    resetForNewGame: resetForNewGame,
    loadResult: loadResult,
    getCurrentEntry: getCurrentEntry,
    getCurrentFen: getCurrentFen,
    getPrevFen: getPrevFen
  };
})();
