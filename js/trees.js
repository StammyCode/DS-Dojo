/* ============================================================
   trees.js — interactive tree playground / minigames
   Heap, AVL, Red-Black (insert), B-Tree (insert), Disjoint Set.
   Animated SVG + a step-by-step operation log.
   Exposes window.Trees
   ============================================================ */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = window.Util.escapeHtml;
  const SVGNS = "http://www.w3.org/2000/svg";

  const NODE_R = 18, GAPX = 48, GAPY = 74;
  const KEYW = 30, BOXH = 34, BGY = 84;

  let svg, edgesG, nodesG, nodeEls = {}, edgeEls = {}, btreeMode = false;
  let logGroups = [];
  let inited = false;
  let cur = "heap";

  // per-structure state (kept for the session)
  const S = {
    heap: { arr: [] },
    avl: { root: null },
    rb: { root: null, nil: null },
    btree: { root: null, order: 3 },
    dsu: { n: 8, parent: [], rank: [] },
  };

  function mk(t) { return document.createElementNS(SVGNS, t); }
  function resetStage() {
    svg.innerHTML = "";
    edgesG = mk("g"); nodesG = mk("g");
    svg.appendChild(edgesG); svg.appendChild(nodesG);
    nodeEls = {}; edgeEls = {};
  }

  function fitView(pts, pad) {
    pad = pad || NODE_R + 28;
    if (!pts.length) { svg.setAttribute("viewBox", "0 0 480 240"); return; }
    let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    pts.forEach((p) => { minx = Math.min(minx, p.x0 != null ? p.x0 : p.x); maxx = Math.max(maxx, p.x1 != null ? p.x1 : p.x); miny = Math.min(miny, p.y); maxy = Math.max(maxy, p.y); });
    svg.setAttribute("viewBox", (minx - pad) + " " + (miny - pad) + " " + ((maxx - minx) + 2 * pad) + " " + ((maxy - miny) + 2 * pad));
  }

  // keyed paint (circles + edges) with CSS transitions
  function paintGraph(nodes, edges) {
    if (btreeMode) { resetStage(); btreeMode = false; }
    const seenE = {};
    edges.forEach((e) => {
      seenE[e.key] = 1;
      let ln = edgeEls[e.key];
      if (!ln) { ln = mk("line"); ln.setAttribute("class", "tedge"); edgesG.appendChild(ln); edgeEls[e.key] = ln; ln.setAttribute("x1", e.x1); ln.setAttribute("y1", e.y1); ln.setAttribute("x2", e.x2); ln.setAttribute("y2", e.y2); }
      ln.setAttribute("x1", e.x1); ln.setAttribute("y1", e.y1); ln.setAttribute("x2", e.x2); ln.setAttribute("y2", e.y2);
    });
    Object.keys(edgeEls).forEach((k) => { if (!seenE[k]) { edgeEls[k].remove(); delete edgeEls[k]; } });

    const seenN = {};
    nodes.forEach((nd) => {
      seenN[nd.key] = 1;
      let g = nodeEls[nd.key];
      if (!g) {
        g = mk("g");
        const c = mk("circle"); c.setAttribute("r", NODE_R); g.appendChild(c);
        const t = mk("text"); t.setAttribute("class", "tlabel"); t.setAttribute("text-anchor", "middle"); t.setAttribute("dy", "0.34em"); g.appendChild(t);
        const s = mk("text"); s.setAttribute("class", "tsub"); s.setAttribute("text-anchor", "middle"); s.setAttribute("dy", "-1.7em"); g.appendChild(s);
        nodesG.appendChild(g); nodeEls[nd.key] = g;
        g.setAttribute("transform", "translate(" + nd.x + "," + nd.y + ")");
      }
      g.setAttribute("class", "tnode " + (nd.cls || ""));
      g.setAttribute("transform", "translate(" + nd.x + "," + nd.y + ")");
      g.querySelector(".tlabel").textContent = nd.label;
      g.querySelector(".tsub").textContent = nd.sub || "";
    });
    Object.keys(nodeEls).forEach((k) => { if (!seenN[k]) { nodeEls[k].remove(); delete nodeEls[k]; } });
    fitView(nodes);
  }

  // ---------------- logging ----------------
  function pushLog(title, lines) {
    logGroups.unshift({ title: title, lines: lines || [] });
    if (logGroups.length > 25) logGroups.length = 25;
    renderLog();
  }
  function renderLog() {
    $("treeLog").innerHTML = "<h4>Operation log</h4>" + (logGroups.length ? "" : '<div class="muted">Do something above — every step shows up here.</div>') +
      logGroups.map((g, i) => `<div class="logrow ${i === 0 ? "fresh" : ""}"><div class="logtitle">${esc(g.title)}</div>${g.lines.map((l) => `<div class="logline">${esc(l)}</div>`).join("")}</div>`).join("");
  }

  /* ===================== HEAP ===================== */
  const Heap = {
    controls() {
      return ctrlRow([
        numInput("heapVal", "value"),
        btn("heapPush", "➕ Insert"),
        btn("heapPop", "⬆ Extract Max"),
        btn("heapRand", "🎲 Random"),
        btn("heapClear", "🗑 Clear", "ghost"),
      ]) + `<div class="arrview" id="heapArr"></div>`;
    },
    wire() {
      $("heapPush").onclick = () => { const v = readNum("heapVal"); if (v != null) Heap.push(v); };
      $("heapPop").onclick = () => Heap.pop();
      $("heapRand").onclick = () => { S.heap.arr = []; for (let i = 0; i < 7; i++) Heap._raw(rand(1, 99)); Heap.render(); pushLog("Random heap built", ["Inserted 7 random values."]); };
      $("heapClear").onclick = () => { S.heap.arr = []; Heap.render(); pushLog("Cleared", []); };
    },
    _raw(v) { const a = S.heap.arr; a.push(v); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[i] > a[p]) { [a[i], a[p]] = [a[p], a[i]]; i = p; } else break; } },
    push(v) {
      const a = S.heap.arr; a.push(v);
      const log = ["Placed " + v + " at the end (index " + (a.length - 1) + ")."];
      let i = a.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (a[i] > a[p]) { log.push("…" + a[i] + " > parent " + a[p] + " → sift up (swap)."); [a[i], a[p]] = [a[p], a[i]]; i = p; }
        else { log.push("…" + a[i] + " ≤ parent " + a[p] + " → stop. Heap property restored."); break; }
      }
      if (i === 0) log.push(v === a[0] ? "Reached the root — " + v + " is the new max." : "Reached the root.");
      Heap.render(new Set([i]));
      pushLog("Insert " + v, log);
    },
    pop() {
      const a = S.heap.arr;
      if (!a.length) { pushLog("Extract Max", ["Heap is empty — nothing to extract."]); return; }
      const top = a[0]; const log = ["Max is at the root: " + top + "."];
      const last = a.pop();
      if (a.length) {
        a[0] = last; log.push("Moved last element " + last + " to the root, then sift down:");
        let i = 0;
        while (true) {
          let l = 2 * i + 1, r = 2 * i + 2, big = i;
          if (l < a.length && a[l] > a[big]) big = l;
          if (r < a.length && a[r] > a[big]) big = r;
          if (big === i) { log.push("…" + a[i] + " ≥ its children → stop."); break; }
          log.push("…" + a[i] + " < child " + a[big] + " → swap down."); [a[i], a[big]] = [a[big], a[i]]; i = big;
        }
      }
      Heap.render();
      pushLog("Extract Max → " + top, log);
    },
    render(hl) {
      hl = hl || new Set();
      const a = S.heap.arr;
      const nodes = [], edges = [];
      const levels = a.length ? Math.floor(Math.log2(a.length)) + 1 : 0;
      const width = Math.max(1, Math.pow(2, levels - 1)) * GAPX;
      for (let i = 0; i < a.length; i++) {
        const depth = Math.floor(Math.log2(i + 1));
        const levelStart = Math.pow(2, depth) - 1;
        const pos = i - levelStart;
        const x = (pos + 0.5) * (width / Math.pow(2, depth));
        const y = depth * GAPY;
        nodes.push({ key: "h" + i, x: x, y: y, label: a[i], cls: i === 0 ? "root " + (hl.has(i) ? "hl" : "") : (hl.has(i) ? "hl" : "") });
        if (i > 0) { const p = (i - 1) >> 1; const pd = Math.floor(Math.log2(p + 1)); const px = ((p - (Math.pow(2, pd) - 1)) + 0.5) * (width / Math.pow(2, pd)); const py = pd * GAPY; edges.push({ key: "h" + i, x1: px, y1: py, x2: x, y2: y }); }
      }
      paintGraph(nodes, edges);
      $("heapArr").innerHTML = a.length ? "array: " + a.map((v, i) => `<span class="cell ${hl.has(i) ? "hl" : ""}">${v}</span>`).join("") : "";
    },
  };

  /* ===================== AVL ===================== */
  function aH(n) { return n ? n.h : 0; }
  function aUpd(n) { n.h = 1 + Math.max(aH(n.l), aH(n.r)); }
  function aBf(n) { return n ? aH(n.l) - aH(n.r) : 0; }
  function aRotR(y) { const x = y.l, t = x.r; x.r = y; y.l = t; aUpd(y); aUpd(x); return x; }
  function aRotL(x) { const y = x.r, t = y.l; y.l = x; x.r = t; aUpd(x); aUpd(y); return y; }

  const AVL = {
    controls() { return ctrlRow([numInput("avlVal", "key"), btn("avlIns", "➕ Insert"), btn("avlDel", "➖ Delete"), btn("avlRand", "🎲 Random"), btn("avlClear", "🗑 Clear", "ghost")]); },
    wire() {
      $("avlIns").onclick = () => { const v = readNum("avlVal"); if (v != null) AVL.insert(v); };
      $("avlDel").onclick = () => { const v = readNum("avlVal"); if (v != null) AVL.del(v); };
      $("avlRand").onclick = () => { S.avl.root = null; const used = new Set(); const log = []; for (let i = 0; i < 8; i++) { let v; do { v = rand(1, 99); } while (used.has(v)); used.add(v); S.avl.root = AVL._ins(S.avl.root, v, []); } AVL.render(new Set()); pushLog("Random AVL", ["Inserted 8 random keys (auto-balanced)."]); };
      $("avlClear").onclick = () => { S.avl.root = null; AVL.render(new Set()); pushLog("Cleared", []); };
    },
    _ins(n, k) { if (!n) return { key: k, h: 1, l: null, r: null }; if (k < n.key) n.l = AVL._ins(n.l, k); else if (k > n.key) n.r = AVL._ins(n.r, k); else return n; aUpd(n); const b = aBf(n); if (b > 1 && k < n.l.key) return aRotR(n); if (b < -1 && k > n.r.key) return aRotL(n); if (b > 1 && k > n.l.key) { n.l = aRotL(n.l); return aRotR(n); } if (b < -1 && k < n.r.key) { n.r = aRotR(n.r); return aRotL(n); } return n; },
    insert(k) {
      const log = []; const hl = new Set();
      function ins(n) {
        if (!n) { log.push("Inserted " + k + " as a new leaf."); hl.add(k); return { key: k, h: 1, l: null, r: null }; }
        if (k < n.key) n.l = ins(n.l);
        else if (k > n.key) n.r = ins(n.r);
        else { log.push(k + " already present — ignored."); return n; }
        aUpd(n); const b = aBf(n);
        if (b > 1 && k < n.l.key) { log.push("Node " + n.key + " is left-heavy (bf=" + b + "): LL case → right rotation."); hl.add(n.key); return aRotR(n); }
        if (b < -1 && k > n.r.key) { log.push("Node " + n.key + " is right-heavy (bf=" + b + "): RR case → left rotation."); hl.add(n.key); return aRotL(n); }
        if (b > 1 && k > n.l.key) { log.push("Node " + n.key + " LR case → left-rotate " + n.l.key + ", then right-rotate " + n.key + "."); hl.add(n.key); n.l = aRotL(n.l); return aRotR(n); }
        if (b < -1 && k < n.r.key) { log.push("Node " + n.key + " RL case → right-rotate " + n.r.key + ", then left-rotate " + n.key + "."); hl.add(n.key); n.r = aRotR(n.r); return aRotL(n); }
        return n;
      }
      S.avl.root = ins(S.avl.root);
      AVL.render(hl); pushLog("Insert " + k, log.length ? log : ["No change."]);
    },
    del(k) {
      const log = []; const hl = new Set(); let found = false;
      function mn(n) { while (n.l) n = n.l; return n; }
      function reb(n) { aUpd(n); const b = aBf(n); if (b > 1) { if (aBf(n.l) < 0) { log.push("…double rotation at " + n.key + " (LR)."); n.l = aRotL(n.l); } log.push("…right rotation at " + n.key + " to rebalance."); hl.add(n.key); return aRotR(n); } if (b < -1) { if (aBf(n.r) > 0) { log.push("…double rotation at " + n.key + " (RL)."); n.r = aRotR(n.r); } log.push("…left rotation at " + n.key + " to rebalance."); hl.add(n.key); return aRotL(n); } return n; }
      function del(n) {
        if (!n) { return null; }
        if (k < n.key) n.l = del(n.l);
        else if (k > n.key) n.r = del(n.r);
        else { found = true; log.push("Found " + k + " — removing it."); if (!n.l || !n.r) { return n.l || n.r || null; } const m = mn(n.r); log.push("Two children → replace with in-order successor " + m.key + "."); n.key = m.key; n.r = (function d2(x, kk) { if (!x) return null; if (kk < x.key) x.l = d2(x.l, kk); else if (kk > x.key) x.r = d2(x.r, kk); else { if (!x.l || !x.r) return x.l || x.r || null; } return reb(x); })(n.r, m.key); }
        return reb(n);
      }
      S.avl.root = del(S.avl.root);
      if (!found) log.push(k + " is not in the tree.");
      AVL.render(hl); pushLog("Delete " + k, log);
    },
    render(hl) { renderBinary(S.avl.root, "avl", hl, (n) => "bf " + aBf(n)); },
  };

  /* ===================== RED-BLACK (insert) ===================== */
  const RB = {
    ensureNil() { if (!S.rb.nil) { S.rb.nil = { color: "B", key: null }; S.rb.nil.l = S.rb.nil.r = S.rb.nil.p = S.rb.nil; S.rb.root = S.rb.nil; } },
    controls() { return ctrlRow([numInput("rbVal", "key"), btn("rbIns", "➕ Insert"), btn("rbDel", "➖ Delete"), btn("rbRand", "🎲 Random"), btn("rbClear", "🗑 Clear", "ghost")]); },
    wire() {
      RB.ensureNil();
      $("rbIns").onclick = () => { const v = readNum("rbVal"); if (v != null) RB.insert(v); };
      $("rbDel").onclick = () => { const v = readNum("rbVal"); if (v != null) RB.delete(v); };
      $("rbRand").onclick = () => { S.rb.nil = null; RB.ensureNil(); const used = new Set(); for (let i = 0; i < 7; i++) { let v; do { v = rand(1, 99); } while (used.has(v)); used.add(v); RB._silentInsert(v); } RB.render(new Set()); pushLog("Random RB tree", ["Inserted 7 random keys with recolor/rotate fix-ups."]); };
      $("rbClear").onclick = () => { S.rb.nil = null; RB.ensureNil(); RB.render(new Set()); pushLog("Cleared", []); };
    },
    rotL(x) { const nil = S.rb.nil; const y = x.r; x.r = y.l; if (y.l !== nil) y.l.p = x; y.p = x.p; if (x.p === nil) S.rb.root = y; else if (x === x.p.l) x.p.l = y; else x.p.r = y; y.l = x; x.p = y; },
    rotR(x) { const nil = S.rb.nil; const y = x.l; x.l = y.r; if (y.r !== nil) y.r.p = x; y.p = x.p; if (x.p === nil) S.rb.root = y; else if (x === x.p.r) x.p.r = y; else x.p.l = y; y.r = x; x.p = y; },
    bst(k) { const nil = S.rb.nil; let y = nil, x = S.rb.root; while (x !== nil) { y = x; if (k === x.key) return null; x = k < x.key ? x.l : x.r; } const z = { key: k, color: "R", l: nil, r: nil, p: y }; if (y === nil) S.rb.root = z; else if (k < y.key) y.l = z; else y.r = z; return z; },
    fix(z, log, hl) {
      const nil = S.rb.nil;
      while (z.p.color === "R") {
        if (z.p === z.p.p.l) {
          const u = z.p.p.r;
          if (u.color === "R") { log.push("Uncle of " + z.key + " is red → recolor parent " + z.p.key + " & uncle " + u.key + " black, grandparent " + z.p.p.key + " red; move up."); z.p.color = "B"; u.color = "B"; z.p.p.color = "R"; hl.add(z.p.key); hl.add(u.key); z = z.p.p; }
          else { if (z === z.p.r) { z = z.p; log.push("Left-rotate at " + z.key + " (turn into a line)."); RB.rotL(z); } log.push("Recolor " + z.p.key + " black, " + z.p.p.key + " red; right-rotate at " + z.p.p.key + "."); z.p.color = "B"; z.p.p.color = "R"; hl.add(z.p.key); RB.rotR(z.p.p); }
        } else {
          const u = z.p.p.l;
          if (u.color === "R") { log.push("Uncle of " + z.key + " is red → recolor & move up."); z.p.color = "B"; u.color = "B"; z.p.p.color = "R"; hl.add(z.p.key); hl.add(u.key); z = z.p.p; }
          else { if (z === z.p.l) { z = z.p; log.push("Right-rotate at " + z.key + "."); RB.rotR(z); } log.push("Recolor & left-rotate at " + z.p.p.key + "."); z.p.color = "B"; z.p.p.color = "R"; hl.add(z.p.key); RB.rotL(z.p.p); }
        }
      }
      if (S.rb.root.color !== "B") log.push("Force the root black (red-black rule).");
      S.rb.root.color = "B";
    },
    _silentInsert(k) { const z = RB.bst(k); if (!z) return; RB.fix(z, [], new Set()); },
    _transplant(u, v) { const nil = S.rb.nil; if (u.p === nil) S.rb.root = v; else if (u === u.p.l) u.p.l = v; else u.p.r = v; v.p = u.p; },
    _min(x) { const nil = S.rb.nil; while (x.l !== nil) x = x.l; return x; },
    delete(k) {
      const nil = S.rb.nil;
      let z = S.rb.root;
      while (z !== nil && z.key !== k) z = k < z.key ? z.l : z.r;
      if (z === nil) { RB.render(new Set()); pushLog("Delete " + k, [k + " is not in the tree."]); return; }
      const log = ["Deleting " + k + "."]; const hl = new Set();
      let y = z, yColor = y.color, x;
      if (z.l === nil) { x = z.r; RB._transplant(z, z.r); }
      else if (z.r === nil) { x = z.l; RB._transplant(z, z.l); }
      else {
        y = RB._min(z.r); yColor = y.color; x = y.r;
        log.push("Two children → splice in successor " + y.key + ".");
        if (y.p === z) { x.p = y; }
        else { RB._transplant(y, y.r); y.r = z.r; y.r.p = y; }
        RB._transplant(z, y); y.l = z.l; y.l.p = y; y.color = z.color;
      }
      if (yColor === "B") { log.push("A BLACK node was removed → fix the 'double black'."); RB._delFix(x, log, hl); }
      else log.push("Removed a red node — no rule broken.");
      S.rb.root.color = "B";
      RB.render(hl); pushLog("Delete " + k, log);
    },
    _delFix(x, log, hl) {
      const nil = S.rb.nil;
      while (x !== S.rb.root && x.color === "B") {
        if (x === x.p.l) {
          let w = x.p.r;
          if (w.color === "R") { log.push("Sibling " + w.key + " is red → recolor & left-rotate parent " + x.p.key + "."); w.color = "B"; x.p.color = "R"; RB.rotL(x.p); w = x.p.r; }
          if (w.l.color === "B" && w.r.color === "B") { log.push("Sibling " + w.key + " black with black children → paint it red, push the problem up."); w.color = "R"; if (x.p.key != null) hl.add(x.p.key); x = x.p; }
          else {
            if (w.r.color === "B") { log.push("Far nephew black → recolor & right-rotate sibling " + w.key + "."); w.l.color = "B"; w.color = "R"; RB.rotR(w); w = x.p.r; }
            log.push("Recolor & left-rotate parent " + x.p.key + " — double black cleared."); w.color = x.p.color; x.p.color = "B"; w.r.color = "B"; if (w.key != null) hl.add(w.key); RB.rotL(x.p); x = S.rb.root;
          }
        } else {
          let w = x.p.l;
          if (w.color === "R") { log.push("Sibling " + w.key + " is red → recolor & right-rotate parent " + x.p.key + "."); w.color = "B"; x.p.color = "R"; RB.rotR(x.p); w = x.p.l; }
          if (w.r.color === "B" && w.l.color === "B") { log.push("Sibling " + w.key + " black with black children → paint it red, push the problem up."); w.color = "R"; if (x.p.key != null) hl.add(x.p.key); x = x.p; }
          else {
            if (w.l.color === "B") { log.push("Far nephew black → recolor & left-rotate sibling " + w.key + "."); w.r.color = "B"; w.color = "R"; RB.rotL(w); w = x.p.l; }
            log.push("Recolor & right-rotate parent " + x.p.key + " — double black cleared."); w.color = x.p.color; x.p.color = "B"; w.l.color = "B"; if (w.key != null) hl.add(w.key); RB.rotR(x.p); x = S.rb.root;
          }
        }
      }
      x.color = "B";
    },
    insert(k) {
      const z = RB.bst(k);
      if (!z) { RB.render(new Set()); pushLog("Insert " + k, [k + " already present — ignored."]); return; }
      const log = ["Inserted " + k + " as a RED leaf."]; const hl = new Set([k]);
      RB.fix(z, log, hl);
      RB.render(hl); pushLog("Insert " + k, log);
    },
    render(hl) {
      const nil = S.rb.nil; if (!nil || S.rb.root === nil) { paintGraph([], []); return; }
      const nodes = [], edges = []; let idx = 0;
      (function place(n, depth) { if (n === nil) return; place(n.l, depth + 1); n._x = idx++; n._d = depth; place(n.r, depth + 1); })(S.rb.root, 0);
      (function walk(n) { if (n === nil) return; const x = n._x * GAPX, y = n._d * GAPY; nodes.push({ key: "k" + n.key, x: x, y: y, label: n.key, cls: (n.color === "R" ? "red" : "black") + (hl.has(n.key) ? " hl" : "") }); [n.l, n.r].forEach((c) => { if (c !== nil) edges.push({ key: "k" + c.key, x1: x, y1: y, x2: c._x * GAPX, y2: c._d * GAPY }); }); walk(n.l); walk(n.r); })(S.rb.root);
      paintGraph(nodes, edges);
    },
  };

  /* ===================== B-TREE (insert) ===================== */
  const BT = {
    controls() {
      return ctrlRow([
        labelSel("btOrder", "order m", [["3", "3"], ["4", "4"], ["5", "5"]], String(S.btree.order)),
        numInput("btVal", "key"), btn("btIns", "➕ Insert"), btn("btRand", "🎲 Random"), btn("btClear", "🗑 Clear", "ghost"),
      ]);
    },
    wire() {
      if (!S.btree.root) S.btree.root = { keys: [], children: [], leaf: true };
      $("btOrder").onchange = function () { S.btree.order = parseInt(this.value, 10); S.btree.root = { keys: [], children: [], leaf: true }; BT.render([]); pushLog("Order changed to " + S.btree.order, ["Tree reset. Each node now holds up to " + (S.btree.order - 1) + " keys."]); };
      $("btIns").onclick = () => { const v = readNum("btVal"); if (v != null) BT.insert(v); };
      $("btRand").onclick = () => { S.btree.root = { keys: [], children: [], leaf: true }; const used = new Set(); for (let i = 0; i < 9; i++) { let v; do { v = rand(1, 60); } while (used.has(v)); used.add(v); BT._ins(v, []); } BT.render([]); pushLog("Random B-tree", ["Inserted 9 random keys (order " + S.btree.order + ")."]); };
      $("btClear").onclick = () => { S.btree.root = { keys: [], children: [], leaf: true }; BT.render([]); pushLog("Cleared", []); };
    },
    maxKeys() { return S.btree.order - 1; },
    // Bottom-up insert: descend to a leaf, insert, then split any node that
    // overflows on the way back up (median promoted to the parent).
    _insertRec(node, k, log) {
      if (node.leaf) {
        let i = node.keys.length - 1;
        while (i >= 0 && k < node.keys[i]) i--;
        node.keys.splice(i + 1, 0, k);
        if (log) log.push("Placed " + k + " into leaf [" + node.keys.join(",") + "].");
      } else {
        let i = node.keys.length - 1;
        while (i >= 0 && k < node.keys[i]) i--;
        i++;
        const promo = BT._insertRec(node.children[i], k, log);
        if (promo) { node.keys.splice(i, 0, promo.key); node.children.splice(i + 1, 0, promo.right); }
      }
      if (node.keys.length > BT.maxKeys()) {
        const mid = Math.floor(node.keys.length / 2);
        const med = node.keys[mid];
        const right = { keys: node.keys.slice(mid + 1), children: node.leaf ? [] : node.children.slice(mid + 1), leaf: node.leaf };
        node.keys = node.keys.slice(0, mid);
        if (!node.leaf) node.children = node.children.slice(0, mid + 1);
        if (log) log.push("Node overflowed (" + (BT.maxKeys() + 1) + " keys) → split; median " + med + " moves up.");
        return { key: med, right: right };
      }
      return null;
    },
    _ins(k, log) {
      const oldRoot = S.btree.root;
      const promo = BT._insertRec(oldRoot, k, log);
      if (promo) { S.btree.root = { keys: [promo.key], children: [oldRoot, promo.right], leaf: false }; if (log) log.push("Root split → the tree grew one level taller."); }
    },
    insert(k) {
      let dup = false; (function find(n) { if (!n) return; if (n.keys.indexOf(k) >= 0) dup = true; (n.children || []).forEach(find); })(S.btree.root);
      if (dup) { BT.render([]); pushLog("Insert " + k, [k + " already present — ignored."]); return; }
      const log = []; BT._ins(k, log); BT.render([k]); pushLog("Insert " + k, log.length ? log : ["Placed " + k + "."]);
    },
    render(hlKeys) { renderBoxes(S.btree.root, hlKeys); },
  };

  /* ===================== DISJOINT SET ===================== */
  const DSU = {
    ensure() { if (!S.dsu.parent.length) DSU.reset(S.dsu.n); },
    reset(n) { S.dsu.n = n; S.dsu.parent = []; S.dsu.rank = []; for (let i = 0; i <= n; i++) { S.dsu.parent[i] = i; S.dsu.rank[i] = 0; } },
    controls() {
      return ctrlRow([
        numInput("dsuN", "N", String(S.dsu.n)), btn("dsuReset", "↺ Make sets"),
        sep(),
        numInput("dsuA", "a"), numInput("dsuB", "b"), btn("dsuUnion", "🔗 Union"),
        numInput("dsuF", "x"), btn("dsuFind", "🔎 Find"),
        btn("dsuRand", "🎲 Random union"),
      ]);
    },
    wire() {
      DSU.ensure();
      $("dsuReset").onclick = () => { const n = readNum("dsuN") || 8; DSU.reset(Math.max(2, Math.min(20, n))); DSU.render(new Set()); pushLog("Make sets", [n + " singletons created — each element is its own group."]); };
      $("dsuUnion").onclick = () => { const a = readNum("dsuA"), b = readNum("dsuB"); if (a != null && b != null) DSU.union(a, b); };
      $("dsuFind").onclick = () => { const x = readNum("dsuF"); if (x != null) DSU.find(x); };
      $("dsuRand").onclick = () => { const a = rand(1, S.dsu.n), b = rand(1, S.dsu.n); DSU.union(a, b); };
    },
    findRoot(x, path) { while (S.dsu.parent[x] !== x) { if (path) path.push(x); x = S.dsu.parent[x]; } return x; },
    union(a, b) {
      if (a < 1 || b < 1 || a > S.dsu.n || b > S.dsu.n) { pushLog("Union " + a + "," + b, ["Out of range (1.." + S.dsu.n + ")."]); return; }
      const log = []; const ra = DSU.findRoot(a), rb = DSU.findRoot(b);
      log.push("find(" + a + ") = " + ra + ", find(" + b + ") = " + rb + ".");
      const hl = new Set([a, b]);
      if (ra === rb) { log.push("Same root → already in one group. (If this were an edge, it would close a CYCLE.)"); }
      else {
        let r1 = ra, r2 = rb;
        if (S.dsu.rank[r1] < S.dsu.rank[r2]) { const t = r1; r1 = r2; r2 = t; }
        S.dsu.parent[r2] = r1; log.push("Union by rank: hang " + r2 + " under " + r1 + ".");
        if (S.dsu.rank[r1] === S.dsu.rank[r2]) { S.dsu.rank[r1]++; log.push("Equal ranks → rank[" + r1 + "] becomes " + S.dsu.rank[r1] + "."); }
        hl.add(r1); hl.add(r2);
      }
      DSU.render(hl); pushLog("Union " + a + "," + b, log);
    },
    find(x) {
      if (x < 1 || x > S.dsu.n) { pushLog("Find " + x, ["Out of range."]); return; }
      const log = []; const path = []; const r = DSU.findRoot(x, path);
      log.push("Walked to root: " + (path.length ? path.concat([r]).join(" → ") : x) + ".");
      if (path.length) { path.forEach((p) => (S.dsu.parent[p] = r)); log.push("Path compression: " + path.join(", ") + " now point straight at " + r + "."); }
      else log.push(x + " is already a root.");
      DSU.render(new Set([x, r])); pushLog("Find " + x, log);
    },
    render(hl) {
      hl = hl || new Set();
      const n = S.dsu.n, par = S.dsu.parent;
      const children = {}; const roots = [];
      for (let i = 1; i <= n; i++) { if (par[i] === i) roots.push(i); else (children[par[i]] = children[par[i]] || []).push(i); }
      const nodes = [], edges = []; let slot = 0;
      function layout(id, depth) {
        const ch = children[id] || [];
        if (!ch.length) { id_x[id] = slot * GAPX; slot += 1; }
        else { ch.forEach((c) => layout(c, depth + 1)); id_x[id] = (id_x[ch[0]] + id_x[ch[ch.length - 1]]) / 2; }
        id_d[id] = depth;
      }
      const id_x = {}, id_d = {};
      roots.forEach((rt) => { layout(rt, 0); slot += 0.6; });
      for (let i = 1; i <= n; i++) {
        const x = id_x[i], y = id_d[i] * GAPY;
        const isRoot = par[i] === i;
        nodes.push({ key: "d" + i, x: x, y: y, label: i, sub: isRoot ? "r" + S.dsu.rank[i] : "", cls: (isRoot ? "root " : "") + (hl.has(i) ? "hl" : "") });
        if (!isRoot) edges.push({ key: "d" + i, x1: x, y1: y, x2: id_x[par[i]], y2: id_d[par[i]] * GAPY });
      }
      paintGraph(nodes, edges);
    },
  };

  /* ---------- generic multi-key box renderer (B-tree / 2-3 tree) ---------- */
  function renderBoxes(root, hlKeys) {
    const hl = new Set(hlKeys || []);
    resetStage(); btreeMode = true;
    const all = []; let slot = 0;
    (function layout(n, depth) {
      n._d = depth;
      if (!n.children || n.children.length === 0) { n._cx = slot * (KEYW * 1.4) + 30; slot += Math.max(1, n.keys.length); }
      else { n.children.forEach((c) => layout(c, depth + 1)); n._cx = (n.children[0]._cx + n.children[n.children.length - 1]._cx) / 2; }
      all.push(n);
    })(root, 0);
    const pts = [];
    all.forEach((n) => {
      const w = Math.max(1, n.keys.length) * KEYW + 12; const x = n._cx, y = n._d * BGY;
      (n.children || []).forEach((c) => { const ln = mk("line"); ln.setAttribute("class", "tedge"); ln.setAttribute("x1", x); ln.setAttribute("y1", y + BOXH / 2); ln.setAttribute("x2", c._cx); ln.setAttribute("y2", c._d * BGY - BOXH / 2); edgesG.appendChild(ln); });
      pts.push({ x0: x - w / 2, x1: x + w / 2, x: x, y: y });
    });
    all.forEach((n) => {
      const w = Math.max(1, n.keys.length) * KEYW + 12; const x = n._cx, y = n._d * BGY;
      const g = mk("g"); g.setAttribute("transform", "translate(" + (x - w / 2) + "," + (y - BOXH / 2) + ")");
      const rect = mk("rect"); rect.setAttribute("class", "bt-box"); rect.setAttribute("width", w); rect.setAttribute("height", BOXH); rect.setAttribute("rx", 6); g.appendChild(rect);
      const ks = n.keys.length ? n.keys : [""];
      ks.forEach((kk, i) => {
        const t = mk("text"); t.setAttribute("class", "bt-key" + (hl.has(kk) ? " hl" : "")); t.setAttribute("x", 6 + i * KEYW + KEYW / 2); t.setAttribute("y", BOXH / 2); t.setAttribute("text-anchor", "middle"); t.setAttribute("dy", "0.34em"); t.textContent = kk; g.appendChild(t);
        if (i > 0) { const dv = mk("line"); dv.setAttribute("class", "bt-div"); dv.setAttribute("x1", 6 + i * KEYW); dv.setAttribute("y1", 0); dv.setAttribute("x2", 6 + i * KEYW); dv.setAttribute("y2", BOXH); g.appendChild(dv); }
      });
      nodesG.appendChild(g);
    });
    fitView(pts, 40);
  }

  /* ===================== 2-3 TREE (insert + delete) ===================== */
  const T23 = {
    ensure() { if (!S.t23) S.t23 = { root: { keys: [], children: [], leaf: true } }; },
    controls() {
      return ctrlRow([numInput("t23Val", "key"), btn("t23Ins", "➕ Insert"), btn("t23Del", "➖ Delete"), btn("t23Rand", "🎲 Random"), btn("t23Clear", "🗑 Clear", "ghost")])
        + '<div class="ctrl-note">A 2-3 tree = each node holds 1–2 keys and has 2–3 children; all leaves stay at the same depth. Exam style: 2 inserts, then 1 delete — do them one at a time and copy each tree.</div>';
    },
    wire() {
      T23.ensure();
      $("t23Ins").onclick = () => { const v = readNum("t23Val"); if (v != null) T23.insert(v); };
      $("t23Del").onclick = () => { const v = readNum("t23Val"); if (v != null) T23.delete(v); };
      $("t23Rand").onclick = () => { S.t23 = { root: { keys: [], children: [], leaf: true } }; const used = new Set(); for (let i = 0; i < 7; i++) { let v; do { v = rand(1, 60); } while (used.has(v)); used.add(v); T23._ins(v, []); } T23.render([]); pushLog("Random 2-3 tree", ["Inserted 7 random keys."]); };
      $("t23Clear").onclick = () => { S.t23 = { root: { keys: [], children: [], leaf: true } }; T23.render([]); pushLog("Cleared", []); };
    },
    // insert: bottom-up, split a node when it reaches 3 keys (median rises)
    _insertRec(node, k, log) {
      if (node.leaf) {
        let i = node.keys.length - 1; while (i >= 0 && k < node.keys[i]) i--;
        node.keys.splice(i + 1, 0, k);
        if (log) log.push("Put " + k + " into leaf [" + node.keys.join(",") + "].");
      } else {
        let i = node.keys.length - 1; while (i >= 0 && k < node.keys[i]) i--; i++;
        const promo = T23._insertRec(node.children[i], k, log);
        if (promo) { node.keys.splice(i, 0, promo.key); node.children.splice(i + 1, 0, promo.right); }
      }
      if (node.keys.length === 3) {
        const med = node.keys[1];
        const right = { keys: [node.keys[2]], children: node.leaf ? [] : node.children.slice(2), leaf: node.leaf };
        node.keys = [node.keys[0]]; if (!node.leaf) node.children = node.children.slice(0, 2);
        if (log) log.push("Node holds 3 keys → split; middle key " + med + " moves up.");
        return { key: med, right: right };
      }
      return null;
    },
    _ins(k, log) {
      const promo = T23._insertRec(S.t23.root, k, log);
      if (promo) { S.t23.root = { keys: [promo.key], children: [S.t23.root, promo.right], leaf: false }; if (log) log.push("Root split → the tree grew one level taller."); }
    },
    insert(k) {
      let dup = false; (function f(n) { if (!n) return; if (n.keys.indexOf(k) >= 0) dup = true; (n.children || []).forEach(f); })(S.t23.root);
      if (dup) { T23.render([]); pushLog("Insert " + k, [k + " already present — ignored."]); return; }
      const log = []; T23._ins(k, log); T23.render([k]); pushLog("Insert " + k, log);
    },
    _minKey(n) { while (!n.leaf) n = n.children[0]; return n.keys[0]; },
    _delRec(node, k, log) {
      let idx = 0; while (idx < node.keys.length && node.keys[idx] < k) idx++;
      if (idx < node.keys.length && node.keys[idx] === k) {
        if (node.leaf) { node.keys.splice(idx, 1); if (log) log.push("Removed " + k + " from its leaf."); }
        else { const succ = T23._minKey(node.children[idx + 1]); if (log) log.push(k + " is internal → swap with successor " + succ + " (a leaf key)."); node.keys[idx] = succ; T23._delRec(node.children[idx + 1], succ, log); T23._fix(node, idx + 1, log); }
      } else {
        if (node.leaf) return; // not found
        T23._delRec(node.children[idx], k, log);
        T23._fix(node, idx, log);
      }
    },
    // repair child ci if it underflowed to 0 keys (a "hole")
    _fix(node, ci, log) {
      const child = node.children[ci];
      if (child.keys.length > 0) return;
      const L = ci > 0 ? node.children[ci - 1] : null;
      const Rr = ci < node.children.length - 1 ? node.children[ci + 1] : null;
      if (L && L.keys.length === 2) {                 // borrow from left sibling
        child.keys.unshift(node.keys[ci - 1]); node.keys[ci - 1] = L.keys.pop();
        if (!child.leaf) child.children.unshift(L.children.pop());
        if (log) log.push("Empty node borrows a key from its left sibling (through the parent).");
      } else if (Rr && Rr.keys.length === 2) {        // borrow from right sibling
        child.keys.push(node.keys[ci]); node.keys[ci] = Rr.keys.shift();
        if (!child.leaf) child.children.push(Rr.children.shift());
        if (log) log.push("Empty node borrows a key from its right sibling (through the parent).");
      } else if (L) {                                  // merge into left sibling
        L.keys.push(node.keys[ci - 1]); if (!child.leaf) L.children = L.children.concat(child.children);
        node.keys.splice(ci - 1, 1); node.children.splice(ci, 1);
        if (log) log.push("Both siblings minimal → merge with the left sibling (parent loses a key).");
      } else if (Rr) {                                 // merge into right sibling
        Rr.keys.unshift(node.keys[ci]); if (!child.leaf) Rr.children = child.children.concat(Rr.children);
        node.keys.splice(ci, 1); node.children.splice(ci, 1);
        if (log) log.push("Both siblings minimal → merge with the right sibling (parent loses a key).");
      }
    },
    delete(k) {
      let exists = false; (function f(n) { if (!n) return; if (n.keys.indexOf(k) >= 0) exists = true; (n.children || []).forEach(f); })(S.t23.root);
      if (!exists) { T23.render([]); pushLog("Delete " + k, [k + " is not in the tree."]); return; }
      const log = []; T23._delRec(S.t23.root, k, log);
      if (S.t23.root.keys.length === 0 && !S.t23.root.leaf) { S.t23.root = S.t23.root.children[0]; log.push("Root emptied → height shrinks by one."); }
      T23.render([]); pushLog("Delete " + k, log.length ? log : ["Removed " + k + "."]);
    },
    render(hlKeys) { renderBoxes(S.t23.root, hlKeys); },
  };

  /* ---------- generic binary renderer (AVL) ---------- */
  function renderBinary(root, prefix, hl, subFn) {
    hl = hl || new Set();
    const nodes = [], edges = []; let idx = 0;
    (function place(n, d) { if (!n) return; place(n.l, d + 1); n._x = idx++; n._d = d; place(n.r, d + 1); })(root, 0);
    (function walk(n) { if (!n) return; const x = n._x * GAPX, y = n._d * GAPY; nodes.push({ key: prefix + n.key, x: x, y: y, label: n.key, sub: subFn ? subFn(n) : "", cls: hl.has(n.key) ? "hl" : "" }); [n.l, n.r].forEach((c) => { if (c) edges.push({ key: prefix + c.key, x1: x, y1: y, x2: c._x * GAPX, y2: c._d * GAPY }); }); walk(n.l); walk(n.r); })(root);
    paintGraph(nodes, edges);
  }

  /* ---------- small control builders ---------- */
  function ctrlRow(items) { return '<div class="ctrl-row">' + items.join("") + "</div>"; }
  function numInput(id, ph, val) { return `<input type="number" id="${id}" class="ctrl-num" placeholder="${ph}" ${val != null ? 'value="' + val + '"' : ""}>`; }
  function btn(id, label, cls) { return `<button class="btn ${cls || ""} small" id="${id}">${label}</button>`; }
  function sep() { return '<span class="ctrl-sep"></span>'; }
  function labelSel(id, label, opts, val) { return `<label class="ctrl-lab">${label}<select id="${id}" class="ctrl-sel">${opts.map((o) => `<option value="${o[0]}" ${o[0] === val ? "selected" : ""}>${o[1]}</option>`).join("")}</select></label>`; }
  function readNum(id) { const v = $(id).value.trim(); if (v === "") return null; const n = parseInt(v, 10); return isNaN(n) ? null : n; }
  function rand(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  const MODS = { heap: Heap, avl: AVL, rb: RB, t23: T23, btree: BT, dsu: DSU };

  function setStruct(s) {
    if (!MODS[s]) return;
    cur = s;
    document.querySelectorAll("#treesSubtabs .subtab").forEach((t) => t.classList.toggle("active", t.dataset.struct === s));
    logGroups = []; renderLog();
    $("treesControls").innerHTML = MODS[s].controls();
    resetStage(); btreeMode = (s === "btree" || s === "t23");
    MODS[s].wire();
    MODS[s].render(new Set());
  }

  function seed() {
    [50, 30, 70, 20, 40, 60].forEach((v) => Heap._raw(v));
    [40, 20, 60, 10, 30, 50, 70, 5].forEach((v) => (S.avl.root = AVL._ins(S.avl.root, v)));
    RB.ensureNil(); [10, 20, 30, 15, 25, 5].forEach((v) => RB._silentInsert(v));
    S.btree.order = 3; S.btree.root = { keys: [], children: [], leaf: true }; [10, 20, 5, 6, 12, 30, 7, 17].forEach((v) => BT._ins(v));
    T23.ensure(); [10, 20, 5, 6, 12, 30, 7, 17].forEach((v) => T23._ins(v));
    DSU.reset(8); DSU.union; S.dsu.parent[2] = 1; S.dsu.parent[3] = 1; S.dsu.rank[1] = 1; S.dsu.parent[5] = 4;
  }

  function init() {
    if (inited) return; inited = true;
    svg = $("treeSvg"); resetStage();
    seed();
    document.getElementById("treesSubtabs").addEventListener("click", (e) => { const b = e.target.closest(".subtab"); if (b) setStruct(b.dataset.struct); });
    setStruct("heap");
  }

  function show(struct) { init(); if (struct && MODS[struct]) setStruct(struct); }

  window.Trees = { show, _t: { RB: RB, T23: T23, BT: BT, AVL: AVL, S: S } };
})();
