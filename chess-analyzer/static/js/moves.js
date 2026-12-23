/**
 * moves.js
 * Список ходов партии (скроллируемая панель).
 */
(function () {
  'use strict';

  function buildMovesList(analysis) {
    var list = document.getElementById('movesList');
    var empty = document.getElementById('movesEmpty');
    var countEl = document.getElementById('movesCount');
    var subtitle = document.getElementById('movesSubtitle');
    if (!list) return;

    // Удаляем старые строки
    var oldRows = list.querySelectorAll('.move-row');
    for (var i = 0; i < oldRows.length; i++) oldRows[i].remove();

    if (!analysis || analysis.length === 0) {
      if (empty) empty.style.display = 'flex';
      if (countEl) countEl.textContent = '0 ходов';
      if (subtitle) subtitle.textContent = 'Ходы появятся после анализа';
      return;
    }

    if (empty) empty.style.display = 'none';

    // Группируем по номеру хода
    var rowsMap = {};
    var order = [];
    analysis.forEach(function (entry) {
      var mn = entry.move_number;
      if (!rowsMap[mn]) {
        rowsMap[mn] = { move_number: mn, white: null, black: null };
        order.push(mn);
      }
      if (entry.side === 'w') rowsMap[mn].white = entry;
      else rowsMap[mn].black = entry;
    });

    order.forEach(function (mn) {
      var rowData = rowsMap[mn];
      var row = document.createElement('div');
      row.className = 'move-row';

      var num = document.createElement('div');
      num.className = 'move-num';
      num.textContent = mn + '.';
      row.appendChild(num);

      row.appendChild(createMoveCell(rowData.white));
      row.appendChild(createMoveCell(rowData.black));

      list.appendChild(row);
    });

    var totalPlies = analysis.length;
    var movesCount = Math.ceil(totalPlies / 2);
    if (countEl) countEl.textContent = movesCount + ' ' + pluralMoves(movesCount);
    if (subtitle) subtitle.textContent = 'Нажмите на ход, чтобы перейти к позиции';
  }

  function createMoveCell(entry) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'move-cell';

    if (!entry) {
      btn.classList.add('placeholder');
      btn.tabIndex = -1;
      btn.innerHTML = '<span class="move-san"></span>';
      return btn;
    }

    btn.dataset.ply = String(entry.ply);
    btn.title = 'Перейти к ходу ' + entry.move_number + (entry.side === 'b' ? '...' : '.') + ' ' + entry.san;

    var san = document.createElement('span');
    san.className = 'move-san';
    san.textContent = entry.san;
    btn.appendChild(san);

    if (entry.tag && entry.tag !== 'good' && entry.tag !== 'book') {
      // Показываем маркер для заметных ходов; "good" и "book" не шумим
      var marker = document.createElement('span');
      marker.className = 'move-marker ' + entry.tag;
      btn.appendChild(marker);
    } else if (entry.tag === 'good') {
      // маленький маркер и для good, но мягкий (по желанию) — оставим без него для чистоты
    }

    return btn;
  }

  function pluralMoves(n) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'ход';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'хода';
    return 'ходов';
  }

  function setActivePly(ply) {
    var list = document.getElementById('movesList');
    if (!list) return;
    var cells = list.querySelectorAll('.move-cell[data-ply]');
    for (var i = 0; i < cells.length; i++) {
      var p = parseInt(cells[i].dataset.ply, 10);
      if (p === ply) cells[i].classList.add('active');
      else cells[i].classList.remove('active');
    }
  }

  function scrollActiveIntoView() {
    var list = document.getElementById('movesList');
    if (!list) return;
    var active = list.querySelector('.move-cell.active');
    if (!active) return;

    var listRect = list.getBoundingClientRect();
    var elRect = active.getBoundingClientRect();
    var padding = 24;
    if (elRect.top < listRect.top + padding || elRect.bottom > listRect.bottom - padding) {
      active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  window.MovesUI = {
    build: buildMovesList,
    setActivePly: setActivePly,
    scrollActiveIntoView: scrollActiveIntoView
  };
})();
