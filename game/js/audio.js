/*
 * audio.js — Synthesized sound effects for Word Reactor.
 *
 * Role: every sound is generated with the WebAudio API (oscillators and
 * gain envelopes); there are no audio files and no network requests.
 * The context is created lazily on the first user gesture (browser
 * autoplay policy). All effects fail silently if audio is unavailable.
 */
(function () {
  "use strict";
  window.WR = window.WR || {};

  var ctx = null;
  var master = null;
  var muted = false;

  function unlock() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return true;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch (e) {
      return false;
    }
  }

  // One enveloped oscillator note.
  function tone(freq, delay, dur, type, vol, slideTo) {
    if (!ctx || muted) return;
    try {
      var t0 = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch (e) { /* audio is decorative; never break the game */ }
  }

  window.WR.Audio = {
    unlock: unlock,
    isMuted: function () { return muted; },
    setMuted: function (m) { muted = !!m; },
    click: function () { tone(520, 0, 0.06, "triangle", 0.12); },
    select: function () { tone(660, 0, 0.07, "triangle", 0.16); },
    deselect: function () { tone(420, 0, 0.06, "triangle", 0.12); },
    dock: function () { tone(240, 0, 0.05, "sine", 0.10); tone(360, 0.01, 0.05, "sine", 0.07); },
    invalid: function () {
      tone(150, 0, 0.16, "sawtooth", 0.14, 90);
      tone(110, 0.02, 0.18, "sawtooth", 0.10, 70);
    },
    valid: function (combo) {
      var base = 440 + Math.min(combo || 0, 8) * 40;
      tone(base, 0, 0.10, "triangle", 0.20);
      tone(base * 1.25, 0.06, 0.10, "triangle", 0.20);
      tone(base * 1.5, 0.12, 0.16, "triangle", 0.22);
    },
    levelUp: function () {
      tone(523, 0, 0.10, "square", 0.10);
      tone(659, 0.08, 0.10, "square", 0.10);
      tone(784, 0.16, 0.18, "square", 0.12);
    },
    surge: function () {
      tone(880, 0, 0.12, "square", 0.14, 660);
      tone(880, 0.16, 0.12, "square", 0.14, 660);
    },
    gameOver: function () {
      tone(392, 0, 0.22, "triangle", 0.20);
      tone(330, 0.18, 0.22, "triangle", 0.20);
      tone(262, 0.36, 0.40, "triangle", 0.22);
      tone(196, 0.55, 0.55, "sine", 0.20);
    }
  };
})();
