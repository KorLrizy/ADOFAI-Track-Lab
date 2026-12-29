const $ = (id) => document.getElementById(id),
  board = $("board"),
  ctl = $("controls"),
  out = $("status");
const fmt = (x, n = 3) => String(+x.toFixed(n)),
  ice = "#83dbed",
  gold = "#ffc576",
  pink = "#fb8eaa",
  low = "#416688",
  fog = "#8faec8";
let running = false,
  last = 0,
  frame = 0,
  clock = 0,
  limit = 1,
  rate = 1,
  draw = () => {},
  atEnd = false;
function btn(text, action, parent = ctl) {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = () => {
    stop();
    action();
    draw();
  };
  parent.append(b);
  return b;
}
function row() {
  const el = document.createElement("div");
  el.className = "row";
  ctl.append(el);
  return el;
}
function choices(arr, on, index = 0) {
  const box = row();
  const buttons = arr.map((text, i) =>
    btn(
      text,
      () => {
        update(i);
        on(i);
      },
      box,
    ),
  );
  function update(i) {
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  }
  update(index);
  return update;
}
function slider(label, min, max, step, value, action) {
  const l = document.createElement("label"),
    name = document.createElement("span"),
    input = document.createElement("input");
  name.textContent = label;
  input.type = "range";
  Object.assign(input, { min, max, step, value });
  l.append(name, input);
  ctl.append(l);
  input.oninput = () => {
    stop();
    action(+input.value);
    draw();
  };
  return input;
}
function stop() {
  running = false;
  cancelAnimationFrame(frame);
  if ($("play")) $("play").textContent = "播放";
}
function tick(now) {
  if (!running) return;
  clock = Math.min(limit, clock + (rate * Math.max(0, Math.min(100, now - last))) / 1000);
  last = now;
  draw();
  if (clock === limit) stop();
  else frame = requestAnimationFrame(tick);
}
function player(end, speed, start, extra, label = "进度") {
  clock = start;
  limit = end;
  rate = speed;
  const bar = slider(label, 0, end, 0.001, start, (v) => {
    clock = v;
    atEnd = false;
  });
  bar.id = "seek";
  const line = row();
  const b = document.createElement("button");
  b.id = "play";
  b.textContent = "播放";
  line.append(b);
  b.onclick = () => {
    if (running) {
      stop();
      return;
    }
    if (clock >= limit) clock = 0;
    atEnd = false;
    last = performance.now();
    running = true;
    b.textContent = "暂停";
    frame = requestAnimationFrame(tick);
  };
  extra(line);
  btn(
    "重置",
    () => {
      clock = 0;
      atEnd = false;
    },
    line,
  );
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
function status(...vals) {
  out.replaceChildren(
    ...vals.map((text) => {
      const el = document.createElement("span");
      el.textContent = text;
      return el;
    }),
  );
  if ($("seek")) $("seek").value = clock;
}
function scene(bounds, width = 360, height = 280, margin = 20) {
  const x = bounds.map((p) => p[0]),
    y = bounds.map((p) => p[1]);
  const x0 = Math.min(...x),
    x1 = Math.max(...x),
    y0 = Math.min(...y),
    y1 = Math.max(...y),
    scale = Math.min(
      (width - 2 * margin) / Math.max(0.01, x1 - x0),
      (height - 2 * margin) / Math.max(0.01, y1 - y0),
    );
  const map = ([a, b]) =>
    [
      width / 2 + scale * (a - (x0 + x1) / 2),
      height / 2 - scale * (b - (y0 + y1) / 2),
    ].map((t) => +t.toFixed(3));
  let svg = "";
  function line(ps, color = ice, w = 3, dash = "") {
    if (ps.length < 2) return;
    svg += `<polyline points="${ps.map(map).join(" ")}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${dash || "none"}"/>`;
  }
  function dot(p, r = 3, c = ice, stroke = "#0c1929", w = 1) {
    const [a, b] = map(p);
    svg += `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
  }
  function balls(a, b, r) {
    dot(a, r * scale, "none", low, 0.9);
    line([a, b], fog, 1.5);
    dot(a, 6, ice);
    dot(b, 6, gold);
  }
  return {
    line,
    dot,
    balls,
    scale,
    get: () =>
      `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${svg}</svg>`,
  };
}
const square = (r) => [
  [-r, -r],
  [r, r],
];
const close = (ps) => [...ps, ps[0]];
function trace(ps, active, outline = ps) {
  const s = scene(outline),
    w = Math.max(2, Math.min(10, s.scale * 0.27));
  s.line(ps, low, w);
  s.line(ps.slice(0, active + 1), ice, w);
  for (const p of ps)
    s.dot(p, Math.max(1.2, Math.min(3, s.scale * 0.1)), "#0b1828", fog, 0.9);
  s.dot(ps[active], 5, gold);
  return s.get();
}
function compare() {
  let bpm = 184;
  const set = choices(
    ["276 · 原形", "230 · 过渡", "184 · 三角"],
    (i) => {
      bpm = [276, 230, 184][i];
      input.value = bpm;
    },
    2,
  );
  const input = slider("等效 BPM", 138, 306, 0.5, bpm, (v) => {
    bpm = v;
    set([276, 230, 184].indexOf(v));
  });
  player(30, 1.5, 0, (line) =>
    btn(
      "下一步",
      () => {
        const t = clock % 5;
        clock =
          clock >= 30
            ? 0
            : clock - t + ([1.5, 3, 4, 5].find((x) => x > t + 1e-7) ?? 5);
      },
      line,
    ),
  );
  function panel(b) {
    const { pts, k, anchor, ball } = beatState(b, clock);
    const visible = pts.slice(0, 25);
    let guide = visible.flatMap(([x, y]) => [
      [x - 1, y - 1],
      [x + 1, y + 1],
    ]);
    const s = scene(guide, 200, 200, 9);
    s.line(visible, low, Math.min(10, s.scale * 0.4));
    for (const p of visible) s.dot(p, 2, ice);
    s.balls(anchor, ball, 1);
    return `<div><b>${b} BPM</b>${s.get()}<small>${fmt((1.5 * b * 180) / 276)}° / ${fmt((b * 180) / 276)}°</small></div>`;
  }
  draw = () => {
    board.className = "pair";
    board.innerHTML = panel(276) + panel(bpm);
    status(
      `${fmt(clock, 2)} / 30 拍`,
      `${fmt((clock * 60) / 276)} 秒`,
      `每组转向 ${fmt(720 - (900 * bpm) / 276)}°`,
    );
  };
}
function star() {
  let b = 216;
  const options = [180, 198, 202.5, 210, 216, 225];
  const mark = choices(
    ["楼梯", "十角", "八角", "六角", "五角", "四角"],
    (i) => {
      b = options[i];
      bar.value = b;
      clock = 1;
    },
    4,
  );
  const bar = slider("等效 BPM", 180, 230, 0.5, b, (v) => {
    b = v;
    clock = 1;
    mark(options.indexOf(b));
  });
  player(1, 0.2, 1, (line) => btn("完整图", () => (clock = 1), line), "绘制");
  draw = () => {
    const { pts, n, groups, per } = stairs(b),
      f = (clock * n) / 2;
    rate = 2 / n;
    let j = Math.min(n, Math.floor(f) * 2 + (f % 1 >= 0.75 ? 1 : 0));
    board.innerHTML = trace(pts, j);
    status(
      `${b} BPM`,
      `${fmt(1.5 * b)}° / ${fmt(0.5 * b)}°`,
      `每组 ${fmt(per)}°`,
      groups ? `${n} 步闭合` : b === 180 ? "直行楼梯" : "前 40 步",
    );
  };
}
function curves() {
  const options = [
    ["边数", 3, 24, 1, 6],
    ["奇数顶点", 5, 23, 2, 5],
    ["振幅 / °", 5, 50, 1, 24],
    ["增量 / °", 1, 6, 0.25, 3],
    ["同向步数", 1, 5, 1, 3],
    ["瓣数", 3, 12, 1, 6],
  ];
  let mode = 2,
    v = 24;
  choices(
    ["正多边形", "星形交叉", "波浪", "卷曲", "蛇形", "花瓣"],
    (i) => {
      mode = i;
      const [name, min, max, step, val] = options[i];
      bar.previousSibling.textContent = name;
      v = val;
      Object.assign(bar, { min, max, step, value: v });
      clock = 1;
    },
    2,
  );
  const bar = slider(...options[2], (x) => {
    v = x;
    clock = 1;
  });
  player(1, 0.2, 1, (line) => btn("完整图", () => (clock = 1), line), "绘制");
  draw = () => {
    const { pts, bpms } = equal(mode, v),
      n = bpms.length;
    rate = 4 / n;
    board.innerHTML = trace(pts, Math.floor(clock * n));
    let a = Math.min(...bpms),
      b = Math.max(...bpms);
    status(
      `${options[mode][0]}：${v}`,
      `${n} 步`,
      `${fmt(a)}${b - a > 0.001 ? " – " + fmt(b) : ""} BPM`,
      "每步 333.33 ms",
    );
  };
}
function triangleDemo() {
  let comp = true;
  choices(["同步补偿", "关闭补偿"], (i) => (comp = !i));
  player(3, 0.58, 0.6, (line) => {
    btn(
      "换轴前",
      () => {
        clock = 1.5;
        atEnd = true;
      },
      line,
    );
    btn(
      "换轴后",
      () => {
        clock = 1.5;
        atEnd = false;
      },
      line,
    );
  });
  draw = () => {
    const { phi, anchor, ball, angle, next } = swap(clock, atEnd, comp),
      s = scene(square(4.9), 360, 294, 9);
    const ps = triangle.map((p) => rotate(p, phi));
    s.line(close(ps), low, 12);
    ps.forEach((p) => s.dot(p, 2.6, ice));
    s.dot([0, 0], 2, fog);
    s.line([[0, 0], anchor], fog, 1, "4 4");
    s.balls(anchor, ball, 1.98);
    board.innerHTML = s.get();
    status(
      `第 ${next ? 5596 : 5593} 砖`,
      `${fmt(clock)} 拍`,
      `轨道 ${fmt(phi, 2)}°`,
      `双球 ${fmt(angle, 2)}°`,
      comp ? "青色为轴心" : "未补偿 · 换轴时会跳动",
    );
  };
}
function ten() {
  let local = false;
  choices(["屏幕视角", "固定背景"], (i) => (local = !!i));
  player(80, 2, 0, (line) => {
    btn(
      "下一瓣",
      () => (clock = clock === 80 ? 0 : 10 * (Math.floor(clock / 10) + 1)),
      line,
    );
    btn("80 拍终点", () => (clock = 80), line);
  });
  draw = () => {
    let { phi, anchor, ball, group } = wheel(clock, local),
      s = scene(square(7.6), 360, 314, 8);
    for (let i = 0; i < 10; i++) {
      const ps = petal.map((p) => rotate(p, phi - i * 36));
      s.line(ps, low, 5);
      for (let j of [5, 15]) s.dot(ps[j], 3, "#0b1929", fog);
    }
    s.line(
      petal.map((p) => rotate(p, phi - group * 36)),
      ice,
      2.6,
    );
    s.dot(petal[0], 9, "none", pink, 2);
    s.balls(anchor, ball, 1);
    board.innerHTML = s.get();
    status(
      `${fmt(clock, 2)} / 80 拍`,
      `完成 ${Math.floor(clock / 10)} 组`,
      local ? "背景锁定" : `背景 ${fmt(phi, 2)}°`,
      clock === 80 ? (local ? "仅走 8 瓣" : "回到起点") : "粉圈为初始位置",
    );
  };
}
function flake() {
  let n = 8,
    h = [
      22.5, 22.5, -22.5, -45, -45, -150, -157.5, -30, 15, 45, 45, 22.5, 45, 45,
    ],
    ix = 6;
  const ns = slider("瓣数", 3, 16, 1, n, (v) => (n = v));
  const pick = slider("半瓣第几段", 1, 14, 1, ix + 1, (v) => {
    ix = v - 1;
    angle.value = h[ix];
  });
  const angle = slider(
    "相对向下 / °",
    -180,
    180,
    0.5,
    h[ix],
    (v) => (h[ix] = v),
  );
  btn("恢复霜翎", () => {
    h = [
      22.5, 22.5, -22.5, -45, -45, -150, -157.5, -30, 15, 45, 45, 22.5, 45, 45,
    ];
    n = 8;
    ns.value = n;
    ix = 6;
    pick.value = 7;
    angle.value = h[ix];
  });
  draw = () => {
    const { petals, part } = snow(n, h),
      s = scene(petals.flat(), 360, 316, 12);
    for (let i = n - 1; i >= 0; i--) {
      const a = petals[i];
      s.line(a, i ? low : ice, Math.max(2, s.scale * 0.37));
      s.dot(a[14], 3, gold);
      for (const j of [13 - ix, 14 + ix]) s.line(a.slice(j, j + 2), pink, 3);
    }
    board.innerHTML = s.get();
    status(
      `${n} 瓣 × 28 步`,
      `半瓣第 ${ix + 1} 段`,
      `${h[ix]}°`,
      dist(part.at(-1), petals[1][0]) < 1e-6 ? "接缝闭合" : "未闭合",
    );
  };
}
({ compare, star, curves, triangle: triangleDemo, wheel: ten, snow: flake })[
  document.body.dataset.demo
]();
draw();
