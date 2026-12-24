const canvas = document.getElementById("celebration");
const ctx = canvas.getContext("2d");
const button = document.getElementById("celebrate");
let width = 0, height = 0, ratio = 1, bits = [];

function resize() {
  ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 600 ? 1.5 : 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
window.addEventListener("resize", resize);
resize();

function celebrate(x = width * 0.5, y = height * 0.34) {
  const colors = ["#b83b32", "#d9a84e", "#f1d8a5", "#496d62", "#e58b78", "#fff3d6"];
  for (let i = 0; i < 100; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.2 + Math.random() * 5.2;
    bits.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      gravity: 0.045 + Math.random() * 0.05,
      size: 2 + Math.random() * 5,
      spin: (Math.random() - 0.5) * 0.22,
      rotation: Math.random() * 6.28,
      life: 1,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: Math.random() > 0.5 ? "rect" : "circle"
    });
  }
}

function animate() {
  const intro = document.querySelector("canvas[role=img]");
  if (intro && intro.style.opacity !== "0") return requestAnimationFrame(animate);
  ctx.clearRect(0, 0, width, height);
  bits = bits.filter(bit => bit.life > 0);
  for (const bit of bits) {
    bit.x += bit.vx;
    bit.y += bit.vy;
    bit.vy += bit.gravity;
    bit.vx *= 0.992;
    bit.rotation += bit.spin;
    bit.life -= 0.008;
    ctx.save();
    ctx.translate(bit.x, bit.y);
    ctx.rotate(bit.rotation);
    ctx.globalAlpha = Math.max(0, bit.life);
    ctx.fillStyle = bit.color;
    if (bit.shape === "rect") {
      ctx.fillRect(-bit.size, -bit.size * 0.55, bit.size * 2, bit.size * 1.1);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, bit.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 0.75;
  petals(ctx, width, height, performance.now() / 1000, 0, 14, 6);
  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}
animate();

button.addEventListener("click", () => {
  celebrate(width * (0.25 + Math.random() * 0.5), height * (0.2 + Math.random() * 0.25));
});
window.addEventListener("pointerdown", event => {
  if (event.target === button) return;
  if (Math.random() > 0.35) celebrate(event.clientX, event.clientY);
});


/* ===== 初日の出フライト:海 → 山 → 日の出 → 動物フィナーレ(カットなしの一続き) ===== */
function petals(c, w, h, time, from, to, scale) {
  const rnd = (i, k) => (((Math.sin(i * k) * 43758.5) % 1) + 1) % 1;
  for (let i = from; i < to; i++) {
    const near = 0.5 + rnd(i, 5.17);
    const x = (rnd(i, 12.99) * w + time * 28 * near + Math.sin(time * 1.3 + i) * 24) % (w + 40) - 20;
    const y = (rnd(i, 78.23) * h + time * 36 * near) % (h + 40) - 20;
    const r = scale * near;
    c.save(); c.translate(x, y); c.rotate(time + i); c.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(time * 2 + i)));
    c.fillStyle = i % 3 ? "#f4a9b8" : "#ffd9df";
    c.beginPath(); c.moveTo(0, r); c.quadraticCurveTo(-r * 1.2, -r * 0.3, -r * 0.25, -r);
    c.lineTo(0, -r * 0.6); c.lineTo(r * 0.25, -r); c.quadraticCurveTo(r * 1.2, -r * 0.3, 0, r); c.fill();
    c.restore();
  }
}

function startFlight() {
  const cv = document.createElement("canvas");
  cv.setAttribute("role", "img");
  cv.setAttribute("aria-label", "海と山を越えて初日の出を迎え、ひつじたちが新年を祝うアニメーション");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:20;touch-action:none;transition:opacity 1.8s";
  document.body.appendChild(cv);
  const g = cv.getContext("2d");
  let W, H, U, t = 0, k = 0, last = null, done = false, sparks = [], nextFire = 0;
  let quality = innerWidth < 600 ? 1.5 : 2, frames = 0, spent = 0, slow = false;
  const fit = () => {
    const r = Math.min(devicePixelRatio || 1, quality);
    W = innerWidth; H = innerHeight; U = Math.min(W, H * 0.7);
    cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
  };
  addEventListener("resize", fit); fit();

  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = (a, b) => { const v = clamp((k - a) / (b - a)); return v * v * (3 - 2 * v); };
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`;
  const shape = (pts, fill) => {
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p));
    g.closePath(); g.fillStyle = fill; g.fill();
  };
  const oval = (x, y, rx, ry, fill, a = 0) => {
    g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fillStyle = fill; g.fill();
  };

  function sheep(x, y, s, phase) {
    const hop = Math.abs(Math.sin(t * 4 + phase)) * s * 0.35;
    oval(x, y + s * 0.95, s * 0.8, s * 0.12, "#0003");
    y -= hop;
    for (const dx of [-0.45, -0.15, 0.15, 0.45]) { g.fillStyle = "#3d312c"; g.fillRect(x + dx * s - s * 0.06, y + s * 0.4, s * 0.12, s * 0.55); }
    for (let i = 0; i < 9; i++) oval(x + Math.cos(i * 0.7) * s * 0.6, y + Math.sin(i * 0.7) * s * 0.42, s * 0.36, s * 0.36, "#fff8e8");
    oval(x, y, s * 0.7, s * 0.52, "#fff8e8");
    oval(x - s * 0.42, y - s * 0.22, s * 0.22, s * 0.1, "#6b5148", -0.5);
    oval(x + s * 0.42, y - s * 0.22, s * 0.22, s * 0.1, "#6b5148", 0.5);
    oval(x, y - s * 0.08, s * 0.33, s * 0.4, "#f2d3b8");
    oval(x, y - s * 0.44, s * 0.3, s * 0.18, "#fff8e8");
    for (const d of [-1, 1]) {
      oval(x + d * s * 0.13, y - s * 0.12, s * 0.045, s * 0.06, "#33251f");
      oval(x + d * s * 0.22, y + s * 0.07, s * 0.07, s * 0.045, "#e98b7c");
    }
    oval(x, y + s * 0.12, s * 0.06, s * 0.035, "#8c5a50");
  }

  // 鶴の翼(手前の大きな翼は「自分の翼」にも使う)
  function wings(x, y, s, phase, color) {
    const f = Math.sin(t * 5 + phase) * s * 0.35;
    for (const d of [-1, 1]) {
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + d * s * 0.5, y - s * 0.4 + f, x + d * s, y + f);
      g.quadraticCurveTo(x + d * s * 0.5, y - s * 0.08 + f, x, y + s * 0.18);
      g.fillStyle = color; g.fill();
    }
  }

  // ---- 歴史の旅:[名前, 地面の色, 目印, まわりのもの] ----
  const ERAS = [
    ["縄文", "#5f7a48", "hut", ["hut", "person", "tree", "fire", "pot", "dog"]],
    ["弥生", "#8c8a4a", "store", ["rice", "person", "rice", "tower", "bell"]],
    ["古墳", "#6f8450", "kofun", ["haniwa", "person", "haniwa", "tree"]],
    ["飛鳥", "#8a8058", "pagoda", ["tree", "person", "hall", "person"]],
    ["奈良", "#9a8660", "daibutsu", ["hall", "person", "deer", "tree"]],
    ["平安", "#7d8c66", "palace", ["sakura", "person", "pond", "person"]],
    ["鎌倉", "#807a52", "daibutsu", ["rider", "house", "rider", "tree"]],
    ["室町", "#647a55", "kinkaku", ["pond", "tree", "house", "person"]],
    ["安土桃山", "#8b7650", "castle", ["rider", "flag", "person", "house"]],
    ["江戸", "#a08a68", "castle", ["house", "person", "sakura", "house"]],
    ["明治", "#8d7a6a", "brick", ["train", "person", "lamp", "brick"]],
    ["大正", "#857668", "brick", ["tram", "person", "lamp", "house"]],
    ["昭和", "#77756c", "redTower", ["house", "person", "bullet", "block"]],
    ["平成", "#5f6670", "skyscraper", ["block", "person", "skyscraper", "bullet"]],
    ["令和", "#52666a", "skyTower", ["skyscraper", "person", "drone", "sakura"]]
  ];
  const EVENTS = [
    ["土器づくりが始まる", "竪穴住居で定住が広がる"],
    ["米づくりが広がる", "239年 卑弥呼が魏に使いを送る"],
    ["大きな前方後円墳がつくられる", "大陸から漢字や技術が伝わる"],
    ["604年 十七条の憲法", "645年 大化の改新"],
    ["710年 平城京に都を移す", "752年 東大寺の大仏開眼"],
    ["794年 平安京に都を移す", "かな文字と『源氏物語』"],
    ["1192年 源頼朝が征夷大将軍に", "1274・1281年 元寇"],
    ["1338年 足利尊氏が征夷大将軍に", "1467年 応仁の乱"],
    ["1582年 本能寺の変", "1590年 豊臣秀吉の天下統一"],
    ["1603年 江戸幕府が開かれる", "1853年 黒船来航"],
    ["1868年 明治維新", "1872年 鉄道開業"],
    ["大正デモクラシー", "1923年 関東大震災"],
    ["1945年 終戦", "1964年 東京五輪・新幹線開業"],
    ["1995年 阪神・淡路大震災", "2011年 東日本大震災"],
    ["2019年 令和に改元", "2021年 東京五輪・2025年 大阪万博"]
  ];
  const SPAN = 15, things = [];
  ERAS.forEach(([, , mark, kinds], e) => {
    const from = 12 + e * SPAN;
    things.push({ d: from + 6, x: e % 2 ? 1.3 : -1.3, kind: mark, i: e, big: 2.2 });
    for (let d = from + 0.5, i = 0; d < from + SPAN - 0.3; d += 0.55, i++)
      things.push({ d, x: ((i * 1.618 + e * 0.3) % 1) * 7 - 3.5, kind: kinds[i % kinds.length], i, big: 1 });
  });
  things.sort((a, b) => b.d - a.d);
  const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x - w / 2, y - h, w, h); };
  const roof = (x, y, w, h, c) => shape([[x - w / 2, y], [x - w * 0.28, y - h], [x + w * 0.28, y - h], [x + w / 2, y]], c);
  const windows = (x, y, w, h, c) => { for (let r = 1; r < 8; r++) for (let q = -1; q <= 1; q++) box(x + q * w * 0.28, y - r * h / 8.5, w * 0.14, h * 0.05, c); };

  function person(x, y, s, i, d) {
    const dir = typeof d === "number" ? d : typeof d === "object" ? 1 : i % 2 ? 1 : -1;
    const move = Math.sin(t * 5 + i), bend = i % 3 === 0 ? Math.abs(move) * s * 0.18 : 0;
    g.strokeStyle = "#3a2a22"; g.lineWidth = s * 0.1; g.beginPath();
    g.moveTo(x - s * 0.15 - move * s * 0.08, y); g.lineTo(x, y - s * 0.4); g.lineTo(x + s * 0.15 + move * s * 0.08, y);
    g.stroke();
    shape([[x - s * 0.2, y - s * 0.32], [x + s * 0.2, y - s * 0.32], [x + s * 0.12, y - s * 0.8 + bend], [x - s * 0.12, y - s * 0.8 + bend]], ["#d8c39a", "#b9774f", "#e9dcc0"][i % 3]);
    oval(x, y - s * 0.93 + bend, s * 0.14, s * 0.15, "#e8bd97");
    oval(x, y - s * 1.03 + bend, s * 0.15, s * 0.09, "#2b1f1a");
    g.beginPath(); g.moveTo(x, y - s * 0.7 + bend); g.lineTo(x + dir * s * 0.35, y - s * (0.6 + move * 0.25)); g.stroke();
    oval(x + dir * s * 0.08, y - s * 0.93 + bend, s * 0.025, s * 0.03, "#2b1f1a");
  }

  const painters = {
    person,
    hut(x, y, s) {
      shape([[x - s, y], [x, y - s * 1.3], [x + s, y]], "#8a6a43");
      shape([[x - s * 0.25, y], [x, y - s * 0.55], [x + s * 0.25, y]], "#33211a");
      g.strokeStyle = "#5d4329"; g.lineWidth = s * 0.07; g.beginPath();
      g.moveTo(x - s * 0.15, y - s * 1.5); g.lineTo(x + s * 0.5, y - s * 0.65);
      g.moveTo(x + s * 0.15, y - s * 1.5); g.lineTo(x - s * 0.5, y - s * 0.65); g.stroke();
    },
    tree(x, y, s) {
      g.fillStyle = "#4a3426"; g.fillRect(x - s * 0.08, y - s * 0.8, s * 0.16, s * 0.8);
      for (const [a, b] of [[0, -1.3], [-0.35, -1], [0.35, -1]]) oval(x + a * s, y + b * s, s * 0.45, s * 0.4, "#3f6a45");
    },
    fire(x, y, s, i) {
      oval(x, y, s * 1.1, s * 0.3, "rgba(255,160,60,.35)");
      const f = 1 + Math.sin(t * 12 + i) * 0.2;
      shape([[x - s * 0.25, y], [x, y - s * 0.7 * f], [x + s * 0.25, y]], "#ff8a2a");
      shape([[x - s * 0.12, y], [x, y - s * 0.4 * f], [x + s * 0.12, y]], "#ffe27a");
      for (let j = 0; j < 4; j++) { const q = (t * 0.4 + j / 4) % 1; oval(x + q * s * 0.6, y - s * (0.8 + q * 2), s * (0.1 + q * 0.25), s * (0.1 + q * 0.2), `rgba(220,220,225,${0.45 * (1 - q)})`); }
      person(x - s * 0.75, y, s * 0.85, i + 1); person(x + s * 0.75, y, s * 0.85, i + 2, -1);
    },
    pot(x, y, s) {
      shape([[x - s * 0.18, y], [x - s * 0.3, y - s * 0.55], [x - s * 0.1, y - s * 0.45], [x, y - s * 0.65], [x + s * 0.1, y - s * 0.45], [x + s * 0.3, y - s * 0.55], [x + s * 0.18, y]], "#a5603d");
    },
    dog(x, y, s) {
      oval(x, y - s * 0.28, s * 0.35, s * 0.17, "#c99b66"); oval(x + s * 0.35, y - s * 0.45, s * 0.16, s * 0.14, "#c99b66");
      g.fillStyle = "#8d6841"; for (const a of [-0.25, 0.2]) g.fillRect(x + a * s, y - s * 0.22, s * 0.08, s * 0.22);
    },
    rice(x, y, s, i) {
      shape([[x - s * 1.2, y], [x + s * 1.2, y], [x + s * 0.9, y - s * 0.55], [x - s * 0.9, y - s * 0.55]], "#6f95a0");
      g.strokeStyle = "#d9c45a"; g.lineWidth = s * 0.05; g.beginPath();
      for (let j = 0; j < 12; j++) {
        const a = x - s * 0.8 + (j % 6) * s * 0.32, b = y - s * (j < 6 ? 0.1 : 0.4);
        g.moveTo(a, b); g.lineTo(a + Math.sin(t * 2 + j) * s * 0.08, b - s * 0.25);
      }
      g.stroke();
      if (i % 2) person(x, y - s * 0.15, s * 0.8, i * 3);
    },
    store(x, y, s) {
      g.fillStyle = "#5d4329"; for (const a of [-0.7, -0.2, 0.3, 0.65]) g.fillRect(x + a * s, y - s * 0.6, s * 0.1, s * 0.6);
      g.fillStyle = "#a77d4f"; g.fillRect(x - s * 0.8, y - s * 1.3, s * 1.6, s * 0.7);
      shape([[x - s, y - s * 1.25], [x - s * 0.6, y - s * 1.95], [x + s * 0.6, y - s * 1.95], [x + s, y - s * 1.25]], "#c9a45c");
    },
    tower(x, y, s, i) {
      g.strokeStyle = "#6b4c30"; g.lineWidth = s * 0.1; g.beginPath();
      for (const d of [-1, 1]) { g.moveTo(x + d * s * 0.6, y); g.lineTo(x + d * s * 0.4, y - s * 2); }
      g.moveTo(x - s * 0.6, y - s * 2); g.lineTo(x + s * 0.6, y - s * 2); g.stroke();
      person(x, y - s * 2, s * 0.8, i);
      shape([[x - s * 0.7, y - s * 2.9], [x, y - s * 3.4], [x + s * 0.7, y - s * 2.9]], "#c9a45c");
    },
    bell(x, y, s, i) {
      shape([[x - s * 0.35, y - s * 0.4], [x - s * 0.2, y - s * 1.3], [x + s * 0.2, y - s * 1.3], [x + s * 0.35, y - s * 0.4]], "#7f9a6e");
      for (const a of [-1, 1]) person(x + a * s * 0.8, y, s * 0.9, i + a, -a);
    },
    kofun(x, y, s) {
      oval(x, y - s * 0.1, s * 0.75, s * 0.55, "#426b3c");
      shape([[x, y - s * 0.4], [x - s * 1.1, y + s * 0.5], [x + s * 1.1, y + s * 0.5]], "#4f7a45");
    },
    haniwa(x, y, s) { box(x, y, s * 0.3, s * 0.6, "#c0724a"); oval(x, y - s * 0.7, s * 0.17, s * 0.19, "#c0724a"); for (const d of [-1, 1]) oval(x + d * s * 0.06, y - s * 0.72, s * 0.03, s * 0.05, "#3a1e14"); },
    hall(x, y, s) { box(x, y, s * 1.6, s * 0.7, "#a8402f"); roof(x, y - s * 0.65, s * 2.3, s * 0.7, "#414a52"); },
    pagoda(x, y, s) { for (let j = 0; j < 5; j++) { const w = s * (1 - j * 0.1); box(x, y - j * s * 0.45, w, s * 0.3, "#a8402f"); roof(x, y - j * s * 0.45 - s * 0.28, w * 1.7, s * 0.2, "#414a52"); } box(x, y - s * 2.2, s * 0.07, s * 0.6, "#d9a84e"); },
    daibutsu(x, y, s) { oval(x, y - s * 0.35, s * 0.8, s * 0.4, "#66877a"); oval(x, y - s * 0.8, s * 0.45, s * 0.55, "#789a8a"); oval(x, y - s * 1.45, s * 0.3, s * 0.34, "#789a8a"); oval(x, y - s * 1.75, s * 0.14, s * 0.12, "#4d6b60"); },
    deer(x, y, s) { painters.dog(x, y, s * 1.2); g.strokeStyle = "#6b4a30"; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(x + s * 0.25, y - s * 0.85); g.lineTo(x + s * 0.45, y - s * 0.6); g.lineTo(x + s * 0.65, y - s * 0.85); g.stroke(); },
    palace(x, y, s) { for (const d of [-1, 0, 1]) { box(x + d * s, y, s * 0.8, s * (d ? 0.5 : 0.8), "#c4503a"); roof(x + d * s, y - s * (d ? 0.48 : 0.78), s * 1.15, s * 0.45, "#5a4a3a"); } },
    pond(x, y, s) { oval(x, y, s * 1.2, s * 0.25, "#7fb0c0"); oval(x + Math.sin(t) * s * 0.4, y, s * 0.3, s * 0.07, "#6b4a30"); },
    sakura(x, y, s, i) { box(x, y, s * 0.14, s * 0.8, "#4a3426"); for (const [a, b] of [[0, -1.3], [-0.4, -1], [0.4, -1]]) oval(x + a * s, y + b * s, s * 0.45, s * 0.4, "#f3b6c4"); for (let j = 0; j < 4; j++) oval(x + Math.sin(t + j + i) * s, y - s * 1.3 * (1 - (t * 0.3 + j / 4) % 1), s * 0.06, s * 0.04, "#ffd3dc"); },
    rider(x, y, s, i) { const m = Math.sin(t * 8 + i) * s * 0.1; oval(x, y - s * 0.55, s * 0.55, s * 0.25, "#6b4630"); oval(x + s * 0.55, y - s * 0.85, s * 0.18, s * 0.25, "#6b4630", 0.5); for (const a of [-0.35, -0.15, 0.2, 0.4]) box(x + a * s + (a > 0 ? m : -m), y, s * 0.08, s * 0.45, "#4a2f20"); person(x, y - s * 0.55, s * 0.8, i, 1); },
    flag(x, y, s, i) { box(x, y, s * 0.06, s * 1.6, "#3a2a22"); box(x + s * 0.25 + Math.sin(t * 3 + i) * s * 0.04, y - s * 0.7, s * 0.45, s * 0.9, i % 2 ? "#b83b32" : "#f4f1ee"); },
    kinkaku(x, y, s) { painters.pond(x, y + s * 0.15, s * 1.3); for (let j = 0; j < 3; j++) { const w = s * (1.5 - j * 0.35); box(x, y - j * s * 0.5, w, s * 0.35, "#e6b93f"); roof(x, y - j * s * 0.5 - s * 0.33, w * 1.45, s * 0.22, "#6a5a2e"); } oval(x, y - s * 1.65, s * 0.12, s * 0.1, "#ffd86a"); },
    castle(x, y, s) { roof(x, y, s * 2.2, s * 0.6, "#8d8a80"); for (let j = 0; j < 4; j++) { const w = s * (1.4 - j * 0.27), b = y - s * 0.6 - j * s * 0.48; box(x, b, w, s * 0.32, "#f4f1ea"); roof(x, b - s * 0.3, w * 1.45, s * 0.24, "#3f4750"); } },
    house(x, y, s) { box(x, y, s * 1.3, s * 0.7, "#d8c4a0"); roof(x, y - s * 0.68, s * 1.7, s * 0.5, "#4b4a4e"); box(x, y, s * 0.35, s * 0.45, "#5a3d2a"); },
    brick(x, y, s) { box(x, y, s * 1.5, s * 1.2, "#a5503f"); roof(x, y - s * 1.18, s * 1.7, s * 0.4, "#4d5a60"); windows(x, y, s * 1.5, s * 1.2, "#ffe3a0"); },
    lamp(x, y, s) { box(x, y, s * 0.07, s * 1.2, "#2e2e32"); oval(x, y - s * 1.3, s * 0.4, s * 0.4, "rgba(255,220,130,.35)"); oval(x, y - s * 1.3, s * 0.13, s * 0.15, "#ffe39a"); },
    train(x, y, s) { box(x - s * 0.3, y - s * 0.2, s * 1.1, s * 0.6, "#222428"); box(x + s * 0.5, y - s * 0.2, s * 0.5, s * 0.95, "#222428"); box(x - s * 0.7, y - s * 0.75, s * 0.18, s * 0.4, "#222428"); for (const a of [-0.6, -0.1, 0.5]) oval(x + a * s, y - s * 0.18, s * 0.2, s * 0.2, "#7a2a24"); for (let j = 0; j < 4; j++) { const q = (t * 0.6 + j / 4) % 1; oval(x - s * 0.7 + q * s, y - s * (1.3 + q), s * (0.15 + q * 0.3), s * (0.12 + q * 0.25), `rgba(230,230,235,${0.7 * (1 - q)})`); } },
    tram(x, y, s) { box(x, y - s * 0.18, s * 1.6, s * 0.8, "#3f6b4f"); box(x, y - s * 0.55, s * 1.4, s * 0.3, "#f6e6b0"); for (const a of [-0.5, 0.5]) oval(x + a * s, y - s * 0.15, s * 0.16, s * 0.16, "#222"); },
    bullet(x, y, s) { box(x - s * 0.3, y - s * 0.15, s * 1.8, s * 0.5, "#f5f6f8"); oval(x + s * 0.6, y - s * 0.4, s * 0.6, s * 0.25, "#f5f6f8"); box(x - s * 0.2, y - s * 0.38, s * 1.8, s * 0.09, "#2858a8"); },
    block(x, y, s) { box(x, y, s, s * 1.5, "#cfc8b8"); windows(x, y, s, s * 1.5, "#56708a"); },
    skyscraper(x, y, s, i) { const h = s * (2.2 + (i % 3) * 0.5); box(x, y, s * 0.8, h, "#3d5878"); windows(x, y, s * 0.8, h, "#ffe9a8"); },
    redTower(x, y, s) { shape([[x - s * 0.8, y], [x - s * 0.08, y - s * 2.6], [x + s * 0.08, y - s * 2.6], [x + s * 0.8, y], [x + s * 0.5, y], [x, y - s * 1.2], [x - s * 0.5, y]], "#e04a2c"); box(x, y - s * 1.3, s * 0.7, s * 0.2, "#fff"); box(x, y - s * 2.6, s * 0.05, s * 0.7, "#e04a2c"); },
    skyTower(x, y, s) { shape([[x - s * 0.35, y], [x - s * 0.07, y - s * 3.4], [x + s * 0.07, y - s * 3.4], [x + s * 0.35, y]], "#dce8f4"); for (const h of [2.1, 2.7]) oval(x, y - s * h, s * 0.3, s * 0.1, "#8fd4ff"); box(x, y - s * 3.4, s * 0.05, s * 0.6, "#dce8f4"); },
    drone(x, y, s, i) { const h = y - s * (1.6 + Math.sin(t * 2 + i) * 0.2); box(x, h, s * 0.35, s * 0.14, "#eee"); for (const d of [-1, 1]) oval(x + d * s * 0.3, h - s * 0.16, s * 0.2, s * 0.04, "#cde"); }
  };

  function village(hz, camH, camX) {
    const d = t * 3, end = 12 + ERAS.length * SPAN;
    if (d > end + 1) return;
    const gy = z => hz + camH * (H - hz) * 0.8 / z;
    const land = (from, to, color) => {
      const near = Math.max(from - d, 0.4), far = Math.min(to - d, 30);
      if (far <= near) return;
      g.fillStyle = color; g.fillRect(-W, gy(far), W * 3, (near === 0.4 ? H * 2 : gy(near)) - gy(far));
    };
    land(11.4, 12, "#d8c08f");
    for (let e = ERAS.length - 1; e >= 0; e--) land(12 + e * SPAN, 12 + (e + 1) * SPAN, ERAS[e][1]);
    land(end, end + 0.6, "#d8c08f");
    for (let q = Math.ceil(d); q < d + 24; q++) if (q > 12 && q < end && q % 2) land(q, q + 0.25, "rgba(40,30,10,.14)");
    for (const [a, b] of rivers) {
      land(a, b, "#5f9ec0");
      for (let j = 1; j < 4; j++) land(a + (b - a) * j / 4, a + (b - a) * j / 4 + 0.05, "rgba(255,255,255,.3)");
    }
    if (d < 12) return; // 海の上では人や街を出さない
    g.globalAlpha = clamp((d - 12) / 2);
    for (const o of things) {
      const z = o.d - d;
      if (z > 0.6 && z < 14) {
        const size = Math.min(W, H * 0.6) * 0.37 * o.big / z;
        const X = o.move === "walk" ? o.x + Math.sin(t * 1.4 + o.i) * 0.3 : o.move === "clash" ? o.x * (0.6 + 0.4 * Math.cos(t * 3)) : o.move === "drive" ? o.x + Math.sin(t * 0.8 + o.i) * 0.8 : o.move === "shake" ? o.x + Math.sin(t * 30 + o.i) * 0.04 : o.x;
        const face = o.move === "walk" ? Math.sign(Math.cos(t * 1.4 + o.i)) : o.move === "clash" ? -Math.sign(o.x) : o.move === "drive" ? Math.sign(Math.cos(t * 0.8 + o.i)) * (o.kind === "train" ? -1 : 1) : o.i % 2 ? 1 : -1;
        const px = W / 2 + (X - camX) * W * 0.75 / z;
        g.save();
        if (face < 0 && ["person", "rider", "dog", "deer", "ship", "train", "tram", "bullet"].includes(o.kind)) { g.translate(px * 2, 0); g.scale(-1, 1); }
        const lift = o.move === "jump" ? Math.abs(Math.sin(t * 6 + o.i)) * size * 0.4 : 0;
        painters[o.kind](px, gy(z) - lift, size, o.i, o);
        g.restore();
      }
    }
    g.globalAlpha = 1;
  }

  // ---- 出来事の場面:「もの,横,奥行き,大きさ」と効果 ----
  const SCENES = [
    ["pot -.2 0 .2;fire .15 .05 .13;person -.05 .1 .16", "hut -.22 -.04 .15;hut .2 0 .13;fire 0 .1 .09"],
    ["rice -.18 0 .14;rice .18 .08 .14;person 0 -.04 .15", "palace 0 -.03 .13;person -.2 .12 .13;ship .25 .14 .1"],
    ["kofun 0 0 .25;haniwa -.3 .1 .12;haniwa .3 .1 .12", "ship -.15 .02 .17;scroll .2 .08 .14;person .05 .13 .12"],
    ["hall .1 -.02 .15;scroll -.2 .08 .15;person .02 .13 .12", "palace 0 -.05 .12;flag -.3 .1 .11;flag .3 .1 .11;person 0 .12 .14"],
    ["palace 0 -.04 .14;house -.3 .1 .09;house .3 .1 .09", "daibutsu 0 0 .2;hall -.3 -.02 .09;person .25 .12 .12|glow"],
    ["palace 0 -.03 .15;sakura -.32 .08 .12;sakura .32 .08 .12", "scroll 0 .05 .22;sakura -.28 .06 .13;pond .24 .1 .09"],
    ["rider 0 .05 .2;flag -.28 .06 .14;flag .28 .06 .14", "ship -.22 -.04 .15;ship .12 -.08 .12;rider .15 .12 .14|clash"],
    ["kinkaku 0 .02 .16;rider -.28 .12 .11;flag .28 .1 .12", "rider -.2 .06 .15;rider .2 .06 .15;house 0 -.08 .1|clash"],
    ["hall 0 0 .17;flag -.3 .1 .13;rider .28 .12 .11|fire", "castle 0 .04 .15;flag -.28 .1 .14;flag .28 .1 .14|glow"],
    ["castle 0 0 .14;house -.3 .12 .1;house .3 .12 .1", "ship -.15 .03 .2;ship .22 -.04 .14;person .05 .15 .1"],
    ["brick 0 0 .15;flag -.3 .08 .13;sakura .3 .08 .12|glow", "train 0 .04 .22;lamp -.32 .1 .13;person .3 .12 .12"],
    ["brick 0 -.03 .14;tram -.18 .1 .12;person .2 .12 .13", "house -.2 0 .12;house .2 0 .12;person 0 .1 .13|glow"],
    ["house -.22 0 .12;sakura .2 0 .15;person 0 .1 .13|glow", "stadium .12 -.02 .16;bullet -.12 .13 .14;redTower -.3 -.02 .09"],
    ["block -.2 0 .11;block .2 0 .11;person 0 .1 .13|glow", "house -.2 .02 .12;sakura .22 .02 .13;person 0 .1 .13|glow"],
    ["skyscraper -.25 0 .1;skyTower .2 0 .08;flag 0 .1 .13|fireworks", "stadium -.2 0 .13;ring .2 .05 .15;drone 0 .1 .12|fireworks"]
  ].map(list => list.map(v => { const [items, fx] = v.split("|"); return { fx, items: items.split(";").map(q => q.split(" ")) }; }));

  // 出来事を地面の世界に置き、人々が動いて演じる
  SCENES[11][1].fx = SCENES[13][0].fx = SCENES[13][1].fx = "quake";
  const rivers = [];
  SCENES.forEach((list, e) => list.forEach((scene, half) => {
    const c = 12 + e * SPAN + (half ? 13 : 6);
    for (let j = things.length - 1; j >= 0; j--) // まわりを空けて見やすくする
      if (Math.abs(things[j].d - c) < 1.6 && Math.abs(things[j].x) < 2) things.splice(j, 1);
    for (const [kind, x, y, size] of scene.items) {
      const move = ["rider", "person"].includes(kind) ? (scene.fx === "clash" ? "clash" : scene.fx === "quake" ? "shake" : "walk") : ["train", "tram", "bullet", "ship", "drone"].includes(kind) ? "drive" : "";
      things.push({ d: c - y * 8, x: x * 4.5, kind, i: things.length, big: size * 10, move });
    }
    const crowd = scene.fx === "clash" ? "clash" : scene.fx === "fireworks" ? "jump" : scene.fx === "quake" ? "shake" : "walk";
    for (let j = 0; j < 8; j++)
      things.push({ d: c - 1.3 + (j % 4) * 0.7, x: (j < 4 ? -1 : 1) * (0.55 + (j % 3) * 0.3), kind: "person", i: e + j, big: 0.75, move: crowd });
    if (scene.fx) things.push({ d: scene.fx === "quake" ? c + 1.5 : c - 0.1, x: 0, kind: "effect", i: e, big: 1.6, fx: scene.fx });
    if (scene.items.some(q => q[0] === "ship")) rivers.push([c - 1.4, c + 0.9]);
  }));
  for (let j = things.length - 1; j >= 0; j--) { // 川には船だけを浮かべる
    const o = things[j], r = rivers.find(([a, b]) => o.d > a - 0.2 && o.d < b + 0.1);
    if (!r || o.kind === "ship") continue;
    if (o.kind === "person" || o.kind === "rider") o.d = r[1] + 0.4; else things.splice(j, 1);
  }
  things.sort((a, b) => b.d - a.d);

  Object.assign(painters, {
    effect(x, y, s, i, o) {
      if (o.fx === "quake") { // 地面がひび割れて広がる
        const grow = clamp((11 - (o.d - t * 3)) / 6);
        g.strokeStyle = "#1d120c"; g.lineJoin = "round";
        [[-1, 0.15], [1, -0.1], [-0.7, 0.8], [0.8, 0.7], [0.15, 1.1]].forEach(([dx, dy], j) => {
          g.lineWidth = s * (j < 2 ? 0.18 : 0.1); g.beginPath(); g.moveTo(x, y);
          for (let n = 1; n <= 6; n++) g.lineTo(x + dx * s * 2.4 * grow * n / 6 + (n % 2 ? 1 : -1) * s * 0.15, y + dy * s * grow * n / 6 + (n % 2 ? -1 : 1) * s * 0.07);
          g.stroke();
        });
        return;
      }
      for (let j = 0; j < 10; j++) {
        const q = (t * 0.8 + j / 10) % 1, px = x + Math.cos(j * 2.4) * s * 1.4;
        if (o.fx === "fire") shape([[px - s * 0.15, y], [px, y - s * (0.4 + q)], [px + s * 0.15, y]], j % 2 ? "#ff7a20" : "#ffd050");
        if (o.fx === "glow") oval(px, y - q * s * 1.8, s * 0.06, s * 0.06, "#fff0a8");
        if (o.fx === "clash" && q < 0.4) oval(x + Math.cos(j * 5) * s * 0.5, y - s * 0.6 + Math.sin(j * 3) * s * 0.3, s * 0.08, s * 0.08, "#fff6b0");
        if (o.fx === "fireworks") oval(x + Math.cos(j * 0.628) * q * s * 1.3, y - s * 3 + Math.sin(j * 0.628) * q * s * 1.3, s * 0.08, s * 0.08, `hsl(${j * 36},90%,70%)`);
      }
    },
    ship(x, y, s) { oval(x, y, s * 1.3, s * 0.08, "rgba(255,255,255,.45)"); shape([[x - s, y - s * 0.4], [x + s, y - s * 0.4], [x + s * 0.6, y], [x - s * 0.6, y]], "#2e2624"); box(x, y - s * 0.4, s * 0.08, s * 1.1, "#2e2624"); box(x + s * 0.3, y - s * 0.7, s * 0.5, s * 0.6, "#e9e0cc"); },
    scroll(x, y, s) { box(x, y, s * 1.4, s * 0.8, "#f6ecd0"); for (let i = 0; i < 6; i++) box(x - s * 0.5 + i * s * 0.2, y - s * 0.12, s * 0.04, s * (0.5 + 0.06 * (i % 3)), "#3a2a22"); for (const d of [-1, 1]) box(x + d * s * 0.75, y + s * 0.05, s * 0.14, s * 0.9, "#8a4b32"); },
    stadium(x, y, s) { oval(x, y - s * 0.3, s * 1.1, s * 0.5, "#d9d4c8"); oval(x, y - s * 0.35, s * 0.75, s * 0.3, "#5d8f56"); box(x + s, y - s * 0.3, s * 0.1, s * 0.9, "#777"); shape([[x + s * 0.85, y - s * 1.2], [x + s, y - s * (1.65 + Math.sin(t * 9) * 0.1)], [x + s * 1.15, y - s * 1.2]], "#ff8a2a"); },
    ring(x, y, s) { g.strokeStyle = "#c89458"; g.lineWidth = s * 0.22; g.beginPath(); g.ellipse(x, y - s * 0.35, s, s * 0.45, 0, 0, 7); g.stroke(); }
  });

  const skip = document.createElement("button");
  skip.id = "skip-intro"; skip.type = "button"; skip.textContent = "スキップ";
  skip.style.cssText = "position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom, 0px));z-index:21;padding:7px 12px;border:1px solid #fff8;border-radius:20px;background:#0007;color:#fff;font:12px sans-serif;cursor:pointer";
  skip.addEventListener("pointerdown", e => e.stopPropagation());
  skip.addEventListener("click", () => finish());
  document.body.appendChild(skip);
  // はがきページへ切り替える(映像の終わり・スキップ共通)
  function finish() {
    if (done) return;
    done = true; skip.remove();
    document.body.classList.add("reveal"); cv.style.opacity = 0; cv.style.pointerEvents = "none";
    celebrate(width * 0.5, height * 0.3);
    setTimeout(() => { removeEventListener("resize", fit); cv.remove(); }, 1900);
  }

  function draw(now) {
    const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.1); // 遅い端末でも間延びしにくい
    // 30コマごとに速さを測り、重ければ解像度などを一段下げる
    if (last !== null && now - last < 500) { spent += now - last; frames++; }
    if (frames === 30) {
      if (spent / frames > 28) {
        if (quality > 1) { quality = Math.max(1, Math.min(quality, devicePixelRatio || 1) - 0.25); fit(); }
        else slow = true;
      }
      frames = spent = 0;
    }
    last = now; t += dt;
    k = t < 3 ? t : t < 80 ? 3 : t - 77; // 3〜80秒は歴史の旅
    const dawn = ease(6, 12), sea = 1 - ease(5, 7.5), climb = ease(3, 9), over = ease(8, 11);
    const bob = Math.sin(t * 2.5) * H * 0.008 * (1 - ease(11, 13));
    const env = clamp((t - 3) / 3) * clamp((80 - t) / 3);
    let camH = 1 + env * (0.9 + 0.3 * Math.sin(t * 0.6)), camX = env * 0.9 * Math.sin(t * 0.37);
    let roll = env * 0.1 * Math.sin(t * 0.5), pitch = -env * (0.16 + 0.03 * Math.sin(t * 0.6));
    const hz = H * (0.46 + 0.12 * over + pitch) + bob;
    g.save(); g.translate(W / 2, H / 2); g.rotate(roll); g.scale(1 + Math.abs(roll), 1 + Math.abs(roll)); g.translate(-W / 2, -H / 2);

    const sky = g.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, mix([9, 18, 48], [84, 110, 170], dawn));
    sky.addColorStop(1, mix([50, 66, 105], [255, 176, 102], dawn));
    g.fillStyle = sky; g.fillRect(-W, -H, W * 3, H * 3);
    for (let i = 0; i < 60; i++) oval(((Math.sin(i * 12.9898) * 43758.5) % 1 + 1) % 1 * W, ((Math.sin(i * 78.233) * 43758.5) % 1 + 1) % 1 * H * 0.4, 1.2, 1.2, `rgba(255,255,255,${(1 - dawn) * (0.4 + 0.6 * Math.abs(Math.sin(t + i)))})`);

    // 初日の出と光の筋
    const sun = ease(9, 12.5);
    const sx = W / 2, sy = hz + U * 0.3 - sun * U * 0.62, sr = U * 0.2;
    if (sun > 0) {
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8 + t * 0.08, L = Math.max(W, H);
        shape([[sx, sy], [sx + Math.cos(a) * L, sy + Math.sin(a) * L], [sx + Math.cos(a + 0.13) * L, sy + Math.sin(a + 0.13) * L]], `rgba(255,224,150,${0.13 * sun})`);
      }
      const halo = g.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 3);
      halo.addColorStop(0, `rgba(255,220,130,${sun})`); halo.addColorStop(1, "rgba(255,160,80,0)");
      g.fillStyle = halo; g.fillRect(0, 0, W, H);
      oval(sx, sy, sr, sr, "#e8543a");
    }

    // 海:波が手前へ流れる
    if (sea > 0) {
      g.globalAlpha = sea;
      g.fillStyle = mix([12, 40, 68], [60, 90, 120], dawn); g.fillRect(-W, hz, W * 3, H * 2);
      g.strokeStyle = "#bfe4ef"; g.lineWidth = 1.5;
      for (let i = 0; i < 26; i++) {
        const z = (i / 26 + t * 0.35) % 1, y = hz + z * z * (H - hz);
        g.globalAlpha = sea * z * 0.7;
        for (let j = -1; j < 7; j++) {
          const x = j * W / 6 + ((i * 53) % 90), w = 8 + z * 60;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - z * 12, x + w, y); g.stroke();
        }
      }
      g.globalAlpha = 1;
    }

    // 富士山:近づき、登り、山頂を越える
    const m = U * (0.45 + climb * climb * 3.2);
    const top = hz - U * 0.24 + climb * H * 0.08 + over * over * H * 1.3;
    if (over < 1) {
      shape([[sx - m, top + m * 0.62], [sx - m * 0.1, top], [sx + m * 0.1, top], [sx + m, top + m * 0.62], [sx + m, top + m * 0.62 + climb * H * 3], [sx - m, top + m * 0.62 + climb * H * 3]], mix([26, 44, 66], [70, 72, 100], dawn));
      shape([[sx - m * 0.1, top], [sx + m * 0.1, top], [sx + m * 0.34, top + m * 0.17], [sx + m * 0.17, top + m * 0.13], [sx + m * 0.06, top + m * 0.22], [sx - m * 0.08, top + m * 0.12], [sx - m * 0.19, top + m * 0.2], [sx - m * 0.34, top + m * 0.17]], "#f4f1ee");
    }
    // 山肌の森
    if (climb > 0 && over < 1) for (let i = 0; i < 60; i++) {
      const d = 0.24 + (i % 6) * 0.075, x = sx + (((i * 37) % 60) / 60 - 0.5) * m * d * 3, y = top + m * d, r = m * 0.022;
      shape([[x, y - r * 2], [x + r, y], [x - r, y]], mix([14, 34, 36], [45, 75, 60], dawn));
    }
    village(hz, camH, camX);
    // 雲海
    for (let i = 0; i < 24; i++) {
      const x = ((i * 97 + t * (10 + i % 5 * 6)) % (W + 240)) - 120;
      oval(x, hz + U * 0.1 + (i % 4) * H * 0.09 + (1 - over) * H, U * 0.24, U * 0.07, `rgba(255,${225 - (i % 4) * 8},215,.55)`);
    }

    // 雲海に映る朝日のきらめき
    for (let i = 0; sun > 0 && i < 20; i++) {
      const w = U * (0.06 + i * 0.014) * (0.7 + 0.3 * Math.sin(t * 3 + i * 2));
      oval(sx + Math.sin(t * 1.7 + i) * U * 0.03, hz + (i + 1) * (H - hz) / 22, w, 2 + i * 0.12, `rgba(255,240,175,${0.7 * sun})`);
    }
    g.restore();
    petals(g, W, H, t, 0, 26, U * 0.012); // 奥の花びら
    // 飛行中の風と、自分の翼
    const fly = 1 - ease(10.5, 12);
    g.strokeStyle = `rgba(255,255,255,${0.3 * fly})`; g.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4, r = ((t * 0.9 + i * 0.17) % 1) * Math.max(W, H) * 0.7 + U * 0.2;
      g.beginPath(); g.moveTo(sx + Math.cos(a) * r, hz + Math.sin(a) * r);
      g.lineTo(sx + Math.cos(a) * r * 1.12, hz + Math.sin(a) * r * 1.12); g.stroke();
    }
    if (fly > 0) wings(sx, H * 0.96 + bob * 3 + (1 - fly) * H * 0.3, Math.max(W * 0.55, U * 0.7), 0, "#f7f3eb");
    const at = (t * 3 + 1.5 - 12) / SPAN, n = Math.floor(at);
    if (t * 3 >= 10.5 && ERAS[n]) {
      g.globalAlpha = clamp(Math.min(at - n, n + 1 - at) * 5);
      g.font = `900 ${U * 0.1}px "Noto Serif JP", serif`; g.textAlign = "center"; g.fillStyle = "#fff3d6";
      g.shadowColor = "#000c"; g.shadowBlur = slow ? 0 : 12; g.lineJoin = "round"; g.strokeStyle = "#1a1020"; g.lineWidth = U * 0.018;
      g.strokeText(ERAS[n][0] + "時代", W / 2, H * 0.11);
      g.fillText(ERAS[n][0] + "時代", W / 2, H * 0.11);
      const line = EVENTS[n][at - n < 0.5 ? 0 : 1];
      g.font = `600 ${U * 0.052}px "Noto Serif JP", serif`; g.lineWidth = U * 0.012; g.strokeText(line, W / 2, H * 0.17, U * 0.96); g.fillText(line, W / 2, H * 0.17, U * 0.96);
      g.shadowBlur = 0; g.globalAlpha = 1;
    }
    // フィナーレ
    const fin = ease(12.5, 13.5);
    if (k > 12.5) {
      const dusk = g.createLinearGradient(0, 0, 0, H * 0.55); // 花火が映えるように上空を濃くする
      dusk.addColorStop(0, `rgba(18,16,62,${0.8 * fin})`); dusk.addColorStop(1, "rgba(18,16,62,0)");
      g.fillStyle = dusk; g.fillRect(0, 0, W, H * 0.55);
      for (let i = 0; i < 5; i++) wings(((t * 90 + i * W / 4) % (W + 160)) - 80, H * (0.08 + (i % 3) * 0.07), U * 0.09, i, "#fff");
      oval(sx, H * 1.08, W * 1.2, H * 0.3, "#3f6355"); // 羊が全部丘に乗る高さ
      const rise = (1 - ease(12.5, 13.8)) * H * 0.4;
      [-0.36, 0.36, -0.18, 0.18, 0].forEach((p, i) => sheep(sx + p * U * 1.15, H * 0.82 + rise + (i < 2 ? -U * 0.04 : U * 0.03), U * (i === 4 ? 0.13 : 0.085), i * 1.3));

      if (t > nextFire) {
        nextFire = t + 0.28;
        const x = W * (0.08 + Math.random() * 0.84), y = H * (0.08 + Math.random() * 0.5);
        const type = Math.floor(Math.random() * 3); // 0:牡丹 1:二重の輪 2:しだれ柳
        const hue = type === 2 ? 45 : Math.random() * 360;
        for (let i = 0; i < 56; i += slow ? 2 : 1) {
          const a = i / 56 * 6.283 * (type === 1 ? 2 : 1);
          const v = U * (type === 1 ? (i < 28 ? 0.45 : 0.24) : type === 2 ? 0.12 + Math.random() * 0.22 : 0.2 + Math.random() * 0.32);
          const life = type === 2 ? 2.3 : 1.4;
          sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, c: `hsl(${(hue + (type === 1 && i >= 28 ? 140 : 0)) % 360},95%,68%)` });
        }
      }
    }
    sparks = sparks.filter(p => (p.life -= dt) > 0);
    g.lineCap = "round"; g.lineWidth = 3;
    for (const p of sparks) {
      p.vy += U * 0.18 * dt; p.vx *= 1 - dt * 0.6; p.vy *= 1 - dt * 0.6; p.x += p.vx * dt; p.y += p.vy * dt;
      g.globalAlpha = Math.min(1, p.life); g.strokeStyle = p.c;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.09, p.y - p.vy * 0.09 - 1); g.stroke();
    }
    g.globalAlpha = fin;
    if (fin > 0) {
      const pop = 1 + (1 - fin) * 0.6 + Math.sin(t * 4) * 0.02;
      g.save(); g.translate(sx, H * 0.53); g.scale(pop, pop);
      g.textAlign = "center"; g.lineJoin = "round";
      g.shadowColor = "#ffd36a"; g.shadowBlur = slow ? 0 : 24;
      [["2027", -U * 0.27], ["あけまして", -U * 0.08], ["おめでとう！！！", U * 0.09]].forEach(([s, y]) => {
        g.font = `900 ${U * 0.14}px "Noto Serif JP", serif`;
        g.lineWidth = U * 0.022; g.strokeStyle = "#a8262a"; g.strokeText(s, 0, y, W * 0.9);
        g.fillStyle = "#fff1b8"; g.fillText(s, 0, y, W * 0.9);
      });
      g.restore();
    }
    g.globalAlpha = 1;

    petals(g, W, H, t, 26, 34, U * 0.028); // 手前の花びら
    if (k > 20) finish();
    if (cv.isConnected) requestAnimationFrame(draw);
  }
  // 映像中のタップでは何も起きない(下の紙吹雪にも伝えない)
  cv.addEventListener("pointerdown", e => e.stopPropagation());
  requestAnimationFrame(draw);
}
startFlight();

/* はがきページ:番号を入れると個別メッセージを表示 */
const codeForm = document.getElementById("codeForm");
if (codeForm) {
  const input = document.getElementById("codeInput"), error = document.getElementById("codeError"), letter = document.getElementById("letter");
  codeForm.addEventListener("submit", e => {
    e.preventDefault();
    const code = input.value.normalize("NFKC").trim(); // 全角数字もOK
    if (!/^\d{5}$/.test(code)) { error.textContent = "5桁の数字を入力してください"; return; }
    if (!Object.prototype.hasOwnProperty.call(MESSAGES, code)) { error.textContent = "番号が見つかりません。はがきをご確認ください"; return; }
    error.textContent = "";
    document.getElementById("letterName").textContent = MESSAGES[code].name;
    document.getElementById("letterText").textContent = MESSAGES[code].text;
    letter.hidden = false;
    input.blur();
    celebrate();
  });
  document.getElementById("letterClose").addEventListener("click", () => { letter.hidden = true; input.value = ""; });
}


/* ===== おみくじ ===== */
const FORTUNES = [
  ["大吉", "新しい挑戦が大きく実る一年。思い切って一歩を。"],
  ["中吉", "うれしいご縁に恵まれそう。笑顔を大切に。"],
  ["小吉", "小さな幸せがこつこつ積み重なる一年。"],
  ["吉", "落ち着いて進めば、道は自然と開けます。"],
  ["末吉", "春から少しずつ運気が上向きます。焦らずに。"]
];
document.getElementById("omikuji-open").addEventListener("click", () => {
  const [rank, text] = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  const box = document.getElementById("omikuji");
  box.querySelector("h2").textContent = rank;
  box.querySelector("p").textContent = text;
  box.showModal();
  if (rank === "大吉") celebrate();
});

/* ===== 隠し演出:「賀正」を続けて3回タップ ===== */
let sealTaps = 0, sealTimer;
document.querySelector(".seal").addEventListener("click", () => {
  clearTimeout(sealTimer);
  sealTimer = setTimeout(() => { sealTaps = 0; }, 1200);
  if (++sealTaps < 3) return;
  sealTaps = 0;
  for (let i = 0; i < 6; i++) setTimeout(() => celebrate(width * (0.15 + Math.random() * 0.7), height * (0.15 + Math.random() * 0.45)), i * 280);
});
