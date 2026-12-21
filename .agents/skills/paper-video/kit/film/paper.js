// PAPER: component + motion library for the paper-video house style (window.P).
// Everything is paper on a desk. Build components in scene build(); animate them in run() with the motion helpers.
// Pure functions of t (seconds). In paper-video projects bpm = 60, so a "beat" IS a second: C.spHit(t, 3.2) fires at 3.2 s.
// Voice timing: window.WORDS = [{ w, s, e }] from scripts/voice.py. Anchor everything to what the speaker says: P.find('the phrase').
(() => {
  const C = window.C;
  const { W, H, el, reg, put, sp, spHit, clamp, lerp, mulberry32, noise1 } = C;
  const WORDS = window.WORDS || [];
  // tall formats are read on a phone: everything component-sized scales up (CSS var --sc + P.SC for JS-sized parts)
  const SC = C.FMT === '9x16' || C.FMT === '4x5' ? 1.25 : 1;
  C.stage.style.setProperty('--sc', String(SC));
  const AR = /[؀-ۿ]/;
  const dirOf = (s) => (AR.test(s) ? 'rtl' : 'ltr');
  const px = (n) => `${n.toFixed(1)}px`;

  // ------------------------------------------------------------------ edges
  // A sheet's outline as a clip-path polygon (px). edge: 'cut' (scissors: almost straight, tiny wobble)
  // or 'torn' (fibrous, on the sides listed in `torn`, e.g. 'b' or 'lr'). Displacement is inward, so the bbox holds.
  function outline(w, h, o = {}) {
    const r = mulberry32(o.seed ?? 7), nz = noise1(o.seed ?? 7);
    const torn = o.edge === 'torn' ? (o.torn || 'b') : '', amp = o.amp ?? 7, out = o.out || 0;
    const pts = [];
    if (o.edge === 'scissor') return scissorOutline(w, h, o);
    const side = (x0, y0, x1, y1, nx, ny, key) => {   // n = inward normal
      const len = Math.hypot(x1 - x0, y1 - y0);
      const isT = torn.includes(key), step = isT ? 6 : len / 3, n = Math.max(1, Math.round(len / step));
      for (let i = 0; i < n; i++) {
        const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u);
        let d = isT ? amp * (0.95 + 0.55 * nz(i * 0.33 + key.charCodeAt(0)) + 0.45 * (r() * 2 - 1)) : 0.9 + r() * 1.4;
        if (i === 0) d = isT ? d : 0.6 + r();
        d = Math.max(0, d - out);
        pts.push(`${px(x + nx * d)} ${px(y + ny * d)}`);
      }
    };
    side(0, 0, w, 0, 0, 1, 't'); side(w, 0, w, h, -1, 0, 'r'); side(w, h, 0, h, 0, -1, 'b'); side(0, h, 0, 0, 1, 0, 'l');
    return `polygon(${pts.join(',')})`;
  }

  // Scissor cut on the vertical sides only ('lr' default): long straight cuts that change angle where the blades
  // re-bite, with an occasional tiny notch. Top and bottom stay straight (the strip usually runs off the frame).
  function scissorOutline(w, h, o) {
    const r = mulberry32(o.seed ?? 5), amp = o.amp ?? 12, out = o.out || 0, sides = o.sides || 'lr';
    const col = (x0, inward, down) => {
      const pts = []; let y = 0, d = r() * amp;
      const push = (yy, dd) => { const dx = Math.max(0, dd - out); pts.push([x0 + inward * dx, down ? yy : h - yy]); };
      push(0, d);
      while (y < h) {
        y = Math.min(h, y + 60 + r() * 110);
        const nd = clamp(d + (r() * 2 - 1) * amp * 0.9, 0, amp * 1.6);
        if (y < h && r() < 0.35) { push(y - 3, nd); push(y, nd + 2.5 + r() * 2.5); push(y + 3, nd); }   // re-bite notch
        else push(y, nd);
        d = nd;
      }
      return pts;
    };
    const L = sides.includes('l') ? col(0, 1, false) : [[0, h], [0, 0]];
    const R = sides.includes('r') ? col(w, -1, true) : [[w, 0], [w, h]];
    // order: left side bottom→top, then right side top→bottom
    const all = [...L, ...R];
    return `polygon(${all.map(([x, y]) => `${px(x)} ${px(y)}`).join(',')})`;
  }

  // ------------------------------------------------------------------ shadows (lift 0 = resting, 1 = held above the desk)
  function shadow(l, dark) {
    const a = dark ? [0.35, 0.28] : [0.22, 0.11];
    return `drop-shadow(0 ${lerp(1, 4, l).toFixed(2)}px ${lerp(0.6, 3, l).toFixed(2)}px rgba(${dark ? '8,4,40' : '23,19,61'},${lerp(a[0], a[0] * 0.6, l).toFixed(3)})) ` +
           `drop-shadow(0 ${lerp(7, 30, l).toFixed(2)}px ${lerp(9, 30, l).toFixed(2)}px rgba(${dark ? '8,4,40' : '23,19,61'},${lerp(a[1], a[1] * 1.5, l).toFixed(3)}))`;
  }

  // ------------------------------------------------------------------ the sheet (base of every paper component)
  // o: { x, y, w, h, rot, color, edge: 'cut'|'torn'|'clean', torn: 'b'|'lr'|…, amp, seed, radius, cls, dark, rim }
  function sheet(parent, o) {
    const wrap = el('div', { class: `pp ${o.cls || ''}${o.dark ? ' on-dark' : ''}`, style: `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px` }, parent);
    const edge = o.edge || 'cut';
    if ((edge === 'torn' || edge === 'scissor') && o.rim !== false) {
      const rim = el('div', { class: 'rim' }, wrap);
      rim.style.clipPath = edge === 'torn' ? outline(o.w, o.h, { ...o, edge, out: 2.4, amp: (o.amp ?? 7) * 1.15 })
                                           : outline(o.w, o.h, { ...o, edge, out: 4 });
      if (o.rimColor) rim.style.background = o.rimColor;
    }
    const sh = el('div', { class: 'sh' }, wrap);
    if (edge === 'clean') sh.style.borderRadius = `${o.radius ?? 18}px`;
    else sh.style.clipPath = outline(o.w, o.h, { ...o, edge });
    if (o.color) sh.style.backgroundColor = o.color;
    const inn = el('div', { class: 'in' }, sh);
    reg(wrap, { r: o.rot || 0 });
    return { el: wrap, sh, in: inn, x: o.x, y: o.y, w: o.w, h: o.h, rot: o.rot || 0, dark: !!o.dark };
  }

  // ------------------------------------------------------------------ components
  /** Printed photo: white border, optional caption strip, cut or torn edge. o: { src, x, y, w, h, rot, bd, bdb, caption, edge, bw } */
  function photo(parent, o) {
    const it = sheet(parent, { ...o, cls: `photo ${o.cls || ''}`, color: o.color || '#fff' });
    it.el.style.setProperty('--bd', `${o.bd ?? 14}px`);
    it.el.style.setProperty('--bdb', `${o.bdb ?? o.bd ?? 14}px`);
    it.in.style.backgroundImage = `url(${o.src})`;
    if (o.pos) it.in.style.backgroundPosition = o.pos;
    if (o.bw) it.in.style.filter = 'grayscale(1) contrast(1.05)';
    if (o.caption) { const c = el('div', { class: 'cap', dir: dirOf(o.caption) }, it.sh, o.caption); it.cap = c; }
    return it;
  }

  /** Presenter photo on a strip of paper cut by scissors on the LEFT and RIGHT edges only (no photo border).
   *  o: { src, x, y, w, h, rot, pos, bw, sides: 'lr', amp, seed, dark } — pivot is the bottom centre (for P.walk). */
  function strip(parent, o) {
    const it = sheet(parent, { ...o, edge: 'scissor', sides: o.sides || 'lr', amp: o.amp ?? 13, cls: `strip ${o.cls || ''}`, color: o.color || '#fff' });
    it.sh.style.backgroundImage = `url(${o.src}), var(--grain)`;
    it.sh.style.backgroundSize = `cover, 260px 260px`;
    it.sh.style.backgroundPosition = `${o.pos || '50% 15%'}, 0 0`;
    if (o.bw) it.sh.style.filter = 'grayscale(1) contrast(1.05)';
    it.el.style.transformOrigin = '50% 100%';
    return it;
  }

  /** A strip of tape with torn (zigzag) ends. o: { x, y, w, rot, clear } (x, y = centre) */
  function tape(parent, o) {
    const w = o.w || 130, h = o.h || 34;
    const t = el('div', { class: `tape${o.clear ? ' clear' : ''}`, style: `left:${o.x - w / 2}px;top:${o.y - h / 2}px;width:${w}px;height:${h}px` }, parent);
    const r = mulberry32(o.seed ?? 3), pts = [];
    for (let i = 0; i <= 6; i++) pts.push(`${px(r() * 5)} ${px((h * i) / 6)}`);
    for (let i = 6; i >= 0; i--) pts.push(`${px(w - r() * 5)} ${px((h * i) / 6)}`);
    t.style.clipPath = `polygon(${pts.join(',')})`;
    return { el: reg(t, { r: o.rot || 0 }), rot: o.rot || 0, kind: 'tape' };
  }

  /** Sticky note. o: { x, y, w, h, rot, text, color } */
  function note(parent, o) {
    const it = sheet(parent, { ...o, h: o.h || o.w, cls: 'note', edge: 'cut' });
    it.in.style.fontSize = `${(o.size || 34) * SC}px`;
    if (o.color) it.sh.style.setProperty('background-color', o.color, 'important');
    it.in.setAttribute('dir', dirOf(o.text || ''));
    it.in.innerHTML = o.text || '';
    el('div', { class: 'curl' }, it.sh);
    return it;
  }

  /** Small UI card (like the proposal cover cards). o: { x, y, w, h, rot, icon, iconColor, title, body, html } */
  function card(parent, o) {
    const it = sheet(parent, { ...o, h: o.h || 150, edge: 'clean', radius: 18, color: '#fff', cls: `cardpp ${o.cls || ''}` });
    const d = dirOf(`${o.title || ''}${o.body || ''}`);
    it.in.innerHTML = o.html || `<div class="card" dir="${d}" style="background:none;height:100%;box-sizing:border-box">
      <div class="hd">${o.icon ? `<span class="ic" style="${o.iconColor ? `background:${o.iconColor}` : ''}">${o.icon}</span>` : ''}${o.title || ''}</div>${o.body || ''}</div>`;
    return it;
  }

  /** Pill label. o: { text, x, y, kind: 'p'|'y'|'w'|'l'|'line', rot, size } (x, y = centre) */
  function chip(parent, o) {
    const c = el('span', { class: `chip ${o.kind || 'p'}`, dir: dirOf(o.text) }, parent, o.text);
    if (o.size) c.style.fontSize = `${o.size}px`;
    c.style.left = `${o.x}px`; c.style.top = `${o.y}px`; c.style.translate = '-50% -50%';
    return { el: reg(c, { r: o.rot || 0 }), rot: o.rot || 0, kind: 'chip' };
  }

  /** Big number + label. o: { x, y, w, num, label, color, size } */
  function stat(parent, o) {
    const d = el('div', { class: 'stat abs', dir: dirOf(o.label || ''), style: `left:${o.x}px;top:${o.y}px;width:${o.w || 260}px` }, parent,
      `<div class="num" style="${o.color ? `color:${o.color};` : ''}${o.size ? `font-size:${o.size}px` : ''}">${o.num}</div><div class="lb">${o.label || ''}</div>`);
    return { el: reg(d), rot: 0, kind: 'stat' };
  }

  /** Chat bubble. o: { text, side: 'u' (person) | 'a' (AI), x, y, w } (x, y = top-left) */
  function bubble(parent, o) {
    const b = el('div', { class: `bubble ${o.side || 'u'}`, dir: dirOf(o.text), style: `left:${o.x}px;top:${o.y}px;${o.w ? `width:${o.w}px;max-width:none` : ''}` }, parent, o.text);
    return { el: reg(b), rot: 0, kind: 'bubble' };
  }

  /** Screenshot in a window frame, on paper. o: { src, title, x, y, w, h, rot, pos } */
  function win(parent, o) {
    const it = sheet(parent, { ...o, edge: 'clean', radius: 16, color: '#fff', cls: 'win' });
    it.in.innerHTML = `<div class="bar"><i></i><i></i><i></i><b>${o.title || ''}</b></div><div class="shot" style="background-image:url(${o.src});${o.pos ? `background-position:${o.pos}` : ''}"></div>`;
    return it;
  }

  /** Numbered steps. o: { items: [], x, y, w, gap } → { el, rows } */
  function steps(parent, o) {
    const d = dirOf(o.items.join(' '));
    const box = el('div', { class: 'steps abs', dir: d, style: `left:${o.x}px;top:${o.y}px;width:${o.w}px;display:flex;flex-direction:column;gap:${o.gap ?? 16}px` }, parent);
    const rows = o.items.map((s, i) => reg(el('div', { class: 'row' }, box, `<i>${i + 1}</i><span>${s}</span>`)));
    return { el: reg(box), rows, kind: 'steps' };
  }

  /** Flow of paper nodes joined by hand-drawn arrows.
   *  o: { x, y, nodes: [{ k, t, s, hl, purple }], nw, nh, gap, dir: 'h'|'v', seed } → { nodes, paths } */
  function flow(parent, o) {
    const dir = o.dir || 'h', nw = o.nw || 280, nh = o.nh || 130, gap = o.gap || 80;
    const nodes = o.nodes.map((n, i) => {
      const x = o.x + (dir === 'h' ? i * (nw + gap) : 0), y = o.y + (dir === 'v' ? i * (nh + gap) : 0);
      const rtl = AR.test(`${n.t}${n.s || ''}`);
      const it = sheet(parent, { x, y, w: nw, h: nh, rot: n.rot ?? ((i % 2 ? 1 : -1) * 0.8), seed: (o.seed || 11) + i * 7,
        cls: `node${n.hl ? ' hl' : ''}${n.purple ? ' pp-p' : ''}${rtl ? ' rtl' : ''}` });
      it.in.setAttribute('dir', rtl ? 'rtl' : 'ltr');
      const ic = n.icon && window.G ? `<div class="nic">${window.G.icon(n.icon, o.iconSize || 40, n.hl ? 'var(--ink)' : 'var(--p)', 2.2)}</div>` : '';
      it.in.innerHTML = `${ic}<div class="ntx">${n.k ? `<div class="k">${n.k}</div>` : ''}<div class="ti">${n.t}</div>${n.s ? `<div class="su">${n.s}</div>` : ''}</div>`;
      if (ic) it.in.classList.add('has-ic');
      return it;
    });
    const svg = svgLayer(parent);
    const rtlFlow = o.rtl;   // arrows run right → left for Arabic flows laid out right to left (pass nodes in reading order + rtl:true)
    const paths = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i], b = nodes[i + 1];
      let p0, p1;
      if (dir === 'h') { p0 = [a.x + nw + 10, a.y + nh / 2]; p1 = [b.x - 14, b.y + nh / 2]; }
      else { p0 = [a.x + nw / 2, a.y + nh + 10]; p1 = [b.x + nw / 2, b.y - 14]; }
      paths.push(arrowPath(svg, p0, p1, { bend: dir === 'h' ? -18 : 18, cls: o.arrowCls || '' }));
    }
    if (rtlFlow) {   // mirror positions: first node on the right
      const span = (nodes.length - 1) * (nw + gap);
      nodes.forEach((n, i) => { n.el.style.left = `${o.x + span - i * (nw + gap)}px`; n.x = o.x + span - i * (nw + gap); });
      paths.forEach((p, i) => { const a = nodes[i], b = nodes[i + 1]; setArrow(p, [a.x - 10, a.y + nh / 2], [b.x + nw + 14, b.y + nh / 2], 18); });
    }
    return { nodes, paths, svg, kind: 'flow' };
  }

  // ------------------------------------------------------------------ ink (hand-drawn lines + arrows)
  function svgLayer(parent) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'ink'); s.setAttribute('width', W); s.setAttribute('height', H);
    parent.appendChild(s); return s;
  }
  function setArrow(p, a, b, bend) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const cx = mx - (dy / L) * bend, cy = my + (dx / L) * bend;
    const ang = Math.atan2(b[1] - cy, b[0] - cx), hl = 16, sp1 = 0.5;
    const h1 = [b[0] - hl * Math.cos(ang - sp1), b[1] - hl * Math.sin(ang - sp1)], h2 = [b[0] - hl * Math.cos(ang + sp1), b[1] - hl * Math.sin(ang + sp1)];
    p.setAttribute('d', `M${a[0]} ${a[1]} Q${cx} ${cy} ${b[0]} ${b[1]} M${h1[0]} ${h1[1]} L${b[0]} ${b[1]} L${h2[0]} ${h2[1]}`);
    p._len = p.getTotalLength();
  }
  function arrowPath(svg, a, b, o = {}) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    if (o.cls) p.setAttribute('class', o.cls);
    svg.appendChild(p); setArrow(p, a, b, o.bend ?? -20);
    return reg(p);
  }
  /** A free arrow on its own layer. o: { from: [x,y], to: [x,y], bend, cls: 'p'|'y'|'w' } */
  function arrow(parent, o) { return arrowPath(svgLayer(parent), o.from, o.to, o); }
  /** Any hand-drawn path (circle around a word, underline…). o: { d, cls } */
  function ink(parent, o) {
    const svg = svgLayer(parent), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', o.d); if (o.cls) p.setAttribute('class', o.cls);
    svg.appendChild(p); p._len = p.getTotalLength();
    return reg(p);
  }
  /** Loose hand-drawn ellipse around a box (for circling a word or a number). */
  const scribbleCircle = (x, y, w, h) => {
    const cx = x + w / 2, cy = y + h / 2, rx = w / 2 + 14, ry = h / 2 + 12;
    return `M${cx + rx * 0.9} ${cy - ry * 0.55} C${cx + rx * 1.15} ${cy + ry * 0.9} ${cx - rx * 1.1} ${cy + ry * 1.12} ${cx - rx} ${cy}` +
           ` C${cx - rx * 0.95} ${cy - ry * 1.05} ${cx + rx * 0.7} ${cy - ry * 1.25} ${cx + rx * 1.05} ${cy - ry * 0.1}`;
  };

  // ------------------------------------------------------------------ type
  // words(): '*x*' = accent colour, '==x==' = yellow marker sweep behind the word. Arabic text switches to RTL + Readex Pro.
  /** o: { x, y, w, size, cls: 'display'|'body'|'label', color, align, lh, weight } → { el, words, marks, dir } */
  function words(parent, text, o = {}) {
    const d = o.dir || dirOf(text);
    const box = el('div', { class: `t ${o.cls || 'display'}`, dir: d,
      style: `left:${o.x}px;top:${o.y}px;width:${o.w || W - 2 * o.x}px;font-size:${o.size || 64}px;${o.color ? `color:${o.color};` : ''}` +
             `text-align:${o.align || (d === 'rtl' ? 'right' : 'left')};${o.lh ? `line-height:${o.lh};` : ''}${o.weight ? `font-weight:${o.weight};` : ''}` }, parent);
    const list = [], marks = [];
    let inAcc = false, inMk = false;   // markers may span words: '*كل شهر*', '==two words=='
    text.split(/\s+/).filter(Boolean).forEach((tok) => {
      let s = tok, cls = inAcc ? 'accent' : '', m = inMk;
      if (s.startsWith('*')) { inAcc = true; cls = 'accent'; s = s.slice(1); }
      if (s.startsWith('==')) { inMk = true; m = true; s = s.slice(2); }
      const end = s.match(/(\*|==)([.,!?؟،:]?)$/);
      if (end) { s = s.slice(0, end.index) + end[2]; if (end[1] === '*') inAcc = false; else inMk = false; }
      const end2 = s.match(/(\*|==)([.,!?؟،:]?)$/);   // both markers closing on one word
      if (end2) { s = s.slice(0, end2.index) + end2[2]; if (end2[1] === '*') inAcc = false; else inMk = false; }
      // in RTL lines, consecutive plain Latin words stay one left-to-right run ("AI Product Lead"), not reversed
      const lat = d === 'rtl' && !cls && !m && !AR.test(s) && /\p{L}/u.test(s);
      const prev = list[list.length - 1];
      if (lat && prev && prev._lat) { prev.textContent += ` ${s}`; prev._n++; return; }
      if (list.length) box.appendChild(document.createTextNode(' '));
      const sp_ = el('span', { class: `w ${cls}${lat ? ' lat' : ''}` }, box, s);
      sp_._lat = lat; sp_._n = 1;
      if (m) { const mk = el('span', { class: 'mk' }, sp_); marks.push(reg(mk, { sx: 1 })); mk._word = list.length; }
      list.push(reg(sp_));
    });
    return { el: reg(box), words: list, marks, dir: d, size: o.size || 64, kind: 'words' };
  }

  /** Words appear one by one (soft rise). at: seconds for word 0, or an array (one per word, e.g. from P.wordTimes).
   *  o: { per: 0.07 s between words, out: seconds to leave (or null), lift: 0.35 em } */
  function say(t, L, at, o = {}) {
    const per = o.per ?? 0.07, lift = (o.lift ?? 0.32) * L.size;
    L.words.forEach((w, i) => {
      const ti = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * per;
      const k = spHit(t, ti, 'snappy');
      let o_ = clamp(k * 1.6), y = (1 - k) * lift;
      if (o.out != null) { const q = sp(t, o.out + i * 0.02, 'snappy'); o_ *= 1 - clamp(q * 1.4); y -= q * lift * 0.6; }
      put(w, { o: o_, y, hide: o_ <= 0.002 });
    });
    L.marks.forEach((mk) => {
      const i = mk._word, ti = (Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * per) + (o.markDelay ?? 0.25);
      put(mk, { sx: clamp(sp(t, ti, 'default')) });
    });
  }

  // ------------------------------------------------------------------ motion (pure functions of t, seconds)
  const DIRS = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0], none: [0, 0] };
  /** Paper slides onto the desk and settles: extra rotation and a lifted shadow while it moves.
   *  o: { from: 'down'|'up'|'left'|'right'|'none', dist, spin (deg), preset, out (s), to (exit dir), idle (seed) } */
  function place(t, it, at, o = {}) {
    const k = spHit(t, at, o.preset || 'default');
    const v = DIRS[o.from || 'down'], dist = o.dist ?? 140, spin = o.spin ?? (o.from === 'left' ? -6 : o.from === 'right' ? 6 : 4);
    let x = v[0] * dist * (1 - k), y = v[1] * dist * (1 - k), r = it.rot + spin * (1 - k), lift = clamp(1 - k), op = clamp(k * 3), s = 1 + 0.04 * clamp(1 - k);
    if (o.out != null) {
      const q = sp(t, o.out, 'snappy'), u = DIRS[o.to || 'up'], d2 = o.outDist ?? dist * 1.4;
      x += u[0] * d2 * q; y += u[1] * d2 * q; r += (o.outSpin ?? -5) * q; lift = Math.max(lift, clamp(q * 2)); op *= 1 - clamp((q - 0.55) * 3);
    }
    if (o.idle != null) { const n = idle(t, o.idle, o.idleAmp ?? 1); x += n.x; y += n.y; r += n.r; }
    const props = { x, y, r, s, o: op, hide: op <= 0.002 };
    if (it.el.classList && it.el.classList.contains('pp')) props.filter = shadow(lift, it.dark);
    put(it.el, props);
    return k;
  }
  /** Walking paper cut-out: rocks left/right on its bottom pivot with a small bob, like a paper puppet stepping.
   *  Walks in from a side over `dur`, then keeps a softer walk in place while on screen.
   *  o: { from: 'left'|'right'|null, dist, dur, sway (deg), bob (px), step (s per step), out, to } */
  function walk(t, it, at, o = {}) {
    if (t < at) { put(it.el, { hide: true }); return 0; }
    const dur = o.dur ?? 1.4, u = C.ease.out(clamp((t - at) / dur)), dist = o.dist ?? 420, sgn = o.from === 'right' ? 1 : o.from === 'left' ? -1 : 0;
    const ph = (t - at) / (o.step ?? 0.42) * Math.PI;
    const sway = (o.sway ?? 3.2) * lerp(1, o.rest ?? 0.45, u), bob = (o.bob ?? 9) * lerp(1, o.rest ?? 0.45, u);
    let x = sgn * dist * (1 - u), y = -bob * Math.abs(Math.sin(ph)), r = it.rot + sway * Math.sin(ph), op = clamp((t - at) / 0.12);
    if (o.out != null && t > o.out) {
      const q = C.ease.inOut(clamp((t - o.out) / dur)), s2 = o.to === 'left' ? -1 : 1;
      x += s2 * dist * q; y -= bob * 0.6 * Math.abs(Math.sin(ph)) * q; op *= 1 - clamp((q - 0.8) * 5);
    }
    put(it.el, { x, y, r, o: op, hide: op <= 0.002, filter: shadow(0.25 + 0.25 * Math.abs(Math.sin(ph)), it.dark) });
    return u;
  }
  /** Laid down from above: starts big and lifted, lands flat. */
  function drop(t, it, at, o = {}) {
    const k = spHit(t, at, o.preset || 'default');
    let s = 1 + (o.from ?? 0.14) * (1 - k), op = clamp(k * 2.5), lift = clamp(1 - k), r = it.rot + (o.spin ?? 3) * (1 - k), y = 0;
    if (o.out != null) { const q = sp(t, o.out, 'snappy'); op *= 1 - clamp(q * 1.5); s += 0.06 * q; lift = Math.max(lift, q); y -= 30 * q; }
    const props = { s, o: op, r, y, hide: op <= 0.002 };
    if (it.el.classList && it.el.classList.contains('pp')) props.filter = shadow(lift, it.dark);
    put(it.el, props);
    return k;
  }
  /** Tape slaps on / chips pop on: quick scale settle. */
  function slap(t, it, at, o = {}) {
    const k = spHit(t, at, o.preset || 'snappy');
    let op = clamp(k * 4), s = 1 + (o.from ?? 0.35) * (1 - k);
    if (o.out != null) op *= 1 - clamp(sp(t, o.out, 'snappy') * 1.4);
    put(it.el, { s, o: op, r: it.rot + (o.spin ?? 8) * (1 - k), hide: op <= 0.002 });
    return k;
  }
  /** Fade + small rise for plain DOM (stats, bubbles, step rows). */
  function rise(t, e, at, o = {}) {
    const k = spHit(t, at, o.preset || 'snappy'); let op = clamp(k * 1.8), y = (o.dist ?? 26) * (1 - k);
    if (o.out != null) { const q = sp(t, o.out, 'snappy'); op *= 1 - clamp(q * 1.4); y -= q * 18; }
    put(e.el || e, { o: op, y, hide: op <= 0.002 });
    return k;
  }
  /** Cut-out reveal: the sheet is revealed along a direction like a blade passing ('l' → reveals from the left edge). */
  function cut(t, it, at, dur = 0.55, dir = 'l') {
    const u = C.ease.out(clamp((t - at) / dur)), q = (1 - u) * 100;
    const ins = { l: [0, q, 0, 0], r: [0, 0, 0, q], t: [0, 0, q, 0], b: [q, 0, 0, 0] }[dir];
    put(it.el, { clip: u >= 1 ? 'none' : `inset(${ins[0] - (dir === 't' ? 0 : 6)}% ${ins[1]}% ${ins[2]}% ${ins[3]}%)`, hide: u <= 0 });
    return u;
  }
  /** Draw an ink path between t0 and t0 + dur. Dashed paths fade in instead. */
  function draw(t, p, t0, dur = 0.5, o = {}) {
    const u = C.ease.inOut(clamp((t - t0) / dur)), L = p._len || 1;
    const dashed = p.classList && p.classList.contains('dash');
    let op = dashed ? u : u > 0 ? 1 : 0;
    if (o.out != null) op *= 1 - clamp(sp(t, o.out, 'snappy') * 1.5);
    put(p, dashed ? { o: op, hide: op <= 0 } : { o: op, hide: op <= 0, css: { strokeDasharray: `${L} ${L}`, strokeDashoffset: `${(L * (1 - u)).toFixed(1)}` } });
    return u;
  }
  /** Flow: node i lands at times[i]; arrow i draws between node i and node i+1. */
  function flowRun(t, F, times, o = {}) {
    F.nodes.forEach((n, i) => place(t, n, times[i], { from: o.from || 'down', dist: o.dist ?? 60, out: o.out, to: o.to, idle: o.idle != null ? o.idle + i : null }));
    F.paths.forEach((p, i) => draw(t, p, times[i] + 0.15, Math.max(0.25, (times[i + 1] - times[i]) * 0.7), { out: o.out }));
  }
  /** Idle breathing so resting paper is never frozen: ±1.5 px, ±0.25°. */
  function idle(t, seed, amp = 1) {
    const a = noise1(seed), b = noise1(seed + 101), c = noise1(seed + 202);
    return { x: a(t * 0.35) * 1.6 * amp, y: b(t * 0.3) * 1.6 * amp, r: c(t * 0.25) * 0.28 * amp };
  }
  /** Slow camera push on a scene root (or any element): scale s0 → s1 between t0 and t1, origin = centre. */
  function push(t, e, t0, t1, s0 = 1, s1 = 1.04, o = {}) {
    const u = C.ease.inOut(clamp((t - t0) / (t1 - t0)));
    put(e, { s: lerp(s0, s1, u), x: lerp(0, o.dx || 0, u), y: lerp(0, o.dy || 0, u) });
  }
  /** Full-frame paper wipe (transition): a sheet slides over the frame and off again. Build once with wipeSheet(). */
  function wipeSheet(parent, o = {}) {
    return sheet(parent, { x: -60, y: -60, w: W + 120, h: H + 120, edge: 'torn', torn: o.torn || 'l', amp: 14, seed: o.seed || 91, color: o.color || 'var(--p)', rim: true, rimColor: o.rimColor });
  }
  function wipe(t, it, at, dur = 0.7, dir = 'left') {
    const u = clamp((t - at) / dur), e = C.ease.inOut(u), span = W + 200;
    const x = dir === 'left' ? lerp(span, -span, e) : lerp(-span, span, e);
    put(it.el, { x, hide: u <= 0 || u >= 1, filter: shadow(0.8, false) });
  }

  // ------------------------------------------------------------------ voice timing (WORDS from scripts/voice.py)
  const norm = (s) => s.toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]+/gu, '');
  const NW = WORDS.map((w) => norm(w.w));
  function locate(phrase, after) {
    const q = phrase.split(/\s+/).map(norm).filter(Boolean);
    for (let i = 0; i < NW.length; i++) {
      if (WORDS[i].s < after) continue;
      let ok = true;
      for (let j = 0; j < q.length; j++) if (NW[i + j] !== q[j]) { ok = false; break; }
      if (ok) return [i, i + q.length - 1];
    }
    throw new Error(`P.find: "${phrase}" not in the transcript after ${after}s (check docs/transcript.md)`);
  }
  /** Start time (s) of the first occurrence of a phrase in the voiceover, at or after `after`. */
  const find = (phrase, after = 0) => WORDS[locate(phrase, after)[0]].s;
  /** End time (s) of that phrase. */
  const findEnd = (phrase, after = 0) => WORDS[locate(phrase, after)[1]].e;
  /** Start times of each word of a phrase: feed to P.say() so on-screen words land with the voice. */
  const wordTimes = (phrase, after = 0) => { const [a, b] = locate(phrase, after); return WORDS.slice(a, b + 1).map((w) => w.s); };

  // ------------------------------------------------------------------ captions (torn paper strips, active word in purple)
  // Rules: ONE text line per paper strip (a long chunk becomes 2 stacked strips), chunks break on pauses/punctuation,
  // and a chunk never ends on a connector word (الـ، و، في، بس، أو، اللي…): it moves to the next chunk.
  const GLUE = new Set(['الـ', 'ال', 'و', 'في', 'من', 'على', 'عن', 'أو', 'او', 'بس', 'لو', 'اللي', 'إن', 'ان', 'أن', 'إنك', 'انك', 'ما', 'مش', 'هل', 'يا', 'لـ', 'للـ', 'بالـ', 'والـ', 'وفي', 'ولو', 'وكل', 'كل', 'عشان', 'علشان', 'زي', 'لكن', 'يعني', 'ومش', 'هو', 'هي', 'إنه', 'انه', 'وده', 'وتحت', 'the', 'a', 'an', 'of', 'to', 'and', 'or', 'in', 'on', 'for', '&']);
  const isGlue = (w) => GLUE.has(w.replace(/[.,!?؟،:]+$/, '').toLowerCase());
  const latin = (w) => !AR.test(w) && /\p{L}/u.test(w);
  // two Latin words in a row are one English term ("Job Functions", "Business Intelligence"): never split them
  const joined = (a, b) => latin(a) && latin(b) && !/[.,!?؟،:]$/.test(a);
  /** o: { y, w, size, chunk: 7 (max words), gap: 0.45 (pause that forces a break), from, to } — call once before C.start(). */
  function captions(o = {}) {
    if (!WORDS.length) return null;
    const size = o.size || 40, w = o.w || Math.min(W - 160, 1100), h = Math.round(size * 1.5 + 26), gapY = 8;
    const x = (W - w) / 2, yBot = o.y ?? (H - h - C.pick(60, 90, 300));
    const mk = (seed) => { const it = sheet(C.stage, { x, y: 0, w, h, edge: 'torn', torn: 'lr', amp: 8, seed, color: '#fff', cls: 'capstrip' }); it.el.style.setProperty('--cs', `${size}px`); return it; };
    const strips = [mk(57), mk(58)];   // [bottom line, line above it]
    const maxW = (o.chunk || 7), pause = o.gap ?? 0.45;
    // 1) chunk on pauses / punctuation / length, never ending on a connector
    const chunks = []; let cur = [];
    WORDS.forEach((wd, i) => {
      const prev = WORDS[i - 1];
      const brk = cur.length && (cur.length >= maxW || wd.s - prev.e > pause || /[.!?؟،,]$/.test(prev.w));
      if (brk && !isGlue(prev.w) && (!joined(prev.w, wd.w) || cur.length >= maxW + 2)) { chunks.push(cur); cur = []; }
      else if (brk && cur.length > 1 && cur.length >= maxW + 2) { const g = cur.pop(); chunks.push(cur); cur = [g]; }
      cur.push(i);
    });
    if (cur.length) chunks.push(cur);
    for (let k = 0; k < chunks.length - 1; k++) {   // safety: move any trailing connector / half English term forward
      const last = () => WORDS[chunks[k][chunks[k].length - 1]].w, next = () => WORDS[chunks[k + 1][0]].w;
      while (chunks[k].length > 1 && (isGlue(last()) || joined(last(), next()))) chunks[k + 1].unshift(chunks[k].pop());
    }
    const spans = chunks.map((c) => ({ s: WORDS[c[0]].s, e: WORDS[c[c.length - 1]].e, idx: c, lines: null }));
    // 2) split a chunk into 2 lines when it doesn't fit one strip (measured with the caption font, after fonts load)
    const ctx = document.createElement('canvas').getContext('2d');
    const fit = (sp) => {
      const dir = dirOf(sp.idx.map((i) => WORDS[i].w).join(' '));
      ctx.font = `600 ${size}px ${dir === 'rtl' ? '"Readex Pro"' : '"DM Sans"'}`;
      const text = (ids) => ids.map((i) => WORDS[i].w).join(' '), inner = w - 80;
      if (ctx.measureText(text(sp.idx)).width <= inner) return [sp.idx];
      let best = null;
      for (let k = 1; k < sp.idx.length; k++) {
        const a = sp.idx.slice(0, k), b = sp.idx.slice(k);
        if (isGlue(WORDS[a[a.length - 1]].w) || joined(WORDS[a[a.length - 1]].w, WORDS[b[0]].w)) continue;
        const wa = ctx.measureText(text(a)).width, wb = ctx.measureText(text(b)).width;
        if (wa <= inner && wb <= inner && (!best || Math.abs(wa - wb) < best.d)) best = { a, b, d: Math.abs(wa - wb) };
      }
      return best ? [best.a, best.b] : [sp.idx.slice(0, Math.ceil(sp.idx.length / 2)), sp.idx.slice(Math.ceil(sp.idx.length / 2))];
    };
    const from = o.from ?? 0, to = o.to ?? Infinity;
    C.hooks.before.push((t) => {
      const k = spans.findIndex((c, i) => t >= c.s - 0.08 && t < (spans[i + 1] ? Math.min(spans[i + 1].s - 0.08, c.e + 0.6) : c.e + 0.6));
      if (k < 0 || t < from || t >= to) { strips.forEach((st) => put(st.el, { hide: true })); return; }
      const c = spans[k]; if (!c.lines) c.lines = fit(c);
      const lines = c.lines, k0 = spHit(t, c.s - 0.02, 'snappy');
      strips.forEach((st, j) => {
        const li = lines.length === 1 ? (j === 0 ? 0 : -1) : (j === 0 ? 1 : 0);   // bottom strip = last line
        if (li < 0) { put(st.el, { hide: true }); return; }
        const ids = lines[li];
        const html = `<div>${ids.map((i) => `<span class="${t >= WORDS[i].s && t < WORDS[i].e + 0.12 ? 'on' : ''}">${WORDS[i].w}</span>`).join(' ')}</div>`;
        st.in.setAttribute('dir', dirOf(ids.map((i) => WORDS[i].w).join(' ')));
        put(st.in, { html });
        const y = yBot - j * (h + gapY);
        put(st.el, { y: y + (1 - clamp(k0)) * 18, o: clamp(k0 * 3), filter: shadow(0.15, false), r: j ? 0.6 : -0.4 });
      });
    });
    return strips;
  }

  window.P = {
    dirOf, outline, shadow, sheet, photo, strip, walk, tape, note, card, chip, stat, bubble, win, steps, flow,
    svgLayer, arrow, ink, scribbleCircle, words, say,
    place, drop, slap, rise, cut, draw, flowRun, idle, push, wipeSheet, wipe,
    find, findEnd, wordTimes, captions, WORDS, SC,
  };
})();
