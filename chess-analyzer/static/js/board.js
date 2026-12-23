/**
 * board.js
 * Отрисовка шахматной доски по FEN и плавная анимация хода.
 *
 * Важно: это только отображение (UI). Шахматная логика/разбор остаются в бэкенде.
 */
(function () {
  'use strict';

  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

  // SVG-фигуры (встроенные, векторные). Сглаженные формы, чтобы не выглядели "пиксельно".
  const PIECE_SVGS = {
    wK: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#d7dde5"/></linearGradient></defs><g fill="none" fill-rule="evenodd" stroke="#3a3f46" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 11.2V5.8" /><path d="M20 8h5" /><path d="M22.5 24.8s4.2-7.1 2.9-10c-.6-1.4-1.7-2.4-2.9-2.4s-2.3 1-2.9 2.4c-1.3 2.9 2.9 10 2.9 10z" fill="url(#wkG)"/><path d="M11.8 37c5.8 3.4 15.6 3.4 21.4 0v-6.8s8.4-4.5 5.6-10.2c-3.7-6.3-13-3.1-15.7 4.1l-.6 1.6-.6-1.6c-2.7-7.2-12-10.4-15.7-4.1-2.8 5.7 5.6 10.2 5.6 10.2V37z" fill="url(#wkG)"/><path d="M11.8 30c5.8-2.9 15.6-2.9 21.4 0M11.8 33.4c5.8-2.8 15.6-2.8 21.4 0" stroke="#6a7078" stroke-width="1.1"/></g></svg>',
    wQ: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wqG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#d7dde5"/></linearGradient></defs><g fill="url(#wqG)" fill-rule="evenodd" stroke="#3a3f46" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><g stroke-width="1.1"><circle cx="6" cy="12.2" r="2.2" fill="#f4f6f8"/><circle cx="14" cy="9.2" r="2.2" fill="#f4f6f8"/><circle cx="22.5" cy="7.8" r="2.2" fill="#f4f6f8"/><circle cx="31" cy="9.2" r="2.2" fill="#f4f6f8"/><circle cx="39" cy="12.2" r="2.2" fill="#f4f6f8"/></g><path d="M9 26.2c8.6-1.7 18.4-1.7 27 0l2.4-12.3-7.6 11.2-.3-13.6-5.2 13.3-2.8-14.2-2.8 14.2-5.2-13.3-.3 13.6L6.6 13.9 9 26.2z"/><path d="M9 26.2c0 2 1.5 2.3 2.6 4.1 1 1.6.8 1.4.4 3.6-1.4 1-1 2.4-1 2.4-1.2 1.4 0 2.4 0 2.4 6.6 1.1 16.4 1.1 23 0 0 0 1.2-1 0-2.4 0 0 .4-1.4-1-2.4-.4-2.2-.6-2 .4-3.6 1.1-1.8 2.6-2.1 2.6-4.1-8.6-1.7-18.4-1.7-27 0z"/><path d="M11.5 30.2c4-1 18-1 22 0M12.2 33.7c6.1-1 14.5-1 20.6 0" fill="none" stroke="#6a7078" stroke-width="1.1"/></g></svg>',
    wR: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wrG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#d7dde5"/></linearGradient></defs><g fill="url(#wrG)" fill-rule="evenodd" stroke="#3a3f46" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3.2H9V39zM12 35.8v-4h21v4H12zM11 14V9h4v2.3h5V9h5v2.3h5V9h4v5" /><path d="M34 14l-3.2 3.2H14.2L11 14"/><path d="M31 17.2v12.8H14V17.2"/><path d="M31 30l1.6 2.6H12.4L14 30"/><path d="M11 14h23" fill="none" stroke="#6a7078" stroke-width="1.1"/></g></svg>',
    wB: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#d7dde5"/></linearGradient></defs><g fill="none" fill-rule="evenodd" stroke="#3a3f46" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><g fill="url(#wbG)"><path d="M9 36.2c3.4-.9 10.1.5 13.5-1.9 3.4 2.4 10.1 1 13.5 1.9 0 0 1.6.5 2.9 1.9-.7 1-1.7 1-3 .5-3.4-1-10.1.4-13.4-1-3.3 1.4-10 .1-13.4 1-1.3.5-2.3.5-3-.5 1.3-1.4 2.9-1.9 2.9-1.9z"/><path d="M15 32.1c2.6 2.5 12.4 2.5 15 0 .5-1.4 0-2 0-2 0-2.5-2.4-4.1-2.4-4.1 5.3-1.7 5.8-11.3-5.1-15.2-10.9 3.9-10.4 13.5-5.1 15.2 0 0-2.4 1.6-2.4 4.1 0 0-.5.6 0 2z"/><path d="M25 8.2a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.2v5M20 18.3h5" stroke="#6a7078" stroke-width="1.1"/></g></svg>',
    wN: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#d7dde5"/></linearGradient></defs><g fill="none" fill-rule="evenodd" stroke="#3a3f46" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.3 1 16.3 8 15.8 29H15c0-9 9.8-6.7 7.8-21" fill="url(#wnG)"/><path d="M24 18c.4 2.9-5.4 7.3-7.9 9-3 2-2.8 4.3-5 4-1-.9 1.4-3 0-3-1 0 .2 1.2-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.9-1.9 2-3.5c-.7-1-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.8-2 2.5-3c1 0 1 3 1 3" fill="url(#wnG)"/><path d="M9.5 25.5a.5.5 0 11-1 0 .5.5 0 011 0z" fill="#3a3f46" stroke="#3a3f46" stroke-width="1"/><path d="M14.9 15.8a.5 1.5 30 11-.9-.5.5 1.5 30 01.9.5z" fill="#3a3f46" stroke="#3a3f46" stroke-width="1"/><path d="M24.6 10.4l-.4 1.4.5.2c3.1 1 5.6 2.5 7.8 6.7 2.2 4.1 3.4 10.4 2.9 20.3h1.8c.5-10-.9-16.8-3.2-21.3-2.4-4.5-5.8-6.6-9.1-7.2l-.3-.1z" fill="#7a8088" stroke="none"/></g></svg>',
    wP: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wpG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#d7dde5"/></linearGradient></defs><path d="M22.5 9c-2.2 0-4 1.8-4 4 0 .9.3 1.7.8 2.4-1.9 1.1-3.3 3.2-3.3 5.6 0 2 .9 3.8 2.4 5-3 1.1-7.4 5.5-7.4 13.5h23c0-8-4.4-12.4-7.4-13.5 1.5-1.2 2.4-3 2.4-5 0-2.4-1.4-4.5-3.3-5.6.5-.7.8-1.5.8-2.4 0-2.2-1.8-4-4-4z" fill="url(#wpG)" stroke="#3a3f46" stroke-width="1.4" stroke-linecap="round"/></svg>',

    bK: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a6f77"/><stop offset="100%" stop-color="#3f444b"/></linearGradient></defs><g fill="none" fill-rule="evenodd" stroke="#1f2328" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 11.2V5.8"/><path d="M20 8h5"/><path d="M22.5 24.8s4.2-7.1 2.9-10c-.6-1.4-1.7-2.4-2.9-2.4s-2.3 1-2.9 2.4c-1.3 2.9 2.9 10 2.9 10z" fill="url(#bkG)"/><path d="M11.8 37c5.8 3.4 15.6 3.4 21.4 0v-6.8s8.4-4.5 5.6-10.2c-3.7-6.3-13-3.1-15.7 4.1l-.6 1.6-.6-1.6c-2.7-7.2-12-10.4-15.7-4.1-2.8 5.7 5.6 10.2 5.6 10.2V37z" fill="url(#bkG)"/><path d="M32 29.5s8.5-4 6-9.6c-3.8-5.8-13-1.8-15.5 4.6v2.1-2.1C20 18.1 10.8 14.1 7 19.9c-2.5 5.6 6 9.6 6 9.6" stroke="#d5d9de" stroke-width="1"/><path d="M11.8 30c5.8-2.9 15.6-2.9 21.4 0M11.8 33.4c5.8-2.8 15.6-2.8 21.4 0" stroke="#d5d9de" stroke-width="1"/></g></svg>',
    bQ: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bqG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a6f77"/><stop offset="100%" stop-color="#3f444b"/></linearGradient></defs><g fill-rule="evenodd" stroke="#1f2328" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><g fill="#5a6068" stroke-width="1.1"><circle cx="6" cy="12.2" r="2.2"/><circle cx="14" cy="9.2" r="2.2"/><circle cx="22.5" cy="7.8" r="2.2"/><circle cx="31" cy="9.2" r="2.2"/><circle cx="39" cy="12.2" r="2.2"/></g><path d="M9 26.2c8.6-1.7 18.4-1.7 27 0l2.4-12.3-7.6 11.2-.3-13.6-5.2 13.3-2.8-14.2-2.8 14.2-5.2-13.3-.3 13.6L6.6 13.9 9 26.2z" fill="url(#bqG)"/><path d="M9 26.2c0 2 1.5 2.3 2.6 4.1 1 1.6.8 1.4.4 3.6-1.4 1-1 2.4-1 2.4-1.2 1.4 0 2.4 0 2.4 6.6 1.1 16.4 1.1 23 0 0 0 1.2-1 0-2.4 0 0 .4-1.4-1-2.4-.4-2.2-.6-2 .4-3.6 1.1-1.8 2.6-2.1 2.6-4.1-8.6-1.7-18.4-1.7-27 0z" fill="url(#bqG)"/><path d="M11 38.3a35 35 1 0023 0" fill="none"/><path d="M11 29.1a35 35 1 0123 0M12.5 31.7h20M11.5 34.6a35 35 1 0022 0" fill="none" stroke="#d5d9de" stroke-width="1"/></g></svg>',
    bR: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="brG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a6f77"/><stop offset="100%" stop-color="#3f444b"/></linearGradient></defs><g fill="url(#brG)" fill-rule="evenodd" stroke="#1f2328" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3.2H9V39zM12.5 32.2l1.5-2.6h17l1.5 2.6h-20zM12 35.8v-4h21v4H12z"/><path d="M14 29.6V16.8h17v12.8H14z"/><path d="M14 16.8L11 14h23l-3 2.8H14zM11 14V9h4v2.3h5V9h5v2.3h5V9h4v5H11z"/><path d="M12 35.5h21M13 31.7h19M14 29.6h17M14 16.8h17M11 14h23" fill="none" stroke="#d5d9de" stroke-width="1"/></g></svg>',
    bB: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a6f77"/><stop offset="100%" stop-color="#3f444b"/></linearGradient></defs><g fill="none" fill-rule="evenodd" stroke="#1f2328" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><g fill="url(#bbG)"><path d="M9 36.2c3.4-.9 10.1.5 13.5-1.9 3.4 2.4 10.1 1 13.5 1.9 0 0 1.6.5 2.9 1.9-.7 1-1.7 1-3 .5-3.4-1-10.1.4-13.4-1-3.3 1.4-10 .1-13.4 1-1.3.5-2.3.5-3-.5 1.3-1.4 2.9-1.9 2.9-1.9z"/><path d="M15 32.1c2.6 2.5 12.4 2.5 15 0 .5-1.4 0-2 0-2 0-2.5-2.4-4.1-2.4-4.1 5.3-1.7 5.8-11.3-5.1-15.2-10.9 3.9-10.4 13.5-5.1 15.2 0 0-2.4 1.6-2.4 4.1 0 0-.5.6 0 2z"/><path d="M25 8.2a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.2v5M20 18.3h5" stroke="#d5d9de" stroke-width="1"/></g></svg>',
    bN: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a6f77"/><stop offset="100%" stop-color="#3f444b"/></linearGradient></defs><g fill="none" fill-rule="evenodd" stroke="#1f2328" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.3 1 16.3 8 15.8 29H15c0-9 9.8-6.7 7.8-21" fill="url(#bnG)"/><path d="M24 18c.4 2.9-5.4 7.3-7.9 9-3 2-2.8 4.3-5 4-1-.9 1.4-3 0-3-1 0 .2 1.2-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.9-1.9 2-3.5c-.7-1-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.8-2 2.5-3c1 0 1 3 1 3" fill="url(#bnG)"/><path d="M9.5 25.5a.5.5 0 11-1 0 .5.5 0 011 0z" fill="#eceff2" stroke="#eceff2" stroke-width="1"/><path d="M14.9 15.8a.5 1.5 30 11-.9-.5.5 1.5 30 01.9.5z" fill="#eceff2" stroke="#eceff2" stroke-width="1"/><path d="M24.6 10.4l-.4 1.4.5.2c3.1 1 5.6 2.5 7.8 6.7 2.2 4.1 3.4 10.4 2.9 20.3h1.8c.5-10-.9-16.8-3.2-21.3-2.4-4.5-5.8-6.6-9.1-7.2l-.3-.1z" fill="#d5d9de" stroke="none"/></g></svg>',
    bP: '<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bpG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a6f77"/><stop offset="100%" stop-color="#3f444b"/></linearGradient></defs><path d="M22.5 9c-2.2 0-4 1.8-4 4 0 .9.3 1.7.8 2.4-1.9 1.1-3.3 3.2-3.3 5.6 0 2 .9 3.8 2.4 5-3 1.1-7.4 5.5-7.4 13.5h23c0-8-4.4-12.4-7.4-13.5 1.5-1.2 2.4-3 2.4-5 0-2.4-1.4-4.5-3.3-5.6.5-.7.8-1.5.8-2.4 0-2.2-1.8-4-4-4z" fill="url(#bpG)" stroke="#1f2328" stroke-width="1.4" stroke-linecap="round"/></svg>'
  };

  function pieceKey(ch) {
    if (!ch) return null;
    const color = ch === ch.toUpperCase() ? 'w' : 'b';
    const type = ch.toUpperCase();
    return color + type;
  }

  function parseFenBoard(fen) {
    // Возвращает объект { "e2": "wP", ... }
    const map = {};
    const part = (fen || window.MockData.START_FEN).split(' ')[0];
    const rows = part.split('/');
    for (let r = 0; r < 8; r++) {
      const rank = 8 - r;
      let fileIndex = 0;
      const row = rows[r] || '';
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (/[1-8]/.test(ch)) {
          fileIndex += parseInt(ch, 10);
        } else {
          const file = FILES[fileIndex];
          if (file) {
            const key = pieceKey(ch);
            if (key) map[file + rank] = key;
          }
          fileIndex += 1;
        }
      }
    }
    return map;
  }

  function squareName(fileIndex, rankIndex, orientation) {
    // rankIndex 0 = top row on screen
    const file = orientation === 'w' ? FILES[fileIndex] : FILES[7 - fileIndex];
    const rank = orientation === 'w' ? RANKS[rankIndex] : RANKS[7 - rankIndex];
    return file + rank;
  }

  function squareColor(fileIndex, rankIndex) {
    return (fileIndex + rankIndex) % 2 === 0 ? 'light' : 'dark';
  }

  function coordText(fileIndex, rankIndex, orientation) {
    const name = squareName(fileIndex, rankIndex, orientation);
    const file = name[0];
    const rank = name[1];
    const showRank = fileIndex === 0;
    const showFile = rankIndex === 7;
    return { showRank: showRank, showFile: showFile, rank: rank, file: file };
  }

  // --- DOM refs / state ---
  let boardEl = null;
  let squares = {}; // sqName -> element
  let currentMap = {};
  let animToken = 0;

  function buildBoard(orientation) {
    boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    squares = {};

    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const sq = squareName(f, r, orientation);
        const el = document.createElement('div');
        el.className = 'square ' + squareColor(f, r);
        el.dataset.square = sq;
        el.setAttribute('role', 'gridcell');
        el.setAttribute('aria-label', sq);

        const coords = coordText(f, r, orientation);
        if (coords.showRank) {
          const s = document.createElement('span');
          s.className = 'sq-coord rank';
          s.textContent = coords.rank;
          el.appendChild(s);
        }
        if (coords.showFile) {
          const s = document.createElement('span');
          s.className = 'sq-coord file';
          s.textContent = coords.file;
          el.appendChild(s);
        }

        const pieceWrap = document.createElement('div');
        pieceWrap.className = 'piece';
        pieceWrap.dataset.piece = '';
        el.appendChild(pieceWrap);

        boardEl.appendChild(el);
        squares[sq] = { el: el, pieceWrap: pieceWrap };
      }
    }
  }

  function clearHighlights() {
    Object.keys(squares).forEach(function (sq) {
      squares[sq].el.classList.remove('last-move', 'selected', 'best-hint');
    });
  }

  function highlightMove(fromSq, toSq) {
    clearHighlights();
    if (fromSq && squares[fromSq]) squares[fromSq].el.classList.add('last-move');
    if (toSq && squares[toSq]) squares[toSq].el.classList.add('last-move');
  }

  function renderPosition(map) {
    currentMap = Object.assign({}, map);
    Object.keys(squares).forEach(function (sq) {
      const piece = map[sq] || null;
      const wrap = squares[sq].pieceWrap;
      if (piece) {
        wrap.innerHTML = PIECE_SVGS[piece] || '';
        wrap.style.visibility = 'visible';
      } else {
        wrap.innerHTML = '';
        wrap.style.visibility = 'hidden';
      }
    });
  }

  function getSquareCenter(sqName) {
    const entry = squares[sqName];
    if (!entry || !boardEl) return null;
    const boardRect = boardEl.getBoundingClientRect();
    const sqRect = entry.el.getBoundingClientRect();
    return {
      left: sqRect.left - boardRect.left,
      top: sqRect.top - boardRect.top,
      width: sqRect.width,
      height: sqRect.height
    };
  }

  function computeMoveDiff(prevMap, nextMap) {
    const from = [];
    const to = [];
    const all = {};
    Object.keys(prevMap).forEach(function (sq) { all[sq] = true; });
    Object.keys(nextMap).forEach(function (sq) { all[sq] = true; });

    Object.keys(all).forEach(function (sq) {
      const p = prevMap[sq] || null;
      const n = nextMap[sq] || null;
      if (p === n) return;
      if (p && !n) from.push({ sq: sq, piece: p });
      else if (!p && n) to.push({ sq: sq, piece: n });
      else if (p && n) {
        // capture/promotion-like replacement: treat as from+to
        from.push({ sq: sq, piece: p });
        to.push({ sq: sq, piece: n });
      }
    });

    // Try to find the moved piece: same piece type appears in from and to.
    let move = null;
    for (let i = 0; i < from.length; i++) {
      for (let j = 0; j < to.length; j++) {
        if (from[i].piece === to[j].piece) {
          move = { from: from[i].sq, to: to[j].sq, piece: from[i].piece };
          break;
        }
      }
      if (move) break;
    }

    // Fallback for promotion (pawn disappears, promoted piece appears)
    if (!move) {
      for (let i = 0; i < from.length; i++) {
        if (from[i].piece[1] === 'P' && to.length > 0) {
          // pick a "to" square that wasn't occupied by same-color piece before
          const candidate = to.find(function (t) { return t.sq !== from[i].sq; }) || to[0];
          move = { from: from[i].sq, to: candidate.sq, piece: candidate.piece, promotion: true };
          break;
        }
      }
    }

    // Castling: king moves two squares, rook also moves. Detect by king move.
    let isCastle = false;
    if (move && move.piece[1] === 'K') {
      const fileDiff = Math.abs(move.from.charCodeAt(0) - move.to.charCodeAt(0));
      if (fileDiff === 2) isCastle = true;
    }

    return { from: from, to: to, move: move, isCastle: isCastle };
  }

  function animateTransition(prevFen, nextFen, orientation, forceNoAnim) {
    const prevMap = parseFenBoard(prevFen);
    const nextMap = parseFenBoard(nextFen);
    const diff = computeMoveDiff(prevMap, nextMap);

    // No animation: just render.
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (forceNoAnim || reduceMotion || !diff.move || !squares[diff.move.from] || !squares[diff.move.to]) {
      renderPosition(nextMap);
      if (diff.move) highlightMove(diff.move.from, diff.move.to);
      else clearHighlights();
      return Promise.resolve();
    }

    animToken += 1;
    const token = animToken;

    // Render final position first, but hide the moving piece on destination and source
    // so we can show a floating ghost.
    renderPosition(nextMap);

    const move = diff.move;
    const fromSq = move.from;
    const toSq = move.to;

    // Hide real pieces at affected squares during animation
    if (squares[fromSq]) squares[fromSq].pieceWrap.style.visibility = 'hidden';
    if (squares[toSq]) squares[toSq].pieceWrap.style.visibility = 'hidden';

    // For castling also animate rook visually by just snapping (simple & safe).
    // We'll handle the king ghost; rook will appear at end.
    if (diff.isCastle) {
      // hide rook destination/source too
      diff.from.forEach(function (f) { if (squares[f.sq]) squares[f.sq].pieceWrap.style.visibility = 'hidden'; });
      diff.to.forEach(function (t) { if (squares[t.sq]) squares[t.sq].pieceWrap.style.visibility = 'hidden'; });
    }

    const fromRect = getSquareCenter(fromSq);
    const toRect = getSquareCenter(toSq);
    if (!fromRect || !toRect) {
      renderPosition(nextMap);
      highlightMove(fromSq, toSq);
      return Promise.resolve();
    }

    const ghost = document.createElement('div');
    ghost.className = 'piece-ghost';
    ghost.style.width = fromRect.width + 'px';
    ghost.style.height = fromRect.height + 'px';
    ghost.style.left = fromRect.left + 'px';
    ghost.style.top = fromRect.top + 'px';
    ghost.innerHTML = PIECE_SVGS[move.piece] || '';
    boardEl.appendChild(ghost);

    // Force layout, then move
    ghost.getBoundingClientRect(); // eslint-disable-line no-unused-expressions
    const dx = toRect.left - fromRect.left;
    const dy = toRect.top - fromRect.top;
    ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';

    highlightMove(fromSq, toSq);

    return new Promise(function (resolve) {
      let done = false;
      function finish() {
        if (done) return;
        done = true;
        if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
        // If another animation started, don't clobber it.
        if (token !== animToken) {
          resolve();
          return;
        }
        renderPosition(nextMap);
        highlightMove(fromSq, toSq);
        resolve();
      }
      ghost.addEventListener('transitionend', function (e) {
        if (e.propertyName === 'transform') finish();
      });
      // Fallback in case transitionend doesn't fire
      setTimeout(finish, 280);
    });
  }

  function setPositionFen(fen, opts) {
    const map = parseFenBoard(fen);
    renderPosition(map);
    if (opts && opts.from && opts.to) {
      highlightMove(opts.from, opts.to);
    } else if (!opts || !opts.keepHighlight) {
      clearHighlights();
    }
  }

  function getPieceAt(sq) {
    return currentMap[sq] || null;
  }

  window.BoardUI = {
    buildBoard: buildBoard,
    renderPosition: renderPosition,
    parseFenBoard: parseFenBoard,
    setPositionFen: setPositionFen,
    animateTransition: animateTransition,
    highlightMove: highlightMove,
    clearHighlights: clearHighlights,
    getPieceAt: getPieceAt,
    START_FEN: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  };
})();

