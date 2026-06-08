/* ============================================================
   freezone.js — guided "build it yourself" tutor.
   Pick a structure -> walk steps one at a time -> scratchpad you can run.
   Exposes window.FreeZone
   ============================================================ */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = window.Util.escapeHtml;
  const R = String.raw;

  const GUIDES = {
    heap: {
      name: "Binary Max-Heap", icon: "⛰️",
      blurb: "A heap is just an array that keeps the biggest item on top. Parent of i is (i-1)/2; children are 2i+1 and 2i+2.",
      steps: [
        { title: "The array is the heap", explain: "A binary heap is stored in a plain array — no pointers. Index 0 is the root. For node i, its children are at 2i+1 and 2i+2, and its parent is at (i-1)/2. Declare the array and a size counter.",
          code: R`#include <stdio.h>

int heap[100005];
int n = 0;   /* current number of elements */` },
        { title: "A swap helper", explain: "Heap operations are mostly swapping a node with its parent or a child. Write one tiny helper so the rest stays readable.",
          code: R`void swap(int i, int j) {
    int t = heap[i];
    heap[i] = heap[j];
    heap[j] = t;
}` },
        { title: "Sift up (bubble up)", explain: "When you add a value at the end, it may be bigger than its parent. Keep swapping it upward while it beats its parent. This restores the max-heap property after an insert.",
          code: R`void siftUp(int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (heap[i] > heap[parent]) { swap(i, parent); i = parent; }
        else break;
    }
}` },
        { title: "Insert", explain: "Insertion is: put the new value at the end (the next free slot), grow the size, then sift it up to its correct place. O(log n).",
          code: R`void push(int x) {
    heap[n] = x;
    siftUp(n);
    n++;
}` },
        { title: "Sift down (heapify)", explain: "To remove the max we'll move the last element to the root, which is probably too small. Sift it DOWN: repeatedly swap it with its LARGER child until both children are smaller.",
          code: R`void siftDown(int i) {
    while (1) {
        int l = 2*i + 1, r = 2*i + 2, big = i;
        if (l < n && heap[l] > heap[big]) big = l;
        if (r < n && heap[r] > heap[big]) big = r;
        if (big == i) break;
        swap(i, big); i = big;
    }
}` },
        { title: "Extract max", explain: "The max is always at index 0. Save it, move the last element to the root, shrink the size, then sift the new root down. O(log n).",
          code: R`int pop() {
    int top = heap[0];
    heap[0] = heap[--n];
    siftDown(0);
    return top;
}` },
        { title: "Test it in main", explain: "Push a few values, then pop them all — they should come out largest-first. That ordering is the proof your heap works.",
          code: R`int main() {
    int vals[] = {5, 1, 8, 3, 9, 2};
    for (int i = 0; i < 6; i++) push(vals[i]);
    while (n > 0) printf("%d ", pop());   /* 9 8 5 3 2 1 */
    printf("\n");
    return 0;
}` },
      ],
    },

    avl: {
      name: "AVL Tree", icon: "🌲",
      blurb: "A self-balancing BST. Every node keeps its height; if a node's two sides differ by more than 1, you rotate to fix it.",
      steps: [
        { title: "Node with a height field", explain: "An AVL node is a BST node plus a cached height. Storing height makes the balance check O(1).",
          code: R`#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int key, height;
    struct Node *l, *r;
} Node;` },
        { title: "Small helpers", explain: "h() treats a NULL child as height 0. newNode() makes a leaf (height 1). These keep the rest of the code clean.",
          code: R`int h(Node *n) { return n ? n->height : 0; }
int mx(int a, int b) { return a > b ? a : b; }

Node* newNode(int k) {
    Node *n = malloc(sizeof(Node));
    n->key = k; n->height = 1; n->l = n->r = NULL;
    return n;
}` },
        { title: "Update height & balance factor", explain: "A node's height is 1 + the taller child. Its balance factor = height(left) − height(right). Legal AVL values are −1, 0, +1.",
          code: R`void upd(Node *n) { n->height = 1 + mx(h(n->l), h(n->r)); }
int bf(Node *n) { return n ? h(n->l) - h(n->r) : 0; }` },
        { title: "Rotations", explain: "A right rotation fixes a left-heavy node; a left rotation fixes a right-heavy node. After moving pointers, recompute the heights of the two nodes that changed — bottom one first.",
          code: R`Node* rotR(Node *y) {
    Node *x = y->l, *t = x->r;
    x->r = y; y->l = t;
    upd(y); upd(x);
    return x;   /* x is the new subtree root */
}
Node* rotL(Node *x) {
    Node *y = x->r, *t = y->l;
    y->l = x; x->r = t;
    upd(x); upd(y);
    return y;
}` },
        { title: "Balance a node", explain: "After updating height, look at the balance factor. There are four cases: LL (right-rotate), RR (left-rotate), LR (left-rotate the child, then right-rotate), RL (right-rotate the child, then left-rotate).",
          code: R`Node* balance(Node *n) {
    upd(n);
    int b = bf(n);
    if (b > 1) {                      /* left heavy */
        if (bf(n->l) < 0) n->l = rotL(n->l);   /* LR */
        return rotR(n);                          /* LL */
    }
    if (b < -1) {                     /* right heavy */
        if (bf(n->r) > 0) n->r = rotR(n->r);   /* RL */
        return rotL(n);                          /* RR */
    }
    return n;
}` },
        { title: "Insert (recursive)", explain: "Insert like a normal BST, then call balance() on the way back up. Because balance() runs at every ancestor, the whole tree stays balanced.",
          code: R`Node* insert(Node *n, int k) {
    if (!n) return newNode(k);
    if (k < n->key) n->l = insert(n->l, k);
    else if (k > n->key) n->r = insert(n->r, k);
    else return n;          /* ignore duplicates */
    return balance(n);
}` },
        { title: "Verify with an in-order walk", explain: "An in-order traversal of any BST prints keys in sorted order. Insert numbers in a bad order (1..7) — a plain BST would become a line, but your AVL stays shallow.",
          code: R`void inorder(Node *n) {
    if (!n) return;
    inorder(n->l); printf("%d ", n->key); inorder(n->r);
}
int main() {
    Node *root = NULL;
    for (int i = 1; i <= 7; i++) root = insert(root, i);
    inorder(root); printf("\n");          /* 1 2 3 4 5 6 7 */
    printf("height = %d\n", h(root));      /* 3, not 7 */
    return 0;
}` },
      ],
    },

    rb: {
      name: "Red-Black Tree (insert)", icon: "🔴",
      blurb: "A BST where nodes are red/black. Rules cap the height at 2·log n. Insert as red, then fix red-red violations.",
      steps: [
        { title: "Node with color & parent", explain: "Red-black fixups look upward (parent, grandparent, uncle), so each node stores a parent pointer and a color. We use a shared NIL sentinel that is always black instead of NULL.",
          code: R`#include <stdio.h>
#include <stdlib.h>
enum { RED, BLACK };

typedef struct Node {
    int key, color;
    struct Node *l, *r, *p;
} Node;

Node *NIL;            /* shared black sentinel leaf */
Node *root;

Node* newNode(int k) {
    Node *n = malloc(sizeof(Node));
    n->key = k; n->color = RED;
    n->l = n->r = n->p = NIL;
    return n;
}` },
        { title: "Rotations (with parent links)", explain: "Same idea as AVL rotations, but you must also fix the parent pointers of the three nodes involved. This is the fiddly part — go slowly.",
          code: R`void rotL(Node *x) {
    Node *y = x->r; x->r = y->l;
    if (y->l != NIL) y->l->p = x;
    y->p = x->p;
    if (x->p == NIL) root = y;
    else if (x == x->p->l) x->p->l = y; else x->p->r = y;
    y->l = x; x->p = y;
}
void rotR(Node *x) {
    Node *y = x->l; x->l = y->r;
    if (y->r != NIL) y->r->p = x;
    y->p = x->p;
    if (x->p == NIL) root = y;
    else if (x == x->p->r) x->p->r = y; else x->p->l = y;
    y->r = x; x->p = y;
}` },
        { title: "Plain BST insert", explain: "First insert the new red node by ordinary BST descent, wiring up the parent pointer. Then we'll repair any rule violations.",
          code: R`Node* bstInsert(int k) {
    Node *y = NIL, *x = root;
    while (x != NIL) { y = x; x = (k < x->key) ? x->l : x->r; }
    Node *z = newNode(k); z->p = y;
    if (y == NIL) root = z;
    else if (k < y->key) y->l = z; else y->r = z;
    return z;
}` },
        { title: "Fix-up: the three cases", explain: "A red node must not have a red parent. While that happens, look at the UNCLE. Case 1: uncle is red → recolor parent/uncle black, grandparent red, move up. Case 2/3: uncle is black → rotate and recolor. (Mirror image when the parent is a right child.)",
          code: R`void fixup(Node *z) {
    while (z->p->color == RED) {
        if (z->p == z->p->p->l) {
            Node *u = z->p->p->r;             /* uncle */
            if (u->color == RED) {            /* case 1 */
                z->p->color = BLACK; u->color = BLACK;
                z->p->p->color = RED; z = z->p->p;
            } else {
                if (z == z->p->r) { z = z->p; rotL(z); }   /* case 2 */
                z->p->color = BLACK;          /* case 3 */
                z->p->p->color = RED; rotR(z->p->p);
            }
        } else { /* mirror: parent is a right child */
            Node *u = z->p->p->l;
            if (u->color == RED) {
                z->p->color = BLACK; u->color = BLACK;
                z->p->p->color = RED; z = z->p->p;
            } else {
                if (z == z->p->l) { z = z->p; rotR(z); }
                z->p->color = BLACK;
                z->p->p->color = RED; rotL(z->p->p);
            }
        }
    }
    root->color = BLACK;                       /* rule: root is black */
}` },
        { title: "Insert wrapper", explain: "Put it together: BST-insert the red node, then run the fix-up from there.",
          code: R`void insert(int k) {
    Node *z = bstInsert(k);
    fixup(z);
}` },
        { title: "Test it", explain: "Set up the NIL sentinel, insert a sequence, and print an in-order walk with colors. No path should have two reds in a row, and the root must be black.",
          code: R`void inorder(Node *n) {
    if (n == NIL) return;
    inorder(n->l);
    printf("%d(%c) ", n->key, n->color == RED ? 'R' : 'B');
    inorder(n->r);
}
int main() {
    NIL = malloc(sizeof(Node)); NIL->color = BLACK; root = NIL;
    int v[] = {10, 20, 30, 15, 25, 5};
    for (int i = 0; i < 6; i++) insert(v[i]);
    inorder(root); printf("\n");
    return 0;
}` },
      ],
    },

    btree: {
      name: "B-Tree (order m)", icon: "🗄️",
      blurb: "A multi-way balanced tree for disk. Each node holds up to m−1 keys. Full nodes split and push their median up.",
      steps: [
        { title: "The node", explain: "Use minimum degree t (so order m = 2t). A node holds up to 2t−1 keys and 2t children. Keep keys sorted inside each node, with a flag for leaf.",
          code: R`#include <stdio.h>
#include <stdlib.h>
#define T 2                 /* minimum degree; max keys = 2T-1 */

typedef struct Node {
    int n;                  /* number of keys */
    int key[2*T - 1];
    struct Node *child[2*T];
    int leaf;
} Node;

Node *root;` },
        { title: "Create a node", explain: "A fresh node starts empty. New nodes are created as leaves and filled in as keys arrive.",
          code: R`Node* create(int leaf) {
    Node *x = malloc(sizeof(Node));
    x->n = 0; x->leaf = leaf;
    return x;
}` },
        { title: "Search", explain: "Within a node, scan to the first key ≥ the target. If you find it, done; if the node is a leaf, it's absent; otherwise descend into the matching child.",
          code: R`Node* search(Node *x, int k) {
    int i = 0;
    while (i < x->n && k > x->key[i]) i++;
    if (i < x->n && x->key[i] == k) return x;
    if (x->leaf) return NULL;
    return search(x->child[i], k);
}` },
        { title: "Split a full child", explain: "The heart of a B-tree. When a child y is full (2T−1 keys), split it: the median key[T−1] moves UP into the parent x, the right half becomes a new node z, and y keeps the left half.",
          code: R`void splitChild(Node *x, int i) {
    Node *y = x->child[i];
    Node *z = create(y->leaf);
    z->n = T - 1;
    for (int j = 0; j < T - 1; j++) z->key[j] = y->key[j + T];
    if (!y->leaf)
        for (int j = 0; j < T; j++) z->child[j] = y->child[j + T];
    y->n = T - 1;
    for (int j = x->n; j > i; j--) x->child[j + 1] = x->child[j];
    x->child[i + 1] = z;
    for (int j = x->n - 1; j >= i; j--) x->key[j + 1] = x->key[j];
    x->key[i] = y->key[T - 1];     /* median rises */
    x->n++;
}` },
        { title: "Insert into a non-full node", explain: "If a leaf, slide the key into sorted position. If internal, find the child to descend into; split it first if it's full, then recurse.",
          code: R`void insertNonFull(Node *x, int k) {
    int i = x->n - 1;
    if (x->leaf) {
        while (i >= 0 && k < x->key[i]) { x->key[i+1] = x->key[i]; i--; }
        x->key[i+1] = k; x->n++;
    } else {
        while (i >= 0 && k < x->key[i]) i--;
        i++;
        if (x->child[i]->n == 2*T - 1) {
            splitChild(x, i);
            if (k > x->key[i]) i++;
        }
        insertNonFull(x->child[i], k);
    }
}` },
        { title: "Insert (handle a full root)", explain: "The tree grows ONLY at the root. If the root is full, make a new empty root, attach the old root as its child, split it, then insert. That's why all B-tree leaves stay at the same depth.",
          code: R`void insert(int k) {
    Node *r = root;
    if (r->n == 2*T - 1) {
        Node *s = create(0);
        s->child[0] = r;
        splitChild(s, 0);
        root = s;
        insertNonFull(s, k);
    } else insertNonFull(r, k);
}` },
        { title: "Traverse & test", explain: "An in-order traversal of a B-tree visits keys in sorted order: for each child, recurse, then print the following key. Insert 1..10 and watch them come out sorted.",
          code: R`void traverse(Node *x) {
    int i;
    for (i = 0; i < x->n; i++) {
        if (!x->leaf) traverse(x->child[i]);
        printf("%d ", x->key[i]);
    }
    if (!x->leaf) traverse(x->child[i]);
}
int main() {
    root = create(1);
    for (int k = 1; k <= 10; k++) insert(k);
    traverse(root); printf("\n");
    return 0;
}` },
      ],
    },

    dsu: {
      name: "Disjoint Set (Union-Find)", icon: "🔗",
      blurb: "Tracks which elements are grouped together. Two tricks — union by rank and path compression — make it nearly O(1).",
      steps: [
        { title: "parent[] and rank[]", explain: "Each element points to a parent; a root points to itself. rank is an upper bound on a tree's height, used to keep unions shallow. makeSet starts everyone as their own group.",
          code: R`#include <stdio.h>

int parent[100005];
int rnk[100005];

void makeSet(int n) {
    for (int i = 1; i <= n; i++) { parent[i] = i; rnk[i] = 0; }
}` },
        { title: "find() with path compression", explain: "find returns the root (the group's representative). Path compression re-points every node on the way to the root directly at the root, so future lookups are flat.",
          code: R`int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]);  /* compress */
    return parent[x];
}` },
        { title: "union by rank", explain: "To merge two groups, hang the shorter tree under the taller one (compare ranks). Equal ranks → pick either and bump its rank. This keeps trees from getting tall.",
          code: R`void unite(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return;            /* already together */
    if (rnk[ra] < rnk[rb]) { int t = ra; ra = rb; rb = t; }
    parent[rb] = ra;
    if (rnk[ra] == rnk[rb]) rnk[ra]++;
}` },
        { title: "connected query", explain: "Two elements are in the same group exactly when they share a root. This one line answers connectivity, cycle-detection and component questions.",
          code: R`int connected(int a, int b) {
    return find(a) == find(b);
}` },
        { title: "Put it to work", explain: "Cycle detection: before uniting an edge's endpoints, if they're already connected, that edge closes a cycle. Counting groups: start a counter at N and decrement on each successful union.",
          code: R`int main() {
    makeSet(6);
    int edges[][2] = {{1,2},{2,3},{4,5},{1,3}};
    int groups = 6, cycle = 0;
    for (int i = 0; i < 4; i++) {
        int a = edges[i][0], b = edges[i][1];
        if (connected(a, b)) cycle = 1;     /* {1,3} closes a cycle */
        else { unite(a, b); groups--; }
    }
    printf("cycle=%s groups=%d\n", cycle ? "yes" : "no", groups);
    return 0;
}` },
      ],
    },
  };

  const ORDER = ["heap", "avl", "rb", "btree", "dsu"];
  let cur = "heap";
  let cm = null;
  let inited = false;
  const KEY = (s, l) => "dsdojo_fz_code__" + s + "__" + l;
  const STEPKEY = (s) => "dsdojo_fz_step__" + s;
  const DONEKEY = (s) => "dsdojo_fz_done__" + s;

  function lget(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function getDone(s) { try { return JSON.parse(lget(DONEKEY(s), "[]")); } catch (e) { return []; } }
  function setDone(s, arr) { lset(DONEKEY(s), JSON.stringify(arr)); }

  function starterFor(s, lang) {
    const g = GUIDES[s];
    if (lang === "c") return "/* " + g.name + " — your scratchpad.\n   Follow the steps on the left; write each step here, then Run. */\n\n";
    if (lang === "python") return "# " + g.name + " scratchpad. Snippets in the guide are C, but the\n# concepts are identical — translate them as you go.\n\n";
    return "// " + g.name + " scratchpad. Snippets in the guide are C, but the\n// concepts are identical — translate them as you go.\n\n";
  }

  function getCode() { return cm ? cm.getValue() : $("fzEditor").value; }
  function setCode(v) { if (cm) cm.setValue(v); else $("fzEditor").value = v; }
  function setMode(lang) {
    if (!cm) return;
    cm.setOption("mode", lang === "python" ? "python" : lang === "javascript" ? "javascript" : "text/x-csrc");
  }

  function renderStructs() {
    $("fzStructs").innerHTML = ORDER.map((s) => {
      const g = GUIDES[s];
      const done = getDone(s).length, total = g.steps.length;
      return `<button class="fz-struct ${s === cur ? "active" : ""}" data-s="${s}">
        <span class="fz-ico">${g.icon}</span><span>${esc(g.name)}</span>
        <span class="fz-prog">${done}/${total}</span></button>`;
    }).join("");
  }

  function curStep() { return parseInt(lget(STEPKEY(cur), "0"), 10) || 0; }
  function setStep(i) { lset(STEPKEY(cur), String(i)); }

  function renderStep() {
    const g = GUIDES[cur];
    const i = Math.min(curStep(), g.steps.length - 1);
    const step = g.steps[i];
    const done = getDone(cur);
    const dots = g.steps.map((_, k) => `<span class="fz-dot ${done.includes(k) ? "done" : ""} ${k === i ? "cur" : ""}" data-k="${k}"></span>`).join("");
    $("fzStepPanel").innerHTML = `
      <div class="fz-blurb">${esc(g.blurb)}</div>
      <div class="fz-dots">${dots}</div>
      <div class="fz-steptitle">Step ${i + 1} of ${g.steps.length}: ${esc(step.title)}</div>
      <p class="fz-explain">${esc(step.explain)}</p>
      <button class="btn ghost small" id="fzReveal">📖 Reveal reference snippet (C)</button>
      <pre class="fz-snippet" id="fzSnippet" hidden>${esc(step.code)}</pre>
      <div class="fz-nav">
        <button class="btn" id="fzPrev" ${i === 0 ? "disabled" : ""}>◀ Prev</button>
        <button class="btn primary" id="fzDone">${done.includes(i) ? (i < g.steps.length - 1 ? "Next ▶" : "✓ Done") : "✓ Mark step done"}</button>
      </div>`;
    $("fzReveal").addEventListener("click", () => {
      const sn = $("fzSnippet"); sn.hidden = !sn.hidden;
      $("fzReveal").textContent = sn.hidden ? "📖 Reveal reference snippet (C)" : "🙈 Hide snippet";
    });
    $("fzPrev").addEventListener("click", () => { setStep(Math.max(0, i - 1)); renderStep(); });
    $("fzDone").addEventListener("click", () => {
      const d = getDone(cur); if (!d.includes(i)) d.push(i); setDone(cur, d);
      if (i < g.steps.length - 1) setStep(i + 1);
      renderStructs(); renderStep();
    });
    $("fzStepPanel").querySelectorAll(".fz-dot").forEach((el) => el.addEventListener("click", () => { setStep(parseInt(el.dataset.k, 10)); renderStep(); }));
  }

  function loadScratch() {
    const lang = $("fzLang").value;
    const saved = lget(KEY(cur, lang), null);
    setCode(saved != null ? saved : starterFor(cur, lang));
    setMode(lang);
  }
  function saveScratch() { lset(KEY(cur, $("fzLang").value), getCode()); }

  function selectStruct(s) { cur = s; renderStructs(); renderStep(); loadScratch(); }

  async function runScratch() {
    const lang = $("fzLang").value;
    const out = $("fzOutput");
    out.className = "fz-output";
    out.textContent = lang === "python" && !window.Judge.pyodideReady() ? "Loading Python runtime (first run only)…"
      : (lang === "c" ? "Compiling & running on Judge0…" : "Running…");
    $("fzRun").disabled = true;
    try {
      const r = await window.Judge.run(lang, getCode(), $("fzStdin").value || "");
      if (r.error) { out.classList.add("err"); out.textContent = r.error + (r.stdout ? "\n--- output so far ---\n" + r.stdout : ""); }
      else { out.textContent = r.stdout && r.stdout.length ? r.stdout : "(ran with no output)"; }
    } catch (e) {
      out.classList.add("err"); out.textContent = String(e && e.stack || e);
    } finally { $("fzRun").disabled = false; }
  }

  function init() {
    if (inited) return;
    inited = true;
    if (window.CodeMirror) {
      cm = CodeMirror.fromTextArea($("fzEditor"), {
        lineNumbers: true, theme: "material-darker", mode: "text/x-csrc",
        autoCloseBrackets: true, matchBrackets: true, indentUnit: 2, tabSize: 2,
      });
      cm.on("change", () => saveScratch());
    } else {
      $("fzEditor").addEventListener("input", saveScratch);
    }
    $("fzStructs").addEventListener("click", (e) => { const b = e.target.closest(".fz-struct"); if (b) selectStruct(b.dataset.s); });
    $("fzLang").addEventListener("change", loadScratch);
    $("fzRun").addEventListener("click", runScratch);
    renderStructs();
    renderStep();
    loadScratch();
  }

  function show() {
    init();
    if (cm) setTimeout(() => cm.refresh(), 0);
  }

  window.FreeZone = { show };
})();
