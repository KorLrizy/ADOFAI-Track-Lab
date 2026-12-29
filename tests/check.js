import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { JSDOM, VirtualConsole } from "jsdom";
const read = (file) => fs.readFileSync(file, "utf8");
const {
  beatState,
  bending,
  stairs,
  equal,
  swap,
  triangle,
  wheel,
  snow,
  dist,
  rotate,
  petal,
} = new Function(
  read("src/geometry.js") +
    ";return {beatState,bending,stairs,equal,swap,triangle,wheel,snow,dist,rotate,petal}",
)();
const near = (a, b = [0, 0], eps = 1e-5) =>
  assert.ok(dist(a, b) < eps, `${a} != ${b}`);
for (const [b, n] of [
  [276, 8],
  [184, 12],
]) {
  const { pts } = bending(b);
  near(pts[n]);
  assert(pts.slice(1, n).every((p) => dist(p) > 0.1));
  for (let t of [1.5, 3, 4, 5, 10, 15, 30]) {
    const start = beatState(b, t - 1e-8),
      end = beatState(b, t);
    near(start.ball, end.anchor);
    near(start.anchor, end.ball);
  }
}
for (const [b, n] of [
  [198, 20],
  [202.5, 16],
  [210, 12],
  [216, 10],
  [225, 8],
]) {
  const s = stairs(b);
  assert.equal(s.n, n);
  near(s.pts[0], s.pts.at(-1));
}
for (const [mode, v] of [
  [0, 6],
  [1, 5],
  [2, 24],
  [3, 3],
  [4, 3],
  [5, 7],
]) {
  const g = equal(mode, v);
  if ([0, 1, 5].includes(mode)) near(g.pts.at(-1));
  g.bpms.forEach((b, i) =>
    assert(Math.abs((180 - g.turns[i]) / (3 * b) - 1 / 3) < 1e-9),
  );
}
near(swap(1.5, true).ball, swap(1.5).anchor);
near(swap(1.5, true).anchor, swap(1.5).ball);
assert(dist(swap(1.5, true, false).ball, swap(1.5).anchor) > 0.01);
for (const t of [0, 1.5, 3]) {
  const x = swap(t);
  assert(triangle.some((p) => dist(rotate(p, x.phi), x.anchor) < 2e-6));
}
near(petal[20], rotate(petal[0], -36));
near(wheel(0).anchor, wheel(80).ball);
near(wheel(0).ball, wheel(80).anchor);
assert(dist(wheel(80, true).ball, wheel(0).anchor) > 1);
for (let t = 0.5; t < 80; t += 0.5) {
  near(wheel(t - 1e-8).ball, wheel(t).anchor);
  near(wheel(t - 1e-8).anchor, wheel(t).ball);
}
for (let n = 3; n <= 16; n++) {
  const { petals } = snow(
    n,
    [22.5, 22.5, -22.5, -45, -45, -150, -157.5, -30, 15, 45, 45, 22.5, 45, 45],
  );
  petals.forEach((p, j) => {
    near(p.at(-1), petals[(j + 1) % n][0]);
    for (let i = 1; i < p.length; i++)
      assert(Math.abs(dist(p[i - 1], p[i]) - 1) < 1e-8);
  });
}
console.log(
  "Geometry: beats, closures, 159 swaps, end state and 14 petal counts OK",
);
const pages = fs
  .readdirSync("demos")
  .filter((f) => f.endsWith(".html"))
  .map((f) => "demos/" + f);
assert.equal(pages.length, 6);
const illustrations = new Set();
for (const file of ["index.html", "guide.html", ...pages]) {
  const errors = [],
    vc = new VirtualConsole();
  vc.on("jsdomError", (e) => errors.push(e.message));
  const dom = new JSDOM(read(file), {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.scrollTo = () => {};
    },
  });
  const w = dom.window,
    d = w.document;
  if (file === 'index.html') {
    assert.equal(d.querySelectorAll('.entry').length, 6);
    assert.equal(d.querySelectorAll('#drawing [data-part="tip"]').length, 8);
    for (const anchor of d.querySelectorAll('.entry > a, .guide')) {
      w.location.hash = anchor.hash;
      w.dispatchEvent(new w.HashChangeEvent('hashchange'));
      assert.equal(d.querySelector('#contents [aria-current]').hash,anchor.hash);
      assert(d.querySelector('article .expand svg'));
      if (anchor.hash !== '#guide') assert(d.querySelector('#board svg'));
    }
    assert(d.querySelector('article code.event'));
    assert.deepEqual(errors, []);
    w.close();
    console.log('OK single-file reader, six routes and guide');
    continue;
  }
  if (file !== "index.html") {
    // jsdom has no modal implementation; test the actual cloned image and scale controls.
    const dialog = d.querySelector(".viewer");
    dialog.showModal = () => dialog.setAttribute("open", "");
    dialog.close = () => dialog.removeAttribute("open");
    const md = read(
      file === "guide.html"
        ? "docs/field-guide.md"
        : file.replace("demos/", "docs/").replace(".html", ".md"),
    );
    const names = [
      ...md.matchAll(/!\[[^\]]+\]\(figures\/([\w-]+\.svg)\)/g),
    ].map((m) => m[1]);
    assert(names.length > 0);
    assert.deepEqual(
      [...d.querySelectorAll(".expand")].map((b) => b.dataset.file),
      names,
    );
    for (const b of d.querySelectorAll(".expand")) {
      const svg = read("docs/figures/" + b.dataset.file).trim();
      illustrations.add(b.dataset.file);
      assert(read(file).includes(svg));
      assert(!/NaN|undefined|Infinity|<script|href=/.test(svg));
      const xml = new w.DOMParser().parseFromString(svg, "image/svg+xml");
      assert(!xml.querySelector("parsererror"));
      b.click();
      assert(dialog.open);
      dialog.querySelector('[data-zoom="3"]').click();
      assert.equal(dialog.querySelector("svg").style.width, "300%");
      dialog.querySelector(".dismiss").click();
      assert(!dialog.open);
    }
  }
  assert(!d.querySelector("script[src],link[rel=stylesheet],iframe,img[src]"));
  for (const a of d.querySelectorAll("a[href]")) {
    const url = a.getAttribute("href");
    if (!url.startsWith("https://"))
      assert(
        fs.existsSync(path.join(path.dirname(file), url)),
        file + ": " + url,
      );
  }
  if (file.startsWith("demos")) {
    const check = () => {
      assert.deepEqual(errors, []);
      assert(d.querySelector("#board svg"));
      assert(d.getElementById("status").textContent.length > 0);
      assert(
        !/NaN|Infinity|undefined/.test(
          d.getElementById("board").innerHTML +
            d.getElementById("status").textContent,
        ),
      );
    };
    check();
    for (const b of d.querySelectorAll("#controls button")) {
      b.click();
      if (b.id === "play") {
        await new Promise((r) => setTimeout(r, 40));
        b.click();
      }
      check();
    }
    for (const input of d.querySelectorAll("input"))
      for (const v of [input.min, input.max]) {
        input.value = v;
        input.dispatchEvent(new w.Event("input"));
        check();
      }
    if (file.includes("04-pivot")) {
      const click = (s) =>
        [...d.querySelectorAll("button")]
          .find((b) => b.textContent === s)
          .click();
      click("同步补偿");
      click("换轴前");
      assert(d.getElementById("status").textContent.includes("169.6"));
      click("换轴后");
      assert(
        d.getElementById("status").textContent.includes("−10.4") ||
          d.getElementById("status").textContent.includes("-10.4"),
      );
    }
    if (file.includes("05-loop")) {
      const text = d.getElementById("status").textContent;
      assert(text.includes("8 组") && text.includes("仅走 8 瓣"));
    }
  }
  assert.deepEqual(errors, []);
  w.close();
  console.log("OK", file);
}
assert.deepEqual(
  [...illustrations].sort(),
  fs
    .readdirSync("docs/figures")
    .filter((f) => f.endsWith(".svg"))
    .sort(),
);
console.log("Verified embedded SVGs and zoom:", illustrations.size);
