/* ============================================================
   util.js  — seeded RNG, output normalization/comparison, helpers
   Loaded as a classic script. Exposes window.Util
   ============================================================ */
(function () {
  "use strict";

  // Deterministic PRNG (mulberry32) so a (template, seed) pair always
  // reproduces the exact same problem + test cases.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randInt(r, lo, hi) {
    // inclusive lo..hi
    return lo + Math.floor(r() * (hi - lo + 1));
  }

  function choice(r, arr) {
    return arr[Math.floor(r() * arr.length)];
  }

  function shuffle(r, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // `count` unique integers in [lo, hi]
  function uniqueInts(r, count, lo, hi) {
    const pool = [];
    for (let v = lo; v <= hi; v++) pool.push(v);
    return shuffle(r, pool).slice(0, count);
  }

  // ---- output handling -------------------------------------------------
  function normalize(s) {
    if (s == null) return "";
    const lines = String(s).replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/[ \t]+$/g, ""));
    while (lines.length && lines[lines.length - 1] === "") lines.pop();
    return lines.join("\n");
  }

  // Lenient, judge-style comparison. Returns details about the first
  // differing line so we can show a focused correction.
  function compare(expected, got) {
    const e = normalize(expected).split("\n");
    const g = normalize(got).split("\n");
    const n = Math.max(e.length, g.length);
    for (let i = 0; i < n; i++) {
      const a = e[i] === undefined ? null : e[i];
      const b = g[i] === undefined ? null : g[i];
      if (a !== b) {
        return {
          ok: false,
          line: i + 1,
          expected: a,
          got: b,
          expectedLines: e.length,
          gotLines: g.length,
        };
      }
    }
    return { ok: true, expectedLines: e.length, gotLines: g.length };
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function daysBetween(aKey, bKey) {
    const a = new Date(aKey + "T00:00:00");
    const b = new Date(bKey + "T00:00:00");
    return Math.round((b - a) / 86400000);
  }

  window.Util = {
    rng,
    randInt,
    choice,
    shuffle,
    uniqueInts,
    normalize,
    compare,
    escapeHtml,
    todayKey,
    daysBetween,
  };
})();
