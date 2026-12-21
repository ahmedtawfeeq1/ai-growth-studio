// COLLAGE: the cut-out collage layer (window.K), mixed into the paper style.
// Dark ink desk with torn paper patches · white torn labels in heavy Alexandria with small dark tags · Presenter as a
// background-removed sticker with a thick white outline · black-and-white photo scraps cut in irregular shapes ·
// a torn paper frame · big numbers · rough marker strokes. Colours follow brand palette: ink, yellow, purple, lavender.
// Everything returns P-compatible items ({ el, rot }) so P.place / P.drop / P.slap / P.walk animate it.
(() => {
  const C = window.C, P = window.P;
  const { el, reg, put, mulberry32, noise1, clamp, lerp, W, H } = C;
  const AR = /[؀-ۿ]/;
  const dirOf = (s) => (AR.test(s || '') ? 'rtl' : 'ltr');
  const px = (n) => `${n.toFixed(1)}px`;

  // shared SVG filter: white sticker outline (dilated alpha) around a cut-out
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.style.position = 'absolute';
  defs.innerHTML = [10, 14, 18].map((r) => `<filter id="stk${r}" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/>` +
    `<feFlood flood-color="#F7F8FC"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`).join('');
  C.stage.appendChild(defs);

  // Labels size themselves to their text, which needs the heavy font loaded: measure after fonts, before frame 0.
  const FIX = [];
  const start0 = C.start;
  C.start = () => {
    start0();
    window.READY = window.READY.then(async () => {
      await Promise.all(['800 60px Alexandria', '900 60px Alexandria'].map((f) => document.fonts.load(f).catch(() => 0)));
      await document.fonts.ready;
      FIX.forEach((f) => f());
      window.seek(0);
      return true;
    });
  };
  // ---- face guard: warn (render log shows "[page] FACE: …") whenever something covers presenter face on a painted frame
  const FACES = [], WARNED = new Set();
  const visible = (e) => e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true;
  C.hooks.after.push((t) => {
    for (const f of FACES) {
      if (!visible(f)) continue;
      const r = f.getBoundingClientRect(), [fx, fy, fw, fh] = f._face;
      const box = { l: r.left + r.width * fx, t: r.top + r.height * fy, r: r.left + r.width * (fx + fw), b: r.top + r.height * (fy + fh) };
      const scene = f.closest('.scene');
      const items = (scene || C.stage).querySelectorAll('.klabel-pp, .illo, .tape, .chip, .note, .kstaple, .pp.badge, .kbig, .kframe, .kscrap, .bubble, .capstrip, .cardpp, .win, .doc');
      for (const e of items) {
        if (e === f || !visible(e)) continue;
        const q = e.getBoundingClientRect();
        const ix = Math.min(box.r, q.right) - Math.max(box.l, q.left), iy = Math.min(box.b, q.bottom) - Math.max(box.t, q.top);
        if (ix > 6 && iy > 6) {
          const key = `${scene && scene.dataset.scene}|${(e.textContent || e.className).trim().slice(0, 30)}`;
          if (!WARNED.has(key)) { WARNED.add(key); console.warn(`FACE: "${(e.textContent || e.className).trim().slice(0, 30)}" covers presenter face in scene ${scene && scene.dataset.scene} at t=${t.toFixed(2)}s`); }
        }
      }
    }
  });
  // layout size in stage px: ignores transforms (rotation, entrance scale), so a label never measures itself mid-animation
  const measure = (e) => [e.offsetWidth, e.offsetHeight];

  /** Dark collage desk + torn paper patches. Call in build(): K.desk(root, { seed, patches: 4 }) */
  function desk(root, o = {}) {
    root.classList.add('desk-dark');
    el('div', { class: 'desk collage' }, root);
    const r = mulberry32(o.seed ?? 2), n = o.patches ?? 4, out = [], cols = ['#2E2775', '#3A3192', '#241D60', '#2E2775'];
    for (let i = 0; i < n; i++) {
      const w = W * (0.35 + r() * 0.4), h = H * (0.12 + r() * 0.22);
      const x = r() < 0.5 ? -w * 0.3 + r() * W * 0.2 : W - w * 0.7 - r() * W * 0.2, y = r() * (H - h);
      out.push(P.sheet(root, { x, y, w, h, rot: (r() * 2 - 1) * 6, edge: 'torn', torn: 'trbl', amp: 12, seed: 300 + i + (o.seed || 0),
        color: cols[i % cols.length], rim: false, dark: true, cls: 'patch' }));
    }
    // one halftone patch + a couple of quiet white doodles: texture, never on top of content
    if (o.halftone !== false) out.push(halftone(root, { x: r() * W * 0.5, y: H * (0.15 + r() * 0.6), w: W * 0.45, h: H * 0.22, rot: (r() * 2 - 1) * 8, seed: 400 + (o.seed || 0) }));
    if (o.doodles !== false) {
      const kinds = ['spark', 'zigzag', 'loop'];
      for (let i = 0; i < 2; i++) out.push(scribble(root, { kind: kinds[(i + (o.seed || 0)) % 3], x: (i ? W * 0.82 : W * 0.06) + r() * 30, y: H * (i ? 0.55 : 0.12) + r() * H * 0.1, w: 90, h: 90, cls: 'w faint', seed: i }));
    }
    return out;
  }

  /** White torn label with heavy text. '*x*' = purple accent word. o: { text, x, y, size, rot, tag, tagKind, color, ink, w, align, seed } */
  function label(parent, o) {
    const size = o.size || 72, d = dirOf(o.text);
    const box = el('div', { class: `klabel`, dir: d, style: `font-size:${size}px;color:${o.ink || 'var(--ink)'}` }, parent);
    const html = o.text.replace(/\*([^*]+)\*/g, `<span class="ac">$1</span>`);
    box.innerHTML = `${o.tag ? `<span class="ktag ${o.tagKind || ''}">${o.tag}</span>` : ''}<span class="kt">${html}</span>`;
    if (o.w) { box.style.width = `${o.w}px`; box.style.justifyContent = o.align === 'center' ? 'center' : 'space-between'; }
    box.style.position = 'absolute'; box.style.visibility = 'hidden';
    box.style.width = o.w ? `${o.w}px` : 'max-content';
    const [w0, h0] = measure(box);
    const sopt = { x: o.x, y: o.y, w: o.w || w0, h: h0, rot: o.rot || 0, edge: 'torn', torn: 'trbl', amp: o.amp ?? 5, seed: o.seed ?? 17,
      color: o.color || '#F7F8FC', rim: false, dark: true, cls: 'klabel-pp' };
    const it = P.sheet(parent, sopt);
    it.in.appendChild(box);
    box.style.left = '0'; box.style.top = '0';
    // anchor: x is the left edge, or the right edge when o.right is set (Arabic labels hanging from the right)
    const fit = () => {
      box.style.visibility = ''; box.style.inset = 'auto'; box.style.left = '0'; box.style.top = '0';
      box.style.width = o.w ? `${o.w}px` : 'max-content';
      const [w, h] = measure(box); const ww = Math.ceil(o.w || w) + 2;
      it.w = ww; it.h = h; it.el.style.width = `${ww}px`; it.el.style.height = `${h}px`;
      // anchor: left edge (x), right edge (right, Arabic), or centre (cx)
      it.el.style.left = `${o.cx != null ? o.cx - ww / 2 : o.right != null ? o.right - ww : o.x}px`;
      it.sh.style.clipPath = P.outline(ww, h, { ...sopt, w: ww, h });
      box.style.inset = '0'; box.style.width = 'auto';
    };
    fit(); FIX.push(fit);
    return it;
  }
  /** Stacked list of labels (skills list look). o: { x, y, items: [text], tag(s), size, gap, w } */
  function labelStack(parent, o) {
    const r = mulberry32(o.seed ?? 9), gap = o.gap ?? 14, jit = o.items.map(() => (r() * 2 - 1) * 16);
    const items = o.items.map((t, i) => label(parent, { text: t, x: o.x + jit[i], right: o.right != null ? o.right + jit[i] : null, y: o.y, size: o.size || 54,
      rot: (r() * 2 - 1) * 2.2, w: o.w, tag: Array.isArray(o.tag) ? o.tag[i] : o.tag, tagKind: o.tagKind, seed: 40 + i }));
    const lay = () => { let y = o.y; items.forEach((it) => { it.el.style.top = `${y}px`; y += it.h + gap; }); };
    lay(); FIX.push(lay);
    return { items, kind: 'labelStack' };
  }
  function stackRun(t, Ls, times, o = {}) { Ls.items.forEach((it, i) => P.slap(t, it, times[i], { from: 0.18, spin: (i % 2 ? 5 : -5), out: o.out })); }

  /** Presenter as a sticker: background-removed PNG + white outline + paper shadow. Pivot: bottom centre (for P.walk).
   *  o: { src, x, y (top-left), h, rot, outline: 10|14|18, bw } */
  function sticker(parent, o) {
    const wrap = el('div', { class: 'pp ksticker on-dark', style: `left:${o.x}px;top:${o.y}px;height:${o.h}px;transform-origin:50% 100%` }, parent);
    const img = el('img', { src: o.src, style: `height:${o.h}px;display:block;filter:url(#stk${o.outline || 14})${o.bw ? ' grayscale(1) contrast(1.05)' : ''}` }, wrap);
    // face zone as fractions of the sticker box (head + face of a standing/seated portrait). Nothing may overlap it.
    wrap._face = o.face || [0.22, 0.0, 0.56, 0.3];
    FACES.push(wrap);
    return { el: reg(wrap, { r: o.rot || 0 }), img, rot: o.rot || 0, dark: true, kind: 'sticker' };
  }

  // irregular polygon cut (chopped corners + jitter); b = inset for the white border
  function polyCut(w, h, seed, b = 0, chops = 0.18) {
    const r = mulberry32(seed), m = Math.min(w, h), c = () => m * (0.05 + r() * chops);
    const [a1, a2, b1, b2, c1, c2, d1, d2] = Array.from({ length: 8 }, c);
    const j = () => (r() * 2 - 1) * 4;
    const pts = [[a1, 0], [w - b1, 0], [w, b2], [w, h - c1], [w - c2, h], [d1, h], [0, h - d2], [0, a2]];
    return `polygon(${pts.map(([x, y]) => `${px(b + (x / w) * (w - 2 * b) + j())} ${px(b + (y / h) * (h - 2 * b) + j())}`).join(',')})`;
  }
  /** Black-and-white photo scrap cut in an irregular shape with a white paper border. o: { src, x, y, w, h, rot, pos, size (bg zoom %), bw, seed, border } */
  function scrap(parent, o) {
    const it = P.sheet(parent, { ...o, edge: 'clean', radius: 0, color: '#F7F8FC', dark: true, cls: 'kscrap' });
    const s = o.seed ?? 23, b = o.border ?? 9;
    it.sh.style.borderRadius = '0'; it.sh.style.clipPath = polyCut(o.w, o.h, s, 0);
    const ph = el('div', { style: `position:absolute;inset:0;clip-path:${polyCut(o.w, o.h, s, b)};background:url(${o.src}) ${o.pos || '50% 30%'}/${o.size || 'cover'} no-repeat;${o.bw !== false ? 'filter:grayscale(1) contrast(1.1);' : ''}` }, it.sh);
    it.photo = ph;
    return it;
  }
  /** Torn white paper frame (border only). o: { x, y, w, h, rot, thick, seed } */
  function frame(parent, o) {
    const th = o.thick || 16, r = mulberry32(o.seed ?? 31), nz = noise1(o.seed ?? 31);
    const ring = (x0, y0, x1, y1, amp, rev) => {
      const pts = [], step = 8;
      const add = (x, y) => pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
      for (let x = x0; x <= x1; x += step) add(x, y0 + amp * (0.5 + 0.5 * nz(x * 0.05)) * (r() * 0.6 + 0.4));
      for (let y = y0; y <= y1; y += step) add(x1 - amp * (0.5 + 0.5 * nz(y * 0.05 + 9)) * (r() * 0.6 + 0.4), y);
      for (let x = x1; x >= x0; x -= step) add(x, y1 - amp * (0.5 + 0.5 * nz(x * 0.05 + 19)) * (r() * 0.6 + 0.4));
      for (let y = y1; y >= y0; y -= step) add(x0 + amp * (0.5 + 0.5 * nz(y * 0.05 + 29)) * (r() * 0.6 + 0.4), y);
      return `M${(rev ? pts.reverse() : pts).join(' L')} Z`;
    };
    const d = ring(0, 0, o.w, o.h, 6, false) + ' ' + ring(th, th, o.w - th, o.h - th, 4, true);
    const wrap = el('div', { class: 'pp on-dark kframe', style: `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px` }, parent);
    const sh = el('div', { style: `position:absolute;inset:0;background:#F7F8FC;clip-path:path(evenodd, '${d}')` }, wrap);
    return { el: reg(wrap, { r: o.rot || 0 }), sh, rot: o.rot || 0, dark: true, kind: 'frame' };
  }
  /** Big number / word in heavy type with a paper-cut drop shadow. o: { text, x, y, size, color, rot } */
  function big(parent, o) {
    const e = el('div', { class: 'kbig', dir: dirOf(o.text), style: `left:${o.x}px;top:${o.y}px;font-size:${o.size || 260}px;color:${o.color || '#B9AFFF'}` }, parent, o.text);
    return { el: reg(e, { r: o.rot || 0 }), rot: o.rot || 0, kind: 'big' };
  }
  /** Rough marker stroke (under a heading, behind a word). o: { x, y, w, h, color, rot, seed } */
  function brush(parent, o) {
    const w = o.w || 300, h = o.h || 26, r = mulberry32(o.seed ?? 5), n = 18, top = [], bot = [];
    for (let i = 0; i <= n; i++) { const x = (i / n) * w; top.push(`${x.toFixed(1)} ${(r() * h * 0.28).toFixed(1)}`); bot.push(`${x.toFixed(1)} ${(h - r() * h * 0.28).toFixed(1)}`); }
    const e = el('div', { class: 'kbrush', style: `left:${o.x}px;top:${o.y}px;width:${w}px;height:${h}px;background:${o.color || 'var(--y)'};clip-path:polygon(${[...top, ...bot.reverse()].map((p) => p.replace(' ', 'px ') + 'px').join(',')});transform-origin:0 50%` }, parent);
    return { el: reg(e, { r: o.rot || 0 }), rot: o.rot || 0, kind: 'brush' };
  }
  /** Brush stroke paints across (left → right, or right → left for Arabic). */
  function paint(t, it, at, dur = 0.35, o = {}) {
    const u = C.ease.out(clamp((t - at) / dur));
    let op = u > 0 ? 1 : 0; if (o.out != null) op *= 1 - clamp(C.sp(t, o.out, 'snappy') * 1.5);
    put(it.el, { sx: Math.max(0.001, u), o: op, hide: op <= 0, css: o.rtl ? { transformOrigin: '100% 50%' } : {} });
  }

  /** Halftone dot patch with torn edges (texture). o: { x, y, w, h, rot, color, dot, seed } */
  function halftone(parent, o) {
    const e = el('div', { class: 'khalf', style: `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;` +
      `background-image:radial-gradient(circle, ${o.color || 'rgba(185,175,255,.30)'} ${(o.dot || 5) * 0.55}px, transparent ${(o.dot || 5) * 0.6}px);background-size:${(o.dot || 5) * 3}px ${(o.dot || 5) * 3}px;` +
      `clip-path:${P.outline(o.w, o.h, { edge: 'torn', torn: 'trbl', amp: 14, seed: o.seed || 1 })}` }, parent);
    return { el: reg(e, { r: o.rot || 0 }), rot: o.rot || 0, kind: 'halftone' };
  }
  /** White (or yellow) hand-drawn scribbles. kind: arrow | circle | underline | spark | zigzag | loop. o: { x, y, w, h, cls: 'w'|'y', seed } */
  function scribble(parent, o) {
    const { x, y } = o, w = o.w || 120, h = o.h || 60, r = mulberry32(o.seed ?? 3), j = () => (r() * 2 - 1) * 4;
    const D = {
      arrow: `M${x} ${y + h} C${x + w * 0.3 + j()} ${y + h * 0.2} ${x + w * 0.6} ${y + h * 0.9} ${x + w} ${y + h * 0.15} M${x + w - 22} ${y + h * 0.1} L${x + w} ${y + h * 0.15} L${x + w - 8} ${y + h * 0.15 + 22}`,
      circle: `M${x + w * 0.9} ${y + h * 0.2} C${x + w * 1.1} ${y + h * 0.95} ${x - w * 0.1} ${y + h * 1.1} ${x} ${y + h * 0.5} C${x - w * 0.05} ${y - h * 0.05} ${x + w * 0.75} ${y - h * 0.2} ${x + w * 1.02} ${y + h * 0.42}`,
      underline: `M${x} ${y + h * 0.6} Q${x + w * 0.5} ${y + h * 0.2 + j()} ${x + w} ${y + h * 0.5} M${x + w * 0.08} ${y + h * 0.95} Q${x + w * 0.5} ${y + h * 0.6} ${x + w * 0.9} ${y + h * 0.85}`,
      spark: `M${x + w / 2} ${y} L${x + w / 2} ${y + h} M${x} ${y + h / 2} L${x + w} ${y + h / 2} M${x + w * 0.18} ${y + h * 0.18} L${x + w * 0.82} ${y + h * 0.82} M${x + w * 0.82} ${y + h * 0.18} L${x + w * 0.18} ${y + h * 0.82}`,
      zigzag: `M${x} ${y + h * 0.5} L${x + w * 0.2} ${y} L${x + w * 0.4} ${y + h} L${x + w * 0.6} ${y} L${x + w * 0.8} ${y + h} L${x + w} ${y + h * 0.3}`,
      cross: `M${x} ${y} Q${x + w * 0.55} ${y + h * 0.45 + j()} ${x + w} ${y + h} M${x + w} ${y + h * 0.05} Q${x + w * 0.45} ${y + h * 0.55} ${x + w * 0.05} ${y + h * 0.95}`,
      loop: `M${x} ${y + h * 0.7} C${x + w * 0.3} ${y - h * 0.3} ${x + w * 0.55} ${y + h * 1.2} ${x + w * 0.4} ${y + h * 0.5} C${x + w * 0.3} ${y} ${x + w * 0.8} ${y} ${x + w} ${y + h * 0.6}`,
    };
    return P.ink(parent, { d: D[o.kind] || D.arrow, cls: o.cls || 'w' });
  }
  /** A metal staple (holds a label to a photo). o: { x, y (centre), rot } */
  function staple(parent, o) {
    const e = el('div', { class: 'kstaple', style: `left:${o.x - 22}px;top:${o.y - 5}px` }, parent);
    return { el: reg(e, { r: o.rot || 0 }), rot: o.rot || 0, kind: 'staple' };
  }
  /** Series marker shown on every frame (top-left) + optional handle. Call once after the scenes. o: { text: 'DAY 3/60', handle, from, to } */
  function series(o = {}) {
    const tag = label(C.stage, { text: o.text || 'AI SOFT SKILLS', x: o.x ?? 60, y: o.y ?? (C.FMT === '9x16' ? 110 : 50), size: o.size || 30, rot: -2, tag: o.tag, tagKind: 'y', seed: 91 });
    let h = null;
    if (o.handle) h = label(C.stage, { text: o.handle, right: W - 60, x: 0, y: o.y ?? (C.FMT === '9x16' ? 110 : 50), size: o.size || 30, rot: 2, seed: 92, color: '#F7F8FC' });
    C.hooks.before.push((t) => {
      const on = t >= (o.from ?? 0.3) && t < (o.to ?? Infinity);
      put(tag.el, { hide: !on }); if (h) put(h.el, { hide: !on });
    });
    return { tag, handle: h };
  }

  window.K = { halftone, scribble, staple, series, desk, label, labelStack, stackRun, sticker, scrap, frame, big, brush, paint, polyCut };
})();
