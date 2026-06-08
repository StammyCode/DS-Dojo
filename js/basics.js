/* ============================================================
   basics.js — "Foundations" beginner section.
   Prerequisite programming concepts (C primary, + JS & Python),
   each tagged with the data structure it's recommended for, with
   a "Got it" checkmark and a focus highlight for your weakest topic.
   Exposes window.Basics
   ============================================================ */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = window.Util.escapeHtml;
  const R = String.raw;
  const ALL = ["Heap", "AVL", "B-Tree", "Red-Black Tree", "Disjoint Set"];

  const TOPICS = [
    {
      num: 1, id: "io", title: "Reading input & printing output", start: true, tags: ALL.slice(),
      why: "Every exercise here reads from standard input and prints to standard output. This is the #1 skill to get right.",
      explain: "Programs receive data on stdin and must print answers to stdout. In C you use scanf/printf; in this site's JS editor you get helper functions; in Python you use input()/print().",
      code: {
        c: R`#include <stdio.h>
int main() {
    int n;
    scanf("%d", &n);            /* read one integer */
    char word[100];
    scanf("%s", word);          /* read one token (no spaces) */
    printf("%d %s\n", n, word);  /* print; \n ends the line */
    return 0;
}`,
        javascript: R`// This site's editor gives you these helpers:
//   input      -> the whole stdin as a string
//   nextInt()  -> next whitespace-separated integer
//   readline() -> next line
//   print(x) / println(x) / console.log(x) -> output
const n = nextInt();
const word = nextToken();
println(n + " " + word);`,
        python: R`import sys
n = int(input())          # read a line, convert to int
word = input().strip()    # read the next line
print(n, word)            # prints space-separated, newline at end`,
      },
    },
    {
      num: 2, id: "types", title: "Variables & data types", tags: ALL.slice(),
      why: "You store counts, keys and priorities in variables — pick the right type (whole number vs character vs decimal).",
      explain: "C makes you declare a type up front (int, char, long, double). JS uses let/const, Python just assigns. Use whole numbers (int) for keys and counts.",
      code: {
        c: R`int count = 0;          /* whole numbers */
long big = 1000000000;  /* larger whole numbers */
char letter = 'A';      /* a single character */
double avg = 3.5;       /* decimals */
count = count + 1;`,
        javascript: R`let count = 0;     // number (let = changeable)
const KEY = 42;    // const = fixed
let letter = "A";  // text uses quotes
count += 1;`,
        python: R`count = 0       # int
letter = "A"    # str
avg = 3.5       # float
count += 1`,
      },
    },
    {
      num: 3, id: "cond", title: "Conditionals (if / else)", tags: ALL.slice(),
      why: "Decide things: is this key smaller? is the heap empty? did this edge close a cycle?",
      explain: "Run different code depending on a condition. Combine conditions with && (and), || (or), ! (not). Note: C uses == to compare; JS prefers ===.",
      code: {
        c: R`int a = 5, b = 8;
if (a < b) {
    printf("a is smaller\n");
} else if (a == b) {
    printf("equal\n");
} else {
    printf("b is smaller\n");
}
if (a > 0 && b > 0) printf("both positive\n");`,
        javascript: R`let a = 5, b = 8;
if (a < b) console.log("a is smaller");
else if (a === b) console.log("equal");   // === compares value
else console.log("b is smaller");
if (a > 0 && b > 0) console.log("both positive");`,
        python: R`a, b = 5, 8
if a < b:
    print("a is smaller")
elif a == b:
    print("equal")
else:
    print("b is smaller")
if a > 0 and b > 0:
    print("both positive")`,
      },
    },
    {
      num: 4, id: "loops", title: "Loops (for / while)", tags: ALL.slice(),
      why: "Read Q queries one-by-one, repeat heap operations, walk down a tree — loops do the repeating.",
      explain: "A for-loop counts a fixed number of times; a while-loop runs as long as a condition holds. The classic pattern here: read Q, then loop Q times reading each query.",
      code: {
        c: R`int q;
scanf("%d", &q);
for (int i = 0; i < q; i++) {   /* run q times */
    int x; scanf("%d", &x);
    printf("query %d = %d\n", i, x);
}
int n = 5;
while (n > 0) { n = n - 1; }     /* repeat while condition holds */`,
        javascript: R`const q = nextInt();
for (let i = 0; i < q; i++) {
  const x = nextInt();
  println("query " + i + " = " + x);
}
let n = 5;
while (n > 0) { n = n - 1; }`,
        python: R`q = int(input())
for i in range(q):          # runs q times
    x = int(input())
    print("query", i, "=", x)
n = 5
while n > 0:
    n -= 1`,
      },
    },
    {
      num: 5, id: "arrays", title: "Arrays", tags: ["Heap", "Disjoint Set", "B-Tree"],
      why: "A binary HEAP is literally an array. Union-Find uses parent[] and rank[] arrays. A B-tree node stores an array of keys.",
      explain: "An array is a numbered row of values (index starts at 0). The heap trick: the children of index i live at 2*i+1 and 2*i+2, and its parent at (i-1)/2.",
      code: {
        c: R`int a[100];        /* fixed-size array of ints */
int n = 3;
a[0] = 50; a[1] = 30; a[2] = 70;
for (int i = 0; i < n; i++) printf("%d ", a[i]);
/* heap index rule: children of i are 2*i+1 and 2*i+2 */`,
        javascript: R`const a = [];          // growable array
a.push(50); a.push(30); a.push(70);
for (let i = 0; i < a.length; i++) print(a[i] + " ");
// children of i: 2*i+1 and 2*i+2`,
        python: R`a = []              # list
a.append(50); a.append(30); a.append(70)
for x in a:
    print(x, end=" ")
# children of i: 2*i+1 and 2*i+2`,
      },
    },
    {
      num: 6, id: "functions", title: "Functions", tags: ALL.slice(),
      why: "Wrap reusable steps: swap(), find(), insert(). Tree code is just functions calling each other.",
      explain: "A function takes inputs (parameters) and may return a value. In C you declare the return type (use void for none). Break big problems into small named functions.",
      code: {
        c: R`int max(int a, int b) {    /* returns the larger */
    if (a > b) return a;
    return b;
}
void greet() { printf("hi\n"); }   /* void = returns nothing */
int main() { printf("%d\n", max(3, 9)); return 0; }`,
        javascript: R`function max(a, b) { return a > b ? a : b; }
const greet = () => println("hi");   // arrow function
println(max(3, 9));`,
        python: R`def max2(a, b):
    return a if a > b else b
def greet():
    print("hi")
print(max2(3, 9))`,
      },
    },
    {
      num: 7, id: "strings", title: "Strings & characters", tags: ["Heap"],
      why: "The heap 'top-k letters' problem reads a string and counts characters — you need to loop over the characters.",
      explain: "A C string is a char array ending in '\\0'. Subtracting 'A' turns a letter into an index 0..25 — perfect for a frequency array. JS/Python iterate characters directly.",
      code: {
        c: R`char s[100];
scanf("%s", s);               /* read a word */
int freq[26] = {0};
for (int i = 0; s[i] != '\0'; i++)   /* '\0' marks the end */
    freq[s[i] - 'A']++;        /* 'C'-'A' == 2 -> index 2 */
printf("A appears %d times\n", freq[0]);`,
        javascript: R`const s = readline().trim();
const freq = {};
for (const ch of s) freq[ch] = (freq[ch] || 0) + 1;
println("A appears " + (freq["A"] || 0) + " times");`,
        python: R`s = input().strip()
freq = {}
for ch in s:
    freq[ch] = freq.get(ch, 0) + 1
print("A appears", freq.get("A", 0), "times")`,
      },
    },
    {
      num: 8, id: "sorting", title: "Sorting & comparison", tags: ["AVL", "B-Tree", "Red-Black Tree"],
      why: "Order is everything in balanced trees. A sorted array is the simplest way to answer 'k-th smallest' or 'count in range'.",
      explain: "A comparator says which of two items comes first. C's qsort and JS's .sort take one. Once sorted, arr[k-1] is the k-th smallest — the same answer a balanced BST would give.",
      code: {
        c: R`#include <stdlib.h>
int cmp(const void *a, const void *b) {
    return (*(int*)a) - (*(int*)b);   /* negative => a first (ascending) */
}
int arr[] = {5, 1, 8, 3};
qsort(arr, 4, sizeof(int), cmp);
/* arr is now 1 3 5 8; arr[k-1] is the k-th smallest */`,
        javascript: R`const arr = [5, 1, 8, 3];
arr.sort((a, b) => a - b);   // a-b is the comparator (ascending)
// arr is now [1,3,5,8]; arr[k-1] is the k-th smallest`,
        python: R`arr = [5, 1, 8, 3]
arr.sort()              # ascending; or sorted(arr) for a copy
# arr is now [1,3,5,8]; arr[k-1] is the k-th smallest`,
      },
    },
    {
      num: 9, id: "structs", title: "Structs & typedef", tags: ["Heap", "AVL", "B-Tree", "Red-Black Tree"],
      why: "A tree node bundles a key with its children; a heap item bundles a name with a priority. typedef gives that bundle a short name.",
      explain: "A struct groups related fields into one type. typedef lets you write 'Node' instead of 'struct Node' everywhere. JS uses plain objects; Python uses a dict or a small class.",
      code: {
        c: R`typedef struct Node {
    int key;
    struct Node *left, *right;  /* links to child nodes */
} Node;

typedef struct {
    char name[32];
    int priority;
} Item;                          /* a heap item */

Item it;
it.priority = 5;                 /* read/write a field with . */`,
        javascript: R`// JS has no struct — use a plain object:
const node = { key: 10, left: null, right: null };
const item = { name: "task", priority: 5 };
node.key = 20;            // access with .`,
        python: R`# a dict, or a small class:
node = {"key": 10, "left": None, "right": None}
class Item:
    def __init__(self, name, priority):
        self.name = name
        self.priority = priority
it = Item("task", 5)`,
      },
    },
    {
      num: 10, id: "enums", title: "Enums (named constants)", tags: ["Red-Black Tree"],
      why: "Red-black trees mark each node RED or BLACK. An enum gives those states readable names instead of bare 0 and 1.",
      explain: "An enum is a set of named integer constants. It makes code read like English (if (c == RED)) instead of magic numbers.",
      code: {
        c: R`enum Color { RED, BLACK };   /* RED == 0, BLACK == 1 */
enum Color c = RED;
if (c == RED) { /* needs recoloring... */ }`,
        javascript: R`const RED = 0, BLACK = 1;    // or just use "R" / "B"
let color = RED;
if (color === RED) { /* ... */ }`,
        python: R`RED, BLACK = 0, 1            # simple named constants
color = RED
if color == RED:
    pass`,
      },
    },
    {
      num: 11, id: "pointers", title: "Pointers & references", tags: ["AVL", "B-Tree", "Red-Black Tree"],
      why: "AVL / red-black / B-trees link nodes together. In C that's pointers (Node*). In JS/Python, variables already hold references — same idea, no * needed.",
      explain: "A pointer stores the address of something. '&x' is the address of x; 'p->field' reads a field through a pointer; NULL means 'points to nothing'. In JS/Python, assigning an object shares the same object automatically.",
      code: {
        c: R`typedef struct Node { int key; struct Node *next; } Node;
Node a; a.key = 1;
Node *p = &a;          /* p points to a (& = address-of) */
printf("%d\n", p->key); /* -> reads a field through a pointer */
p->key = 99;            /* this changes a.key too */
Node *empty = NULL;     /* points to nothing yet */`,
        javascript: R`// objects are passed around by reference automatically
const a = { key: 1, next: null };
const p = a;            // p refers to the SAME object
console.log(p.key);     // 1
p.key = 99;             // also changes a.key`,
        python: R`a = {"key": 1, "next": None}
p = a                   # same object, not a copy
print(p["key"])         # 1
p["key"] = 99           # also changes a`,
      },
    },
    {
      num: 12, id: "malloc", title: "Dynamic memory (malloc / free)", tags: ["AVL", "B-Tree", "Red-Black Tree"],
      why: "Every time a tree grows you create a new node. In C you request memory with malloc (and free it later). JS/Python make objects for you and clean up automatically.",
      explain: "malloc(sizeof(Node)) reserves room for one node and returns a pointer to it; free() releases it. In JS/Python there's no malloc/free — just create the object; the garbage collector handles the rest.",
      code: {
        c: R`#include <stdlib.h>
typedef struct Node { int key; struct Node *l, *r; } Node;

Node* newNode(int k) {
    Node *n = malloc(sizeof(Node));  /* grab memory for one node */
    n->key = k; n->l = n->r = NULL;
    return n;
}
/* call free(n); when the node is no longer needed */`,
        javascript: R`// No malloc/free — just create the object; the GC frees it.
function newNode(k) {
  return { key: k, l: null, r: null };
}`,
        python: R`# No malloc/free — create an object; Python frees it automatically.
def new_node(k):
    return {"key": k, "l": None, "r": None}`,
      },
    },
    {
      num: 13, id: "recursion", title: "Recursion", tags: ["AVL", "B-Tree", "Red-Black Tree", "Disjoint Set"],
      why: "Tree operations call themselves on sub-trees: insert goes left or right; traversal visits children; union-find's find walks to the root. A base case stops it.",
      explain: "A recursive function calls itself on a smaller piece, with a base case that returns immediately (e.g., an empty subtree). This is the most natural way to write tree code.",
      code: {
        c: R`/* in-order walk: left subtree, this node, right subtree */
void inorder(Node *n) {
    if (n == NULL) return;     /* base case: empty subtree */
    inorder(n->left);
    printf("%d ", n->key);
    inorder(n->right);
}`,
        javascript: R`function inorder(n) {
  if (n === null) return;      // base case
  inorder(n.left);
  print(n.key + " ");
  inorder(n.right);
}`,
        python: R`def inorder(n):
    if n is None:              # base case
        return
    inorder(n["left"])
    print(n["key"], end=" ")
    inorder(n["right"])`,
      },
    },
    {
      num: 14, id: "arr_in_struct", title: "Arrays inside structs", tags: ["B-Tree", "Heap"],
      why: "A B-tree node holds an ARRAY of keys and an ARRAY of child pointers. A priority queue can be an array of Items. This is how the bigger structures are built.",
      explain: "You can put arrays inside a struct (a B-tree node), and you can make an array OF structs (a heap of items). Combining the two earlier ideas — arrays and structs — unlocks every structure on this site.",
      code: {
        c: R`#define M 4
typedef struct BNode {
    int keys[M - 1];           /* up to M-1 keys */
    struct BNode *child[M];    /* up to M children */
    int n;                     /* how many keys are in use */
    int leaf;
} BNode;

Item heap[100];   /* an array of Items = a priority queue */`,
        javascript: R`// a B-tree node:
const node = { keys: [], children: [], leaf: true };
node.keys.push(10);
// a heap of items:
const heap = [];
heap.push({ name: "task", priority: 5 });`,
        python: R`node = {"keys": [], "children": [], "leaf": True}
node["keys"].append(10)
heap = []                      # priority queue
heap.append({"name": "task", "priority": 5})`,
      },
    },
  ];

  const LANGS = [["c", "C"], ["javascript", "JavaScript"], ["python", "Python"]];
  const DONE_KEY = "dsdojo_basics_done";
  const LANG_KEY = "dsdojo_basics_lang";
  let openIds = {};
  let filter = "";
  let inited = false;

  function lget(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function getDone() { try { return new Set(JSON.parse(lget(DONE_KEY, "[]"))); } catch (e) { return new Set(); } }
  function setDone(set) { try { localStorage.setItem(DONE_KEY, JSON.stringify([...set])); } catch (e) {} }
  function getLang() { return lget(LANG_KEY, "c"); }
  function setLang(l) { try { localStorage.setItem(LANG_KEY, l); } catch (e) {} }

  function cardHtml(t, lang, done, focusTopic) {
    const isDone = done.has(t.id);
    const isFocus = !isDone && t.tags.indexOf(focusTopic) >= 0;
    const open = !!openIds[t.id];
    const chips = t.tags.map((tg) => `<span class="btag ${tg === focusTopic ? "hot" : ""}">${esc(tg)}</span>`).join("");
    const code = t.code[lang] || t.code.c;
    return `<div class="bcard ${open ? "open" : ""} ${isFocus ? "focus" : ""}" data-card="${t.id}">
      <div class="bcard-head" data-head="${t.id}">
        <button class="bchk ${isDone ? "done" : ""}" data-chk="${t.id}" title="Mark as learned">${isDone ? "✓" : ""}</button>
        <span class="bnum">${t.num}</span>
        <span class="btitle">${esc(t.title)}</span>
        ${t.start ? '<span class="bstart">Start here</span>' : ""}
        ${isFocus ? '<span class="bfocusbadge">🎯 focus</span>' : ""}
        <span class="btags">${chips}</span>
        <span class="bcaret">▸</span>
      </div>
      <div class="bcard-body">
        <p class="bwhy"><b>Why you need it:</b> ${esc(t.why)}</p>
        <p class="bexplain">${esc(t.explain)}</p>
        <pre class="bcode">${esc(code)}</pre>
      </div>
    </div>`;
  }

  function render() {
    const lang = getLang();
    const done = getDone();
    const state = window.Storage.getState();
    const anyAttempts = ALL.some((t) => state.topics[t] && state.topics[t].attempts > 0);
    const focusTopic = window.Storage.recommendTopic();
    const forFocus = TOPICS.filter((t) => t.tags.indexOf(focusTopic) >= 0);
    const todo = forFocus.filter((t) => !done.has(t.id));

    let banner;
    if (todo.length === 0) {
      banner = `🎉 You've checked off every foundation for <b>${esc(focusTopic)}</b> — head to <b>Practice</b> and try a ${esc(focusTopic)} problem!`;
    } else {
      const lead = anyAttempts
        ? `Based on your practice, your weakest area is <b>${esc(focusTopic)}</b>. Build these foundations for it:`
        : `New here? A great first goal is <b>${esc(focusTopic)}</b> (it's just an array under the hood). Learn these, then try a ${esc(focusTopic)} problem:`;
      const chips = todo.map((t) => `<button class="focuschip" data-goto="${t.id}">${esc(t.title)}</button>`).join("");
      banner = `${lead}<div class="focuschips">${chips}</div>`;
    }

    const langBtns = LANGS.map(([v, label]) => `<button class="langbtn ${v === lang ? "active" : ""}" data-lang="${v}">${label}</button>`).join("");
    const filterOpts = ['<option value="">All foundations</option>'].concat(ALL.map((t) => `<option value="${t}" ${t === filter ? "selected" : ""}>For ${esc(t)}</option>`)).join("");

    const shown = filter ? TOPICS.filter((t) => t.tags.indexOf(filter) >= 0) : TOPICS;
    const cards = shown.map((t) => cardHtml(t, lang, done, focusTopic)).join("");

    $("basicsWrap").innerHTML = `
      <div class="basics-focus">🎯 ${banner}</div>
      <div class="basics-controls">
        <div class="lang-toggle" title="Examples in your language">${langBtns}</div>
        <label class="bfilter">Show: <select id="basicsFilter">${filterOpts}</select></label>
        <span class="grow"></span>
        <span class="basics-progress">${done.size} / ${TOPICS.length} learned</span>
      </div>
      <div class="basics-list">${cards}</div>`;
  }

  function init() {
    if (inited) return;
    inited = true;
    const wrap = $("basicsWrap");
    wrap.addEventListener("click", (e) => {
      const lb = e.target.closest(".langbtn");
      if (lb) { setLang(lb.dataset.lang); render(); return; }
      const chk = e.target.closest(".bchk");
      if (chk) {
        e.stopPropagation();
        const d = getDone(); const id = chk.dataset.chk;
        if (d.has(id)) d.delete(id); else d.add(id);
        setDone(d); render();
        return;
      }
      const goto = e.target.closest(".focuschip");
      if (goto) {
        const id = goto.dataset.goto; openIds[id] = true; render();
        const card = wrap.querySelector('[data-card="' + id + '"]');
        if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const head = e.target.closest(".bcard-head");
      if (head) {
        const id = head.dataset.head; openIds[id] = !openIds[id];
        const card = wrap.querySelector('[data-card="' + id + '"]');
        if (card) card.classList.toggle("open", openIds[id]);
        return;
      }
    });
    wrap.addEventListener("change", (e) => {
      if (e.target.id === "basicsFilter") { filter = e.target.value; render(); }
    });
  }

  function show() { init(); render(); }
  function stats() { return { done: getDone().size, total: TOPICS.length }; }

  window.Basics = { show, stats };
})();
