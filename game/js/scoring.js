/*
 * scoring.js — Scoring rules for Word Reactor.
 *
 * Role: pure scoring math, no DOM and no game state. Letter values follow
 * the classic Scrabble distribution; a word's score is
 *   round( (letterSum + rareBonus) x lengthMultiplier x comboMultiplier )
 * where rareBonus pays +15 for each J / X / Q / Z, the length multiplier
 * grows +0.5 per letter past 3, and the combo multiplier grows +0.25 per
 * chained word (words submitted within COMBO_WINDOW seconds of the last).
 */
(function () {
  "use strict";
  window.WR = window.WR || {};

  var VALUES = {
    A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
    M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
    Y: 4, Z: 10
  };
  var RARE = { J: true, X: true, Q: true, Z: true };
  var RARE_BONUS = 15;
  var COMBO_WINDOW = 6;   // seconds to chain the next word
  var COMBO_MAX = 8;      // combo cap -> x3.00 multiplier

  function letterValue(ch) {
    return VALUES[ch] || 0;
  }

  function lengthMultiplier(len) {
    return 1 + 0.5 * Math.max(0, len - 3);
  }

  function comboMultiplier(combo) {
    return 1 + 0.25 * Math.min(combo, COMBO_MAX);
  }

  // combo = number of already-chained words (0 for a cold start).
  function scoreWord(word, combo) {
    var w = String(word || "").toUpperCase();
    var base = 0, rareCount = 0, i, ch;
    for (i = 0; i < w.length; i++) {
      ch = w.charAt(i);
      base += letterValue(ch);
      if (RARE[ch]) rareCount++;
    }
    var rareBonus = rareCount * RARE_BONUS;
    var lm = lengthMultiplier(w.length);
    var cm = comboMultiplier(combo);
    return {
      word: w,
      base: base,
      rareCount: rareCount,
      rareBonus: rareBonus,
      lengthMultiplier: lm,
      comboMultiplier: cm,
      total: Math.round((base + rareBonus) * lm * cm)
    };
  }

  window.WR.Scoring = {
    VALUES: VALUES,
    RARE: RARE,
    RARE_BONUS: RARE_BONUS,
    COMBO_WINDOW: COMBO_WINDOW,
    COMBO_MAX: COMBO_MAX,
    letterValue: letterValue,
    lengthMultiplier: lengthMultiplier,
    comboMultiplier: comboMultiplier,
    scoreWord: scoreWord
  };
})();
