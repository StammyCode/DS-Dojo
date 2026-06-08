# ⛩️ DS Dojo — Data Structures Finals Trainer

A better online judge for your second-semester data structures finals
(**AVL trees, B-trees, red-black trees, heaps, disjoint sets**).
You write code *in the browser*, get auto-judged against hidden tests, and —
unlike the bare university judge — you get **targeted corrections, hints, a
reference solution, theory drills, and a progress/mastery system** to actually
help you study.

Problems are **randomly generated story problems** in the exact BINUS
COMP6048001 format (Title → story → Input/Output Format → Constraints naming the
required structure → Samples → Explanation), inspired by your `prob-G / prob-H /
prob-I` PDFs.

---

## ▶ How to run

**Best way (everything works):** double-click **`start.bat`**.
It serves the app at `http://localhost:8000` and opens your browser. Running via
a local server lets the JS sandbox, Python runtime, and Judge0 all work
reliably. (Needs Python, which you already have.)

**Quick way:** double-click `index.html`. The UI + JavaScript practice still
work; Python/Judge0 may be limited because browsers restrict pages opened from
a file path.

---

## ✍️ Languages

| Language     | How it runs                              | Needs internet? | Setup |
|--------------|------------------------------------------|-----------------|-------|
| JavaScript   | Sandboxed Web Worker, instant            | No              | none  |
| Python       | Pyodide (loads once from CDN)            | First load only | none  |
| C / C++      | Wandbox (real GCC) — your exam language  | Yes             | **none** |

**Everything works with no API key and no credit card.** Just pick a language
and submit.

### C / C++ (your real exam language) — no setup needed
Pick **C** or **C++** in the Practice language dropdown and submit. It compiles
and runs on **[Wandbox](https://wandbox.org)** (real GCC) for free — no key, no
card, no signup. C/C++ is a bit slower because each test compiles on the free
server, so a good workflow is: prototype the logic in JS/Python (instant), then
switch to C and submit to confirm it works in your exam language.

> If you ever *do* have a [RapidAPI Judge0](https://rapidapi.com/judge0-official/api/judge0-ce)
> key, you can switch the engine to Judge0 in **Settings** — but it's optional.

---

## 🧠 How to study with it

1. **Practice tab** — pick a topic (or 🎲 Any) and a **difficulty**
   (🟢 Easy / 🟡 Medium / 🔴 Hard — harder = bigger inputs, more tests, more XP)
   → **New Problem**.
   - **Run Samples** = quick check on the visible samples.
   - **Submit** = run all hidden tests → score + verdict like the real judge.
   - Failing tests expand to show **input / expected / your output** and a
     **🔎 correction** that points at the likely bug (tie-breaks, off-by-one,
     boundary conditions, etc.).
   - **💡 Hint** reveals graded nudges; **📖 Reveal Solution** shows a correct
     **C** reference. Try the hints first.
2. **🌳 Trees tab** — the playground. Pick a structure (heap / AVL / red-black /
   B-tree / disjoint set), insert/delete/union values, and watch it rebalance.
   Every rotation, split, recolor and path-compression is explained in the
   **operation log** so you can *see* how the structure works.
3. **🛠️ Free Zone tab** — guided "build it yourself". Pick a structure and walk
   the steps one at a time; write each step in the scratchpad (Run it whenever),
   reveal the reference snippet only if stuck, then mark the step done and move on.
4. **Theory tab** — MCQ drills for the written half of the exam, each with an
   explanation so wrong answers teach you something.
5. **Progress tab** — XP, level, daily streak, per-topic **mastery bars**, and a
   **🎯 recommendation** that sends you to your weakest topic.

---

## 🗂️ Project layout

```
index.html                 app shell + tabs
css/styles.css             dark UI theme
js/util.js                 seeded RNG, output compare/diff
js/problems.starters.js    starter code + C reference solutions
js/problems.js             10 story-problem generators (2 per topic) + solvers
js/theory.js               concept MCQ bank
js/storage.js              XP / mastery / streak (localStorage)
js/judge.js                JS-worker / Pyodide / Judge0 runners + scoring
js/trees.js                interactive tree playground (heap/AVL/RB/B-tree/DSU)
js/freezone.js             guided "build it yourself" tutor
js/app.js                  UI controller
start.bat                  local-server launcher
test/semantics.py          checks solver logic vs the real PDF samples
test/verify.js             full JS-engine cross-check (run with Node)
```

To re-verify the engine logic: `python test/semantics.py`
(or, with Node installed, `node test/verify.js` for the exhaustive cross-check).

---

## 🌳 Roadmap (ideas for later)

The tree playground and Free Zone are **done**. Possible next steps:
red-black & B-tree **delete** animations, a timed **exam mode** mixing coding +
theory under a clock, and a **"predict the next rotation / which node recolors"**
challenge built on top of the playground.

---

## ⚖️ Note on judging philosophy
Like your university judge, problems are graded **by output** against tests; the
**Constraints** line names the structure you're expected to use. For B-tree /
red-black-tree query problems the reference verifies answers with a simpler
equivalent method (a balanced tree's in-order walk is just the sorted keys) — the
hints and theory cover the actual tree operations you must implement for the exam.
