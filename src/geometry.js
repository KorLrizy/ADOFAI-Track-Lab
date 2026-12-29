// Mathematical coordinates: +x right, +y up, angles in degrees.
const rad = Math.PI / 180,
  add = ([x, y], [u, v]) => [x + u, y + v],
  mul = ([x, y], s) => [s * x, s * y];
const unit = (a) => [Math.cos(a * rad), Math.sin(a * rad)];
function rotate([x, y], a) {
  const [c, s] = unit(a);
  return [x * c - y * s, x * s + y * c];
}
const lerp = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
const dist = (a, b = [0, 0]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function walk(turns, dir = 0) {
  const pts = [[0, 0]],
    dirs = [];
  for (const d of turns) {
    dir += d;
    dirs.push(dir);
    pts.push(add(pts.at(-1), unit(dir)));
  }
  return { pts, dirs };
}
const repeat = (arr, n) =>
  Array.from({ length: n }, (_, i) => arr[i % arr.length]);
// Compare 30 intervals, without inventing a wrap at an intermediate BPM.
const meter = [1.5, 1.5, 1, 1];
function bending(bpm) {
  return walk(repeat(meter, 32).map((d) => 180 - (180 * d * bpm) / 276));
}
function beatState(bpm, t) {
  let k = 0,
    u = t;
  while (k < 31 && u >= meter[k % 4]) {
    u -= meter[k % 4];
    k++;
  }
  const { pts, dirs } = bending(bpm),
    anchor = pts[k];
  const angle = (k ? dirs[k - 1] : 0) + 180 - (180 * u * bpm) / 276;
  return { k, anchor, ball: add(anchor, unit(angle)), pts };
}
function stairs(b) {
  const per = 360 - 2 * b;
  let groups = Array.from({ length: 20 }, (_, i) => i + 1).find(
    (i) =>
      Math.abs((per * i) / 360 - Math.round((per * i) / 360)) < 1e-8 &&
      per !== 0,
  );
  const n = groups ? groups * 2 : b === 180 ? 12 : 40;
  const path = walk(repeat([180 - 1.5 * b, 180 - 0.5 * b], n));
  const p = path.pts,
    center = mul(p.slice(0, -1).reduce(add, [0, 0]), 1 / n);
  const phase = groups ? 90 - Math.atan2(-center[1], -center[0]) / rad : 0;
  return { pts: p.map((v) => rotate(v, phase)), per, groups, n };
}
function equal(mode, v) {
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  let turns;
  if (mode === 0) turns = Array(v).fill(360 / v);
  if (mode === 1) turns = Array(v).fill((360 * Math.floor(v / 2)) / v);
  if (mode === 2) turns = seq(36, (i) => v * Math.sin((i * Math.PI) / 6));
  if (mode === 3)
    turns = seq(Math.min(55, Math.floor(165 / v)), (i) => (i + 1) * v);
  if (mode === 4) turns = seq(v * 6, (i) => (Math.floor(i / v) % 2 ? -60 : 60));
  if (mode === 5) turns = repeat([95, 95, -95, -95 + 360 / v], 4 * v);
  const path = walk(
    turns,
    mode === 2 ? -v * 1.8660254 : mode === 4 ? -v * 30 : 0,
  );
  return { ...path, turns, bpms: turns.map((a) => 180 - a) };
}
const triangle = Array.from({ length: 12 }, (_, i) => {
  const [x, y, a] = [
    [-0.55, -1.587713, 0],
    [0.55, -1.587713, 0],
    [1.65, -1.587713, 0],
    [0.55, -2.222799, 60],
  ][i % 4];
  return rotate([1.8 * x, 1.8 * y], a + 120 * Math.floor(i / 4));
});
function swap(t, before = false, compensate = true) {
  const next = t > 1.5 || (t === 1.5 && !before),
    f = (t - (next ? 1.5 : 0)) / 1.5;
  const a = next ? [-1.489639, -2.632219] : [0.582625, -2.967852],
    b = next ? [-1.598558, -2.567531] : [0.457833, -2.989647];
  const angle = (next ? -10.4 : -8) + f * (compensate ? 177.6 : 180),
    anchor = compensate ? lerp(a, b, f) : a;
  return {
    anchor,
    ball: add(anchor, mul(unit(angle), 1.98)),
    angle,
    phi: -8 - 1.6 * t,
    next,
  };
}
const motif = [
  135, 45, 180, 135, 180, 45, 180, 135, 180, 45, 135, 45, 180, 180, 117, 45,
  117, 180, 180, 45,
];
const petal = [[-3.680914, 1.938898]],
  head = [];
let heading = 180;
for (const d of motif) {
  head.push(heading);
  heading += d;
  petal.push(add(petal.at(-1), unit(heading)));
  heading -= 180;
}
function wheel(t, local = false) {
  const k = Math.min(159, Math.floor(2 * t)),
    u = 2 * t - k,
    g = Math.floor(k / 20),
    j = k % 20,
    phi = -0.9 * t;
  const origin = -36 * g - 0.45 * k;
  const a = lerp(rotate(petal[j], origin), rotate(petal[j], origin - 0.45), u);
  const anchor = local ? rotate(a, -phi) : a;
  const angle = head[j] - 36 * g + motif[j] * u + (local ? 0 : phi);
  return {
    phi: local ? 0 : phi,
    anchor,
    ball: add(anchor, unit(angle)),
    j,
    group: g,
    angle,
  };
}
// A displacement D joining adjacent petals satisfies (R - I) P = D.
function snow(n, half) {
  const a = [
    ...half
      .slice()
      .reverse()
      .map((x) => 90 - x),
    ...half.map((x) => x - 90),
  ];
  const [dx, dy] = a.map(unit).reduce(add, [0, 0]),
    u = 0.5 / Math.tan(Math.PI / n);
  const start = [-dx / 2 - dy * u, -dy / 2 + dx * u];
  const part = [start];
  for (const h of a) part.push(add(part.at(-1), unit(h)));
  return {
    a,
    part,
    petals: Array.from({ length: n }, (_, i) =>
      part.map((p) => rotate(p, (-360 * i) / n)),
    ),
  };
}
