/* ============================================================
   problems.js — random story-problem generator (BINUS style)
   Topics: Heap, AVL, B-Tree, Red-Black Tree, Disjoint Set
   Each template exposes generate(rng) -> a concrete problem instance:
     { id, topic, structure, title, story, inputFormat, outputFormat,
       constraints[], samples[{input,output,explanation}],
       tests[{input,output}], hints[], starters{js,py,c},
       reference{c, note}, diagnose(expected, got, diff) }
   Judging is by OUTPUT against hidden tests — same as the real judge.
   Exposes window.Problems
   ============================================================ */
(function () {
  "use strict";
  const U = window.Util;

  // small helper: build N tests from an input generator + solver
  function buildTests(r, genInput, solve, specs) {
    return specs.map((size) => {
      const input = genInput(r, size);
      return { input, output: solve(input), size };
    });
  }
  // Difficulty -> hidden-test size profile. Easy = small/few, Hard = large/many.
  function specFor(diff) {
    if (diff === "easy") return ["s", "s", "s", "s", "s"];
    if (diff === "hard") return ["m", "l", "l", "l", "l", "l", "l", "l"];
    return ["s", "s", "m", "m", "m", "l", "l"]; // medium (default)
  }
  function lines(s) {
    return String(s).replace(/\r\n/g, "\n").split("\n");
  }
  function toks(s) {
    return String(s).trim().split(/\s+/).filter((x) => x.length);
  }

  /* =========================================================
     HEAP-1 : Top-K by frequency  (generalizes prob-H)
     ========================================================= */
  function heapTopK() {
    const skins = [
      { title: "Festival Snack Ranking", who: "a food festival", thing: "snack stalls", note: "Each guest votes for a stall, written as one uppercase letter." },
      { title: "Music Charts", who: "a radio station", thing: "songs", note: "Each request is logged as one uppercase letter naming the song." },
      { title: "Emoji Reactions", who: "a livestream", thing: "reaction types", note: "Every reaction is recorded as one uppercase letter." },
    ];
    function solve(input) {
      const ls = lines(input);
      const k = parseInt(ls[0], 10);
      const s = (ls[1] || "").trim();
      const freq = {};
      for (const ch of s) if (ch >= "A" && ch <= "Z") freq[ch] = (freq[ch] || 0) + 1;
      const entries = Object.keys(freq).map((c) => [c, freq[c]]);
      // higher freq first; tie -> higher letter first  (a max-heap pop order)
      entries.sort((a, b) => (b[1] - a[1]) || (b[0] < a[0] ? -1 : 1));
      const top = entries.slice(0, Math.min(k, entries.length));
      return top.map(([c, f]) => c + " " + f).join("\n");
    }
    function genInput(r, size) {
      const alpha = "ABCDE".slice(0, U.randInt(r, 3, 5)); // small alphabet => ties
      const len = size === "s" ? U.randInt(r, 6, 9) : size === "m" ? U.randInt(r, 10, 16) : U.randInt(r, 18, 28);
      let s = "";
      for (let i = 0; i < len; i++) s += U.choice(r, alpha.split(""));
      const uniq = new Set(s).size;
      const k = U.randInt(r, 1, Math.min(uniq + 1, alpha.length + 1));
      return k + "\n" + s;
    }
    function explain(input) {
      const ls = lines(input);
      const k = parseInt(ls[0], 10), s = ls[1] || "";
      const freq = {};
      for (const ch of s) freq[ch] = (freq[ch] || 0) + 1;
      const f = Object.keys(freq).sort().map((c) => c + ":" + freq[c]).join(", ");
      return `Frequencies → ${f}. Sorted by count (desc), breaking ties with the higher letter, the top ${k} are shown.`;
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const samples = [genInput(r, "s"), genInput(r, "s")].map((inp) => ({ input: inp, output: solve(inp), explanation: explain(inp) }));
      const tests = buildTests(r, genInput, solve, specFor(diff));
      return {
        topic: "Heap", structure: "Binary Heap (max-heap)", title: sk.title,
        story: `You are running ${sk.who}. ${sk.note} Given a budget of K and the full log of single-letter records, report the K most popular ${sk.thing}. Popularity is the number of times a letter appears; if two letters tie, the one later in the alphabet (Z beats A) is more popular.`,
        inputFormat: "Line 1: integer K.\nLine 2: a string S of uppercase letters (A–Z).",
        outputFormat: "Up to K lines. Each line: `<letter> <frequency>`, most popular first. If fewer than K distinct letters exist, print them all.",
        constraints: ["1 ≤ K ≤ 26", "5 ≤ |S| ≤ 100", "Use a Heap (priority queue) to extract the most frequent letters."],
        samples, tests,
        hints: [
          "Count each letter's frequency first (an array of size 26 is enough).",
          "Push (frequency, letter) pairs into a max-heap. The comparison key is frequency, then letter value.",
          "Pop K times. Each pop gives the next most popular letter — that's exactly what a heap is for.",
          "Tie-break: when frequencies are equal, the LARGER letter wins (so 'D' outranks 'C').",
        ],
        starters: starterFor("heapTopK"),
        reference: refFor("heapTopK"),
        diagnose: function (exp, got, diff) {
          const e = U.normalize(exp).split("\n"), g = U.normalize(got).split("\n");
          if (e.length !== g.length) return "You printed " + g.length + " line(s) but " + e.length + " were expected — check how you clamp K to the number of distinct letters.";
          if (diff && diff.expected && diff.got) {
            const ec = (diff.expected.split(" ")[0]), gc = (diff.got.split(" ")[0]);
            if (ec !== gc) return "Line " + diff.line + ": expected letter '" + ec + "' but you printed '" + gc + "'. This is almost always the tie-break — when counts are equal the HIGHER letter must come first.";
            return "Line " + diff.line + ": the frequency is wrong for '" + ec + "'. Re-check your counting.";
          }
          return null;
        },
      };
    }
    return { id: "heapTopK", generate };
  }

  /* =========================================================
     HEAP-2 : Priority queue simulation (triage / scheduler)
     ========================================================= */
  function heapTriage() {
    const skins = [
      { title: "Emergency Room Triage", who: "patients", served: "treated", join: "ARRIVE", pop: "TREAT" },
      { title: "Print Spooler", who: "print jobs", served: "printed", join: "SUBMIT", pop: "PRINT" },
      { title: "Task Scheduler", who: "tasks", served: "run", join: "QUEUE", pop: "RUN" },
    ];
    function solve(input) {
      const ls = lines(input);
      const q = parseInt(ls[0], 10);
      const heap = []; // {name, pr, seq}
      let seq = 0;
      const out = [];
      for (let i = 1; i <= q; i++) {
        const parts = toks(ls[i]);
        if (parts[0] === "ADD") {
          heap.push({ name: parts[1], pr: parseInt(parts[2], 10), seq: seq++ });
        } else { // POLL
          if (heap.length === 0) { out.push("EMPTY"); continue; }
          // highest priority; tie -> earliest arrival (smaller seq)
          let bi = 0;
          for (let j = 1; j < heap.length; j++) {
            if (heap[j].pr > heap[bi].pr || (heap[j].pr === heap[bi].pr && heap[j].seq < heap[bi].seq)) bi = j;
          }
          out.push(heap[bi].name);
          heap.splice(bi, 1);
        }
      }
      return out.join("\n");
    }
    function genInput(r, size) {
      const q = size === "s" ? U.randInt(r, 4, 6) : size === "m" ? U.randInt(r, 8, 12) : U.randInt(r, 14, 22);
      const names = "ABCDEFGHIJKLMNOPQRSTUVWX".split("");
      let ni = 0;
      const ls = [String(q)];
      let live = 0;
      for (let i = 0; i < q; i++) {
        const canPoll = live > 0;
        const doAdd = !canPoll || r() < 0.6;
        if (doAdd) { ls.push("ADD " + names[ni++ % names.length] + " " + U.randInt(r, 1, 9)); live++; }
        else { ls.push("POLL"); live--; }
      }
      return ls.join("\n");
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const samples = [genInput(r, "s"), genInput(r, "s")].map((inp) => ({ input: inp, output: solve(inp), explanation: "Each ADD inserts an item with a priority. Each POLL removes and prints the highest-priority item; ties go to whoever was added earliest. Print EMPTY if nothing is waiting." }));
      const tests = buildTests(r, genInput, solve, specFor(diff));
      return {
        topic: "Heap", structure: "Binary Heap (priority queue)", title: sk.title,
        story: `A system manages ${sk.who}. Two commands stream in: \`ADD <name> <priority>\` puts an item in the queue, and \`POLL\` ${sk.served} the most urgent item right now (the largest priority value). If two items share the same priority, the one added earlier is served first. Process every command in order.`,
        inputFormat: "Line 1: integer Q, the number of commands.\nNext Q lines: either `ADD <name> <priority>` or `POLL`.",
        outputFormat: "For every POLL, print the served item's name on its own line. If the queue is empty when POLL runs, print `EMPTY`.",
        constraints: ["1 ≤ Q ≤ 10000", "1 ≤ priority ≤ 9", "Names are short uppercase tokens.", "Use a Heap so each POLL is O(log n), not O(n)."],
        samples, tests,
        hints: [
          "A max-heap keyed on priority gives you the most urgent item in O(log n).",
          "To break ties by arrival time, store an insertion counter and compare it when priorities are equal (earlier counter wins).",
          "ADD = push, POLL = pop-max. Don't forget the EMPTY case.",
          "If you scan the whole array to find the max on every POLL, that's O(n) — correct but it's the O(n) trap the heap is meant to avoid.",
        ],
        starters: starterFor("heapTriage"),
        reference: refFor("heapTriage"),
        diagnose: function (exp, got, diff) {
          if (!diff) return null;
          if (diff.expected === "EMPTY" || diff.got === "EMPTY") return "Line " + diff.line + ": mismatch around an EMPTY case — make sure POLL prints EMPTY only when the queue has nothing in it.";
          return "Line " + diff.line + ": expected '" + diff.expected + "' but got '" + diff.got + "'. If the names differ this is usually the tie-break: equal priorities must serve the EARLIEST-added item first.";
        },
      };
    }
    return { id: "heapTriage", generate };
  }

  /* =========================================================
     AVL-1 : K-th smallest after removals  (prob-G clone)
     ========================================================= */
  function avlKth() {
    const skins = [
      { title: "K-th Card After Discards", item: "cards", verb: "discard" },
      { title: "K-th Cheapest Book Left", item: "book prices", verb: "sell" },
      { title: "Median Sensor Reading", item: "sensor values", verb: "drop" },
    ];
    function solve(input) {
      const ls = lines(input);
      const [n, q, k] = toks(ls[0]).map(Number);
      let arr = toks(ls[1]).map(Number);
      arr.sort((a, b) => a - b);
      const out = [];
      for (let i = 1; i <= q; i++) {
        const x = parseInt(ls[1 + i], 10);
        const idx = arr.indexOf(x);
        if (idx >= 0) arr.splice(idx, 1);
        out.push(String(arr[k - 1]));
      }
      return out.join("\n");
    }
    function genInput(r, size) {
      const n = size === "s" ? U.randInt(r, 5, 7) : size === "m" ? U.randInt(r, 10, 16) : U.randInt(r, 20, 30);
      const vals = U.uniqueInts(r, n, 1, n * 3);
      const k = U.randInt(r, 1, Math.max(1, n - Math.min(n - 1, U.randInt(r, 1, Math.floor(n / 2)))));
      const removeCount = Math.min(n - k, U.randInt(r, 1, Math.max(1, Math.floor(n / 2))));
      const toRemove = U.shuffle(r, vals).slice(0, removeCount);
      const head = [n, removeCount, k].join(" ");
      return head + "\n" + vals.join(" ") + "\n" + toRemove.join("\n");
    }
    function explain(input) {
      const ls = lines(input);
      const [, , k] = toks(ls[0]).map(Number);
      return `Keep the remaining numbers sorted. After each removal, report the ${ordinal(k)} smallest still in hand.`;
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const samples = [genInput(r, "s"), genInput(r, "s")].map((inp) => ({ input: inp, output: solve(inp), explanation: explain(inp) }));
      const tests = buildTests(r, genInput, solve, specFor(diff));
      return {
        topic: "AVL", structure: "AVL Tree (order statistics)", title: sk.title,
        story: `You hold N ${sk.item}, each a distinct integer. You will ${sk.verb} cards one at a time. After every ${sk.verb}, you must immediately announce the K-th smallest value still in your hand. Do this for all Q removals.`,
        inputFormat: "Line 1: integers N, Q, K.\nLine 2: N distinct integers.\nNext Q lines: one integer per line — the value to remove.",
        outputFormat: "Q lines. After each removal, the K-th smallest remaining value.",
        constraints: ["1 ≤ N, Q, K ≤ 10000", "N ≥ Q + K (you never run out)", "All values are distinct.", "Use an AVL tree that tracks subtree sizes so each query is O(log n)."],
        samples, tests,
        hints: [
          "Store the numbers in a balanced BST (AVL). Keep a `size` field in every node = number of nodes in its subtree.",
          "K-th smallest: walk down — if left subtree has L nodes and K ≤ L go left; if K == L+1 it's this node; else go right looking for the (K-L-1)-th.",
          "On delete, fix subtree sizes on the way up, then rebalance with rotations (single/double) when |balance| > 1.",
          "A sorted array also works but deletion is O(n) per query — the AVL makes it O(log n), which is the point of the constraint.",
        ],
        starters: starterFor("avlKth"),
        reference: refFor("avlKth"),
        diagnose: function (exp, got, diff) {
          if (!diff) return null;
          const e = U.normalize(exp).split("\n"), g = U.normalize(got).split("\n");
          if (e.length !== g.length) return "Expected " + e.length + " lines but got " + g.length + " — print exactly one answer per removal.";
          return "Line " + diff.line + ": expected " + diff.expected + " but got " + diff.got + ". Check your order-statistic walk (the subtree `size` counts) and that the value was actually removed before you query.";
        },
      };
    }
    return { id: "avlKth", generate };
  }

  /* =========================================================
     AVL-2 : predecessor queries (nearest lower)
     ========================================================= */
  function avlPred() {
    const skins = [
      { title: "Best Affordable Price", item: "prices", q: "the most expensive item at or below your budget" },
      { title: "Closest Earlier Timestamp", item: "log times", q: "the latest event happening at or before time X" },
      { title: "Nearest Lower Score", item: "scores", q: "the highest recorded score not exceeding X" },
    ];
    function solve(input) {
      const ls = lines(input);
      const q = parseInt(ls[0], 10);
      const arr = []; // kept sorted
      const out = [];
      for (let i = 1; i <= q; i++) {
        const p = toks(ls[i]);
        if (p[0] === "ADD") {
          const x = parseInt(p[1], 10);
          // insert keeping sorted + unique
          let lo = 0, hi = arr.length;
          while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] < x) lo = m + 1; else hi = m; }
          if (arr[lo] !== x) arr.splice(lo, 0, x);
        } else { // FLOOR x  -> largest value <= x
          const x = parseInt(p[1], 10);
          let lo = 0, hi = arr.length, ans = null;
          while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] <= x) { ans = arr[m]; lo = m + 1; } else hi = m; }
          out.push(ans === null ? "NONE" : String(ans));
        }
      }
      return out.join("\n");
    }
    function genInput(r, size) {
      const q = size === "s" ? U.randInt(r, 5, 7) : size === "m" ? U.randInt(r, 10, 16) : U.randInt(r, 20, 30);
      const ls = [String(q)];
      let count = 0;
      for (let i = 0; i < q; i++) {
        if (count === 0 || r() < 0.55) { ls.push("ADD " + U.randInt(r, 1, 50)); count++; }
        else ls.push("FLOOR " + U.randInt(r, 1, 50));
      }
      return ls.join("\n");
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const samples = [genInput(r, "s"), genInput(r, "s")].map((inp) => ({ input: inp, output: solve(inp), explanation: "ADD inserts a value. FLOOR X asks for the largest stored value ≤ X, or NONE if there isn't one." }));
      const tests = buildTests(r, genInput, solve, specFor(diff));
      return {
        topic: "AVL", structure: "AVL Tree (predecessor / floor)", title: sk.title,
        story: `Values stream in over time and you must answer live questions about ${sk.item}. The command \`ADD X\` records a value. The command \`FLOOR X\` asks for ${sk.q} — formally, the largest stored value that is ≤ X. Answer each FLOOR as it arrives.`,
        inputFormat: "Line 1: integer Q.\nNext Q lines: `ADD X` to insert, or `FLOOR X` to query.",
        outputFormat: "For each FLOOR query, print the largest stored value ≤ X, or `NONE` if no such value exists.",
        constraints: ["1 ≤ Q ≤ 10000", "1 ≤ X ≤ 10^9", "Duplicate ADDs are ignored.", "Use a balanced BST (AVL) so each ADD/FLOOR is O(log n)."],
        samples, tests,
        hints: [
          "FLOOR(X) on a BST: go right when node.key ≤ X (remember it as a candidate), else go left. The last remembered candidate is the answer.",
          "Keep the tree balanced (AVL rotations) so the height stays O(log n).",
          "If you never move right, there's no value ≤ X → print NONE.",
          "Ignore a value that is already present so duplicates don't change the answer.",
        ],
        starters: starterFor("avlPred"),
        reference: refFor("avlPred"),
        diagnose: function (exp, got, diff) {
          if (!diff) return null;
          if (diff.expected === "NONE" || diff.got === "NONE") return "Line " + diff.line + ": a NONE case is off — FLOOR must print NONE only when every stored value is strictly greater than X.";
          return "Line " + diff.line + ": expected " + diff.expected + " but got " + diff.got + ". Re-check the floor walk: go right (and record the node) while key ≤ X, otherwise go left.";
        },
      };
    }
    return { id: "avlPred", generate };
  }

  /* =========================================================
     B-TREE-1 : range count (database index pages)
     ========================================================= */
  function btreeRange() {
    const skins = [
      { title: "Index Page Range Scan", item: "record keys", store: "a database index" },
      { title: "File System Block Query", item: "block numbers", store: "a B-tree file index" },
      { title: "Warehouse Shelf Lookup", item: "item codes", store: "a sorted catalog" },
    ];
    function solve(input) {
      const ls = lines(input);
      const [m, n, q] = toks(ls[0]).map(Number);
      const arr = toks(ls[1]).map(Number).sort((a, b) => a - b);
      const out = [];
      for (let i = 1; i <= q; i++) {
        const [L, R] = toks(ls[1 + i]).map(Number);
        // count of values in [L,R]
        const lo = lowerBound(arr, L), hi = upperBound(arr, R);
        out.push(String(hi - lo));
      }
      return out.join("\n");
    }
    function genInput(r, size) {
      const m = U.choice(r, [3, 4, 5]);
      const n = size === "s" ? U.randInt(r, 5, 8) : size === "m" ? U.randInt(r, 12, 18) : U.randInt(r, 24, 36);
      const q = size === "s" ? 2 : 3;
      const vals = U.uniqueInts(r, n, 1, n * 4);
      const ls = [[m, n, q].join(" "), vals.join(" ")];
      for (let i = 0; i < q; i++) {
        let a = U.randInt(r, 1, n * 4), b = U.randInt(r, 1, n * 4);
        if (a > b) [a, b] = [b, a];
        ls.push(a + " " + b);
      }
      return ls.join("\n");
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const samples = [genInput(r, "s"), genInput(r, "s")].map((inp) => ({ input: inp, output: solve(inp), explanation: "Store all keys, then for each query [L,R] report how many stored keys fall inside the range (inclusive)." }));
      const tests = buildTests(r, genInput, solve, specFor(diff));
      return {
        topic: "B-Tree", structure: "B-Tree of order m", title: sk.title,
        story: `${sk.store} holds N ${sk.item}. Because the data lives on disk, it is organized as a B-tree of order m (each node holds up to m−1 keys). Build the index, then answer Q range queries: for each pair L R, how many stored keys lie in the inclusive range [L, R]?`,
        inputFormat: "Line 1: integers m, N, Q (m = B-tree order).\nLine 2: N distinct integer keys.\nNext Q lines: two integers L R.",
        outputFormat: "Q lines. For each query, the count of stored keys k with L ≤ k ≤ R.",
        constraints: ["3 ≤ m ≤ 5", "1 ≤ N ≤ 10000", "1 ≤ Q ≤ 10000", "Keys are distinct.", "Store keys in a B-tree of order m; a range query walks nodes in sorted order."],
        samples, tests,
        hints: [
          "A B-tree keeps keys sorted across nodes; an in-order walk visits keys in increasing order.",
          "For a range count you can find the first key ≥ L and the first key > R; the gap between them is the answer.",
          "Each B-tree node holds up to m−1 keys and m children; search descends choosing the child between the right pair of keys.",
          "If you sort the keys and binary-search the two bounds you get the same answer — the B-tree is the required on-disk structure.",
        ],
        starters: starterFor("btreeRange"),
        reference: refFor("btreeRange"),
        diagnose: genericCount("range"),
      };
    }
    return { id: "btreeRange", generate };
  }

  /* =========================================================
     B-TREE-2 : k-th smallest (pagination)
     ========================================================= */
  function btreeKth() {
    const skins = [
      { title: "Paginated Search Results", item: "result ids", store: "a B-tree index" },
      { title: "Ranked Leaderboard Page", item: "scores", store: "a disk-backed leaderboard" },
    ];
    function solve(input) {
      const ls = lines(input);
      const [m, n, q] = toks(ls[0]).map(Number);
      const arr = toks(ls[1]).map(Number).sort((a, b) => a - b);
      const out = [];
      for (let i = 1; i <= q; i++) {
        const j = parseInt(ls[1 + i], 10);
        out.push(String(arr[j - 1]));
      }
      return out.join("\n");
    }
    function genInput(r, size) {
      const m = U.choice(r, [3, 4, 5]);
      const n = size === "s" ? U.randInt(r, 5, 8) : size === "m" ? U.randInt(r, 12, 18) : U.randInt(r, 24, 36);
      const q = size === "s" ? 2 : 3;
      const vals = U.uniqueInts(r, n, 1, n * 4);
      const ls = [[m, n, q].join(" "), vals.join(" ")];
      for (let i = 0; i < q; i++) ls.push(String(U.randInt(r, 1, n)));
      return ls.join("\n");
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const samples = [genInput(r, "s"), genInput(r, "s")].map((inp) => ({ input: inp, output: solve(inp), explanation: "Sort all keys; query J asks for the J-th smallest stored key (1-indexed) — exactly the J-th row of the page." }));
      const tests = buildTests(r, genInput, solve, specFor(diff));
      return {
        topic: "B-Tree", structure: "B-Tree of order m", title: sk.title,
        story: `${sk.store} stores N ${sk.item} as a B-tree of order m. To render pages, the server repeatedly asks for the J-th smallest key. Build the index, then for each of Q queries output the J-th smallest stored key (1-indexed).`,
        inputFormat: "Line 1: integers m, N, Q.\nLine 2: N distinct integer keys.\nNext Q lines: one integer J.",
        outputFormat: "Q lines. For each query, the J-th smallest stored key.",
        constraints: ["3 ≤ m ≤ 5", "1 ≤ J ≤ N ≤ 10000", "1 ≤ Q ≤ 10000", "Keys are distinct.", "Store keys in a B-tree of order m."],
        samples, tests,
        hints: [
          "Keep a count of keys in each subtree (per child pointer). Then J-th smallest is a guided descent, skipping whole subtrees whose sizes are < remaining J.",
          "An in-order traversal also yields the keys in sorted order — the J-th visited key is the answer.",
          "Remember a node holds up to m−1 keys; the children interleave with the keys.",
          "Sorting + indexing arr[J-1] gives the same answer; the B-tree is the required structure here.",
        ],
        starters: starterFor("btreeKth"),
        reference: refFor("btreeKth"),
        diagnose: genericCount("kth"),
      };
    }
    return { id: "btreeKth", generate };
  }

  /* =========================================================
     RB-1 : live rank (leaderboard / event log)
     ========================================================= */
  function rbRank() {
    const skins = [
      { title: "Live Leaderboard Rank", item: "scores", q: "how many current scores are strictly less than X" },
      { title: "Version Log Position", item: "version numbers", q: "how many recorded versions are strictly below X" },
    ];
    function solve(input) {
      const ls = lines(input);
      const q = parseInt(ls[0], 10);
      const arr = [];
      const out = [];
      for (let i = 1; i <= q; i++) {
        const p = toks(ls[i]);
        const x = parseInt(p[1], 10);
        if (p[0] === "INSERT") {
          let lo = 0, hi = arr.length;
          while (lo < hi) { const mm = (lo + hi) >> 1; if (arr[mm] < x) lo = mm + 1; else hi = mm; }
          if (arr[lo] !== x) arr.splice(lo, 0, x);
        } else { // RANK x -> count strictly less than x
          out.push(String(lowerBound(arr, x)));
        }
      }
      return out.join("\n");
    }
    function genInput(r, size) {
      const q = size === "s" ? U.randInt(r, 5, 7) : size === "m" ? U.randInt(r, 10, 16) : U.randInt(r, 20, 30);
      const ls = [String(q)];
      let count = 0;
      for (let i = 0; i < q; i++) {
        if (count === 0 || r() < 0.55) { ls.push("INSERT " + U.randInt(r, 1, 60)); count++; }
        else ls.push("RANK " + U.randInt(r, 1, 60));
      }
      return ls.join("\n");
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const samples = [genInput(r, "s"), genInput(r, "s")].map((inp) => ({ input: inp, output: solve(inp), explanation: "INSERT X records a value. RANK X reports how many currently stored values are strictly less than X." }));
      const tests = buildTests(r, genInput, solve, specFor(diff));
      return {
        topic: "Red-Black Tree", structure: "Red-Black Tree (order statistics)", title: sk.title,
        story: `An always-sorted structure must stay balanced under heavy live updates, so it is implemented as a red-black tree. \`INSERT X\` adds a value about ${sk.item}; \`RANK X\` asks ${sk.q}. Answer every RANK as it happens.`,
        inputFormat: "Line 1: integer Q.\nNext Q lines: `INSERT X` or `RANK X`.",
        outputFormat: "For each RANK query, the number of stored values strictly less than X.",
        constraints: ["1 ≤ Q ≤ 10000", "1 ≤ X ≤ 10^9", "Duplicate INSERTs are ignored.", "Use a red-black tree with subtree sizes so INSERT and RANK are O(log n)."],
        samples, tests,
        hints: [
          "Augment each node with a subtree-size field. RANK(X) sums the sizes of all subtrees that lie entirely left of X as you search down.",
          "Red-black inserts recolor and rotate to keep the longest path ≤ 2× the shortest — that guarantees O(log n).",
          "RANK counts values STRICTLY less than X (an exact match does not count itself).",
          "Update subtree sizes during rotations and on the insert path.",
        ],
        starters: starterFor("rbRank"),
        reference: refFor("rbRank"),
        diagnose: genericCount("rank"),
      };
    }
    return { id: "rbRank", generate };
  }

  /* =========================================================
     RB-2 : successor (next scheduled event)
     ========================================================= */
  function rbSucc() {
    const skins = [
      { title: "Next Scheduled Event", item: "event times", q: "the earliest event strictly after time X" },
      { title: "Next Available Slot", item: "slot numbers", q: "the smallest free slot strictly greater than X" },
    ];
    function solve(input) {
      const ls = lines(input);
      const q = parseInt(ls[0], 10);
      const arr = [];
      const out = [];
      for (let i = 1; i <= q; i++) {
        const p = toks(ls[i]);
        const x = parseInt(p[1], 10);
        if (p[0] === "INSERT") {
          let lo = 0, hi = arr.length;
          while (lo < hi) { const mm = (lo + hi) >> 1; if (arr[mm] < x) lo = mm + 1; else hi = mm; }
          if (arr[lo] !== x) arr.splice(lo, 0, x);
        } else { // SUCC x -> smallest value strictly > x
          const idx = upperBound(arr, x);
          out.push(idx < arr.length ? String(arr[idx]) : "NONE");
        }
      }
      return out.join("\n");
    }
    function genInput(r, size) {
      const q = size === "s" ? U.randInt(r, 5, 7) : size === "m" ? U.randInt(r, 10, 16) : U.randInt(r, 20, 30);
      const ls = [String(q)];
      let count = 0;
      for (let i = 0; i < q; i++) {
        if (count === 0 || r() < 0.55) { ls.push("INSERT " + U.randInt(r, 1, 60)); count++; }
        else ls.push("SUCC " + U.randInt(r, 1, 60));
      }
      return ls.join("\n");
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const samples = [genInput(r, "s"), genInput(r, "s")].map((inp) => ({ input: inp, output: solve(inp), explanation: "INSERT X records a value. SUCC X reports the smallest stored value strictly greater than X, or NONE." }));
      const tests = buildTests(r, genInput, solve, specFor(diff));
      return {
        topic: "Red-Black Tree", structure: "Red-Black Tree (successor)", title: sk.title,
        story: `A scheduler keeps ${sk.item} in a red-black tree so lookups stay fast even as entries pour in. \`INSERT X\` records a value; \`SUCC X\` asks for ${sk.q}. Answer each SUCC query live.`,
        inputFormat: "Line 1: integer Q.\nNext Q lines: `INSERT X` or `SUCC X`.",
        outputFormat: "For each SUCC query, the smallest stored value strictly greater than X, or `NONE` if none exists.",
        constraints: ["1 ≤ Q ≤ 10000", "1 ≤ X ≤ 10^9", "Duplicate INSERTs are ignored.", "Use a red-black tree so each operation is O(log n)."],
        samples, tests,
        hints: [
          "SUCC(X) on a BST: go left when node.key > X (record it as a candidate), else go right. The last recorded candidate is the successor.",
          "Keep the tree balanced with red-black rotations/recoloring so height stays O(log n).",
          "Successor is STRICT: a node equal to X is not its own successor.",
          "If you never move into a larger key, print NONE.",
        ],
        starters: starterFor("rbSucc"),
        reference: refFor("rbSucc"),
        diagnose: function (exp, got, diff) {
          if (!diff) return null;
          if (diff.expected === "NONE" || diff.got === "NONE") return "Line " + diff.line + ": a NONE case is off — SUCC prints NONE only when every stored value is ≤ X.";
          return "Line " + diff.line + ": expected " + diff.expected + " but got " + diff.got + ". Successor is strict (> X): record a candidate when going left, and don't count a value equal to X.";
        },
      };
    }
    return { id: "rbSucc", generate };
  }

  /* =========================================================
     DSU-1 : cycle detection (prob-I clone)
     ========================================================= */
  function dsuCycle() {
    const skins = [
      { title: "Efficient Trip Planning", node: "place", edge: "road", who: "a group of friends planning a trip" },
      { title: "Cable Without Loops", node: "switch", edge: "cable", who: "a network technician" },
      { title: "Circuit Wiring Check", node: "pin", edge: "wire", who: "a hardware lab" },
    ];
    function solve(input) {
      const ls = lines(input);
      const [p, rr] = toks(ls[0]).map(Number);
      const parent = []; for (let i = 0; i <= p; i++) parent[i] = i;
      function find(x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
      let cycle = false;
      for (let i = 1; i <= rr; i++) {
        const [a, b] = toks(ls[i]).map(Number);
        const ra = find(a), rb = find(b);
        if (ra === rb) { cycle = true; } else parent[ra] = rb;
      }
      return cycle ? "CYCLE" : "SAFE";
    }
    function genInput(r, size, forceCycle) {
      const p = size === "s" ? U.randInt(r, 4, 6) : size === "m" ? U.randInt(r, 7, 10) : U.randInt(r, 12, 18);
      // build a random spanning forest (no cycles) then maybe add one extra edge
      const order = U.shuffle(r, Array.from({ length: p }, (_, i) => i + 1));
      const edges = [];
      for (let i = 1; i < order.length; i++) {
        if (r() < 0.8) edges.push([order[i], order[U.randInt(r, 0, i - 1)]]);
      }
      let makeCycle = forceCycle === undefined ? r() < 0.5 : forceCycle;
      if (makeCycle && edges.length >= 2) {
        // add an edge between two already connected nodes
        const e = edges[U.randInt(r, 0, edges.length - 1)];
        edges.push([e[0], e[1]]); // duplicate edge guarantees a cycle
      }
      const shuffled = U.shuffle(r, edges);
      const ls = [p + " " + shuffled.length];
      for (const [a, b] of shuffled) ls.push(a + " " + b);
      return ls.join("\n");
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const s1 = genInput(r, "s", false), s2 = genInput(r, "s", true);
      const samples = [
        { input: s1, output: solve(s1), explanation: "No road ever connects two already-connected places, so there is no cycle → SAFE." },
        { input: s2, output: solve(s2), explanation: "One road links two places that were already in the same group — that closes a loop → CYCLE." },
      ];
      const szProfile = diff === "easy" ? ["s", "s", "s", "s"]
        : diff === "hard" ? ["m", "l", "l", "l", "l", "l", "l"]
        : ["s", "s", "m", "m", "m", "l", "l"];
      const tests = szProfile.map((sz, i) => {
        const input = genInput(r, sz, i % 2 === 0);
        return { input, output: solve(input) };
      });
      return {
        topic: "Disjoint Set", structure: "Disjoint Set (Union-Find)", title: sk.title,
        story: `${cap(sk.who)} lists the ${sk.edge}s between ${sk.node}s. To stay efficient they never want to revisit a ${sk.node} by following a ${sk.edge} that closes a loop (a cycle). Given all ${sk.edge}s, decide whether the plan contains a cycle.`,
        inputFormat: "Line 1: integers P and R — the number of " + sk.node + "s and " + sk.edge + "s (bidirectional).\nNext R lines: two ids a b connected by a " + sk.edge + ".",
        outputFormat: "Print `SAFE` if there is no cycle, or `CYCLE` if any " + sk.edge + " connects two already-connected " + sk.node + "s.",
        constraints: ["2 ≤ P ≤ 100", "1 ≤ R ≤ P·(P−1)/2", "1 ≤ a, b ≤ P", "Use a Disjoint Set (Union-Find). Union by rank + path compression is ideal."],
        samples, tests,
        hints: [
          "Start with every node as its own set. For each edge (a,b): if find(a) == find(b) they are already connected → adding this edge makes a CYCLE.",
          "Otherwise union(a,b) to merge the two sets and continue.",
          "Path compression (point nodes straight at the root during find) keeps it almost O(1) per op.",
          "A single edge between two already-connected nodes is enough to answer CYCLE for the whole plan.",
        ],
        starters: starterFor("dsuCycle"),
        reference: refFor("dsuCycle"),
        diagnose: function (exp, got) {
          const e = U.normalize(exp), g = U.normalize(got);
          if (e === g) return null;
          if (g === "") return "You printed nothing — output exactly one word, SAFE or CYCLE.";
          if (e === "CYCLE") return "Expected CYCLE but you printed SAFE. You missed an edge whose two endpoints were already in the same set — check find(a)==find(b) BEFORE you union.";
          return "Expected SAFE but you printed CYCLE. You're flagging a cycle too early — only an edge between two ALREADY-connected nodes is a cycle; a fresh connection is not.";
        },
      };
    }
    return { id: "dsuCycle", generate };
  }

  /* =========================================================
     DSU-2 : count groups (connected components)
     ========================================================= */
  function dsuGroups() {
    const skins = [
      { title: "Counting Friend Circles", node: "people", edge: "friendships", group: "friend circles" },
      { title: "Islands and Bridges", node: "islands", edge: "bridges", group: "connected island clusters" },
      { title: "Office Network Segments", node: "computers", edge: "links", group: "network segments" },
    ];
    function solve(input) {
      const ls = lines(input);
      const [n, mm] = toks(ls[0]).map(Number);
      const parent = []; for (let i = 0; i <= n; i++) parent[i] = i;
      function find(x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
      for (let i = 1; i <= mm; i++) {
        const [a, b] = toks(ls[i]).map(Number);
        const ra = find(a), rb = find(b);
        if (ra !== rb) parent[ra] = rb;
      }
      const roots = new Set();
      for (let i = 1; i <= n; i++) roots.add(find(i));
      return String(roots.size);
    }
    function genInput(r, size) {
      const n = size === "s" ? U.randInt(r, 4, 6) : size === "m" ? U.randInt(r, 7, 11) : U.randInt(r, 14, 22);
      const mm = U.randInt(r, 1, Math.max(1, n - 1));
      const ls = [n + " " + mm];
      for (let i = 0; i < mm; i++) {
        let a = U.randInt(r, 1, n), b = U.randInt(r, 1, n);
        while (b === a) b = U.randInt(r, 1, n);
        ls.push(a + " " + b);
      }
      return ls.join("\n");
    }
    function generate(r, diff) {
      const sk = U.choice(r, skins);
      const samples = [genInput(r, "s"), genInput(r, "s")].map((inp) => ({ input: inp, output: solve(inp), explanation: "Union every listed pair, then count how many distinct sets remain — that's the number of " + sk.group + "." }));
      const tests = buildTests(r, genInput, solve, specFor(diff));
      return {
        topic: "Disjoint Set", structure: "Disjoint Set (Union-Find)", title: sk.title,
        story: `There are N ${sk.node} (numbered 1..N) and M direct ${sk.edge}. Two ${sk.node} are in the same group if they are connected directly or indirectly. Count the number of ${sk.group}.`,
        inputFormat: "Line 1: integers N and M.\nNext M lines: two ids a b that are directly connected.",
        outputFormat: "A single integer: the number of connected groups.",
        constraints: ["1 ≤ N ≤ 10000", "0 ≤ M ≤ 10000", "1 ≤ a, b ≤ N", "Use a Disjoint Set (Union-Find); the answer is the number of distinct roots."],
        samples, tests,
        hints: [
          "Initialise N singleton sets (a counter = N). Each successful union merges two sets → decrement the counter.",
          "If find(a) == find(b) they are already together, so that edge does NOT reduce the group count.",
          "At the end the counter equals the number of distinct roots = number of groups.",
          "Use union by rank/size + path compression for near-constant operations.",
        ],
        starters: starterFor("dsuGroups"),
        reference: refFor("dsuGroups"),
        diagnose: function (exp, got) {
          const e = U.normalize(exp), g = U.normalize(got);
          if (e === g) return null;
          const ei = parseInt(e, 10), gi = parseInt(g, 10);
          if (!isNaN(ei) && !isNaN(gi)) {
            if (gi > ei) return "You counted " + gi + " groups but the answer is " + ei + " — you're under-merging. Make sure every edge that joins two different sets actually unions them.";
            return "You counted " + gi + " groups but the answer is " + ei + " — you're over-merging, or you decremented the count even when the two nodes were already in the same set.";
          }
          return "Expected '" + e + "' but got '" + g + "'. Output should be a single integer (the number of groups).";
        },
      };
    }
    return { id: "dsuGroups", generate };
  }

  // ----- shared little helpers --------------------------------------
  function lowerBound(arr, x) { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] < x) lo = m + 1; else hi = m; } return lo; }
  function upperBound(arr, x) { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] <= x) lo = m + 1; else hi = m; } return lo; }
  function ordinal(k) { const s = ["th", "st", "nd", "rd"], v = k % 100; return k + (s[(v - 20) % 10] || s[v] || s[0]); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function genericCount(kind) {
    return function (exp, got, diff) {
      if (!diff) return null;
      const e = U.normalize(exp).split("\n"), g = U.normalize(got).split("\n");
      if (e.length !== g.length) return "Expected " + e.length + " answer line(s) but got " + g.length + " — print exactly one number per query.";
      return "Line " + diff.line + ": expected " + diff.expected + " but got " + diff.got + ". Re-check the boundary conditions for the " + kind + " query (inclusive vs exclusive, 1-indexing).";
    };
  }

  // ----- starters + C references live in problems.starters.js -------
  function starterFor(id) { return window.ProblemAssets.starters[id]; }
  function refFor(id) { return window.ProblemAssets.references[id]; }

  // registry ----------------------------------------------------------
  const registry = [
    heapTopK(), heapTriage(),
    avlKth(), avlPred(),
    btreeRange(), btreeKth(),
    rbRank(), rbSucc(),
    dsuCycle(), dsuGroups(),
  ];
  const byTopic = {};
  registry.forEach((t) => {
    const inst = t.generate(U.rng(1)); // peek topic
    (byTopic[inst.topic] = byTopic[inst.topic] || []).push(t);
  });

  const TOPICS = ["Heap", "AVL", "B-Tree", "Red-Black Tree", "Disjoint Set"];

  function generate(opts) {
    opts = opts || {};
    const seed = opts.seed != null ? opts.seed : (Math.floor(Math.random() * 1e9) >>> 0);
    let pool = registry;
    if (opts.topic && byTopic[opts.topic]) pool = byTopic[opts.topic];
    const r0 = U.rng(seed);
    const tmpl = opts.templateId
      ? registry.find((t) => t.id === opts.templateId) || U.choice(r0, pool)
      : U.choice(r0, pool);
    const r = U.rng(seed ^ 0x9e3779b9);
    const diff = opts.difficulty || "medium";
    const prob = tmpl.generate(r, diff);
    prob.seed = seed;
    prob.templateId = tmpl.id;
    prob.difficulty = diff;
    prob.id = tmpl.id + "#" + diff + "#" + seed;
    return prob;
  }

  window.Problems = { generate, TOPICS, registry, byTopic };
})();
