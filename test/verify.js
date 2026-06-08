/* Node verification: for every template, generate problems across many
   seeds and run an independent correct JS solution through the SAME I/O
   contract the in-browser worker uses, comparing to the generated
   expected output. Validates both the reference solver and the I/O glue. */
const fs = require("fs");
const path = require("path");

global.window = global;
global.performance = { now: () => Date.now() };
function load(f) { eval(fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8")); }
load("util.js");
load("problems.starters.js");
load("problems.js");

// replica of the worker harness in judge.js
function runUserJS(code, input) {
  let out = "";
  function print() { let s = ""; for (let i = 0; i < arguments.length; i++) s += (i ? " " : "") + String(arguments[i]); out += s; }
  function println() { print.apply(null, arguments); out += "\n"; }
  const _lines = input.split(/\r?\n/); let _li = 0;
  function readline() { return _li < _lines.length ? _lines[_li++] : ""; }
  const _toks = input.split(/\s+/).filter((t) => t.length); let _ti = 0;
  function nextToken() { return _toks[_ti++]; }
  function nextInt() { return parseInt(nextToken(), 10); }
  const con = { log: function () { println.apply(null, arguments); } };
  const fn = new Function("input", "print", "println", "readline", "nextToken", "nextInt", "console", code);
  fn(input, print, println, readline, nextToken, nextInt, con);
  return out;
}

const solvers = {
  heapTopK: `
const L=input.split(/\\r?\\n/);const k=parseInt(L[0],10);const s=(L[1]||"").trim();
const cnt={};for(const ch of s)cnt[ch]=(cnt[ch]||0)+1;
const e=Object.keys(cnt).map(c=>[c,cnt[c]]);
e.sort((a,b)=>(b[1]-a[1])||(a[0]<b[0]?1:-1));
print(e.slice(0,Math.min(k,e.length)).map(x=>x[0]+" "+x[1]).join("\\n"));`,
  heapTriage: `
const L=input.split(/\\r?\\n/);const q=parseInt(L[0],10);const h=[];let seq=0;const out=[];
for(let i=1;i<=q;i++){const t=L[i].trim().split(/\\s+/);
 if(t[0]==="ADD")h.push({name:t[1],pr:+t[2],seq:seq++});
 else{if(!h.length){out.push("EMPTY");continue;}let bi=0;for(let j=1;j<h.length;j++){if(h[j].pr>h[bi].pr||(h[j].pr===h[bi].pr&&h[j].seq<h[bi].seq))bi=j;}out.push(h[bi].name);h.splice(bi,1);}}
print(out.join("\\n"));`,
  avlKth: `
const L=input.split(/\\r?\\n/);const[n,q,k]=L[0].trim().split(/\\s+/).map(Number);
let a=L[1].trim().split(/\\s+/).map(Number).sort((x,y)=>x-y);const out=[];
for(let i=0;i<q;i++){const x=parseInt(L[2+i],10);const idx=a.indexOf(x);if(idx>=0)a.splice(idx,1);out.push(String(a[k-1]));}
print(out.join("\\n"));`,
  avlPred: `
const L=input.split(/\\r?\\n/);const q=parseInt(L[0],10);const a=[];const out=[];
for(let i=1;i<=q;i++){const t=L[i].trim().split(/\\s+/);const x=+t[1];
 if(t[0]==="ADD"){if(!a.includes(x)){a.push(x);a.sort((p,r)=>p-r);}}
 else{let ans=null;for(const v of a){if(v<=x)ans=v;}out.push(ans===null?"NONE":String(ans));}}
print(out.join("\\n"));`,
  btreeRange: `
const L=input.split(/\\r?\\n/);const[m,n,q]=L[0].trim().split(/\\s+/).map(Number);
const keys=L[1].trim().split(/\\s+/).map(Number);const out=[];
for(let i=0;i<q;i++){const[lo,hi]=L[2+i].trim().split(/\\s+/).map(Number);let c=0;for(const v of keys)if(v>=lo&&v<=hi)c++;out.push(String(c));}
print(out.join("\\n"));`,
  btreeKth: `
const L=input.split(/\\r?\\n/);const[m,n,q]=L[0].trim().split(/\\s+/).map(Number);
const keys=L[1].trim().split(/\\s+/).map(Number).sort((a,b)=>a-b);const out=[];
for(let i=0;i<q;i++){const j=parseInt(L[2+i],10);out.push(String(keys[j-1]));}
print(out.join("\\n"));`,
  rbRank: `
const L=input.split(/\\r?\\n/);const q=parseInt(L[0],10);const a=[];const out=[];
for(let i=1;i<=q;i++){const t=L[i].trim().split(/\\s+/);const x=+t[1];
 if(t[0]==="INSERT"){if(!a.includes(x)){a.push(x);a.sort((p,r)=>p-r);}}
 else{let c=0;for(const v of a)if(v<x)c++;out.push(String(c));}}
print(out.join("\\n"));`,
  rbSucc: `
const L=input.split(/\\r?\\n/);const q=parseInt(L[0],10);const a=[];const out=[];
for(let i=1;i<=q;i++){const t=L[i].trim().split(/\\s+/);const x=+t[1];
 if(t[0]==="INSERT"){if(!a.includes(x)){a.push(x);a.sort((p,r)=>p-r);}}
 else{let ans=null;for(const v of a){if(v>x){ans=v;break;}}out.push(ans===null?"NONE":String(ans));}}
print(out.join("\\n"));`,
  dsuCycle: `
const L=input.split(/\\r?\\n/);const[p,r]=L[0].trim().split(/\\s+/).map(Number);
const par=Array.from({length:p+1},(_,i)=>i);function find(x){while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;}
let cyc=false;for(let i=1;i<=r;i++){const[a,b]=L[i].trim().split(/\\s+/).map(Number);const ra=find(a),rb=find(b);if(ra===rb)cyc=true;else par[ra]=rb;}
print(cyc?"CYCLE":"SAFE");`,
  dsuGroups: `
const L=input.split(/\\r?\\n/);const[n,m]=L[0].trim().split(/\\s+/).map(Number);
const par=Array.from({length:n+1},(_,i)=>i);function find(x){while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;}
let g=n;for(let i=1;i<=m;i++){const[a,b]=L[i].trim().split(/\\s+/).map(Number);const ra=find(a),rb=find(b);if(ra!==rb){par[ra]=rb;g--;}}
print(String(g));`,
};

function norm(s) { return window.Util.normalize(s); }

let totalCases = 0, fails = 0;
const perTemplate = {};
window.Problems.registry.forEach((tmpl) => {
  const id = tmpl.id;
  perTemplate[id] = { cases: 0, fail: 0 };
  const code = solvers[id];
  if (!code) { console.log("NO SOLVER for", id); return; }
  for (let seed = 1; seed <= 60; seed++) {
    const p = window.Problems.generate({ templateId: id, seed });
    const all = p.samples.concat(p.tests);
    all.forEach((c, ci) => {
      totalCases++; perTemplate[id].cases++;
      let got;
      try { got = runUserJS(code, c.input); }
      catch (e) { got = "__THROW__ " + e.message; }
      if (norm(got) !== norm(c.output)) {
        fails++; perTemplate[id].fail++;
        if (perTemplate[id].fail <= 2) {
          console.log("\nFAIL", id, "seed", seed, "case", ci);
          console.log("INPUT:\n" + c.input);
          console.log("EXPECTED:\n" + c.output);
          console.log("GOT:\n" + got);
        }
      }
    });
  }
});

console.log("\n================ RESULT ================");
Object.keys(perTemplate).forEach((id) => {
  const t = perTemplate[id];
  console.log((t.fail === 0 ? "OK  " : "BAD ") + id.padEnd(12) + " " + (t.cases - t.fail) + "/" + t.cases + " cases pass");
});
console.log("\nTotal: " + (totalCases - fails) + "/" + totalCases + " cases pass");
process.exit(fails ? 1 : 0);
