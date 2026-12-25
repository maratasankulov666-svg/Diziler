(() => {
  // ../../../engine25/src/util.js
  var cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  var mix = (a, b, t) => a + (b - a) * t;
  function rng(s) {
    return () => {
      s |= 0;
      s = s + 1831565813 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var h = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v);
  }
  var nz = (t, s = 0) => (vn(t, s * 17.3 + 0.5) - 0.5) * 2;

  // ../../../engine25/src/cast.js
  var D = Math.PI / 180;
  var base = { eye: 1, sole: "#fff" };
  var CAST = {
    nora: { ...base, top: "#2bb5a8", top2: "#178279", hi: "#7fe6da", leg: "#5a3f8e", legh: "#7d61b5", leg2: "#3d2a66", shoe: "#ffffff", fit: "jacket", in: "#ffd9e6", hd: "long", hair: "#b5452a", hair2: "#7c2a1a", hairh: "#e07a4e", lash: 1 },
    rex: { ...base, top: "#ff7a1a", top2: "#c9500a", hi: "#ffb46a", leg: "#ff7a1a", legh: "#ffb46a", leg2: "#c9500a", shoe: "#3a2a2a", fit: "jump", hd: "pomp", hair: "#ffd45a", hair2: "#d69a1e", hairh: "#fff0a8", scar: 1, rig: { sw: 1, hw: 0.95, sl: 0.32 } },
    post: { ...base, top: "#3f6fd0", top2: "#27488f", hi: "#86adf2", leg: "#2d3e6e", legh: "#4a5e96", leg2: "#1d294c", shoe: "#2a2030", fit: "uniform", hd: "short", hair: "#7a4a2c", hair2: "#4f2d18", cap: "post", capc: "#27488f", stache: "#7a4a2c", bag: "#9a6636" },
    coach: { ...base, top: "#3a9a54", top2: "#21663a", hi: "#86d69a", leg: "#3a9a54", legh: "#86d69a", leg2: "#21663a", shoe: "#ffffff", fit: "track", hd: "short", hair: "#4a4050", hair2: "#2c2434", cap: "ball", capc: "#e2362c", stache: "#4a4050", rig: { hw: 1.08 } },
    rug1: { ...base, top: "#d8342f", top2: "#93201f", hi: "#ff8a78", leg: "#f4f0fa", legh: "#ffffff", leg2: "#b8aecb", shoe: "#2a2030", fit: "jersey", st: "#fff6e8", hd: "short", hair: "#e08a2a", hair2: "#a85a12", rig: { sw: 0.86, hw: 0.98 } },
    rug2: { ...base, top: "#d8342f", top2: "#93201f", hi: "#ff8a78", leg: "#f4f0fa", legh: "#ffffff", leg2: "#b8aecb", shoe: "#2a2030", fit: "jersey", st: "#fff6e8", hd: "curly", hair: "#4a2c24", hair2: "#2a1612", rig: { sw: 0.86, hw: 0.98 } },
    rug3: { ...base, top: "#d8342f", top2: "#93201f", hi: "#ff8a78", leg: "#f4f0fa", legh: "#ffffff", leg2: "#b8aecb", shoe: "#2a2030", fit: "jersey", st: "#fff6e8", hd: "short", hair: "#2f2a48", hair2: "#1a1630", rig: { sw: 0.9, hw: 1.02 } },
    judge: { ...base, top: "#8a5a3c", top2: "#5e3a26", hi: "#c08a62", leg: "#5b4a6a", legh: "#7a6890", leg2: "#3a2d48", shoe: "#2a1810", fit: "suit", in: "#fff6e8", tie: "#d8342f", ros: 1, hd: "bald", hair: "#c9c0d6", hair2: "#978aac", stache: "#c9c0d6", specs: 1 },
    pad: { ...base, top: "#d9b98a", top2: "#a88455", hi: "#f6e2bd", leg: "#d9b98a", legh: "#f6e2bd", leg2: "#a88455", shoe: "#5a4030", fit: "pad", hd: "short", hair: "#5a3a28", hair2: "#38221a", rig: { sw: 1.1, hw: 1.32, sl: 0.42, lg: 0.52 } },
    lady: { ...base, top: "#f08ab8", top2: "#c05488", hi: "#ffc4dc", leg: "#5b3a6e", legh: "#7d5a94", leg2: "#3e2650", shoe: "#c0304a", fit: "coat", fur: "#fff6fb", hd: "curly", hair: "#e9e2f4", hair2: "#bcb0d0", cap: "lady", capc: "#c05488", lash: 1 },
    baker: { ...base, top: "#8fb4e6", top2: "#5f84b8", hi: "#cfe2ff", leg: "#6a5a8a", legh: "#8a7aac", leg2: "#463a62", shoe: "#7a4a2c", fit: "apron", in: "#fffaf0", hd: "bun", hair: "#c9b8d8", hair2: "#978aac", hairh: "#efe6fa", rig: { hw: 1.2, sw: 0.9 } },
    chief: { ...base, top: "#6f8a4a", top2: "#48602e", hi: "#a8c47c", leg: "#5a4a3a", legh: "#7a6850", leg2: "#3a2e24", shoe: "#2a1c14", fit: "uniform", badge: 1, hd: "short", hair: "#8a8298", hair2: "#5f586e", cap: "ranger", capc: "#b08a52", stache: "#8a8298", rig: { sw: 0.95, hw: 1.05 } },
    ranger: { ...base, top: "#6f8a4a", top2: "#48602e", hi: "#a8c47c", leg: "#5a4a3a", legh: "#7a6850", leg2: "#3a2e24", shoe: "#2a1c14", fit: "uniform", badge: 1, hd: "short", hair: "#5a3a28", hair2: "#38221a", cap: "ranger", capc: "#b08a52" },
    driver: { ...base, top: "#5a4a8a", top2: "#3a2e62", hi: "#9a8ad0", leg: "#3a3942", legh: "#5b5a68", shoe: "#2a2030", fit: "suit", in: "#fff", tie: "#2bb5a8", hd: "bald", hair: "#8a6a50", hair2: "#5a4030" },
    girl: { ...base, top: "#ff7fb0", top2: "#cc4c82", hi: "#ffc4dc", leg: "#7a5ac0", legh: "#a08ae0", leg2: "#543a90", shoe: "#ffd23c", fit: "rain", hd: "tails", hair: "#ffcf5a", hair2: "#d89a20", hairh: "#fff2b0", bow: "#e8323c", lash: 1 },
    k1: { ...base, top: "#4aa8ff", top2: "#2670c4", hi: "#a8d8ff", leg: "#3a4a7a", legh: "#5a6aa0", shoe: "#fff", fit: "hood2", string: "#fff", hd: "short", hair: "#4a2c24", hair2: "#2a1612" },
    k2: { ...base, top: "#7cc24a", top2: "#4c8a26", hi: "#c2ee94", leg: "#6a4a38", legh: "#8a6a50", shoe: "#e8433a", fit: "rain", hd: "curly", hair: "#d9682a", hair2: "#a8441a" },
    k3: { ...base, top: "#9a6ae0", top2: "#6a40ac", hi: "#cfb0ff", leg: "#3a3942", legh: "#5b5a68", shoe: "#fff", fit: "hood2", string: "#ffd23c", hd: "tails", hair: "#5a3424", hair2: "#38201a", hairh: "#9a6040", bow: "#4aa8ff", lash: 1 },
    k4: { ...base, top: "#ff6b5e", top2: "#c43a30", hi: "#ffb4a8", leg: "#40506e", legh: "#62749a", shoe: "#ffd23c", fit: "jersey", st: "#fff6e8", hd: "short", hair: "#ffd45a", hair2: "#d69a1e" },
    k5: { ...base, top: "#ffd23c", top2: "#d89a10", hi: "#fff2a0", leg: "#2f6a78", legh: "#4a90a0", shoe: "#e8433a", fit: "rain", hd: "long", hair: "#2f2a48", hair2: "#1a1630", hairh: "#6a60a0", lash: 1 }
  };

  // ../../../engine25/src/looks.js
  var D2 = Math.PI / 180;
  var LOOKS = {
    ...CAST,
    // ГЛАВНЫЙ ГЕРОЙ сериала (лист: refs/hero/sheet_boy.jpg)
    boy: { top: "#ffb51f", top2: "#e08a0c", hi: "#ffdc74", leg: "#3a3942", legh: "#5b5a68", shoe: "#d8342f", sole: "#ffffff", toe: 1, string: "#e2641a", eye: 1, fit: "hoodie" },
    fox: { top: "#f07a1c", top2: "#c4520f", hi: "#ffb35e", leg: "#4a4f5e", legh: "#6c7284", shoe: "#7a4a2c", sole: "#3a2015", hatT: "trapper", hat: "#2f7f78", hat2: "#1f5a57", fur: "#f6e3c3", fit: "anorak", pack: "#7d5a38" },
    coon: { top: "#c9332c", top2: "#8f1f22", hi: "#f2705c", leg: "#3d5a80", legh: "#5f80a8", shoe: "#8a5a34", sole: "#3a2015", hatT: "coon", hat: "#8d6e55", hat2: "#5f4736", fur: "#b99a7c", fit: "plaid" },
    boyh: { top: "#ffb51f", top2: "#e08a0c", hi: "#ffdc74", leg: "#3a3942", legh: "#5b5a68", shoe: "#d8342f", sole: "#ffffff", toe: 1, string: "#e2641a", eye: 1, fit: "hoodie", hatT: "hood", hat: "#ffb51f", hat2: "#e08a0c", hair: "#5a3424" },
    rain: { top: "#ffc928", top2: "#dd9a10", hi: "#fff08a", leg: "#40506e", legh: "#62749a", shoe: "#d8432f", sole: "#8f1f22", hatT: "hood", hat: "#ffc928", hat2: "#dd9a10", hair: "#6b3f2a", fit: "coat" },
    scout: { top: "#7f9a4e", top2: "#5a7234", hi: "#aac574", leg: "#7a5c40", legh: "#9a7a5a", shoe: "#4a3026", sole: "#2a1810", hatT: "hair", hair: "#d9682a", hair2: "#a8441a", fit: "scout", scarf: "#e23b3b", pack: "#8a5a34" }
  };
  var EC = "#26086e";
  var line = (g, pts, w) => {
    g.beginPath();
    g.moveTo(...pts[0]);
    if (pts.length == 3) g.quadraticCurveTo(...pts[1], ...pts[2]);
    else g.lineTo(...pts[1]);
    g.strokeStyle = EC;
    g.lineWidth = w;
    g.stroke();
  };
  function eye(g, f, lid, op, lx, ly, s) {
    const b = f.big || 1, x = lx * 0.07, y = ly * 0.05;
    if (op < 0.22) {
      line(g, [[-0.23, 0.03], [0, 0.13], [0.23, 0.03]], 0.075);
      return;
    }
    if (f.happy) {
      line(g, [[-0.22, 0.1], [0, -0.2], [0.22, 0.1]], 0.09);
      return;
    }
    const rx = 0.19 * Math.sqrt(b), bt = 0.27 * b, wide = lid < 0.2, top = wide ? -0.3 * b : -0.17 + 0.26 * Math.max(0, lid - 0.4), T = top + (bt - top) * (1 - op) * 0.9;
    g.save();
    g.beginPath();
    g.rect(-0.6, wide && op > 0.9 ? -1 : T, 1.2, 2);
    g.clip();
    g.beginPath();
    if (wide) g.ellipse(x, y + (bt - 0.3 * b) / 2, rx, (bt + 0.3 * b) / 2, 0, 0, 7);
    else {
      g.ellipse(x, -0.015 * b + y, rx * 1.02, 0.285 * b, 0, 0, 7);
    }
    g.fillStyle = EC;
    g.fill();
    g.fillStyle = "#fff";
    if (wide || f.shine) {
      g.beginPath();
      g.ellipse(x - 0.05, Math.max(T + 0.1, -0.15 * b) + y, 0.05, 0.065, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.arc(x + 0.06, 0.12 * b + y, 0.026, 0, 7);
      g.fill();
    } else {
      g.globalAlpha = 0.16;
      g.beginPath();
      g.ellipse(x - 0.03, T + 0.13, 0.06, 0.045, 0, 0, 7);
      g.fill();
      g.globalAlpha = 1;
    }
    if (f.wet) {
      g.fillStyle = "rgba(150,205,255,.85)";
      g.beginPath();
      g.ellipse(x, bt - 0.03, rx * 0.75, 0.055, 0, 0, 7);
      g.fill();
    }
    g.restore();
    if (!wide || op < 0.92) {
      const sl = (f.lidA || 0) * s * 0.05;
      line(g, [[-0.27, T - sl], [0.27, T + sl]], 0.095);
    }
    if (f.tired) {
      g.globalAlpha = 0.4;
      line(g, [[-0.17, bt + 0.1], [0, bt + 0.17], [0.17, bt + 0.1]], 0.035);
      g.globalAlpha = 1;
    }
  }

  // ../../../engine25/src/bear.js
  var I = "#2c0865";
  var D3 = Math.PI / 180;
  var lerpC = (a, b, k) => {
    const h2 = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    const p = h2(a), q = h2(b);
    return `rgb(${p.map((v, i) => mix(v, q[i], k) | 0).join()})`;
  };
  var spl = (g, p, mv = 1) => {
    if (mv) g.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
  };
  var ink = (g, w, c = I) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  };
  function hull(C, n = 44) {
    const P = [];
    for (const [x, y, r] of C) for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), L = [], U = [];
    for (const p of P) {
      while (L.length > 1 && cr(L[L.length - 2], L[L.length - 1], p) <= 0) L.pop();
      L.push(p);
    }
    for (const p of P.reverse()) {
      while (U.length > 1 && cr(U[U.length - 2], U[U.length - 1], p) <= 0) U.pop();
      U.push(p);
    }
    const H = L.slice(0, -1).concat(U.slice(0, -1));
    let k = 0;
    H.forEach((p, i) => {
      if (p[1] < H[k][1]) k = i;
    });
    return H.slice(k).concat(H.slice(0, k));
  }
  function even(H, n) {
    const Q = [...H, H[0]], S = [0];
    for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
    const T = S[S.length - 1], o = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const s = i / n * T;
      while (S[j + 1] < s) j++;
      const k = (s - S[j]) / (S[j + 1] - S[j] || 1);
      o.push([mix(Q[j][0], Q[j + 1][0], k), mix(Q[j][1], Q[j + 1][1], k)]);
    }
    return o;
  }
  function fur(g, C, n, amp) {
    const v = even(hull(C), n);
    g.moveTo(...v[0]);
    for (let i = 0; i < n; i++) {
      const a = v[i], b = v[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], A = amp(m[0], m[1]) * [1.35, 0.7, 1.1, 0.5, 1.2, 0.85, 0.55][(i * 3 + (n >> 2)) % 7], dn = dy / l, e = cl(0.5 + dn * 0.62, 0.08, 0.92), t = [mix(a[0], b[0], e) + nx * A + dx / l * dn * A * 0.5, mix(a[1], b[1], e) + ny * A + Math.abs(dn) * A * 0.5];
      if (A < 0.012) {
        g.lineTo(...b);
        continue;
      }
      g.quadraticCurveTo(mix(a[0], t[0], 0.5) + nx * A * (dn > 0 ? 0.38 : -0.05), mix(a[1], t[1], 0.5) + ny * A * (dn > 0 ? 0.38 : -0.05), ...t);
      g.quadraticCurveTo(mix(b[0], t[0], 0.5) + nx * A * (dn > 0 ? -0.05 : 0.38), mix(b[1], t[1], 0.5) + ny * A * (dn > 0 ? -0.05 : 0.38), ...b);
    }
    g.closePath();
  }
  var PRE = {
    stand: { hip: [0, 2.05, -1.75], hr: 1.3, chest: [0, 2.3, 0.55], cr: 1.42, hump: [0, 3.12, 0.05, 0.86], head: [0, 3.05, 2.15], legs: { fl: [-0.78, 0, 1], fr: [0.78, 0, 0.8], hl: [-0.8, 0, -1.75], hr: [0.8, 0, -2.1] } },
    sit: { hip: [0, 1.28, -0.75], hr: 1.45, chest: [0, 2.75, 0.05], cr: 1.28, hump: [0, 3.45, -0.3, 0.8], head: [0, 4.35, 0.72], legs: { fl: [-0.62, 0, 1.15], fr: [0.62, 0, 1.15], hl: [-1.35, 0.12, 0.75], hr: [1.35, 0.12, 0.75] } },
    rear: { hip: [0, 2.2, -0.3], hr: 1.4, chest: [0, 4.35, 0.1], cr: 1.4, hump: [0, 5.1, -0.3, 0.8], head: [0, 6.15, 0.62], legs: { fl: [-2, 5.35, 1.5], fr: [2, 5.35, 1.5], hl: [-0.85, 0, 0.1], hr: [0.85, 0, 0.1] } },
    sleep: { hip: [0, 1.12, -1.7], hr: 1.36, chest: [0, 1.05, 0.35], cr: 1.25, hump: [0, 1.65, -0.1, 0.8], head: [0, 0.86, 2.05], legs: { fl: [-1, 0, 2.2], fr: [1, 0, 2.2], hl: [-1.3, 0.05, -0.9], hr: [1.3, 0.05, -0.9] } }
  };
  var SPEC = {
    wolf: { a: "#7d86a8", b: "#565d80", h: "#b4bcd6", far: "#474c6c", leg: "#5b6284", hi: "#c9d0e6", dk: "#4d5478", chest: "#e4e8f4", m1: "#eef0fa", m2: "#b9c0da", low: "#666e92", mask: "#565d80", body: 0.66, limb: 0.6, ear: "pt", tail: "bush", mz: 1.18, neck: 0.74, head: 0.92 },
    bwolf: { a: "#5b5f7e", b: "#3c3f5a", h: "#8d93b4", far: "#32344c", leg: "#404462", hi: "#a4abc9", dk: "#363953", chest: "#c5cade", m1: "#d5d9ea", m2: "#949bb9", low: "#484c6a", mask: "#3c3f5a", body: 0.74, limb: 0.68, ear: "pt", tail: "bush", mz: 1.2, neck: 0.84, head: 0.98 },
    tiger: { a: "#ff9a2e", b: "#e0701a", h: "#ffc061", far: "#b8560f", leg: "#f08a2a", hi: "#ffd08a", dk: "#d8661a", chest: "#fff2dc", m1: "#fffaf0", m2: "#f2d9b8", low: "#f0c890", mask: "#ffb050", body: 0.82, limb: 0.8, ear: "rd", tail: "long", stripes: "#3a1a3a", mz: 0.96, neck: 0.84, head: 1.02, nose: "#e8788a", iris: 1 },
    lion: { a: "#f2b04a", b: "#cf8428", h: "#ffd484", far: "#a86a1e", leg: "#dd9a3a", hi: "#ffdf9a", dk: "#c67d26", chest: "#ffe6b4", m1: "#fff0cf", m2: "#e6bd80", low: "#d99a48", mask: "#ffc870", body: 0.82, limb: 0.8, ear: "rd", tail: "tuft", mane: ["#a9481c", "#7a2c14", "#d8702c"], mz: 1, neck: 0.9, head: 1 },
    dogA: { a: "#c98a4a", b: "#9a6230", h: "#ecb87a", far: "#7d4e26", leg: "#b87a3e", hi: "#f4cb96", dk: "#8f5a2a", chest: "#fff2dc", m1: "#fff6e8", m2: "#dcb98a", low: "#a86c36", mask: "#b87a3e", body: 0.72, limb: 0.62, ear: "fl", tail: "curl", mz: 1.1, neck: 0.76, head: 1.05 },
    dogB: { a: "#f4f0fa", b: "#cfc6de", h: "#ffffff", far: "#b0a6c4", leg: "#e8e2f2", hi: "#ffffff", dk: "#bfb4d2", chest: "#ffffff", m1: "#ffffff", m2: "#ddd6ea", low: "#d2c9e0", mask: "#4a4058", body: 0.72, limb: 0.62, ear: "fl", earc: "#4a4058", tail: "curl", mz: 1.08, neck: 0.76, head: 1.05 },
    dogC: { a: "#5a4a5e", b: "#3c3042", h: "#857490", far: "#2e2434", leg: "#a86c36", hi: "#9a88a6", dk: "#362a3c", chest: "#d99a57", m1: "#e2a763", m2: "#b87a3e", low: "#6a4a40", mask: "#3c3042", body: 0.66, limb: 0.58, ear: "pt", tail: "curl", mz: 1.2, neck: 0.7, head: 0.98 },
    cat: { a: "#ff9d42", b: "#dd7420", h: "#ffc684", far: "#b55c18", leg: "#ffb868", hi: "#ffd8a4", dk: "#d9701e", chest: "#fff6e8", m1: "#fffaf2", m2: "#f4dcc0", low: "#f0a860", mask: "#ffb060", body: 0.6, limb: 0.54, ear: "pt", tail: "long", stripes: "#c9581a", mz: 0.7, neck: 0.66, head: 1.12, nose: "#ff8fa0", slit: 1 },
    cheetah: { a: "#ffc24e", b: "#e8973a", h: "#ffe08e", far: "#b8782c", leg: "#ffcf72", hi: "#ffeaae", dk: "#e09a3c", chest: "#fffaf0", m1: "#fffaf0", m2: "#f4dcb4", low: "#f6d08a", mask: "#ffca66", body: 0.64, limb: 0.54, ear: "rd", tail: "long", spots: "#3a1a34", tear: 1, mz: 0.86, neck: 0.7, head: 0.92 },
    potato: { a: "#b98a5e", b: "#8a6242", h: "#dcb48a", far: "#6d4c34", leg: "#c69a70", hi: "#ead0b0", dk: "#80583a", chest: "#f6ecdf", m1: "#fbf7f4", m2: "#d8ccc8", low: "#a57a54", mask: "#c89c72", body: 0.8, limb: 0.62, ear: "fl", earc: "#7a5238", tail: "curl", mz: 1.12, neck: 0.8, head: 1.1, one: 1 },
    skunk: { a: "#463a58", b: "#2c2340", h: "#6d5f86", far: "#241c34", leg: "#33294a", hi: "#7a6b96", dk: "#2a2140", chest: "#ffffff", m1: "#6a5c82", m2: "#463a58", low: "#382e4c", mask: "#33294a", body: 0.66, limb: 0.5, ear: "rd", tail: "skunk", back: "#ffffff", mz: 0.82, neck: 0.7, head: 1 },
    poodle: { a: "#ffffff", b: "#e2d8ee", h: "#ffffff", far: "#c9bedb", leg: "#f6f0fc", hi: "#ffffff", dk: "#d6cbe4", chest: "#ffffff", m1: "#ffffff", m2: "#e6deF0", low: "#e2d8ee", mask: "#f0e8f8", body: 0.62, limb: 0.42, ear: "puff", tail: "pom", puff: "#ffe3f0", mz: 1, neck: 0.66, head: 1 }
  };
  function bear(g, p, o) {
    const Q = SPEC[p.sp], lw = o.lw * 1.12, t = p.t || 0, k = p.cub || 0, old = p.old || 0, f = p.f || {}, B = PRE[p.pose || "stand"], by = (p.yaw || 0) * D3, cy = Math.cos(by), sy = Math.sin(by), rage = f.rage || 0, br = Math.sin(t * (p.pose == "sleep" ? 1.3 : 2.1)) * (p.pose == "sleep" ? 0.05 : 0.018);
    const sc = 1 - k * 0.42, hs = mix(1, 1.06, k), W3 = ([x, y, z]) => [x * sc, y * sc, z * sc], V = ([x, y, z]) => [x * cy + z * sy, -y, z * cy - x * sy];
    const col = { a: lerpC(lerpC("#b9702f", "#c98443", k) == "" ? "#b9702f" : "#bd7432", "#9a8a86", old * 0.55), b: lerpC("#7d431d", "#6d5c62", old * 0.5), h: lerpC("#df9d55", "#cfc3c0", old * 0.6), far: lerpC("#6b3820", "#574a55", old * 0.5), m: Q?.m1 || lerpC("#e8bd84", "#e4dcd8", old * 0.8), leg: lerpC("#5e311d", "#4f4350", old * 0.5) };
    const off = p.off || [0, 0, 0], add = (a, b) => a.map((v, i) => v + b[i]), hip = W3(add(B.hip, p.dh || off)), ch = W3(add(B.chest, p.dc || off)), hump = W3(add(B.hump, p.dc || off)), hd = W3(add(B.head, p.dn || off));
    hd[1] += k * (p.pose == "sleep" ? 0.12 : 0.16);
    const bk_ = Q?.body || 1, lk = Q?.limb || 1, nk_ = Q?.neck || 1, hipR = B.hr * sc * bk_ * (1 + br * 0.6), chR = B.cr * sc * bk_ * (1 + br), huR = B.hump[3] * bk_;
    if (Q) {
      hump[1] -= (1 - bk_) * 1.5;
      hd[1] -= (1 - bk_) * 0.55;
    }
    if (Q) {
      Object.assign(col, { a: Q.a, b: Q.b, h: Q.h, far: Q.far, m: Q.m1, leg: Q.leg });
    }
    const H2 = V(hip), C2 = V(ch), U2 = V(hump);
    const top = -Math.max(ch[1] + chR, hip[1] + hipR), bot = 0, grad = (a, b, c) => {
      const q = g.createLinearGradient(0, top, 0, bot);
      q.addColorStop(0, a);
      q.addColorStop(0.42, b);
      q.addColorStop(1, c);
      return q;
    }, body = grad(col.h, col.a, col.b), farG = grad(col.a, col.b, col.far);
    const leg2 = (id) => {
      const fr = id[0] == "f", s = id[1] == "l" ? -1 : 1, rear = p.pose == "rear", q = W3(p.legs && p.legs[id] || B.legs[id]), r0 = W3(fr ? add([s * (rear ? 1 : 0.72), B.chest[1] + (rear ? 0.35 : -0.15), B.chest[2] + 0.1], p.dc || off) : add([s * 0.72, B.hip[1] - 0.1, B.hip[2] + 0.05], p.dh || off));
      const sitH = !fr && (p.pose == "sit" || p.pose == "sleep"), R0 = (fr ? 0.66 : 0.84) * sc * mix(bk_, lk, 0.4), R1 = (fr ? 0.5 : 0.56) * sc * lk, R2 = (fr ? 0.46 : 0.45) * sc * mix(1, lk, 0.75), dy = r0[1] - q[1], L2 = Math.hypot(r0[0] - q[0], dy, r0[2] - q[2]), full = (fr ? rear ? 2.5 : 2.35 : 2.25) * sc, bend = Math.sqrt(Math.max(0, full * full - L2 * L2)) * 0.5 + 0.06;
      const kn = sitH ? [s * 1.25 * sc, (p.pose == "sit" ? 1.05 : 0.6) * sc, 0.25 * sc + (p.pose == "sleep" ? -1.6 * sc : 0)] : [(r0[0] + q[0]) / 2 + (rear && fr ? s * 0.25 * sc : 0), (r0[1] + q[1]) / 2 - (rear && fr ? 0.35 * sc : 0), (r0[2] + q[2]) / 2 + (fr ? -1 : 1) * bend * 0.55];
      const a = V(r0), b = V(kn), w = [q[0], q[1] + R2 * (rear && fr ? 0 : 0.92), q[2]], c = V(w), dep = (a[2] + b[2] + c[2]) / 3;
      return { id, fr, s, q, a, b, c, w, R0, R1, R2, dep, far: 0, sitH, rear };
    };
    const drawLeg = (l, behind) => {
      const { a, b, c, R0, R1, R2, fr, q, rear } = l, fill = behind ? farG : body, up = () => {
        g.beginPath();
        fur(g, [[a[0], a[1], R0], [b[0], b[1], R1]], 26, () => 0.045 * sc);
      }, lo = () => {
        g.beginPath();
        fur(g, [[b[0], b[1], R1], [c[0], c[1], R2 * 0.93]], 26, (x, y) => y > c[1] ? 0 : 0.04 * sc);
      };
      const paw = () => {
        const air = rear && fr || p.show == l.id, fw = V([0, 0, 1]), side = V([1, 0, 0]), P0 = c, rx = R2 * 1.16, dir = fw[0];
        if (air) {
          const R = R2 * 1.22, face = fw[2];
          g.beginPath();
          g.arc(P0[0], P0[1], R, 0, 7);
          g.fillStyle = behind ? farG : body;
          for (let i = -2; i <= 2; i++) {
          }
          ink(g, lw * 2);
          g.fill();
          for (let i = -2; i <= 2; i++) {
            const an = -Math.PI / 2 + i * 0.46 + (p.pawA || 0) * D3, x = P0[0] + Math.cos(an) * R * 1.18, y = P0[1] + Math.sin(an) * R * 1.18;
            claw2(x, y, an, R * 0.75);
          }
          for (let i = -2; i <= 2; i++) {
            const an = -Math.PI / 2 + i * 0.46 + (p.pawA || 0) * D3, x = P0[0] + Math.cos(an) * R * 1.02, y = P0[1] + Math.sin(an) * R * 1.02;
            g.beginPath();
            g.arc(x, y, R * 0.29, 0, 7);
            g.fillStyle = col.b;
            g.fill();
            ink(g, lw * 0.8);
            if (face > 0.2) {
              g.beginPath();
              g.arc(x, y + 0.01, R * 0.15, 0, 7);
              g.fillStyle = "#efb0a0";
              g.fill();
            }
          }
          g.beginPath();
          g.arc(P0[0], P0[1], R * 0.8, 0, 7);
          g.fillStyle = behind ? farG : body;
          g.fill();
          if (face > 0.2) {
            g.beginPath();
            g.ellipse(P0[0], P0[1] + R * 0.2, R * 0.5, R * 0.38, 0, 0, 7);
            g.fillStyle = "#efb0a0";
            g.fill();
            ink(g, lw * 0.7, "#8a3f3a");
          }
          return;
        }
        const x0 = c[0] + dir * R2 * 0.42, y0 = -q[1], h2 = R2 * 0.95, w = R2 * mix(1.22, 1.5, Math.abs(dir));
        const sh = () => {
          g.beginPath();
          g.moveTo(x0 - w, y0);
          g.bezierCurveTo(x0 - w * 1.12, y0 - h2 * 0.75, x0 - w * 0.7, y0 - h2 * 1.15, x0, y0 - h2 * 1.18);
          g.bezierCurveTo(x0 + w * 0.7, y0 - h2 * 1.15, x0 + w * 1.12, y0 - h2 * 0.75, x0 + w, y0);
          g.closePath();
        };
        sh();
        ink(g, lw * 2);
        sh();
        g.fillStyle = behind ? col.far : col.leg;
        g.fill();
        const n = 4, T = [];
        for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) / (n - 1) * 2, v = V([u * 0.8, 0, Math.sqrt(1 - u * u * 0.55)]);
          if (v[2] < -0.25) continue;
          T.push([x0 + v[0] * w * 0.82, v]);
        }
        T.sort((a2, b2) => a2[1][2] - b2[1][2]);
        if (fw[2] > -0.35) for (const [x, v] of T) {
          g.beginPath();
          g.ellipse(x, y0 - h2 * 0.36, w * 0.27, h2 * 0.4, 0, 0, 7);
          g.fillStyle = behind ? col.far : col.leg;
          g.fill();
          ink(g, lw * 0.75);
          claw2(x + v[0] * w * 0.12, y0 - h2 * 0.36, Math.PI / 2 - v[0] * 1.05, R2 * (k > 0.5 ? 0.3 : 0.95));
        }
      };
      if (l.sitH && p.pose == "sit") {
        up();
        ink(g, lw * 2);
        up();
        g.fillStyle = body;
        g.fill();
        const face = cy;
        if (face > 0.35) {
          const x = c[0] + l.s * 0.06, y = c[1] - 0.1 * sc, R = R2 * 1.2;
          for (let i = -1.5; i <= 1.5; i++) {
            const an = -Math.PI / 2 + i * 0.45;
            claw2(x + Math.cos(an) * R * 0.95, y + Math.sin(an) * R * 0.95, an, R * (k > 0.5 ? 0.25 : 0.42));
          }
          g.beginPath();
          g.ellipse(x, y, R * 0.95, R * 1.08, 0, 0, 7);
          ink(g, lw * 2);
          g.fillStyle = col.leg;
          g.fill();
          g.beginPath();
          g.ellipse(x, y + R * 0.3, R * 0.52, R * 0.42, 0, 0, 7);
          g.fillStyle = "#efb0a0";
          g.fill();
          ink(g, lw * 0.7, "#7a3340");
          for (let i = -1.5; i <= 1.5; i++) {
            const an = -Math.PI / 2 + i * 0.5;
            g.beginPath();
            g.ellipse(x + Math.cos(an) * R * 0.62, y + Math.sin(an) * R * 0.62, R * 0.17, R * 0.19, 0, 0, 7);
            g.fillStyle = "#efb0a0";
            g.fill();
            ink(g, lw * 0.6, "#7a3340");
          }
        } else paw();
        return;
      }
      if (l.sitH) {
        up();
        ink(g, lw * 2);
        up();
        g.fillStyle = body;
        g.fill();
        paw();
        return;
      }
      paw0();
      function paw0() {
        up();
        ink(g, lw * 2);
        lo();
        ink(g, lw * 2);
        up();
        g.fillStyle = fill;
        g.fill();
        lo();
        g.fill();
        g.save();
        lo();
        g.clip();
        const z = g.createLinearGradient(b[0], b[1], c[0], c[1]);
        z.addColorStop(0.1, "rgba(94,49,29,0)");
        z.addColorStop(1, behind ? col.far : col.leg);
        g.fillStyle = z;
        g.fillRect(-9, -9, 18, 18);
        g.restore();
      }
      paw();
      for (const [k1, dx, l2, h2] of [[0.25, -0.22, 0.34, 0], [0.45, 0.18, 0.3, 1], [0.62, -0.1, 0.34, 0], [0.85, 0.2, 0.3, 0], [1.05, -0.2, 0.28, 1], [1.2, 0.05, 0.3, 0]]) {
        const u = k1 < 1 ? [mix(a[0], b[0], k1), mix(a[1], b[1], k1)] : [mix(b[0], c[0], k1 - 1), mix(b[1], c[1], k1 - 1)];
        lock(u[0] + dx * sc, u[1], dx * 0.4, l2 * sc, l2 * 0.3 * sc, h2 ? Q?.hi || lerpC("#e9ab62", "#ddd3cf", old * 0.7) : Q?.dk || lerpC("#7d3b15", "#6d5c62", old * 0.6), behind ? 0.18 : 0.36);
      }
      if (Q?.spots) {
        g.fillStyle = Q.spots;
        for (let i = 0; i < 9; i++) {
          const k2 = 0.35 + i * 0.17, u = k2 < 1 ? [mix(a[0], b[0], k2), mix(a[1], b[1], k2)] : [mix(b[0], c[0], k2 - 1), mix(b[1], c[1], k2 - 1)];
          if (k2 > 1.75) continue;
          g.beginPath();
          g.arc(u[0] + (i % 3 - 1) * 0.17 * sc, u[1], 0.06 * sc, 0, 7);
          g.fill();
        }
      }
      if (!behind) {
        g.save();
        g.beginPath();
        g.arc(a[0], a[1] - R0 * 0.12, R0 * 1.08, 0, 7);
        g.clip();
        tor();
        g.clip();
        g.fillStyle = body;
        g.fillRect(-9, -9, 18, 18);
        g.restore();
      }
    };
    const fi2 = (c) => {
      ink(g, lw * 2);
      g.fillStyle = c;
      g.fill();
    };
    const claw2 = (x, y, a, l) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.beginPath();
      g.moveTo(-l * 0.1, -l * 0.24);
      g.quadraticCurveTo(l * 0.65, -l * 0.28, l, l * 0.1);
      g.quadraticCurveTo(l * 0.45, l * 0.12, -l * 0.1, l * 0.24);
      g.closePath();
      g.fillStyle = "#f3ecdf";
      g.fill();
      ink(g, lw * 0.75);
      g.restore();
    };
    const Hd = V(hd), nk = [mix(U2[0], Hd[0], 0.45), mix(U2[1], Hd[1], 0.5), 0];
    const tor = () => {
      g.beginPath();
      fur(g, [[H2[0], H2[1], hipR], [C2[0], C2[1], chR], [U2[0], U2[1], huR * sc]], 46, (x, y) => (y < -ch[1] - chR * 0.3 ? 0.05 : 0.1) * sc);
      fur(g, [[mix(C2[0], Hd[0], 0.2), mix(C2[1], Hd[1], 0.35), 1.02 * sc * nk_], [Hd[0], Hd[1] + 0.12, 0.86 * nk_ * mix(1, 1.15, k)]], 30, () => 0.09 * sc);
    };
    const torso = () => {
      tor();
      ink(g, lw * 2);
      tor();
      g.fillStyle = body;
      g.fill();
      g.save();
      tor();
      g.clip();
      g.translate(-0.05 * sc, 0.075 * sc);
      g.globalAlpha = 0.75;
      tor();
      g.restore();
      g.save();
      tor();
      g.clip();
      const s = g.createRadialGradient(C2[0] + 0.5, C2[1] - 0.9, 0.4 * sc, C2[0] + 0.2, C2[1], 4.2 * sc);
      s.addColorStop(0, "rgba(255,210,140,.28)");
      s.addColorStop(0.45, "rgba(120,50,40,0)");
      s.addColorStop(1, "rgba(70,14,70,.42)");
      g.fillStyle = s;
      g.fillRect(-9, -9, 18, 18);
      const sh = new Path2D(), rec = () => {
      };
      g.save();
      g.beginPath();
      g.rect(-9, -9, 18, 18);
      const ox = 0.34 * sc, oy = -0.38 * sc;
      fur(g, [[H2[0] + ox, H2[1] + oy, hipR * 0.97], [C2[0] + ox, C2[1] + oy, chR * 0.97], [U2[0] + ox * 0.6, U2[1] + oy * 0.4, huR * sc]], 30, () => 0.13 * sc);
      g.fillStyle = "rgba(74,18,62,.24)";
      g.fill("evenodd");
      g.restore();
      coat2();
      if (Q?.spots) {
        g.fillStyle = Q.spots;
        const vert = p.pose == "sit" || p.pose == "rear";
        for (let i = 0; i < 9; i++) for (let j = 0; j < 13; j++) {
          const u = (i + j % 2 * 0.5) / 8.5, m = mixP(ch, hip, u * 1.3 - 0.18), R = mix(chR, hipR, u), a = (j / 13 * 360 + i * 9 + nz(i * 5 + j, 2) * 14) * D3, q = vert ? [m[0] + Math.sin(a) * R, m[1], m[2] + Math.cos(a) * R] : [m[0] + Math.sin(a) * R, m[1] + Math.cos(a) * R, m[2]], n = V(vert ? [Math.sin(a), 0, Math.cos(a)] : [Math.sin(a), Math.cos(a), 0])[2];
          if (n < 0.08 || !vert && Math.cos(a) < -0.5) continue;
          const v = V(q);
          g.beginPath();
          g.ellipse(v[0], v[1], 0.095 * (0.35 + 0.65 * n), 0.085, 0.4, 0, 7);
          g.fill();
        }
      }
      if (Q?.back) {
        const a = V([ch[0], ch[1] + chR * 0.9, ch[2] + 0.3]), b = V([hip[0], hip[1] + hipR * 0.9, hip[2] - 0.6]);
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.lineCap = "round";
        g.strokeStyle = Q.back;
        g.lineWidth = 0.62 * sc;
        g.stroke();
      }
      if (Q?.stripes) {
        g.fillStyle = Q.stripes;
        for (let i = 0; i < 8; i++) for (const sd of [-1, 1]) {
          const u = i / 7, m = mixP(ch, hip, u * 1.15 - 0.05), R = mix(chR, hipR, u) * 1.02, vert = p.pose == "sit", P = (a) => vert ? V([m[0] + Math.sin(a) * R, m[1], m[2] + Math.cos(a) * R]) : V([m[0] + Math.sin(a) * R, m[1] + Math.cos(a) * R, m[2]]), a0 = sd * (i % 2 ? 0.15 : 0.5), a1 = sd * (1.35 + 0.3 * (i % 3) / 2), A = P(a0), M_ = P((a0 + a1) / 2), E_ = P(a1);
          const nz_ = vert ? V([Math.sin(a1 * 0.6), 0, Math.cos(a1 * 0.6)])[2] : V([Math.sin((a0 + a1) / 2), 0, 0])[2];
          if (nz_ < -0.05 && !vert) continue;
          const w = 0.13;
          g.beginPath();
          g.moveTo(A[0], A[1]);
          g.quadraticCurveTo(M_[0] + w, M_[1] - w * 0.5, E_[0], E_[1]);
          g.quadraticCurveTo(M_[0] - w, M_[1] + w * 0.6, A[0], A[1]);
          g.fill();
        }
      }
      if (cy > 0.1) {
        const c = V([ch[0], ch[1] + 0.1 * sc, ch[2] + chR * 0.8]);
        g.globalAlpha = cl(cy * 1.2);
        g.beginPath();
        fur(g, [[c[0], c[1], 0.62 * sc * cl(cy + 0.2)], [c[0], c[1] + 0.75 * sc, 0.4 * sc * cl(cy + 0.2)]], 22, () => 0.08 * sc);
        g.fillStyle = Q?.chest || lerpC("#d99a57", "#c9bdb9", old * 0.7);
        g.fill();
        g.globalAlpha = 1;
      }
      g.restore();
    };
    const lock = (x, y, a, l, w, c, al) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.beginPath();
      g.moveTo(-w, -l * 0.12);
      g.quadraticCurveTo(-w * 0.75, l * 0.55, w * 0.25, l);
      g.quadraticCurveTo(w * 0.25, l * 0.4, w * 0.9, -l * 0.1);
      g.quadraticCurveTo(w * 0.35, l * 0.22, 0, l * 0.12);
      g.quadraticCurveTo(-w * 0.4, l * 0.2, -w, -l * 0.12);
      g.closePath();
      g.globalAlpha = al;
      g.fillStyle = c;
      g.fill();
      g.globalAlpha = 1;
      g.restore();
    };
    const coat2 = () => {
      const dk = Q?.dk || lerpC("#8a4519", "#6d5c62", old * 0.6), lt = Q?.hi || lerpC("#e9ab62", "#ddd3cf", old * 0.7), vert = p.pose == "sit" || p.pose == "rear";
      for (let row = 0; row < 6; row++) for (let j = 0; j < 22; j++) {
        const u = (row + 0.5 + j % 2 * 0.32) / 6, m = mixP(ch, hip, u * 1.08 - 0.06), R = mix(chR, hipR, u), th = (j / 22 * 360 + row * 7) * D3;
        let P0, N0;
        if (vert) {
          N0 = [Math.sin(th), 0, Math.cos(th)];
          P0 = [m[0] + N0[0] * R * 0.96, m[1], m[2] + N0[2] * R * 0.96];
        } else {
          N0 = [Math.sin(th), Math.cos(th), 0];
          P0 = [m[0] + N0[0] * R * 0.96, m[1] + N0[1] * R * 0.96, m[2]];
        }
        const n = V(N0), v = V(P0);
        if (n[2] < 0.12) continue;
        const h2 = (j * 37 + row * 53) % 17 / 17;
        if (h2 < 0.28) continue;
        const bk = V([0, 0, -1]), ang = vert ? -n[0] * 0.35 : Math.atan2(-bk[0] * 0.8, 1) * 0.9, l = (0.24 + 0.16 * h2) * sc, al = cl((n[2] - 0.12) * 2.2);
        lock(v[0], v[1], ang, l, l * 0.3, h2 > 0.72 ? lt : dk, (h2 > 0.72 ? 0.42 : 0.34) * al);
      }
    };
    const mixP = (a, b, k2) => a.map((v, i) => mix(v, b[i], k2));
    const tail = () => {
      if (Q) {
        const b = V([0, hip[1] + hipR * 0.35, hip[2] - hipR * 0.85]), wv = Math.sin(t * (p.wag ? 14 : 2.1) + 1) * (p.wag ? 0.5 : 0.16), low = p.tailLow ? 1 : 0, P1 = V([wv * 0.6, hip[1] + hipR * (low ? 0 : 0.5), hip[2] - hipR * 1 - (low ? 0.5 : 1.1)]), P2 = V([wv * 1.6, Math.max(0.25, hip[1] + (low ? -1.35 : Q.tail == "curl" ? 1.5 : 0.55)), hip[2] - hipR - (low ? 0.35 : Q.tail == "curl" ? 0.5 : 1.9)]), w = { bush: 0.3, long: 0.17, tuft: 0.13, curl: 0.2, pom: 0.1, skunk: 0.42 }[Q.tail], cv = (c, W) => {
          g.beginPath();
          g.moveTo(b[0], b[1]);
          g.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]);
          g.lineCap = "round";
          g.strokeStyle = c;
          g.lineWidth = W;
          g.stroke();
        };
        cv(I, w * 2 + lw * 2);
        cv(Q.a, w * 2);
        if (Q.tail == "bush") {
          g.beginPath();
          g.arc(P2[0], P2[1], w * 0.8, 0, 7);
          g.fillStyle = Q.chest;
          g.fill();
        }
        if (Q.tail == "skunk") {
          g.beginPath();
          fur(g, [[P1[0], P1[1], 0.55], [P2[0], P2[1] - 0.3, 0.78]], 30, () => 0.16);
          fi2(Q.a);
          g.beginPath();
          fur(g, [[P1[0], P1[1] + 0.05, 0.22], [P2[0], P2[1] - 0.35, 0.42]], 20, () => 0.12);
          g.fillStyle = "#fff";
          g.fill();
        }
        if (Q.stripes || Q.spots) {
          g.setLineDash(Q.spots ? [0.1, 0.26] : [0.13, 0.24]);
          g.lineCap = "butt";
          g.save();
          g.globalCompositeOperation = "source-atop";
          cv(Q.stripes || Q.spots, w * (Q.spots ? 1.2 : 1.7));
          g.restore();
          g.setLineDash([]);
          g.lineCap = "round";
        }
        if (Q.tail == "tuft" || Q.tail == "pom") {
          g.beginPath();
          fur(g, [[P2[0], P2[1], Q.tail == "pom" ? 0.36 : 0.27]], 14, () => 0.08);
          fi2(Q.tail == "pom" ? Q.puff : Q.mane[0]);
        }
        return;
      }
      const v = V([0, hip[1] + hipR * 0.42, hip[2] - hipR * 0.95]);
      g.beginPath();
      fur(g, [[v[0], v[1], 0.3 * sc]], 14, () => 0.09 * sc);
      ink(g, lw * 2);
      g.fillStyle = farG;
      g.fill();
    };
    const ring = (front) => {
      if (p.tag === 0 || Q && !p.tag) return;
      const n0 = mixP(hump, hd, 0.62), c = [n0[0], n0[1] - (p.pose == "sit" || p.pose == "rear" ? 0.4 : 0.2) * k - (p.pose == "sit" || p.pose == "rear" ? 0.42 : 0.55) * sc, n0[2] + (p.pose == "sit" || p.pose == "rear" ? 0.1 : 0.05) * sc], tl = p.pose == "sit" || p.pose == "rear" ? 18 * D3 : 58 * D3, rr = (p.pose == "sit" || p.pose == "rear" ? 1.12 : 1.1) * mix(sc, 0.82, k * 0.6), P = [];
      for (let a = 0; a <= 360; a += 8) {
        const x = Math.sin(a * D3) * rr, z = Math.cos(a * D3) * rr;
        P.push(V([c[0] + x, c[1] - z * Math.sin(tl) * 1, c[2] + z * Math.cos(tl)]));
      }
      const c0 = V(c)[2], seg = [];
      let cur = [];
      const N = P.length - 1;
      let st = 0;
      for (let i = 0; i < N; i++) if (P[i][2] >= c0 != P[(i + N - 1) % N][2] >= c0 && P[i][2] >= c0) st = i;
      for (let j = 0; j <= N; j++) {
        const q = P[(st + j) % N];
        if (q[2] >= c0 == front) cur.push(q);
        else if (cur.length) {
          seg.push(cur);
          cur = [];
        }
      }
      if (cur.length) seg.push(cur);
      g.save();
      tor();
      g.lineWidth = 0;
      g.clip();
      for (const s of seg) if (s.length > 2) {
        const W = 0.3 * mix(sc, 0.85, k * 0.5);
        g.lineCap = "butt";
        g.beginPath();
        spl(g, s);
        ink(g, W + lw * 2);
        g.beginPath();
        spl(g, s);
        ink(g, W, "#e0202c");
        g.beginPath();
        spl(g, s.map((q) => [q[0], q[1] - W * 0.24]));
        ink(g, W * 0.2, "#ff7a6e");
        g.lineCap = "round";
      }
      g.restore();
      if (front) {
        const v = P[0];
        if (v[2] >= c0 - 0.15 * rr) bone(v[0], v[1] + 0.12, cl(Math.abs(cy) * 1.1 + 0.12, 0.35, 1));
      }
    };
    const bone = (x, y, wx) => {
      const s = (p.tagS || 0.62) * mix(1, 0.8, k), sw = (p.sw || 0) + nz(t * 1.3, 5) * 0.05;
      g.save();
      g.translate(x, y);
      g.rotate(sw);
      g.beginPath();
      g.arc(0, 0.06 * s, 0.13 * s, 0, 7);
      ink(g, lw * 2.3);
      ink(g, lw * 0.9, "#cfc8dc");
      g.translate(0, 0.55 * s);
      g.scale(s * wx, s);
      const b = () => {
        g.beginPath();
        g.moveTo(-0.62, -0.27);
        g.bezierCurveTo(-0.7, -0.62, -1.2, -0.5, -1.06, -0.1);
        g.bezierCurveTo(-1.32, 0.12, -1.02, 0.62, -0.64, 0.32);
        g.quadraticCurveTo(0, 0.24, 0.64, 0.32);
        g.bezierCurveTo(1.02, 0.62, 1.32, 0.12, 1.06, -0.1);
        g.bezierCurveTo(1.2, -0.5, 0.7, -0.62, 0.62, -0.27);
        g.quadraticCurveTo(0, -0.2, -0.62, -0.27);
        g.closePath();
      };
      b();
      const z = g.createLinearGradient(0, -0.5, 0, 0.5);
      z.addColorStop(0, "#ffe871");
      z.addColorStop(1, "#f5ab17");
      g.fillStyle = z;
      g.fill();
      ink(g, lw / s * 1.05);
      g.fillStyle = I;
      g.font = "900 .52px Arial Black, DejaVu Sans, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.save();
      g.scale(0.01, 0.01);
      g.font = '900 50px "DejaVu Sans",Arial';
      if (p.tag !== "") g.fillText(p.tag || "DOG", 0, 5, 150);
      g.restore();
      g.restore();
    };
    const headD2 = () => {
      const y0 = (f.yaw ?? p.yaw ?? 0) * D3, pt = (f.pitch || 0) * D3, cY = Math.cos(y0), sY = Math.sin(y0), cp = Math.cos(pt), sp = Math.sin(pt);
      g.save();
      g.translate(Hd[0] + (f.dx || 0), Hd[1] + (f.dy || 0));
      g.rotate((f.tilt || 0) * D3);
      g.scale(hs * (p.cub ? 1 : 1), hs);
      if (k) g.scale(0.9, 0.9);
      const R = (X, Y, Z) => {
        const y = Y * cp + Z * sp, z2 = Z * cp - Y * sp;
        return [X * cY + z2 * sY, -y, z2 * cY - X * sY];
      }, sph = (lo2, la, r = 1) => R(r * Math.cos(la * D3) * Math.sin(lo2 * D3), r * Math.sin(la * D3), r * Math.cos(la * D3) * Math.cos(lo2 * D3));
      const op = f.open || 0, oo = cl(op * 1.6), ez = f.ear || 0, mz = mix(1, 0.78, k) * (Q?.mz || 1);
      const ears = (front) => {
        for (const s of sY > 0 ? [1, -1] : [-1, 1]) {
          const e = R(s * 0.74, 0.76 - ez * 0.12, -0.12), nrm = R(s * 0.25, 0.1, 0.95), fr = nrm[2];
          if (front != e[2] > 0.1) continue;
          if (Q && Q.ear != "rd") {
            ear2(R, s, front, ez);
            continue;
          }
          g.beginPath();
          g.arc(e[0], e[1], 0.37 * mix(1, 1.12, k), 0, 7);
          ink(g, lw * 2);
          const z2 = g.createLinearGradient(0, e[1] - 0.4, 0, e[1] + 0.4);
          z2.addColorStop(0, col.h);
          z2.addColorStop(1, col.a);
          g.fillStyle = z2;
          g.fill();
          if (fr > 0.1) {
            const w = cl(fr * 1.15, 0.2, 1);
            g.beginPath();
            g.ellipse(e[0] + nrm[0] * 0.1, e[1] + 0.05, 0.22 * w, 0.23, 0, 0, 7);
            g.fillStyle = "#8a4a3a";
            g.fill();
            g.beginPath();
            g.ellipse(e[0] + nrm[0] * 0.12, e[1] + 0.11, 0.14 * w, 0.15, 0, 0, 7);
            g.fillStyle = "#d58d84";
            g.fill();
            for (const q of [-0.1, 0, 0.1]) lock(e[0] + nrm[0] * 0.1 + q * w, e[1] + 0.3, Math.PI + q * 2.2, 0.24, 0.06, col.h, 0.95);
          }
        }
      };
      const ear2 = (R2, s, front, ez2) => {
        const e = R2(s * 0.6, 0.68, -0.05), ec = Q.earc || Q.a;
        if (Q.ear == "pt") {
          const tp = ez2 > 0.3 ? R2(s * 1.15, 0.92 - ez2 * 0.35, -0.35 - ez2 * 0.3) : R2(s * 0.82, 1.62, -0.05), a = R2(s * 0.24, 0.9, 0.12), b = R2(s * 0.92, 0.42, 0);
          g.beginPath();
          g.moveTo(a[0], a[1]);
          g.quadraticCurveTo(mix(a[0], tp[0], 0.6), mix(a[1], tp[1], 0.4) - 0.08, tp[0], tp[1]);
          g.quadraticCurveTo(mix(b[0], tp[0], 0.5) + s * 0.05, mix(b[1], tp[1], 0.5), b[0], b[1]);
          g.closePath();
          fi2(ec);
          if (R2(0, 0, 1)[2] > 0.1) {
            g.beginPath();
            g.moveTo(mix(a[0], tp[0], 0.25) + s * 0.08, mix(a[1], tp[1], 0.2));
            g.lineTo(mix(e[0], tp[0], 0.78), mix(e[1], tp[1], 0.78));
            g.lineTo(mix(b[0], tp[0], 0.2) - s * 0.06, mix(b[1], tp[1], 0.2));
            g.closePath();
            g.fillStyle = Q.dk;
            g.globalAlpha = 0.6;
            g.fill();
            g.globalAlpha = 1;
          }
        } else if (Q.ear == "fl") {
          const a = R2(s * 0.62, 0.78, 0.05), b = R2(s * 1.08, -0.1, 0.1), w = nz(t * 2, s + 4) * 0.05;
          g.beginPath();
          g.moveTo(a[0] - s * 0.18, a[1] - 0.1);
          g.bezierCurveTo(a[0] + s * 0.3, a[1] - 0.3, b[0] + s * 0.24 + w, b[1] - 0.3, b[0] + w, b[1] + 0.25);
          g.bezierCurveTo(b[0] - s * 0.25, b[1] + 0.3, a[0] - s * 0.05, a[1] + 0.45, a[0] - s * 0.18, a[1] - 0.1);
          g.closePath();
          fi2(Q.earc || Q.dk);
        } else {
          const b = R2(s * 0.98, 0.05, 0.05);
          g.beginPath();
          fur(g, [[b[0], b[1], 0.36], [b[0], b[1] + 0.35, 0.34]], 16, () => 0.07);
          fi2(Q.puff);
        }
      };
      if (Q?.mane) {
        const c = R(0, -0.05, -0.3);
        for (const [r, i, am] of [[1.62, 0, 0.2], [1.42, 2, 0.16]]) {
          g.beginPath();
          fur(g, [[c[0], c[1] + 0.16, r]], 24 - i, () => am);
          if (!i) fi2(Q.mane[1]);
          else {
            g.fillStyle = Q.mane[0];
            g.fill();
          }
        }
      }
      if (Q) {
        g.scale(Q.head, Q.head);
      }
      ears(false);
      if (!Q || Q.ear != "fl") ears(true);
      const ck = [R(-0.42, -0.28, 0.12), R(0.42, -0.28, 0.12)], sk = () => {
        g.beginPath();
        fur(g, [[0, 0, 1], [ck[0][0], ck[0][1], 0.69], [ck[1][0], ck[1][1], 0.69]], 34, (x, y) => y < -0.45 ? 0.035 : y < -0.1 ? 0.06 : 0.088);
      };
      sk();
      ink(g, lw * 2);
      sk();
      let z = g.createLinearGradient(0, -1.05, 0, 1.05);
      z.addColorStop(0, col.h);
      z.addColorStop(0.5, col.a);
      z.addColorStop(1, Q?.low || lerpC("#8e4d20", "#75656c", old * 0.5));
      g.fillStyle = z;
      g.fill();
      g.save();
      sk();
      g.clip();
      const mk2 = R(0, -0.02, 0.42);
      g.beginPath();
      g.rect(-3, -3, 6, 6);
      fur(g, [[mk2[0] * 0.8, mk2[1] - 0.06, 0.83], [mk2[0] * 0.95 + (ck[0][0] - mk2[0]) * 0.55, ck[0][1] * 0.62, 0.6], [mk2[0] * 0.95 + (ck[1][0] - mk2[0]) * 0.55, ck[1][1] * 0.62, 0.6]], 26, (x, y) => y < -0.5 ? 0.05 : 0.13);
      g.fillStyle = Q?.mask || lerpC("#8d4a1c", "#6d5c62", old * 0.6);
      g.globalAlpha = 0.5;
      g.fill("evenodd");
      g.globalAlpha = 1;
      g.beginPath();
      g.rect(-3, -3, 6, 6);
      fur(g, [[0.2, -0.1, 1], [ck[0][0] + 0.2, ck[0][1] - 0.12, 0.72], [ck[1][0] + 0.2, ck[1][1] - 0.12, 0.72]], 26, () => 0.09);
      g.fillStyle = "rgba(74,18,62,.24)";
      g.fill("evenodd");
      for (const [lo2, la, l, h2] of [[-14, 66, 0.26, 1], [4, 70, 0.3, 1], [20, 64, 0.25, 0], [-34, 52, 0.2, 0], [38, 54, 0.21, 1], [-62, -6, 0.3, 0], [62, -6, 0.3, 0], [-54, -30, 0.34, 1], [54, -30, 0.34, 1], [-74, 18, 0.24, 1], [74, 18, 0.24, 0], [-44, -44, 0.28, 0], [44, -44, 0.28, 0], [-84, -20, 0.3, 0], [84, -20, 0.3, 1], [-6, 48, 0.16, 0], [9, 50, 0.15, 0]]) {
        const v = sph(lo2, la);
        if (v[2] < 0.12) continue;
        lock(v[0], v[1] - 0.04, la > 40 ? -v[0] * 0.5 : -v[0] * 0.55, l, l * 0.3, h2 ? Q?.hi || lerpC("#eeb36c", "#ddd3cf", old * 0.7) : Q?.dk || lerpC("#7d3b15", "#6d5c62", old * 0.6), (h2 ? 0.55 : 0.5) * cl(v[2] * 3));
      }
      {
        const a = sph(0, 38), b = R(0, 0.02, 1.02 * mz);
        if (a[2] > 0.2) {
          const w = 0.2 * cl(a[2] * 1.2);
          g.beginPath();
          g.moveTo(b[0] - 0.3, b[1] + 0.1);
          g.quadraticCurveTo(b[0] - 0.17, mix(a[1], b[1], 0.5), a[0] - w * 0.6, a[1]);
          g.lineTo(a[0] - w * 0.15, a[1] + 0.09);
          g.lineTo(a[0] + w * 0.05, a[1] - 0.05);
          g.lineTo(a[0] + w * 0.25, a[1] + 0.08);
          g.lineTo(a[0] + w * 0.6, a[1] + 0);
          g.quadraticCurveTo(b[0] + 0.17, mix(a[1], b[1], 0.5), b[0] + 0.3, b[1] + 0.1);
          g.closePath();
          g.fillStyle = Q?.chest || lerpC("#e2a763", "#d6cbc8", old * 0.8);
          g.globalAlpha = 0.8;
          g.fill();
          g.globalAlpha = 1;
        }
      }
      g.restore();
      if (Q?.spots) {
        g.fillStyle = Q.spots;
        for (const [lo2, la] of [[0, 70], [-18, 58], [18, 58], [-34, 66], [34, 66], [0, 48], [-52, 48], [52, 48], [-62, 18], [62, 18], [-72, -4], [72, -4], [-60, -22], [60, -22]]) {
          const v = sph(lo2, la);
          if (v[2] < 0.1) continue;
          g.beginPath();
          g.ellipse(v[0], v[1], 0.06 * cl(v[2] + 0.2), 0.055, 0, 0, 7);
          g.fill();
        }
        if (Q.tear) for (const s of [-1, 1]) {
          const P = [sph(s * 15, 6), sph(s * 17, -10), sph(s * 26, -30)];
          if (P[1][2] < 0.2) continue;
          g.beginPath();
          g.moveTo(P[0][0], P[0][1]);
          g.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]);
          ink(g, 0.085, Q.spots);
        }
      }
      if (Q?.back) {
        const a = sph(0, 85), b = sph(0, 30);
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        ink(g, 0.2, "#fff");
      }
      if (Q?.stripes) {
        g.fillStyle = Q.stripes;
        for (const [lo2, la, lo22, la2, w] of [[0, 72, 0, 44, 0.1], [-16, 66, -13, 42, 0.08], [16, 66, 13, 42, 0.08], [-74, 24, -44, 14, 0.08], [74, 24, 44, 14, 0.08], [-76, -2, -48, -6, 0.08], [76, -2, 48, -6, 0.08], [-70, -28, -46, -24, 0.07], [70, -28, 46, -24, 0.07]]) {
          const a = sph(lo2, la), b = sph(lo22, la2);
          if (a[2] < -0.1 || b[2] < 0.05) continue;
          const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n2 = [-dy / l * w, dx / l * w];
          g.beginPath();
          g.moveTo(a[0] + n2[0], a[1] + n2[1]);
          g.quadraticCurveTo((a[0] + b[0]) / 2 + n2[0] * 0.8, (a[1] + b[1]) / 2 + n2[1] * 0.8, b[0], b[1]);
          g.quadraticCurveTo((a[0] + b[0]) / 2 - n2[0] * 0.8, (a[1] + b[1]) / 2 - n2[1] * 0.8, a[0] - n2[0], a[1] - n2[1]);
          g.closePath();
          g.fill();
        }
      }
      if (Q?.ear == "puff") {
        const e = R(0, 1.02, -0.05);
        g.beginPath();
        fur(g, [[e[0], e[1], 0.55]], 18, () => 0.09);
        fi2(Q.puff);
      }
      for (const s of [-1, 1]) {
        const e = sph(s * mix(25, 27, k), mix(14, 4, k) + oo * mix(5 + rage * 5, 3, k), 1);
        if (e[2] < 0.3) continue;
        const wx = cl(e[2] * 1.15, 0.2, 1);
        g.save();
        g.translate(e[0], e[1]);
        if (rage) {
          g.scale(wx, 1);
          const gl = g.createRadialGradient(0, 0, 0.02, 0, 0, 0.55);
          gl.addColorStop(0, `rgba(255,60,30,${0.8 * rage})`);
          gl.addColorStop(1, "rgba(255,40,20,0)");
          g.fillStyle = gl;
          g.beginPath();
          g.arc(0, 0, 0.55, 0, 7);
          g.fill();
          g.scale(1.15, 1.15);
          g.beginPath();
          g.moveTo(-s * 0.25, -0.03 + 0);
          g.quadraticCurveTo(-s * 0.02, -0.02, s * 0.22, -0.17);
          g.quadraticCurveTo(s * 0.2, 0.13, -s * 0.02, 0.13);
          g.quadraticCurveTo(-s * 0.18, 0.12, -s * 0.25, -0.03);
          g.closePath();
          g.fillStyle = "#ff2a1c";
          g.fill();
          ink(g, lw * 0.8);
          g.beginPath();
          g.arc(-s * 0.02, 0.03, 0.055, 0, 7);
          g.fillStyle = "#fff3c8";
          g.fill();
        } else {
          const q = mix(0.66, 0.98, k);
          g.scale(wx * q, q);
          g.save();
          g.beginPath();
          g.ellipse(0, 0, 0.27, 0.36, 0, 0, 7);
          g.fillStyle = "rgba(255,226,170,.28)";
          g.fill();
          g.restore();
          eye(g, f, f.lid ?? 0.3, Q?.one && s > 0 ? 0.1 : 1 - (f.blink || 0), f.look?.[0] || 0, f.look?.[1] || 0, s);
        }
        g.restore();
        const b = sph(s * mix(25, 26, k), mix(33, 32, k) + oo * (4 + rage * 5) + (f.brow?.[s < 0 ? 0 : 1] || 0) * 9 - rage * 9, 1.02);
        if (b[2] > 0.25) {
          g.save();
          g.translate(b[0], b[1]);
          g.scale(wx, 1);
          g.rotate(s * ((f.browA?.[s < 0 ? 0 : 1] || 0) * 0.7 - (rage ? 0.52 : 0)));
          g.beginPath();
          g.moveTo(-0.2, 0.03);
          g.quadraticCurveTo(-0.05, -0.12, 0.2, -0.02);
          g.quadraticCurveTo(0.05, 0.02, -0.2, 0.03);
          g.closePath();
          g.fillStyle = "#4a2222";
          g.fill();
          ink(g, lw * 0.8, "#4a2222");
          g.restore();
        }
      }
      const away = R(0, -0.1, 1)[2] < -0.05;
      if (away) {
        g.save();
        g.beginPath();
        g.rect(-4, -4, 8, 8);
        g.ellipse(0, 0.14, 1.08, 1.08, 0, 0, 7);
        g.clip("evenodd");
      }
      const MUP = [R(-0.27 * mz, -0.3 + 0.27 * oo, 0.62 * mz), R(0.27 * mz, -0.3 + 0.27 * oo, 0.62 * mz), R(0, -0.16 + 0.14 * oo, 0.98 * mz), R(0, -0.28 + 0.24 * oo, 1.02 * mz)], MU = () => [[MUP[0][0], MUP[0][1], mix(0.36, 0.29, oo) * mz], [MUP[1][0], MUP[1][1], mix(0.36, 0.29, oo) * mz], [MUP[2][0], MUP[2][1], 0.25 * mz], [MUP[3][0], MUP[3][1], mix(0.29, 0.25, oo) * mz]];
      const JA = op * 58 * D3, lip = (low, rx, rz, y, j = 0) => {
        const o2 = [];
        for (let a = -88; a <= 88; a += 11) {
          let X = rx * Math.sin(a * D3), Z = 0.42 * mz + rz * Math.cos(a * D3), Y = y;
          if (low) {
            const hz = 0.3, dz = Z - hz, hy = -0.36;
            const yy = Y - hy;
            Y = hy + yy * Math.cos(JA) - dz * Math.sin(JA);
            Z = hz + dz * (0.45 + 0.55 * Math.cos(JA)) + yy * Math.sin(JA) * -0.3;
          }
          o2.push(R(X * mz, Y, Z));
        }
        return o2;
      };
      const up = lip(0, mix(0.42, 0.5, oo), 0.84, -0.44 + 0.24 * oo), lo = lip(1, mix(0.41, 0.45, oo), 0.8, -0.5 - 0.04 * oo);
      if (op > 0.05) {
        const jw = lip(1, 0.44, 0.76, -0.66), c = jw.filter((_, i) => i % 2 == 0).map((q) => [q[0], q[1], 0.17 * mz]);
        const J = () => {
          g.beginPath();
          fur(g, [...MU().map((q) => [q[0], q[1], q[2]]), ...c], 30, (x, y) => y > c[4][1] ? 0.05 : 0);
        };
        J();
        ink(g, lw * 1.8);
        J();
        {
          const q = g.createLinearGradient(0, -0.1, 0, lo[8][1] + 0.2);
          q.addColorStop(0, Q?.m1 || lerpC("#e8bd84", "#e4dcd8", old * 0.8));
          q.addColorStop(1, Q?.m2 || lerpC("#c4874a", "#b8a9a8", old * 0.6));
          g.fillStyle = q;
        }
        g.fill();
        const mo = () => {
          g.beginPath();
          spl(g, up);
          g.lineTo(...lo[lo.length - 1]);
          spl(g, lo.slice().reverse(), 0);
          g.closePath();
        };
        mo();
        ink(g, lw * 1.5);
        mo();
        {
          const q = g.createLinearGradient(0, up[8][1], 0, lo[8][1]);
          q.addColorStop(0, "#2c0217");
          q.addColorStop(1, "#7d0f2e");
          g.fillStyle = q;
        }
        g.fill();
        g.save();
        mo();
        g.clip();
        g.beginPath();
        spl(g, up);
        ink(g, 0.13, "#c93a55");
        g.beginPath();
        spl(g, lo);
        ink(g, 0.1, "#c93a55");
        const m = lo[8], bk = lip(1, 0.3, 0.2, -0.45)[8];
        g.beginPath();
        g.moveTo(mix(bk[0], m[0], 0) - 0.2, mix(bk[1], m[1], 0.2));
        g.bezierCurveTo(m[0] - 0.34, m[1] - 0.22 * op, m[0] - 0.26, m[1] + 0.02, m[0], m[1] + 0);
        g.bezierCurveTo(m[0] + 0.26, m[1] + 0.02, m[0] + 0.34, m[1] - 0.22 * op, mix(bk[0], m[0], 0) + 0.2, mix(bk[1], m[1], 0.2));
        g.closePath();
        g.fillStyle = "#f2596f";
        g.fill();
        ink(g, lw * 0.7, "#8d1230");
        g.beginPath();
        g.moveTo(mix(bk[0], m[0], 0.35), mix(bk[1], m[1], 0.45));
        g.lineTo(mix(bk[0], m[0], 0.8), mix(bk[1], m[1], 0.82));
        ink(g, lw * 0.6, "#b72a49");
        g.restore();
        const tooth = (q, d, w, h2) => {
          g.beginPath();
          g.moveTo(q[0] - w, q[1]);
          g.quadraticCurveTo(q[0] - w * 0.5, q[1] + d * h2 * 0.7, q[0] + w * 0.1, q[1] + d * h2);
          g.quadraticCurveTo(q[0] + w * 0.8, q[1] + d * h2 * 0.5, q[0] + w, q[1]);
          g.closePath();
          g.fillStyle = "#fffaf0";
          g.fill();
          ink(g, lw * 0.6);
        };
        const T = cl(op * 2, 0.3, 1) * mix(1, 0.45, k);
        for (const i of [5, 7, 8, 9, 11]) {
          const q = lo[i];
          if (q[2] > 0.15) tooth(q, -1, i == 5 || i == 11 ? 0.09 : 0.055, (i == 5 || i == 11 ? 0.33 : 0.11) * T);
        }
        for (const i of [4, 6, 7, 8, 9, 10, 12]) {
          const q = up[i];
          if (q[2] > 0.42 && (k < 0.5 || i != 4 && i != 12)) tooth([q[0], q[1] - 0.03], 1, i == 4 || i == 12 ? 0.1 : 0.06, (i == 4 || i == 12 ? 0.42 + 0.1 * rage : 0.15) * T);
        }
      }
      const mu = MUP, M = () => {
        g.beginPath();
        fur(g, [[mu[0][0], mu[0][1], mix(0.36, 0.29, oo) * mz], [mu[1][0], mu[1][1], mix(0.36, 0.29, oo) * mz], [mu[2][0], mu[2][1], 0.25 * mz], [mu[3][0], mu[3][1], mix(0.29, 0.25, oo) * mz]], 24, (x, y) => y > 0.3 && op < 0.05 ? 0.03 : 0);
      };
      if (op > 0.05) {
        g.save();
        g.beginPath();
        g.rect(-2, mu[0][1] + 0.02, 4, 3);
        g.clip();
        M();
        ink(g, lw * 1.5);
        g.restore();
      } else {
        M();
        ink(g, lw * 1.7);
      }
      M();
      z = g.createLinearGradient(0, -0.1, 0, 0.7);
      z.addColorStop(0, Q?.m1 || lerpC("#f0cb95", "#f2ecea", old));
      z.addColorStop(1, Q?.m2 || lerpC("#cf955a", "#bdb0b4", old * 0.8));
      g.fillStyle = z;
      g.fill();
      g.save();
      M();
      g.clip();
      {
        const h2 = R(0, -0.02, 1 * mz);
        const q = g.createRadialGradient(h2[0] + 0.1, h2[1] - 0.02, 0.02, h2[0], h2[1] + 0.1, 0.62);
        q.addColorStop(0, "rgba(255,246,222,.75)");
        q.addColorStop(0.5, "rgba(255,240,210,.12)");
        q.addColorStop(1, "rgba(120,50,60,.3)");
        g.fillStyle = q;
        g.fillRect(-2, -2, 4, 4);
      }
      for (const s of [-1, 1]) for (const [a, b] of [[0.2, -0.24], [0.29, -0.17], [0.3, -0.3]]) {
        const v = R(s * a * mz, b * mz - 0.06 + 0.26 * oo, 1.05 * mz - a * 0.35);
        if (v[2] < 0.35) continue;
        g.beginPath();
        g.arc(v[0], v[1], 0.022, 0, 7);
        g.fillStyle = "#8a4f35";
        g.fill();
      }
      g.restore();
      if (rage) for (const s of [-1, 1]) {
        for (const j of [0, 1]) {
          const a = R(s * (0.17 + 0.1 * j), 0.17 - 0.08 * j, 0.95), b = R(s * (0.36 + 0.06 * j), 0.1 - 0.11 * j, 0.75);
          if (a[2] < 0.1 || b[2] < 0.1) continue;
          g.beginPath();
          g.moveTo(a[0], a[1]);
          g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.05, b[0], b[1]);
          ink(g, lw * 0.75, "#8a4a2c");
        }
      }
      const n = R(0, -0.03 + 0.13 * oo, 1.17 * mz), nw = cl(Math.hypot(n[2], 0.55), 0.5, 1);
      if (n[2] > -0.05) {
        if (op <= 0.05) {
          const a = R(0, -0.22, 1.24 * mz), b = R(0, -0.42, 1.16 * mz), l = R(-0.27, -0.47 + (f.happy || f.smile ? 0.06 : 0), 0.95 * mz), r = R(0.27, -0.47 + (f.happy || f.smile ? 0.06 : 0), 0.95 * mz);
          g.beginPath();
          g.moveTo(a[0], a[1]);
          g.lineTo(b[0], b[1]);
          if (l[2] > 0.1) {
            g.moveTo(b[0], b[1]);
            g.quadraticCurveTo(mix(b[0], l[0], 0.6), b[1] + 0.12, l[0], l[1]);
          }
          if (r[2] > 0.1) {
            g.moveTo(b[0], b[1]);
            g.quadraticCurveTo(mix(b[0], r[0], 0.6), b[1] + 0.12, r[0], r[1]);
          }
          ink(g, lw * 1.05);
        }
        g.save();
        g.translate(n[0], n[1]);
        g.scale(nw * mix(1, 0.86, k), mix(1, 0.86, k));
        g.beginPath();
        g.moveTo(-0.25, -0.1);
        g.bezierCurveTo(-0.2, -0.2, 0.2, -0.2, 0.25, -0.1);
        g.bezierCurveTo(0.28, 0.05, 0.1, 0.17, 0, 0.18);
        g.bezierCurveTo(-0.1, 0.17, -0.28, 0.05, -0.25, -0.1);
        g.closePath();
        {
          const q = g.createLinearGradient(0, -0.18, 0, 0.18);
          q.addColorStop(0, Q?.nose || "#5a3350");
          q.addColorStop(0.5, Q?.nose || "#2a1030");
          q.addColorStop(1, Q?.nose ? "#a8485c" : "#1b0a22");
          g.fillStyle = q;
        }
        g.fill();
        ink(g, lw * 0.7);
        for (const s of [-1, 1]) {
          g.beginPath();
          g.ellipse(s * 0.11, 0.03, 0.045, 0.032, s * 0.5, 0, 7);
          g.fillStyle = "#0d0412";
          g.fill();
        }
        g.beginPath();
        g.ellipse(-0.07, -0.09, 0.1, 0.04, -0.1, 0, 7);
        g.fillStyle = "rgba(255,255,255,.75)";
        g.fill();
        g.restore();
      }
      if (op > 0.5 && rage) for (const i of [4, 12]) {
        const q = lo[i];
        g.beginPath();
        g.moveTo(q[0], q[1]);
        g.quadraticCurveTo(q[0] + 0.03, q[1] + 0.12, q[0], q[1] + 0.2 + 0.06 * Math.sin(t * 5 + i));
        ink(g, 0.05, "#cfe9f7");
      }
      if (away) g.restore();
      if (Q?.ear == "fl") ears(true);
      g.restore();
    };
    const L = ["hl", "hr", "fl", "fr"].map(leg2), mid = V(mixP(hip, ch, 0.5))[2], isB = (l) => {
      if (l.sitH) return l.dep < mid - 0.35;
      if (p.pose == "rear") return !l.fr ? 0 : cy < 0;
      const near = V([l.s, 0, 0])[2] * 0.8 + (l.fr ? 1 : -1) * cy * 0.9;
      return near < -0.05;
    };
    L.sort((a, b) => a.dep - b.dep);
    const hf = V([0, 0, 1])[2] > -0.25;
    if (!hf) {
      headD2();
      ring(true);
    } else tail();
    L.filter(isB).forEach((l) => drawLeg(l, 1));
    ring(false);
    torso();
    if (!hf) tail();
    L.filter((l) => !isB(l) && !(p.show == l.id)).forEach((l) => drawLeg(l, 0));
    if (hf) {
      ring(true);
      headD2();
      if (p.pose != "sleep" || cy > 0.3) {
      }
    }
    L.filter((l) => p.show == l.id).forEach((l) => drawLeg(l, 0));
    if (p.post) p.post(g, { head: Hd, lw, V, W3 });
  }

  // ../../../engine25/src/beast.js
  var I2 = "#2c0865";
  var D4 = Math.PI / 180;
  var PI = Math.PI;
  var ink2 = (g, w, c = I2) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.stroke();
  };
  var spline = (P, closed = true, k = 7) => {
    const n = P.length, o = [], at = (i) => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let j = 0; j < k; j++) {
        const t = j / k, u = t * t, v = u * t;
        o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v)));
      }
    }
    if (!closed) o.push(P[n - 1]);
    return o;
  };
  var trace = (g, P, close = 1) => {
    g.beginPath();
    P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    close && g.closePath();
  };
  var rs = (P, step) => {
    let L = 0;
    const n = P.length, l = P.map((p, i2) => {
      const q = P[(i2 + 1) % n], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      L += d;
      return d;
    }), m = Math.max(8, Math.round(L / step)), o = [];
    let i = 0, a = 0;
    for (let j = 0; j < m; j++) {
      const s = j * L / m;
      while (a + l[i] < s && i < n - 1) {
        a += l[i];
        i++;
      }
      const u = (s - a) / (l[i] || 1), q = P[(i + 1) % n];
      o.push([mix(P[i][0], q[0], u), mix(P[i][1], q[1], u)]);
    }
    return o;
  };
  var furry = (P, len, flow, step = 0.17, seed = 1) => {
    const R = rng(seed), Q = rs(P, step), n = Q.length;
    let A = 0;
    for (let i = 0; i < n; i++) {
      const a = Q[i], b = Q[(i + 1) % n];
      A += a[0] * b[1] - b[0] * a[1];
    }
    const s = A > 0 ? 1 : -1, o = [];
    for (let i = 0; i < n; i++) {
      const a = Q[i], b = Q[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], F2 = flow(m[0], m[1]), t = dx / l * F2[0] + dy / l * F2[1] > 0 ? 1 : -1, L = (typeof len == "function" ? len(m[0], m[1]) : len) * (0.55 + 0.6 * R()), N = [dy / l * s, -dx / l * s], tip = [m[0] + N[0] * L + dx / l * t * L * 1.15, m[1] + N[1] * L + dy / l * t * L * 1.15];
      o.push(a);
      if (L > 0.02) {
        const c = [m[0] + N[0] * L * 0.75, m[1] + N[1] * L * 0.75];
        t > 0 ? o.push([mix(a[0], c[0], 0.6), mix(a[1], c[1], 0.6)], tip) : o.push(tip, [mix(b[0], c[0], 0.6), mix(b[1], c[1], 0.6)]);
      }
    }
    return o;
  };
  var hair = (g, x, y, a, l, w, c, al) => {
    const X = Math.cos(a), Y = Math.sin(a);
    g.globalAlpha = al;
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - Y * w, y + X * w);
    g.quadraticCurveTo(x + X * l * 0.55 - Y * w * 0.9, y + Y * l * 0.55 + X * w * 0.9, x + X * l, y + Y * l);
    g.quadraticCurveTo(x + X * l * 0.45 + Y * w * 0.7, y + Y * l * 0.45 - X * w * 0.7, x + Y * w, y - X * w);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  };
  var coat = (g, x0, y0, w, h2, n, seed, flow, len, hi, dk, al = 0.5, wd = 0.035) => {
    const R = rng(seed);
    for (let i = 0; i < n; i++) {
      const u = R(), v = (i + R()) / n, x = x0 + u * w, y = y0 + v * h2, F2 = flow(x, y), a = Math.atan2(F2[1], F2[0]) + (R() - 0.5) * 0.5, q = R();
      hair(g, x, y, a, len * (0.6 + 0.7 * R()), wd * (0.7 + 0.7 * R()), q < mix(0.72, 0.3, v) ? hi : dk, al * (0.45 + 0.55 * R()));
    }
  };
  var rad = (g, x, y, r, c, al, sx = 1, sy = 1) => {
    g.save();
    g.translate(x, y);
    g.scale(sx, sy);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
    q.addColorStop(0, c);
    q.addColorStop(1, c + "00");
    g.globalAlpha = al;
    g.fillStyle = q;
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.fill();
    g.restore();
  };
  var lin = (g, x0, y0, x1, y1, ...c) => {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v));
    return q;
  };
  var limbS = (P, W, k = 6) => {
    const S = spline(P, false, k), n = S.length, L = [], R = [], V = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) * (W.length - 1), j = Math.min(W.length - 2, u | 0), w = mix(W[j], W[j + 1], (u - j) * (u - j) * (3 - 2 * (u - j))), a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, N = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      L.push([S[i][0] + N[0] * w, S[i][1] + N[1] * w]);
      R.push([S[i][0] - N[0] * w, S[i][1] - N[1] * w]);
      V.push([S[i], N, w]);
    }
    return { L, R, V, S };
  };
  var iris = (g, x, y, s, o, f, lw) => {
    const w = o.w, h2 = o.h * (f.big || 1), bl = f.blink || f.sleep;
    g.save();
    g.translate(x, y);
    g.rotate(s * (o.ang || 0));
    if (bl || f.happy) {
      g.beginPath();
      if (f.happy) {
        g.moveTo(-w, h2 * 0.25);
        g.quadraticCurveTo(0, -h2 * 0.75, w, h2 * 0.25);
      } else {
        g.moveTo(-w, 0);
        g.quadraticCurveTo(0, h2 * 0.6, w, 0);
      }
      ink2(g, lw * 2.1);
      g.restore();
      return;
    }
    const lid = f.lid ?? 0.15, T = -h2 + 2 * h2 * lid;
    const alm = () => {
      g.beginPath();
      g.moveTo(-w * 1.02, h2 * 0.08);
      g.bezierCurveTo(-w * 0.8, -h2 * 1.15, w * 0.75, -h2 * 1.2, w * 1.02, -h2 * 0.02);
      g.bezierCurveTo(w * 0.75, h2 * 1.05, -w * 0.7, h2 * 1.1, -w * 1.02, h2 * 0.08);
      g.closePath();
    };
    alm();
    ink2(g, lw * (o.rim || 2.4));
    g.save();
    alm();
    g.clip();
    g.fillStyle = "#fffdf6";
    g.fillRect(-1, -1, 2, 2);
    const lx = (f.look?.[0] || 0) * w * 0.3, ly = (f.look?.[1] || 0) * h2 * 0.3, r = Math.max(w, h2) * 0.86;
    const q = g.createRadialGradient(lx, ly + r * 0.35, r * 0.05, lx, ly, r);
    q.addColorStop(0, o.iris2);
    q.addColorStop(0.75, o.iris);
    q.addColorStop(1, I2);
    g.beginPath();
    g.arc(lx, ly, r, 0, 7);
    g.fillStyle = q;
    g.fill();
    g.globalAlpha = 0.35;
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * 6.283;
      g.beginPath();
      g.moveTo(lx + Math.cos(a) * r * 0.45, ly + Math.sin(a) * r * 0.45);
      g.lineTo(lx + Math.cos(a) * r * 0.85, ly + Math.sin(a) * r * 0.85);
      ink2(g, 0.012, i % 2 ? "#fff" : I2);
    }
    g.globalAlpha = 1;
    const pw = f.pup ?? 1;
    g.beginPath();
    o.pup == "slit" ? g.ellipse(lx, ly, r * 0.2 * pw, r * 0.74, 0, 0, 7) : g.arc(lx, ly, r * 0.5 * pw, 0, 7);
    g.fillStyle = "#1d0a30";
    g.fill();
    g.fillStyle = "rgba(30,8,60,.28)";
    g.fillRect(-1, -h2 * 1.2, 2, h2 * 0.62);
    g.fillStyle = "#fff";
    g.beginPath();
    g.ellipse(lx - r * 0.34, ly - r * 0.36, r * 0.24, r * 0.28, 0, 0, 7);
    g.fill();
    g.beginPath();
    g.arc(lx + r * 0.34, ly + r * 0.4, r * 0.11, 0, 7);
    g.fill();
    if (lid > 0.06) {
      g.fillStyle = o.skin;
      g.fillRect(-1, -1, 2, 1 + T);
      g.beginPath();
      g.moveTo(-1, T);
      g.lineTo(1, T);
      ink2(g, lw * 1.5);
    }
    g.restore();
    g.beginPath();
    g.moveTo(-w * 1.05, h2 * 0.1);
    g.bezierCurveTo(-w * 0.8, -h2 * 1.2, w * 0.75, -h2 * 1.25, w * 1.08, -h2 * 0.05);
    ink2(g, lw * (o.rim ? 1.5 : 1.9));
    if (f.wet) {
      g.fillStyle = "rgba(170,220,255,.9)";
      g.beginPath();
      g.ellipse(0, h2 * 0.86, w * 0.7, h2 * 0.17, 0, 0, 7);
      g.fill();
    }
    g.restore();
  };
  var brows = (g, f, s, x, y, w, c, lw) => {
    const b = f.brow?.[s < 0 ? 0 : 1] || 0, a = f.browA?.[s < 0 ? 0 : 1] || 0;
    if (!b && !a && !f.rage) return;
    g.save();
    g.translate(x, y - b * 0.12);
    g.rotate(s * (a * 0.45 - (f.rage || 0) * 0.45));
    g.beginPath();
    g.moveTo(-w, 0.03);
    g.quadraticCurveTo(0, -0.1, w, 0.03);
    ink2(g, 0.085, c);
    g.restore();
  };
  var maw = (g, x, y, w, o, lw, fang) => {
    const h2 = w * 1.5 * o + 0.03;
    g.beginPath();
    g.moveTo(x - w, y - 0.02);
    g.quadraticCurveTo(x - w * 0.5, y + 0.05, x, y - 0.03);
    g.quadraticCurveTo(x + w * 0.5, y + 0.05, x + w, y - 0.02);
    g.bezierCurveTo(x + w * 0.95, y + h2, x - w * 0.95, y + h2, x - w, y - 0.02);
    g.closePath();
    g.fillStyle = "#4a0826";
    g.fill();
    g.save();
    g.clip();
    g.beginPath();
    g.ellipse(x, y + h2 * 0.82, w * 0.62, h2 * 0.42, 0, 0, 7);
    g.fillStyle = "#f2697c";
    g.fill();
    g.beginPath();
    g.moveTo(x, y + h2 * 0.5);
    g.lineTo(x, y + h2);
    ink2(g, 0.02, "#c23a56");
    if (fang) {
      g.fillStyle = "#fffaf0";
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(x + s * w * 0.72, y);
        g.lineTo(x + s * w * 0.5, y + Math.min(h2 * 0.6, w * 0.62));
        g.lineTo(x + s * w * 0.32, y);
        g.fill();
      }
      g.fillRect(x - w * 0.3, y - 0.02, w * 0.6, h2 * 0.12 + 0.02);
    }
    g.restore();
    ink2(g, lw);
  };
  var whisk = (g, x, y, s, n, l, lw, t, dot) => {
    for (let i = 0; i < n; i++) {
      const a = -0.22 + i * 0.2, k = Math.sin((t || 0) * 1.7 + i) * 0.03;
      g.fillStyle = dot;
      for (const q of [0, 0.1]) {
        g.beginPath();
        g.arc(x + s * (0.05 + q), y + i * 0.085, 0.017, 0, 7);
        g.fill();
      }
      g.beginPath();
      g.moveTo(x + s * 0.08, y + i * 0.085);
      g.quadraticCurveTo(x + s * l * 0.55, y + i * 0.085 + a * l * 0.3 - 0.06, x + s * l, y + i * 0.085 + a * l * 0.75 + k);
      ink2(g, lw * 0.62, "#fffaf0");
    }
  };
  var SP = {
    cat: { R: 1, a: "#ffa24a", hi: "#ffd096", dk: "#e07a24", far: "#c4641e", bel: "#fff4e2", mk: "#c4561a", H: [-1.45, -1.95], C: [0.85, -2], hd: [1.75, -3.2], rh: 0.86, rc: 0.86, rw: 0.7, leg: 0.34, paw: 0.36, fl: 0.12, ear: "#ffb8ae", eye: { w: 0.25, h: 0.29, iris: "#4fae5a", iris2: "#d8f28a", pup: "slit", ang: -0.12, skin: "#f08c34" }, sock: "#fff4e2" },
    cheetah: { R: 0.82, a: "#f8bd5c", hi: "#ffe3a4", dk: "#dc9434", far: "#c07f30", bel: "#fff8ea", mk: "#3a1c34", H: [-1.85, -2.75], C: [1, -2.8], hd: [2.15, -4.15], rh: 0.8, rc: 0.95, rw: 0.56, leg: 0.29, paw: 0.31, fl: 0.07, ear: "#fff0d8", eye: { w: 0.25, h: 0.25, iris: "#d8822a", iris2: "#ffe27a", pup: "round", ang: -0.08, rim: 1.7, skin: "#e8a848" }, sock: 0 },
    lion: { R: 0.98, a: "#eab05c", hi: "#ffdc9c", dk: "#c98434", far: "#ab6e2c", bel: "#fdeccc", mk: "#7a3416", H: [-1.95, -2.55], C: [0.9, -2.7], hd: [1.95, -4], rh: 0.95, rc: 1.12, rw: 0.82, leg: 0.4, paw: 0.46, fl: 0.08, ear: "#8a4a2a", eye: { rim: 1.8, w: 0.19, h: 0.165, iris: "#c87a1e", iris2: "#ffdf6a", pup: "round", ang: -0.1, skin: "#d99a48" }, sock: 0 },
    dog: { R: 1.02, a: "#b88a5c", hi: "#e6c69a", dk: "#8a5f3c", far: "#74502f", bel: "#f4e6d2", mk: "#6d4528", H: [-1.45, -1.95], C: [0.85, -2], hd: [1.8, -3.15], rh: 0.92, rc: 0.98, rw: 0.86, leg: 0.37, paw: 0.38, fl: 0.24, ear: "#8a5a38", eye: { w: 0.2, h: 0.22, iris: "#6a3f22", iris2: "#c98a4a", pup: "round", ang: 0.12, skin: "#b88a5c" }, sock: "#e9d8c0" },
    skunk: { R: 0.86, a: "#4a3e60", hi: "#8a7ba8", dk: "#2a2040", far: "#241a38", bel: "#5a4c74", mk: "#ffffff", H: [-1.25, -1.6], C: [0.75, -1.5], hd: [1.65, -2.3], rh: 0.86, rc: 0.74, rw: 0.76, leg: 0.27, paw: 0.28, fl: 0.18, ear: "#8a7298", eye: { w: 0.2, h: 0.23, iris: "#7a4a2a", iris2: "#d8a05a", pup: "round", ang: 0, skin: "#4a3e60" }, sock: 0 }
  };
  var back = () => [-1, 0.42];
  var spots = (g, x0, y0, w, h2, seed, k = 1, c = "#3a1c34") => {
    const R = rng(seed), ny = Math.round(h2 / (0.27 * k)), nx = Math.round(w / (0.3 * k));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + (i + 0.5 + j % 2 * 0.5 + (R() - 0.5) * 0.35) * w / nx, y = y0 + (j + 0.5 + (R() - 0.5) * 0.3) * h2 / ny, r = (0.062 + 0.035 * R()) * k;
      g.beginPath();
      g.ellipse(x, y, r * 1.15, r * 0.9, -0.3 + R() * 0.6, 0, 7);
      g.fillStyle = c;
      g.fill();
    }
  };
  var bands = (g, V, i0, i1, step, c, w) => {
    for (let i = i0; i < i1; i += step) {
      const [p, N, r] = V[i], q = V[Math.min(V.length - 1, i + 1)][0], T = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...T) || 1;
      const f = i % 2 ? 1 : -1;
      g.beginPath();
      g.moveTo(p[0] + N[0] * r * f, p[1] + N[1] * r * f);
      g.quadraticCurveTo(p[0] + T[0] / l * w * 1.2, p[1] + T[1] / l * w * 1.2, p[0] - N[0] * r * 0.35 * f, p[1] - N[1] * r * 0.35 * f);
      g.quadraticCurveTo(p[0] - T[0] / l * w * 0.6, p[1] - T[1] / l * w * 0.6, p[0] + N[0] * r * f, p[1] + N[1] * r * f);
      g.fillStyle = c;
      g.fill();
    }
  };
  function leg(g, S, n, P, W, o) {
    const { far, skip = 0.3, lw, seed = 1, toe = 1 } = o, L = limbS(P, W, 7), N = L.S.length, k0 = Math.round(N * skip), c = far ? [S.far, S.far, S.far] : [S.hi, S.a, S.dk], F2 = P[P.length - 1], T = n == "dog" ? 0.13 : n == "skunk" ? 0.08 : n == "cat" ? 0.05 : 0;
    const jag = (A, s) => T ? A.flatMap((p, i) => i % 2 && i > 2 && i < A.length - 4 ? [[p[0] + s * T * 0.7, p[1] + T * 0.8]] : [p]) : A;
    const Lf = jag(L.L, -1), Rt = jag(L.R, 1);
    const cut = T ? Math.round(k0) : k0;
    g.beginPath();
    Lf.slice(cut).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p));
    [...Rt].reverse().slice(0, Rt.length - cut).forEach((p) => g.lineTo(...p));
    ink2(g, lw * 2);
    const pawD = () => {
      const r = S.paw;
      g.beginPath();
      g.moveTo(F2[0] - r * 0.9, F2[1] + 0.02);
      g.bezierCurveTo(F2[0] - r * 1.05, F2[1] - r * 0.95, F2[0] + r * 0.6, F2[1] - r * 1.25, F2[0] + r * 1.35, F2[1] - r * 0.42);
      g.bezierCurveTo(F2[0] + r * 1.6, F2[1] - r * 0.1, F2[0] + r * 1.4, F2[1] + 0.03, F2[0] + r * 1.1, F2[1] + 0.03);
      g.closePath();
    };
    pawD();
    ink2(g, lw * 2);
    const body = [...Lf, ...[...Rt].reverse()];
    if (!far) {
      g.beginPath();
      g.arc(P[0][0], P[0][1], W[0] * 0.96, 0, 7);
      g.fillStyle = S.a;
      g.globalAlpha = 0.85;
      g.fill();
      g.globalAlpha = 1;
    }
    trace(g, body);
    g.fillStyle = lin(g, P[0][0] - 0.7, P[0][1], P[0][0] + 0.6, P[0][1] + 0.6, c[1], c[0], c[1]);
    g.fill();
    const sock = S.sock && !far;
    pawD();
    g.fillStyle = sock ? S.sock : far ? S.far : lin(g, 0, F2[1] - S.paw, 0, F2[1], c[0], c[1]);
    g.fill();
    g.save();
    trace(g, body);
    g.clip();
    if (!far) {
      rad(g, P[0][0], P[0][1] - 0.1, W[0] * 1.6, S.a, 0.9);
      const e = L.V[Math.round(N * 0.55)];
      g.globalAlpha = 0.34;
      g.beginPath();
      L.V.slice(k0).forEach(([p, q, r], i) => i ? g.lineTo(p[0] - q[0] * r * -0.75, p[1] - q[1] * r * -0.75) : g.moveTo(p[0] + q[0] * r * 0.75, p[1] + q[1] * r * 0.75));
      ink2(g, W[2] * 0.75, S.dk);
      g.globalAlpha = 1;
    }
    if (sock) {
      const a = L.V[N - 4][0];
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        const x = F2[0] - 0.6 + i * 0.15;
        g.lineTo(x, a[1] - (i % 2 ? 0.18 : -0.02));
      }
      g.lineTo(F2[0] + 0.7, F2[1] + 0.2);
      g.lineTo(F2[0] - 0.7, F2[1] + 0.2);
      g.closePath();
      g.fillStyle = S.sock;
      g.fill();
    }
    const R = rng(seed + 40);
    for (let i = 0; i < (far ? 10 : 34); i++) {
      const u = 0.08 + 0.9 * R(), v = (R() - 0.5) * 1.6, [p, q, r] = L.V[Math.min(N - 1, u * N | 0)], m = L.V[Math.min(N - 1, (u * N | 0) + 1)][0];
      hair(g, p[0] + q[0] * r * v, p[1] + q[1] * r * v, Math.atan2(m[1] - p[1] + 1e-3, m[0] - p[0]) + (R() - 0.5) * 0.5, 0.2 + T, 0.028, R() < 0.55 ? S.hi : S.dk, far ? 0.18 : 0.42);
    }
    if (n == "cheetah") {
      for (let i = 0; i < 16; i++) {
        const u = 0.12 + 0.8 * (i / 16), v = (i * 7 % 5 / 4 - 0.5) * 1.3, [p, q, r] = L.V[Math.min(N - 1, u * N | 0)];
        g.beginPath();
        g.arc(p[0] + q[0] * r * v, p[1] + q[1] * r * v, 0.055 * (1 - 0.35 * u), 0, 7);
        g.globalAlpha = far ? 0.5 : 1;
        g.fillStyle = S.mk;
        g.fill();
        g.globalAlpha = 1;
      }
    }
    if (n == "cat" && !far) bands(g, L.V, Math.round(N * 0.3), Math.round(N * 0.78), 4, S.mk, 0.09);
    g.restore();
    if (toe) {
      const r = S.paw;
      for (const q of [0.35, 0.78]) {
        g.beginPath();
        g.moveTo(F2[0] + r * q, F2[1] + 0.01);
        g.quadraticCurveTo(F2[0] + r * (q - 0.12), F2[1] - r * 0.3, F2[0] + r * (q + 0.02), F2[1] - r * 0.48);
        ink2(g, lw * 0.8);
      }
      if (n != "cat") {
        for (const q of [0.6, 1.02, 1.38]) {
          g.beginPath();
          g.moveTo(F2[0] + r * q - 0.03, F2[1] - r * 0.12);
          g.lineTo(F2[0] + r * q + 0.07, F2[1] + 0.02);
          ink2(g, lw * 1.2, n == "dog" ? "#4a3040" : "#fff3e0");
        }
      }
    }
  }
  var ik = (A, B, a, b, bend) => {
    let dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 0.01;
    const m = (a + b) * 0.995;
    if (d > m) d = m;
    const x = (a * a - b * b + d * d) / (2 * d), h2 = Math.sqrt(Math.max(0, a * a - x * x)), l = Math.hypot(dx, dy) || 0.01, u = [dx / l, dy / l];
    return [A[0] + u[0] * x - u[1] * h2 * bend, A[1] + u[1] * x + u[0] * h2 * bend];
  };
  function tailD(g, n, S, b, o) {
    const { t, lw, wag = 0, up = 0 } = o, w = Math.sin(t * (wag ? 13 : 1.9) + 0.6) * (wag ? 0.35 : 0.14);
    let P, W;
    if (n == "cat") {
      P = [b, [b[0] - 0.75, b[1] - 0.1], [b[0] - 1.25, b[1] - 0.9 + w * 0.3], [b[0] - 1.15 + w, b[1] - 1.85], [b[0] - 0.75 + w * 1.8, b[1] - 2.25]];
      W = [0.24, 0.24, 0.23, 0.21, 0.13];
    } else if (n == "cheetah") {
      P = up ? [b, [b[0] - 0.9, b[1] - 0.25], [b[0] - 1.9, b[1] - 0.2 + w], [b[0] - 2.4, b[1] - 0.75 + w * 1.5]] : [b, [b[0] - 0.6, b[1] + 0.35], [b[0] - 1, b[1] + 1.2], [b[0] - 1.55 + w, b[1] + 1.65], [b[0] - 1.95 + w * 1.5, b[1] + 1.3]];
      W = [0.17, 0.16, 0.17, 0.18, 0.14];
    } else if (n == "lion") {
      P = [b, [b[0] - 0.65, b[1] + 0.3], [b[0] - 1, b[1] + 1.15], [b[0] - 1.5 + w, b[1] + 1.6]];
      W = [0.16, 0.12, 0.1, 0.09];
    } else if (n == "dog") {
      P = [b, [b[0] - 0.6, b[1] - 0.3], [b[0] - 1.05 + w * 0.5, b[1] - 1], [b[0] - 0.7 + w * 1.4, b[1] - 1.65]];
      W = [0.25, 0.32, 0.36, 0.12];
    } else {
      P = [b, [b[0] - 0.75, b[1] - 0.35], [b[0] - 1.35 + w * 0.3, b[1] - 1.35], [b[0] - 0.95 + w, b[1] - 2.35], [b[0] - 0.15 + w * 1.5, b[1] - 2.45]];
      W = [0.3, 0.55, 0.72, 0.68, 0.2];
    }
    const L = limbS(P, W, 9), N = L.S.length, B = [...L.L, ...[...L.R].reverse()], T = n == "skunk" ? 0.26 : n == "dog" ? 0.26 : 0.05, O = T > 0.1 ? furry(B, T, (x, y) => [-0.3, -1], 0.2, 5) : B;
    trace(g, O);
    ink2(g, lw * 2);
    g.fillStyle = lin(g, b[0] - 1.5, b[1] - 1.5, b[0], b[1] + 0.5, S.hi, S.a, S.dk);
    if (n == "skunk") g.fillStyle = lin(g, b[0] - 2, 0, b[0], 0, S.a, S.dk);
    g.fill();
    g.save();
    trace(g, O);
    g.clip();
    if (n == "skunk") {
      const Q = limbS(P, W.map((v) => v * 0.5), 9);
      trace(g, furry([...Q.L.slice(6), ...[...Q.R].reverse().slice(0, -6)], 0.2, () => [-0.3, -1], 0.2, 8));
      g.fillStyle = "#fff";
      g.fill();
    }
    const R = rng(9);
    for (let i = 0; i < (T > 0.1 ? 90 : 26); i++) {
      const k = R() * (N - 2) | 0, [p, q, r] = L.V[k], m = L.V[k + 1][0], v = (R() - 0.5) * 1.8;
      hair(g, p[0] + q[0] * r * v, p[1] + q[1] * r * v, Math.atan2(m[1] - p[1], m[0] - p[0]) + (R() - 0.5) * 0.6, T > 0.1 ? 0.42 : 0.2, 0.03, n == "skunk" ? Math.abs(v) < 0.5 ? "#cfc6de" : R() < 0.5 ? S.hi : S.dk : R() < 0.5 ? S.hi : S.dk, 0.45);
    }
    if (n == "cat") {
      for (let i = 8; i < N; i += 5) {
        const [p, q, r] = L.V[i];
        g.beginPath();
        g.moveTo(p[0] + q[0] * r * 1.2, p[1] + q[1] * r * 1.2);
        g.lineTo(p[0] - q[0] * r * 1.2, p[1] - q[1] * r * 1.2);
        ink2(g, 0.13, S.mk);
      }
      rad(g, ...P[4], 0.3, "#fff4e2", 0.9);
    }
    if (n == "cheetah") {
      for (let i = 4; i < N * 0.7; i += 3) {
        const [p, q, r] = L.V[i];
        g.beginPath();
        g.arc(p[0] + q[0] * r * (i % 2 ? 0.4 : -0.4), p[1] + q[1] * r * (i % 2 ? 0.4 : -0.4), 0.06, 0, 7);
        g.fillStyle = S.mk;
        g.fill();
      }
      for (const u of [0.72, 0.82, 0.96]) {
        const [p, q, r] = L.V[Math.min(N - 1, u * N | 0)];
        g.beginPath();
        g.moveTo(p[0] + q[0] * r * 1.2, p[1] + q[1] * r * 1.2);
        g.lineTo(p[0] - q[0] * r * 1.2, p[1] - q[1] * r * 1.2);
        ink2(g, u > 0.9 ? 0.26 : 0.13, S.mk);
      }
    }
    g.restore();
    if (n == "lion") {
      const e = P[3], Q = spline([[e[0] + 0.2, e[1] - 0.2], [e[0] + 0.12, e[1] + 0.2], [e[0] - 0.35, e[1] + 0.5], [e[0] - 0.4, e[1] + 0.05], [e[0] - 0.12, e[1] - 0.25]]), O2 = furry(Q, 0.13, () => [-0.6, 1], 0.14, 3);
      trace(g, O2);
      ink2(g, lw * 2);
      g.fillStyle = lin(g, 0, e[1] - 0.2, 0, e[1] + 0.5, "#b0592a", "#6a2c14");
      g.fill();
      g.save();
      trace(g, O2);
      g.clip();
      coat(g, e[0] - 0.5, e[1] - 0.3, 0.8, 0.9, 16, 4, () => [-0.5, 1], 0.3, "#e08a48", "#4a1c0c", 0.6);
      g.restore();
    }
  }
  function headD(g, n, S, x, y, p, f, lw, t) {
    const yw = (f.yaw ?? p.yaw ?? 25) * D4, s = Math.sin(yw), as = Math.abs(s), pt = (f.pitch || 0) * 0.011;
    lw /= S.R;
    g.save();
    g.translate(x, y);
    g.rotate((f.tilt || 0) * D4);
    g.scale(S.R * (p.hs || 1), S.R * (p.hs || 1));
    const X = s * 0.46, Y = -pt * 1.2, far = s > 0 ? 1 : -1, sq = (q) => q == far ? mix(1, 0.72, as) : mix(1, 0.96, as);
    const m = f.mouth || 0, open = f.open || 0, sm = f.smile ? 1 : 0;
    if (n == "cat") {
      for (const q of [far, -far]) {
        const k = sq(q), ex = (v) => q * v * k - s * 0.16, tw = (f.ear || 0) * 0.18 + (Math.sin(t * 1.3 + q) > 0.985 ? 0.08 : 0), P = spline([[ex(0.2), -0.7], [ex(0.42), -1.12], [ex(0.8 + tw), -1.52 + tw * 0.8], [ex(0.93), -0.95], [ex(0.9), -0.35]], false, 6);
        trace(g, furry([...P, [ex(0.5), -0.4]], 0.05, () => [0, -1], 0.13, 4 + q));
        ink2(g, lw * 2);
        g.fillStyle = lin(g, 0, -1.5, 0, -0.5, S.dk, S.a);
        g.fill();
        const Q = spline([[ex(0.36), -0.74], [ex(0.52), -1.08], [ex(0.78 + tw), -1.34 + tw * 0.8], [ex(0.83), -0.92], [ex(0.78), -0.5]], false, 5);
        trace(g, Q);
        g.fillStyle = lin(g, 0, -1.4, 0, -0.5, "#e8887e", "#ffc8bc");
        g.fill();
        const R = rng(3);
        for (let i = 0; i < 9; i++) hair(g, ex(0.4 + 0.045 * i), -0.55, -PI / 2 + q * (0.25 + 0.05 * i) * k + (R() - 0.5) * 0.3, 0.42 + 0.2 * R(), 0.03, "#fff2e2", 0.95);
      }
      const F2 = [[0, -0.84], [0.46, -0.8], [0.82, -0.42], [0.95, 0.06], [0.9, 0.42], [0.62, 0.74], [0.28, 0.92], [0, 0.95]].map(([a, b]) => [a * sq(1), b]), C = spline([...F2, ...[[0.28, 0.92], [0.62, 0.74], [0.9, 0.42], [0.95, 0.06], [0.82, -0.42], [0.46, -0.8]].map(([a, b]) => [-a * sq(-1), b])], true, 6), O = furry(C, (a, b) => b > 0.15 && Math.abs(a) > 0.5 ? 0.17 : 0.045, (a, b) => [a * 0.8, b > -0.3 ? 0.9 : -0.4], 0.13, 7);
      trace(g, O);
      ink2(g, lw * 2);
      g.fillStyle = lin(g, 0, -0.9, 0, 0.95, S.hi, S.a, S.a, S.dk);
      g.fill();
      g.save();
      trace(g, O);
      g.clip();
      rad(g, X - 0.3, -0.6, 0.8, "#ffe6bc", 0.5);
      rad(g, -s * 0.6 - 0.5, 0.8, 0.8, S.dk, 0.4);
      coat(g, -1, -1, 2, 2, 120, 11, (a, b) => [a - X * 0.8, b - 0.1], 0.2, S.hi, S.dk, 0.5, 0.026);
      g.beginPath();
      g.moveTo(X, -0.32 + Y);
      g.bezierCurveTo(X + 0.12, 0, X + 0.3, 0.1, X + 0.62, 0.42 + Y);
      g.bezierCurveTo(X + 0.7, 0.9, X + 0.3, 1.1, X, 1.1);
      g.bezierCurveTo(X - 0.3, 1.1, X - 0.7, 0.9, X - 0.62, 0.42 + Y);
      g.bezierCurveTo(X - 0.3, 0.1, X - 0.12, 0, X, -0.32 + Y);
      g.fillStyle = S.bel;
      g.fill();
      const st = (a, b, c, w = 0.1) => {
        g.beginPath();
        g.moveTo(...a);
        g.quadraticCurveTo(...b, ...c);
        ink2(g, w, S.mk);
      };
      for (const q of [-1, 1]) {
        st([X * 0.8 + q * 0.16, -0.92], [X + q * 0.12, -0.7], [X + q * 0.2, -0.46], 0.1);
        st([X * 0.8 + q * 0.4, -0.86], [X + q * 0.36, -0.7], [X + q * 0.42, -0.52], 0.08);
        st([X + q * 0.98, 0.08], [X + q * 0.8, 0.14], [X + q * 0.66, 0.12], 0.09);
        st([X + q * 0.98, 0.34], [X + q * 0.82, 0.38], [X + q * 0.7, 0.34], 0.09);
      }
      st([X * 0.8, -0.94], [X, -0.75], [X, -0.5], 0.09);
      g.restore();
      for (const q of [-1, 1]) {
        const ex = X + q * 0.41 * sq(q) - s * 0.03;
        iris(g, ex, -0.08 + Y, q, S.eye, f, lw);
        brows(g, f, q, ex, -0.46 + Y, 0.2, S.mk, lw);
      }
      const mx = X + s * 0.12, my = 0.36 + Y;
      for (const q of [-1, 1]) {
        g.beginPath();
        g.ellipse(mx + q * 0.19, my + 0.1, 0.24, 0.19, q * 0.12, 0, 7);
        g.fillStyle = "#fffcf6";
        g.fill();
        rad(g, mx + q * 0.22, my + 0.22, 0.18, "#e8c9b0", 0.45);
      }
      if (open > 0.05) maw(g, mx, my + 0.17, 0.2, open, lw, 1);
      else {
        g.beginPath();
        g.moveTo(mx, my);
        g.lineTo(mx, my + 0.12);
        g.moveTo(mx - 0.24, my + 0.16 - sm * 0.05);
        g.quadraticCurveTo(mx - 0.1, my + 0.28, mx, my + 0.12);
        g.quadraticCurveTo(mx + 0.1, my + 0.28, mx + 0.24, my + 0.16 - sm * 0.05);
        ink2(g, lw * 1.1);
      }
      g.beginPath();
      g.moveTo(mx - 0.13, my - 0.13);
      g.quadraticCurveTo(mx, my - 0.19, mx + 0.13, my - 0.13);
      g.quadraticCurveTo(mx + 0.08, my + 0.02, mx, my + 0.03);
      g.quadraticCurveTo(mx - 0.08, my + 0.02, mx - 0.13, my - 0.13);
      g.fillStyle = lin(g, 0, my - 0.18, 0, my + 0.04, "#ffb0b4", "#e86a80");
      g.fill();
      ink2(g, lw * 0.8);
      g.beginPath();
      g.ellipse(mx - 0.04, my - 0.11, 0.035, 0.018, 0, 0, 7);
      g.fillStyle = "#fff";
      g.fill();
      for (const q of [-1, 1]) whisk(g, mx + q * 0.24, my + 0.03, q, 3, 0.85 * sq(q), lw, t, "#c98a5a");
    } else if (n == "cheetah" || n == "lion") {
      const li = n == "lion";
      if (li) {
        const M = (r, c, h2, d, al, k, sd) => {
          const C2 = spline(Array.from({ length: 14 }, (_, i) => {
            const a = i / 14 * 6.283;
            return [Math.cos(a) * r * (1 - 0 * as) - s * 0.3, Math.sin(a) * r * 1.08 + 0.18];
          })), O2 = furry(C2, al, (a, b) => [(a + s * 0.3) * 0.9, b * 0.6 + 0.55], k, sd);
          trace(g, O2);
          ink2(g, lw * 2);
          g.fillStyle = g.createRadialGradient(-s * 0.3, 0, 0.6, -s * 0.3, 0.1, r * 1.25);
          g.fillStyle.addColorStop(0, h2);
          g.fillStyle.addColorStop(1, c);
          g.fill();
          g.save();
          trace(g, O2);
          g.clip();
          const R = rng(sd);
          for (let i = 0; i < 150; i++) {
            const a = R() * 6.283, q = (0.55 + 0.5 * R()) * r;
            hair(g, Math.cos(a) * q - s * 0.3, Math.sin(a) * q + 0.15, Math.atan2(Math.sin(a) * 0.8 + 0.45, Math.cos(a)), 0.36 + 0.3 * R(), 0.045, R() < 0.5 ? h2 : d, 0.55);
          }
          g.restore();
        };
        M(1.62, "#5a2410", "#8e4218", "#3e160a", 0.36, 0.3, 21);
        M(1.3, "#a8501e", "#d8862e", "#7a3414", 0.28, 0.24, 33);
      }
      for (const q of [far, -far]) {
        const k = sq(q), ex = q * (li ? 0.72 : 0.7) * k - s * 0.18, ey = li ? -0.74 : -0.68, r = li ? 0.25 : 0.3;
        g.beginPath();
        g.ellipse(ex, ey, r * k, r * 1.05, q * 0.35, 0, 7);
        ink2(g, lw * 2);
        g.fillStyle = li ? S.a : "#3a1c34";
        g.fill();
        g.beginPath();
        g.ellipse(ex + q * 0.01, ey + 0.05, r * 0.68 * k, r * 0.74, q * 0.35, 0, 7);
        g.fillStyle = li ? "#8a4a2a" : "#f8d08a";
        g.fill();
        for (let i = 0; i < 7; i++) hair(g, ex + (i - 3) * 0.045, ey + 0.22, -PI / 2 + (i - 3) * 0.12, 0.3, 0.026, li ? "#ffe2b0" : "#fff6e4", 0.9);
      }
      const w = li ? 0.84 : 0.8, F2 = [[0, -0.86], [0.42, -0.8], [0.74, -0.48], [w, 0], [w * 0.9, 0.4], [0.54, 0.74], [0.24, 0.92], [0, 0.94]], C = spline([...F2.map(([a, b]) => [a * sq(1), b]), ...F2.slice(1, -1).reverse().map(([a, b]) => [-a * sq(-1), b])], true, 6), O = furry(C, (a, b) => b > 0.1 ? 0.08 : 0.03, (a, b) => [a, b > -0.2 ? 0.9 : -0.3], 0.13, 9);
      trace(g, O);
      ink2(g, li ? lw * 1.2 : lw * 2);
      g.fillStyle = lin(g, 0, -0.9, 0, 0.95, S.hi, S.a, S.a, S.dk);
      g.fill();
      g.save();
      trace(g, O);
      g.clip();
      rad(g, X - 0.25, -0.55, 0.75, "#fff0c4", 0.5);
      rad(g, -s * 0.6 - 0.4, 0.8, 0.8, S.dk, 0.4);
      coat(g, -1, -1, 2, 2, 110, 12, (a, b) => [a - X * 0.8, b - 0.1], 0.16, S.hi, S.dk, 0.45, 0.022);
      for (const q of [-1, 1]) rad(g, X + q * 0.38, 0.02 + Y, 0.36, "#fffbe8", 0.85);
      g.beginPath();
      g.moveTo(X - 0.17, 0.1 + Y);
      g.bezierCurveTo(X - 0.6, 0.25, X - 0.66, 0.75, X - 0.25, 1.05);
      g.lineTo(X + 0.25, 1.05);
      g.bezierCurveTo(X + 0.66, 0.75, X + 0.6, 0.25, X + 0.17, 0.1 + Y);
      g.closePath();
      g.fillStyle = S.bel;
      g.fill();
      if (!li) {
        const R = rng(5);
        for (const [a, b] of [[0, -0.66], [-0.17, -0.6], [0.17, -0.6], [-0.34, -0.68], [0.34, -0.68], [-0.09, -0.44], [0.09, -0.44], [-0.28, -0.45], [0.28, -0.45], [-0.48, -0.52], [0.48, -0.52], [-0.66, -0.28], [0.66, -0.28], [-0.74, -0.02], [0.74, -0.02], [-0.68, 0.2], [0.68, 0.2], [-0.58, 0.38], [0.58, 0.38], [-0.5, 0.55], [0.5, 0.55], [0, -0.8], [-0.2, -0.78], [0.2, -0.78]]) {
          g.beginPath();
          g.ellipse(a * 0.95 + X * (1 - Math.abs(a) * 0.6), b + Y * 0.6, 0.045, 0.04, 0, 0, 7);
          g.fillStyle = S.mk;
          g.fill();
        }
      }
      g.beginPath();
      g.moveTo(X - 0.15, -0.2 + Y);
      g.quadraticCurveTo(X - 0.1 + s * 0.05, 0.05, X - 0.17 + s * 0.1, 0.28 + Y);
      g.lineTo(X + 0.17 + s * 0.1, 0.28 + Y);
      g.quadraticCurveTo(X + 0.12 + s * 0.05, 0.05, X + 0.15, -0.2 + Y);
      g.closePath();
      g.fillStyle = lin(g, X - 0.2, 0, X + 0.2, 0, S.hi, S.a, S.dk);
      g.globalAlpha = 0.75;
      g.fill();
      g.globalAlpha = 1;
      g.restore();
      for (const q of [-1, 1]) {
        const ex = X + q * 0.37 * sq(q) - s * 0.03;
        if (!li) {
          g.beginPath();
          g.moveTo(ex - q * 0.2, 0.06 + Y);
          g.bezierCurveTo(ex - q * 0.2, 0.3 + Y, ex - q * 0.02, 0.42 + Y, ex + q * 0, 0.68 + Y);
          ink2(g, 0.075, S.mk);
        } else {
          g.beginPath();
          g.moveTo(ex - q * 0.2, 0.04 + Y);
          g.lineTo(ex - q * 0.2, 0.2 + Y);
          ink2(g, 0.05, "#7a3416");
        }
        iris(g, ex, -0.1 + Y, q, S.eye, f, lw);
        if (li) {
          g.save();
          g.translate(ex, -0.3 + Y - (f.brow?.[0] || 0) * 0.1);
          g.rotate(q * (-0.28 + (f.browA?.[0] || 0) * 0.7 - (f.rage || 0) * 0.3));
          g.beginPath();
          g.moveTo(-0.24, 0.04);
          g.quadraticCurveTo(0, -0.08, 0.24, 0.03);
          ink2(g, 0.1, "#8e5a26");
          g.restore();
        } else brows(g, f, q, ex, -0.42 + Y, 0.2, S.mk, lw);
      }
      const mx = X + s * 0.16, my = 0.36 + Y;
      for (const q of [-1, 1]) {
        g.beginPath();
        g.ellipse(mx + q * 0.19, my + 0.13, li ? 0.28 : 0.24, li ? 0.22 : 0.19, q * 0.15, 0, 7);
        g.fillStyle = "#fffaf0";
        g.fill();
        rad(g, mx + q * 0.22, my + 0.27, 0.2, "#d8b898", 0.5);
      }
      if (li) {
        const C2 = spline([[mx - 0.3, 0.66 + Y], [mx + 0.3, 0.66 + Y], [mx + 0.24, 1], [mx, 1.22], [mx - 0.24, 1]]), O2 = furry(C2, 0.1, () => [0, 1], 0.13, 3);
        trace(g, O2);
        ink2(g, lw * 1.3);
        g.fillStyle = "#fff0d8";
        g.fill();
      }
      if (open > 0.05) maw(g, mx, my + 0.2, li ? 0.27 : 0.21, open, lw, 1);
      else {
        g.beginPath();
        g.moveTo(mx, my);
        g.lineTo(mx, my + 0.16);
        g.moveTo(mx - 0.27, my + 0.24 - sm * 0.06);
        g.quadraticCurveTo(mx - 0.1, my + 0.32, mx, my + 0.16);
        g.quadraticCurveTo(mx + 0.1, my + 0.32, mx + 0.27, my + 0.24 - sm * 0.06);
        ink2(g, lw * 1.2);
      }
      g.beginPath();
      g.moveTo(mx - 0.18, my - 0.12);
      g.quadraticCurveTo(mx, my - 0.2, mx + 0.18, my - 0.12);
      g.quadraticCurveTo(mx + 0.14, my + 0.04, mx, my + 0.08);
      g.quadraticCurveTo(mx - 0.14, my + 0.04, mx - 0.18, my - 0.12);
      g.fillStyle = lin(g, 0, my - 0.18, 0, my + 0.08, li ? "#b8685a" : "#8a4a52", "#3a1428");
      g.fill();
      ink2(g, lw * 0.8);
      g.beginPath();
      g.ellipse(mx - 0.05, my - 0.1, 0.05, 0.02, 0, 0, 7);
      g.fillStyle = "rgba(255,255,255,.75)";
      g.fill();
      for (const q of [-1, 1]) whisk(g, mx + q * 0.22, my + 0.06, q, 3, 0.62 * sq(q), lw, t, "#6a3a3a");
    } else if (n == "dog") {
      const earF = (q, k) => {
        const ex = (v) => q * v * k - s * 0.2, sw = (f.ear || 0) * 0.3 + Math.sin(t * 1.4 + q) * 0.02, P = spline([[ex(0.42), -0.72], [ex(0.86), -0.7], [ex(1.12 + sw), -0.1], [ex(1.1 + sw), 0.52], [ex(0.84 + sw), 0.72], [ex(0.66), 0.3], [ex(0.6), -0.3]]), O2 = furry(P, 0.12, () => [q * 0.1, 1], 0.15, 5 + q);
        trace(g, O2);
        ink2(g, lw * 2);
        g.fillStyle = lin(g, 0, -0.7, 0, 0.7, "#a06c44", "#6d4528", "#543218");
        g.fill();
        g.save();
        trace(g, O2);
        g.clip();
        coat(g, Math.min(ex(0.5), ex(1.2)), -0.8, Math.abs(ex(1.2) - ex(0.5)), 1.5, 46, 6 + q, () => [q * 0.12, 1], 0.34, "#c89468", "#3e2412", 0.55, 0.03);
        g.restore();
      };
      earF(far, sq(far));
      const F2 = [[0, -0.92], [0.5, -0.84], [0.84, -0.45], [0.9, 0.05], [0.8, 0.5], [0.5, 0.85], [0, 0.98]], C = spline([...F2.map(([a, b]) => [a * sq(1), b]), ...F2.slice(1, -1).reverse().map(([a, b]) => [-a * sq(-1), b])], true, 6), O = furry(C, (a, b) => b > 0.2 ? 0.2 : 0.11, (a, b) => [a * 0.8, b > -0.3 ? 0.9 : -0.5], 0.16, 17);
      trace(g, O);
      ink2(g, lw * 2);
      g.fillStyle = lin(g, 0, -0.95, 0, 1, S.hi, S.a, S.a, S.dk);
      g.fill();
      g.save();
      trace(g, O);
      g.clip();
      rad(g, X - 0.25, -0.6, 0.8, "#ffe9c4", 0.45);
      rad(g, -s * 0.6 - 0.4, 0.85, 0.8, S.dk, 0.45);
      coat(g, -1.1, -1.1, 2.2, 2.2, 150, 19, (a, b) => [a - X * 0.7, b - 0.05], 0.32, S.hi, S.dk, 0.55, 0.032);
      g.beginPath();
      g.moveTo(X, -0.75 + Y);
      g.bezierCurveTo(X + 0.16, -0.3, X + 0.2, 0, X + 0.62, 0.4);
      g.bezierCurveTo(X + 0.6, 1, X + 0.2, 1.2, X, 1.2);
      g.bezierCurveTo(X - 0.2, 1.2, X - 0.6, 1, X - 0.62, 0.4);
      g.bezierCurveTo(X - 0.2, 0, X - 0.16, -0.3, X, -0.75 + Y);
      g.fillStyle = "#efe6e2";
      g.globalAlpha = 0.9;
      g.fill();
      g.globalAlpha = 1;
      coat(g, X - 0.6, -0.6, 1.2, 1.7, 60, 23, (a, b) => [(a - X) * 1.5, b + 0.4], 0.26, "#ffffff", "#b8a8a4", 0.6, 0.026);
      g.restore();
      for (const q of [-1, 1]) {
        const ex = X + q * 0.37 * sq(q) - s * 0.03, ey = -0.16 + Y;
        rad(g, ex, ey, 0.34, "#8a5f3c", 0.4);
        if (q == 1 && !f.both) {
          g.beginPath();
          g.moveTo(ex - 0.19, ey + 0.02);
          g.quadraticCurveTo(ex, ey + 0.15, ex + 0.19, ey - 0);
          ink2(g, lw * 2);
          for (const k of [-0.1, 0, 0.1]) {
            g.beginPath();
            g.moveTo(ex + k, ey + 0.09);
            g.lineTo(ex + k * 1.4, ey + 0.17);
            ink2(g, lw);
          }
          g.beginPath();
          g.moveTo(ex + q * 0.1, ey - 0.26);
          g.lineTo(ex + q * 0.02, ey - 0.08);
          ink2(g, lw * 1.1, "#a8685a");
        } else iris(g, ex, ey, q, S.eye, f, lw);
        const b = f.brow?.[q < 0 ? 0 : 1] || 0, a = f.browA?.[q < 0 ? 0 : 1] || 0;
        for (let i = 0; i < 8; i++) hair(g, ex + (i - 3.5) * 0.055, ey - 0.24 - b * 0.1 + q * a * (i - 3.5) * -0.025, -PI / 2 + (i - 3.5) * 0.24 * 1 + q * 0.5, 0.2 + 0.05 * (i % 3), 0.032, i % 2 ? "#fffaf4" : "#d8c8bc", 1);
      }
      const mx = X + s * 0.26, my = 0.34 + Y, MC = spline([[mx - 0.18, my - 0.2], [mx + 0.18, my - 0.2], [mx + 0.44, my + 0.1], [mx + 0.4, my + 0.42], [mx, my + 0.52], [mx - 0.4, my + 0.42], [mx - 0.44, my + 0.1]]), MO = furry(MC, (a, b) => b > my + 0.15 ? 0.13 : 0.02, (a, b) => [(a - mx) * 0.8, 1], 0.14, 8);
      if (open > 0.05) {
        g.save();
        maw(g, mx, my + 0.34, 0.26, open, lw, 0);
        g.restore();
      }
      trace(g, MO);
      g.fillStyle = lin(g, 0, my - 0.2, 0, my + 0.5, "#fffaf6", "#f2e8e4", "#cbbcb8");
      g.fill();
      g.save();
      trace(g, MO);
      g.clip();
      coat(g, mx - 0.5, my - 0.2, 1, 0.8, 44, 31, (a, b) => [(a - mx) * 1.4, 0.6], 0.2, "#fff", "#b0a09c", 0.6, 0.022);
      g.restore();
      if (open > 0.05) maw(g, mx, my + 0.27, 0.24, open, lw, 0);
      else {
        g.beginPath();
        g.moveTo(mx, my + 0.08);
        g.lineTo(mx, my + 0.24);
        g.moveTo(mx - 0.34, my + 0.26 - sm * 0.1);
        g.quadraticCurveTo(mx - 0.14, my + 0.4, mx, my + 0.24);
        g.quadraticCurveTo(mx + 0.14, my + 0.4, mx + 0.34, my + 0.26 - sm * 0.1);
        ink2(g, lw * 1.3);
      }
      for (const q of [-1, 1]) for (const [a, b] of [[0.2, 0.12], [0.28, 0.18], [0.2, 0.22]]) {
        g.beginPath();
        g.arc(mx + q * a, my + b, 0.017, 0, 7);
        g.fillStyle = "#8a7470";
        g.fill();
      }
      g.beginPath();
      g.moveTo(mx - 0.21, my - 0.12);
      g.bezierCurveTo(mx - 0.17, my - 0.24, mx + 0.17, my - 0.24, mx + 0.21, my - 0.12);
      g.bezierCurveTo(mx + 0.23, my + 0.02, mx + 0.09, my + 0.12, mx, my + 0.13);
      g.bezierCurveTo(mx - 0.09, my + 0.12, mx - 0.23, my + 0.02, mx - 0.21, my - 0.12);
      g.fillStyle = lin(g, 0, my - 0.22, 0, my + 0.13, "#5a4058", "#1b0a22");
      g.fill();
      ink2(g, lw * 0.8);
      for (const q of [-1, 1]) {
        g.beginPath();
        g.ellipse(mx + q * 0.09, my - 0, 0.04, 0.03, q * 0.5, 0, 7);
        g.fillStyle = "#000";
        g.fill();
      }
      g.beginPath();
      g.ellipse(mx - 0.05, my - 0.14, 0.075, 0.032, -0.1, 0, 7);
      g.fillStyle = "rgba(255,255,255,.85)";
      g.fill();
      earF(-far, sq(-far));
    } else {
      for (const q of [far, -far]) {
        const k = sq(q), ex = q * 0.64 * k - s * 0.18;
        g.beginPath();
        g.ellipse(ex, -0.62, 0.24 * k, 0.25, 0, 0, 7);
        ink2(g, lw * 2);
        g.fillStyle = S.a;
        g.fill();
        g.beginPath();
        g.ellipse(ex, -0.58, 0.14 * k, 0.15, 0, 0, 7);
        g.fillStyle = S.ear;
        g.fill();
      }
      const F2 = [[0, -0.85], [0.46, -0.76], [0.78, -0.36], [0.82, 0.1], [0.6, 0.5], [0.3, 0.78], [0, 0.88]], C = spline([...F2.map(([a, b]) => [a * sq(1) + (b > 0.4 ? X * 0.5 : 0), b]), ...F2.slice(1, -1).reverse().map(([a, b]) => [-a * sq(-1) + (b > 0.4 ? X * 0.5 : 0), b])], true, 6), O = furry(C, 0.12, (a, b) => [a * 0.8, b > -0.3 ? 0.9 : -0.5], 0.15, 27);
      trace(g, O);
      ink2(g, lw * 2);
      g.fillStyle = lin(g, 0, -0.9, 0, 0.9, "#6a5c86", S.a, S.dk);
      g.fill();
      g.save();
      trace(g, O);
      g.clip();
      coat(g, -1, -1, 2, 2, 110, 29, (a, b) => [a - X * 0.7, b - 0.05], 0.24, S.hi, S.dk, 0.5, 0.026);
      g.beginPath();
      g.moveTo(X - 0.07, 0.16 + Y);
      g.quadraticCurveTo(X - 0.12, -0.4, X * 0.5 - 0.24, -1.1);
      g.lineTo(X * 0.5 + 0.24, -1.1);
      g.quadraticCurveTo(X + 0.12, -0.4, X + 0.07, 0.16 + Y);
      g.closePath();
      g.fillStyle = "#fff";
      g.fill();
      for (const q of [-1, 1]) rad(g, X + q * 0.6, 0.4, 0.3, "#8a7ba8", 0.5);
      g.restore();
      for (const q of [-1, 1]) {
        const ex = X + q * 0.36 * sq(q);
        rad(g, ex, -0.04 + Y, 0.34, "#8a7ba8", 0.75);
        iris(g, ex, -0.04 + Y, q, S.eye, f, lw);
        brows(g, f, q, ex, -0.36 + Y, 0.18, "#cfc4e4", lw);
      }
      const mx = X + s * 0.22, my = 0.44 + Y;
      g.beginPath();
      g.ellipse(mx, my + 0.08, 0.26, 0.2, 0, 0, 7);
      g.fillStyle = "#9a8cb4";
      g.fill();
      if (open > 0.05) maw(g, mx, my + 0.16, 0.17, open, lw, 0);
      else {
        g.beginPath();
        g.moveTo(mx - 0.18, my + 0.16);
        g.quadraticCurveTo(mx, my + 0.28, mx + 0.18, my + 0.16);
        ink2(g, lw * 1.1);
      }
      g.beginPath();
      g.ellipse(mx, my - 0.04, 0.13, 0.09, 0, 0, 7);
      g.fillStyle = "#2a1030";
      g.fill();
      ink2(g, lw * 0.7);
      g.beginPath();
      g.ellipse(mx - 0.03, my - 0.07, 0.04, 0.018, 0, 0, 7);
      g.fillStyle = "#fff";
      g.fill();
      for (const q of [-1, 1]) whisk(g, mx + q * 0.2, my + 0.04, q, 2, 0.5, lw, t, "#2a1030");
    }
    p.hat && p.hat(g, { lw, X, Y });
    g.restore();
  }
  var bodyFill = (g, S, O, bb, flow, n, seed, lw, o = {}) => {
    g.fillStyle = lin(g, 0, bb[1], 0, bb[1] + bb[3], S.hi, S.a, S.a, S.dk);
    trace(g, O);
    g.fill();
    g.save();
    trace(g, O);
    g.clip();
    rad(g, bb[0] + bb[2] * 0.55, bb[1] + bb[3] * 0.12, bb[2] * 0.5, "#fff3d0", o.dark ? 0.14 : 0.4, 1, 0.4);
    rad(g, bb[0] + bb[2] * 0.45, bb[1] + bb[3] * 1.02, bb[2] * 0.55, o.dark ? "#120826" : "#6a2c50", 0.32, 1, 0.42);
    coat(g, bb[0], bb[1], bb[2], bb[3], n, seed, flow, o.len || 0.24, S.hi, S.dk, 0.5, o.w || 0.03);
  };
  function quad(g, n, p, o) {
    const S = SP[n], t = p.t || 0, lw = o.lw * 1.05, f = p.f || {}, br = Math.sin(t * 2) * 0.02, run = p.run, w = p.walk;
    g.save();
    g.scale(p.dir || 1, 1);
    let H = [...S.H], C = [...S.C], hd = [...S.hd], feet, mU = 0, bob = 0;
    const hx = H[0] - 0.12, cx = C[0] + 0.12;
    if (run !== void 0) {
      const a = run * 2 * PI, sp = Math.sin(a);
      C[0] += 0.28 * sp + 0.1;
      H[0] -= 0.28 * sp - 0.1;
      mU = 0.42 * Math.max(0, -sp) + 0;
      bob = 0.22 * Math.abs(Math.cos(a));
      const ft = (c, ph, k) => {
        const q = a + ph;
        return [c + 1.75 * Math.sin(q) * k, -Math.max(0, Math.cos(q)) * 1 * k - bob * 0.4];
      };
      feet = [ft(C[0] + 0.2, 0, 1), ft(C[0] + 0.2, -0.5, 0.92), ft(H[0] - 0.1, PI * 1.02, 1), ft(H[0] - 0.1, PI * 0.88, 0.95)];
      hd[0] += 0.35;
      hd[1] += 0.62 + 0.1 * sp;
      C[1] += 0.1 * sp;
      H[1] -= 0.12 * sp;
    } else if (w !== void 0) {
      const A = n == "dog" || n == "cat" ? 0.62 : 0.8, cyc = 2 * A / 0.62, st = (c, ph) => {
        const u = ((w / cyc + ph) % 1 + 1) % 1;
        return u < 0.62 ? [c + A - 2 * A * u / 0.62, 0] : (() => {
          const v = (u - 0.62) / 0.38;
          return [c - A + 2 * A * v * v * (3 - 2 * v), -Math.sin(v * PI) * 0.38];
        })();
      };
      feet = [st(cx, 0.25), st(cx, 0.75), st(hx, 0), st(hx, 0.5)];
      bob = 0.04 * Math.cos(w / cyc * 4 * PI);
      hd[1] += 0.06 * Math.sin(w / cyc * 4 * PI);
    } else feet = [[cx + 0.05, 0], [cx + 0.42, -0], [hx - 0.1, 0], [hx + 0.36, 0]];
    for (const q of [H, C, hd]) q[1] -= bob;
    hd[1] -= br;
    if (p.nod) hd[1] += p.nod;
    if (p.hd) {
      hd[0] += p.hd[0];
      hd[1] += p.hd[1];
    }
    const lF = (-C[1] - S.rc * 0.3 - S.paw * 1.15) * 0.53, lH = (-H[1] - 0.12 - S.leg * 2.6) * 0.62, front = (F2, far) => {
      const A = [C[0] + (far ? 0.22 : 0), C[1] + S.rc * 0.3], W = [F2[0] - 0.06, F2[1] - S.paw * 1.15], d = [W[0] - A[0], W[1] - A[1]], E = ik(A, W, lF, lF, 1);
      leg(g, S, n, [A, E, W, [F2[0], F2[1] - S.paw * 0.35]].concat(0 ? [] : []), [S.leg * 1.55, S.leg * 1.05, S.leg * 0.82, S.leg * 0.86], { far, lw, seed: far ? 3 : 4, skip: far ? 0.05 : 0.3 });
    }, hind = (F2, far) => {
      const A = [H[0] + (far ? 0.22 : 0), H[1] + 0.12], hk = [F2[0] - 0.34, F2[1] - S.leg * 2.6], K2 = ik(A, hk, lH, lH, -1);
      leg(g, S, n, [A, K2, hk, [F2[0] - 0.04, F2[1] - S.paw * 0.35]], [S.leg * 2.15, S.leg * 1.55, S.leg * 0.78, S.leg * 0.84], { far, lw, seed: far ? 5 : 6, skip: far ? 0.05 : 0.34 });
    };
    const P2 = (q) => q;
    tailD(g, n, S, [H[0] - S.rh * 0.72, H[1] - S.rh * 0.38], { t, lw, wag: p.wag, up: run !== void 0 });
    front(feet[1], 1);
    hind(feet[3], 1);
    const m = [(H[0] + C[0]) / 2, (H[1] + C[1]) / 2], R = S.R, T = spline([[H[0] - S.rh * 0.92, H[1] - S.rh * 0.25], [H[0] - S.rh * 0.35, H[1] - S.rh * 0.93], [m[0] - 0.1, m[1] - S.rw * 1.02 - mU * 0.8], [C[0] - 0.25, C[1] - S.rc * 0.98], [mix(C[0], hd[0], 0.42) - 0.25, mix(C[1], hd[1], 0.5) - 0.45 * R], [hd[0] - 0.42 * R, hd[1] - 0.35 * R], [hd[0] + 0.35 * R, hd[1] + 0.55 * R], [mix(C[0], hd[0], 0.62) + 0.42 * R, mix(C[1], hd[1], 0.42) + 0.3 * R], [C[0] + S.rc * 0.88, C[1] + 0.1], [C[0] + S.rc * 0.4, C[1] + S.rc * 0.86], [C[0] - 0.4, C[1] + S.rc * 0.98], [m[0], m[1] + S.rw * 1 - mU], [H[0] + S.rh * 0.7, H[1] + S.rh * 0.62 - mU * 0.3], [H[0] - S.rh * 0.5, H[1] + S.rh * 0.8]], true, 7), fl = back, O = furry(T, (x, y) => S.fl * (y > C[1] + 0.3 || x > C[0] + 0.4 ? 1.5 : 0.8), fl, n == "dog" ? 0.2 : 0.17, 13);
    trace(g, O);
    ink2(g, lw * 2);
    const bb = [H[0] - 1, Math.min(H[1], C[1]) - 1.3, C[0] - H[0] + 2.4, 2.4];
    bodyFill(g, S, O, bb, fl, n == "dog" ? 240 : 200, 14, lw, { len: n == "dog" ? 0.42 : n == "skunk" ? 0.34 : 0.2, dark: n == "skunk" });
    if (n != "skunk") {
      g.beginPath();
      const y = C[1] + S.rc * 0.72;
      g.moveTo(H[0] + 0.4, H[1] + S.rh * 0.75);
      g.quadraticCurveTo(m[0], m[1] + S.rw * 0.55 - mU, C[0] - 0.3, y);
      g.quadraticCurveTo(C[0] + S.rc * 0.5, C[1] + 0.2, hd[0] + 0.05, hd[1] + 0.7 * R);
      g.lineTo(hd[0] + 1.4, hd[1] + 1.5);
      g.lineTo(C[0] + 1.4, C[1] + 2);
      g.lineTo(H[0], H[1] + 2);
      g.closePath();
      g.fillStyle = S.bel;
      g.globalAlpha = n == "dog" ? 0.75 : 0.9;
      g.fill();
      g.globalAlpha = 1;
      coat(g, H[0] + 0.3, C[1] + 0.1, C[0] - H[0] + 1.2, 1.1, 70, 15, fl, 0.26, "#fff", "#cfae94", 0.5, 0.028);
    }
    if (n == "cheetah") {
      g.save();
      spots(g, H[0] - 1, C[1] - 1.25 - mU * 0.5, C[0] - H[0] + 2.3, 1.95, 31);
      g.restore();
    }
    if (n == "cat") {
      g.fillStyle = S.mk;
      for (let i = 0; i < 8; i++) {
        const x = mix(H[0] - 0.5, C[0] + 0.2, i / 7), y0 = mix(H[1] - S.rh, C[1] - S.rc, i / 7) - 0.12 - mU * 0.6 * Math.sin(i / 7 * PI), l = 0.75 + 0.25 * (i % 2);
        g.beginPath();
        g.moveTo(x - 0.1, y0);
        g.quadraticCurveTo(x - 0.02, y0 + l * 0.6, x - 0.16, y0 + l);
        g.quadraticCurveTo(x + 0.16, y0 + l * 0.55, x + 0.1, y0);
        g.fill();
        if (i % 2) {
          g.beginPath();
          g.moveTo(x + 0.02, y0 + l + 0.12);
          g.quadraticCurveTo(x + 0.1, y0 + l + 0.3, x - 0.02, y0 + l + 0.46);
          g.quadraticCurveTo(x + 0.18, y0 + l + 0.3, x + 0.02, y0 + l + 0.12);
          g.fill();
        }
      }
    }
    if (n == "skunk") {
      const W = [[hd[0] - 0.3, hd[1] - 0.6], [C[0] - 0.2, C[1] - S.rc * 0.95], [m[0], m[1] - S.rw * 0.95], [H[0] - 0.1, H[1] - S.rh * 0.9], [H[0] - S.rh * 1.1, H[1] - S.rh * 0.2]], L = limbS(W, [0.12, 0.24, 0.27, 0.3, 0.2], 7);
      trace(g, furry([...L.L, ...[...L.R].reverse()], 0.12, fl, 0.18, 3));
      g.fillStyle = "#fff";
      g.fill();
      coat(g, H[0] - 0.8, H[1] - 1.1, C[0] - H[0] + 1.6, 0.6, 40, 6, fl, 0.3, "#fff", "#cfc4e0", 0.7);
    }
    if (n == "dog") {
      for (const [x, y, r] of [[-0.5, -2.5, 0.6], [-1.7, -1.9, 0.45]]) rad(g, x, y, r, S.dk, 0.4);
    }
    g.restore();
    hind(feet[2], 0);
    front(feet[0], 0);
    if (p.collar !== 0 && n == "dog") {
      const a = [hd[0] - 0.55, hd[1] + 0.62], b = [hd[0] + 0.5, hd[1] + 0.92];
      g.beginPath();
      g.moveTo(...a);
      g.quadraticCurveTo(hd[0] - 0.1, hd[1] + 1.12, ...b);
      ink2(g, 0.2 + lw * 2);
      ink2(g, 0.2, "#e2362c");
      g.beginPath();
      g.arc(hd[0] + 0.12, hd[1] + 1.17, 0.14, 0, 7);
      g.fillStyle = "#ffd05a";
      g.fill();
      ink2(g, lw);
    }
    headD(g, n, S, hd[0], hd[1], { ...p, yaw: p.yaw ?? 38 }, f, lw, t);
    p.after && p.after(g, { lw, hd, S });
    g.restore();
  }
  function sit(g, n, p, o) {
    const S = SP[n], t = p.t || 0, lw = o.lw * 1.05, f = p.f || {}, br = Math.sin(t * 2) * 0.018, big = n == "lion" ? 1.15 : n == "cheetah" ? 1.08 : 1, s = Math.sin((p.yaw ?? 0) * D4);
    g.save();
    g.scale(p.dir || 1, 1);
    g.save();
    g.scale(big, big);
    const top = n == "cheetah" ? -3.3 : n == "skunk" ? -2.3 : -2.75, hw = n == "cheetah" ? 0.98 : n == "skunk" ? 0.95 : 1.14;
    {
      const tb = [-0.75, -0.45];
      g.save();
      if (n == "dog" || n == "skunk" || n == "cat") {
        g.translate(-0.1, 0.1);
        tailD(g, n, S, tb, { t, lw, wag: p.wag });
      } else tailD(g, n, S, [-0.8, -0.9], { t, lw });
      g.restore();
    }
    for (const q of [-1, 1]) {
      const C = spline([[q * 0.55, -1.35], [q * 1.05, -1.3], [q * 1.42, -0.75], [q * 1.35, -0.2], [q * 0.8, -0.05], [q * 0.45, -0.4]]), O2 = furry(C, S.fl * 0.8, () => [q * 0.5, 1], 0.17, q + 5);
      trace(g, O2);
      ink2(g, lw * 2);
      g.fillStyle = lin(g, 0, -1.4, 0, 0, S.a, S.dk);
      g.fill();
      g.save();
      trace(g, O2);
      g.clip();
      coat(g, q > 0 ? 0.4 : -1.5, -1.4, 1.1, 1.4, 34, q + 9, () => [q * 0.4, 1], 0.26, S.hi, S.dk, 0.5);
      if (n == "cheetah") spots(g, q > 0 ? 0.4 : -1.5, -1.35, 1.1, 1.2, q + 40);
      if (n == "cat") for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(q * 1.5, -1.05 + i * 0.28);
        g.quadraticCurveTo(q * 1.1, -0.98 + i * 0.28, q * 0.95, -0.84 + i * 0.26);
        ink2(g, 0.1, S.mk);
      }
      g.restore();
      g.beginPath();
      g.ellipse(q * 1.08, -0.17, S.paw * 1.35, S.paw * 0.55, 0, 0, 7);
      ink2(g, lw * 2);
      g.fillStyle = S.sock || S.hi;
      g.fill();
      for (const k of [-0.18, 0.14]) {
        g.beginPath();
        g.moveTo(q * 1.08 + k, -0.02);
        g.lineTo(q * 1.08 + k, -0.2);
        ink2(g, lw * 0.8);
      }
    }
    const T = spline([[-0.42 + s * 0.1, top - br], [0.42 + s * 0.1, top - br], [0.82, top + 0.75], [hw, -1.2], [hw * 0.92, -0.42], [0, -0.22], [-hw * 0.92, -0.42], [-hw, -1.2], [-0.82, top + 0.75]], true, 7), fl = (x, y) => [x * 0.35, 1], O = furry(T, S.fl * 1.1, fl, 0.18, 3);
    trace(g, O);
    ink2(g, lw * 2);
    bodyFill(g, S, O, [-1.3, top - 0.2, 2.6, -top + 0.3], fl, 170, 8, lw, { len: n == "dog" ? 0.42 : 0.24, dark: n == "skunk" });
    {
      const W = n == "skunk" ? 0 : 1;
      if (W) {
        const B = spline([[-0.34 + s * 0.1, top], [0.34 + s * 0.1, top], [0.5, top + 0.9], [0.42, -1], [0, -0.55], [-0.42, -1], [-0.5, top + 0.9]]);
        trace(g, furry(B, 0.16, fl, 0.2, 5));
        g.fillStyle = S.bel;
        g.fill();
        coat(g, -0.55, top, 1.1, -top - 0.5, 56, 16, fl, 0.32, "#fff", "#d0b09a", 0.55, 0.03);
      }
    }
    if (n == "cheetah") {
      g.save();
      g.beginPath();
      g.rect(-2, -5, 1.52, 6);
      g.rect(0.48, -5, 1.6, 6);
      g.clip();
      spots(g, -1.2, top, 2.4, -top - 0.2, 44);
      g.restore();
    }
    if (n == "cat") for (const q of [-1, 1]) for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(q * 1.25, top + 0.75 + i * 0.42);
      g.quadraticCurveTo(q * 0.85, top + 0.85 + i * 0.42, q * 0.62, top + 1 + i * 0.42);
      ink2(g, 0.11, S.mk);
    }
    g.restore();
    for (const q of [-1, 1]) {
      const a = q < 0 ? p.L : p.R, A = [q * 0.42, top + 0.95];
      if (a?.to) {
        const W = [a.to[0] / big, -a.to[1] / big], E = ik(A, W, 1, 0.95, q * (W[1] < A[1] ? 1 : -1) * 1);
        g.save();
        leg(g, S, n, [A, E, W], [S.leg * 1.2, S.leg * 1, S.leg * 0.86], { lw, skip: 0.12, seed: q + 7, toe: 0 });
        g.beginPath();
        g.arc(W[0], W[1], S.paw * 0.95, 0, 7);
        ink2(g, lw * 2);
        g.fillStyle = S.sock || S.hi;
        g.fill();
        for (const k of [-0.13, 0.1]) {
          g.beginPath();
          g.moveTo(W[0] + k, W[1] - S.paw * 0.8);
          g.lineTo(W[0] + k, W[1] - S.paw * 0.3);
          ink2(g, lw * 0.9);
        }
        g.restore();
        a.post && a.post(g, W, 0, lw);
      } else leg(g, S, n, [[q * 0.56, top + 1.25], [q * 0.54, top * 0.42], [q * 0.44, -0.55], [q * 0.4, -S.paw * 0.35]], [S.leg * 0.95, S.leg * 1, S.leg * 0.88, S.leg * 0.92], { lw, skip: 0.3, seed: q + 7 });
    }
    if (n == "dog") {
      g.beginPath();
      g.moveTo(-0.55, top + 0.16);
      g.quadraticCurveTo(0, top + 0.62, 0.55, top + 0.16);
      ink2(g, 0.2 + lw * 2);
      ink2(g, 0.2, "#e2362c");
      g.beginPath();
      g.arc(0, top + 0.52, 0.15, 0, 7);
      g.fillStyle = "#ffd05a";
      g.fill();
      ink2(g, lw);
    }
    g.restore();
    headD(g, n, S, s * 0.15 + (p.hd?.[0] || 0), (top - 0.55) * big - br + (p.hd?.[1] || 0), { ...p, yaw: p.yaw ?? 0, hs: (p.hs || 1) * (n == "cheetah" ? 1.1 : 1) }, f, lw, t);
    p.after && p.after(g, { lw, S, hd: [s * 0.15, (top - 0.55) * big] });
    g.restore();
  }
  function upD(g, n, p, o) {
    const S = SP[n], t = p.t || 0, lw = o.lw * 1.05, f = p.f || {}, br = Math.sin(t * 2) * 0.02, s = Math.sin((p.yaw ?? 25) * D4), w = p.walk, ph = w === void 0 ? 0 : w * 1.9, tall = n == "cheetah" || n == "lion" ? 1.18 : 1, hy = -1.55 * tall, bob = w === void 0 ? 0 : 0.07 * Math.abs(Math.cos(ph)), sh = hy - 1.75 * tall;
    g.save();
    g.scale(p.dir || 1, 1);
    g.translate(0, -bob);
    tailD(g, n, S, [-0.55, hy + 0.25], { t, lw });
    const lg = (q, far) => {
      const k = w === void 0 ? 0 : Math.sin(ph + (q > 0 ? 0 : PI)), l = w === void 0 ? 0 : Math.max(0, Math.cos(ph + (q > 0 ? 0 : PI))) * 0.35, F3 = [q * 0.38 + k * 0.62, bob - l], A = [q * 0.36, hy + 0.15], K2 = ik(A, [F3[0], F3[1] - 0.25], 0.7 * tall, 0.7 * tall, -1);
      leg(g, S, n, [A, K2, [F3[0] - 0.03, F3[1] - 0.42], [F3[0], F3[1] - S.paw * 0.35]], [S.leg * 1.6, S.leg * 1.25, S.leg * 0.85, S.leg * 0.9], { lw, far, skip: far ? 0.05 : 0.25, seed: q + 3 });
    };
    lg(1, 1);
    const arm = (q, far) => {
      const a = (q < 0 ? p.L : p.R) || {}, A = [q * 0.56, sh + 0.35], W = a.to ? [a.to[0], -a.to[1]] : [q * 0.95 + (w === void 0 ? 0 : Math.sin(ph + (q > 0 ? PI : 0)) * 0.45), hy + 0.05], E = ik(A, W, 0.86 * tall, 0.82 * tall, a.to && W[1] < A[1] + 0.4 ? -q : q);
      leg(g, S, n, [A, E, W], [S.leg * 1.15, S.leg * 0.95, S.leg * 0.85], { lw, far, skip: 0.12, seed: q + 11, toe: 0 });
      a.pre && a.pre(g, W, 0, lw);
      g.beginPath();
      g.arc(W[0], W[1], S.paw * 0.88, 0, 7);
      ink2(g, lw * 2);
      g.fillStyle = far ? S.far : S.sock || S.hi;
      g.fill();
      for (const k of [-0.12, 0.09]) {
        g.beginPath();
        g.moveTo(W[0] + k, W[1] + S.paw * 0.8);
        g.lineTo(W[0] + k, W[1] + S.paw * 0.35);
        ink2(g, lw * 0.9);
      }
      a.post && a.post(g, W, 0, lw);
    };
    const F2 = (q) => (q < 0 ? p.L : p.R)?.front;
    if (!F2(1)) arm(1, 1);
    const T = spline([[-0.4, sh - 0.05 - br], [0.42, sh - 0.05 - br], [0.74, sh + 0.55], [0.72, hy - 0.35], [0.66, hy + 0.35], [0, hy + 0.55], [-0.66, hy + 0.35], [-0.78, hy - 0.35], [-0.74, sh + 0.55]], true, 7), fl = (x, y) => [x * 0.3, 1], O = furry(T, S.fl * 1, fl, 0.18, 3);
    trace(g, O);
    ink2(g, lw * 2);
    bodyFill(g, S, O, [-1, sh - 0.2, 2, hy - sh + 0.8], fl, 130, 8, lw, { len: 0.24, dark: n == "skunk" });
    const X = s * 0.25;
    if (n != "skunk") {
      const B = spline([[X - 0.3, sh], [X + 0.3, sh], [X + 0.42, sh + 0.9], [X + 0.36, hy + 0.2], [X, hy + 0.45], [X - 0.36, hy + 0.2], [X - 0.42, sh + 0.9]]);
      trace(g, furry(B, 0.12, fl, 0.2, 5));
      g.fillStyle = S.bel;
      g.fill();
      coat(g, X - 0.45, sh, 0.9, hy - sh + 0.4, 44, 16, fl, 0.28, "#fff", "#d0b09a", 0.5, 0.028);
    }
    if (n == "cheetah") {
      g.save();
      g.beginPath();
      g.rect(-2, -9, X - 0.4 + 2, 10);
      g.rect(X + 0.42, -9, 2, 10);
      g.clip();
      spots(g, -1, sh, 2, hy - sh + 0.6, 44);
      g.restore();
    }
    if (n == "cat") for (const q of [-1, 1]) for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(q * 1, sh + 0.5 + i * 0.36);
      g.quadraticCurveTo(q * 0.7, sh + 0.58 + i * 0.36, q * 0.5 + X * 0.5, sh + 0.7 + i * 0.36);
      ink2(g, 0.1, S.mk);
    }
    g.restore();
    lg(-1, 0);
    if (n == "dog") {
      g.beginPath();
      g.moveTo(-0.5, sh + 0.1);
      g.quadraticCurveTo(0, sh + 0.55, 0.5, sh + 0.1);
      ink2(g, 0.2 + lw * 2);
      ink2(g, 0.2, "#e2362c");
    }
    if (!F2(-1)) arm(-1, 0);
    p.mid && p.mid(g, { lw });
    headD(g, n, S, s * 0.12, sh - 0.62 - br, { ...p, yaw: p.yaw ?? 25 }, f, lw, t);
    for (const q of [1, -1]) if (F2(q)) arm(q, 0);
    p.after && p.after(g, { lw, S, hd: [s * 0.12, sh - 0.62] });
    g.restore();
  }
  function lie(g, n, p, o) {
    const S = SP[n], t = p.t || 0, lw = o.lw * 1.05, f = p.f || {}, br = Math.sin(t * 1.6) * 0.05;
    g.save();
    g.scale(p.dir || 1, 1);
    tailD(g, n, S, [-1.6, -0.5], { t: t * 0.4, lw });
    const fl = () => [-1, 0.35], T = spline([[-2, -0.55], [-1.75, -1.25 - br], [-0.9, -1.65 - br], [0.2, -1.5 - br], [1.1, -1.2], [1.5, -0.5], [1.2, -0.03], [-1.6, -0.03]]), O = furry(T, S.fl * 1.1, fl, 0.18, 3);
    trace(g, O);
    ink2(g, lw * 2);
    bodyFill(g, S, O, [-2.2, -1.8, 3.8, 1.9], fl, 200, 8, lw, { len: n == "dog" ? 0.42 : 0.24 });
    if (n == "cheetah") spots(g, -2.1, -1.7, 3.5, 1.5, 44);
    g.restore();
    for (const [x, k] of [[-1.15, 1], [1.35, 0]]) {
      const P = k ? [[-1.35, -0.75], [-0.75, -0.35], [-0.4, -0.16]] : [[0.75, -0.45], [1.4, -0.22], [2.35, -0.16]];
      leg(g, S, n, P, k ? [S.leg * 1.7, S.leg * 1.1, S.leg * 0.85] : [S.leg * 1.1, S.leg * 0.95, S.leg * 0.85], { lw, skip: 0.3, seed: 3 + k });
    }
    if (n == "dog") {
      g.beginPath();
      g.moveTo(0.95, -1.25);
      g.quadraticCurveTo(1.35, -0.75, 1.95, -0.6);
      ink2(g, 0.2 + lw * 2);
      ink2(g, 0.2, "#e2362c");
    }
    headD(g, n, S, 1.65 + (p.hd?.[0] || 0), -1.12 + (p.hd?.[1] || 0) - br * 0.4, { ...p, yaw: p.yaw ?? 30 }, p.awake ? f : { sleep: 1, ...f }, lw, t);
    p.after && p.after(g, { lw });
    g.restore();
  }
  var mk = (n) => {
    const f = (g, p, o) => ({ stand: quad, sit, up: upD, lie })[p.pose || "stand"](g, n, p, o);
    f.nm = n;
    return f;
  };
  var cat = mk("cat");
  var cheetah = mk("cheetah");
  var lion = mk("lion");
  var dog = mk("dog");
  var skunk = mk("skunk");

  // ../../../engine25/src/zoo.js
  var I3 = "#2c0865";
  var D5 = Math.PI / 180;
  var PI2 = Math.PI;
  var ink3 = (g, w, c = I3) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  };
  var fi = (g, c, w, k) => {
    g.fillStyle = c;
    g.fill();
    ink3(g, w, k);
  };
  var lin2 = (g, x0, y0, x1, y1, ...c) => {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v));
    return q;
  };
  var Fx = (g, C, n, a, c, lw) => {
    g.beginPath();
    fur(g, C, n, typeof a == "function" ? a : () => a);
    if (lw) ink3(g, lw * 2);
    g.fillStyle = c;
    g.fill();
  };
  var strand = (g, x, y, a, l, w, c, al = 0.5) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(-w, 0);
    g.quadraticCurveTo(-w * 0.6, l * 0.6, w * 0.2, l);
    g.quadraticCurveTo(w * 0.2, l * 0.4, w * 0.9, 0);
    g.quadraticCurveTo(0, l * 0.18, -w, 0);
    g.fillStyle = c;
    g.globalAlpha = al;
    g.fill();
    g.globalAlpha = 1;
    g.restore();
  };
  var brow2 = (g, f, s, x, y, w = 0.3, c = I3, h2 = 0.1) => {
    g.save();
    g.translate(x, y - (f.brow?.[s < 0 ? 0 : 1] || 0) * 0.13);
    g.rotate(s * (f.browA?.[s < 0 ? 0 : 1] || 0) * 0.42);
    g.beginPath();
    g.moveTo(-w, 0.03);
    g.quadraticCurveTo(0, -0.12, w, 0.03);
    g.lineCap = "round";
    ink3(g, h2, c);
    g.restore();
  };
  var claw = (g, x, y, a, l, lw, c = "#f6eedf") => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, -l * 0.2);
    g.quadraticCurveTo(l * 0.7, -l * 0.22, l, l * 0.12);
    g.quadraticCurveTo(l * 0.45, l * 0.16, 0, l * 0.2);
    g.closePath();
    fi(g, c, lw * 0.75);
    g.restore();
  };
  var maw2 = (g, x, y, w, o, lw, sm = 0.3) => {
    if (o < 0.05) {
      g.beginPath();
      g.moveTo(x - w, y - w * sm * 0.6);
      g.quadraticCurveTo(x, y + w * sm, x + w, y - w * sm * 0.6);
      ink3(g, lw * 1.15);
      return;
    }
    const h2 = w * 1.5 * o + 0.05;
    g.beginPath();
    g.moveTo(x - w, y - 0.03);
    g.quadraticCurveTo(x, y - 0.09, x + w, y - 0.03);
    g.bezierCurveTo(x + w * 0.9, y + h2, x - w * 0.9, y + h2, x - w, y - 0.03);
    g.closePath();
    g.fillStyle = "#4a0826";
    g.fill();
    g.save();
    g.clip();
    g.beginPath();
    g.ellipse(x, y + h2 * 0.85, w * 0.6, h2 * 0.38, 0, 0, 7);
    g.fillStyle = "#f2596f";
    g.fill();
    g.fillStyle = "#fffaf0";
    g.fillRect(x - w * 0.7, y - 0.1, w * 1.4, 0.15);
    g.restore();
    ink3(g, lw);
  };
  var armPts = (S, to, L, out) => {
    let dx = to[0] - S[0], dy = to[1] - S[1], d = Math.hypot(dx, dy) || 0.01;
    if (d > L * 1.96) {
      dx *= L * 1.96 / d;
      dy *= L * 1.96 / d;
      d = L * 1.96;
    }
    const h2 = Math.sqrt(Math.max(0, L * L - d * d / 4)), C = [1, -1].map((k) => [S[0] + dx / 2 + dy / d * h2 * k, S[1] + dy / 2 - dx / d * h2 * k]), up = dy > -1.1, sc = (e) => up ? -e[1] + 0.15 * e[0] * Math.sign(out) : e[0] * Math.sign(out);
    return [sc(C[0]) > sc(C[1]) ? C[0] : C[1], [S[0] + dx, S[1] + dy]];
  };
  var GC = { a: "#3a3154", b: "#241c3a", h: "#6a5d92", sk: "#6d6180", sk2: "#483e5c", skh: "#968aae" };
  function gHand(g, x, y, a, type, lw, s = 1, fl = 1) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(s, s * fl);
    lw /= s;
    const F2 = (X, Y, A, l, w = 0.17) => {
      const e = [X + Math.cos(A) * l, Y + Math.sin(A) * l];
      for (const [c, W] of [[I3, 2 * w + lw * 2], [GC.sk, 2 * w]]) {
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(...e);
        g.lineCap = "round";
        g.strokeStyle = c;
        g.lineWidth = W;
        g.stroke();
      }
      g.beginPath();
      g.ellipse(e[0] + Math.cos(A) * 0.03, e[1] + Math.sin(A) * 0.03 - 0.04, w * 0.6, w * 0.45, A, 0, 7);
      g.fillStyle = GC.skh;
      g.fill();
    }, pm = () => {
      g.beginPath();
      g.ellipse(0.3, 0, 0.42, 0.42, 0, 0, 7);
      fi(g, GC.sk2, lw);
      g.beginPath();
      g.ellipse(0.26, -0.08, 0.28, 0.24, 0, 0, 7);
      g.fillStyle = GC.sk;
      g.fill();
    };
    if (type == "point") {
      for (const q of [0.26, 0.08]) F2(0.5, q, 0.1, 0.08);
      pm();
      F2(0.48, -0.2, -0.04, 0.62, 0.165);
      F2(0.2, -0.3, -0.7, 0.22);
    } else if (type == "open") {
      F2(0.5, 0.28, 0.45, 0.38);
      F2(0.58, 0.08, 0.12, 0.48);
      F2(0.56, -0.14, -0.16, 0.46);
      F2(0.44, -0.32, -0.45, 0.38);
      pm();
      F2(0.1, -0.32, -1.15, 0.36, 0.18);
    } else {
      pm();
      for (const q of [-0.27, -0.09, 0.09, 0.27]) F2(0.5, q, 0.05, 0.12, 0.15);
      F2(0.2, -0.3, -0.2, 0.34, 0.16);
    }
    g.restore();
    return;
  }
  var gArm = (g, S, E, H, lw, dk) => {
    const c = dk ? lin2(g, 0, -4, 0, 0, GC.a, GC.b) : lin2(g, 0, -4.4, 0, -0.4, GC.h, GC.a, GC.b);
    Fx(g, [[S[0], -S[1], 0.82], [E[0], -E[1], 0.6]], 26, 0.07, c, lw);
    Fx(g, [[E[0], -E[1], 0.6], [H[0], -H[1], 0.46]], 26, 0.07, c, lw);
    Fx(g, [[S[0], -S[1], 0.8], [E[0], -E[1], 0.58]], 26, 0.07, c);
    g.save();
    g.beginPath();
    fur(g, [[S[0], -S[1], 0.8], [E[0], -E[1], 0.6]], 26, () => 0.07);
    fur(g, [[E[0], -E[1], 0.6], [H[0], -H[1], 0.44]], 26, () => 0.07);
    g.clip();
    {
      const a1 = [E[0] - S[0], S[1] - E[1]], a2 = [H[0] - E[0], E[1] - H[1]], R = [7, 3, 9, 1, 5, 8, 2, 6, 4, 0];
      for (let i = 0; i < 70; i++) {
        const k = (i + 0.5) / 70, u = (R[i % 10] / 9 - 0.5) * 1.1, A = k < 0.5 ? [mix(S[0], E[0], k * 2), -mix(S[1], E[1], k * 2), Math.atan2(a1[1], a1[0])] : [mix(E[0], H[0], k * 2 - 1), -mix(E[1], H[1], k * 2 - 1), Math.atan2(a2[1], a2[0])];
        hair(g, A[0] - Math.sin(A[2]) * u, A[1] + Math.cos(A[2]) * u, A[2] + (R[i * 3 % 10] / 9 - 0.5) * 0.5, 0.4, 0.035, i % 5 < 2 ? GC.h : i % 5 < 4 ? "#1c1432" : "#8f82ba", dk ? 0.25 : 0.5);
      }
    }
    g.restore();
    for (let i = 0; i < 0; i++) {
      const k = i / 8, q = k < 0.5 ? [mix(S[0], E[0], k * 2), mix(S[1], E[1], k * 2)] : [mix(E[0], H[0], k * 2 - 1), mix(E[1], H[1], k * 2 - 1)];
      strand(g, q[0] + (i % 3 - 1) * 0.24, -q[1] - 0.1, 0.2 * (i % 2 ? 1 : -1), 0.36, 0.1, i % 2 ? GC.h : "#1a1230", dk ? 0.25 : 0.5);
    }
  };
  function gorilla(g, p, o) {
    const lw = o.lw * 1.1, t = p.t || 0, f = p.f || {}, y = (p.yaw || 0) * D5, s = Math.sin(y), br = Math.sin(t * 1.9) * 0.02, w = p.walk, wk = w === void 0 ? 0 : Math.sin(w * 2.2), bob = w === void 0 ? 0 : 0.1 * Math.abs(Math.cos(w * 2.2));
    const top = -5.4, body = lin2(g, 0, top, 0, 0, GC.h, GC.a, GC.b);
    g.save();
    g.translate(0, -bob);
    const Sh = (q) => [q * 1.42 * mix(1, 0.72, Math.abs(s)) + s * 0.1, 3.45 + br], arm = (q, dk) => {
      const a = (q < 0 ? p.L : p.R) || {}, S = Sh(q), to = a.to || [q * (1.95 - 0.3 * Math.abs(s)) + s * 0.2 + q * wk * 0.28, 0.42 + (w === void 0 ? 0 : Math.max(0, q * wk) * 0.5) - bob], [E, H] = armPts(S, to, 1.72, q);
      gArm(g, S, E, H, lw, dk);
      const an = Math.atan2(-(H[1] - E[1]), H[0] - E[0]), hd = a.hand || (a.to ? "open" : "fist"), A = a.to ? an + (a.rot || 0) * D5 : PI2 / 2;
      gHand(g, H[0] + Math.cos(A) * 0.18, -H[1] + Math.sin(A) * 0.18, A, hd, lw, a.hs || 1, a.flip ?? (q > 0 ? 1 : -1));
      a.post && a.post(g, [H[0] + Math.cos(A) * 0.5, -H[1] + Math.sin(A) * 0.5], A, lw);
    };
    const far = Math.abs(s) > 0.3 ? s > 0 ? -1 : 1 : 0, isF = (q) => (q < 0 ? p.L : p.R)?.front;
    if (far && !isF(far)) arm(far, 1);
    for (const q of [-1, 1]) {
      const lx = q * 0.85 + s * 0.05, ly = w === void 0 ? 0 : Math.max(0, -q * wk) * 0.35;
      Fx(g, [[lx, -1.55, 0.85], [lx + q * 0.2, -0.55 - ly, 0.58]], 26, 0.07, lin2(g, 0, -2, 0, 0, GC.a, GC.b), lw);
      g.beginPath();
      g.ellipse(lx + q * 0.28 + s * 0.25, -0.26 - ly, 0.62, 0.28, 0, 0, 7);
      fi(g, GC.sk2, lw);
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.arc(lx + q * 0.28 + s * 0.25 + (i - 1.5) * 0.27, -0.16 - ly, 0.15, 0, 7);
        fi(g, GC.sk, lw * 0.7);
      }
    }
    const T = [[0, -1.75, 1.32], [s * 0.12, -3.2, 1.62]];
    Fx(g, T, 54, (x, yy) => yy < -3.6 ? 0.05 : 0.09, body, lw);
    g.save();
    g.beginPath();
    fur(g, T, 54, () => 0.09);
    g.clip();
    g.fillStyle = "rgba(26,14,50,.32)";
    g.beginPath();
    g.rect(-9, -9, 18, 18);
    g.ellipse(0.35, -2.8, 1.55, 2.4, 0, 0, 7);
    g.fill("evenodd");
    rad(g, -0.9, -4.2, 1.6, "#a99ad0", 0.5);
    coat(g, -2, -5, 4, 4.8, 230, 3, (x, y2) => [x * 0.4, 1], 0.42, GC.h, "#1a1230", 0.5, 0.036);
    {
      const x = s * 0.62, c = lin2(g, 0, -3.9, 0, -1.6, GC.skh, GC.sk, GC.sk2);
      g.beginPath();
      g.moveTo(x - 1, -3.45);
      g.bezierCurveTo(x - 1.05, -2.5, x - 0.35, -2.35, x, -2.62);
      g.bezierCurveTo(x + 0.35, -2.35, x + 1.05, -2.5, x + 1, -3.45);
      g.quadraticCurveTo(x, -4.1, x - 1, -3.45);
      fi(g, c, lw * 0.7, "#2f2646");
      g.beginPath();
      g.moveTo(x, -3.6);
      g.lineTo(x, -2.7);
      ink3(g, lw * 0.7, "#2f2646");
      g.beginPath();
      g.ellipse(x, -1.7, 0.78, 0.72, 0, 0, 7);
      g.fillStyle = lin2(g, 0, -2.4, 0, -1, GC.sk, GC.sk2);
      g.globalAlpha = 0.75;
      g.fill();
      g.globalAlpha = 1;
    }
    g.restore();
    if (p.tie) {
      const x = s * 0.62;
      g.beginPath();
      g.moveTo(x - 0.2, -3.75);
      g.lineTo(x + 0.2, -3.75);
      g.lineTo(x + 0.12, -3.5);
      g.lineTo(x + 0.26, -2.5);
      g.lineTo(x, -2.2);
      g.lineTo(x - 0.26, -2.5);
      g.lineTo(x - 0.12, -3.5);
      g.closePath();
      fi(g, "#e2362c", lw);
    }
    for (const q of [-1, 1]) if (q != far && !isF(q)) arm(q);
    gHead(g, s * 0.55 + (f.dx || 0), -4.62 - br + (f.dy || 0), { ...f, yaw: f.yaw ?? p.yaw ?? 0 }, lw, p);
    for (const q of [-1, 1]) if (isF(q)) arm(q);
    p.after && p.after(g, { lw, hd: [s * 0.55, -4.62] });
    g.restore();
  }
  function gHead(g, x, y, f, lw, p) {
    const Y = f.yaw * D5, s = Math.sin(Y), pt = (f.pitch || 0) * 0.012;
    g.save();
    g.translate(x, y);
    g.rotate((f.tilt || 0) * D5);
    for (const q of [-1, 1]) {
      const e = q * 0.96 * mix(1, 0.85, Math.abs(s)) - s * 0.28;
      g.beginPath();
      g.ellipse(e, 0.05, 0.19, 0.25, 0, 0, 7);
      fi(g, GC.sk, lw);
      g.beginPath();
      g.ellipse(e, 0.06, 0.09, 0.13, 0, 0, 7);
      g.fillStyle = GC.sk2;
      g.fill();
    }
    const sk = [[0, -0.2, 0.98], [-s * 0.12, -0.72, 0.62], [s * 0.18, 0.32, 0.82]];
    Fx(g, sk, 40, (a, b) => b < -0.7 ? 0.05 : 0.06, lin2(g, 0, -1.4, 0, 1, GC.h, GC.a, GC.b), lw);
    for (let i = 0; i < 9; i++) strand(g, (i - 4) * 0.17 - s * 0.1, -1.15 + Math.abs(i - 4) * 0.07, -(i - 4) * 0.12, 0.3, 0.08, i % 2 ? "#8a7cb4" : "#1a1230", 0.45);
    g.save();
    g.beginPath();
    fur(g, sk, 40, () => 0.05);
    g.clip();
    coat(g, -1.2, -1.5, 2.4, 2.8, 90, 5, (a, b) => [a * 0.9, b * 0.6 + 0.3], 0.24, "#8a7cb4", "#1a1230", 0.55, 0.026);
    g.restore();
    const X = s * 0.42, yy = -pt * 3;
    g.beginPath();
    g.moveTo(X - 0.72, -0.28 + yy);
    g.bezierCurveTo(X - 0.72, -0.72 + yy, X - 0.1, -0.66 + yy, X, -0.44 + yy);
    g.bezierCurveTo(X + 0.1, -0.66 + yy, X + 0.72, -0.72 + yy, X + 0.72, -0.28 + yy);
    g.bezierCurveTo(X + 0.74, 0.1, X + 0.8 + s * 0.1, 0.42, X + 0.66 + s * 0.15, 0.7);
    g.bezierCurveTo(X + 0.45 + s * 0.2, 1.1, X - 0.45 + s * 0.2, 1.1, X - 0.66 + s * 0.15, 0.7);
    g.bezierCurveTo(X - 0.8 + s * 0.1, 0.42, X - 0.74, 0.1, X - 0.72, -0.28 + yy);
    g.closePath();
    fi(g, lin2(g, 0, -0.6, 0, 1, GC.skh, GC.sk, GC.sk2), lw * 0.9);
    g.beginPath();
    g.moveTo(X - 0.74, -0.2 + yy);
    g.quadraticCurveTo(X - 0.42, -0.56 + yy, X, -0.3 + yy);
    g.quadraticCurveTo(X + 0.42, -0.56 + yy, X + 0.74, -0.2 + yy);
    g.quadraticCurveTo(X + 0.4, -0.34 + yy, X, -0.16 + yy);
    g.quadraticCurveTo(X - 0.4, -0.34 + yy, X - 0.74, -0.2 + yy);
    g.closePath();
    g.fillStyle = GC.sk2;
    g.fill();
    for (const q of [-1, 1]) {
      const ex = X + q * 0.36 + s * 0.05;
      g.save();
      g.translate(ex, -0.05 + yy);
      g.scale(0.86 * (1 - 0.25 * Math.max(0, -q * s)), 0.86);
      iris(g, 0, 0, q, { w: 0.27, h: 0.27, iris: "#8a4a1e", iris2: "#e0a04a", pup: "round", ang: -0.05, skin: GC.sk, rim: 1.6 }, { lid: 0.28, ...f, happy: f.happy }, lw);
      g.restore();
      brow2(g, f, q, ex, -0.42 + yy, 0.26, "#1a1230", 0.12);
    }
    const mx = X + s * 0.24;
    g.beginPath();
    g.ellipse(mx, 0.36, 0.36, 0.2, 0, 0, 7);
    fi(g, GC.sk2, lw * 0.8);
    for (const q of [-1, 1]) {
      g.beginPath();
      g.ellipse(mx + q * 0.15, 0.37, 0.1, 0.075, q * 0.4, 0, 7);
      g.fillStyle = "#1a0f2a";
      g.fill();
    }
    for (const q of [-1, 1]) {
      for (const j of [0, 1]) {
        g.beginPath();
        g.moveTo(X + q * (0.2 + j * 0.06), 0.14 + j * 0.09 + yy);
        g.quadraticCurveTo(X + q * (0.42 + j * 0.05), 0.2 + j * 0.12 + yy, X + q * (0.58 + j * 0.02), 0.1 + j * 0.13 + yy);
        ink3(g, lw * 0.6, "#43395a");
      }
      g.beginPath();
      g.moveTo(mx + q * 0.36, 0.42);
      g.quadraticCurveTo(mx + q * 0.5, 0.62, mx + q * 0.44, 0.8);
      ink3(g, lw * 0.7, "#43395a");
    }
    rad(g, mx - 0.1, 0.27, 0.16, "#c9bfe0", 0.7, 1.6, 0.5);
    rad(g, X, -0.36 + yy, 0.3, "#b4a8cc", 0.5, 1.6, 0.4);
    maw2(g, mx, 0.72, 0.34, f.open || 0, lw, f.smile ?? 0.35);
    if (p.specs) {
      for (const q of [-1, 1]) {
        g.beginPath();
        g.ellipse(X + q * 0.36 + s * 0.05, 0 + yy, 0.32, 0.27, 0, 0, 7);
        g.fillStyle = "rgba(220,240,255,.28)";
        g.fill();
        ink3(g, lw * 1.5, "#f3b61f");
      }
      g.beginPath();
      g.moveTo(X - 0.05, 0 + yy);
      g.lineTo(X + 0.09, 0 + yy);
      ink3(g, lw * 1.5, "#f3b61f");
    }
    g.restore();
  }
  var EL = { a: "#a7a2bc", b: "#7a7494", h: "#cfcbe0", in: "#e8b4c0", dk: "#67617f" };
  function trunk(g, P, lw, dk) {
    const n = 26, B = (t) => {
      const u = 1 - t;
      return [0, 1].map((i) => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]);
    }, L = [], R = [], C = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = B(Math.max(0, t - 0.02)), b = B(Math.min(1, t + 0.02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = mix(0.58, 0.2, t ** 0.8), c = B(t), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      L.push([c[0] + nx * w, c[1] + ny * w]);
      R.push([c[0] - nx * w, c[1] - ny * w]);
      C.push([c, nx, ny, w]);
    }
    const sh = () => {
      g.beginPath();
      g.moveTo(...L[0]);
      L.forEach((q) => g.lineTo(...q));
      const e2 = C[n], a = Math.atan2(L[n][1] - e2[0][1], L[n][0] - e2[0][0]);
      g.arc(e2[0][0], e2[0][1], e2[3], a, a + PI2, a > 0 ? true : true);
      R.slice().reverse().forEach((q) => g.lineTo(...q));
    };
    g.lineJoin = "round";
    sh();
    ink3(g, lw * 2);
    sh();
    g.fillStyle = lin2(g, P[0][0] - 0.6, 0, P[0][0] + 0.9, 0, EL.b, EL.a, EL.h);
    g.fill();
    for (let i = 2; i < n; i += 2) {
      const [c, nx, ny, w] = C[i];
      g.beginPath();
      g.moveTo(c[0] + nx * w * 0.92, c[1] + ny * w * 0.92);
      g.quadraticCurveTo(c[0] + ny * 0.09, c[1] - nx * 0.09, c[0] - nx * w * 0.4, c[1] - ny * w * 0.4);
      ink3(g, lw * 0.6, EL.dk);
    }
    const e = C[n];
    g.beginPath();
    g.ellipse(e[0][0] - e[2] * -0, e[0][1], 0.1, 0.1, 0, 0, 7);
    g.fillStyle = EL.dk;
    g.fill();
  }
  function elephant(g, p, o) {
    const lw = o.lw * 1.15, t = p.t || 0, f = p.f || {}, br = Math.sin(t * 1.5) * 0.025, w = p.walk, ph = w === void 0 ? 0 : w * 1.5;
    g.save();
    g.scale(p.dir || 1, 1);
    const leg2 = (x, k, dk) => {
      const s = w === void 0 ? 0 : Math.sin(ph + k), up2 = w === void 0 ? 0 : Math.max(0, Math.cos(ph + k)) * 0.3, fx = x + s * 0.4;
      const sh = () => {
        g.beginPath();
        g.moveTo(x - 0.72, -2.6);
        g.quadraticCurveTo(fx - 0.56, -1.4, fx - 0.58, -up2 - 0.1);
        g.quadraticCurveTo(fx, 0.1 - up2, fx + 0.62, -up2 - 0.1);
        g.quadraticCurveTo(fx + 0.52, -1.4, x + 0.72, -2.6);
        dk && g.closePath();
      };
      sh();
      dk ? ink3(g, lw * 2) : (g.save(), g.beginPath(), g.rect(-9, -1.95, 18, 9), g.clip(), sh(), ink3(g, lw * 2), g.restore());
      g.beginPath();
      sh();
      g.fillStyle = dk ? EL.dk : lin2(g, 0, -2.7, 0, 0, "#908aa9", EL.a, EL.b);
      g.fill();
      if (!dk) {
        g.beginPath();
        g.ellipse(x, -2.55, 0.72, 0.5, 0, 0, 7);
        g.fillStyle = "#908aa9";
        g.fill();
      }
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.ellipse(fx + (i - 1) * 0.36 + 0.06, -up2 - 0.14, 0.16, 0.13, 0, PI2, 0);
        fi(g, "#f3ecf6", lw * 0.6);
      }
      for (const y of [-1.5, -1.15]) {
        g.beginPath();
        g.moveTo(fx - 0.4, y);
        g.quadraticCurveTo(fx, y + 0.12, fx + 0.38, y);
        ink3(g, lw * 0.55, EL.dk);
      }
    };
    leg2(-2.4, PI2, 1);
    leg2(0.35, 0, 1);
    g.beginPath();
    g.moveTo(-3.55, -3.6);
    g.quadraticCurveTo(-4.1, -2.9, -3.95 + 0.15 * Math.sin(t * 2), -1.9);
    ink3(g, 0.2 + lw * 2);
    ink3(g, 0.2, EL.b);
    g.beginPath();
    fur(g, [[-3.95 + 0.15 * Math.sin(t * 2), -1.75, 0.17]], 10, () => 0.08);
    fi(g, "#4a4460", lw);
    const B = () => {
      g.beginPath();
      g.moveTo(-3.7, -3);
      g.bezierCurveTo(-3.9, -4.9, -2.4, -5.35 - br, -1.2, -5.15 - br);
      g.bezierCurveTo(0.2, -5, 1.2, -4.8, 1.3, -3.4);
      g.bezierCurveTo(1.35, -2.2, 0.6, -1.75, -0.8, -1.7);
      g.bezierCurveTo(-2.2, -1.65, -3.5, -1.75, -3.7, -3);
      g.closePath();
    };
    B();
    ink3(g, lw * 2);
    B();
    g.fillStyle = lin2(g, 0, -5.2, 0, -1.7, EL.h, EL.a, EL.b);
    g.fill();
    g.save();
    B();
    g.clip();
    g.fillStyle = "rgba(70,40,110,.2)";
    g.beginPath();
    g.rect(-9, -9, 18, 18);
    g.ellipse(-0.9, -3.75, 2.5, 1.75, 0, 0, 7);
    g.fill("evenodd");
    g.restore();
    g.save();
    B();
    g.clip();
    rad(g, -1.4, -4.9, 1.7, "#f2eefc", 0.6, 1.5, 0.5);
    rad(g, 0.8, -2.3, 1.3, "#5a4a80", 0.35);
    {
      const R = [3, 8, 1, 6, 9, 2, 7, 4, 0, 5];
      for (let i = 0; i < 54; i++) {
        const x = -3.6 + i % 9 * 0.55 + R[i % 10] * 0.03, y = -4.8 + (i / 9 | 0) * 0.55 + R[i * 3 % 10] * 0.03, l = 0.2 + R[i * 7 % 10] * 0.025;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + l * 0.5, y + 0.06, x + l, y - 0.02);
        g.globalAlpha = 0.32;
        ink3(g, 0.028, EL.dk);
        if (i % 3 == 0) {
          g.beginPath();
          g.moveTo(x + l, y - 0.02);
          g.lineTo(x + l * 1.15, y + 0.16);
          ink3(g, 0.022, EL.dk);
        }
        g.globalAlpha = 1;
      }
    }
    g.restore();
    for (const [x, y, l] of [[-2.6, -3.4, 0.5], [-2.3, -2.9, 0.4], [-1, -2.6, 0.45], [-3, -2.6, 0.3]]) {
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + l / 2, y + 0.12, x + l, y);
      ink3(g, lw * 0.55, EL.dk);
    }
    leg2(-3, 0);
    leg2(-0.3, PI2);
    g.save();
    g.translate(1.35, -4.35 - br + (f.dy || 0));
    g.rotate((f.tilt || 0) * D5);
    const fl = p.ear || 0, ea = 0.12 * Math.sin(t * 1.7) + fl * 0.28;
    const ear = (X, sx, dk) => {
      g.save();
      g.translate(X, -0.35);
      g.scale(sx * (1 + fl * 0.15) * (1 + ea * 0.3), 1 + fl * 0.08);
      g.rotate(-ea * 0.4);
      const S = () => {
        g.beginPath();
        g.moveTo(0.1, -0.55);
        g.bezierCurveTo(-0.6, -1.5, -2.1, -1.2, -2.05, 0.1);
        g.bezierCurveTo(-2, 1, -1.35, 1.75, -0.75, 1.85);
        g.bezierCurveTo(-0.2, 1.8, 0.1, 1, 0.1, 0.4);
        g.closePath();
      };
      S();
      ink3(g, lw * 2 / Math.max(0.5, Math.abs(sx)));
      S();
      g.fillStyle = dk ? EL.dk : lin2(g, 0, -1.2, 0, 1.8, EL.h, EL.a);
      g.fill();
      g.beginPath();
      g.moveTo(-0.1, -0.4);
      g.bezierCurveTo(-0.6, -1.1, -1.75, -0.9, -1.72, 0.1);
      g.bezierCurveTo(-1.65, 0.85, -1.2, 1.35, -0.75, 1.45);
      g.bezierCurveTo(-0.35, 1.35, -0.12, 0.8, -0.1, 0.3);
      g.closePath();
      g.fillStyle = dk ? "#a87e98" : EL.in;
      g.globalAlpha = 0.75;
      g.fill();
      g.globalAlpha = 1;
      for (const [a, b, c, d] of [[-0.5, -0.1, -1.5, -0.3], [-0.5, 0.1, -1.5, 0.4], [-0.5, 0.3, -1.1, 1.1], [-0.4, 0.4, -0.6, 1.2]]) {
        g.beginPath();
        g.moveTo(a, b);
        g.quadraticCurveTo((a + c) / 2, (b + d) / 2 - 0.14, c, d);
        ink3(g, lw * 0.5, "#c98aa4");
        g.beginPath();
        g.moveTo((a + c) / 2, (b + d) / 2 - 0.07);
        g.lineTo((a + c) / 2 - 0.2, (b + d) / 2 + 0.18);
        ink3(g, lw * 0.4, "#c98aa4");
      }
      if (!dk) rad(g, -0.9, -0.75, 0.9, "#ffffff", 0.3, 1.2, 0.6);
      g.restore();
    };
    ear(0.75, -0.55, 1);
    const H = () => {
      g.beginPath();
      g.moveTo(-0.95, -0.1);
      g.bezierCurveTo(-1, -1.35, 0.1, -1.6, 0.65, -1.25);
      g.bezierCurveTo(1.25, -0.95, 1.3, -0.2, 1.28, 0.35);
      g.bezierCurveTo(1.2, 1.05, 0.5, 1.35, -0.1, 1.15);
      g.bezierCurveTo(-0.7, 0.95, -0.95, 0.5, -0.95, -0.1);
      g.closePath();
    };
    H();
    ink3(g, lw * 2);
    H();
    g.fillStyle = lin2(g, 0, -1.5, 0, 1.3, EL.h, EL.a, EL.b);
    g.fill();
    rad(g, 0.35, -0.95, 0.8, "#ffffff", 0.4, 1.2, 0.6);
    for (let i = 0; i < 9; i++) hair(g, -0.3 + i * 0.12, -1.35 + Math.abs(i - 4) * 0.03, -PI2 / 2 + (i - 4) * 0.1, 0.24, 0.02, EL.dk, 0.8);
    for (const [a, b] of [[0, 0.35], [0.1, 0.5], [-0.02, 0.62]]) {
      g.beginPath();
      g.moveTo(a, b);
      g.quadraticCurveTo(a + 0.2, b + 0.08, a + 0.4, b);
      ink3(g, lw * 0.45, EL.dk);
    }
    maw2(g, 0.45, 1, 0.32, f.open || 0, lw, 0.5);
    const tr = p.tr || [2.3 + 0.15 * Math.sin(t * 1.1), -3.45 + 0.1 * Math.sin(t * 1.4)], q = p.tr ? [tr[0] - 1.35, -tr[1] + 4.35 + br] : [1.75 + 0.12 * Math.sin(t * 1.1), 3.35];
    const tk = (x, c) => {
      g.beginPath();
      g.moveTo(x, 0.62);
      g.quadraticCurveTo(x + 0.28, 1.3, x + 0.98, 1.12);
      g.quadraticCurveTo(x + 0.5, 1.02, x + 0.3, 0.52);
      g.closePath();
      fi(g, c, lw);
    };
    tk(0.86, "#e6dcc8");
    const up = q[1] < 0.3;
    trunk(g, [[0.95, 0.12], [1.55 + (up ? 0.5 : 0), 1], p.tr ? [mix(1.5, q[0], 0.55) + (p.cx || 0), mix(1.8, q[1], 0.5) + 0.9 + (p.cy || 0)] : [1, 2.3], q], lw);
    tk(0.42, "#fffaf0");
    g.save();
    g.translate(0.38, -0.28);
    for (const k of [1, 1.3]) {
      g.beginPath();
      g.arc(0, 0.06, 0.3 * k, 0.3, 2.6);
      ink3(g, lw * 0.5, EL.dk);
    }
    iris(g, 0, 0, 1, { w: 0.27, h: 0.25, iris: "#7a4a20", iris2: "#f0b45a", pup: "round", ang: 0.08, skin: EL.a, rim: 1.8 }, f, lw);
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(0.12 + i * 0.08, -0.18 + i * 0.05);
      g.lineTo(0.24 + i * 0.1, -0.34 + i * 0.08);
      ink3(g, 0.045);
    }
    g.restore();
    brow2(g, f, 1, 0.38, -0.78, 0.26, EL.dk, 0.1);
    for (const y of [-1.1, -0.95]) {
      g.beginPath();
      g.moveTo(0.35, y);
      g.quadraticCurveTo(0.7, y - 0.08, 0.98, y + 0.1);
      ink3(g, lw * 0.5, EL.dk);
    }
    ear(-0.25, 1);
    g.restore();
    p.after && p.after(g, { lw });
    g.restore();
  }
  function wing(g, s, a, L, lw, C = ["#6b3f24", "#8f5a34", "#b98250", "#42240f"], fold = 0, bend = 0) {
    g.save();
    g.scale(s * L, L);
    lw /= L;
    const A = -a * D5, B = A + 0.55 + bend * D5 - fold * 0, E = [Math.cos(A) * 0.42, Math.sin(A) * 0.42], W = [E[0] + Math.cos(A - 0.35) * 0.36 * (1 - fold * 0.5), E[1] + Math.sin(A - 0.35) * 0.36 * (1 - fold * 0.5)];
    const f = (x, y, an, l, w, c) => {
      g.save();
      g.translate(x, y);
      g.rotate(an);
      g.beginPath();
      g.moveTo(0, -w * 0.5);
      g.bezierCurveTo(l * 0.5, -w * 1.05, l * 0.92, -w * 0.95, l, 0);
      g.bezierCurveTo(l * 0.9, w * 0.8, l * 0.4, w, 0, w * 0.5);
      g.closePath();
      ink3(g, lw * 1.7);
      g.fillStyle = c;
      g.fill();
      g.beginPath();
      g.moveTo(l * 0.1, 0);
      g.lineTo(l * 0.9, 0);
      ink3(g, lw * 0.45, C[3]);
      g.restore();
    };
    const n = 8, m = 7;
    for (let i = 0; i < m; i++) {
      const k = i / (m - 1);
      f(mix(0.02, W[0], k * 0.95), mix(0, W[1], k * 0.95), mix(PI2 * 0.62, B + 0.62, k) * (1 - fold * 0), mix(0.52, 0.72, k) * (1 - fold * 0.25), 0.075, i % 2 ? C[0] : C[1]);
    }
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      f(W[0], W[1], mix(B + 0.55, A - 0.42, k), mix(0.72, 0.92, Math.sin(k * 2.2)) * (1 - fold * 0.35), 0.072, k < 0.5 ? C[0] : i % 2 ? C[0] : C[1]);
    }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) {
      const k = i / 8, x = k < 0.5 ? mix(0, E[0], k * 2) : mix(E[0], W[0], k * 2 - 1), y = k < 0.5 ? mix(0, E[1], k * 2) : mix(E[1], W[1], k * 2 - 1);
      f(x, y, mix(PI2 * 0.55, B + 0.35, k), 0.34 - r * 0.13, 0.07, r ? C[2] : C[1]);
    }
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(E[0], E[1] - 0.06, W[0], W[1]);
    g.lineCap = "round";
    ink3(g, 0.15 + lw * 1.6);
    ink3(g, 0.15, C[2]);
    g.restore();
  }
  function eagle(g, p, o) {
    const lw = o.lw * 1.1, t = p.t || 0, f = p.f || {}, s = Math.sin((p.yaw || 0) * D5), fl = p.fly, d = s >= 0 ? 1 : -1, br = Math.sin(t * 2) * 0.02, up = fl === void 0 ? 0 : 0.6;
    g.save();
    g.translate(0, -up);
    if (fl !== void 0) {
      for (const q of [-1, 1]) {
        g.save();
        g.translate(q * 0.45, -2.15);
        wing(g, q, fl + (q > 0 ? 1 : -1) * (p.bank || 0), 4.4, lw, void 0, 0, p.wb || 0);
        g.restore();
      }
    }
    for (const q of [-1, 0, 1]) {
      g.save();
      g.translate(-s * 0.35, -0.75);
      g.rotate(PI2 / 2 + q * 0.24 + s * 0.35);
      g.beginPath();
      g.moveTo(-0.1, -0.2);
      g.quadraticCurveTo(0.9, -0.34, 1.25, 0);
      g.quadraticCurveTo(0.9, 0.34, -0.1, 0.2);
      g.closePath();
      fi(g, "#fffaf4", lw);
      g.restore();
    }
    for (const q of [-1, 1]) {
      const x = q * 0.38 + s * 0.1, y = fl === void 0 ? -0.02 : -0.12;
      g.beginPath();
      g.moveTo(x, -0.7);
      g.lineTo(x + (fl === void 0 ? 0 : s * 0.2), y - 0.12);
      ink3(g, 0.24 + lw * 2);
      ink3(g, 0.24, "#ffc22e");
      for (let i = -1; i <= 1; i++) {
        const a = PI2 / 2 + i * 0.75 - (fl === void 0 ? 0 : 0.1);
        g.beginPath();
        g.moveTo(x, y - 0.16);
        g.lineTo(x + Math.cos(a) * 0.3, y - 0.16 + Math.sin(a) * 0.17);
        ink3(g, 0.15 + lw * 2);
        ink3(g, 0.15, "#ffc22e");
        claw(g, x + Math.cos(a) * 0.3, y - 0.16 + Math.sin(a) * 0.17, a, 0.26, lw, "#3a2a3a");
      }
    }
    const c = lin2(g, 0, -3, 0, -0.4, "#a06a3c", "#7a4826", "#4e2a14");
    Fx(g, [[0, -1.35, 0.92], [s * 0.15, -2.2 - br, 0.74]], 36, 0.09, c, lw);
    g.save();
    g.beginPath();
    fur(g, [[0, -1.35, 0.92], [s * 0.15, -2.2 - br, 0.74]], 36, () => 0.09);
    g.clip();
    for (let j = 9; j >= 0; j--) {
      const y = -2.75 + j * 0.26 - br, n = 7;
      for (let i = 0; i <= n; i++) {
        const x = s * 0.15 * (1 - j / 9) + (i - n / 2 + j % 2 * 0.5) * 0.3, w = 0.17;
        g.beginPath();
        g.moveTo(x - w, y - 0.1);
        g.quadraticCurveTo(x - w, y + 0.2, x, y + 0.34);
        g.quadraticCurveTo(x + w, y + 0.2, x + w, y - 0.1);
        g.closePath();
        g.fillStyle = lin2(g, 0, y - 0.1, 0, y + 0.34, "#5e3419", (i + j) % 3 ? "#8f5a34" : "#a86e42");
        g.fill();
        ink3(g, lw * 0.45, "#3a1e0c");
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + 0.28);
        ink3(g, 0.018, "#c99a6a");
      }
    }
    rad(g, -0.5, -2.2, 0.9, "#ffd9a0", 0.3);
    g.restore();
    if (fl === void 0) for (const q of [-1, 1]) {
      g.beginPath();
      g.moveTo(q * 0.55 + s * 0.1, -2.5);
      g.bezierCurveTo(q * 1.25, -2.4, q * 1.22, -1, q * 0.62 - s * 0.15, -0.35);
      g.bezierCurveTo(q * 0.55, -1.2, q * 0.4, -1.9, q * 0.55 + s * 0.1, -2.5);
      g.closePath();
      fi(g, lin2(g, 0, -2.5, 0, -0.4, "#8f5a34", "#5a3219"), lw);
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(q * (0.62 + i * 0.12), -1.9 + i * 0.2);
        g.quadraticCurveTo(q * 0.95, -1.3 + i * 0.15, q * 0.75, -0.8);
        ink3(g, lw * 0.55, "#42240f");
      }
    }
    g.save();
    g.translate(s * 0.32 + (f.dx || 0), -3.05 - br + (f.dy || 0));
    g.rotate((f.tilt || 0) * D5);
    Fx(g, [[0, -0.12, 0.72], [-s * 0.05, 0.45, 0.66]], 34, (x, y) => y > 0.5 ? 0.16 : 0.05, lin2(g, 0, -0.9, 0, 1, "#ffffff", "#ffffff", "#d9d0ea"), lw);
    g.save();
    g.beginPath();
    fur(g, [[0, -0.12, 0.72], [-s * 0.05, 0.45, 0.66]], 34, () => 0.1);
    g.clip();
    coat(g, -0.9, -0.95, 1.8, 2.2, 90, 4, (a, b) => [a * 0.8, b * 0.4 + 0.7], 0.3, "#fff", "#b9aed2", 0.6, 0.026);
    g.restore();
    const X = s * 0.38;
    for (const q of [-1, 1]) {
      const w = 1 - 0.55 * Math.max(0, -q * s);
      g.save();
      g.translate(X + q * 0.28, -0.16);
      g.scale(0.72 * w, 0.72);
      iris(g, 0, 0, q, { w: 0.27, h: 0.27, iris: "#e88a12", iris2: "#fff07a", pup: "round", ang: -0.2, skin: "#e8e0f0", rim: 1.8 }, { ...f, pup: 0.75 }, lw);
      g.restore();
      g.beginPath();
      g.moveTo(X + q * 0.06, -0.28);
      g.lineTo(X + q * 0.56 * w, -0.5 + (f.calm ? 0.1 : 0));
      ink3(g, 0.13);
    }
    const op = f.open || 0, bx = X + s * 0.2;
    if (op > 0.05) {
      g.beginPath();
      g.moveTo(bx - 0.2, 0.16);
      g.quadraticCurveTo(bx + s * 0.3, 0.36 + op * 0.55, bx + 0.02 + s * 0.35, 0.42 + op * 0.5);
      g.quadraticCurveTo(bx + 0.2, 0.3, bx + 0.2, 0.14);
      g.closePath();
      fi(g, "#c4304a", lw);
      g.beginPath();
      g.moveTo(bx - 0.18, 0.3 + op * 0.12);
      g.quadraticCurveTo(bx + s * 0.2, 0.44 + op * 0.62, bx + 0.02 + s * 0.35, 0.4 + op * 0.55);
      g.quadraticCurveTo(bx + 0.2, 0.4 + op * 0.3, bx + 0.18, 0.26);
      ink3(g, 0.13 + lw * 2);
      ink3(g, 0.13, "#ffb51f");
    }
    g.beginPath();
    g.moveTo(bx - 0.27, 0);
    g.quadraticCurveTo(bx, -0.2, bx + 0.27, 0);
    g.bezierCurveTo(bx + 0.32 + s * 0.3, 0.12, bx + s * 0.55 + 0.1, 0.35, bx + s * 0.42, 0.62);
    g.bezierCurveTo(bx + s * 0.3 - 0.02, 0.36, bx - 0.1, 0.34, bx - 0.27, 0.18);
    g.closePath();
    fi(g, lin2(g, 0, -0.1, 0, 0.6, "#ffe06a", "#ffa81a"), lw);
    g.beginPath();
    g.ellipse(bx + s * 0.2, 0.08, 0.05, 0.03, 0, 0, 7);
    g.fillStyle = I3;
    g.fill();
    g.restore();
    p.after && p.after(g, { lw });
    g.restore();
  }
  var BA = { cheetah: { c: ["#ffe08e", "#ffc24e", "#e8973a"], r: [0.34, 0.29, 0.26], sp: "#3a1a34", p: "#ffd98a" }, cat: { c: ["#ffc684", "#ff9d42", "#dd7420"], r: [0.32, 0.27, 0.25], st: "#c9581a", p: "#fff2e0" }, lion: { c: ["#ffd484", "#f2b04a", "#cf8428"], r: [0.42, 0.36, 0.33], p: "#ffd890" }, sloth: { c: ["#d2b394", "#a8866a", "#76583f"], r: [0.36, 0.31, 0.27], long: 1 }, elephant: { c: [EL.h, EL.a, EL.b], r: [0.4, 0.36, 0.36], nail: 1 }, skunk: { c: ["#7a6b96", "#4a3e60", "#2a2040"], r: [0.34, 0.3, 0.27], bk: 1, p: "#5a4c74" }, frog: { c: ["#a8ec7c", "#6cc24e", "#4c9a3a"], r: [0.24, 0.19, 0.17], smooth: 1, pad: 1 } };

  // beasts.js
  var F = { bear, cheetah, gorilla, elephant, eagle };
  window.beasts = () => document.querySelectorAll("canvas[data-b]").forEach((c) => {
    const g = c.getContext("2d"), u = +c.dataset.u;
    g.translate(c.width * (+c.dataset.x || 0.5), c.height * (+c.dataset.y || 0.96));
    g.scale(u, u);
    F[c.dataset.b](g, JSON.parse(c.dataset.p || "{}"), { lw: 0.09 });
  });
})();
