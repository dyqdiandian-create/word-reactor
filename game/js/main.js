/*
 * main.js — Game controller for Word Reactor.
 *
 * Role: wires everything together. Owns the run state (score, combo,
 * timer, level), the requestAnimationFrame loop, all input (mouse,
 * touch, keyboard), the difficulty curve, and the start / pause /
 * game-over state machine. Rules live in scoring.js, vocabulary in
 * dictionary.js, physics in board.js, rendering in ui.js, sound in
 * audio.js — this file only conducts.
 *
 * Screenshot hooks: ?demo=play stages a mid-game scene and ?demo=over
 * stages the results screen (both rendered by the real game code).
 */
(function () {
  "use strict";
  var WR = window.WR;
  var Scoring = WR.Scoring, Dict = WR.Dictionary, Audio = WR.Audio, UI = WR.UI;

  var board = new WR.Board();
  var mode = "start";           // start | playing | paused | over
  var demoFreeze = false;

  var score = 0, best = 0, wordsFound = 0, wordList = [];
  var longest = "", maxCombo = 0;
  var combo = 0, comboTimer = 0;
  var elapsed = 0, surgeDone = false, prevLevel = 1;
  var lastTs = 0;

  try { best = parseInt(localStorage.getItem("wordReactor.best") || "0", 10) || 0; }
  catch (e) { best = 0; }

  function level() {
    return Math.min(12, 1 + Math.floor(score / 300));
  }

  function difficulty() {
    var lv = level();
    return {
      spawnInterval: Math.max(0.85, 2.3 - 0.13 * (lv - 1)) * (surgeDone ? 0.78 : 1),
      fallSpeed: 54 + 7 * (lv - 1)
    };
  }

  function hudState() {
    return {
      score: score, best: best, level: level(), elapsed: elapsed,
      words: wordsFound, combo: combo,
      comboMult: Scoring.comboMultiplier(combo),
      comboFrac: comboTimer / Scoring.COMBO_WINDOW
    };
  }

  function preview() {
    var w = board.selectedWord();
    if (!w) return { text: "Words score more when they are long, rare and chained.", cls: "" };
    if (w.length < 3) return { text: w + " — pick at least 3 letters", cls: "" };
    if (!Dict.isWord(w)) return { text: w + " — not in the dictionary", cls: "bad" };
    var s = Scoring.scoreWord(w, comboTimer > 0 ? Math.min(combo + 1, Scoring.COMBO_MAX) : 0);
    return { text: w + " — valid! " + s.total + " pts if you fire it now", cls: "ok" };
  }

  function refreshPanels() {
    UI.renderTray(board);
    UI.renderChamber(board, preview());
    UI.renderHUD(hudState());
  }

  // ----- run control -------------------------------------------------

  function startGame() {
    Audio.unlock();
    board.reset();
    board.fallHeight = UI.fieldHeight() - 56;
    score = 0; wordsFound = 0; wordList = []; longest = "";
    combo = 0; comboTimer = 0; maxCombo = 0;
    elapsed = 0; surgeDone = false; prevLevel = 1;
    demoFreeze = false;
    mode = "playing";
    UI.clearLog();
    UI.showOverlay(null);
    UI.banner(null);
    refreshPanels();
    UI.renderFalling(board);
  }

  function pauseGame() {
    if (mode !== "playing") return;
    mode = "paused";
    UI.showOverlay("pause");
  }

  function resumeGame() {
    if (mode !== "paused") return;
    mode = "playing";
    UI.showOverlay(null);
  }

  function gameOver() {
    mode = "over";
    Audio.gameOver();
    UI.shake();
    UI.banner("REACTOR OVERLOAD", true);
    if (score > best) {
      best = score;
      try { localStorage.setItem("wordReactor.best", String(best)); } catch (e) {}
    }
    setTimeout(function () {
      UI.banner(null);
      UI.setOverStats({
        score: score, best: best, words: wordsFound, longest: longest,
        maxComboMult: Scoring.comboMultiplier(maxCombo),
        elapsed: elapsed, wordList: wordList.slice()
      });
      UI.showOverlay("over");
      UI.renderHUD(hudState());
    }, 650);
  }

  // ----- actions ------------------------------------------------------

  function submitWord() {
    if (mode !== "playing") return;
    var w = board.selectedWord();
    if (w.length < 3) {
      UI.shake();
      UI.renderChamber(board, { text: "Pick at least 3 letters first", cls: "bad" });
      return;
    }
    if (!Dict.isWord(w)) {
      Audio.invalid();
      UI.shake();
      UI.renderChamber(board, { text: w + " — not a word. Selection kept, edit it!", cls: "bad" });
      return;
    }
    // Chain first, then score with the (possibly raised) combo.
    combo = comboTimer > 0 ? Math.min(combo + 1, Scoring.COMBO_MAX) : 0;
    var s = Scoring.scoreWord(w, combo);
    score += s.total;
    wordsFound++;
    wordList.push(w);
    if (w.length > longest.length) longest = w;
    if (combo > maxCombo) maxCombo = combo;
    comboTimer = Scoring.COMBO_WINDOW;
    board.consumeSelected();
    Audio.valid(combo);
    UI.popup("+" + s.total + (s.rareCount ? "  RARE!" : ""));
    UI.burst();
    UI.log(w, s.total, s.comboMultiplier);
    var lv = level();
    if (lv > prevLevel) {
      prevLevel = lv;
      Audio.levelUp();
      UI.banner("LEVEL " + lv + " — letters fall faster!");
    }
    refreshPanels();
  }

  function toggleTile(id) {
    if (mode !== "playing") return;
    if (board.isSelected(id)) { board.deselect(id); Audio.deselect(); }
    else if (board.select(id)) { Audio.select(); }
  }

  // ----- main loop -----------------------------------------------------

  function frame(ts) {
    requestAnimationFrame(frame);
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (mode !== "playing" || demoFreeze) return;
    elapsed += dt;
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) { comboTimer = 0; combo = 0; }
    }
    if (!surgeDone && elapsed >= 60) {
      surgeDone = true;
      Audio.surge();
      UI.banner("SURGE — drop rate up! Clear that tray!");
    }
    if (!board.update(dt, difficulty())) {
      refreshPanels();
      gameOver();
      return;
    }
    UI.renderFalling(board);
    UI.renderHUD(hudState());
    UI.renderChamber(board, preview());
  }

  // ----- demo staging (screenshots) ------------------------------------

  function stagePlay() {
    score = 1240; best = 1240; wordsFound = 3; elapsed = 74; surgeDone = true;
    combo = 3; comboTimer = 4.3; maxCombo = 3; prevLevel = level();
    wordList = ["STONE", "JAZZ", "QUIZ"];
    ["R", "E", "A", "C", "T", "O", "P", "S"].forEach(function (ch) {
      board.stageTile(ch, "tray");
    });
    board.stageTile("I", "fall", 1, 64);
    board.stageTile("N", "fall", 4, 196);
    board.stageTile("G", "fall", 5, 26);
    board.stageTile("U", "fall", 2, 292);
    ["R", "E", "A", "C", "T"].forEach(function (ch) {
      var t = board.tray.filter(function (x) { return x.letter === ch; })[0];
      if (t) board.select(t.id);
    });
    UI.log("STONE", 95, 1.0);
    UI.log("JAZZ", 290, 1.25);
    UI.log("QUIZ", 340, 1.5);
    UI.popup("+380", true);
    demoFreeze = true;
    refreshPanels();
    UI.renderFalling(board);
  }

  function stageOver() {
    score = 2860; best = 2860; wordsFound = 14; elapsed = 167;
    longest = "REACTOR"; maxCombo = 8;
    wordList = ["REACTOR", "QUIZ", "JAZZ", "STONE", "PLANT", "BRAVE",
                "CLOUD", "TIGER", "MAPLE", "ORBIT", "FLAME", "QUEST",
                "WIND", "GLOW"];
    ["Q", "U", "I", "V", "E", "R", "S", "A", "L", "P"].forEach(function (ch) {
      board.stageTile(ch, "tray");
    });
    board.stageTile("K", "fall", 3, 318);
    mode = "over";
    UI.setOverStats({
      score: score, best: best, words: wordsFound, longest: longest,
      maxComboMult: Scoring.comboMultiplier(maxCombo),
      elapsed: elapsed, wordList: wordList.slice()
    });
    UI.showOverlay("over");
    refreshPanels();
    UI.renderFalling(board);
  }

  // ----- wiring ---------------------------------------------------------

  function boot() {
    UI.init();
    board.fallHeight = UI.fieldHeight() - 56;
    board.onEvent = function (name) {
      if (name === "dock") { Audio.dock(); refreshPanels(); }
      else if (name === "select" || name === "deselect" ||
               name === "clear" || name === "consume") {
        UI.renderTray(board);
        UI.renderChamber(board, preview());
      }
    };

    document.getElementById("trayTiles").addEventListener("click", function (ev) {
      var t = ev.target.closest(".tile");
      if (t) toggleTile(parseInt(t.dataset.id, 10));
    });
    document.getElementById("chamberWord").addEventListener("click", function (ev) {
      var t = ev.target.closest(".tile");
      if (t && mode === "playing") { board.deselect(parseInt(t.dataset.id, 10)); Audio.deselect(); }
    });
    document.getElementById("btnStart").addEventListener("click", startGame);
    document.getElementById("btnAgain").addEventListener("click", startGame);
    document.getElementById("btnRestart").addEventListener("click", function () { Audio.click(); startGame(); });
    document.getElementById("btnResume").addEventListener("click", resumeGame);
    document.getElementById("btnPause").addEventListener("click", function () {
      if (mode === "playing") pauseGame();
      else if (mode === "paused") resumeGame();
    });
    document.getElementById("btnSubmit").addEventListener("click", submitWord);
    document.getElementById("btnClear").addEventListener("click", function () {
      if (mode === "playing") { board.clearSelection(); Audio.deselect(); }
    });
    var btnSound = document.getElementById("btnSound");
    btnSound.addEventListener("click", function () {
      Audio.setMuted(!Audio.isMuted());
      btnSound.textContent = Audio.isMuted() ? "🔇" : "🔊";
      if (!Audio.isMuted()) { Audio.unlock(); Audio.click(); }
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (mode === "paused" && (ev.key === "p" || ev.key === "P" || ev.key === "Escape")) {
        resumeGame(); ev.preventDefault(); return;
      }
      if (mode !== "playing") return;
      var k = ev.key;
      if (/^[a-zA-Z]$/.test(k)) {
        var letter = k.toUpperCase();
        var t = board.tray.filter(function (x) {
          return x.letter === letter && !board.isSelected(x.id);
        })[0];
        if (t) { board.select(t.id); Audio.select(); }
      } else if (k === "Backspace") {
        if (board.deselectLast()) Audio.deselect();
        ev.preventDefault();
      } else if (k === "Enter") {
        submitWord();
        ev.preventDefault();
      } else if (k === "Escape") {
        board.clearSelection();
      } else if (k === "p" || k === "P") {
        pauseGame();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden && mode === "playing" && !demoFreeze) pauseGame();
    });
    window.addEventListener("resize", function () {
      board.fallHeight = UI.fieldHeight() - 56;
    });

    UI.showOverlay("start");
    refreshPanels();
    UI.renderFalling(board);
    requestAnimationFrame(frame);

    // Debug/testing handle (also used to stage the demo scenes below).
    window.WR.debug = {
      board: board,
      startGame: startGame,
      submitWord: submitWord,
      getState: function () {
        return { mode: mode, score: score, combo: combo,
                 words: wordsFound, elapsed: elapsed };
      }
    };

    var demo = new URLSearchParams(window.location.search).get("demo");
    if (demo === "play") { startGame(); stagePlay(); }
    else if (demo === "over") { stageOver(); }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
