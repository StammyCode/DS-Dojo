"""Semantic check of the solver logic against the REAL BINUS PDF samples
(prob-G AVL k-th, prob-H heap top-k, prob-I disjoint-set cycle) plus a few
hand-built cases for the templates I designed. Mirrors the JS solve() logic."""

def heap_topk(inp):
    L = inp.split("\n")
    k = int(L[0]); s = L[1].strip() if len(L) > 1 else ""
    freq = {}
    for ch in s:
        if "A" <= ch <= "Z":
            freq[ch] = freq.get(ch, 0) + 1
    entries = sorted(freq.items(), key=lambda kv: (-kv[1], [-ord(kv[0])][0]))
    # higher freq, then higher letter
    entries = sorted(freq.items(), key=lambda kv: (-kv[1], -ord(kv[0])))
    top = entries[: min(k, len(entries))]
    return "\n".join(f"{c} {f}" for c, f in top)

def avl_kth(inp):
    L = inp.split("\n")
    n, q, k = map(int, L[0].split())
    arr = sorted(map(int, L[1].split()))
    out = []
    for i in range(q):
        x = int(L[2 + i])
        if x in arr:
            arr.remove(x)
        out.append(str(arr[k - 1]))
    return "\n".join(out)

def dsu_cycle(inp):
    L = inp.split("\n")
    p, r = map(int, L[0].split())
    par = list(range(p + 1))
    def find(x):
        while par[x] != x:
            par[x] = par[par[x]]; x = par[x]
        return x
    cyc = False
    for i in range(1, r + 1):
        a, b = map(int, L[i].split())
        ra, rb = find(a), find(b)
        if ra == rb: cyc = True
        else: par[ra] = rb
    return "CYCLE" if cyc else "SAFE"

def dsu_groups(inp):
    L = inp.split("\n")
    n, m = map(int, L[0].split())
    par = list(range(n + 1)); g = n
    def find(x):
        while par[x] != x:
            par[x] = par[par[x]]; x = par[x]
        return x
    for i in range(1, m + 1):
        a, b = map(int, L[i].split())
        ra, rb = find(a), find(b)
        if ra != rb: par[ra] = rb; g -= 1
    return str(g)

cases = []
# --- prob-H (Heap top-k), both PDF samples ---
cases.append(("heap PDF1", heap_topk("3\nABBCCCDDD"), "D 3\nC 3\nB 2"))
cases.append(("heap PDF2", heap_topk("20\nBINUSUNIVERSITY"),
              "I 3\nU 2\nS 2\nN 2\nY 1\nV 1\nT 1\nR 1\nE 1\nB 1"))
# --- prob-G (AVL k-th after removal), both PDF samples ---
cases.append(("avl PDF1", avl_kth("5 2 3\n19 11 15 10 9\n11\n15"), "15\n19"))
cases.append(("avl PDF2", avl_kth("6 3 2\n8 3 2 4 7 6\n2\n3\n8"), "4\n6\n6"))
# --- prob-I (DSU cycle), both PDF samples ---
cases.append(("dsu PDF1", dsu_cycle("6 5\n1 2\n2 3\n3 6\n6 5\n5 4"), "SAFE"))
cases.append(("dsu PDF2", dsu_cycle("4 3\n2 3\n3 1\n1 2"), "CYCLE"))
# --- my own templates, hand-built ---
cases.append(("dsu groups", dsu_groups("5 2\n1 2\n3 4"), "3"))  # {1,2}{3,4}{5}
cases.append(("dsu groups2", dsu_groups("4 3\n1 2\n2 3\n1 3"), "2"))  # {1,2,3}{4}

ok = 0
for name, got, exp in cases:
    status = "OK " if got == exp else "BAD"
    if got == exp: ok += 1
    print(f"{status} {name}")
    if got != exp:
        print("   expected:", repr(exp))
        print("   got     :", repr(got))
print(f"\n{ok}/{len(cases)} semantic checks pass")
