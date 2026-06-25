/* ============================================================
   app.js — UI controller (practice / theory / progress / settings)
   ============================================================ */
(function () {
  "use strict";
  const U = window.Util, P = window.Problems, Judge = window.Judge, Storage = window.Storage, Theory = window.Theory;
  const $ = (id) => document.getElementById(id);
  const esc = U.escapeHtml;

  const state = { problem: null, codeByLang: {}, hintIndex: 0, busy: false };
  let cm = null;

  /* ---------------- editor ---------------- */
  function initEditor() {
    const ta = $("editor");
    if (window.CodeMirror) {
      cm = CodeMirror.fromTextArea(ta, {
        lineNumbers: true, theme: "material-darker", mode: "javascript",
        autoCloseBrackets: true, matchBrackets: true, indentUnit: 2, tabSize: 2, lineWrapping: false,
      });
    }
  }
  function setMode(lang) {
    if (!cm) return;
    const mode = lang === "python" ? "python" : lang === "c" ? "text/x-csrc" : lang === "cpp" ? "text/x-c++src" : "javascript";
    cm.setOption("mode", mode);
  }
  function getCode() { return cm ? cm.getValue() : $("editor").value; }
  function setCode(v) { if (cm) { cm.setValue(v); } else { $("editor").value = v; } }
  function starterCode(lang) {
    if (!state.problem) return "";
    const s = state.problem.starters;
    if (lang === "cpp") return s.c;
    return s[lang] || s.javascript;
  }
  function saveCurrentCode() { if (state.problem) state.codeByLang[$("langSelect").value] = getCode(); }

  /* ---------------- problem rendering ---------------- */
  function renderProblem(p) {
    const samplesHtml = p.samples.map((s, i) => `
      <div class="sample">
        <div class="sample-head">Sample ${i + 1}</div>
        <div class="sample-io">
          <div class="col"><div class="lbl">Input</div><pre>${esc(s.input)}</pre></div>
          <div class="col"><div class="lbl">Output</div><pre>${esc(s.output)}</pre></div>
        </div>
        ${s.explanation ? `<div class="sample-expl">${esc(s.explanation)}</div>` : ""}
      </div>`).join("");

    const diffLabel = { easy: "🟢 Easy", medium: "🟡 Medium", hard: "🔴 Hard" }[p.difficulty || "medium"];
    $("problemPanel").innerHTML = `
      <div class="prob-badges">
        <span class="badge topic">${esc(p.topic)}</span>
        <span class="badge struct">Required: ${esc(p.structure)}</span>
        <span class="badge diff ${esc(p.difficulty || "medium")}">${diffLabel}</span>
      </div>
      <h2 class="prob-title">${esc(p.title)}</h2>
      <p class="prob-story">${esc(p.story)}</p>
      <div class="prob-section"><h4>Input Format</h4><pre class="io-format">${esc(p.inputFormat)}</pre></div>
      <div class="prob-section"><h4>Output Format</h4><pre class="io-format">${esc(p.outputFormat)}</pre></div>
      <div class="prob-section"><h4>Constraints</h4><ul class="constraints">${p.constraints.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>
      <div class="prob-section"><h4>Samples</h4>${samplesHtml}</div>
    `;
    $("problemPanel").scrollTop = 0;
    $("seedTag").textContent = "#" + p.seed + " · " + p.templateId;
  }

  function newProblem(opts) {
    opts = opts || {};
    if (opts.topic === undefined) opts.topic = $("topicSelect").value;
    if (opts.difficulty === undefined) opts.difficulty = $("diffSelect").value;
    const p = P.generate(opts);
    state.problem = p;
    state.codeByLang = {};
    state.hintIndex = 0;
    renderProblem(p);
    // load starter for current language
    const lang = $("langSelect").value;
    setCode(starterCode(lang));
    setMode(lang);
    $("results").innerHTML = "";
    $("hintBox").hidden = true;
    $("solutionBox").hidden = true;
    if (cm) setTimeout(() => cm.refresh(), 0);
  }

  /* ---------------- results rendering ---------------- */
  function verdictHtml(result, mode) {
    const cls = result.allOk ? "ok" : result.score > 0 ? "partial" : "fail";
    const word = result.allOk ? "CORRECT" : result.score > 0 ? "PARTIAL" : "WRONG ANSWER";
    const scope = mode === "samples" ? "Samples" : "All tests";
    return `<div class="verdict ${cls}">
      <span>${word} (${result.score})</span>
      <span class="vscore">${scope}: ${result.passed}/${result.total} passed</span>
    </div>`;
  }

  function caseHtml(c, idx, openFirstFail) {
    const ok = c.ok;
    const open = !ok && openFirstFail ? " open" : "";
    let body = "";
    if (c.error) {
      body = `<div class="errbox">${esc(c.error)}</div>`;
      if (c.diagnosis) body += `<div class="diagnosis">${esc(c.diagnosis)}</div>`;
    } else if (!ok) {
      body = `<div class="case-grid">
          <div><div class="lbl">Input</div><pre class="io-box">${esc(c.input)}</pre></div>
          <div></div>
          <div><div class="lbl">Expected</div><pre class="io-box exp">${esc(c.expected) || "<em>(empty)</em>"}</pre></div>
          <div><div class="lbl">Your output</div><pre class="io-box got">${esc(c.got) || "<em>(empty)</em>"}</pre></div>
        </div>`;
      if (c.diagnosis) body += `<div class="diagnosis">${esc(c.diagnosis)}</div>`;
    } else {
      body = `<div class="case-grid">
          <div><div class="lbl">Input</div><pre class="io-box">${esc(c.input)}</pre></div>
          <div><div class="lbl">Output</div><pre class="io-box exp">${esc(c.got)}</pre></div>
        </div>`;
    }
    const meta = c.error ? "error" : ok ? (c.timeMs != null ? c.timeMs + " ms" : "passed") : "wrong";
    return `<div class="case ${ok ? "ok" : "bad"}${open}" data-idx="${idx}">
      <div class="case-head"><span class="case-dot"></span><span>${esc(c.label)}</span><span class="meta">${esc(meta)}</span></div>
      <div class="case-body">${body}</div>
    </div>`;
  }

  function renderResults(result, mode) {
    let firstFailSeen = false;
    const cases = result.results.map((c, i) => {
      const openIt = !c.ok && !firstFailSeen;
      if (openIt) firstFailSeen = true;
      return caseHtml(c, i, openIt);
    }).join("");
    $("results").innerHTML = verdictHtml(result, mode) + cases;
  }

  /* ---------------- run / submit ---------------- */
  function setBusy(b) {
    state.busy = b;
    ["runBtn", "submitBtn", "newProblemBtn", "recommendBtn", "resetCodeBtn"].forEach((id) => { $(id).disabled = b; });
  }

  async function doJudge(mode) {
    if (!state.problem || state.busy) return;
    saveCurrentCode();
    const lang = $("langSelect").value;
    const code = getCode();
    const status = $("runStatus");
    setBusy(true);
    const cLang = lang === "c" || lang === "cpp";
    if (lang === "python" && !Judge.pyodideReady()) status.textContent = "Loading Python runtime (first run only)…";
    else if (cLang) status.textContent = "Compiling & running (C/C++ is slower — each test compiles)…";
    else status.textContent = mode === "submit" ? "Judging all tests…" : "Running samples…";
    status.classList.add("spin");
    const onProgress = cLang ? (i, n) => { status.textContent = "Compiling & running… test " + i + "/" + n; } : null;
    try {
      const result = await Judge.judge(state.problem, lang, code, mode, onProgress);
      renderResults(result, mode);
      if (mode === "submit") { Storage.recordSubmission(state.problem, result, lang); refreshChips(); }
    } catch (e) {
      $("results").innerHTML = `<div class="errbox">${esc(String(e && e.stack || e))}</div>`;
    } finally {
      setBusy(false);
      status.textContent = "";
      status.classList.remove("spin");
    }
  }

  /* ---------------- hints / solution ---------------- */
  function showHint() {
    if (!state.problem) return;
    const hints = state.problem.hints || [];
    if (!hints.length) return;
    const box = $("hintBox");
    box.hidden = false;
    const i = Math.min(state.hintIndex, hints.length - 1);
    box.innerHTML = `<h4>💡 Hint ${i + 1} of ${hints.length}</h4><p>${esc(hints[i])}</p>
      <div class="hctr">${i < hints.length - 1 ? "Click Hint again for the next nudge." : "That's the last hint — try the solution if you're stuck."}</div>`;
    if (state.hintIndex < hints.length - 1) state.hintIndex++;
  }
  function showSolution() {
    if (!state.problem) return;
    if (!confirm("Reveal the full reference solution? Try the hints first — you learn more by struggling a little.")) return;
    const ref = state.problem.reference || {};
    const box = $("solutionBox");
    box.hidden = false;
    box.innerHTML = `<h4>📖 Reference solution (C)</h4>
      ${ref.note ? `<div class="note">${esc(ref.note)}</div>` : ""}
      <pre>${esc(ref.c || "No reference available.")}</pre>`;
  }

  /* ---------------- header chips ---------------- */
  function refreshChips() {
    const s = Storage.getState();
    const lv = Storage.level(s.xp);
    $("levelText").textContent = "Lv " + lv.level + " · " + s.xp + " XP";
    $("streakText").textContent = s.streak.count + (s.streak.count === 1 ? " day" : " days");
  }

  /* ---------------- theory ---------------- */
  let currentQ = null, answered = false;
  function renderTheory() {
    answered = false;
    currentQ = Theory.random($("theoryTopic").value);
    const q = currentQ;
    $("theoryCard").innerHTML = `
      <div class="qtopic">${esc(q.topic)}</div>
      <div class="qtext">${esc(q.q)}</div>
      <div id="optList">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>
      <div id="explainSlot"></div>
      <div class="qnext" id="qnextSlot"></div>`;
    updateTheoryScore();
  }
  function answerTheory(i) {
    if (answered) return;
    answered = true;
    const q = currentQ;
    const correct = i === q.answer;
    const opts = $("optList").querySelectorAll(".opt");
    opts.forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.answer) b.classList.add("correct");
      else if (idx === i) b.classList.add("wrong");
    });
    $("explainSlot").innerHTML = `<div class="explain-box">${correct ? "✅ Correct! " : "❌ Not quite. "}${esc(q.explain)}</div>`;
    $("qnextSlot").innerHTML = `<button class="btn primary" id="nextQ">Next question →</button>`;
    $("nextQ").addEventListener("click", renderTheory);
    Storage.recordTheory(q.topic, correct);
    refreshChips();
    updateTheoryScore();
  }
  function updateTheoryScore() {
    const t = Storage.getState().theory;
    $("theoryScore").textContent = t.answered ? `${t.correct}/${t.answered} correct` : "";
  }

  /* ---------------- progress ---------------- */
  function colorFor(m) { return m >= 70 ? "var(--green)" : m >= 40 ? "var(--amber)" : m > 0 ? "var(--red)" : "#2a3547"; }
  function renderProgress() {
    const s = Storage.getState();
    const lv = Storage.level(s.xp);
    const totalSolved = Object.keys(s.solved).filter((k) => s.solved[k] === 100).length;
    const reco = Storage.recommendTopic();

    const masteryRows = Storage.TOPICS.map((t) => {
      const m = s.topics[t];
      const label = m.attempts === 0 ? "untried" : m.mastery + "%";
      return `<div class="mastery-row">
        <div class="name">${esc(t)}</div>
        <div class="mbar"><div style="width:${m.mastery}%;background:${colorFor(m.mastery)}"></div></div>
        <div class="pct">${label} · ${m.attempts} try${m.attempts === 1 ? "" : "s"}</div>
      </div>`;
    }).join("");

    const acts = s.activity.slice(0, 12).map((a) => `
      <div class="act-row">
        <span class="pill ${a.allOk ? "ok" : "no"}">${a.allOk ? "AC" : a.score}</span>
        <span>${esc(a.title)}</span>
        <span class="a-topic">${esc(a.topic)} · ${esc(a.language)}</span>
        <span class="a-score">${a.score}</span>
      </div>`).join("") || `<div class="act-row"><span class="a-topic">No submissions yet — go solve one!</span></div>`;

    $("progressWrap").innerHTML = `
      <div class="prog-top">
        <div class="metric"><div class="lbl">Level</div><div class="big">${lv.level}</div>
          <div class="xpbar"><div style="width:${lv.pct}%"></div></div>
          <div class="muted" style="margin-top:6px">${lv.into}/${lv.need} XP to next</div></div>
        <div class="metric"><div class="lbl">Total XP</div><div class="big">${s.xp}</div></div>
        <div class="metric"><div class="lbl">Streak</div><div class="big">🔥 ${s.streak.count}</div><div class="muted">${s.streak.lastDay ? "last: " + s.streak.lastDay : "start today!"}</div></div>
        <div class="metric"><div class="lbl">Problems Aced</div><div class="big">${totalSolved}</div></div>
        ${window.Basics ? `<div class="metric"><div class="lbl">Foundations</div><div class="big">${window.Basics.stats().done}/${window.Basics.stats().total}</div></div>` : ""}
      </div>

      <div class="reco">
        <span style="font-size:24px">🎯</span>
        <span class="txt">Your weakest / least-practiced area is <b>${esc(reco)}</b>. Drill it next.</span>
        <span class="grow"></span>
        <button class="btn primary" id="recoGo">Practice ${esc(reco)}</button>
      </div>

      <div class="section-title">Topic mastery</div>
      ${masteryRows}

      <div class="section-title">Recent activity</div>
      <div class="activity">${acts}</div>
    `;
    const go = $("recoGo");
    if (go) go.addEventListener("click", () => { $("topicSelect").value = reco; switchView("practice"); newProblem({ topic: reco }); });
  }

  /* ---------------- settings ---------------- */
  function loadSettings() {
    $("cengineSelect").value = Storage.getSetting("cengine", "piston");
    $("judge0Key").value = Storage.getSetting("judge0Key", "");
    $("judge0Host").value = Storage.getSetting("judge0Host", "judge0-ce.p.rapidapi.com");
    $("defaultLang").value = Storage.getSetting("language", "javascript");
  }

  /* ---------------- view switching ---------------- */
  function switchView(name) {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.view === name));
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + name));
    if (name === "practice" && cm) setTimeout(() => cm.refresh(), 0);
    if (name === "progress") renderProgress();
    if (name === "theory" && !currentQ) renderTheory();
    if (name === "settings") loadSettings();
    if (name === "cram" && window.Cram) window.Cram.show();
    if (name === "basics" && window.Basics) window.Basics.show();
    if (name === "trees" && window.Trees) window.Trees.show();
    if (name === "freezone" && window.FreeZone) window.FreeZone.show();
  }

  /* ---------------- wire up ---------------- */
  function wire() {
    document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => switchView(t.dataset.view)));

    $("newProblemBtn").addEventListener("click", () => newProblem({ topic: $("topicSelect").value }));
    $("recommendBtn").addEventListener("click", () => {
      const t = Storage.recommendTopic();
      $("topicSelect").value = t;
      newProblem({ topic: t });
    });

    $("langSelect").addEventListener("change", function () {
      // preserve code per language
      const newLang = this.value;
      // save under the PREVIOUS language: we stored it on every action; save current too
      // (we read current editor and assign to new lang's slot only if empty)
      const prevCode = getCode();
      // figure out previous language: we keep last in dataset
      const prev = this.dataset.prev || "javascript";
      if (state.problem) state.codeByLang[prev] = prevCode;
      this.dataset.prev = newLang;
      const next = (state.codeByLang[newLang] != null) ? state.codeByLang[newLang] : starterCode(newLang);
      setCode(next);
      setMode(newLang);
    });
    $("langSelect").dataset.prev = $("langSelect").value;

    $("resetCodeBtn").addEventListener("click", () => {
      const lang = $("langSelect").value;
      if (confirm("Reload the starter template for " + lang + "? Your current code will be replaced.")) {
        setCode(starterCode(lang));
      }
    });

    $("runBtn").addEventListener("click", () => doJudge("samples"));
    $("submitBtn").addEventListener("click", () => doJudge("submit"));
    $("hintBtn").addEventListener("click", showHint);
    $("solutionBtn").addEventListener("click", showSolution);

    // expand/collapse test cases
    $("results").addEventListener("click", (e) => {
      const head = e.target.closest(".case-head");
      if (head) head.parentElement.classList.toggle("open");
    });

    // theory option clicks
    $("theoryCard").addEventListener("click", (e) => {
      const opt = e.target.closest(".opt");
      if (opt && !opt.disabled) answerTheory(parseInt(opt.dataset.i, 10));
    });
    $("theoryTopic").addEventListener("change", renderTheory);

    // settings
    $("saveJudge0").addEventListener("click", () => {
      Storage.setSetting("cengine", $("cengineSelect").value);
      Storage.setSetting("judge0Key", $("judge0Key").value.trim());
      Storage.setSetting("judge0Host", $("judge0Host").value.trim() || "judge0-ce.p.rapidapi.com");
      const msg = $("judge0Saved"); msg.textContent = "Saved ✓";
      setTimeout(() => (msg.textContent = ""), 2000);
    });
    $("defaultLang").addEventListener("change", function () { Storage.setSetting("language", this.value); });
    $("resetProgress").addEventListener("click", () => {
      if (confirm("Erase ALL progress on this device? This cannot be undone.")) {
        Storage.resetAll(); refreshChips(); renderProgress(); updateTheoryScore();
        alert("Progress reset.");
      }
    });
  }

  /* ---------------- boot ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initEditor();
    wire();
    refreshChips();
    // default language from settings
    const lang = Storage.getSetting("language", "javascript");
    $("langSelect").value = lang;
    $("langSelect").dataset.prev = lang;
    setMode(lang);
    // start with a problem so the screen isn't empty
    newProblem({ topic: "" });
  });
})();
