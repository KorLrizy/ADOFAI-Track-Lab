import fs from "node:fs";
import { marked } from "marked";
import "./figures.js";
import { assemble } from "./reader/assemble.js";
const read = (f) => fs.readFileSync(f, "utf8"),
  write = (f, text) => {
    const slug = f.split('/').at(-1).replace('.html', '');
    const root = f.startsWith('demos/') ? '../' : './';
    // Online bookmarks open the matching reader route; file:// remains standalone.
    const jump = `<script>if(location.protocol==='https:'||location.protocol==='http:')location.replace('${root}#${slug}')</script>`;
    const standalone = text + "\n";
    originals.set(slug, standalone);
    fs.writeFileSync(f, standalone.replace('</title>', '</title>' + jump));
  };
const originals = new Map();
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
const downloads = [...chapters.map(([slug]) => originals.get(slug)), originals.get('guide')];
fs.writeFileSync('index.html', assemble(chapters, downloads, geometry));
console.log("Built " + chapters.length + " offline labs: " + base);
