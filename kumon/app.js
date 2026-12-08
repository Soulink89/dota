/* Passo Passo — esercizi di matematica in stile Kumon.
   Tutto gira nel browser: dati salvati in localStorage, funziona offline (sw.js). */
"use strict";

/* ───────────── utilità numeriche ───────────── */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
const fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const fsub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const fmul = (a, b) => F(a.n * b.n, a.d * b.d);
const fdiv = (a, b) => F(a.n * b.d, a.d * b.n);
const nz = (a, b) => { let v; do v = R(a, b); while (v === 0); return v; };

/* visualizzazione */
const M = "−";
const num = n => (n < 0 ? M + Math.abs(n) : "" + n);
const par = n => (n < 0 ? `(${M}${-n})` : `(+${n})`);
const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const frq = f => (f.d === 1 ? num(f.n) : (f.n < 0 ? M : "") + fr(Math.abs(f.n), f.d));
const dsep = () => (S.lang === "zh" ? "." : ",");
const dec = (v, dp) => { const s = (Math.round(v * 10 ** dp) / 10 ** dp).toFixed(dp).replace(/\.?0+$/, ""); return (s.startsWith("-") ? M + s.slice(1) : s).replace(".", dsep()); };
const bin = a => `(x ${a < 0 ? M : "+"} ${Math.abs(a)})`;
function poly(terms) {
  let s = "";
  for (const [c, v] of terms) {
    if (c === 0) continue;
    const a = Math.abs(c), body = (a === 1 && v ? "" : a) + v;
    s += s ? (c < 0 ? ` ${M} ` : " + ") + body : (c < 0 ? M : "") + body;
  }
  return s || "0";
}

/* specifiche di risposta */
const I = v => ({ k: "int", v });
const Q = f => ({ k: "frac", n: f.n, d: f.d });
const D = v => ({ k: "dec", v });
const DR = (q, r) => ({ k: "divr", q, r });

function parseFrac(s) {
  let m;
  if ((m = s.match(/^([+-]?\d+)$/))) return { n: +m[1], d: 1, red: true };
  if ((m = s.match(/^([+-]?)(\d+)\/(\d+)$/))) {
    const n = +m[2] * (m[1] === "-" ? -1 : 1), d = +m[3];
    if (!d) return null;
    return { n, d, red: gcd(n, d) === 1 };
  }
  if ((m = s.match(/^([+-]?)(\d+) (\d+)\/(\d+)$/))) { // numero misto 1 1/2
    const w = +m[2], a = +m[3], d = +m[4];
    if (!d || a >= d) return null;
    const sg = m[1] === "-" ? -1 : 1;
    return { n: sg * (w * d + a), d, red: gcd(a, d) === 1 };
  }
  return null;
}
function check(sp, raw) {
  const s = (raw || "").trim().replace(/[−–]/g, "-").replace(/\s+/g, " ").replace(/\s*\/\s*/g, "/").replace(/\s*r\s*/i, "r");
  if (!s) return "empty";
  if (sp.k === "int") return /^[+-]?\d+$/.test(s) && parseInt(s, 10) === sp.v ? "ok" : "no";
  if (sp.k === "dec") {
    const t = s.replace(",", ".");
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t)) return "no";
    return Math.abs(parseFloat(t) - sp.v) < 1e-9 ? "ok" : "no";
  }
  if (sp.k === "frac") {
    const p = parseFrac(s);
    if (!p) return "no";
    if (p.n * sp.d !== sp.n * p.d) return "no";
    return p.red ? "ok" : "reduce";
  }
  if (sp.k === "divr") {
    const m = s.match(/^(\d+)(?:r(\d+))?$/i);
    if (!m) return "no";
    return +m[1] === sp.q && +(m[2] || 0) === sp.r ? "ok" : "no";
  }
  return "no";
}
function show(sp) {
  if (sp.k === "int") return num(sp.v);
  if (sp.k === "dec") return dec(sp.v, 4);
  if (sp.k === "frac") return sp.d === 1 ? num(sp.n) : (sp.n < 0 ? M : "") + Math.abs(sp.n) + "/" + sp.d;
  if (sp.k === "divr") return sp.r ? `${sp.q} r ${sp.r}` : "" + sp.q;
  return "";
}
const width = sp => Math.max(2, show(sp).length + (sp.k === "frac" ? 1 : 0));

/* ───────────── generatori di esercizi ───────────── */
const EM = ["🍎", "⭐", "🐟", "🌸", "🚗", "🐤", "🍓", "⚽", "🎈", "🐞", "🍪", "🦋"];
function count(lo, hi) {
  const n = R(lo, hi), e = pick(EM);
  let rows = "";
  for (let i = 0; i < n; i += 5) rows += `<span class="row5">${e.repeat(Math.min(5, n - i))}</span>`;
  return { q: `<div class="dots">${rows}</div><span class="eq">= {0}</span>`, a: [I(n)] };
}
function seq(max, step, len = 5) {
  const start = Math.floor(R(0, max - step * (len - 1)) / step) * step;
  const blank = R(1, len - 1), arr = [];
  for (let i = 0; i < len; i++) arr.push(i === blank ? "{0}" : start + i * step);
  return { q: arr.join(", "), a: [I(start + blank * step)] };
}
function nearby() {
  const n = R(2, 99);
  return Math.random() < 0.5 ? { q: `{0}, ${n}, ${n + 1}`, a: [I(n - 1)] } : { q: `${n - 1}, ${n}, {0}`, a: [I(n + 1)] };
}
const add = (a, b) => ({ q: `${a} + ${b} = {0}`, a: [I(a + b)] });
const sub = (a, b) => ({ q: `${a} ${M} ${b} = {0}`, a: [I(a - b)] });
const vert = (a, b, op, r) => ({ v: { a, b, op }, a: [I(r)] });
function digitsNoCarry(n) { // due numeri di n cifre senza riporto
  let a = "", b = "";
  for (let i = 0; i < n; i++) { const x = R(i ? 0 : 1, 8), y = R(i ? 0 : 1, 9 - x); a += x; b += y; }
  return [+a, +b];
}
function withCarry(lo, hi) { let a, b; do { a = R(lo, hi); b = R(lo, hi); } while ((a % 10) + (b % 10) < 10); return [a, b]; }

function opsExpr() {
  const t = R(0, 5);
  let a, b, c, q, v;
  if (t === 0) { a = R(2, 20); b = R(2, 9); c = R(2, 9); q = `${a} + ${b} × ${c}`; v = a + b * c; }
  else if (t === 1) { a = R(2, 9); b = R(2, 9); c = R(1, a * b); q = `${a} × ${b} ${M} ${c}`; v = a * b - c; }
  else if (t === 2) { a = R(2, 12); b = R(2, 12); c = R(2, 6); q = `(${a} + ${b}) × ${c}`; v = (a + b) * c; }
  else if (t === 3) { c = R(1, 9); b = c + R(1, 9); a = R(2, 9); q = `${a} × (${b} ${M} ${c})`; v = a * (b - c); }
  else if (t === 4) { c = R(2, 9); b = c * R(2, 9); a = R(1, 30); q = `${a} + ${b} ÷ ${c}`; v = a + b / c; }
  else { c = R(2, 9); const k = R(2, 9); b = R(1, 20); a = b + c * k; q = `(${a} ${M} ${b}) ÷ ${c}`; v = k; }
  return { q: `${q} = {0}`, a: [I(v)] };
}
const pf = () => { const d = R(2, 9); return F(R(1, d - 1), d); };

function gen_linear_eq(kind) {
  const x = nz(-9, 9);
  if (kind === 1) { const a = nz(-6, 6) || 2, b = R(-15, 15); return { q: `${poly([[a, "x"], [b, ""]])} = ${num(a * x + b)}`, a: [I(x)], pre: "x = " }; }
  if (kind === 2) {
    let a, c; do { a = nz(-7, 7); c = nz(-7, 7); } while (a === c);
    const b = R(-12, 12), d = (a - c) * x + b;
    return { q: `${poly([[a, "x"], [b, ""]])} = ${poly([[c, "x"], [d, ""]])}`, a: [I(x)], pre: "x = " };
  }
  const a = R(2, 6), b = nz(-8, 8);
  return { q: `${a}${bin(b)} = ${num(a * (x + b))}`, a: [I(x)], pre: "x = " };
}

/* livelli: id, età indicativa, abilità [id, titolo it, titolo zh, sec/esercizio, consegna, generatore] */
const LEVELS = [
  { id: "6A", age: "3–4", sk: [
    ["6A1", "Contare fino a 5", "数到5", 6, "count", () => count(1, 5)],
    ["6A2", "Contare fino a 10", "数到10", 8, "count", () => count(3, 10)],
    ["6A3", "Contare fino a 20", "数到20", 12, "count", () => count(8, 20)],
  ] },
  { id: "5A", age: "4–5", sk: [
    ["5A1", "Sequenze fino a 20", "数列到20", 8, "seq", () => seq(20, 1)],
    ["5A2", "Sequenze fino a 50", "数列到50", 8, "seq", () => seq(50, 1)],
    ["5A3", "Numero prima e dopo", "前一个和后一个数", 8, "seq", nearby],
  ] },
  { id: "4A", age: "4–5", sk: [
    ["4A1", "Sequenze fino a 120", "数列到120", 8, "seq", () => seq(120, 1)],
    ["4A2", "Contare per 2 e per 5", "2个2个、5个5个数", 10, "seq", () => seq(pick([50, 100]), pick([2, 5]))],
    ["4A3", "Contare per 10", "10个10个数", 8, "seq", () => seq(200, 10)],
  ] },
  { id: "3A", age: "5–6", sk: [
    ["3A1", "Addizioni +1", "加1", 5, "calc", () => add(R(1, 19), 1)],
    ["3A2", "Addizioni +2", "加2", 5, "calc", () => add(R(1, 18), 2)],
    ["3A3", "Addizioni +3", "加3", 6, "calc", () => add(R(1, 17), 3)],
    ["3A4", "Addizioni da +1 a +3", "加1到加3", 6, "calc", () => add(R(1, 17), R(1, 3))],
  ] },
  { id: "2A", age: "5–6", sk: [
    ["2A1", "Addizioni +4 e +5", "加4和加5", 7, "calc", () => add(R(1, 15), R(4, 5))],
    ["2A2", "Addizioni da +6 a +9", "加6到加9", 8, "calc", () => add(R(1, 11), R(6, 9))],
    ["2A3", "Addizioni fino a 20", "20以内加法", 8, "calc", () => add(R(1, 10), R(1, 10))],
  ] },
  { id: "A", age: "6–7", sk: [
    ["A1", "Sottrazioni −1, −2, −3", "减1、减2、减3", 6, "calc", () => { const b = R(1, 3); return sub(R(b, 15), b); }],
    ["A2", "Sottrazioni entro 10", "10以内减法", 7, "calc", () => { const a = R(2, 10); return sub(a, R(1, a)); }],
    ["A3", "Sottrazioni entro 20", "20以内减法", 8, "calc", () => { const a = R(10, 20); return sub(a, R(1, a)); }],
    ["A4", "Addizioni e sottrazioni miste", "加减混合", 8, "calc", () => { const a = R(1, 10), b = R(1, 10); return Math.random() < 0.5 ? add(a, b) : sub(a + b, b); }],
  ] },
  { id: "B", age: "7–8", sk: [
    ["B1", "Addizioni in colonna", "竖式加法", 12, "col", () => { const [a, b] = digitsNoCarry(2); return vert(a, b, "+", a + b); }],
    ["B2", "Addizioni con riporto", "进位加法", 15, "col", () => { const [a, b] = withCarry(11, 89); return vert(a, b, "+", a + b); }],
    ["B3", "Addizioni a 3 cifre", "三位数加法", 20, "col", () => { const a = R(100, 899), b = R(100, 999 - a + 99); return vert(a, b, "+", a + b); }],
    ["B4", "Sottrazioni in colonna", "竖式减法", 15, "col", () => { const a = R(20, 99), b = R(10, a - 1); return vert(a, b, M, a - b); }],
    ["B5", "Sottrazioni a 3 cifre", "三位数减法", 22, "col", () => { const a = R(200, 999), b = R(100, a - 1); return vert(a, b, M, a - b); }],
  ] },
  { id: "C", age: "8–9", sk: [
    ["C1", "Tabelline del 2–5", "2到5的乘法表", 5, "calc", () => { const a = R(2, 5), b = R(1, 10); return { q: `${a} × ${b} = {0}`, a: [I(a * b)] }; }],
    ["C2", "Tabelline del 6–9", "6到9的乘法表", 6, "calc", () => { const a = R(6, 9), b = R(1, 10); return { q: `${a} × ${b} = {0}`, a: [I(a * b)] }; }],
    ["C3", "Tabelline: fattore mancante", "乘法表：求因数", 8, "calc", () => { const a = R(2, 9), b = R(2, 9); return Math.random() < 0.5 ? { q: `${a} × {0} = ${a * b}`, a: [I(b)] } : { q: `{0} × ${b} = ${a * b}`, a: [I(a)] }; }],
    ["C4", "Moltiplicazioni per 1 cifra", "乘以一位数", 20, "col", () => { const a = R(12, 499), b = R(2, 9); return vert(a, b, "×", a * b); }],
    ["C5", "Divisioni esatte", "整除", 7, "calc", () => { const b = R(2, 9), q = R(1, 10); return { q: `${b * q} ÷ ${b} = {0}`, a: [I(q)] }; }],
    ["C6", "Divisioni con resto", "有余数的除法", 12, "divr", () => { const b = R(2, 9), q = R(2, 12), r = R(0, b - 1); return { q: `${b * q + r} ÷ ${b} = {0}`, a: [DR(q, r)] }; }],
  ] },
  { id: "D", age: "9–10", sk: [
    ["D1", "Moltiplicazioni 2 cifre × 2 cifre", "两位数乘两位数", 35, "col", () => { const a = R(12, 99), b = R(12, 99); return vert(a, b, "×", a * b); }],
    ["D2", "Divisioni a 3 cifre", "三位数除以一位数", 25, "divr", () => { const b = R(2, 9), q = R(20, 199), r = R(0, b - 1); return { q: `${b * q + r} ÷ ${b} = {0}`, a: [DR(q, r)] }; }],
    ["D3", "Divisioni per 2 cifre", "除以两位数", 35, "divr", () => { const b = R(11, 49), q = R(2, 30), r = R(0, b - 1); return { q: `${b * q + r} ÷ ${b} = {0}`, a: [DR(q, r)] }; }],
    ["D4", "Frazioni equivalenti", "等值分数", 12, "frac", () => { const f = pf(), k = R(2, 6); return { q: `${fr(f.n, f.d)} = ${fr("{0}", f.d * k)}`, a: [I(f.n * k)] }; }],
    ["D5", "Semplificare le frazioni", "约分", 15, "frac", () => { const f = pf(), k = R(2, 8); return { q: `${fr(f.n * k, f.d * k)} = {0}`, a: [Q(f)] }; }],
  ] },
  { id: "E", age: "10–11", sk: [
    ["E1", "Frazioni con lo stesso denominatore", "同分母分数加减", 18, "frac", () => { const d = R(3, 12), a = R(1, d - 1), b = R(1, d - 1); return Math.random() < 0.5 || a === b ? { q: `${fr(a, d)} + ${fr(b, d)} = {0}`, a: [Q(F(a + b, d))] } : { q: `${fr(Math.max(a, b), d)} ${M} ${fr(Math.min(a, b), d)} = {0}`, a: [Q(F(Math.abs(a - b), d))] }; }],
    ["E2", "Addizioni di frazioni", "异分母分数加法", 30, "frac", () => { const x = pf(), y = pf(); return { q: `${frq(x)} + ${frq(y)} = {0}`, a: [Q(fadd(x, y))] }; }],
    ["E3", "Sottrazioni di frazioni", "异分母分数减法", 30, "frac", () => { let x = pf(), y = pf(); if (x.n * y.d < y.n * x.d) [x, y] = [y, x]; return { q: `${frq(x)} ${M} ${frq(y)} = {0}`, a: [Q(fsub(x, y))] }; }],
    ["E4", "Moltiplicazioni di frazioni", "分数乘法", 20, "frac", () => { const x = pf(), y = pf(); return { q: `${frq(x)} × ${frq(y)} = {0}`, a: [Q(fmul(x, y))] }; }],
    ["E5", "Divisioni di frazioni", "分数除法", 22, "frac", () => { const x = pf(), y = pf(); return { q: `${frq(x)} ÷ ${frq(y)} = {0}`, a: [Q(fdiv(x, y))] }; }],
  ] },
  { id: "F", age: "11–12", sk: [
    ["F1", "Ordine delle operazioni", "四则混合运算", 20, "calc", opsExpr],
    ["F2", "Decimali: addizioni e sottrazioni", "小数加减", 20, "dec", () => { const dp = pick([1, 2]), s = 10 ** dp, a = R(s, 99 * s), b = R(s, 99 * s); return Math.random() < 0.5 ? { q: `${dec(a / s, dp)} + ${dec(b / s, dp)} = {0}`, a: [D((a + b) / s)] } : { q: `${dec(Math.max(a, b) / s, dp)} ${M} ${dec(Math.min(a, b) / s, dp)} = {0}`, a: [D(Math.abs(a - b) / s)] }; }],
    ["F3", "Decimali: moltiplicazioni", "小数乘法", 25, "dec", () => { const a = R(11, 99); if (Math.random() < 0.5) { const b = R(2, 9); return { q: `${dec(a / 10, 1)} × ${b} = {0}`, a: [D(a * b / 10)] }; } const b = R(2, 9); return { q: `${dec(a / 10, 1)} × ${dec(b / 10, 1)} = {0}`, a: [D(a * b / 100)] }; }],
    ["F4", "Decimali: divisioni", "小数除法", 25, "dec", () => { const b = R(2, 9), q = R(11, 999); return { q: `${dec(q * b / 100, 2)} ÷ ${b} = {0}`, a: [D(q / 100)] }; }],
    ["F5", "Espressioni con frazioni", "分数四则混合运算", 45, "frac", () => { const x = pf(), y = pf(), z = pf(); return { q: `${frq(x)} + ${frq(y)} × ${frq(z)} = {0}`, a: [Q(fadd(x, fmul(y, z)))] }; }],
  ] },
  { id: "G", age: "12–13", sk: [
    ["G1", "Numeri relativi: + e −", "正负数加减", 10, "calc", () => { const a = nz(-12, 12), b = nz(-12, 12); return Math.random() < 0.5 ? { q: `${par(a)} + ${par(b)} = {0}`, a: [I(a + b)] } : { q: `${par(a)} ${M} ${par(b)} = {0}`, a: [I(a - b)] }; }],
    ["G2", "Numeri relativi: × e ÷", "正负数乘除", 10, "calc", () => { const a = nz(-9, 9), b = nz(-9, 9); return Math.random() < 0.5 ? { q: `${par(a)} × ${par(b)} = {0}`, a: [I(a * b)] } : { q: `${par(a * b)} ÷ ${par(b)} = {0}`, a: [I(a)] }; }],
    ["G3", "Valore di un'espressione", "代数式求值", 20, "calc", () => { const x = nz(-6, 6), a = nz(-5, 5), b = R(-9, 9); return { q: `x = ${num(x)} &nbsp;→&nbsp; ${poly([[a, "x"], [b, ""]])} = {0}`, a: [I(a * x + b)] }; }],
    ["G4", "Ridurre i termini simili", "合并同类项", 20, "calc", () => { const a = nz(-6, 9), b = nz(-6, 9), c = R(-9, 9), d = R(-9, 9); let s = poly([[a, "x"], [c, ""]]); s += (b < 0 ? ` ${M} ` : " + ") + (Math.abs(b) === 1 ? "" : Math.abs(b)) + "x" + (d ? (d < 0 ? ` ${M} ` : " + ") + Math.abs(d) : ""); return { q: `${s} = {0}x + {1}`, a: [I(a + b), I(c + d)] }; }],
    ["G5", "Equazioni a un passo", "一步方程", 15, "eq", () => { const x = nz(-12, 12), t = R(0, 2); if (t === 0) { const b = nz(-15, 15); return { q: `${poly([[1, "x"], [b, ""]])} = ${num(x + b)}`, a: [I(x)], pre: "x = " }; } if (t === 1) { const a = nz(-9, 9); return { q: `${a === -1 ? M : a}x = ${num(a * x)}`, a: [I(x)], pre: "x = " }; } const a = R(2, 9); return { q: `${fr("x", a)} = ${num(x)}`, a: [I(a * x)], pre: "x = " }; }],
  ] },
  { id: "H", age: "13–14", sk: [
    ["H1", "Equazioni a due passi", "两步方程", 25, "eq", () => gen_linear_eq(1)],
    ["H2", "x in entrambi i membri", "两边都有x的方程", 35, "eq", () => gen_linear_eq(2)],
    ["H3", "Equazioni con parentesi", "含括号的方程", 30, "eq", () => gen_linear_eq(3)],
    ["H4", "Sistemi di due equazioni", "二元一次方程组", 70, "sys", () => {
      let a, b, c, d; do { a = nz(-5, 5); b = nz(-5, 5); c = nz(-5, 5); d = nz(-5, 5); } while (a * d - b * c === 0);
      const x = R(-6, 6), y = R(-6, 6);
      return { q: `<span class="sys"><span>${poly([[a, "x"], [b, "y"]])} = ${num(a * x + b * y)}</span><span>${poly([[c, "x"], [d, "y"]])} = ${num(c * x + d * y)}</span></span> <span class="eq">x = {0} &nbsp; y = {1}</span>`, a: [I(x), I(y)] };
    }],
  ] },
  { id: "I", age: "14–15", sk: [
    ["I1", "Prodotto di binomi", "多项式乘法", 25, "poly", () => { const a = nz(-9, 9), b = nz(-9, 9); return { q: `${bin(a)}${bin(b)} = x² + {0}x + {1}`, a: [I(a + b), I(a * b)] }; }],
    ["I2", "Quadrato di un binomio", "完全平方公式", 20, "poly", () => { const a = nz(-12, 12); return { q: `${bin(a)}² = x² + {0}x + {1}`, a: [I(2 * a), I(a * a)] }; }],
    ["I3", "Scomporre un trinomio", "因式分解", 35, "poly", () => { const a = nz(-9, 9), b = nz(-9, 9); return { q: `${poly([[1, "x²"], [a + b, "x"], [a * b, ""]])} = (x + {0})(x + {1})`, a: [I(a), I(b)], uo: 1 }; }],
    ["I4", "Differenza di quadrati", "平方差公式", 20, "poly", () => { const k = R(1, 9), a = R(1, 15); const c = k * k, t = k === 1 ? "x²" : `${c}x²`; return { q: `${t} ${M} ${a * a} = ({0}x + ${a})(${k === 1 ? "" : k}x ${M} {1})`, a: [I(k), I(a)] }; }],
    ["I5", "Equazioni di secondo grado", "一元二次方程", 40, "poly", () => { const a = R(-9, 9), b = R(-9, 9); return { q: `${poly([[1, "x²"], [-(a + b), "x"], [a * b, ""]])} = 0 <span class="eq">x₁ = {0} &nbsp; x₂ = {1}</span>`, a: [I(a), I(b)], uo: 1 }; }],
    ["I6", "Radici quadrate", "平方根", 12, "calc", () => { if (Math.random() < 0.6) { const n = R(2, 25); return { q: `√${n * n} = {0}`, a: [I(n)] }; } const n = R(2, 12), m = pick([2, 3, 5, 6, 7]); return { q: `√${n * n * m} = {0}√${m}`, a: [I(n)] }; }],
  ] },
];
const SKILLS = [];
LEVELS.forEach((L, li) => L.sk.forEach(s => SKILLS.push({ id: s[0], it: s[1], zh: s[2], sct: s[3], ins: s[4], gen: s[5], lv: L.id, li })));
const SK = Object.fromEntries(SKILLS.map((s, i) => [s.id, Object.assign(s, { idx: i })]));

/* ───────────── testi ───────────── */
const TX = {
  it: {
    app: "Passo Passo", hello: "Ciao", start: "Inizia la scheda", cont: "Continua", today: "Oggi", goal: "Obiettivo del giorno",
    streak: "giorni di fila", sheets: "schede", level: "Livello", age: "età", map: "Mappa dei livelli", stats: "Statistiche",
    print: "Stampa schede", test: "Test di livello", settings: "Impostazioni", submit: "Consegna", recheck: "Ricontrolla",
    correction: "Correzione: sistema gli esercizi in rosso", fill: "Completa tutti gli esercizi prima di consegnare",
    reduce: "Semplifica la frazione!", target: "Tempo standard", time: "Tempo", score: "Punteggio", firstTry: "al primo colpo",
    passed: "Scheda superata!", notPassed: "Ripeti la scheda per diventare più veloce e preciso", mastered: "Abilità padroneggiata! Si sale di livello 🎉",
    next: "Prossima scheda", home: "Home", again: "Ripeti", locked: "Ancora bloccato", passes: "schede superate",
    ins: { count: "Quanti sono?", seq: "Completa la sequenza", calc: "Calcola", col: "Calcola in colonna", divr: "Dividi. Scrivi il resto con r (es. 7 r 2)", frac: "Calcola. Scrivi le frazioni come 3/4 e semplifica sempre", dec: "Calcola", eq: "Risolvi l'equazione", sys: "Risolvi il sistema", poly: "Completa" },
    newProfile: "Nuovo profilo", name: "Nome", create: "Crea", who: "Chi si esercita oggi?", choose: "Scegli",
    goalSheets: "Schede al giorno", sheetSize: "Esercizi per scheda", mastery: "Schede superate per avanzare", unlockAll: "Sblocca tutti i livelli (genitore)",
    exportD: "Esporta dati", importD: "Importa dati", delProf: "Elimina profilo", confirmDel: "Eliminare davvero questo profilo e tutti i suoi progressi?",
    last14: "Ultimi 14 giorni", total: "Totale schede", accuracy: "Precisione media", history: "Storico", none: "Nessuna scheda ancora: inizia oggi!",
    testIntro: "Il test parte da un livello e sale finché gli esercizi diventano difficili. Da dove partiamo?", testStart: "Inizia il test",
    testRes: "Livello consigliato", testGo: "Inizia da qui", pr_skill: "Abilità", pr_count: "Numero di schede", pr_go: "Stampa", pr_name: "Nome", pr_date: "Data", pr_time: "Tempo", pr_key: "Soluzioni",
    tipKeys: "Invio = prossimo esercizio", installed: "Salvato", saved: "Dati importati", badFile: "File non valido", min: "min",
    passRule: "Supera la scheda con almeno il 90% al primo colpo entro 1,5× il tempo standard.",
  },
  zh: {
    app: "每日一步", hello: "你好", start: "开始做题", cont: "继续", today: "今天", goal: "每日目标",
    streak: "天连续", sheets: "张", level: "级别", age: "年龄", map: "级别地图", stats: "统计",
    print: "打印练习纸", test: "分级测试", settings: "设置", submit: "交卷", recheck: "再检查",
    correction: "订正：把红色的题改对", fill: "请先做完所有题目再交卷",
    reduce: "请约分！", target: "标准时间", time: "用时", score: "得分", firstTry: "一次做对",
    passed: "这张通过了！", notPassed: "再做一次，争取更快更准", mastered: "已经掌握！升级啦 🎉",
    next: "下一张", home: "首页", again: "再做一次", locked: "尚未解锁", passes: "张通过",
    ins: { count: "有几个？", seq: "填数列", calc: "计算", col: "竖式计算", divr: "除法。余数用 r 表示（如 7 r 2）", frac: "计算。分数写成 3/4，要约分", dec: "计算", eq: "解方程", sys: "解方程组", poly: "填空" },
    newProfile: "新建档案", name: "名字", create: "创建", who: "今天谁来练习？", choose: "选择",
    goalSheets: "每天几张", sheetSize: "每张题数", mastery: "通过几张才升级", unlockAll: "解锁所有级别（家长）",
    exportD: "导出数据", importD: "导入数据", delProf: "删除档案", confirmDel: "确定删除这个档案和全部进度吗？",
    last14: "最近14天", total: "总张数", accuracy: "平均正确率", history: "记录", none: "还没有做题，今天开始吧！",
    testIntro: "测试从一个级别开始，一直往上，直到题目变难。从哪里开始？", testStart: "开始测试",
    testRes: "建议级别", testGo: "从这里开始", pr_skill: "内容", pr_count: "张数", pr_go: "打印", pr_name: "姓名", pr_date: "日期", pr_time: "用时", pr_key: "答案",
    tipKeys: "回车 = 下一题", installed: "已保存", saved: "数据已导入", badFile: "文件无效", min: "分钟",
    passRule: "第一次正确率达到90%以上、用时不超过标准时间的1.5倍，这张就算通过。",
  },
};

/* ───────────── stato e salvataggio ───────────── */
const KEY = "passopasso:v1";
let S = load();
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.profiles) return d; } catch (e) {}
  return { lang: (navigator.language || "it").startsWith("zh") ? "zh" : "it", sound: true, profiles: [], active: null };
}
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const t = k => TX[S.lang][k] ?? TX.it[k];
const P = () => S.profiles.find(p => p.id === S.active);
const skName = s => (S.lang === "zh" ? s.zh : s.it);
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function newProfile(name, avatar) {
  const p = { id: Date.now().toString(36), name, avatar, maxIdx: 0, cur: SKILLS[0].id, skills: {}, history: [], days: {}, goal: 2, size: 10, mastery: 3, unlockAll: false };
  S.profiles.push(p); S.active = p.id; save(); return p;
}
function streak(p) {
  let n = 0; const d = new Date();
  if (!p.days[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (p.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const unlocked = (p, s) => p.unlockAll || s.idx <= p.maxIdx;

/* ───────────── suoni ───────────── */
let AC = null;
function beep(type) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const seqs = { ok: [[660, 0], [880, .09]], no: [[220, 0], [180, .12]], win: [[523, 0], [659, .1], [784, .2], [1047, .3]], tap: [[900, 0]] };
    for (const [f, dt] of seqs[type]) {
      const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + dt, dur = type === "tap" ? .03 : .16;
      o.type = type === "no" ? "square" : "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(type === "tap" ? .05 : .13, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
      o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + dur);
    }
  } catch (e) {}
}

/* ───────────── DOM ───────────── */
const $ = s => document.querySelector(s);
const app = $("#app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TOUCH = matchMedia("(pointer: coarse)").matches;
let timerId = null;
function toast(msg) { const e = $("#toast"); e.textContent = msg; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("on"), 2200); }
const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function header() {
  const p = P();
  $("#appName").textContent = t("app");
  document.title = t("app") + (S.lang === "zh" ? " · 数学练习" : " · Esercizi di matematica");
  document.documentElement.lang = S.lang === "zh" ? "zh-CN" : "it";
  $("#langBtn").textContent = S.lang === "zh" ? "中" : "IT";
  $("#soundBtn").textContent = S.sound ? "🔊" : "🔇";
  $("#profBtn").innerHTML = p ? `${p.avatar} ${esc(p.name)}` : "👤";
}
$("#homeBtn").onclick = () => { if (!leaveSheetOk()) return; P() ? home() : profiles(); };
$("#profBtn").onclick = () => { if (!leaveSheetOk()) return; profiles(); };
$("#langBtn").onclick = () => { S.lang = S.lang === "it" ? "zh" : "it"; save(); header(); rerender(); };
$("#soundBtn").onclick = () => { S.sound = !S.sound; save(); header(); };
let rerender = () => {};
let sheet = null;
function leaveSheetOk() {
  if (sheet && !sheet.done && sheet.started) return confirm(S.lang === "zh" ? "放弃这张练习？" : "Abbandonare la scheda in corso?");
  return true;
}
function stopTimer() { clearInterval(timerId); timerId = null; }

/* ───────────── profili ───────────── */
const AV = ["🦊", "🐼", "🐯", "🐸", "🦄", "🐧", "🐨", "🦁", "🐰", "🐙", "🐲", "🚀"];
function profiles() {
  stopTimer(); sheet = null; hideKeypad(); rerender = profiles; header();
  let av = AV[S.profiles.length % AV.length];
  app.innerHTML = `
  <section class="card center">
    <h1>${t("who")}</h1>
    <div class="profs">${S.profiles.map(p => `<button class="prof" data-id="${p.id}"><span class="av">${p.avatar}</span><b>${esc(p.name)}</b><small>${t("level")} ${SK[p.cur].lv}</small></button>`).join("")}</div>
    <h2>${t("newProfile")}</h2>
    <div class="avs">${AV.map(a => `<button class="avb${a === av ? " sel" : ""}" data-a="${a}">${a}</button>`).join("")}</div>
    <form id="np" class="row"><input id="npn" maxlength="16" placeholder="${t("name")}" required autocomplete="off"><button class="btn">${t("create")}</button></form>
  </section>`;
  app.querySelectorAll(".prof").forEach(b => b.onclick = () => { S.active = b.dataset.id; save(); home(); });
  app.querySelectorAll(".avb").forEach(b => b.onclick = () => { av = b.dataset.a; app.querySelectorAll(".avb").forEach(x => x.classList.toggle("sel", x === b)); });
  $("#np").onsubmit = e => { e.preventDefault(); const n = $("#npn").value.trim(); if (n) { newProfile(n, av); home(); } };
}

/* ───────────── home ───────────── */
function ring(v, max) {
  const r = 34, c = 2 * Math.PI * r, f = Math.min(1, v / max);
  return `<svg viewBox="0 0 80 80" class="ring"><circle cx="40" cy="40" r="${r}" class="rbg"/><circle cx="40" cy="40" r="${r}" class="rfg" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 40 40)"/><text x="40" y="46" text-anchor="middle">${v}/${max}</text></svg>`;
}
function dots(n, max) { let s = ""; for (let i = 0; i < max; i++) s += `<i class="${i < n ? "on" : ""}"></i>`; return `<span class="pdots">${s}</span>`; }
function home() {
  stopTimer(); sheet = null; hideKeypad(); rerender = home; header();
  const p = P(); if (!p) return profiles();
  const cur = SK[p.cur], st = p.skills[cur.id] || { passes: 0 }, td = p.days[dayKey()] || 0, L = LEVELS[cur.li];
  app.innerHTML = `
  <section class="hero card">
    <div class="hi">
      <div class="lvbadge">${cur.lv}</div>
      <div>
        <small>${t("hello")} ${esc(p.name)} ${p.avatar}</small>
        <h1>${esc(skName(cur))}</h1>
        <div class="muted">${t("level")} ${cur.lv} · ${dots(Math.min(st.passes, p.mastery), p.mastery)} ${Math.min(st.passes, p.mastery)}/${p.mastery} ${t("passes")}</div>
      </div>
    </div>
    <button class="btn big" id="go">▶ ${td ? t("cont") : t("start")}</button>
  </section>
  <section class="grid3">
    <div class="card stat">${ring(td, p.goal)}<div>${t("goal")}</div></div>
    <div class="card stat"><div class="bignum">🔥 ${streak(p)}</div><div>${t("streak")}</div></div>
    <div class="card stat"><div class="bignum">📄 ${p.history.length}</div><div>${t("sheets")}</div></div>
  </section>
  <section class="tools">
    <button class="tool" id="bMap">🗺️<span>${t("map")}</span></button>
    <button class="tool" id="bStats">📊<span>${t("stats")}</span></button>
    <button class="tool" id="bTest">🧭<span>${t("test")}</span></button>
    <button class="tool" id="bPrint">🖨️<span>${t("print")}</span></button>
    <button class="tool" id="bSet">⚙️<span>${t("settings")}</span></button>
  </section>
  <p class="muted center small">${t("passRule")}</p>`;
  $("#go").onclick = () => startSheet(cur.id);
  $("#bMap").onclick = map; $("#bStats").onclick = stats; $("#bTest").onclick = testIntro; $("#bPrint").onclick = printForm; $("#bSet").onclick = settings;
}

/* ───────────── mappa ───────────── */
function map() {
  rerender = map; header();
  const p = P();
  app.innerHTML = `<section class="card"><h1>🗺️ ${t("map")}</h1>${LEVELS.map(L => `
    <details class="lv" ${L.id === SK[p.cur].lv ? "open" : ""}><summary><span class="lvbadge sm">${L.id}</span> <span class="muted">${t("age")} ${L.age}</span> ${L.sk.every(s => (p.skills[s[0]] || {}).passes >= p.mastery) ? "👑" : ""}</summary>
    <div class="sks">${L.sk.map(a => { const s = SK[a[0]], st = p.skills[s.id] || { passes: 0 }, ok = unlocked(p, s);
      return `<button class="sk${ok ? "" : " lock"}${s.id === p.cur ? " cur" : ""}" data-id="${s.id}" ${ok ? "" : "disabled"}><span>${s.id}</span><b>${esc(skName(s))}</b>${ok ? (st.passes >= p.mastery ? "⭐" : dots(Math.min(st.passes, p.mastery), p.mastery)) : "🔒"}</button>`; }).join("")}</div></details>`).join("")}</section>`;
  app.querySelectorAll(".sk:not(.lock)").forEach(b => b.onclick = () => { p.cur = b.dataset.id; save(); startSheet(p.cur); });
}

/* ───────────── scheda ───────────── */
function makeProblems(s, n) {
  const out = [], seen = new Set();
  for (let i = 0; i < n; i++) {
    let pr, key, tries = 0;
    do { pr = s.gen(); key = (pr.q || "") + JSON.stringify(pr.v || ""); } while (seen.has(key) && ++tries < 20);
    seen.add(key); out.push(pr);
  }
  return out;
}
function problemHTML(pr, i, blank) {
  const field = (j, sp) => blank ? `<span class="blank" style="--w:${width(sp)}"></span>` : `<input class="ans" data-i="${i}" data-j="${j}" style="--w:${width(sp)}" ${TOUCH ? 'inputmode="none"' : ""} autocomplete="off" autocapitalize="off" spellcheck="false">`;
  if (pr.v) {
    const { a, b, op } = pr.v;
    return `<table class="vert"><tr><td></td><td>${a}</td></tr><tr><td>${op}</td><td>${b}</td></tr><tr class="ln"><td></td><td>${field(0, pr.a[0])}</td></tr></table>`;
  }
  let q = pr.q.replace(/\{(\d)\}/g, (_, j) => field(+j, pr.a[+j]));
  if (pr.pre) q += ` <span class="eq">${pr.pre}${field(0, pr.a[0])}</span>`;
  else if (!/\{\d\}/.test(pr.q)) q += " " + field(0, pr.a[0]);
  return q;
}
function startSheet(id, opts = {}) {
  stopTimer(); hideKeypad();
  const p = P(), s = SK[id];
  const n = opts.problems ? opts.problems.length : p.size;
  sheet = { id, s, probs: opts.problems || makeProblems(s, n), t0: Date.now(), firstWrong: null, round: 0, done: false, started: true, test: opts.test || null };
  rerender = () => {}; header();
  const sct = opts.test ? 0 : s.sct * n;
  app.innerHTML = `
  <section class="sheet card">
    <div class="shead">
      <div><span class="lvbadge sm">${opts.test ? "🧭" : s.lv}</span> <b>${opts.test ? t("test") + " · " + t("level") + " " + s.lv : esc(skName(s))}</b>
      <div class="muted small">${t("ins")[s.ins]}</div></div>
      <div class="timer"><span id="tm">0:00</span>${sct ? `<small>${t("target")} ${fmtT(sct)}</small>` : ""}</div>
    </div>
    <div class="bar"><i id="pbar"></i></div>
    <div id="msg" class="msg" hidden></div>
    <ol class="probs ${s.ins === "count" ? "wide" : ""}">${sheet.probs.map((pr, i) => `<li class="pb" data-i="${i}"><span class="no">${i + 1}</span><div class="qq">${problemHTML(pr, i)}</div><span class="mk"></span></li>`).join("")}</ol>
    <div class="sfoot"><button class="btn ghost" id="quit">✕</button><span class="muted small">${TOUCH ? "" : t("tipKeys")}</span><button class="btn big" id="sub">${t("submit")} ✓</button></div>
  </section>`;
  const tm = $("#tm");
  timerId = setInterval(() => { const el = (Date.now() - sheet.t0) / 1000; tm.textContent = fmtT(el); tm.parentNode.classList.toggle("late", !!sct && el > sct); }, 500);
  const inputs = [...app.querySelectorAll(".ans")];
  sheet.inputs = inputs;
  inputs.forEach(inp => {
    inp.addEventListener("focus", () => { activeInput = inp; app.querySelectorAll(".pb.focus").forEach(x => x.classList.remove("focus")); inp.closest(".pb").classList.add("focus"); if (TOUCH) { showKeypad(); inp.closest(".pb").scrollIntoView({ block: "nearest", behavior: "smooth" }); } });
    inp.addEventListener("click", () => { if (TOUCH) showKeypad(); });
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); nextInput(inp); } });
    inp.addEventListener("input", progress);
  });
  $("#sub").onclick = submit;
  $("#quit").onclick = () => { if (leaveSheetOk()) { sheet = null; opts.test ? testIntro() : home(); } };
  if (inputs[0]) setTimeout(() => inputs[0].focus({ preventScroll: true }), 50);
}
let activeInput = null;
function progress() {
  const inp = sheet.inputs, f = inp.filter(x => x.value.trim()).length;
  $("#pbar").style.width = (100 * f / inp.length) + "%";
}
function nextInput(cur) {
  const list = sheet.inputs.filter(x => !x.disabled);
  const i = list.indexOf(cur);
  const nxt = list.slice(i + 1).find(x => !x.value.trim()) || list.find(x => !x.value.trim());
  if (nxt) nxt.focus(); else { cur.blur(); hideKeypad(); $("#sub").focus(); }
}
function grade(pr, vals) {
  const res = (order) => order.map((j, k) => check(pr.a[j], vals[k]));
  let r = res(pr.a.map((_, j) => j));
  if (pr.uo && r.some(x => x !== "ok")) { const r2 = res(pr.a.map((_, j) => j).reverse()); if (r2.every(x => x === "ok")) r = r2; }
  return r;
}
function submit() {
  const sh = sheet; if (!sh || sh.done) return;
  const empty = sh.inputs.find(x => !x.disabled && !x.value.trim());
  if (empty && !sh.test) { toast(t("fill")); empty.focus(); return; }
  let wrong = 0, reduceMsg = false;
  sh.probs.forEach((pr, i) => {
    const ins = sh.inputs.filter(x => +x.dataset.i === i);
    const r = grade(pr, ins.map(x => x.value));
    const ok = r.every(x => x === "ok");
    if (r.includes("reduce")) reduceMsg = true;
    const li = app.querySelector(`.pb[data-i="${i}"]`);
    li.classList.toggle("good", ok); li.classList.toggle("bad", !ok);
    li.querySelector(".mk").textContent = ok ? "✓" : "✗";
    ins.forEach((x, k) => { x.disabled = ok; x.classList.toggle("wrong", !ok && r[k] !== "ok"); });
    if (!ok) wrong++;
  });
  if (sh.firstWrong === null) { sh.firstWrong = wrong; sh.firstTime = (Date.now() - sh.t0) / 1000; }
  sh.round++;
  if (sh.test) return finishTest();
  if (wrong) {
    beep("no");
    const m = $("#msg"); m.hidden = false; m.textContent = `✏️ ${t("correction")}` + (reduceMsg ? ` · ${t("reduce")}` : "");
    $("#sub").textContent = t("recheck") + " ✓";
    const first = sh.inputs.find(x => !x.disabled); if (first) first.focus();
    m.scrollIntoView({ block: "nearest", behavior: "smooth" });
    return;
  }
  finishSheet();
}
function stars(acc, time, sct) { return acc >= 1 && time <= sct ? 3 : acc >= .9 && time <= sct * 1.5 ? 2 : 1; }
function finishSheet() {
  const sh = sheet, p = P(), s = sh.s, n = sh.probs.length;
  sh.done = true; stopTimer(); hideKeypad();
  const time = sh.firstTime, total = (Date.now() - sh.t0) / 1000, sct = s.sct * n;
  const acc = (n - sh.firstWrong) / n, st = stars(acc, time, sct), pass = st >= 2;
  const rec = p.skills[s.id] || (p.skills[s.id] = { passes: 0, sheets: 0, best: 0 });
  rec.sheets++; if (pass) rec.passes++; rec.best = Math.max(rec.best, st);
  p.history.push({ t: Date.now(), s: s.id, n, w: sh.firstWrong, time: Math.round(time), st });
  if (p.history.length > 1000) p.history.splice(0, p.history.length - 1000);
  p.days[dayKey()] = (p.days[dayKey()] || 0) + 1;
  let mastered = false;
  if (pass && rec.passes >= p.mastery && p.cur === s.id && s.idx + 1 < SKILLS.length) {
    mastered = true; p.maxIdx = Math.max(p.maxIdx, s.idx + 1); p.cur = SKILLS[s.idx + 1].id;
  } else if (pass && rec.passes >= p.mastery) p.maxIdx = Math.max(p.maxIdx, Math.min(SKILLS.length - 1, s.idx + 1));
  save();
  beep(pass ? "win" : "ok");
  if (pass) confetti(mastered ? 120 : 50);
  const td = p.days[dayKey()];
  app.innerHTML = `
  <section class="card center result">
    <div class="stars">${"★".repeat(st)}<span>${"★".repeat(3 - st)}</span></div>
    <h1>${mastered ? t("mastered") : pass ? t("passed") : t("notPassed")}</h1>
    <div class="grid3">
      <div class="stat"><div class="bignum">${Math.round(acc * 100)}%</div><div>${t("score")} ${t("firstTry")}</div></div>
      <div class="stat"><div class="bignum ${time > sct ? "warn" : ""}">${fmtT(time)}</div><div>${t("time")} · ${t("target")} ${fmtT(sct)}</div></div>
      <div class="stat">${ring(td, p.goal)}<div>${t("goal")}</div></div>
    </div>
    ${mastered ? `<p class="next">➡️ ${t("level")} ${SK[p.cur].lv} · <b>${esc(skName(SK[p.cur]))}</b></p>` : `<p class="muted">${dots(Math.min(rec.passes, p.mastery), p.mastery)} ${Math.min(rec.passes, p.mastery)}/${p.mastery} ${t("passes")}</p>`}
    ${total - time > 2 ? `<p class="muted small">✏️ ${t("correction").split(":")[0]}: ${fmtT(total - time)}</p>` : ""}
    <div class="row c">
      <button class="btn ghost" id="rHome">${t("home")}</button>
      <button class="btn big" id="rNext">▶ ${mastered ? t("start") : pass ? t("next") : t("again")}</button>
    </div>
  </section>`;
  sheet = null;
  $("#rHome").onclick = home;
  $("#rNext").onclick = () => startSheet(mastered ? p.cur : s.id);
}

/* ───────────── tastierino ───────────── */
const KEYS = ["7", "8", "9", "⌫", "4", "5", "6", "−", "1", "2", "3", "/", "0", ",", "r", "→"];
function buildKeypad() {
  const k = $("#keypad");
  k.innerHTML = KEYS.map(x => `<button data-k="${x}" class="${x === "→" ? "go" : /\d/.test(x) ? "" : "op"}">${x}</button>`).join("");
  k.addEventListener("pointerdown", e => {
    const b = e.target.closest("button"); if (!b) return;
    e.preventDefault(); beep("tap");
    const inp = activeInput; if (!inp || inp.disabled) return;
    const key = b.dataset.k;
    if (key === "⌫") inp.value = inp.value.slice(0, -1);
    else if (key === "→") { nextInput(inp); return; }
    else if (key === "r") inp.value += " r ";
    else inp.value += key;
    inp.value = inp.value.replace(/ r  r /g, " r ");
    progress();
  });
}
function showKeypad() { const k = $("#keypad"); if (k.hidden) { k.hidden = false; document.body.classList.add("kp"); } }
function hideKeypad() { const k = $("#keypad"); k.hidden = true; document.body.classList.remove("kp"); }

/* ───────────── test di livello ───────────── */
let testState = null;
function testIntro() {
  stopTimer(); sheet = null; hideKeypad(); rerender = testIntro; header();
  app.innerHTML = `<section class="card"><h1>🧭 ${t("test")}</h1><p>${t("testIntro")}</p>
  <div class="lvpick">${LEVELS.map((L, i) => `<button class="lvp" data-i="${i}"><span class="lvbadge sm">${L.id}</span><small>${t("age")} ${L.age}</small></button>`).join("")}</div></section>`;
  app.querySelectorAll(".lvp").forEach(b => b.onclick = () => { testState = { li: +b.dataset.i, first: +b.dataset.i }; testLevel(); });
}
function testLevel() {
  const L = LEVELS[testState.li];
  const sks = L.sk.slice(-4).map(a => SK[a[0]]);
  const probs = []; for (let i = 0; i < 4; i++) probs.push(sks[i % sks.length].gen());
  startSheet(sks[sks.length - 1].id, { problems: probs, test: true });
}
function finishTest() {
  const sh = sheet; sh.done = true; stopTimer(); hideKeypad();
  const ok = sh.probs.length - sh.firstWrong;
  if (ok >= 3 && testState.li < LEVELS.length - 1) {
    beep("ok"); toast(`✓ ${t("level")} ${LEVELS[testState.li].id}: ${ok}/4`);
    testState.li++; return setTimeout(testLevel, 700);
  }
  const L = LEVELS[testState.li], s = SK[L.sk[0][0]];
  sheet = null;
  app.innerHTML = `<section class="card center result"><h2>${t("testRes")}</h2><div class="lvbadge xl">${L.id}</div>
  <p><b>${esc(skName(s))}</b> · ${t("age")} ${L.age}</p><p class="muted">${t("level")} ${LEVELS[testState.li].id}: ${ok}/4</p>
  <div class="row c"><button class="btn ghost" id="tH">${t("home")}</button><button class="btn big" id="tGo">▶ ${t("testGo")}</button></div></section>`;
  beep("win");
  $("#tH").onclick = home;
  $("#tGo").onclick = () => { const p = P(); p.maxIdx = Math.max(p.maxIdx, s.idx); p.cur = s.id; save(); startSheet(s.id); };
}

/* ───────────── statistiche ───────────── */
function stats() {
  rerender = stats; header();
  const p = P(), H = p.history;
  const days = []; const d = new Date(); d.setDate(d.getDate() - 13);
  for (let i = 0; i < 14; i++) { days.push([dayKey(d), d.getDate()]); d.setDate(d.getDate() + 1); }
  const mx = Math.max(p.goal, ...days.map(x => p.days[x[0]] || 0));
  const bw = 22, gap = 6, h = 110;
  const svg = `<svg viewBox="0 0 ${14 * (bw + gap)} ${h + 20}" class="chart">${days.map(([k, dd], i) => { const v = p.days[k] || 0, bh = v / mx * h; return `<rect x="${i * (bw + gap)}" y="${h - bh}" width="${bw}" height="${bh}" rx="4" class="${v >= p.goal ? "met" : ""}"/><text x="${i * (bw + gap) + bw / 2}" y="${h + 15}" text-anchor="middle">${dd}</text>${v ? `<text x="${i * (bw + gap) + bw / 2}" y="${h - bh - 4}" text-anchor="middle" class="v">${v}</text>` : ""}`; }).join("")}<line x1="0" x2="${14 * (bw + gap)}" y1="${h - p.goal / mx * h}" y2="${h - p.goal / mx * h}" class="gl"/></svg>`;
  const tot = H.reduce((a, x) => a + x.n, 0), right = H.reduce((a, x) => a + x.n - x.w, 0);
  app.innerHTML = `<section class="card"><h1>📊 ${t("stats")}</h1>
  <div class="grid3"><div class="stat"><div class="bignum">📄 ${H.length}</div><div>${t("total")}</div></div>
  <div class="stat"><div class="bignum">🎯 ${tot ? Math.round(100 * right / tot) : 0}%</div><div>${t("accuracy")}</div></div>
  <div class="stat"><div class="bignum">🔥 ${streak(p)}</div><div>${t("streak")}</div></div></div>
  <h2>${t("last14")}</h2>${svg}
  <h2>${t("history")}</h2>${H.length ? `<table class="hist">${H.slice(-40).reverse().map(x => `<tr><td>${new Date(x.t).toLocaleDateString(S.lang === "zh" ? "zh-CN" : "it-IT", { day: "numeric", month: "short" })}</td><td><span class="lvbadge sm">${SK[x.s] ? SK[x.s].lv : "?"}</span> ${SK[x.s] ? esc(skName(SK[x.s])) : x.s}</td><td>${x.n - x.w}/${x.n}</td><td>${fmtT(x.time)}</td><td class="st">${"★".repeat(x.st)}</td></tr>`).join("")}</table>` : `<p class="muted">${t("none")}</p>`}
  </section>`;
}

/* ───────────── impostazioni ───────────── */
function settings() {
  rerender = settings; header();
  const p = P();
  const sel = (id, vals, cur) => `<select id="${id}">${vals.map(v => `<option ${v === cur ? "selected" : ""}>${v}</option>`).join("")}</select>`;
  app.innerHTML = `<section class="card"><h1>⚙️ ${t("settings")}</h1>
  <label class="set"><span>${t("goalSheets")}</span>${sel("sGoal", [1, 2, 3, 4, 5], p.goal)}</label>
  <label class="set"><span>${t("sheetSize")}</span>${sel("sSize", [5, 10, 15, 20], p.size)}</label>
  <label class="set"><span>${t("mastery")}</span>${sel("sMas", [1, 2, 3, 4, 5], p.mastery)}</label>
  <label class="set"><span>${t("unlockAll")}</span><input type="checkbox" id="sUn" ${p.unlockAll ? "checked" : ""}></label>
  <div class="row"><button class="btn ghost" id="sExp">⬇️ ${t("exportD")}</button><label class="btn ghost">⬆️ ${t("importD")}<input type="file" id="sImp" accept="application/json" hidden></label></div>
  <div class="row"><button class="btn danger" id="sDel">🗑️ ${t("delProf")}</button></div></section>`;
  const upd = () => { p.goal = +$("#sGoal").value; p.size = +$("#sSize").value; p.mastery = +$("#sMas").value; p.unlockAll = $("#sUn").checked; save(); toast(t("installed")); };
  ["#sGoal", "#sSize", "#sMas", "#sUn"].forEach(s => $(s).onchange = upd);
  $("#sExp").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }));
    a.download = `passopasso-${dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("#sImp").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(txt => { const d = JSON.parse(txt); if (!d.profiles) throw 0; S = d; save(); header(); toast(t("saved")); home(); }).catch(() => toast(t("badFile")));
  };
  $("#sDel").onclick = () => { if (!confirm(t("confirmDel"))) return; S.profiles = S.profiles.filter(x => x !== p); S.active = S.profiles[0] ? S.profiles[0].id : null; save(); profiles(); };
}

/* ───────────── stampa ───────────── */
function printForm() {
  rerender = printForm; header();
  const p = P();
  app.innerHTML = `<section class="card"><h1>🖨️ ${t("print")}</h1>
  <label class="set"><span>${t("pr_skill")}</span><select id="pS">${SKILLS.map(s => `<option value="${s.id}" ${s.id === p.cur ? "selected" : ""}>${s.id} · ${esc(skName(s))}</option>`).join("")}</select></label>
  <label class="set"><span>${t("pr_count")}</span><select id="pN">${[1, 2, 3, 5, 10].map(v => `<option>${v}</option>`).join("")}</select></label>
  <div class="row"><button class="btn big" id="pGo">🖨️ ${t("pr_go")}</button></div></section>`;
  $("#pGo").onclick = () => {
    const s = SK[$("#pS").value], k = +$("#pN").value, per = s.ins === "count" ? 10 : 20;
    const sheets = []; for (let i = 0; i < k; i++) sheets.push(makeProblems(s, per));
    const head = (i) => `<div class="phead"><b>${t("app")}</b><span>${s.lv} · ${esc(skName(s))} · ${i + 1}/${k}</span></div>
      <div class="pmeta"><span>${t("pr_name")}: ________________</span><span>${t("pr_date")}: __________</span><span>${t("pr_time")}: ______ (${t("target")} ${fmtT(s.sct * per)})</span></div><p class="pins">${t("ins")[s.ins]}</p>`;
    $("#print").innerHTML = sheets.map((pb, i) => `<div class="page">${head(i)}<ol class="pgrid ${s.ins === "count" ? "one" : ""}">${pb.map((pr, j) => `<li>${problemHTML(pr, j, true)}</li>`).join("")}</ol></div>`).join("")
      + `<div class="page"><div class="phead"><b>${t("pr_key")}</b><span>${s.lv} · ${esc(skName(s))}</span></div>${sheets.map((pb, i) => `<p class="key"><b>${i + 1}.</b> ${pb.map((pr, j) => `<span>${j + 1}) ${pr.a.map(show).join(" ; ")}</span>`).join(" ")}</p>`).join("")}</div>`;
    document.body.classList.add("printing");
    setTimeout(() => { window.print(); }, 100);
  };
}
window.addEventListener("afterprint", () => document.body.classList.remove("printing"));

/* ───────────── coriandoli ───────────── */
function confetti(n) {
  const c = document.createElement("canvas"); c.className = "confetti"; document.body.appendChild(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext("2d");
  const cols = ["#f08a24", "#2bb3a3", "#ffcf3f", "#6c8cff", "#ff6b8b"];
  const ps = Array.from({ length: n }, () => ({ x: W / 2 + R(-60, 60), y: H * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 12 - 4, c: pick(cols), r: Math.random() * 6, s: R(5, 9) }));
  let f = 0;
  (function loop() {
    x.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }
    if (++f < 150) requestAnimationFrame(loop); else c.remove();
  })();
}

/* ───────────── avvio ───────────── */
buildKeypad();
header();
P() ? home() : profiles();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
if (new URLSearchParams(location.search).has("debug")) window.__pp = { S, SKILLS, SK, check, makeProblems, startSheet, grade, get sheet() { return sheet; } };
