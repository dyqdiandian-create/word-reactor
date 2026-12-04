/*
 * ui.js — Rendering for Word Reactor.
 *
 * Role: everything that touches the DOM, and nothing else. The board
 * model (board.js) and the controller (main.js) stay DOM-free / rule-
 * free; this module turns their state into tiles, HUD numbers, combo
 * meters, popups, particle bursts, banners and overlays.
 */
(function () {
  "use strict";
  window.WR = window.WR || {};

  var el = {};          // cached elements by key
  var fallEls = {};     // falling tile id -> element

  function $(id) { return document.getElementById(id); }

  function init() {
    el.field = $("field");
    el.fallLayer = $("fallLayer");
    el.fx = $("fxLayer");
    el.banner = $("banner");
    el.card = $("fieldCard");
    el.chamber = $("chamber");
    el.chamberWord = $("chamberWord");
    el.chamberMeta = $("chamberMeta");
    el.trayTiles = $("trayTiles");
    el.trayCount = $("trayCount");
    el.trayWrap = $("trayWrap");
    el.score = $("hudScore");
    el.best = $("hudBest");
    el.comboMult = $("hudComboMult");
    el.comboFill = $("comboFill");
    el.comboCard = $("comboCard");
    el.level = $("hudLevel");
    el.time = $("hudTime");
    el.words = $("hudWords");
    el.log = $("logList");
    el.overlays = {
      start: $("startOverlay"),
      pause: $("pauseOverlay"),
      over: $("overOverlay")
    };
  }

  function tileEl(tile, cls) {
    var d = document.createElement("div");
    d.className = "tile " + (cls || "") +
      (tile.value >= 8 ? " rare" : tile.value >= 4 ? " warm" : "");
    d.dataset.id = tile.id;
    var letter = document.createElement("span");
    letter.className = "t-letter";
    letter.textContent = tile.letter;
    var val = document.createElement("span");
    val.className = "t-val";
    val.textContent = tile.value;
    d.appendChild(letter);
    d.appendChild(val);
    return d;
  }

  function laneX(lane) {
    var w = el.field.clientWidth / window.WR.Board.LANES;
    return lane * w + (w - 56) / 2;
  }

  function renderFalling(board) {
    var seen = {};
    board.falling.forEach(function (t) {
      seen[t.id] = true;
      var d = fallEls[t.id];
      if (!d) {
        d = tileEl(t, "fall");
        fallEls[t.id] = d;
        el.fallLayer.appendChild(d);
      }
      d.style.transform = "translate(" + laneX(t.lane) + "px," + t.y + "px)";
    });
    Object.keys(fallEls).forEach(function (id) {
      if (!seen[id]) {
        fallEls[id].remove();
        delete fallEls[id];
      }
    });
  }

  function renderTray(board) {
    el.trayTiles.innerHTML = "";
    board.tray.forEach(function (t) {
      var d = tileEl(t, "tray-tile");
      var order = board.selected.indexOf(t.id);
      if (order >= 0) {
        d.classList.add("selected");
        var badge = document.createElement("span");
        badge.className = "t-order";
        badge.textContent = order + 1;
        d.appendChild(badge);
      }
      el.trayTiles.appendChild(d);
    });
    el.trayCount.textContent = board.tray.length + " / " + window.WR.Board.TRAY_MAX;
    el.trayWrap.classList.toggle("danger", board.tray.length >= 8);
    el.trayWrap.classList.toggle("critical", board.tray.length >= 10);
  }

  function renderChamber(board, preview) {
    var tiles = board.selectedTiles();
    el.chamberWord.innerHTML = "";
    if (!tiles.length) {
      var ph = document.createElement("span");
      ph.className = "chamber-empty";
      ph.textContent = "Click tray letters or type to build a word";
      el.chamberWord.appendChild(ph);
    } else {
      tiles.forEach(function (t) { el.chamberWord.appendChild(tileEl(t, "mini")); });
    }
    if (preview) {
      el.chamberMeta.textContent = preview.text;
      el.chamberMeta.className = "chamber-meta " + (preview.cls || "");
    }
  }

  function fmtTime(sec) {
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function renderHUD(s) {
    el.score.textContent = s.score.toLocaleString("en-US");
    el.best.textContent = s.best.toLocaleString("en-US");
    el.level.textContent = s.level;
    el.time.textContent = fmtTime(s.elapsed);
    el.words.textContent = s.words;
    el.comboMult.textContent = "x" + s.comboMult.toFixed(2);
    el.comboFill.style.width = Math.round(s.comboFrac * 100) + "%";
    el.comboCard.classList.toggle("hot", s.combo > 0);
  }

  function chamberCenter() {
    return {
      x: el.chamber.offsetLeft + el.chamber.offsetWidth / 2,
      y: el.chamber.offsetTop + 10
    };
  }

  function popup(text, sticky) {
    var c = chamberCenter();
    var d = document.createElement("div");
    d.className = "popup" + (sticky ? " sticky" : "");
    d.textContent = text;
    d.style.left = c.x + "px";
    d.style.top = c.y + "px";
    el.fx.appendChild(d);
    if (!sticky) setTimeout(function () { d.remove(); }, 950);
    return d;
  }

  function burst() {
    var c = chamberCenter();
    for (var i = 0; i < 14; i++) {
      var p = document.createElement("span");
      p.className = "particle";
      var ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
      var dist = 46 + Math.random() * 60;
      p.style.left = c.x + "px";
      p.style.top = (c.y + 26) + "px";
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", Math.sin(ang) * dist - 20 + "px");
      el.fx.appendChild(p);
      setTimeout(function (node) { node.remove(); }, 700, p);
    }
  }

  function shake() {
    el.card.classList.remove("shake");
    void el.card.offsetWidth; // restart the animation
    el.card.classList.add("shake");
  }

  function banner(text, sticky) {
    if (!text) {
      el.banner.classList.remove("show");
      el.banner.textContent = "";
      return;
    }
    el.banner.textContent = text;
    el.banner.classList.add("show");
    if (!sticky) setTimeout(function () { banner(null); }, 1600);
  }

  function log(word, pts, mult) {
    var li = document.createElement("li");
    var w = document.createElement("span");
    w.className = "log-word";
    w.textContent = word;
    var p = document.createElement("span");
    p.className = "log-pts";
    p.textContent = "+" + pts + (mult > 1 ? "  (x" + mult.toFixed(2) + ")" : "");
    li.appendChild(w);
    li.appendChild(p);
    el.log.insertBefore(li, el.log.firstChild);
    while (el.log.children.length > 6) el.log.removeChild(el.log.lastChild);
  }

  function clearLog() { el.log.innerHTML = ""; }

  function showOverlay(name) {
    Object.keys(el.overlays).forEach(function (k) {
      el.overlays[k].classList.toggle("show", k === name);
    });
  }

  function setOverStats(s) {
    $("ovScore").textContent = s.score.toLocaleString("en-US");
    $("ovBest").textContent = s.best.toLocaleString("en-US");
    $("ovWords").textContent = s.words;
    $("ovLongest").textContent = s.longest || "—";
    $("ovCombo").textContent = "x" + s.maxComboMult.toFixed(2);
    $("ovTime").textContent = fmtTime(s.elapsed);
    var chips = $("ovWordChips");
    chips.innerHTML = "";
    s.wordList.forEach(function (w) {
      var c = document.createElement("span");
      c.className = "chip";
      c.textContent = w;
      chips.appendChild(c);
    });
  }

  window.WR.UI = {
    init: init,
    tileEl: tileEl,
    renderFalling: renderFalling,
    renderTray: renderTray,
    renderChamber: renderChamber,
    renderHUD: renderHUD,
    popup: popup,
    burst: burst,
    shake: shake,
    banner: banner,
    log: log,
    clearLog: clearLog,
    showOverlay: showOverlay,
    setOverStats: setOverStats,
    fmtTime: fmtTime,
    fieldHeight: function () { return el.field.clientHeight; }
  };
})();
