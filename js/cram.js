/* ============================================================
   cram.js — last-minute exam cram sheet, mapped to the kisi-kisi.
   Essays (~60%): RB Tree, 2-3 Tree, Heap analysis, Disjoint Set.
   Case/coding (~40%): AVL insert / delete / implementation.
   Rules + complexity + "simulate it" / "practice code" buttons.
   Exposes window.Cram
   ============================================================ */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let openIds = { plan: true };
  let inited = false;

  const SECTIONS = [
    {
      id: "plan", title: "📋 Tonight's game plan", chip: "read first",
      body: `
        <p>Your predicted split: <b>essays ≈ 60%</b>, <b>code (AVL) ≈ 40%</b>. So spend most time on the essay structures — but they're fast to drill here.</p>
        <ol class="cram-ol">
          <li><b>Essays (RB, 2-3, Heap, Disjoint Set):</b> read the rules below, then hit <b>🎮 Simulate</b> and do the exam pattern — <b>2 inserts then 1 delete</b> — <i>one operation at a time</i>, copying the tree after each step. That's exactly what you write on paper.</li>
          <li><b>Heap analysis:</b> practice the array↔tree mapping and the build-heap = O(n) argument.</li>
          <li><b>AVL code (40%):</b> do 2–3 AVL problems in <b>Practice</b>, and skim the step-by-step build in <b>Free Zone → AVL</b>. Make sure you can write rotateLeft/Right + the 4 cases from memory.</li>
        </ol>
        <p class="cram-tip">Tip: in the playground, every operation is explained in the log on the right — copy those phrases into your essay to justify each step.</p>`,
    },
    {
      id: "rb", title: "🔴 Red-Black Tree", chip: "Essay · 2 insert, 1 delete", sim: "rb",
      body: `
        <h5>The 5 rules</h5>
        <ol class="cram-ol">
          <li>Every node is <b>red</b> or <b>black</b>.</li>
          <li>The <b>root is black</b>.</li>
          <li>Every NIL (empty leaf) is <b>black</b>.</li>
          <li><b>No red node has a red child</b> (no two reds in a row).</li>
          <li>Every path from a node down to a NIL has the <b>same number of black nodes</b> (its <i>black-height</i>).</li>
        </ol>
        <h5>Insert (new node is RED)</h5>
        <ul class="cram-ul">
          <li>Parent is <b>black</b> → done.</li>
          <li>Parent red, <b>uncle red</b> → recolor parent &amp; uncle <b>black</b>, grandparent <b>red</b>, then repeat at the grandparent.</li>
          <li>Parent red, <b>uncle black</b> → <b>rotate</b>: if the new node is a "zig-zag", first rotate the parent to make a straight line; then rotate the grandparent and recolor (parent→black, grandparent→red).</li>
          <li>Finally, force the <b>root black</b>.</li>
        </ul>
        <h5>Delete (do a BST delete; if a BLACK node was removed → fix "double black")</h5>
        <ul class="cram-ul">
          <li><b>Sibling red</b> → recolor + rotate parent so the sibling becomes black (then continue).</li>
          <li><b>Sibling black, both its children black</b> → paint the sibling <b>red</b> and move the double-black <b>up</b> to the parent.</li>
          <li><b>Sibling black, "near" child red, "far" child black</b> → rotate the sibling + recolor so the far child becomes red.</li>
          <li><b>Sibling black, "far" child red</b> → sibling takes the parent's color, parent &amp; far child go black, rotate the parent → <b>done</b>.</li>
        </ul>
        <p class="cram-cx"><b>Cost:</b> search / insert / delete all <b>O(log n)</b>; height ≤ <b>2·log₂(n+1)</b>.</p>
        <p class="cram-tip">Exam: redraw after every insert/delete, write each node's color, and check the black-height of a couple of paths.</p>`,
    },
    {
      id: "t23", title: "🗄️ 2-3 Tree", chip: "Essay · 2 insert, 1 delete", sim: "t23",
      body: `
        <h5>What it is</h5>
        <ul class="cram-ul">
          <li>Every node is a <b>2-node</b> (1 key, 2 children) or a <b>3-node</b> (2 keys, 3 children).</li>
          <li>Keys are sorted; <b>all leaves are on the same level</b> (perfectly height-balanced).</li>
        </ul>
        <h5>Insert</h5>
        <ul class="cram-ul">
          <li>Find the correct <b>leaf</b> and add the key there.</li>
          <li>If a node now has <b>3 keys</b> (a temporary 4-node), <b>split</b>: the <b>middle key moves up</b> to the parent; the other two keys become two separate nodes.</li>
          <li>If the split reaches the root, the root splits and the <b>tree grows up by one level</b> (the only way height increases).</li>
        </ul>
        <h5>Delete</h5>
        <ul class="cram-ul">
          <li>If the key is in an <b>internal</b> node, swap it with its in-order <b>predecessor/successor</b> (a leaf key), so you always delete from a leaf.</li>
          <li>Remove it from the leaf. If the leaf still has a key → done.</li>
          <li>If the leaf is now <b>empty</b> (underflow): if a sibling is a <b>3-node</b>, <b>borrow</b> (rotate a key through the parent). Otherwise <b>merge</b> the empty node with a sibling using the parent's separating key — the parent loses a key and may underflow too (repeat upward).</li>
          <li>If the root empties, its only child becomes the new root (height shrinks).</li>
        </ul>
        <p class="cram-cx"><b>Cost:</b> search / insert / delete all <b>O(log n)</b>. (A 2-3 tree is a B-tree of order 3.)</p>
        <p class="cram-tip">Exam: keep all leaves level after every step; show the temporary 4-node <i>before</i> you split it.</p>`,
    },
    {
      id: "heap", title: "⛰️ Heap — analysis", chip: "Essay", sim: "heap",
      body: `
        <h5>Structure</h5>
        <ul class="cram-ul">
          <li>A <b>complete binary tree</b> stored in an array. <b>Max-heap:</b> every parent ≥ its children (min-heap: ≤).</li>
          <li><b>Index math (0-based):</b> left = <code>2i+1</code>, right = <code>2i+2</code>, parent = <code>(i-1)/2</code>. (1-based: <code>2i</code>, <code>2i+1</code>, <code>i/2</code>.)</li>
        </ul>
        <h5>Operations &amp; cost</h5>
        <ul class="cram-ul">
          <li><b>Peek</b> max/min: <b>O(1)</b> (it's the root).</li>
          <li><b>Insert:</b> put at the end, <b>sift up</b> — <b>O(log n)</b>.</li>
          <li><b>Extract:</b> swap root with last, remove, <b>sift down</b> — <b>O(log n)</b>.</li>
          <li><b>Build-heap</b> (heapify bottom-up from the last parent): <b>O(n)</b> — <u>not</u> O(n log n)! Most nodes are near the bottom and barely sift down; the work sums to Σ&nbsp;(#nodes at height h)·h = O(n).</li>
          <li>Inserting n items one-by-one instead is <b>O(n log n)</b>.</li>
          <li><b>Heapsort:</b> build-heap O(n), then extract-max n times → <b>O(n log n)</b>, <b>in place</b> (O(1) extra), <b>not stable</b>.</li>
        </ul>
        <p class="cram-tip">Likely "analysis" questions: convert an array ↔ tree, run build-heap and show each sift, count swaps/comparisons, and justify why build-heap is O(n) while heapsort is O(n log n).</p>`,
    },
    {
      id: "dsu", title: "🔗 Disjoint Set (Union-Find)", chip: "Essay", sim: "dsu",
      body: `
        <h5>Operations</h5>
        <ul class="cram-ul">
          <li><b>makeSet:</b> every element is its own parent (its own group).</li>
          <li><b>find(x):</b> follow <code>parent</code> pointers to the <b>root</b> (the group's representative).</li>
          <li><b>union(a,b):</b> link the two roots together.</li>
        </ul>
        <h5>The two optimizations</h5>
        <ul class="cram-ul">
          <li><b>Union by rank/size:</b> attach the <b>shorter/smaller</b> tree under the taller/bigger one (keeps trees flat).</li>
          <li><b>Path compression:</b> during <code>find</code>, repoint every visited node straight at the root.</li>
        </ul>
        <h5>Cost &amp; uses</h5>
        <ul class="cram-ul">
          <li>With <b>both</b> optimizations: amortized <b>O(α(n)) ≈ O(1)</b> per op (α = inverse Ackermann, ≤ 4 for any real n). One optimization → O(log n); naive → O(n) worst.</li>
          <li><b>Cycle detection:</b> an edge (a,b) makes a cycle iff <code>find(a) == find(b)</code> before union.</li>
          <li><b>Connected components:</b> the answer is the number of distinct roots. Also: Kruskal's MST.</li>
        </ul>
        <p class="cram-tip">Exam: after each union/find, redraw the <code>parent[]</code> array (and the forest), and note ranks.</p>`,
    },
    {
      id: "avl", title: "🌲 AVL Tree", chip: "Code (AVL case) · insert, delete, implement", sim: "avl", practice: "AVL", freezone: true,
      body: `
        <h5>Balance</h5>
        <ul class="cram-ul">
          <li>A BST where every node's <b>balance factor</b> bf = height(left) − height(right) is <b>−1, 0, or +1</b>.</li>
          <li>If an operation makes |bf| = 2, <b>rotate</b> the lowest unbalanced node:</li>
          <li><b>LL</b> (left-left heavy) → single <b>right</b> rotation.</li>
          <li><b>RR</b> → single <b>left</b> rotation.</li>
          <li><b>LR</b> → <b>left</b>-rotate the left child, then <b>right</b>-rotate the node.</li>
          <li><b>RL</b> → <b>right</b>-rotate the right child, then <b>left</b>-rotate the node.</li>
        </ul>
        <h5>Insert &amp; delete</h5>
        <ul class="cram-ul">
          <li><b>Insert:</b> BST insert, update heights on the way back up, rebalance (one rotation case fixes it).</li>
          <li><b>Delete:</b> BST delete (a 2-child node is replaced by its in-order successor), update heights, rebalance up the path — a delete may trigger <b>more than one</b> rotation.</li>
          <li>Height stays <b>O(log n)</b> (≤ ~1.44·log₂ n).</li>
        </ul>
        <h5>Implementation checklist (for the coding case)</h5>
        <ul class="cram-ul">
          <li>Node has a <b>height</b> field; <code>h(NULL)=0</code>.</li>
          <li><code>rotateLeft/rotateRight</code> return the <b>new subtree root</b> and recompute heights (bottom node first).</li>
          <li><code>balance(node)</code> checks bf and applies LL/RR/LR/RL.</li>
          <li>For "k-th smallest / rank" tasks, also store a <b>subtree size</b> field.</li>
        </ul>
        <p class="cram-tip">This is the 40% coding case. Drill it in <b>Practice</b> (real judge) and read the full build in <b>Free Zone → AVL</b>.</p>`,
    },
  ];

  function cardHtml(s) {
    const open = !!openIds[s.id];
    const btns = [];
    if (s.sim) btns.push(`<button class="btn small" data-sim="${s.sim}">🎮 Simulate step-by-step</button>`);
    if (s.practice) btns.push(`<button class="btn small" data-practice="${s.practice}">⌨️ Practice the code</button>`);
    if (s.freezone) btns.push(`<button class="btn small ghost" data-fz="1">🛠️ Free Zone builder</button>`);
    return `<div class="cram-card ${open ? "open" : ""}" data-card="${s.id}">
      <div class="cram-head" data-head="${s.id}">
        <span class="cram-title">${s.title}</span>
        <span class="cram-chip">${s.chip}</span>
        <span class="bcaret">▸</span>
      </div>
      <div class="cram-body">
        ${s.body}
        ${btns.length ? `<div class="cram-actions">${btns.join("")}</div>` : ""}
      </div>
    </div>`;
  }

  function render() {
    $("cramWrap").innerHTML = `<div class="cram-list">${SECTIONS.map(cardHtml).join("")}</div>`;
  }

  function openPlayground(struct) {
    const tab = document.querySelector('.tab[data-view="trees"]');
    if (tab) tab.click();
    if (window.Trees) window.Trees.show(struct);
  }
  function openPractice(topic) {
    const sel = $("topicSelect"); if (sel) sel.value = topic;
    const tab = document.querySelector('.tab[data-view="practice"]'); if (tab) tab.click();
    const btn = $("newProblemBtn"); if (btn) btn.click();
  }
  function openFreezone() {
    const tab = document.querySelector('.tab[data-view="freezone"]'); if (tab) tab.click();
  }

  function init() {
    if (inited) return; inited = true;
    const wrap = $("cramWrap");
    wrap.addEventListener("click", (e) => {
      const sim = e.target.closest("[data-sim]");
      if (sim) { openPlayground(sim.dataset.sim); return; }
      const pr = e.target.closest("[data-practice]");
      if (pr) { openPractice(pr.dataset.practice); return; }
      const fz = e.target.closest("[data-fz]");
      if (fz) { openFreezone(); return; }
      const head = e.target.closest(".cram-head");
      if (head) {
        const id = head.dataset.head; openIds[id] = !openIds[id];
        const card = wrap.querySelector('[data-card="' + id + '"]');
        if (card) card.classList.toggle("open", openIds[id]);
      }
    });
  }

  function show() { init(); render(); }
  window.Cram = { show };
})();
