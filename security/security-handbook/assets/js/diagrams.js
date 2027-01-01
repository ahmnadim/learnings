/* ছোট diagram library: কোনো বাইরের dependency নেই, offline-এ চলে। */
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // বাংলা যুক্তাক্ষর/কার বাদ দিয়ে আনুমানিক প্রস্থ
  const len = s => String(s).replace(/[\p{M}\u200c\u200d]/gu, '').length;
  // browser থাকলে আসল মাপ, না থাকলে আনুমানিক
  const ctx = typeof document !== 'undefined' && document.createElement('canvas').getContext('2d');
  const textW = (s, px) => {
    if (!ctx) return len(s) * px * 0.62;
    ctx.font = `600 ${px}px "Noto Sans Bengali","Hind Siliguri","Nirmala UI","Bangla Sangam MN","Vrinda",system-ui,sans-serif`;
    return ctx.measureText(s).width * 1.04;
  };
  let uid = 0;

  const fig = (inner, cap) =>
    `<figure class="fig">${inner}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;

  /* ধাপে ধাপে flow: flow([[title, desc, kind]], {dir:'row'|'col', cap}) */
  window.flow = (steps, o = {}) => fig(
    `<ol class="flow ${o.dir === 'col' ? 'col' : 'row'}">` + steps.map((s, i) =>
      `<li class="k-${s[2] || 'info'}"><span class="n">${i + 1}</span><b>${s[0]}</b>${s[1] ? `<span class="d">${s[1]}</span>` : ''}</li>`
    ).join('') + '</ol>', o.cap);

  /* Graph / flowchart / network diagram
     nodes: {id:[cx, cy, 'line1\nline2', kind, shape]}  shape: box|round|diamond
     edges: [from, to, label, style]  style: ''|'dash'|'bad'|'good' */
  window.graph = ({ w = 720, h, nodes, edges = [], zones = [], cap }) => {
    const id = 'm' + (++uid), N = {};
    for (const k in nodes) {
      const [x, y, label, kind = 'info', shape = 'box'] = nodes[k];
      const lines = String(label).split('\n');
      let bw = Math.max(84, ...lines.map((l, i) => textW(l, i ? 12 : 14) + 26)), bh = 22 + lines.length * 19;
      if (shape === 'diamond') { bw = bw * 1.35 + 10; bh = bh * 1.6; }
      N[k] = { x, y, lines, kind, shape, bw, bh };
    }
    const edgePt = (n, tx, ty) => {
      const dx = tx - n.x, dy = ty - n.y; if (!dx && !dy) return [n.x, n.y];
      const a = n.bw / 2 + 3, b = n.bh / 2 + 3;
      const t = n.shape === 'diamond' ? 1 / (Math.abs(dx) / a + Math.abs(dy) / b)
        : Math.min(dx ? a / Math.abs(dx) : 1e9, dy ? b / Math.abs(dy) : 1e9);
      return [n.x + dx * t, n.y + dy * t];
    };
    const Z = zones.map(([x, y, zw, zh, label, kind = '']) =>
      `<g class="zone ${kind}"><rect x="${x}" y="${y}" width="${zw}" height="${zh}" rx="12"/><text x="${x + 12}" y="${y + 20}">${esc(label)}</text></g>`).join('');
    const E = edges.map(([a, b, label, style = '']) => {
      const A = N[a], B = N[b], p = edgePt(A, B.x, B.y), q = edgePt(B, A.x, A.y);
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, lw = label ? textW(label, 12) + 10 : 0;
      return `<g class="edge ${style}"><line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" marker-end="url(#${id}${style === 'bad' ? 'b' : style === 'good' ? 'g' : ''})"/>` +
        (label ? `<rect class="lb" x="${mx - lw / 2}" y="${my - 10}" width="${lw}" height="20" rx="5"/><text x="${mx}" y="${my + 4}">${esc(label)}</text>` : '') + '</g>';
    }).join('');
    const S = Object.values(N).map(n => {
      const sh = n.shape === 'diamond'
        ? `<polygon points="${n.x},${n.y - n.bh / 2} ${n.x + n.bw / 2},${n.y} ${n.x},${n.y + n.bh / 2} ${n.x - n.bw / 2},${n.y}"/>`
        : `<rect x="${n.x - n.bw / 2}" y="${n.y - n.bh / 2}" width="${n.bw}" height="${n.bh}" rx="${n.shape === 'round' ? n.bh / 2 : 8}"/>`;
      const y0 = n.y - (n.lines.length - 1) * 9.5 + 5;
      return `<g class="node k-${n.kind}">${sh}${n.lines.map((l, i) => `<text class="${i ? 'sub' : 'main'}" x="${n.x}" y="${y0 + i * 19}">${esc(l)}</text>`).join('')}</g>`;
    }).join('');
    const mk = (s, c) => `<marker id="${id}${s}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="${c}" d="M0 0L10 5L0 10z"/></marker>`;
    return fig(`<div class="scroll"><svg class="dg" viewBox="0 0 ${w} ${h}" style="min-width:${Math.min(w, 620)}px" role="img" aria-label="${esc((cap || 'diagram').replace(/<[^>]+>/g, ''))}"><defs>${mk('', 'mk')}${mk('b', 'mk bad')}${mk('g', 'mk good')}</defs>${Z}${E}${S}</svg></div>`, cap);
  };

  /* Sequence diagram: seq(['A','B'], [[0,1,'msg',style]], cap) */
  window.seq = (actors, msgs, cap) => {
    const id = 's' + (++uid), w = 720, pad = 84, gap = (w - pad * 2) / (actors.length - 1), h = 74 + msgs.length * 46;
    const X = i => pad + gap * i;
    const A = actors.map((a, i) => {
      const bw = Math.min(gap - 10, Math.max(110, textW(a, 14) + 24));
      return `<line class="life" x1="${X(i)}" y1="44" x2="${X(i)}" y2="${h - 8}"/><g class="node k-info"><rect x="${X(i) - bw / 2}" y="8" width="${bw}" height="36" rx="8"/><text class="main" x="${X(i)}" y="31">${esc(a)}</text></g>`;
    }).join('');
    const M = msgs.map(([f, t, m, st = ''], k) => {
      const y = 88 + k * 46;
      if (f === t) { const lw = textW(m, 12.5) + 20; const x = Math.max(4, Math.min(w - lw - 4, X(f) - lw / 2)); return `<g class="edge ${st}"><rect class="note" x="${x}" y="${y - 20}" width="${lw}" height="26" rx="6"/><text x="${x + lw / 2}" y="${y - 3}">${esc(m)}</text></g>`; }
      const d = t > f ? 1 : -1, mx = (X(f) + X(t)) / 2, lw = textW(m, 12.5) + 10;
      return `<g class="edge ${st}"><line x1="${X(f) + 3 * d}" y1="${y}" x2="${X(t) - 3 * d}" y2="${y}" marker-end="url(#${id}${st === 'bad' ? 'b' : st === 'good' ? 'g' : ''})"/><rect class="lb" x="${mx - lw / 2}" y="${y - 23}" width="${lw}" height="18"/><text x="${mx}" y="${y - 9}">${esc(m)}</text></g>`;
    }).join('');
    const mk = (s, c) => `<marker id="${id}${s}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="${c}" d="M0 0L10 5L0 10z"/></marker>`;
    return fig(`<div class="scroll"><svg class="dg" viewBox="0 0 ${w} ${h}" style="min-width:600px" role="img" aria-label="${esc((cap || 'sequence').replace(/<[^>]+>/g, ''))}"><defs>${mk('', 'mk')}${mk('b', 'mk bad')}${mk('g', 'mk good')}</defs>${A}${M}</svg></div>`, cap);
  };

  /* Horizontal bar chart: bars([[label, value, note]], {unit, max, cap}) এক series, তাই এক রং */
  window.bars = (rows, o = {}) => {
    const max = o.max || Math.max(...rows.map(r => r[1]));
    return fig(`<div class="bars">` + rows.map(r =>
      `<div class="br" title="${esc(r[0])}: ${esc(r[1].toLocaleString('en'))}${o.unit || ''}"><span class="bl">${r[0]}</span><span class="bt"><i style="width:${(r[1] / max * 84).toFixed(1)}%"></i><b>${r[1].toLocaleString('en')}${o.unit || ''}</b></span>${r[2] ? `<span class="bn">${r[2]}</span>` : ''}</div>`).join('') + '</div>', o.cap);
  };

  /* সময়ের column chart: cols([values], {labels, hot:[index], cap, y}) */
  window.cols = (vals, o = {}) => {
    const w = 700, h = 190, L = 40, B = 28, T = 14, max = o.max || Math.max(...vals), bw = (w - L - 8) / vals.length, hot = o.hot || [];
    const Y = v => h - B - v / max * (h - B - T);
    const g = [0, .5, 1].map(f => `<line class="grid" x1="${L}" x2="${w}" y1="${Y(max * f)}" y2="${Y(max * f)}"/><text class="ax" x="${L - 6}" y="${Y(max * f) + 4}" text-anchor="end">${Math.round(max * f)}</text>`).join('');
    const b = vals.map((v, i) => {
      const cw = Math.min(24, bw - 2), x = L + i * bw + (bw - cw) / 2, y = Y(v), hh = h - B - y, lab = o.labels ? o.labels[i] : i, r = Math.min(4, hh);
      return `<g><title>${esc(lab)}: ${v}</title><rect class="hit" x="${L + i * bw}" y="${T}" width="${bw}" height="${h - B - T}"/>` +
        (v ? `<path class="col ${hot.includes(i) ? 'hot' : ''}" d="M${x},${h - B}V${y + r}q0,-${r} ${r},-${r}h${cw - 2 * r}q${r},0 ${r},${r}V${h - B}z"/>` : '') +
        (hot.includes(i) && hot.length < 4 ? `<text class="val" x="${x + cw / 2}" y="${y - 4}">${v}</text>` : '') +
        (o.labels && (!o.every || i % o.every === 0) ? `<text class="ax" x="${x + cw / 2}" y="${h - 9}" text-anchor="middle">${esc(lab)}</text>` : '') + '</g>';
    }).join('');
    return fig(`${o.y ? `<div class="ytitle">${o.y}</div>` : ''}<div class="scroll"><svg class="dg" viewBox="0 0 ${w} ${h}" style="min-width:520px" role="img" aria-label="${esc((o.cap || 'chart').replace(/<[^>]+>/g, ''))}">${g}${b}</svg></div>`, o.cap);
  };

  window.tbl = (head, rows, cap) => fig(`<div class="scroll"><table><thead><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, cap);

  const box = (cls, icon, name) => (t, b) => `<aside class="box ${cls}"><div class="bh"><span aria-hidden="true">${icon}</span> ${name}${t ? ': ' + t : ''}</div><div>${b}</div></aside>`;
  window.ex = box('ex', '🏠', 'সহজ উদাহরণ');
  window.story = box('story', '📰', 'সত্যি ঘটনা');
  window.tip = box('tip', '💡', 'মনে রাখুন');
  window.warn = box('warn', '⚠️', 'সাবধান');
  window.xdr = box('xdr', '🖥️', 'XDR dashboard-এ');
  window.pro = box('pro', '🧭', 'Senior-এর চোখে');
  window.lab = box('lab', '🧪', 'নিজে করুন');

  /* Code: code('bash', text) বা code('bash', text, output)। লেখা নিজে থেকেই escape হয়।
     Backslash থাকলে String.raw`...` ব্যবহার করুন। */
  window.code = (label, text, output) => `<div class="code"><div class="ch"><span>${label}</span><button class="cp" type="button">Copy</button></div><pre><code>${esc(text.replace(/^\n|\s+$/g, ''))}</code></pre>${output ? `<div class="co">ফল</div><pre class="out"><code>${esc(output.replace(/^\n|\s+$/g, ''))}</code></pre>` : ''}</div>`;
  /* সাধারণ ভুলের table: oops([[ভুল, কী হয়, ঠিক উপায়]]) */
  window.oops = rows => '<h2>যেসব ভুল সবাই করে</h2>' + window.tbl(['ভুল', 'ফল', 'ঠিক উপায়'], rows);
})();
