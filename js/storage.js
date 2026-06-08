/* ============================================================
   storage.js — localStorage-backed progress, mastery, settings
   Exposes window.Storage
   ============================================================ */
(function () {
  "use strict";
  const U = window.Util;
  const KEY = "dsa_prep_v1";

  const TOPICS = ["Heap", "AVL", "B-Tree", "Red-Black Tree", "Disjoint Set"];

  function blank() {
    const topics = {};
    TOPICS.forEach((t) => (topics[t] = { attempts: 0, solves: 0, best: 0, mastery: 0 }));
    return {
      settings: { cengine: "wandbox", judge0Key: "", judge0Host: "judge0-ce.p.rapidapi.com", language: "javascript" },
      xp: 0,
      streak: { count: 0, lastDay: null },
      topics: topics,
      solved: {},      // problemId -> bestScore
      activity: [],    // recent submissions
      theory: { answered: 0, correct: 0 },
    };
  }

  let state = null;
  function load() {
    if (state) return state;
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? Object.assign(blank(), JSON.parse(raw)) : blank();
      // make sure all topics exist (in case of older saves)
      const b = blank();
      state.settings = Object.assign(b.settings, state.settings || {});
      TOPICS.forEach((t) => { if (!state.topics[t]) state.topics[t] = b.topics[t]; });
    } catch (e) {
      state = blank();
    }
    return state;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function getSetting(k, dflt) {
    const s = load();
    return s.settings[k] !== undefined && s.settings[k] !== "" ? s.settings[k] : (dflt !== undefined ? dflt : s.settings[k]);
  }
  function setSetting(k, v) { load().settings[k] = v; save(); }

  function bumpStreak() {
    const s = load();
    const today = U.todayKey();
    if (s.streak.lastDay === today) return;
    if (s.streak.lastDay && U.daysBetween(s.streak.lastDay, today) === 1) s.streak.count += 1;
    else s.streak.count = 1;
    s.streak.lastDay = today;
  }

  // record a SUBMIT (all tests). Updates mastery, xp, streak, activity.
  function recordSubmission(problem, result, language) {
    const s = load();
    const topic = problem.topic;
    const t = s.topics[topic] || (s.topics[topic] = { attempts: 0, solves: 0, best: 0, mastery: 0 });
    t.attempts += 1;
    if (result.allOk) t.solves += 1;
    t.best = Math.max(t.best, result.score);
    // exponential moving average of mastery
    t.mastery = Math.round(t.mastery * 0.6 + result.score * 0.4);

    // xp: score points, a bonus for a clean solve, scaled by difficulty
    const mult = problem.difficulty === "hard" ? 1.5 : problem.difficulty === "easy" ? 0.7 : 1;
    s.xp += Math.round((result.score + (result.allOk ? 25 : 0)) * mult);

    // solved set keeps the best score per concrete problem
    const prev = s.solved[problem.id] || 0;
    s.solved[problem.id] = Math.max(prev, result.score);

    bumpStreak();

    s.activity.unshift({
      ts: Date.now(), title: problem.title, topic: topic,
      score: result.score, allOk: result.allOk, language: language,
    });
    if (s.activity.length > 60) s.activity.length = 60;

    save();
    return s;
  }

  function recordTheory(topic, correct) {
    const s = load();
    s.theory.answered += 1;
    if (correct) s.theory.correct += 1;
    s.xp += correct ? 10 : 2;
    bumpStreak();
    save();
    return s;
  }

  // weakest topic by mastery (prefer ones with attempts, else least attempted)
  function recommendTopic() {
    const s = load();
    let best = null;
    TOPICS.forEach((t) => {
      const m = s.topics[t];
      const score = m.attempts === 0 ? -1 : m.mastery; // untried first
      if (best === null || score < best.score) best = { topic: t, score: score, attempts: m.attempts };
    });
    return best ? best.topic : TOPICS[0];
  }

  function getState() { return load(); }
  function resetAll() { state = blank(); save(); return state; }

  function level(xp) {
    // gentle curve: level n needs n*150 cumulative
    let lvl = 1, need = 150, acc = 0;
    while (xp >= acc + need) { acc += need; lvl++; need = Math.round(need * 1.25); }
    return { level: lvl, into: xp - acc, need: need, pct: Math.round(((xp - acc) / need) * 100) };
  }

  window.Storage = {
    TOPICS, getSetting, setSetting, recordSubmission, recordTheory,
    recommendTopic, getState, resetAll, level,
  };
})();
