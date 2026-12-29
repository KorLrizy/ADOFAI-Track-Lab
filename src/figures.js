// Render article plates as standalone SVG. Coordinates are calculated in the
// same y-up frame as the labs; project() flips y once at the drawing boundary.
import fs from "node:fs";
const G = new Function(
  fs.readFileSync("src/geometry.js", "utf8") +
    ";return {rotate,unit,add,mul,lerp,dist,petal,triangle,wheel,swap,bending,stairs,equal,snow}",
)();
const {
  rotate,
  unit,
  add,
  mul,
  lerp,
  dist,
  petal,
  triangle,
  wheel,
  swap,
  bending,
  stairs,
  equal,
  snow,
} = G;
const bg = "#383a3e",
  track = "#62656a",
  faint = "#515459",
  ink = "#edf0f1",
  paper = "#cdd1d5",
  silver = "#aeb4b9",
  mint = "#97e2c0",
  gold = "#f7c983";
const rad = Math.PI / 180;
const font = "Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif";
const r = (x) => Number(x.toFixed(2)),
  pt = (p) => p.map(r).join(","),
  tail = (a) => a[a.length - 1];
const project =
  (x, y, s) =>
  ([a, b]) => [x + a * s, y - b * s];
const polar = (c, a, R) => add(c, mul(rotate([1, 0], a), R)); // angles clockwise on the page
const closed = (p) => [...p, p[0]];
const ring = (c, n, R, a = 0) =>
  Array.from({ length: n }, (_, i) => polar(c, a + (360 * i) / n, R));
const seq = (points, x, y, w, h) => {
  const X = points.map((p) => p[0]),
    Y = points.map((p) => p[1]),
    a = Math.min(...X),
    b = Math.max(...X),
    c = Math.min(...Y),
    d = Math.max(...Y),
    s = Math.min(w / (b - a), h / (d - c));
  return points.map(
    project(x + w / 2 - ((a + b) * s) / 2, y + h / 2 + ((c + d) * s) / 2, s),
  );
};
const figs = "docs/figures";
fs.mkdirSync(figs, { recursive: true });
let parts = [],
  height;
function begin(id, title, h) {
  height = h;
  parts = [`<rect width="800" height="${h}" rx="22" fill="${bg}"/>`];
  txt(32, 51, id, mint, 22);
  txt(130, 52, title, ink, 28, "start", 600);
  line(
    [
      [32, 76],
      [768, 76],
    ],
    faint,
    1.5,
  );
}
function save(name, alt) {
  fs.writeFileSync(
    `${figs}/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${height}" viewBox="0 0 800 ${height}" role="img" aria-label="${alt}" font-family="${font}" stroke-linejoin="round" stroke-linecap="round">\n<title>${alt}</title>\n${parts.join("\n")}\n</svg>\n`,
  );
}
function txt(x, y, t, color = ink, size = 24, anchor = "start", weight = 400) {
  parts.push(
    `<text x="${r(x)}" y="${r(y)}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}">${t}</text>`,
  );
}
function center(x, y, t, color = ink, size = 24) {
  txt(x, y, t, color, size, "middle");
}
function line(p, c = paper, w = 3, dash = "") {
  parts.push(
    `<polyline points="${p.map(pt).join(" ")}" stroke="${c}" fill="none" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`,
  );
}
function dot([x, y], R = 6, c = ink, edge = bg, w = 2, dash = "") {
  parts.push(
    `<circle cx="${r(x)}" cy="${r(y)}" r="${r(R)}" fill="${c}" stroke="${edge}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`,
  );
}
function halo(p, R, c = silver, w = 2, dash = "") {
  dot(p, R, "none", c, w, dash);
}
function axis(p, R = 14) {
  dot(p, R + 4, bg, mint, 3.7);
  dot(p, R - 2, ink, bg, 1);
}
function cross([x, y]) {
  line(
    [
      [x - 7, y],
      [x + 7, y],
    ],
    silver,
    2,
  );
  line(
    [
      [x, y - 7],
      [x, y + 7],
    ],
    silver,
    2,
  );
}
function tip(a, b, c, size = 11) {
  const v = mul(add(b, mul(a, -1)), size / dist(a, b));
  let base = add(b, mul(v, -1));
  let t = mul(rotate(v, 90), 0.52);
  parts.push(
    `<polygon fill="${c}" points="${pt(b)} ${pt(add(base, t))} ${pt(add(base, mul(t, -1)))}"/>`,
  );
}
function arrow(p, c = ink, w = 3, size = 13, dash = "") {
  const a = p.at(-2),
    b = tail(p);
  line(
    [...p.slice(0, -1), lerp(b, a, Math.min(0.85, (0.68 * size) / dist(a, b)))],
    c,
    w,
    dash,
  );
  tip(a, b, c, size);
}
function arc(o, R, start, end, c = gold, w = 3, size = 12, dash = "") {
  const count = Math.max(6, Math.ceil(Math.abs(start - end) / 3)),
    pp = Array.from({ length: count + 1 }, (_, i) =>
      polar(o, start + ((end - start) * i) / count, R),
    );
  if (size) arrow(pp, c, w, size, dash);
  else line(pp, c, w, dash);
}
function leader(points, c = silver) {
  line(points, c, 2.2);
  dot(tail(points), 4, c, c, 1);
}
function along(a, b, c = ink) {
  arrow([lerp(a, b, 0.28), lerp(a, b, 0.73)], c, 3, 11);
}
function path(points, w = 20, c = track, core = paper) {
  line(points, c, w);
  if (core) line(points, core, Math.max(3, w * 0.18));
}
function steps(points, w = 18) {
  path(points, w, track, null);
  for (const p of points) dot(p, 4.5, silver, track, 2);
}
function divider(x, y, z) {
  line(
    [
      [x, y],
      [x, z],
    ],
    faint,
    2,
  );
}
function wheelAt(c, s, active = true) {
  const m = project(...c, s),
    P = petal.map(m);
  let petals = Array.from({ length: 10 }, (_, i) =>
    petal.map((p) => m(rotate(p, -36 * i))),
  );
  for (const ps of petals) line(ps, faint, s * 0.48);
  for (const ps of petals)
    for (const i of [5, 15]) halo(ps[i], s * 0.39, "#91959a", s * 0.063);
  halo(c, s * dist(petal[0]), "#7b8084", 1.7, "5 10");
  cross(c);
  if (active) {
    path(P, s * 0.47, track, ink);
    line([c, P[0]], paper, 2.3, "6 8");
    halo(P[0], s, gold, 2.2, "4 6");
    line([P[11], P[0]], gold, 3);
    axis(P[0], s * 0.199);
    dot(P[11], s * 0.24, gold, bg, 2.5);
  }
  return { m, P, petals };
}
// The highlighted route follows the actual 20-step motif, including revisits.
function overview() {
  begin("05 A", "先在整朵雪花里，找到第一组路径", 681);
  const c = [306, 384],
    s = 37,
    { P, petals } = wheelAt(c, s);
  leader(
    [[518, 131], [472, 131], [415, 97], [257, 97], add(P[20], [1, -6])],
    paper,
  );
  txt(537, 137, "下一组起点", ink, 24);
  txt(537, 170, "与起点相隔 36°", silver, 21);
  leader([[595, 330], [576, 330], petals[4][5]], silver);
  txt(607, 335, "外圈 10 瓣", paper, 23);
  leader([[586, 432], [508, 432], add(c, [10, 3])], silver);
  txt(601, 439, "旋转中心", paper, 23);
  axis([601, 508], 10);
  txt(633, 516, "轴心球", mint, 23);
  dot([601, 555], 11, gold);
  txt(633, 563, "移动球", gold, 23);
  line(
    [
      [587, 603],
      [615, 603],
    ],
    ink,
    4,
  );
  txt(633, 611, "路径 20 步", ink, 23);
  save("05a-wheel", "十瓣雪花全景：第一组二十步与起始双球位置");
}
function detail() {
  begin("05 B", "局部放大：第一步落在哪里？", 560);
  const A = [373, 252],
    s = 141,
    M = project(A[0] - petal[0][0] * s, A[1] + petal[0][1] * s, s),
    P = petal.map(M),
    B = P[11],
    C = P[1];
  // Draw only the neighbouring branches. A dashed radius is not a new brick.
  path(P.slice(0, 4), 32, faint, null);
  path(P.slice(7, 11), 32, faint, null);
  path([B, A, P[13], P[14]], 32, track, null);
  line([B, A, C], paper, 4);
  halo(A, s, "#81868a", 2.5, "6 9");
  arc(A, s, 170, 54, gold, 3.3, 15, "6 7");
  line([A, B], gold, 4);
  line([A, C], mint, 3, "7 7");
  dot(C, 15, bg, mint, 3);
  axis(A, 18);
  dot(B, 17, gold, bg, 3);
  txt(42, 152, "B  移动球", gold, 25);
  leader([[64, 169], [127, 169], add(B, [-21, -8])], gold);
  txt(551, 186, "A  轴心", mint, 24);
  leader([[535, 180], [424, 180], add(A, [13, -25])], mint);
  txt(40, 361, "转 135°", gold, 25);
  leader([[47, 379], [193, 379], polar(A, 132, s)], gold);
  txt(560, 365, "C  下一落点", mint, 24);
  leader([[542, 357], add(C, [21, 0])], mint);
  line(
    [
      [34, 449],
      [766, 449],
    ],
    faint,
    2,
  );
  txt(37, 493, "固定背景看：B 从 A 的左侧，绕到 A 的右下方。", ink, 24);
  txt(37, 531, "切回屏幕看：135° − 0.45° = 134.55°。", gold, 23);
  save(
    "05b-step",
    "固定雪花后，移动球绕旧轴心逆时针扫过一百三十五度，落在右下方",
  );
}
function revisit() {
  begin("05 C", "前八步：走过同一个点两次", 502);
  const p = seq(petal.slice(0, 9), 107, 152, 574, 234);
  steps(p, 32);
  line(p.slice(0, 5), mint, 6);
  line(p.slice(4), gold, 6);
  for (let i = 0; i < 8; i++) {
    along(p[i], p[i + 1]);
    if (i) {
      dot(p[i], 8, ink);
      const [x, y] = p[i];
      center(
        x + (i === 5 ? -34 : i === 1 ? 34 : 0),
        y + (i === 5 || i === 1 ? 8 : i < 5 ? 49 : -31),
        String(i),
        paper,
        24,
      );
    }
  }
  axis(p[0], 16);
  txt(604, 248, "0 / 8", mint, 26);
  center(400, 474, "跟着箭头读：先走绿色四步，再走黄色四步。", ink, 23);
  save(
    "05c-revisit",
    "背景固定后，八步依次经过编号一至七，再次经过相同的局部起点",
  );
}
function advance() {
  begin("05 D", "一组走完，为什么画面转过了 45°？", 526);
  const o = [93, 412],
    R = 340;
  const p = (a) => polar(o, a, R);
  const a = p(-55),
    b = p(-19),
    c = p(-10);
  for (const angle of [-55, -19, -10])
    line(
      [o, p(angle)],
      angle === -55 ? paper : angle === -19 ? mint : gold,
      3,
      angle === -19 ? "8 7" : "",
    );
  arc(o, R, -55, -10, track, 2, 0, "4 7");
  arc(o, 169, -55, -19, mint, 3.5, 13);
  arc(o, 259, -19, -10, gold, 4, 13);
  dot(o, 6, ink);
  dot(a, 9, paper);
  dot(b, 9, mint);
  dot(c, 9, gold);
  center(189, 348, "36°", mint, 23);
  txt(299, 426, "再转 9°", gold, 23);
  leader([add(c, [14, 0]), [463, 353], [478, 368]], gold);
  txt(494, 377, "屏幕中的下一组", gold, 24);
  txt(494, 411, "合计顺时针 45°", paper, 22);
  leader([add(b, [12, -3]), [466, 260], [478, 260]], mint);
  txt(494, 266, "固定背景的下一瓣", mint, 24);
  txt(494, 300, "一瓣占 360° ÷ 10", paper, 22);
  leader([add(a, [14, 0]), [478, 134]], paper);
  txt(494, 142, "起始方向", ink, 24);
  center(93, 457, "中心", silver, 23);
  save("05d-drift", "以起始半径为基准，顺时针三十六度的瓣距再加九度背景转动");
}
function frames() {
  begin("05 E", "第 80 拍：同一位置，还是同一瓣？", 526);
  divider(400, 100, 425);
  for (const [j, x] of [202, 598].entries()) {
    const o = [x, 255],
      s = 20;
    let { m } = wheelAt(o, s, false);
    let A = m(wheel(0).anchor),
      E = m(wheel(80, j === 0).ball);
    halo(A, 15, ink, 2.5, "4 5");
    dot(E, 9, gold);
    if (!j) {
      const angle = Math.atan2(A[1] - o[1], A[0] - o[0]) / rad;
      arc(o, dist(A, o), angle - 64, angle - 12, gold, 3, 11, "5 5");
    }
    center(x, 445, j ? "屏幕视角" : "固定背景", ink, 25);
    center(
      x,
      485,
      j ? "8 × 45° = 360°" : "8 × 36° = 288°",
      j ? mint : gold,
      23,
    );
  }
  save(
    "05e-frames",
    "白虚圈标起点，黄点标第八组的终点。局部仍差两瓣，屏幕上两点重合",
  );
}
function swapPlate() {
  begin("04 B", "同一瞬间，换的是轴心", 398);
  divider(400, 100, 335);
  for (const [j, x] of [203, 597].entries()) {
    const { anchor, ball, angle } = swap(1.5, !j),
      m = project(x + 58, 222 - 2.81 * 110, 110),
      a = m(anchor),
      b = m(ball);
    center(x, 130, j ? "换轴后" : "换轴前", ink, 25);
    path([m([-1.87, -2.562]), m([0.84, -3.06])], 31, track, null);
    arrow([lerp(a, b, 0.14), lerp(a, b, 0.86)], paper, 3.8, 16);
    axis(a, 18);
    dot(b, 17, gold, bg, 3);
    center(a[0], a[1] - 36, "轴心", mint, 21);
    center(b[0], b[1] + 49, "移动球", gold, 21);
    center(x, 347, `${j ? "−10.4" : "169.6"}°`, ink, 28);
  }
  save(
    "04b-swap",
    "同一对落点，轴心与移动球互换，方向从一百六十九点六度变成负十点四度",
  );
}
function centers() {
  begin("04 A", "一个图形，两个旋转中心", 520);
  const o = [251, 285],
    s = 42,
    m = project(...o, s),
    state = swap(0.65),
    a = m(state.anchor),
    b = m(state.ball);
  const ps = triangle.map((v) => m(rotate(v, state.phi)));
  path(closed(ps), 23, track, silver);
  for (const p of ps) dot(p, 4, paper, track, 1);
  line([o, a], silver, 2, "6 7");
  halo(a, 1.98 * s, gold, 2, "5 7");
  line([a, b], gold, 3);
  arc(o, 66, 204, 327, mint, 3, 12);
  cross(o);
  dot(b, 12, gold);
  axis(a, 13);
  leader([[484, 175], [438, 175], [402, 223], add(o, [11, -4])], paper);
  txt(500, 175, "C · 整体中心", ink, 24);
  txt(500, 207, "轨道绕 C 顺时针转", mint, 22);
  leader([[484, 284], [440, 284], add(b, [16, -5])], gold);
  txt(500, 288, "B · 移动球", gold, 24);
  txt(500, 320, "绕 A 转，半径 1.98", paper, 22);
  leader([[484, 407], [445, 407], add(a, [21, 2])], mint);
  txt(500, 412, "A · 脚下的砖心", mint, 24);
  txt(500, 444, "它跟轨道一起移动", paper, 22);
  save("04a-centers", "三角形绕中心 C 转，移动球 B 绕随轨道移动的轴心 A 转");
}
function halfPlate() {
  begin("06 A", "从半瓣出发，再旋转复制", 506);
  const { part, petals } = snow(
    8,
    [22.5, 22.5, -22.5, -45, -45, -150, -157.5, -30, 15, 45, 45, 22.5, 45, 45],
  );
  const m = project(222, 283, 17.2);
  for (const ps of petals) line(ps.map(m), track, 8);
  const bright = part.map(m);
  line(bright, mint, 6);
  dot(bright[14], 6, gold);
  const P = seq(part, 467, 112, 238, 302);
  const T = P[14],
    A = P[0],
    B = tail(P);
  line(
    [
      [T[0], 96],
      [T[0], 422],
    ],
    silver,
    1.8,
    "5 7",
  );
  line([bright[14], [406, bright[14][1]], T], silver, 1.6, "5 7");
  line([bright[0], [425, 360], A], silver, 1.6, "5 7");
  line(P.slice(0, 15), paper, 8);
  line(P.slice(14), mint, 8);
  for (const [i, p] of P.entries())
    dot(p, i === 14 ? 8 : 3.5, i === 14 ? gold : ink, bg, 1.2);
  along(P[3], P[4], gold);
  along(P[24], P[25], gold);
  dot(A, 8, ink);
  dot(B, 8, mint);
  center(A[0] - 22, A[1] + 10, "A");
  center(B[0] + 21, B[1] + 10, "B", mint);
  center(223, 487, "8 瓣 · 224 步", ink, 22);
  center(585, 477, "镜像 14 步 ＋ 原半瓣 14 步", mint, 22);
  save(
    "06a-mirror",
    "八瓣霜翎与单瓣放大，白色为镜像半瓣，绿色为原半瓣，金色为瓣尖",
  );
}
function seamPlate() {
  begin("06 B", "旋转一瓣，接缝 A 正好落在 B", 445);
  const o = [243, 345],
    s = 82,
    a = polar(o, -112.5, 217),
    b = polar(o, -67.5, 217),
    c = polar(o, -22.5, 217);
  line([a, o, b], paper, 2.5, "6 7");
  line([o, c], silver, 2, "6 7");
  arrow([a, lerp(a, b, 0.91)], mint, 4, 14);
  arrow([b, lerp(b, c, 0.91)], track, 4, 14);
  arc(o, 126, -112.5, -67.5, gold, 3.5, 12);
  arc(o, 217, -118, -16, track, 2, 0, "4 6");
  dot(a, 9, ink);
  dot(b, 10, mint);
  dot(c, 7, silver);
  cross(o);
  center(243, 107, "位移 D", mint, 23);
  center(243, 265, "45°", gold, 24);
  center(243, 390, "中心 O", silver, 23);
  center(a[0] - 29, a[1] + 8, "A");
  center(b[0] + 29, b[1] + 9, "B", mint);
  txt(487, 151, "沿轨道看", mint, 23);
  txt(487, 191, "B = A + D", ink, 28);
  txt(487, 263, "绕中心看", gold, 23);
  txt(487, 303, "B = R(−45°) A", ink, 28);
  txt(487, 379, "虚线是半径，不是轨道", silver, 21);
  save(
    "06b-seam",
    "接缝放大，起点 A 加上整瓣位移 D 等于 A 顺时针绕中心旋转四十五度",
  );
}
function compare() {
  begin("01 A", "同样四步，两条路线", 452);
  divider(400, 102, 354);
  for (const [i, bpm] of [276, 184].entries()) {
    const x = i ? 596 : 203,
      n = i ? 12 : 8,
      ps = seq(bending(bpm).pts.slice(0, n + 1), x - 132, 150, 264, 196);
    center(x, 121, `${bpm} BPM`, ink, 25);
    steps(ps, 20);
    line(ps.slice(0, 5), mint, 7);
    for (let k = 0; k < 4; k++) along(ps[k], ps[k + 1], ink);
    dot(ps[0], 10, ink);
    dot(ps[4], 11, gold);
    center(x, 402, i ? "3 组闭环 · 12 步" : "2 组闭环 · 8 步", paper, 23);
  }
  save(
    "01a-bend",
    "白点起步，同样五拍走到黄点；长方形走半圈，三角形走三分之一圈",
  );
}
function stars() {
  begin("02 A", "把两步当作一个单元", 443);
  divider(400, 103, 340);
  for (const [j, b] of [180, 216].entries()) {
    const x = j ? 596 : 202;
    const ps = seq(stairs(b).pts.slice(0, j ? 11 : 9), x - 145, 115, 290, 200);
    steps(ps, 17);
    let k = j ? 0 : 2;
    line(ps.slice(k, k + 2), gold, 8);
    line(ps.slice(k + 1, k + 3), mint, 8);
    dot(ps[k], 8, ink);
    dot(ps[k + 2], 8, ink);
    along(ps[k], ps[k + 1]);
    along(ps[k + 1], ps[k + 2]);
    center(
      x,
      368,
      j ? "216 BPM · 每组右转 72°" : "180 BPM · 每组平移",
      ink,
      23,
    );
  }
  center(400, 415, "黄色：长间隔 500 ms　　绿色：短间隔 166.67 ms", paper, 21);
  save("02a-pair", "同样的长短两步在楼梯中平移，在星形中每组转过七十二度");
}
function anglePlate() {
  begin("03 A", "向左拐 60°，球要扫过多少度？", 444);
  const o = [228, 285],
    a = polar(o, 180, 147),
    b = polar(o, -60, 147);
  path([a, o, b], 26, track, paper);
  line([o, [427, 285]], silver, 2.4, "7 8");
  arc(o, 147, 190, 290, gold, 3.3, 14, "6 6");
  arc(o, 91, 0, -60, mint, 3.3, 12);
  axis(o, 13);
  dot(a, 12, gold);
  halo(b, 11, gold, 3);
  along(a, o);
  along(o, b);
  center(157, 214, "120°", gold, 25);
  center(353, 244, "60°", mint, 24);
  txt(465, 148, "球：顺时针扫 120°", gold, 25);
  txt(465, 204, "轨道：左转 60°", mint, 25);
  txt(465, 274, "120° + 60° = 180°", ink, 23);
  txt(465, 327, "设为 120 BPM", ink, 24);
  txt(465, 362, "仍然每 1/3 秒落一次", paper, 22);
  center(230, 366, "虚线是原行进方向", silver, 21);
  save("03a-turn", "顺时针转球一百二十度后，出射方向相对入射方向左转六十度");
}
function chord() {
  begin("04 C", "局部放大：直线插值会向内偏", 424);
  const o = [400, 515],
    R = 380,
    a = polar(o, -133, R),
    b = polar(o, -47, R),
    m = lerp(a, b, 0.5);
  arc(o, R, -133, -47, mint, 5, 0);
  line([a, b], gold, 4);
  line([a, lerp(a, o, 0.42)], track, 2, "6 6");
  line([b, lerp(b, o, 0.42)], track, 2, "6 6");
  dot(a, 9, ink);
  dot(b, 9, ink);
  dot(m, 6, gold);
  dot([400, 135], 6, mint);
  arrow(
    [
      [400, 148],
      [400, m[1] - 11],
    ],
    paper,
    2.5,
    10,
  );
  txt(422, 203, "中点偏差", ink, 22);
  center(400, 116, "理想圆弧", mint, 22);
  center(400, 289, "线性位移", gold, 22);
  center(400, 380, "角度经过放大，便于观察；两个端点始终重合。", silver, 21);
  save(
    "04c-chord",
    "线性插值沿弦移动，中点离中心更近，圆弧和弦只在端点严格重合",
  );
}
function guidePlate() {
  begin("A  /  B", "两个点，决定一条连接线", 397);
  const a = [93, 258],
    b = [468, 130],
    m = lerp(a, b, 0.5);
  line([a, [477, 258]], silver, 2, "6 8");
  line([a, b], track, 28);
  arrow([a, lerp(a, b, 0.94)], mint, 4, 15);
  dot(a, 11, ink);
  dot(b, 11, gold);
  dot(m, 9, mint);
  arc(a, 140, -18.85, 0, gold, 3, 0);
  center(278, 247, "方向角", gold, 22);
  center(93, 304, "A", ink, 24);
  center(470, 105, "B", gold, 24);
  leader([[201, 118], [235, 118], add(m, [-6, -14])], mint);
  txt(111, 123, "中点", mint, 23);
  txt(520, 165, "位置取中点", ink, 24);
  txt(520, 216, "长度取点距", ink, 24);
  txt(520, 267, "朝向看 A → B", mint, 24);
  center(400, 358, "角度从水平向右的虚线量起。", silver, 22);
  save(
    "guide-link",
    "装饰线以两点的中点定位，长度由点距决定，方向角从水平向右量起",
  );
}
compare();
stars();
anglePlate();
centers();
swapPlate();
chord();
overview();
detail();
revisit();
advance();
frames();
halfPlate();
seamPlate();
guidePlate();
