/* ============================================================
   judge.js — code runners + scoring
     - JavaScript: sandboxed Web Worker w/ timeout (offline)
     - Python: Pyodide (loaded from CDN on first use)
     - C / C++: Judge0 (needs a free API key, set in Settings)
   Exposes window.Judge
   ============================================================ */
(function () {
  "use strict";
  const U = window.Util;

  const JS_TIMEOUT = 3000;

  // ---- JavaScript sandbox (worker source) --------------------------
  const workerSrc = [
    "self.onmessage=function(e){",
    "  var code=e.data.code, input=e.data.input; var out='';",
    "  function print(){var s='';for(var i=0;i<arguments.length;i++){s+=(i?' ':'')+String(arguments[i]);}out+=s;}",
    "  function println(){print.apply(null,arguments);out+='\\n';}",
    "  var _lines=input.split(/\\r?\\n/),_li=0;",
    "  function readline(){return _li<_lines.length?_lines[_li++]:'';}",
    "  var _toks=input.split(/\\s+/).filter(function(t){return t.length;}),_ti=0;",
    "  function nextToken(){return _toks[_ti++];}",
    "  function nextInt(){return parseInt(nextToken(),10);}",
    "  var console={log:function(){println.apply(null,arguments);},error:function(){},warn:function(){},info:function(){}};",
    "  try{",
    "    var fn=new Function('input','print','println','readline','nextToken','nextInt','console',code);",
    "    fn(input,print,println,readline,nextToken,nextInt,console);",
    "    self.postMessage({stdout:out});",
    "  }catch(err){ self.postMessage({stdout:out,error:(err&&err.stack)?String(err.stack):String(err)}); }",
    "};",
  ].join("\n");

  function runJSWorker(code, input, timeoutMs) {
    return new Promise(function (resolve) {
      let url, w;
      try {
        const blob = new Blob([workerSrc], { type: "application/javascript" });
        url = URL.createObjectURL(blob);
        w = new Worker(url);
      } catch (e) {
        return resolve(runJSMainThread(code, input)); // file:// fallback
      }
      let done = false;
      const t0 = performance.now();
      const timer = setTimeout(function () {
        if (done) return; done = true;
        try { w.terminate(); URL.revokeObjectURL(url); } catch (e) {}
        resolve({ stdout: "", error: "Time Limit Exceeded (" + timeoutMs + " ms) — likely an infinite loop." });
      }, timeoutMs);
      w.onmessage = function (e) {
        if (done) return; done = true;
        clearTimeout(timer);
        try { w.terminate(); URL.revokeObjectURL(url); } catch (er) {}
        const r = e.data || {}; r.timeMs = Math.round(performance.now() - t0);
        resolve(r);
      };
      w.onerror = function (e) {
        if (done) return; done = true;
        clearTimeout(timer);
        try { w.terminate(); URL.revokeObjectURL(url); } catch (er) {}
        resolve({ stdout: "", error: e.message || "Worker error" });
      };
      w.postMessage({ code: code, input: input });
    });
  }

  // Fallback when Workers are blocked (e.g. opened via file://). No timeout.
  function runJSMainThread(code, input) {
    let out = "";
    function print() { let s = ""; for (let i = 0; i < arguments.length; i++) s += (i ? " " : "") + String(arguments[i]); out += s; }
    function println() { print.apply(null, arguments); out += "\n"; }
    const _lines = input.split(/\r?\n/); let _li = 0;
    function readline() { return _li < _lines.length ? _lines[_li++] : ""; }
    const _toks = input.split(/\s+/).filter((t) => t.length); let _ti = 0;
    function nextToken() { return _toks[_ti++]; }
    function nextInt() { return parseInt(nextToken(), 10); }
    const con = { log: function () { println.apply(null, arguments); }, error: function () {}, warn: function () {}, info: function () {} };
    try {
      const fn = new Function("input", "print", "println", "readline", "nextToken", "nextInt", "console", code);
      fn(input, print, println, readline, nextToken, nextInt, con);
      return { stdout: out };
    } catch (err) {
      return { stdout: out, error: (err && err.stack) ? String(err.stack) : String(err) };
    }
  }

  // ---- Python via Pyodide ------------------------------------------
  let pyodidePromise = null;
  const PYODIDE_VER = "v0.26.4";
  function loadPyodide_() {
    if (pyodidePromise) return pyodidePromise;
    pyodidePromise = new Promise(function (resolve, reject) {
      if (window.loadPyodide) {
        window.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/" + PYODIDE_VER + "/full/" }).then(resolve, reject);
        return;
      }
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/pyodide/" + PYODIDE_VER + "/full/pyodide.js";
      s.onload = function () {
        window.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/" + PYODIDE_VER + "/full/" }).then(resolve, reject);
      };
      s.onerror = function () { reject(new Error("Could not load Python (no internet?). Use JavaScript for offline practice.")); };
      document.head.appendChild(s);
    });
    return pyodidePromise;
  }
  function pyodideReady() { return !!pyodidePromise; }

  async function runPython(code, input) {
    let py;
    try { py = await loadPyodide_(); } catch (e) { return { stdout: "", error: String(e.message || e) }; }
    py.globals.set("__user_code", code);
    py.globals.set("__test_input", input);
    const harness =
      "import sys, io, traceback\n" +
      "def __run():\n" +
      "    _in = io.StringIO(__test_input)\n" +
      "    _out = io.StringIO()\n" +
      "    _oi, _oo = sys.stdin, sys.stdout\n" +
      "    sys.stdin, sys.stdout = _in, _out\n" +
      "    err = ''\n" +
      "    ns = {'__name__': '__main__'}\n" +
      "    try:\n" +
      "        exec(__user_code, ns)\n" +
      "    except SystemExit:\n" +
      "        pass\n" +
      "    except Exception:\n" +
      "        err = traceback.format_exc()\n" +
      "    finally:\n" +
      "        sys.stdin, sys.stdout = _oi, _oo\n" +
      "    return (_out.getvalue(), err)\n" +
      "__result = __run()\n";
    try {
      const t0 = performance.now();
      await py.runPythonAsync(harness);
      const res = py.globals.get("__result");
      const stdout = res.get(0);
      const err = res.get(1);
      if (res.destroy) res.destroy();
      return { stdout: stdout, error: err ? err : undefined, timeMs: Math.round(performance.now() - t0) };
    } catch (e) {
      return { stdout: "", error: String(e.message || e) };
    }
  }

  // ---- C / C++ via Judge0 ------------------------------------------
  const JUDGE0_LANG = { c: 50, cpp: 54 };
  async function runJudge0(langId, code, input) {
    const key = window.Storage.getSetting("judge0Key", "");
    const host = window.Storage.getSetting("judge0Host", "judge0-ce.p.rapidapi.com");
    if (!key) return { stdout: "", error: "No Judge0 API key set. Open Settings → paste a free RapidAPI Judge0 key to run C / C++." };
    const url = "https://" + host + "/submissions?base64_encoded=false&wait=true&fields=stdout,stderr,compile_output,status,time";
    try {
      const resp = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", "X-RapidAPI-Key": key, "X-RapidAPI-Host": host },
        body: JSON.stringify({ source_code: code, language_id: langId, stdin: input }),
      });
      if (!resp.ok) {
        if (resp.status === 429) return { stdout: "", error: "Judge0 rate limit hit (HTTP 429). Wait a bit — the free quota is small. Offline JS/Python have no limit." };
        return { stdout: "", error: "Judge0 HTTP " + resp.status + " — check your API key, host, and quota." };
      }
      const data = await resp.json();
      if (data.compile_output) return { stdout: "", error: "Compilation error:\n" + data.compile_output, compile: true };
      if (data.stderr) return { stdout: data.stdout || "", error: "Runtime error:\n" + data.stderr };
      return { stdout: data.stdout || "", timeMs: data.time ? Math.round(parseFloat(data.time) * 1000) : undefined };
    } catch (e) {
      return { stdout: "", error: "Judge0 request failed (" + (e.message || e) + "). This is usually network/CORS — check your connection." };
    }
  }

  // ---- C / C++ via Wandbox (FREE — no key, no card, no signup) ------
  const WANDBOX_URL = "https://wandbox.org/api/compile.json";
  const WANDBOX_COMPILER = { c: "gcc-13.2.0-c", cpp: "gcc-13.2.0" };
  let wbLast = 0;
  async function wbThrottle() {
    const w = Math.max(0, 150 - (Date.now() - wbLast));
    if (w) await new Promise((r) => setTimeout(r, w));
    wbLast = Date.now();
  }
  // infra hiccups on the free server (container couldn't spawn etc.) — NOT the user's code
  function isTransientMsg(s) { return /OCI runtime|Resource temporarily unavailable|crun:|runc:|cannot allocate memory|too many open files|No such file or directory.*\/sandbox/i.test(s || ""); }
  async function runWandbox(lang, code, input) {
    const t0 = performance.now();
    let last = "";
    // A full submit fires several sequential compiles on a free server, which
    // occasionally fails to spin up a container. Retry those transient errors.
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        await wbThrottle();
        const resp = await fetch(WANDBOX_URL, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ compiler: WANDBOX_COMPILER[lang] || WANDBOX_COMPILER.c, code: code, stdin: input || "", save: false }),
        });
        if (!resp.ok) {
          last = resp.status === 429 ? "Rate limited by the free compiler server" : "Compiler server HTTP " + resp.status;
          if (resp.status === 429 || resp.status >= 500) { await backoff(attempt); continue; } // transient
          return { stdout: "", error: last + " — try again in a moment." };
        }
        const d = await resp.json();
        const compErr = (d.compiler_error || "").trim();
        const progErr = (d.program_error || "").trim();
        const exit = parseInt(d.status, 10);
        // transient infra failure (server busy) -> retry, don't blame the code
        if (isTransientMsg(compErr) || isTransientMsg(progErr) || exit === 126) { last = "Free compiler server is busy"; await backoff(attempt); continue; }
        // a real compile failure shows "error:" in the compiler output
        if (/error:/i.test(compErr)) return { stdout: "", error: "Compilation error:\n" + compErr, compile: true };
        if (d.signal) return { stdout: d.program_output || "", error: "Runtime error: killed by " + d.signal + " (time / memory limit?)" };
        if (!isNaN(exit) && exit !== 0) return { stdout: d.program_output || "", error: "Runtime error (exit " + exit + "):\n" + progErr };
        return { stdout: d.program_output || "", timeMs: Math.round(performance.now() - t0) };
      } catch (e) {
        last = "Compiler request failed (" + (e.message || e) + ")";
        await backoff(attempt);
      }
    }
    return { stdout: "", error: (last || "Compiler request failed") + ". The free compiler server is busy — wait a few seconds and resubmit (your code is fine)." };
  }
  function backoff(attempt) { return new Promise((r) => setTimeout(r, 500 * (attempt + 1))); }

  // ---- unified run -------------------------------------------------
  function run(language, code, input) {
    if (language === "javascript") return runJSWorker(code, input, JS_TIMEOUT);
    if (language === "python") return runPython(code, input);
    if (language === "c" || language === "cpp") {
      const engine = window.Storage.getSetting("cengine", "wandbox");
      const key = window.Storage.getSetting("judge0Key", "");
      if (engine === "judge0" && key) return runJudge0(JUDGE0_LANG[language], code, input);
      return runWandbox(language, code, input);
    }
    return Promise.resolve({ stdout: "", error: "Unknown language: " + language });
  }

  // ---- judging a whole problem -------------------------------------
  // mode: "samples" -> only sample cases; "submit" -> samples + hidden tests
  async function judge(problem, language, code, mode, onProgress) {
    const cases = [];
    problem.samples.forEach((s, i) => cases.push({ label: "Sample " + (i + 1), input: s.input, expected: s.output, sample: true }));
    if (mode === "submit") {
      problem.tests.forEach((t, i) => cases.push({ label: "Test " + (i + 1), input: t.input, expected: t.output, sample: false }));
    }

    const results = [];
    let passed = 0;
    let ci = 0;
    for (const c of cases) {
      ci++;
      if (onProgress) onProgress(ci, cases.length);
      const r = await run(language, code, c.input);
      let ok = false, diagnosis = null, cmp = null;
      if (r.error) {
        diagnosis = r.compile ? "Your code did not compile — fix the syntax/types above." : "Your program errored before finishing this case.";
      } else {
        cmp = U.compare(c.expected, r.stdout || "");
        ok = cmp.ok;
        if (!ok) {
          try { diagnosis = problem.diagnose ? problem.diagnose(c.expected, r.stdout || "", cmp) : null; } catch (e) { diagnosis = null; }
        }
      }
      if (ok) passed++;
      results.push({
        label: c.label, sample: c.sample, ok: ok,
        input: c.input, expected: c.expected, got: r.stdout || "",
        error: r.error || null, timeMs: r.timeMs, diff: cmp && !cmp.ok ? cmp : null, diagnosis: diagnosis,
      });
    }
    const total = cases.length;
    const score = total ? Math.round((passed / total) * 100) : 0;
    return { score: score, passed: passed, total: total, allOk: passed === total && total > 0, results: results, mode: mode };
  }

  window.Judge = { run, judge, loadPyodide: loadPyodide_, pyodideReady };
})();
