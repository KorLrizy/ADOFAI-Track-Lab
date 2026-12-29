import fs from "node:fs";
import { marked } from "marked";
import "./figures.js";
const read = (f) => fs.readFileSync(f, "utf8"),
  write = (f, text) => fs.writeFileSync(f, text + "\n");
const base = "https://korlrizy.github.io/ADOFAI-Track-Lab/",
  repo = "https://github.com/KorLrizy/ADOFAI-Track-Lab";
const chapters = [
  [
    "01-timing",
    "compare",
    "等时变换",
    "长方形与三角形",
    "同样的 30 拍，为什么一边走三圈，另一边只走两圈？",
    "青色是轴心，金色是移动球。两幅图按各自大小缩放；可拖动两个滑条对照。",
  ],
  [
    "02-stars",
    "star",
    "等时变换",
    "楼梯折成星形",
    "不改长短间隔，找出五角星的 216 BPM。",
    "切换角数或拖动 BPM。点播放从头描绘，金点表示已走到的位置。",
  ],
  [
    "03-curves",
    "curves",
    "方向设计",
    "等间隔几何生成器",
    "固定每步用时，用六种转向规则画出曲线。",
    "选择形状后调节参数。数值按每步 1/3 秒倒推，动画按观察速度播放。",
  ],
  [
    "04-pivot",
    "triangle",
    "案例 04:18",
    "三角轨道与双球换轴",
    "切换换轴前后，用两颗不同颜色的球看清瞬间交换。",
    "青色是轴心，金色是移动球。关掉补偿可观察未跟随背景的误差。",
  ],
  [
    "05-loop",
    "wheel",
    "案例 03:27",
    "十瓣雪花的八组循环",
    "锁定背景，再看第 80 拍，分清画面和局部坐标。",
    "亮线是本组路径，粉圈标出初始轴心。切换视角不会改变进度。",
  ],
  [
    "06-snow",
    "snow",
    "设计实践",
    "从半瓣拼出整圈",
    "用一个可编辑的半瓣理解镜像、复制和自动闭合。",
    "试着把第 7 段的角度改动 5°。粉色是联动段，金点是每瓣中间的顶点。",
  ],
];
const geometry = read("src/geometry.js"),
  scripts = read("src/demos.js"),
  css = read("src/style.css");
const { triangle, petal, rotate, stairs, equal, snow } = new Function(
  geometry + ";return {triangle,petal,rotate,stairs,equal,snow}",
)();
const diagrams = [
  [triangle.concat([triangle[0]])],
  [stairs(216).pts],
  [equal(5, 7).pts],
  [triangle.concat([triangle[0]])],
  Array.from({ length: 10 }, (_, i) => petal.map((p) => rotate(p, i * 36))),
  snow(
    8,
    [22.5, 22.5, -22.5, -45, -45, -150, -157.5, -30, 15, 45, 45, 22.5, 45, 45],
  ).petals,
];
function icon(paths, i) {
  if (i === 0)
    paths = [
      [
        [0, 0],
        [3, 0],
        [3, 1],
        [0, 1],
        [0, 0],
      ],
      ...paths.map((path) =>
        path.map(([x, y]) => [x * 0.4 + 6, y * 0.4 + 0.45]),
      ),
    ];
  const all = paths.flat(),
    X = all.map((p) => p[0]),
    Y = all.map((p) => p[1]);
  const dx = Math.max(...X) - Math.min(...X),
    dy = Math.max(...Y) - Math.min(...Y),
    s = Math.min(206 / dx, 107 / dy);
  const point = ([x, y]) => [
    (120 + s * (x - Math.min(...X) - dx / 2)).toFixed(2),
    (65 - s * (y - Math.min(...Y) - dy / 2)).toFixed(2),
  ];
  const [x, y] = point(paths[0][0]);
  return `<svg viewBox="0 0 240 130" fill="none" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${paths.map((p, j) => `<polyline points="${p.map(point).join(" ")}" stroke="${j === 0 && i > 3 ? "#ffc576" : "#83dbed"}" stroke-width="${i > 3 ? 1.55 : 3}"/>`).join("")}<circle cx="${x}" cy="${y}" r="3.4" fill="#ffc576"/>${i === 3 ? `<circle cx="${x}" cy="${y}" r="23" stroke="#7591aa" stroke-dasharray="3 4"/><circle cx="${x}" cy="${y - 23}" r="4" fill="#fb8eaa"/>` : ""}</svg>`;
}
// Markdown keeps ordinary relative image links for GitHub. Inline the same
// SVG for single-file downloads; all elements come from the local generator.
function plates(html) {
  return html.replace(
    /<p><img src="figures\/([a-z0-9-]+\.svg)" alt="([^"]+)"\s*\/?><\/p>/g,
    (_, file, label) =>
      `<figure class="plate"><button type="button" class="expand" aria-label="放大：${label}" data-file="${file}">${read("docs/figures/" + file).trim()}<span>点图放大 ↗</span></button></figure>`,
  );
}
function page(title, description, body, id = "") {
  if (body.includes('class="plate"'))
    body += `<script>${read("src/viewer.js")}</script>`;
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#091321"><title>${title} · ADOFAI 轨道研究室</title><meta name="description" content="${description}"><style>${css}</style></head><body data-demo="${id}">${body}<footer><span>TRACK LAB　/　01—06</span><a href="${id ? "../" : ""}guide.html">事件速查与进阶练习</a><a href="${repo}">GitHub 源码 ↗</a><a href="https://korlrizy.github.io/Rime-Studio/">霜翎编辑器 ↗</a></footer>${id ? `<script>\n(()=>{\n'use strict';\n${geometry}\n${scripts}\n})();\n</script>` : ""}</body></html>`;
}
const guide = marked
  .parse(read("docs/field-guide.md"))
  .replace("../README.md", "index.html")
  .replaceAll("<table>", '<div class="table"><table>')
  .replaceAll("</table>", "</table></div>");
write(
  "guide.html",
  page(
    "速查与练习",
    "坐标系、曲线、投影与检查清单",
    `<main style="max-width:760px"><header><a href="index.html">← 轨道研究室</a><a href="guide.html" download>保存 HTML ↓</a></header><article>${plates(guide)}</article></main>`,
  ),
);
const cards = chapters
  .map(
    ([file, id, tag, title, sub], i) =>
      `<a class="card" href="demos/${file}.html"><div><span>0${i + 1}　 /　${tag}</span><h2>${title}</h2><p>${sub}</p></div>${icon(diagrams[i], i)}</a>`,
  )
  .join("");
write(
  "index.html",
  page(
    "首页",
    "从等时变换到双球换轴，六个可离线使用的互动实验。",
    `<main><header><span class="brand">ADOFAI　/　TRACK LAB</span><a href="${repo}/archive/refs/heads/main.zip">打包下载 ↓</a></header><section class="hero"><div class="eyebrow">轨道制作知识库　·　六个互动实验</div><h1>同一段节奏，<br>可以画出什么？</h1><p>从一条楼梯出发，把它折成星形。再让球穿过旋转的雪花，看看每一个落点是怎么算出来的。</p><a class="go" href="demos/01-timing.html">从等时变换开始 →</a></section><section class="grid">${cards}</section><section class="notes"><h2>如何使用</h2><p>每一章都可以单独保存为 HTML，断网后继续拖动和计算。要在手机上完整浏览，下载压缩包并解压，用浏览器打开 index.html。所有演示均为静音几何示意，不是游戏引擎回放。</p><p>案例来自 <a href="https://www.youtube.com/watch?v=ImHu3mvX4Hg">노가다 크루 · Silentroom – 1KXYZ∅ [None-effect]</a> 的谱面分析。本项目不附原谱、音频或视频，非官方项目。</p></section></main>`,
  ),
);
chapters.forEach(([file, id, tag, title, sub, hint], i) => {
  const md = read(`docs/${file}.md`),
    heading = md.split("\n")[0].slice(2);
  const prev = i
    ? `<a href="${chapters[i - 1][0]}.html">← 上一章</a>`
    : '<a href="../index.html">← 目录</a>';
  const next =
    i + 1 < chapters.length
      ? `<a href="${chapters[i + 1][0]}.html">下一章：${chapters[i + 1][3]} →</a>`
      : '<a href="../index.html">全部实验 →</a>';
  const content = marked
    .parse(md.slice(md.indexOf("\n")))
    .replaceAll("<table>", '<div class="table"><table>')
    .replaceAll("</table>", "</table></div>");
  write(
    `demos/${file}.html`,
    page(
      title,
      sub,
      `<main class="lesson"><header><a href="../index.html">← 轨道研究室</a><a href="${file}.html" download>保存本章 HTML ↓</a></header><div class="eyebrow">0${i + 1}　/　${tag}</div><h1>${heading}</h1><div class="columns"><section class="lab"><div id="board" role="img" aria-label="${title}交互图"></div><noscript>请使用支持 JavaScript 的浏览器打开。</noscript><div id="status"></div><div id="controls"></div><p class="hint">${hint}</p></section><article>${plates(content)}<nav>${prev}${next}</nav></article></div></main>`,
      id,
    ),
  );
});
console.log("Built " + chapters.length + " offline labs: " + base);
