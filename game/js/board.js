/*
 * board.js — Falling tiles and the tray: the board model of Word Reactor.
 *
 * Role: owns the physical game state and nothing else (no DOM, no
 * rendering, no score). Letter tiles spawn at the top of the field, fall
 * at the current difficulty speed, and dock into a tray that holds at
 * most TRAY_MAX tiles. If a tile lands while the tray is full, the board
 * reports an overflow — the reactor overloads and the run ends.
 *
 * Letters are drawn from a Scrabble-style weighted bag with two fairness
 * rules: a vowel is guaranteed at least once in every 5 draws, and the
 * same letter never appears 3 times in a row.
 *
 * Events (subscribe with board.onEvent = fn): "spawn", "dock",
 * "overflow", "select", "deselect", "clear", "consume".
 */
(function () {
  "use strict";
  window.WR = window.WR || {};
  var Scoring = window.WR.Scoring;

  var TRAY_MAX = 10;
  var LANES = 7;

  // Scrabble-style letter frequencies (the classic 98-tile bag, minus blanks).
  var BAG = {
    E: 12, A: 9, I: 9, O: 8, N: 6, R: 6, T: 6, L: 4, S: 4, U: 4, D: 4, G: 3,
    B: 2, C: 2, M: 2, P: 2, F: 2, H: 2, V: 2, W: 2, Y: 2, K: 1, J: 1, X: 1,
    Q: 1, Z: 1
  };
  var VOWELS = ["A", "E", "I", "O", "U"];
  var VOWEL_WEIGHTS = [3, 4, 3, 3, 2];
  var POOL = [];
  (function buildPool() {
    for (var ch in BAG) {
      for (var i = 0; i < BAG[ch]; i++) POOL.push(ch);
    }
  })();

  function Board() {
    this.falling = [];        // {id, letter, value, lane, y, speed}
    this.tray = [];           // {id, letter, value}
    this.selected = [];       // tile ids, in build order
    this.spawnIn = 0;         // seconds until next spawn
    this.fallHeight = 440;    // px a tile falls before docking (set by main)
    this.nextId = 1;
    this.drawsSinceVowel = 0;
    this.lastLetters = [];
    this.onEvent = null;
  }

  Board.prototype.emit = function (name, data) {
    if (this.onEvent) this.onEvent(name, data || {});
  };

  Board.prototype.reset = function () {
    this.falling = [];
    this.tray = [];
    this.selected = [];
    this.spawnIn = 0.4;
    this.drawsSinceVowel = 0;
    this.lastLetters = [];
  };

  Board.prototype.drawLetter = function () {
    var letter, tries = 0;
    if (this.drawsSinceVowel >= 4) {
      // Vowel guarantee: weight-pick a vowel.
      var total = 0, r, i;
      for (i = 0; i < VOWEL_WEIGHTS.length; i++) total += VOWEL_WEIGHTS[i];
      r = Math.random() * total;
      letter = "E";
      for (i = 0; i < VOWELS.length; i++) {
        r -= VOWEL_WEIGHTS[i];
        if (r <= 0) { letter = VOWELS[i]; break; }
      }
    } else {
      do {
        letter = POOL[Math.floor(Math.random() * POOL.length)];
        tries++;
      } while (
        tries < 8 &&
        this.lastLetters.length === 2 &&
        this.lastLetters[0] === letter &&
        this.lastLetters[1] === letter
      );
    }
    if (VOWELS.indexOf(letter) >= 0) this.drawsSinceVowel = 0;
    else this.drawsSinceVowel++;
    this.lastLetters.push(letter);
    if (this.lastLetters.length > 2) this.lastLetters.shift();
    return letter;
  };

  Board.prototype.makeTile = function (letter, lane, y) {
    return {
      id: this.nextId++,
      letter: letter,
      value: Scoring.letterValue(letter),
      lane: lane,
      y: y || 0,
      speed: 60
    };
  };

  Board.prototype.spawn = function (fallSpeed) {
    var lanesUsed = {};
    this.falling.forEach(function (t) { if (t.y < 70) lanesUsed[t.lane] = true; });
    var free = [];
    for (var i = 0; i < LANES; i++) if (!lanesUsed[i]) free.push(i);
    var lane = free.length
      ? free[Math.floor(Math.random() * free.length)]
      : Math.floor(Math.random() * LANES);
    var tile = this.makeTile(this.drawLetter(), lane, -56);
    tile.speed = (fallSpeed || 60) * (0.9 + Math.random() * 0.2);
    this.falling.push(tile);
    this.emit("spawn", { tile: tile });
    return tile;
  };

  // difficulty: {spawnInterval, fallSpeed} in seconds / px-per-second.
  // Returns false when an overflow ends the run.
  Board.prototype.update = function (dt, difficulty) {
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawn(difficulty.fallSpeed);
      this.spawnIn = difficulty.spawnInterval * (0.85 + Math.random() * 0.3);
    }
    for (var i = this.falling.length - 1; i >= 0; i--) {
      var t = this.falling[i];
      t.y += t.speed * dt;
      if (t.y >= this.fallHeight) {
        this.falling.splice(i, 1);
        if (this.tray.length >= TRAY_MAX) {
          this.emit("overflow", { tile: t });
          return false;
        }
        this.tray.push(t);
        this.emit("dock", { tile: t });
      }
    }
    return true;
  };

  Board.prototype.trayTile = function (id) {
    for (var i = 0; i < this.tray.length; i++) {
      if (this.tray[i].id === id) return this.tray[i];
    }
    return null;
  };

  Board.prototype.isSelected = function (id) {
    return this.selected.indexOf(id) >= 0;
  };

  Board.prototype.select = function (id) {
    if (!this.trayTile(id) || this.isSelected(id)) return false;
    this.selected.push(id);
    this.emit("select", { id: id });
    return true;
  };

  Board.prototype.deselect = function (id) {
    var i = this.selected.indexOf(id);
    if (i < 0) return false;
    this.selected.splice(i, 1);
    this.emit("deselect", { id: id });
    return true;
  };

  Board.prototype.deselectLast = function () {
    if (!this.selected.length) return false;
    return this.deselect(this.selected[this.selected.length - 1]);
  };

  Board.prototype.clearSelection = function () {
    if (!this.selected.length) return;
    this.selected = [];
    this.emit("clear", {});
  };

  Board.prototype.selectedTiles = function () {
    var self = this;
    return this.selected.map(function (id) { return self.trayTile(id); })
      .filter(Boolean);
  };

  Board.prototype.selectedWord = function () {
    return this.selectedTiles().map(function (t) { return t.letter; }).join("");
  };

  // Remove the selected tiles from the tray (a word was scored).
  Board.prototype.consumeSelected = function () {
    var ids = {};
    this.selected.forEach(function (id) { ids[id] = true; });
    this.tray = this.tray.filter(function (t) { return !ids[t.id]; });
    this.selected = [];
    this.emit("consume", {});
  };

  // Used by the demo/screenshot hooks to stage a fixed scene.
  Board.prototype.stageTile = function (letter, where, lane, y) {
    var tile = this.makeTile(letter, lane || 0, y || 0);
    if (where === "tray") this.tray.push(tile);
    else this.falling.push(tile);
    return tile;
  };

  Board.TRAY_MAX = TRAY_MAX;
  Board.LANES = LANES;
  window.WR.Board = Board;
})();
