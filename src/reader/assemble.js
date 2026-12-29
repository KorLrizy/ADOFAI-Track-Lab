import fs from 'node:fs';

const read = name => fs.readFileSync(new URL(name, import.meta.url), 'utf8');
const data = value => Array.isArray(value)
  ? `[${value.map(data).join(', ')}]`
  : JSON.stringify(value).replaceAll('<', '\\u003c');
const palette = {
  '383a3e': 'plate', '62656a': 'plate-line', '515459': 'plate-grid',
  edf0f1: 'plate-ink', cdd1d5: 'plate-paper', aeb4b9: 'plate-silver',
  '97e2c0': 'plate-green', f7c983: 'plate-gold',
};

// Change only the annotation layers of the original plates. Keep the
// generated coordinates shared with the Markdown illustrations.
function tips(points, width) {
  return `<polyline data-part="tip" points="${points.join(' ')}" fill="none" stroke="var(--rail-tip)" stroke-width="${width}" stroke-linecap="butt"/>`;
}
function wheel(svg) {
  let caps = '';
  for (const [,line,w] of svg.matchAll(/<polyline points="([^"]+)" stroke="#515459" fill="none" stroke-width="([\d.]+)"/g)) {
    const pts = line.split(' ');
    if (pts.length === 21) caps += tips(pts.slice(4,7),w);
  }
  return svg.replace(/<circle [^>]*stroke="#91959a"[^>]*\/>/g,'').replace('</svg>', caps + '</svg>');
}
function mirror(svg) {
  const lines = Array.from(svg.matchAll(/<polyline points="([^"]+)"/g), m => m[1].split(' '));
  const petals = lines.filter(p => p.length === 29).slice(0,8);
  const halves = lines.filter(p => p.length === 15);
  if (petals.length !== 8 || halves.length !== 2) throw Error('Unexpected mirror plate geometry');
  const caps = petals.map(p => tips(p.slice(13,16),10)).join('') +
    tips([halves[0].at(-2),halves[0].at(-1),halves[1][1]],8);
  return svg.replace(/<circle [^>]*(?:fill="#f7c983"| r="3.5")[^>]*\/>/g,'')
    .replaceAll('stroke="#62656a" fill="none" stroke-width="8"','stroke="var(--rail-base)" fill="none" stroke-width="10"')
    .replaceAll('stroke="#97e2c0" fill="none" stroke-width="6"','stroke="var(--rail-first)" fill="none" stroke-width="10"')
    .replace('</svg>',caps+'</svg>');
}

const events = new Set('AddObject MoveDecorations SetSpeed RepeatEvents Twirl'.split(' '));
const fields = new Set('angleData tag eventTag pivotOffset positionOffset parallaxOffset angleOffset rotationOffset duration floor rz_bo rz_ms rz_lh rz_lb rzrp .adofai'.split(' '));
const terms = new Set('BPM Planet Floor zoom 3D ADOFAI'.split(' '));
const words = new RegExp('(?<![a-zA-Z0-9_])(?:' + [...events,...fields,...terms].map(s => s.replace('.', '\\.')).join('|') + ')(?![a-zA-Z0-9_])','g');
function token(word) {
  if (terms.has(word)) return `<span class="term">${word}</span>`;
  return `<code class="${events.has(word)?'event':'key'}">${word}</code>`;
}
function notation(text) {
  return text.replace(/#[^\n]*|(?:angleOffset|duration|cos|sin|atan2|tan|mod|reverse)(?![A-Za-z])|\d+(?:\.\d+)?°?/g, t => {
    const role = t.startsWith('#') ? 'annotation' : fields.has(t) ? 'symbol' : /^\d/.test(t) ? 'constant' : 'function';
    return `<span class="${role}">${t}</span>`;
  });
}
function typeset(article) {
  return article.replace(/<svg\b.*?<\/svg>|<pre>.*?<\/pre>|<code>.*?<\/code>|<[^>]+>|[^<]+/gs, part => {
    if (part.startsWith('<pre>')) {
      return part.replace(/(<code[^>]*>)(.*?)(<\/code>)/s, (_,start,body,end) => start + body.split('\n').map(line => {
        const value = notation(line).replace(/( +)(?=<span class="annotation">)/g,'<span class="indent">$1</span>');
        return line ? `<span class="line">${value}</span>` : '';
      }).join('\n') + end);
    }
    if (part.startsWith('<code>')) {
      const word = part.slice(6,-7);
      if (fields.has(word) || events.has(word) || terms.has(word)) return token(word);
      return `<code class="expression${word.length < 17 ? ' brief' : ''}">${notation(word)}</code>`;
    }
    return part.startsWith('<') ? part : part.replace(words,token);
  });
}
function chapter(row,standalone) {
  const [file,id,tag,title,sub] = row;
  let hint = row[5].replace('金点','陶土色圆点');
  const heading = standalone.match(/<h1>(.*?)<\/h1>/)[1];
  let article = standalone.split('<article>')[1].split('</article>')[0].split('<nav>')[0]
    .split('<p><a href="index.html">返回章节目录')[0].replace(`<h1>${heading}</h1>`,'');
  if (id === 'wheel') {
    hint = '橙色是本组路径，琥珀色是瓣尖，粉圈标出初始轴心。切换视角不会改变进度。';
    article = article.replace(/<svg .*?<\/svg>/gs,wheel).replaceAll('亮线是当前一组走过的路径','橙色是当前一组走过的路径');
  }
  if (id === 'snow') {
    hint = '试着把第 7 段的角度改动 5°。陶土色是联动段，琥珀色短块标出瓣尖。';
    article = article.replaceAll('「半瓣第几段」','「半瓣段号」')
      .replaceAll('粉色标出所有会一起变化的段。青色是第一瓣。','陶土色标出所有会一起变化的段，橙色标出第一瓣，琥珀色短块标出瓣尖。')
      .replaceAll('白色为镜像半瓣','左半为镜像半瓣').replace(/<svg [^>]*aria-label="八瓣霜翎.*?<\/svg>/gs,mirror);
  }
  const labels = /白色虚圈|白点|白线|白箭头/g;
  article = article.replace(/<p>.*?<\/p>/g,p => p.replace(labels,t => '<span class="dayInk">深色</span><span class="nightInk">白色</span>'+t.replace(/^白色?/,'')))
    .replace(labels,t => '高亮'+t.replace(/^白色?/,''))
    .replaceAll('<a href="https','<a target="_blank" rel="noopener noreferrer" href="https')
    .replaceAll('点图放大 ↗','点图放大').replaceAll('<th>','<th scope="col">');
  for (const [hex,key] of Object.entries(palette)) article = article.replaceAll('#'+hex,`var(--${key})`);
  return [file,id,tag,title,sub,hint,heading,typeset(article)];
}

export function assemble(chapters, originals, geometry) {
  const rows = [...chapters,['guide','guide','附录','事件速查与进阶练习','坐标系、曲线、投影与检查清单','']];
  const content = rows.map((row,i) => chapter(row, originals[i]));
  const fonts = ['Song','Hei'].map(name => {
    const woff = fs.readFileSync(new URL(`fonts/${name.toLowerCase()}.woff2`,import.meta.url),'base64');
    return `@font-face{font-family:"Lab ${name}";font-display:swap;font-weight:700;src:url(data:font/woff2;base64,${woff}) format("woff2")}\n`;
  }).join('');
  const script = `"use strict";(()=>{\n${geometry}\nfunction experiment(idLab){\n${read('experiments.js')}\nreturn stop;\n}\nconst chapters=${data(content)};\nconst originals=${data(originals)};\n${read('panel.js')}\n${read('app.js')}\n})();`;
  const app = script.replace('const paths={search:',()=>`const UI_TIME=2;\n${read('motion.js')}\nconst paths={search:`);
  if (/<\/script/i.test(app)) throw Error('Unexpected script end tag');
  return read('base.html').replace('<!--license-->',()=>`<!--\n${read('../../LICENSE')}\n-->`)
    .replace('<!--font-->',()=>`<!--\n${read('fonts/OFL.txt')}-->`)
    .replace('/*styles*/',()=>fonts+read('reader.css')).replace('/*app*/',()=>app);
}
