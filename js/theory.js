/* ============================================================
   theory.js — concept MCQs (theory half of the exam).
   Each: {topic, q, options[], answer(idx), explain}
   Exposes window.Theory
   ============================================================ */
(function () {
  "use strict";

  const bank = [
    // ---------------- Heaps ----------------
    { topic: "Heap", q: "Building a heap from n unsorted elements with bottom-up heapify costs:", options: ["O(n log n)", "O(n)", "O(log n)", "O(n²)"], answer: 1,
      explain: "Bottom-up heapify is O(n). Most nodes are near the bottom and sift down only a little; the sum of work telescopes to O(n). Inserting one-by-one would be O(n log n)." },
    { topic: "Heap", q: "Extracting the max from a binary max-heap of n elements takes:", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 1,
      explain: "You move the last element to the root and sift it down along one root-to-leaf path — O(height) = O(log n)." },
    { topic: "Heap", q: "In a 0-indexed array heap, the children of node i are at:", options: ["i-1 and i+1", "2i and 2i+1", "2i+1 and 2i+2", "i/2 and i/2+1"], answer: 2,
      explain: "0-indexed: children = 2i+1, 2i+2; parent = (i-1)/2. (1-indexed it would be 2i and 2i+1.)" },
    { topic: "Heap", q: "Which statement about a binary heap is TRUE?", options: ["Its in-order traversal is sorted", "It is a complete binary tree with the heap-order property", "It is always a binary search tree", "Finding an arbitrary value is O(log n)"], answer: 1,
      explain: "A heap is a COMPLETE tree where each parent dominates its children. It is only partially ordered — searching for an arbitrary key is O(n), not O(log n)." },
    { topic: "Heap", q: "Heapsort's time and extra-space complexity are:", options: ["O(n log n) time, O(1) extra space", "O(n) time, O(n) space", "O(n²) time, O(1) space", "O(n log n) time, O(n) space"], answer: 0,
      explain: "Heapsort builds a heap then repeatedly extracts the max into the array's tail — O(n log n) time, in place (O(1) extra)." },

    // ---------------- AVL ----------------
    { topic: "AVL", q: "In an AVL tree, the balance factor of any node must be:", options: ["0 only", "between -1 and 1", "between -2 and 2", "any value"], answer: 1,
      explain: "Balance factor = height(left) − height(right) must be −1, 0, or +1. If an insert/delete pushes it to ±2, you rotate." },
    { topic: "AVL", q: "A single insertion into an AVL tree needs at most how many rotations to rebalance?", options: ["0", "1 (single or double)", "log n", "n"], answer: 1,
      explain: "One rebalance — a single OR a double rotation — restores the AVL property after an insert. (A double rotation counts as the single fix for LR/RL cases.)" },
    { topic: "AVL", q: "The LR (left-right) imbalance is fixed by:", options: ["One right rotation at the node", "One left rotation at the node", "Left-rotate the left child, then right-rotate the node", "Right-rotate the right child, then left-rotate the node"], answer: 2,
      explain: "LR case: first left-rotate the left child to turn it into an LL case, then right-rotate the unbalanced node." },
    { topic: "AVL", q: "The height of an AVL tree with n nodes is:", options: ["Θ(n)", "Θ(√n)", "Θ(log n)", "Θ(1)"], answer: 2,
      explain: "AVL height is Θ(log n) — bounded by about 1.44·log₂(n). That's what keeps search/insert/delete at O(log n)." },
    { topic: "AVL", q: "Compared to a red-black tree, an AVL tree is:", options: ["More loosely balanced, faster inserts", "More strictly balanced, faster lookups", "Identical in every way", "Not a binary search tree"], answer: 1,
      explain: "AVL is more rigidly balanced (shorter height) → faster lookups, but more rotations on update. Red-black trees relax balance for cheaper updates." },

    // ---------------- B-Tree ----------------
    { topic: "B-Tree", q: "In a B-tree of order m, a node holds at most:", options: ["m keys and m children", "m−1 keys and m children", "m keys and m−1 children", "m/2 keys"], answer: 1,
      explain: "Order m = max children m, so max keys = m−1. Keys separate the child pointers." },
    { topic: "B-Tree", q: "Every non-root internal node in a B-tree of order m has at least:", options: ["1 child", "⌈m/2⌉ children", "m children", "2 children always"], answer: 1,
      explain: "To stay balanced and at least half-full, non-root internal nodes need ⌈m/2⌉ children (so ⌈m/2⌉−1 keys)." },
    { topic: "B-Tree", q: "Why are B-trees preferred for on-disk databases/filesystems?", options: ["They use no memory", "High fan-out keeps height tiny, minimizing disk reads", "They are binary so they're simple", "They never need rebalancing"], answer: 1,
      explain: "A node maps to a disk block; large fan-out makes the tree very shallow, so a lookup costs only a few (expensive) disk accesses." },
    { topic: "B-Tree", q: "In a B-tree, all leaves are:", options: ["At different depths", "At the same depth", "Always empty", "Colored red"], answer: 1,
      explain: "B-trees grow at the ROOT (via splits propagating up), so every leaf is at the same depth — the tree is perfectly height-balanced." },
    { topic: "B-Tree", q: "When you insert into a B-tree node that is already full, you:", options: ["Overwrite the smallest key", "Split it; the median key moves up to the parent", "Rotate like an AVL tree", "Add a new level below"], answer: 1,
      explain: "A full node splits into two; its median key is promoted to the parent. If that fills the parent, the split cascades upward — possibly making a new root." },

    // ---------------- Red-Black Tree ----------------
    { topic: "Red-Black Tree", q: "In a red-black tree, the root is always:", options: ["Red", "Black", "Either color", "The smallest key"], answer: 1,
      explain: "Property: the root is black. (Also every NIL leaf is treated as black.)" },
    { topic: "Red-Black Tree", q: "Which configuration is FORBIDDEN in a red-black tree?", options: ["A black node with black children", "A red node with a red child", "A black node with red children", "A red node with black children"], answer: 1,
      explain: "No two reds in a row: a red node cannot have a red child. This caps the longest path at ≤ 2× the shortest." },
    { topic: "Red-Black Tree", q: "The black-height property states that:", options: ["All nodes are black", "Every root-to-NIL path has the same number of black nodes", "Half the nodes are black", "The root counts as two blacks"], answer: 1,
      explain: "Every path from a node down to a NIL leaf contains the same number of black nodes. This is what guarantees O(log n) height." },
    { topic: "Red-Black Tree", q: "A newly inserted node in a red-black tree is colored:", options: ["Black", "Red", "Whatever its parent is", "Gray"], answer: 1,
      explain: "Insert as RED first (it doesn't change any path's black-height), then fix up red-red violations by recoloring and rotating." },
    { topic: "Red-Black Tree", q: "The height of a red-black tree with n nodes is at most:", options: ["log₂(n)", "2·log₂(n+1)", "n/2", "√n"], answer: 1,
      explain: "Because the longest path is at most twice the shortest, height ≤ 2·log₂(n+1) — still O(log n)." },

    // ---------------- Disjoint Set ----------------
    { topic: "Disjoint Set", q: "The two classic optimizations for union-find are:", options: ["Hashing and sorting", "Union by rank/size and path compression", "Lazy deletion and rotation", "Memoization and recursion"], answer: 1,
      explain: "Union by rank/size keeps trees shallow; path compression flattens the find path. Together they give near-constant time." },
    { topic: "Disjoint Set", q: "With both union by rank and path compression, m operations on n elements take:", options: ["O(m·n)", "O(m·log n)", "O(m·α(n)) — nearly O(m)", "O(n²)"], answer: 2,
      explain: "Amortized O(α(n)) per op, where α is the inverse Ackermann function (≤ 4 for any practical n) — effectively constant." },
    { topic: "Disjoint Set", q: "find(x) returns:", options: ["The size of x's set", "The representative (root) of x's set", "x's parent only", "Whether x exists"], answer: 1,
      explain: "find returns the canonical representative (root) of the set containing x. Two elements share a set iff their roots are equal." },
    { topic: "Disjoint Set", q: "Union by rank attaches:", options: ["The taller tree under the shorter", "The shorter tree under the taller", "Always x under y", "Trees at random"], answer: 1,
      explain: "Attach the lower-rank (shorter) root under the higher-rank root so the overall height doesn't grow unnecessarily." },
    { topic: "Disjoint Set", q: "To detect a cycle while adding edges with union-find, an edge (a,b) creates a cycle when:", options: ["a equals b numerically", "find(a) == find(b) before union", "the graph has > n edges", "after every union"], answer: 1,
      explain: "If a and b are already in the same set (same root) before you union them, that edge connects two connected nodes → it closes a cycle." },
  ];

  const byTopic = {};
  bank.forEach((q) => (byTopic[q.topic] = byTopic[q.topic] || []).push(q));

  function random(topic) {
    const pool = topic && byTopic[topic] ? byTopic[topic] : bank;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  window.Theory = { bank, byTopic, random };
})();
