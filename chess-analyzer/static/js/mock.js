/**
 * mock.js
 * Мок-данные для демонстрации интерфейса.
 * Формат такой же, какой может вернуть бэкенд (app/analyzer.py -> app/main.py).
 *
 * Контракт (ожидаемый фронтендом):
 * {
 *   meta: { white, black, result, event? },
 *   summary: { white_accuracy, black_accuracy },
 *   analysis: [
 *     {
 *       ply: 1,                      // номер полухода (1 = первый ход белых)
 *       move_number: 1,              // номер хода
 *       side: "w" | "b",
 *       san: "e4",                   // ход в SAN
 *       fen: "...",                  // FEN позиции ПОСЛЕ хода
 *       eval_cp: 35,                 // оценка в сантипешках (из перспективы белых)
 *       mate: null,                  // или число (мат в N), если есть
 *       best: "e4",                  // лучший ход (SAN)
 *       pv: ["e4","e5","Nf3"],       // линия (PV), SAN
 *       tag: "best"                  // best|good|inaccuracy|mistake|blunder|book
 *     },
 *     ...
 *   ]
 * }
 */
(function () {
  'use strict';

  const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  // Небольшая демонстрационная партия (итальянка) с правдоподобной оценкой.
  // FEN'ы здесь заранее подготовлены, чтобы UI не зависел от шахматного движка.
  const MOCK_ANALYSIS_RESULT = {
    meta: {
      white: 'Иван',
      black: 'Компьютер',
      result: '1-0',
      event: 'Тренировочная партия'
    },
    summary: {
      white_accuracy: 92,
      black_accuracy: 71
    },
    analysis: [
      {
        ply: 1, move_number: 1, side: 'w', san: 'e4',
        fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
        eval_cp: 35, mate: null, best: 'e4', pv: ['e4', 'e5', 'Nf3', 'Nc6'], tag: 'book'
      },
      {
        ply: 2, move_number: 1, side: 'b', san: 'e5',
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        eval_cp: 32, mate: null, best: 'e5', pv: ['Nf3', 'Nc6', 'Bb5'], tag: 'book'
      },
      {
        ply: 3, move_number: 2, side: 'w', san: 'Nf3',
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
        eval_cp: 38, mate: null, best: 'Nf3', pv: ['Nf3', 'Nc6', 'Bc4'], tag: 'book'
      },
      {
        ply: 4, move_number: 2, side: 'b', san: 'Nc6',
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
        eval_cp: 30, mate: null, best: 'Nc6', pv: ['Bc4', 'Bc5', 'c3'], tag: 'book'
      },
      {
        ply: 5, move_number: 3, side: 'w', san: 'Bc4',
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        eval_cp: 42, mate: null, best: 'Bb5', pv: ['Bb5', 'a6', 'Ba4', 'Nf6'], tag: 'good'
      },
      {
        ply: 6, move_number: 3, side: 'b', san: 'Bc5',
        fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        eval_cp: 35, mate: null, best: 'Nf6', pv: ['c3', 'Nf6', 'd3'], tag: 'good'
      },
      {
        ply: 7, move_number: 4, side: 'w', san: 'c3',
        fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4',
        eval_cp: 44, mate: null, best: 'c3', pv: ['c3', 'Nf6', 'd4'], tag: 'best'
      },
      {
        ply: 8, move_number: 4, side: 'b', san: 'Nf6',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq - 1 5',
        eval_cp: 40, mate: null, best: 'Nf6', pv: ['d4', 'exd4', 'cxd4'], tag: 'best'
      },
      {
        ply: 9, move_number: 5, side: 'w', san: 'd4',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2BPP3/2P2N2/PP3PPP/RNBQK2R b KQkq - 0 5',
        eval_cp: 55, mate: null, best: 'd4', pv: ['d4', 'exd4', 'cxd4', 'Bb4+'], tag: 'best'
      },
      {
        ply: 10, move_number: 5, side: 'b', san: 'exd4',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b5/2BpP3/2P2N2/PP3PPP/RNBQK2R w KQkq - 0 6',
        eval_cp: 52, mate: null, best: 'exd4', pv: ['cxd4', 'Bb4+', 'Bd2'], tag: 'best'
      },
      {
        ply: 11, move_number: 6, side: 'w', san: 'cxd4',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b5/2BPP3/5N2/PP3PPP/RNBQK2R b KQkq - 0 6',
        eval_cp: 58, mate: null, best: 'cxd4', pv: ['cxd4', 'Bb4+', 'Bd2', 'Bxd2+'], tag: 'best'
      },
      {
        ply: 12, move_number: 6, side: 'b', san: 'Bb4+',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/8/1bBPP3/5N2/PP3PPP/RNBQK2R w KQkq - 1 7',
        eval_cp: 50, mate: null, best: 'Bb4+', pv: ['Bd2', 'Bxd2+', 'Nbxd2'], tag: 'good'
      },
      {
        ply: 13, move_number: 7, side: 'w', san: 'Nc3',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/8/1bBPP3/2N2N2/PP3PPP/R1BQK2R b KQkq - 2 7',
        eval_cp: 20, mate: null, best: 'Bd2', pv: ['Bd2', 'Bxd2+', 'Nbxd2', 'd5'], tag: 'inaccuracy'
      },
      {
        ply: 14, move_number: 7, side: 'b', san: 'Nxe4',
        fen: 'r1bqk2r/pppp1ppp/2n5/8/1bBPn3/2N2N2/PP3PPP/R1BQK2R w KQkq - 0 8',
        eval_cp: 18, mate: null, best: 'Nxe4', pv: ['O-O', 'Bxc3', 'd5'], tag: 'best'
      },
      {
        ply: 15, move_number: 8, side: 'w', san: 'O-O',
        fen: 'r1bqk2r/pppp1ppp/2n5/8/1bBPn3/2N2N2/PP3PPP/R1BQ1RK1 b kq - 1 8',
        eval_cp: 25, mate: null, best: 'O-O', pv: ['O-O', 'Bxc3', 'bxc3', 'd5'], tag: 'best'
      },
      {
        ply: 16, move_number: 8, side: 'b', san: 'Bxc3',
        fen: 'r1bqk2r/pppp1ppp/2n5/8/2BPn3/2b2N2/PP3PPP/R1BQ1RK1 w kq - 0 9',
        eval_cp: 30, mate: null, best: 'Bxc3', pv: ['bxc3', 'd5', 'Ba3'], tag: 'best'
      },
      {
        ply: 17, move_number: 9, side: 'w', san: 'bxc3',
        fen: 'r1bqk2r/pppp1ppp/2n5/8/2BPn3/2P2N2/P4PPP/R1BQ1RK1 b kq - 0 9',
        eval_cp: 28, mate: null, best: 'bxc3', pv: ['bxc3', 'd5', 'cxb5', 'dxc4'], tag: 'best'
      },
      {
        ply: 18, move_number: 9, side: 'b', san: 'd5',
        fen: 'r1bqk2r/ppp2ppp/2n5/3p4/2BPn3/2P2N2/P4PPP/R1BQ1RK1 w kq - 0 10',
        eval_cp: 35, mate: null, best: 'd5', pv: ['Ba3', 'd6', 'Bb5'], tag: 'good'
      },
      {
        ply: 19, move_number: 10, side: 'w', san: 'Ba3',
        fen: 'r1bqk2r/ppp2ppp/2n5/3p4/2BPn3/B1P2N2/P4PPP/R2Q1RK1 b kq - 1 10',
        eval_cp: 72, mate: null, best: 'Ba3', pv: ['Ba3', 'd6', 'Re1', 'f5'], tag: 'best'
      },
      {
        ply: 20, move_number: 10, side: 'b', san: 'd6',
        fen: 'r1bqk2r/ppp2ppp/2np4/8/2BPn3/B1P2N2/P4PPP/R2Q1RK1 w kq - 0 11',
        eval_cp: 210, mate: null, best: 'Be6', pv: ['Bd3', 'Nf6', 'Re1'], tag: 'mistake'
      },
      {
        ply: 21, move_number: 11, side: 'w', san: 'Bd3',
        fen: 'r1bqk2r/ppp2ppp/2np4/8/3Pn3/B1PB1N2/P4PPP/R2Q1RK1 b kq - 1 11',
        eval_cp: 225, mate: null, best: 'Bd3', pv: ['Bd3', 'Nxc3', 'Qc2', 'Nd5'], tag: 'best'
      },
      {
        ply: 22, move_number: 11, side: 'b', san: 'Nxc3',
        fen: 'r1bqk2r/ppp2ppp/2np4/8/3P4/B1nB1N2/P4PPP/R2Q1RK1 w kq - 0 12',
        eval_cp: 245, mate: null, best: 'Bf5', pv: ['Qc2', 'Qf6', 'Bxe4'], tag: 'mistake'
      },
      {
        ply: 23, move_number: 12, side: 'w', san: 'Qc2',
        fen: 'r1bqk2r/ppp2ppp/2np4/8/3P4/B1nB1N2/P1Q2PPP/R4RK1 b kq - 1 12',
        eval_cp: 260, mate: null, best: 'Qc2', pv: ['Qc2', 'Nd5', 'Rae1+'], tag: 'best'
      },
      {
        ply: 24, move_number: 12, side: 'b', san: 'Qf6',
        fen: 'r1b1k2r/ppp2ppp/2np1q2/8/3P4/B1nB1N2/P1Q2PPP/R4RK1 w kq - 2 13',
        eval_cp: 420, mate: null, best: 'Ne4', pv: ['Bxe4', 'd5', 'Bd3'], tag: 'blunder'
      },
      {
        ply: 25, move_number: 13, side: 'w', san: 'Bxh7+',
        fen: 'r1b1k2r/ppp2ppB/2np1q2/8/3P4/B1n2N2/P1Q2PPP/R4RK1 b kq - 0 13',
        eval_cp: 480, mate: null, best: 'Bxh7+', pv: ['Bxh7+', 'Kf8', 'd5'], tag: 'best'
      },
      {
        ply: 26, move_number: 13, side: 'b', san: 'Kf8',
        fen: 'r1b2k1r/ppp2ppB/2np1q2/8/3P4/B1n2N2/P1Q2PPP/R4RK1 w - - 1 14',
        eval_cp: 520, mate: null, best: 'Kh8', pv: ['Ng5', 'g6', 'Bd3'], tag: 'inaccuracy'
      },
      {
        ply: 27, move_number: 14, side: 'w', san: 'd5',
        fen: 'r1b2k1r/ppp2ppB/2np1q2/3P4/8/B1n2N2/P1Q2PPP/R4RK1 b - - 0 14',
        eval_cp: 560, mate: null, best: 'Bd3', pv: ['Bd3', 'Kg8', 'Rae1'], tag: 'good'
      },
      {
        ply: 28, move_number: 14, side: 'b', san: 'Ne5',
        fen: 'r1b2k1r/ppp2ppB/3p1q2/3Pn3/8/B1n2N2/P1Q2PPP/R4RK1 w - - 1 15',
        eval_cp: 610, mate: null, best: 'Ne7', pv: ['Bb2', 'Ne2+', 'Kh1'], tag: 'mistake'
      },
      {
        ply: 29, move_number: 15, side: 'w', san: 'Nxe5',
        fen: 'r1b2k1r/ppp2ppB/3p1q2/3PN3/8/B1n5/P1Q2PPP/R4RK1 b - - 0 15',
        eval_cp: 760, mate: null, best: 'Nxe5', pv: ['Nxe5', 'dxe5', 'd6'], tag: 'best'
      },
      {
        ply: 30, move_number: 15, side: 'b', san: 'dxe5',
        fen: 'r1b2k1r/ppp2ppB/5q2/3Pp3/8/B1n5/P1Q2PPP/R4RK1 w - - 0 16',
        eval_cp: 780, mate: null, best: 'Qxe5', pv: ['Rae1', 'Qd6', 'Qxc3'], tag: 'mistake'
      },
      {
        ply: 31, move_number: 16, side: 'w', san: 'd6',
        fen: 'r1b2k1r/ppp2ppB/3P1q2/4p3/8/B1n5/P1Q2PPP/R4RK1 b - - 0 16',
        eval_cp: 850, mate: null, best: 'd6', pv: ['d6', 'cxd6', 'Bxd6+'], tag: 'best'
      },
      {
        ply: 32, move_number: 16, side: 'b', san: 'cxd6',
        fen: 'r1b2k1r/pp3ppB/3p1q2/4p3/8/B1n5/P1Q2PPP/R4RK1 w - - 0 17',
        eval_cp: 860, mate: null, best: 'Be6', pv: ['Rab1', 'b6', 'Rfd1'], tag: 'inaccuracy'
      },
      {
        ply: 33, move_number: 17, side: 'w', san: 'Bxd6+',
        fen: 'r1b2k1r/pp3ppB/3B1q2/4p3/8/2n5/P1Q2PPP/R4RK1 b - - 0 17',
        eval_cp: 980, mate: null, best: 'Bxd6+', pv: ['Bxd6+', 'Qxd6', 'Qxc3'], tag: 'best'
      },
      {
        ply: 34, move_number: 17, side: 'b', san: 'Qxd6',
        fen: 'r1b2k1r/pp3ppB/3q4/4p3/8/2n5/P1Q2PPP/R4RK1 w - - 0 18',
        eval_cp: 990, mate: null, best: 'Qxd6', pv: ['Qxc3', 'Be6', 'Rfd1'], tag: 'best'
      },
      {
        ply: 35, move_number: 18, side: 'w', san: 'Qxc3',
        fen: 'r1b2k1r/pp3ppB/3q4/4p3/8/2Q5/P4PPP/R4RK1 b - - 0 18',
        eval_cp: 995, mate: null, best: 'Qxc3', pv: ['Qxc3', 'Qd4', 'Qc7'], tag: 'best'
      },
      {
        ply: 36, move_number: 18, side: 'b', san: 'Qd4',
        fen: 'r1b2k1r/pp3ppB/8/4p3/3q4/2Q5/P4PPP/R4RK1 w - - 1 19',
        eval_cp: 9999, mate: 3, best: 'Be6', pv: ['Rad1', 'Qxd1', 'Rxd1'], tag: 'blunder'
      },
      {
        ply: 37, move_number: 19, side: 'w', san: 'Qc7',
        fen: 'r1b2k1r/ppQ2ppB/8/4p3/3q4/8/P4PPP/R4RK1 b - - 2 19',
        eval_cp: 9999, mate: 2, best: 'Qc7', pv: ['Qc7', 'Be6', 'Qd8#'], tag: 'best'
      },
      {
        ply: 38, move_number: 19, side: 'b', san: 'Be6',
        fen: 'r4k1r/ppQ2ppB/4b3/4p3/3q4/8/P4PPP/R4RK1 w - - 3 20',
        eval_cp: 9999, mate: 1, best: 'Qd7', pv: ['Qd8#'], tag: 'blunder'
      },
      {
        ply: 39, move_number: 20, side: 'w', san: 'Qd8#',
        fen: 'r2Q1k1r/pp3ppB/4b3/4p3/3q4/8/P4PPP/R4RK1 b - - 4 20',
        eval_cp: 9999, mate: 0, best: 'Qd8#', pv: ['Qd8#'], tag: 'best'
      }
    ]
  };

  // Пример PGN, который подставляется в поле ввода по кнопке "Пример"
  const EXAMPLE_PGN = `[Event "Тренировочная партия"]
[Site "Chess Analyzer"]
[Date "2026.04.10"]
[White "Иван"]
[Black "Компьютер"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4
8. O-O Bxc3 9. bxc3 d5 10. Ba3 d6 11. Bd3 Nxc3 12. Qc2 Qf6 13. Bxh7+ Kf8
14. d5 Ne5 15. Nxe5 dxe5 16. d6 cxd6 17. Bxd6+ Qxd6 18. Qxc3 Qd4 19. Qc7 Be6
20. Qd8# 1-0`;

  window.MockData = {
    START_FEN: START_FEN,
    EXAMPLE_PGN: EXAMPLE_PGN,
    MOCK_ANALYSIS_RESULT: MOCK_ANALYSIS_RESULT
  };
})();
