/* ============================================================
   problems.starters.js — per-template starter code (JS/Python/C)
   and correct C reference solutions shown by "Reveal Solution".
   Must load BEFORE problems.js.
   Exposes window.ProblemAssets = { starters, references }
   ============================================================ */
(function () {
  "use strict";
  const R = String.raw; // keep \n, \r?\n etc. literal inside code strings

  /* ---------- JavaScript runtime contract -------------------------
     Your code runs with these available:
       input      -> the whole stdin as one string
       print(x)   -> write x with NO trailing newline
       println(x) -> write x followed by a newline
       console.log(...) also works (adds a newline)
     Read the input yourself (split the string). See each starter.
     ---------------------------------------------------------------- */

  const starters = {
    heapTopK: {
      javascript: R`// Input: line 1 = K, line 2 = string S (uppercase A-Z)
const L = input.split(/\r?\n/);
const k = parseInt(L[0], 10);
const s = (L[1] || "").trim();

// Count letter frequencies.
const cnt = {};
for (const ch of s) cnt[ch] = (cnt[ch] || 0) + 1;

// TODO: use a max-heap (or sort) to take the top k.
// Sort by frequency DESC, then by letter DESC (Z beats A on a tie).
const ans = [];
// ... your code: fill the 'ans' array with "<letter> <freq>" strings ...

print(ans.join("\n"));`,
      python: R`import sys
data = sys.stdin.read().split("\n")
k = int(data[0])
s = data[1].strip() if len(data) > 1 else ""

from collections import Counter
freq = Counter(s)

# TODO: take the top k. Sort by count DESC, then letter DESC on ties.
# Print each as "<letter> <freq>".
`,
      c: R`#include <stdio.h>
#include <string.h>
int main(){
    int k; char s[200];
    scanf("%d", &k);
    scanf("%s", s);
    int cnt[26] = {0};
    for (int i = 0; s[i]; i++) cnt[s[i]-'A']++;
    /* TODO: build a max-heap of (freq, letter) and pop k times.
       Tie-break: higher letter first. Print "%c %d\n". */
    return 0;
}`,
    },

    heapTriage: {
      javascript: R`// Line 1: Q. Then "ADD <name> <pr>" or "POLL".
const L = input.split(/\r?\n/);
const q = parseInt(L[0], 10);
const ans = [];
let seq = 0;
const heap = []; // items {name, pr, seq}

for (let i = 1; i <= q; i++) {
  const t = L[i].trim().split(/\s+/);
  if (t[0] === "ADD") {
    // TODO: push {name: t[1], pr: +t[2], seq: seq++}
  } else { // POLL
    // TODO: remove + print the max-priority item (tie -> smallest seq).
    //       If empty, push "EMPTY".
  }
}
print(ans.join("\n"));`,
      python: R`import sys
data = sys.stdin.read().split("\n")
q = int(data[0])
out = []
# Tip: heapq is a MIN-heap. Push (-priority, seq, name) to simulate a max-heap.
import heapq
heap = []
seq = 0
for i in range(1, q+1):
    t = data[i].split()
    if t[0] == "ADD":
        pass  # TODO push
    else:     # POLL
        pass  # TODO pop max, or "EMPTY"
print("\n".join(out))`,
      c: R`#include <stdio.h>
#include <string.h>
int main(){
    int q; scanf("%d", &q);
    char cmd[16];
    /* TODO: build a max-heap of items {name, priority, seq}.
       ADD = push. POLL = pop-max (tie: earliest seq). Else print EMPTY. */
    for (int i = 0; i < q; i++) {
        scanf("%s", cmd);
        if (cmd[0] == 'A') { char name[32]; int pr; scanf("%s %d", name, &pr); }
        else { /* POLL */ }
    }
    return 0;
}`,
    },

    avlKth: {
      javascript: R`// Line 1: N Q K. Line 2: N ints. Next Q lines: value to remove.
const L = input.split(/\r?\n/);
const [n, q, k] = L[0].trim().split(/\s+/).map(Number);
let nums = L[1].trim().split(/\s+/).map(Number);

const ans = [];
for (let i = 0; i < q; i++) {
  const x = parseInt(L[2 + i], 10);
  // TODO: remove x from your structure, then output the k-th smallest.
  // (An AVL with subtree sizes does this in O(log n); a sorted array works too.)
}
print(ans.join("\n"));`,
      python: R`import sys
data = sys.stdin.read().split("\n")
n, q, k = map(int, data[0].split())
nums = list(map(int, data[1].split()))
out = []
import bisect
nums.sort()
for i in range(q):
    x = int(data[2 + i])
    # TODO: remove x, then append the k-th smallest (1-indexed) to out
print("\n".join(out))`,
      c: R`#include <stdio.h>
#include <stdlib.h>
/* TODO: implement an AVL tree with a subtree-size field.
   - insert(key), delete(key) with rotations
   - kth(k): use left-subtree sizes to descend
   Read N Q K, insert N values, then for each of Q removals
   delete the value and print kth(K). */
int main(){
    int n, q, k; scanf("%d %d %d", &n, &q, &k);
    return 0;
}`,
    },

    avlPred: {
      javascript: R`// Line 1: Q. Then "ADD X" or "FLOOR X".
const L = input.split(/\r?\n/);
const q = parseInt(L[0], 10);
const ans = [];
for (let i = 1; i <= q; i++) {
  const t = L[i].trim().split(/\s+/);
  const x = parseInt(t[1], 10);
  if (t[0] === "ADD") {
    // TODO: insert x (ignore duplicates)
  } else { // FLOOR x
    // TODO: push the largest stored value <= x, or "NONE"
  }
}
print(ans.join("\n"));`,
      python: R`import sys, bisect
data = sys.stdin.read().split("\n")
q = int(data[0])
arr = []
out = []
for i in range(1, q+1):
    t = data[i].split()
    x = int(t[1])
    if t[0] == "ADD":
        pass  # TODO insert (keep sorted, ignore dup)
    else:     # FLOOR
        pass  # TODO largest stored <= x, else "NONE"
print("\n".join(out))`,
      c: R`#include <stdio.h>
#include <stdlib.h>
/* TODO: AVL tree. floor(x) = walk right (record node) while key<=x, else left.
   Print the last recorded key, or NONE. */
int main(){
    int q; scanf("%d", &q);
    char cmd[16];
    for (int i = 0; i < q; i++) {
        scanf("%s", cmd); int x; scanf("%d", &x);
        /* if ADD -> insert ; else FLOOR -> query */
    }
    return 0;
}`,
    },

    btreeRange: {
      javascript: R`// Line 1: m N Q. Line 2: N keys. Next Q lines: L R.
const L = input.split(/\r?\n/);
const [m, n, q] = L[0].trim().split(/\s+/).map(Number);
const keys = L[1].trim().split(/\s+/).map(Number);
const ans = [];
for (let i = 0; i < q; i++) {
  const [lo, hi] = L[2 + i].trim().split(/\s+/).map(Number);
  // TODO: count stored keys k with lo <= k <= hi
}
print(ans.join("\n"));`,
      python: R`import sys, bisect
data = sys.stdin.read().split("\n")
m, n, q = map(int, data[0].split())
keys = sorted(map(int, data[1].split()))
out = []
for i in range(q):
    lo, hi = map(int, data[2 + i].split())
    # TODO: count keys in [lo, hi]
print("\n".join(out))`,
      c: R`#include <stdio.h>
#include <stdlib.h>
/* Exam wants a B-tree of order m. The keys are sorted across nodes,
   so an in-order walk gives sorted keys. For a range count, find the
   first key >= L and first key > R; the gap is the answer. */
int main(){
    int m, n, q; scanf("%d %d %d", &m, &n, &q);
    return 0;
}`,
    },

    btreeKth: {
      javascript: R`// Line 1: m N Q. Line 2: N keys. Next Q lines: J.
const L = input.split(/\r?\n/);
const [m, n, q] = L[0].trim().split(/\s+/).map(Number);
const keys = L[1].trim().split(/\s+/).map(Number);
const ans = [];
for (let i = 0; i < q; i++) {
  const j = parseInt(L[2 + i], 10);
  // TODO: output the j-th smallest key (1-indexed)
}
print(ans.join("\n"));`,
      python: R`import sys
data = sys.stdin.read().split("\n")
m, n, q = map(int, data[0].split())
keys = sorted(map(int, data[1].split()))
out = []
for i in range(q):
    j = int(data[2 + i])
    # TODO: j-th smallest (1-indexed)
print("\n".join(out))`,
      c: R`#include <stdio.h>
#include <stdlib.h>
/* B-tree of order m. Track keys-per-subtree to find the J-th smallest,
   or simply do an in-order traversal and take the J-th key. */
int main(){
    int m, n, q; scanf("%d %d %d", &m, &n, &q);
    return 0;
}`,
    },

    rbRank: {
      javascript: R`// Line 1: Q. Then "INSERT X" or "RANK X".
const L = input.split(/\r?\n/);
const q = parseInt(L[0], 10);
const ans = [];
for (let i = 1; i <= q; i++) {
  const t = L[i].trim().split(/\s+/);
  const x = parseInt(t[1], 10);
  if (t[0] === "INSERT") {
    // TODO: insert x (ignore duplicates)
  } else { // RANK x
    // TODO: push count of stored values STRICTLY less than x
  }
}
print(ans.join("\n"));`,
      python: R`import sys, bisect
data = sys.stdin.read().split("\n")
q = int(data[0])
arr = []
out = []
for i in range(1, q+1):
    t = data[i].split()
    x = int(t[1])
    if t[0] == "INSERT":
        pass  # TODO insert (keep sorted, ignore dup)
    else:     # RANK
        pass  # TODO count of values strictly < x
print("\n".join(out))`,
      c: R`#include <stdio.h>
#include <stdlib.h>
/* Exam wants a red-black tree augmented with subtree sizes.
   RANK(x) = sum of sizes of subtrees entirely left of x on the search path. */
int main(){
    int q; scanf("%d", &q);
    char cmd[16];
    for (int i = 0; i < q; i++) { scanf("%s", cmd); int x; scanf("%d", &x); }
    return 0;
}`,
    },

    rbSucc: {
      javascript: R`// Line 1: Q. Then "INSERT X" or "SUCC X".
const L = input.split(/\r?\n/);
const q = parseInt(L[0], 10);
const ans = [];
for (let i = 1; i <= q; i++) {
  const t = L[i].trim().split(/\s+/);
  const x = parseInt(t[1], 10);
  if (t[0] === "INSERT") {
    // TODO: insert x (ignore duplicates)
  } else { // SUCC x
    // TODO: push the smallest stored value STRICTLY greater than x, or "NONE"
  }
}
print(ans.join("\n"));`,
      python: R`import sys, bisect
data = sys.stdin.read().split("\n")
q = int(data[0])
arr = []
out = []
for i in range(1, q+1):
    t = data[i].split()
    x = int(t[1])
    if t[0] == "INSERT":
        pass  # TODO insert
    else:     # SUCC
        pass  # TODO smallest value > x, else "NONE"
print("\n".join(out))`,
      c: R`#include <stdio.h>
#include <stdlib.h>
/* Red-black tree. successor(x): go left (record node) while key>x, else right.
   Print last recorded key, or NONE. */
int main(){
    int q; scanf("%d", &q);
    char cmd[16];
    for (int i = 0; i < q; i++) { scanf("%s", cmd); int x; scanf("%d", &x); }
    return 0;
}`,
    },

    dsuCycle: {
      javascript: R`// Line 1: P R. Next R lines: a b.
const L = input.split(/\r?\n/);
const [p, r] = L[0].trim().split(/\s+/).map(Number);
const parent = Array.from({ length: p + 1 }, (_, i) => i);
function find(x){ while (parent[x] !== x){ parent[x] = parent[parent[x]]; x = parent[x]; } return x; }

let cycle = false;
for (let i = 1; i <= r; i++) {
  const [a, b] = L[i].trim().split(/\s+/).map(Number);
  // TODO: if find(a)===find(b) -> cycle = true; else union them
}
print(cycle ? "CYCLE" : "SAFE");`,
      python: R`import sys
data = sys.stdin.read().split("\n")
p, r = map(int, data[0].split())
parent = list(range(p + 1))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

cycle = False
for i in range(1, r + 1):
    a, b = map(int, data[i].split())
    # TODO: if same root -> cycle; else union
print("CYCLE" if cycle else "SAFE")`,
      c: R`#include <stdio.h>
int parent[105];
int find(int x){ while (parent[x] != x){ parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
int main(){
    int p, r; scanf("%d %d", &p, &r);
    for (int i = 1; i <= p; i++) parent[i] = i;
    int cycle = 0;
    for (int i = 0; i < r; i++) {
        int a, b; scanf("%d %d", &a, &b);
        /* TODO: if same root -> cycle = 1; else union */
    }
    printf("%s\n", cycle ? "CYCLE" : "SAFE");
    return 0;
}`,
    },

    dsuGroups: {
      javascript: R`// Line 1: N M. Next M lines: a b.
const L = input.split(/\r?\n/);
const [n, m] = L[0].trim().split(/\s+/).map(Number);
const parent = Array.from({ length: n + 1 }, (_, i) => i);
function find(x){ while (parent[x] !== x){ parent[x] = parent[parent[x]]; x = parent[x]; } return x; }

let groups = n;
for (let i = 1; i <= m; i++) {
  const [a, b] = L[i].trim().split(/\s+/).map(Number);
  // TODO: union if different roots, and decrement groups
}
print(groups);`,
      python: R`import sys
data = sys.stdin.read().split("\n")
n, m = map(int, data[0].split())
parent = list(range(n + 1))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

groups = n
for i in range(1, m + 1):
    a, b = map(int, data[i].split())
    # TODO: union if different roots; groups -= 1 on a merge
print(groups)`,
      c: R`#include <stdio.h>
int parent[10005];
int find(int x){ while (parent[x] != x){ parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
int main(){
    int n, m; scanf("%d %d", &n, &m);
    for (int i = 1; i <= n; i++) parent[i] = i;
    int groups = n;
    for (int i = 0; i < m; i++) {
        int a, b; scanf("%d %d", &a, &b);
        /* TODO: union if different roots; groups-- on a merge */
    }
    printf("%d\n", groups);
    return 0;
}`,
    },
  };

  /* ---------------- C reference solutions (revealable) ------------- */
  const references = {
    heapTopK: {
      note: "Real binary max-heap. Frequencies counted in a 26-bucket array; (freq, letter) pairs pushed and popped k times.",
      c: R`#include <stdio.h>
#include <string.h>

typedef struct { int freq; char ch; } Node;
Node heap[30]; int hs = 0;

int higher(Node a, Node b){
    if (a.freq != b.freq) return a.freq > b.freq;
    return a.ch > b.ch;            /* tie -> higher letter wins */
}
void swp(int i, int j){ Node t = heap[i]; heap[i] = heap[j]; heap[j] = t; }
void push(Node x){
    heap[hs] = x; int i = hs++;
    while (i > 0){ int p = (i-1)/2; if (higher(heap[i], heap[p])){ swp(i,p); i=p; } else break; }
}
Node pop(){
    Node top = heap[0]; heap[0] = heap[--hs]; int i = 0;
    while (1){
        int l = 2*i+1, r = 2*i+2, b = i;
        if (l < hs && higher(heap[l], heap[b])) b = l;
        if (r < hs && higher(heap[r], heap[b])) b = r;
        if (b == i) break; swp(i, b); i = b;
    }
    return top;
}
int main(){
    int k; char s[200];
    scanf("%d", &k); scanf("%s", s);
    int cnt[26] = {0};
    for (int i = 0; s[i]; i++) if (s[i] >= 'A' && s[i] <= 'Z') cnt[s[i]-'A']++;
    for (int c = 0; c < 26; c++) if (cnt[c]){ Node n; n.freq = cnt[c]; n.ch = 'A'+c; push(n); }
    for (int i = 0; i < k && hs > 0; i++){ Node t = pop(); printf("%c %d\n", t.ch, t.freq); }
    return 0;
}`,
    },

    heapTriage: {
      note: "Max-heap keyed on priority; ties broken by an insertion counter (earlier wins).",
      c: R`#include <stdio.h>
#include <string.h>

typedef struct { char name[32]; int pr, seq; } Item;
Item heap[10005]; int hs = 0;

int higher(Item a, Item b){
    if (a.pr != b.pr) return a.pr > b.pr;
    return a.seq < b.seq;          /* tie -> earlier added */
}
void swp(int i, int j){ Item t = heap[i]; heap[i] = heap[j]; heap[j] = t; }
void push(Item x){
    heap[hs] = x; int i = hs++;
    while (i > 0){ int p = (i-1)/2; if (higher(heap[i], heap[p])){ swp(i,p); i=p; } else break; }
}
Item pop(){
    Item top = heap[0]; heap[0] = heap[--hs]; int i = 0;
    while (1){
        int l = 2*i+1, r = 2*i+2, b = i;
        if (l < hs && higher(heap[l], heap[b])) b = l;
        if (r < hs && higher(heap[r], heap[b])) b = r;
        if (b == i) break; swp(i, b); i = b;
    }
    return top;
}
int main(){
    int q; scanf("%d", &q);
    int seq = 0; char cmd[16];
    for (int i = 0; i < q; i++){
        scanf("%s", cmd);
        if (cmd[0] == 'A'){ Item it; scanf("%s %d", it.name, &it.pr); it.seq = seq++; push(it); }
        else { if (hs == 0) printf("EMPTY\n"); else { Item t = pop(); printf("%s\n", t.name); } }
    }
    return 0;
}`,
    },

    avlKth: {
      note: "Full AVL tree with a subtree-size field. insert + delete keep balance; kth() descends using left-subtree sizes (order statistics).",
      c: R`#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int key, height, size; struct Node *l, *r; } Node;
int h(Node *n){ return n ? n->height : 0; }
int sz(Node *n){ return n ? n->size : 0; }
int mx(int a, int b){ return a > b ? a : b; }
Node* mk(int k){ Node *n = malloc(sizeof(Node)); n->key=k; n->height=1; n->size=1; n->l=n->r=NULL; return n; }
void upd(Node *n){ n->height = 1 + mx(h(n->l), h(n->r)); n->size = 1 + sz(n->l) + sz(n->r); }
int bf(Node *n){ return n ? h(n->l) - h(n->r) : 0; }
Node* rotR(Node *y){ Node *x = y->l, *t = x->r; x->r = y; y->l = t; upd(y); upd(x); return x; }
Node* rotL(Node *x){ Node *y = x->r, *t = y->l; y->l = x; x->r = t; upd(x); upd(y); return y; }
Node* balance(Node *n){
    upd(n); int b = bf(n);
    if (b > 1){ if (bf(n->l) < 0) n->l = rotL(n->l); return rotR(n); }
    if (b < -1){ if (bf(n->r) > 0) n->r = rotR(n->r); return rotL(n); }
    return n;
}
Node* insert(Node *n, int k){
    if (!n) return mk(k);
    if (k < n->key) n->l = insert(n->l, k);
    else if (k > n->key) n->r = insert(n->r, k);
    else return n;
    return balance(n);
}
Node* minNode(Node *n){ while (n->l) n = n->l; return n; }
Node* del(Node *n, int k){
    if (!n) return NULL;
    if (k < n->key) n->l = del(n->l, k);
    else if (k > n->key) n->r = del(n->r, k);
    else {
        if (!n->l || !n->r){ Node *t = n->l ? n->l : n->r; free(n); return t; }
        Node *m = minNode(n->r); n->key = m->key; n->r = del(n->r, m->key);
    }
    return balance(n);
}
int kth(Node *n, int k){           /* 1-indexed k-th smallest */
    int ls = sz(n->l);
    if (k <= ls) return kth(n->l, k);
    if (k == ls + 1) return n->key;
    return kth(n->r, k - ls - 1);
}
int main(){
    int n, q, k; scanf("%d %d %d", &n, &q, &k);
    Node *root = NULL;
    for (int i = 0; i < n; i++){ int x; scanf("%d", &x); root = insert(root, x); }
    for (int i = 0; i < q; i++){ int x; scanf("%d", &x); root = del(root, x); printf("%d\n", kth(root, k)); }
    return 0;
}`,
    },

    avlPred: {
      note: "AVL tree (insert only). floor(x): walk right recording the node while key<=x, otherwise walk left.",
      c: R`#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int key, height; struct Node *l, *r; } Node;
int h(Node *n){ return n ? n->height : 0; }
int mx(int a, int b){ return a > b ? a : b; }
Node* mk(int k){ Node *n = malloc(sizeof(Node)); n->key=k; n->height=1; n->l=n->r=NULL; return n; }
void upd(Node *n){ n->height = 1 + mx(h(n->l), h(n->r)); }
int bf(Node *n){ return n ? h(n->l) - h(n->r) : 0; }
Node* rotR(Node *y){ Node *x = y->l, *t = x->r; x->r = y; y->l = t; upd(y); upd(x); return x; }
Node* rotL(Node *x){ Node *y = x->r, *t = y->l; y->l = x; x->r = t; upd(x); upd(y); return y; }
Node* balance(Node *n){
    upd(n); int b = bf(n);
    if (b > 1){ if (bf(n->l) < 0) n->l = rotL(n->l); return rotR(n); }
    if (b < -1){ if (bf(n->r) > 0) n->r = rotR(n->r); return rotL(n); }
    return n;
}
Node* insert(Node *n, int k){
    if (!n) return mk(k);
    if (k < n->key) n->l = insert(n->l, k);
    else if (k > n->key) n->r = insert(n->r, k);
    else return n;
    return balance(n);
}
int main(){
    int q; scanf("%d", &q); Node *root = NULL; char cmd[16];
    for (int i = 0; i < q; i++){
        scanf("%s", cmd); int x; scanf("%d", &x);
        if (cmd[0] == 'A') root = insert(root, x);
        else {
            Node *n = root; long ans = 0; int found = 0;
            while (n){ if (n->key <= x){ ans = n->key; found = 1; n = n->r; } else n = n->l; }
            if (found) printf("%ld\n", ans); else printf("NONE\n");
        }
    }
    return 0;
}`,
    },

    btreeRange: {
      note: "Exam note: the constraint requires a B-tree of order m. A B-tree keeps keys in sorted order, so its in-order walk equals the sorted keys — this reference verifies the answers with sort + binary search. See Hints/Theory for B-tree node layout, search, and node splitting.",
      c: R`#include <stdio.h>
#include <stdlib.h>
int cmp(const void *a, const void *b){ return (*(int*)a) - (*(int*)b); }
int lb(int *a, int n, int x){ int lo=0, hi=n; while (lo<hi){ int m=(lo+hi)/2; if (a[m] < x) lo=m+1; else hi=m; } return lo; }
int ub(int *a, int n, int x){ int lo=0, hi=n; while (lo<hi){ int m=(lo+hi)/2; if (a[m] <= x) lo=m+1; else hi=m; } return lo; }
int main(){
    int m, n, q; scanf("%d %d %d", &m, &n, &q);
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    for (int i = 0; i < q; i++){
        int L, Rr; scanf("%d %d", &L, &Rr);
        printf("%d\n", ub(a, n, Rr) - lb(a, n, L));
    }
    return 0;
}`,
    },

    btreeKth: {
      note: "Exam note: store keys in a B-tree of order m. Its in-order traversal yields sorted keys, so the J-th visited key is the answer. This reference verifies with sort + indexing.",
      c: R`#include <stdio.h>
#include <stdlib.h>
int cmp(const void *a, const void *b){ return (*(int*)a) - (*(int*)b); }
int main(){
    int m, n, q; scanf("%d %d %d", &m, &n, &q);
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    for (int i = 0; i < q; i++){ int j; scanf("%d", &j); printf("%d\n", a[j-1]); }
    return 0;
}`,
    },

    rbRank: {
      note: "Exam note: the intended structure is a red-black tree augmented with subtree sizes (O(log n) per op). This reference keeps a sorted array and uses lower_bound to count values strictly < x.",
      c: R`#include <stdio.h>
int a[10005], n = 0;
int lb(int x){ int lo=0, hi=n; while (lo<hi){ int m=(lo+hi)/2; if (a[m] < x) lo=m+1; else hi=m; } return lo; }
void ins(int x){ int p = lb(x); if (p < n && a[p] == x) return; for (int i=n;i>p;i--) a[i]=a[i-1]; a[p]=x; n++; }
int main(){
    int q; scanf("%d", &q); char cmd[16];
    for (int i = 0; i < q; i++){
        scanf("%s", cmd); int x; scanf("%d", &x);
        if (cmd[0] == 'I') ins(x);
        else printf("%d\n", lb(x));   /* count strictly less than x */
    }
    return 0;
}`,
    },

    rbSucc: {
      note: "Exam note: the intended structure is a red-black tree (O(log n) successor). This reference keeps a sorted array and uses upper_bound to find the smallest value > x.",
      c: R`#include <stdio.h>
int a[10005], n = 0;
int lb(int x){ int lo=0, hi=n; while (lo<hi){ int m=(lo+hi)/2; if (a[m] < x) lo=m+1; else hi=m; } return lo; }
int ub(int x){ int lo=0, hi=n; while (lo<hi){ int m=(lo+hi)/2; if (a[m] <= x) lo=m+1; else hi=m; } return lo; }
void ins(int x){ int p = lb(x); if (p < n && a[p] == x) return; for (int i=n;i>p;i--) a[i]=a[i-1]; a[p]=x; n++; }
int main(){
    int q; scanf("%d", &q); char cmd[16];
    for (int i = 0; i < q; i++){
        scanf("%s", cmd); int x; scanf("%d", &x);
        if (cmd[0] == 'I') ins(x);
        else { int p = ub(x); if (p < n) printf("%d\n", a[p]); else printf("NONE\n"); }
    }
    return 0;
}`,
    },

    dsuCycle: {
      note: "Union-Find with path compression. A cycle exists the moment an edge connects two nodes already in the same set.",
      c: R`#include <stdio.h>
int parent[105];
int find(int x){ while (parent[x] != x){ parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
int main(){
    int p, r; scanf("%d %d", &p, &r);
    for (int i = 1; i <= p; i++) parent[i] = i;
    int cycle = 0;
    for (int i = 0; i < r; i++){
        int a, b; scanf("%d %d", &a, &b);
        int ra = find(a), rb = find(b);
        if (ra == rb) cycle = 1; else parent[ra] = rb;
    }
    printf("%s\n", cycle ? "CYCLE" : "SAFE");
    return 0;
}`,
    },

    dsuGroups: {
      note: "Union-Find. Start with N groups; each successful union (two different roots) reduces the count by one.",
      c: R`#include <stdio.h>
int parent[10005];
int find(int x){ while (parent[x] != x){ parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
int main(){
    int n, m; scanf("%d %d", &n, &m);
    for (int i = 1; i <= n; i++) parent[i] = i;
    int groups = n;
    for (int i = 0; i < m; i++){
        int a, b; scanf("%d %d", &a, &b);
        int ra = find(a), rb = find(b);
        if (ra != rb){ parent[ra] = rb; groups--; }
    }
    printf("%d\n", groups);
    return 0;
}`,
    },
  };

  window.ProblemAssets = { starters, references };
})();
