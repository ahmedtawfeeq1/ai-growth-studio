// GRAPHICS: infographics + illustrations for the paper style (window.G). All original, drawn in code (no stock art).
// They SHOW the idea presenter is saying (a report, missing context, a team, a loop, a comparison) instead of repeating his words.
// Every part is paper: a P.sheet (cut / clean / scissor) or an SVG cut-out with a paper shadow, so P.place / P.drop /
// P.slap / P.rise / P.draw animate them. Multi-part graphics have a ...Run(t, g, at) helper that stages the parts.
(() => {
  const C = window.C, P = window.P;
  const { el, reg, put, sp, spHit, clamp, lerp, W, H } = C;
  const AR = /[؀-ۿ]/;
  const dirOf = (s) => (AR.test(s || '') ? 'rtl' : 'ltr');
  const NS = 'http://www.w3.org/2000/svg';

  // ------------------------------------------------------------------ icons (24-unit grid, round strokes)
  const ICONS = {
    doc: 'M7 3h7l4 4v14H7z M14 3v4h4 M9.5 9h3 M9.5 12h6 M9.5 15.5h6',
    report: 'M7 3h7l4 4v14H7z M14 3v4h4 M10 18v-3 M12.5 18v-6 M15 18v-4',
    chat: 'M4 5h16v11H9l-4 4v-4H4z M8 9.5h8 M8 12.5h5',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
    calendar: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5 M8 14h3 M13 14h3 M8 17h3',
    mail: 'M3 6h18v12H3z M3 7l9 7 9-7',
    user: 'M12 4.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7z M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5',
    team: 'M9 5a3 3 0 1 1 0 6a3 3 0 1 1 0-6z M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5 M16 6.6a2.5 2.5 0 1 1 0 4.8 M17.5 14c2.2.3 3.5 2.1 3.5 4.5',
    gear: 'M12 9a3 3 0 1 1 0 6a3 3 0 1 1 0-6z M12 2.5v3 M12 18.5v3 M2.5 12h3 M18.5 12h3 M5.3 5.3l2.1 2.1 M16.6 16.6l2.1 2.1 M5.3 18.7l2.1-2.1 M16.6 7.4l2.1-2.1',
    bolt: 'M13 2L5 13h6l-1 9 8-11h-6z',
    check: 'M5 12.5l4.5 4.5L19 7',
    cross: 'M6 6l12 12 M18 6L6 18',
    clock: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18z M12 7v5l3.5 2',
    search: 'M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13z M15.5 15.5L20 20',
    table: 'M3 5h18v14H3z M3 10h18 M3 14.5h18 M9 5v14 M15 5v14',
    folder: 'M3 6h6l2 2h10v11H3z',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    target: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18z M12 7a5 5 0 1 1 0 10a5 5 0 1 1 0-10z M12 10.5a1.5 1.5 0 1 1 0 3a1.5 1.5 0 1 1 0-3z',
    alert: 'M12 3l10 18H2z M12 10v5 M12 18v.5',
    idea: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 1 3.5 10.9c-.6.5-1 1.2-1 2.1H9.5c0-.9-.4-1.6-1-2.1A6 6 0 0 1 12 3z',
    question: 'M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9V15 M12 18.5v.5',
    lock: 'M5 11h14v10H5z M8 11V8a4 4 0 0 1 8 0v3',
    arrow: 'M4 12h15 M14 7l5 5-5 5',
    chart: 'M4 20h16 M7 20v-6 M11.5 20V8 M16 20v-9',
    bot: 'M6 8h12v10H6z M12 4v4 M9.5 12v1 M14.5 12v1 M10 15.5h4 M4 12v3 M20 12v3',
    flow: 'M4 4h6v6H4z M14 14h6v6h-6z M10 7h4.5v7',
    layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5 M3 17.5l9 5 9-5',
    eye: 'M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 9a3 3 0 1 1 0 6a3 3 0 1 1 0-6z',
    money: 'M3 7h18v10H3z M12 9.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5z M6 10v4 M18 10v4',
  };
  /** SVG markup for an icon. */
  function icon(name, size = 40, color = 'var(--ink)', sw = 2) {
    const d = ICONS[name] || ICONS.spark;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  }

  // ------------------------------------------------------------------ small parts
  /** Icon on a paper disc. o: { x, y (centre), size, icon, color (disc), stroke, rot, label } */
  function badge(parent, o) {
    const s = o.size || 120;
    const it = P.sheet(parent, { x: o.x - s / 2, y: o.y - s / 2, w: s, h: s, edge: 'clean', radius: s, color: o.color || '#fff', rot: o.rot || 0, cls: 'badge', dark: o.dark });
    it.in.style.cssText = 'display:flex;align-items:center;justify-content:center';
    // bold by default (thin UI-style strokes read as generic); `ill` puts a mini illustration in the disc instead
    it.in.innerHTML = o.ill && window.I && window.I.ART[o.ill] ? `<div style="width:${s * 0.78}px;height:${s * 0.78}px">${window.I.ART[o.ill]}</div>`
                                                             : icon(o.icon, s * 0.54, o.stroke || 'var(--ink)', o.sw ?? 2.7);
    if (o.label) {
      const ls = (o.labelSize || 26) * (P.SC || 1);
      const lb = el('div', { class: `t ${o.heavyLabel === false ? 'body' : 'kheavy'}`, dir: dirOf(o.label), style: `left:${o.x - 180}px;top:${o.y + s / 2 + 12}px;width:360px;text-align:center;font-size:${ls}px;font-weight:700;color:${o.labelColor || 'var(--ink)'}` }, parent, o.label);
      it.label = reg(lb);
    }
    return it;
  }
  /** A paper person (cut-out silhouette). o: { x, y (feet centre), h, color, rot } */
  function person(parent, o) {
    const h = o.h || 220, w = h * 0.62;
    const box = el('div', { class: 'pp person', style: `left:${o.x - w / 2}px;top:${o.y - h}px;width:${w}px;height:${h}px;transform-origin:50% 100%` }, parent);
    box.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 62 100"><circle cx="31" cy="22" r="16" fill="${o.head || '#F4D3B8'}"/>` +
      `<path d="M6 100V72c0-14 11-24 25-24s25 10 25 24v28z" fill="${o.color || 'var(--p)'}"/>` +
      `<path d="M15 9c4-6 12-8 19-6 7 1 12 6 13 12-6-2-13-3-20-1-5 1-9 3-12 6-1-4-1-8 0-11z" fill="${o.hair || '#2A2340'}"/></svg>`;
    return { el: reg(box, { r: o.rot || 0 }), rot: o.rot || 0, kind: 'person' };
  }
  /** Label with a hand-drawn leader line to a point. o: { x, y (label top-left), text, to: [x, y], kind } */
  function callout(parent, o) {
    const c = P.chip(parent, { text: o.text, kind: o.kind || 'w', x: o.x, y: o.y, rot: o.rot || 0, size: o.size });
    const line = P.arrow(parent, { from: [o.x, o.y + 22], to: o.to, bend: o.bend ?? 30, cls: o.cls || '' });
    return { chip: c, line, kind: 'callout' };
  }

  // ------------------------------------------------------------------ illustrations
  /** A report / document on paper: title, text lines, optional mini chart, optional GAPS (missing info, dashed with "?").
   *  o: { x, y, w, h, rot, title, lines: 6, chart: true, gaps: [line indices], color } */
  function doc(parent, o) {
    const w = o.w || 380, h = o.h || 480;
    const it = P.sheet(parent, { ...o, w, h, edge: 'cut', seed: o.seed || 13, cls: 'doc' });
    const n = o.lines ?? 6, gaps = o.gaps || [], lh = 30, top = o.chart === false ? 92 : 210;
    let html = `<div style="position:absolute;left:28px;right:28px;top:26px;font:700 ${o.titleSize || 26}px/1.2 var(--f-display);color:var(--ink)" dir="${dirOf(o.title)}">${o.title || 'Monthly report'}</div>`;
    if (o.chart !== false) {
      const bars = [0.45, 0.7, 0.55, 0.9, 0.65];
      html += `<div style="position:absolute;left:28px;right:28px;top:76px;height:110px;display:flex;align-items:flex-end;gap:12px;border-bottom:2px solid var(--line)">` +
        bars.map((v, i) => `<div class="db" style="flex:1;height:${v * 100}%;background:${i === 3 ? 'var(--p)' : 'var(--lav2)'};border-radius:4px 4px 0 0"></div>`).join('') + '</div>';
    }
    for (let i = 0; i < n; i++) {
      const wd = [92, 78, 86, 64, 88, 70, 80][i % 7];
      html += gaps.includes(i)
        ? `<div class="gap" style="position:absolute;left:28px;top:${top + i * lh}px;width:${wd}%;height:18px;border:2px dashed var(--coral);border-radius:5px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font:800 14px/1 var(--f-body);color:var(--coral)">?</div>`
        : `<div style="position:absolute;left:28px;top:${top + 4 + i * lh}px;width:${wd}%;height:10px;border-radius:5px;background:#E9E7F2"></div>`;
    }
    const k = w / 380;
    it.in.innerHTML = `<div style="position:absolute;left:0;top:0;width:380px;height:${h / k}px;transform:scale(${k});transform-origin:0 0">${html}</div>`;
    it.gaps = [...it.in.querySelectorAll('.gap')].map((g) => reg(g));
    it.bars = [...it.in.querySelectorAll('.db')].map((b) => { b.style.transformOrigin = '50% 100%'; return reg(b); });
    return it;
  }
  /** Mini UI on a screen card. kind: 'dashboard' | 'sheet' | 'chat'. o: { x, y, w, h, rot, title, kind } */
  function screen(parent, o) {
    const w = o.w || 460, h = o.h || 300;
    const it = P.sheet(parent, { ...o, w, h, edge: 'clean', radius: 16, color: '#fff', cls: 'screen' });
    let body = '';
    if ((o.kind || 'dashboard') === 'dashboard') {
      body = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:14px">` +
        ['KPI', 'ROAS', 'CTR'].map((k, i) => `<div style="background:var(--lav);border-radius:10px;padding:10px"><div style="font:700 12px/1 var(--f-body);color:var(--muted)">${k}</div><div style="font:800 24px/1.2 var(--f-display);color:${i === 1 ? 'var(--p)' : 'var(--ink)'}">${['82%', '3.4x', '2.1%'][i]}</div></div>`).join('') +
        `</div><div style="position:absolute;left:14px;right:14px;bottom:14px;top:${h * 0.48}px;display:flex;align-items:flex-end;gap:8px">` +
        [0.3, 0.5, 0.42, 0.7, 0.6, 0.85, 0.75].map((v, i) => `<div class="db" style="flex:1;height:${v * 100}%;border-radius:4px 4px 0 0;background:${i === 5 ? 'var(--y)' : 'var(--lav2)'}"></div>`).join('') + '</div>';
    } else if (o.kind === 'sheet') {
      body = `<div style="position:absolute;inset:44px 12px 12px;display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;grid-auto-rows:1fr;gap:3px">` +
        Array.from({ length: 24 }, (_, i) => `<div style="background:${i < 4 ? 'var(--lav2)' : i % 4 === 0 ? '#F6F5FB' : '#FBFAFE'};border-radius:3px"></div>`).join('') + '</div>';
    } else {
      body = `<div style="padding:54px 16px 12px;display:flex;flex-direction:column;gap:10px">` +
        [['u', 70], ['a', 86], ['u', 50], ['a', 64]].map(([s, wd]) => `<div style="align-self:${s === 'u' ? 'flex-end' : 'flex-start'};width:${wd}%;height:22px;border-radius:11px;background:${s === 'u' ? 'var(--lav2)' : 'var(--ink)'}"></div>`).join('') + '</div>';
    }
    it.in.innerHTML = `<div style="position:absolute;left:0;right:0;top:0;height:36px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:6px;padding:0 12px;background:#FAFAFE;font:700 15px/1 var(--f-body);color:var(--ink)"><i style="width:9px;height:9px;border-radius:50%;background:var(--line)"></i><i style="width:9px;height:9px;border-radius:50%;background:var(--line)"></i><i style="width:9px;height:9px;border-radius:50%;background:var(--line)"></i><b style="margin-left:6px">${o.title || ''}</b></div>${body}`;
    it.bars = [...it.in.querySelectorAll('.db')].map((b) => { b.style.transformOrigin = '50% 100%'; return reg(b); });
    return it;
  }

  // ------------------------------------------------------------------ infographics
  /** Paper bar chart. o: { x, y, w, h, data: [{ label, v, hl, note }], max, unit, color, hlColor } → { bars, vals, labels } */
  function bars(parent, o) {
    const n = o.data.length, gap = o.gap ?? 26, bw = (o.w - gap * (n - 1)) / n, max = o.max || Math.max(...o.data.map((d) => d.v));
    const base = el('div', { class: 'abs', style: `left:${o.x}px;top:${o.y + o.h}px;width:${o.w}px;height:3px;background:var(--ink);opacity:.15;border-radius:2px` }, parent);
    const out = { base: reg(base), bars: [], vals: [], labels: [], kind: 'bars' };
    o.data.forEach((d, i) => {
      const bh = Math.max(8, (d.v / max) * o.h), x = o.x + i * (bw + gap);
      const b = P.sheet(parent, { x, y: o.y + o.h - bh, w: bw, h: bh, edge: 'clean', radius: 8, color: d.hl ? (o.hlColor || 'var(--p)') : (o.color || 'var(--lav2)'), seed: 30 + i });
      b.el.style.transformOrigin = '50% 100%';
      out.bars.push(b);
      out.vals.push(reg(el('div', { class: 't display', style: `left:${x}px;top:${o.y + o.h - bh - 52}px;width:${bw}px;text-align:center;font-size:${(o.valSize || 36) * (P.SC || 1)}px;color:${d.hl ? 'var(--p)' : 'var(--ink)'}` }, parent, `${d.v}${o.unit || ''}`)));
      out.labels.push(reg(el('div', { class: 't body', dir: dirOf(d.label), style: `left:${x - 20}px;top:${o.y + o.h + 16}px;width:${bw + 40}px;text-align:center;font-size:${(o.labelSize || 24) * (P.SC || 1)}px;font-weight:600;color:var(--ink2)` }, parent, d.label)));
    });
    return out;
  }
  function barsRun(t, B, at, o = {}) {
    const st = o.stagger ?? 0.18;
    P.rise(t, B.base, at - 0.1, { out: o.out });
    B.bars.forEach((b, i) => {
      const k = spHit(t, at + i * st, 'default');
      let op = k > 0.001 ? 1 : 0; if (o.out != null) op *= 1 - clamp(sp(t, o.out, 'snappy') * 1.5);
      put(b.el, { sy: Math.max(0.001, k), o: op, hide: op <= 0 });
      P.rise(t, B.vals[i], at + i * st + 0.25, { out: o.out });
      P.rise(t, B.labels[i], at + i * st, { out: o.out, dist: 12 });
    });
  }

  /** Before / after: two sheets side by side (or stacked when o.stack). Rows get ✗ or ✓.
   *  o: { x, y, w, h, gap, left: { title, items }, right: { title, items }, stack } → { L, R } */
  function compare(parent, o) {
    const gap = o.gap ?? 30, stack = !!o.stack;
    const cw = stack ? o.w : (o.w - gap) / 2, ch = stack ? (o.h - gap) / 2 : o.h;
    const make = (side, i) => {
      const bad = i === 0, slot = o.rtl && !stack ? 1 - i : i, x = stack ? o.x : o.x + slot * (cw + gap), y = stack ? o.y + i * (ch + gap) : o.y;
      const it = P.sheet(parent, { x, y, w: cw, h: ch, rot: bad ? -1.2 : 1, seed: 40 + i, color: bad ? 'var(--paper)' : '#fff', cls: 'cmp' });
      const d = dirOf(side.title + side.items.join(' '));
      it.in.setAttribute('dir', d);
      it.in.style.cssText = `padding:${o.pad ?? 32}px 34px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:${o.rowGap ?? 18}px`;
      it.in.innerHTML = `<div style="display:flex;align-items:center;gap:12px;font:800 ${(o.titleSize || 40) * (P.SC || 1)}px/1.2 ${d === 'rtl' ? 'var(--f-ar)' : 'var(--f-display)'};color:${bad ? 'var(--coral)' : 'var(--mint)'}">` +
        `<span style="width:40px;height:40px;border-radius:50%;flex:0 0 40px;display:flex;align-items:center;justify-content:center;background:${bad ? '#FFE4DC' : 'var(--mintsoft)'}">${icon(bad ? 'cross' : 'check', 24, bad ? 'var(--coral)' : 'var(--mint)', 3)}</span>${side.title}</div>` +
        side.items.map((s) => `<div class="row" style="font:500 ${(o.size || 33) * (P.SC || 1)}px/1.4 ${d === 'rtl' ? 'var(--f-ar)' : 'var(--f-body)'};color:var(--ink2);${bad ? 'text-decoration:line-through;text-decoration-color:rgba(255,122,89,.55)' : ''}">${s}</div>`).join('');
      it.rows = [...it.in.querySelectorAll('.row')].map((r) => reg(r));
      return it;
    };
    return { L: make(o.left, 0), R: make(o.right, 1), kind: 'compare' };
  }
  function compareRun(t, G2, at, o = {}) {
    const t2 = o.at2 ?? at + 1.2;
    P.place(t, G2.L, at, { from: o.fromL || 'left', dist: 160, out: o.out });
    G2.L.rows.forEach((r, i) => P.rise(t, r, at + 0.3 + i * 0.15, { out: o.out }));
    P.place(t, G2.R, t2, { from: o.fromR || 'right', dist: 160, out: o.out });
    G2.R.rows.forEach((r, i) => P.rise(t, r, t2 + 0.3 + i * 0.15, { out: o.out }));
  }

  /** Hub and spokes (a workspace with agents, a person with tools). o: { x, y (centre), r, center: { icon, label, color }, spokes: [{ icon, label, color }], size, start (deg) } */
  function hub(parent, o) {
    const svg = P.svgLayer(parent), n = o.spokes.length, r = o.r || 300, start = (o.start ?? -90) * Math.PI / 180;
    const lines = o.spokes.map((s, i) => {
      const a = start + (i / n) * Math.PI * 2, x2 = o.x + Math.cos(a) * r, y2 = o.y + Math.sin(a) * r;
      const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'dash'); svg.appendChild(p);
      p.setAttribute('d', `M${o.x} ${o.y} L${x2} ${y2}`); p._len = p.getTotalLength(); reg(p);
      return { p, x2, y2 };
    });
    const spokes = o.spokes.map((s, i) => badge(parent, { x: lines[i].x2, y: lines[i].y2, size: o.size || 110, icon: s.icon, color: s.color || '#fff', stroke: s.stroke, label: s.label, rot: (i % 2 ? 2 : -2), labelColor: o.labelColor }));
    const center = badge(parent, { x: o.x, y: o.y, size: o.centerSize || 190, icon: o.center.icon, color: o.center.color || 'var(--p)', stroke: o.center.stroke || '#fff', label: o.center.label, labelColor: o.labelColor });
    return { center, spokes, lines: lines.map((l) => l.p), kind: 'hub' };
  }
  function hubRun(t, Hb, at, o = {}) {
    const st = o.stagger ?? 0.3;
    P.drop(t, Hb.center, at, { out: o.out });
    if (Hb.center.label) P.rise(t, Hb.center.label, at + 0.2, { out: o.out });
    Hb.spokes.forEach((s, i) => {
      const ti = (o.times && o.times[i]) ?? at + 0.5 + i * st;
      P.draw(t, Hb.lines[i], ti - 0.15, 0.3, { out: o.out });
      P.slap(t, s, ti, { from: 0.4, out: o.out });
      if (s.label) P.rise(t, s.label, ti + 0.1, { out: o.out });
    });
  }

  /** A loop of steps on a circle with curved arrows between them. o: { x, y (centre), r, items: [{ icon, label }], size } */
  function cycle(parent, o) {
    const n = o.items.length, r = o.r || 260, svg = P.svgLayer(parent), size = o.size || 110;
    const pos = o.items.map((_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, a]; });
    const nodes = o.items.map((it, i) => badge(parent, { x: pos[i][0], y: pos[i][1], size, icon: it.icon, ill: it.ill, color: it.color || '#fff', label: it.label, labelColor: o.labelColor, labelSize: o.labelSize, rot: i % 2 ? 2 : -2, dark: o.dark }));
    const arcs = pos.map((p, i) => {
      const a0 = p[2] + 0.42, a1 = pos[(i + 1) % n][2] - 0.42 + (i === n - 1 ? Math.PI * 2 : 0), rr = r;
      const x0 = o.x + Math.cos(a0) * rr, y0 = o.y + Math.sin(a0) * rr, x1 = o.x + Math.cos(a1) * rr, y1 = o.y + Math.sin(a1) * rr;
      const tang = a1 + Math.PI / 2, h1 = [x1 - 14 * Math.cos(tang - 0.5), y1 - 14 * Math.sin(tang - 0.5)], h2 = [x1 - 14 * Math.cos(tang + 0.5), y1 - 14 * Math.sin(tang + 0.5)];
      const p2 = document.createElementNS(NS, 'path'); p2.setAttribute('class', o.arcCls || 'p'); svg.appendChild(p2);
      p2.setAttribute('d', `M${x0} ${y0} A${rr} ${rr} 0 0 1 ${x1} ${y1} M${h1[0]} ${h1[1]} L${x1} ${y1} L${h2[0]} ${h2[1]}`);
      p2._len = p2.getTotalLength(); return reg(p2);
    });
    return { nodes, arcs, kind: 'cycle' };
  }
  function cycleRun(t, Cy, times, o = {}) {
    Cy.nodes.forEach((nd, i) => { P.slap(t, nd, times[i], { from: 0.4, out: o.out }); if (nd.label) P.rise(t, nd.label, times[i] + 0.1, { out: o.out }); });
    Cy.arcs.forEach((a, i) => P.draw(t, a, times[i] + 0.2, 0.45, { out: o.out }));
  }

  /** Stacked layers of paper (a context stack, layers of a system). o: { x, y, w, layers: [{ t, s, color }], lh, step } */
  function stack(parent, o) {
    const lh = o.lh || 96, step = o.step || 18;
    const layers = o.layers.map((L, i) => {
      const it = P.sheet(parent, { x: o.x + i * step, y: o.y + i * (lh + 10), w: o.w, h: lh, rot: (i % 2 ? 0.6 : -0.6), seed: 60 + i, color: L.color || (i === o.layers.length - 1 ? 'var(--y)' : '#fff'), cls: 'layer' });
      const d = dirOf(L.t + (L.s || ''));
      it.in.setAttribute('dir', d);
      it.in.style.cssText = 'display:flex;align-items:center;gap:16px;padding:0 24px;box-sizing:border-box';
      it.in.innerHTML = `<span style="flex:0 0 40px;height:40px;border-radius:50%;background:var(--p);color:#fff;display:flex;align-items:center;justify-content:center;font:800 18px/1 var(--f-display)">${i + 1}</span>` +
        `<div><div style="font:700 ${o.size || 28}px/1.2 ${d === 'rtl' ? 'var(--f-ar)' : 'var(--f-display)'};color:var(--ink)">${L.t}</div>${L.s ? `<div style="font:500 ${(o.size || 28) * 0.72}px/1.3 ${d === 'rtl' ? 'var(--f-ar)' : 'var(--f-body)'};color:var(--ink2)">${L.s}</div>` : ''}</div>`;
      return it;
    });
    return { layers, kind: 'stack' };
  }
  function stackRun(t, S2, times, o = {}) {
    S2.layers.forEach((L, i) => P.place(t, L, times[i], { from: o.from || 'left', dist: o.dist ?? 220, out: o.out, idle: o.idle != null ? o.idle + i : null }));
  }

  /** Funnel of trapezoid paper layers. o: { x, y, w, h, stages: [{ t, v }] } */
  function funnel(parent, o) {
    const n = o.stages.length, sh = (o.h - (n - 1) * 10) / n;
    const stages = o.stages.map((s, i) => {
      const top = o.w * (1 - i * 0.18), bot = o.w * (1 - (i + 1) * 0.18), y = o.y + i * (sh + 10), x = o.x;
      const it = P.sheet(parent, { x, y, w: o.w, h: sh, edge: 'clean', radius: 0, color: i === n - 1 ? 'var(--y)' : i === 0 ? 'var(--p)' : 'var(--lav2)', seed: 70 + i });
      const l0 = (o.w - top) / 2, l1 = (o.w - bot) / 2;
      it.sh.style.borderRadius = '0'; it.sh.style.clipPath = `polygon(${l0}px 0, ${o.w - l0}px 0, ${o.w - l1}px ${sh}px, ${l1}px ${sh}px)`;
      const d = dirOf(s.t);
      it.in.style.cssText = `display:flex;align-items:center;justify-content:center;gap:14px;font:700 ${o.size || 28}px/1.2 ${d === 'rtl' ? 'var(--f-ar)' : 'var(--f-display)'};color:${i === 0 ? '#fff' : 'var(--ink)'}`;
      it.in.setAttribute('dir', d);
      it.in.innerHTML = `${s.t}${s.v != null ? `<span style="opacity:.75;font-weight:800">${s.v}</span>` : ''}`;
      return it;
    });
    return { stages, kind: 'funnel' };
  }
  function funnelRun(t, F, times, o = {}) { F.stages.forEach((s, i) => P.place(t, s, times[i], { from: 'down', dist: 80, out: o.out })); }

  /** Progress meter (time saved, % done). o: { x, y, w, label, value (0–1), text, color } */
  function meter(parent, o) {
    const h = o.h || 34;
    const track = P.sheet(parent, { x: o.x, y: o.y, w: o.w, h, edge: 'clean', radius: h, color: 'var(--lav2)', seed: 80 });
    const fill = P.sheet(parent, { x: o.x, y: o.y, w: o.w * (o.value ?? 0.7), h, edge: 'clean', radius: h, color: o.color || 'var(--p)', seed: 81 });
    fill.el.style.transformOrigin = dirOf(o.label) === 'rtl' ? '100% 50%' : '0 50%';
    if (dirOf(o.label) === 'rtl') { fill.el.style.left = `${o.x + o.w * (1 - (o.value ?? 0.7))}px`; }
    const lab = reg(el('div', { class: 't body', dir: dirOf(o.label), style: `left:${o.x}px;top:${o.y - 50}px;width:${o.w}px;font-size:${o.size || 26}px;font-weight:600;color:var(--ink);display:flex;justify-content:space-between` }, parent, `<span>${o.label || ''}</span><b style="color:${o.color || 'var(--p)'}">${o.text || ''}</b>`));
    return { track, fill, label: lab, kind: 'meter' };
  }
  function meterRun(t, M, at, o = {}) {
    P.rise(t, M.label, at, { out: o.out });
    P.place(t, M.track, at, { from: 'none', dist: 0, out: o.out });
    const k = C.ease.inOut(clamp((t - at - 0.2) / (o.dur ?? 0.9)));
    let op = k > 0 ? 1 : 0; if (o.out != null) op *= 1 - clamp(sp(t, o.out, 'snappy') * 1.5);
    put(M.fill.el, { sx: Math.max(0.001, k), o: op, hide: op <= 0 });
  }

  /** Checklist with ink ticks. o: { x, y, w, items, gap, size } → { rows, ticks } */
  function checklist(parent, o) {
    const d = dirOf(o.items.join(' ')), gap = o.gap ?? 22, size = (o.size || 30) * (P.SC || 1), box = size * 1.35;
    const rows = [], ticks = [], boxes = [];
    o.items.forEach((s, i) => {
      const y = o.y + i * (box + gap), bx = d === 'rtl' ? o.x + o.w - box : o.x;
      boxes.push(P.sheet(parent, { x: bx, y, w: box, h: box, edge: 'clean', radius: 8, color: '#fff', seed: 90 + i }));
      rows.push(reg(el('div', { class: 't body', dir: d, style: `left:${d === 'rtl' ? o.x : o.x + box + 20}px;top:${y + box / 2 - size * 0.7}px;width:${o.w - box - 20}px;font-size:${size}px;font-weight:600;color:var(--ink)` }, parent, s)));
      ticks.push(P.ink(parent, { d: `M${bx + box * 0.2} ${y + box * 0.52} L${bx + box * 0.42} ${y + box * 0.74} L${bx + box * 0.84} ${y + box * 0.2}`, cls: 'p' }));
    });
    return { rows, ticks, boxes, kind: 'checklist' };
  }
  function checkRun(t, Ck, times, o = {}) {
    Ck.boxes.forEach((b, i) => P.slap(t, b, times[i] - 0.15, { from: 0.3, out: o.out }));
    Ck.rows.forEach((r, i) => P.rise(t, r, times[i] - 0.1, { out: o.out }));
    Ck.ticks.forEach((k, i) => P.draw(t, k, times[i] + (o.tickDelay ?? 0.35), 0.28, { out: o.out }));
  }

  /** Timeline: an ink line with dots and labels. o: { x, y, w, items: [{ at, label }], dir: 'h' } */
  function timeline(parent, o) {
    const n = o.items.length, rtl = dirOf(o.items.map((i) => i.label).join(' ')) === 'rtl';
    const line = P.ink(parent, { d: rtl ? `M${o.x + o.w} ${o.y} L${o.x} ${o.y}` : `M${o.x} ${o.y} L${o.x + o.w} ${o.y}`, cls: '' });
    const dots = [], labels = [], tops = [];
    o.items.forEach((it, i) => {
      const px = rtl ? o.x + o.w - (i / (n - 1)) * o.w : o.x + (i / (n - 1)) * o.w;
      dots.push(badge(parent, { x: px, y: o.y, size: 44, icon: it.icon || 'check', color: i === n - 1 ? 'var(--y)' : '#fff' }));
      tops.push(reg(el('div', { class: 't label', dir: dirOf(it.at || ''), style: `left:${px - 110}px;top:${o.y - 76}px;width:220px;text-align:center;font-size:20px;color:var(--p)` }, parent, it.at || '')));
      labels.push(reg(el('div', { class: 't body', dir: dirOf(it.label), style: `left:${px - 130}px;top:${o.y + 40}px;width:260px;text-align:center;font-size:${o.size || 25}px;font-weight:600;color:var(--ink)` }, parent, it.label)));
    });
    return { line, dots, labels, tops, kind: 'timeline' };
  }
  function timelineRun(t, Tl, times, o = {}) {
    P.draw(t, Tl.line, times[0] - 0.2, times[times.length - 1] - times[0] + 0.4, { out: o.out });
    Tl.dots.forEach((d, i) => { P.slap(t, d, times[i], { out: o.out }); P.rise(t, Tl.labels[i], times[i] + 0.1, { out: o.out }); P.rise(t, Tl.tops[i], times[i] + 0.15, { out: o.out }); });
  }

  /** 2 × 2 matrix. o: { x, y, size, quads: [tl, tr, bl, br], xAxis, yAxis, hl: index } */
  function matrix(parent, o) {
    const s = o.size || 560, q = (s - 14) / 2;
    const quads = o.quads.map((label, i) => {
      const it = P.sheet(parent, { x: o.x + (i % 2) * (q + 14), y: o.y + Math.floor(i / 2) * (q + 14), w: q, h: q, rot: [-1, 0.8, 0.6, -0.8][i], seed: 100 + i, color: i === o.hl ? 'var(--y)' : '#fff' });
      const d = dirOf(label); it.in.setAttribute('dir', d);
      it.in.style.cssText = `display:flex;align-items:center;justify-content:center;text-align:center;padding:18px;box-sizing:border-box;font:700 ${o.qSize || 27}px/1.25 ${d === 'rtl' ? 'var(--f-ar)' : 'var(--f-display)'};color:var(--ink)`;
      it.in.innerHTML = label; return it;
    });
    const xa = o.xAxis ? reg(el('div', { class: 't label', dir: dirOf(o.xAxis), style: `left:${o.x}px;top:${o.y + s + 18}px;width:${s}px;text-align:center;font-size:20px;color:var(--muted)` }, parent, `${o.xAxis} →`)) : null;
    const ya = o.yAxis ? reg(el('div', { class: 't label', dir: dirOf(o.yAxis), style: `left:${o.x - 70 - s / 2}px;top:${o.y + s / 2 - 12}px;width:${s}px;text-align:center;font-size:20px;color:var(--muted);transform-origin:50% 50%;rotate:-90deg` }, parent, `${o.yAxis} →`)) : null;
    return { quads, xa, ya, kind: 'matrix' };
  }
  function matrixRun(t, M, times, o = {}) {
    M.quads.forEach((qd, i) => P.drop(t, qd, times[i], { out: o.out }));
    if (M.xa) P.rise(t, M.xa, times[0] + 0.2, { out: o.out }); if (M.ya) P.rise(t, M.ya, times[0] + 0.2, { out: o.out });
  }

  /** A small team of paper people (a team, an audience). o: { x, y (feet line centre), n, h, gap, colors } */
  function team(parent, o) {
    const n = o.n || 3, h = o.h || 200, gap = o.gap ?? h * 0.5, cols = o.colors || ['var(--p)', 'var(--y)', 'var(--ink)', 'var(--coral)', 'var(--mint)'];
    const span = (n - 1) * gap;
    return { people: Array.from({ length: n }, (_, i) => person(parent, { x: o.x - span / 2 + i * gap, y: o.y - (i % 2) * 10, h: h * (i % 2 ? 0.93 : 1), color: cols[i % cols.length], rot: (i - (n - 1) / 2) * 2 })), kind: 'team' };
  }
  function teamRun(t, Tm, at, o = {}) { Tm.people.forEach((p, i) => P.place(t, p, at + i * (o.stagger ?? 0.12), { from: 'down', dist: 90, out: o.out })); }

  /** Paper donut chart. o: { x, y (centre), r, value (0–1), color, text, label, labelColor } → { el, arc, txt, label } */
  function donut(parent, o) {
    const r = o.r || 170, sw = o.sw || r * 0.34, sz = 2 * r + sw + 8, c = sz / 2;
    const wrap = el('div', { class: 'pp on-dark donut', style: `left:${o.x - c}px;top:${o.y - c}px;width:${sz}px;height:${sz}px` }, parent);
    const a = (o.value ?? 0.62) * Math.PI * 2 - 1e-4, x1 = c + r * Math.sin(a), y1 = c - r * Math.cos(a);
    wrap.innerHTML = `<svg width="${sz}" height="${sz}"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${o.track || '#F7F8FC'}" stroke-width="${sw}"/>` +
      `<path class="arc" d="M${c} ${c - r} A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${o.color || 'var(--y)'}" stroke-width="${sw}" stroke-linecap="butt"/></svg>` +
      `<div class="dtxt" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 ${r * 0.62}px/1 var(--f-heavy);color:${o.textColor || '#F7F8FC'}">${o.text || Math.round((o.value ?? 0.62) * 100) + '%'}</div>`;
    const arc = wrap.querySelector('.arc'); arc._len = arc.getTotalLength(); reg(arc);
    const txt = reg(wrap.querySelector('.dtxt'));
    const it = { el: reg(wrap, { r: o.rot || 0 }), arc, txt, rot: o.rot || 0, dark: true, kind: 'donut' };
    if (o.label) it.label = K && K.label ? K.label(parent, { text: o.label, x: o.x - r, right: o.labelRight ?? null, y: o.y + c + 16, size: o.labelSize || 44, rot: -2, seed: 77 }) : null;
    return it;
  }
  function donutRun(t, D, at, o = {}) {
    P.drop(t, D, at, { out: o.out });
    P.draw(t, D.arc, at + 0.25, o.dur ?? 0.9, { out: o.out });
    P.rise(t, D.txt, at + 0.5, { out: o.out });
    if (D.label) P.slap(t, D.label, at + 0.9, { from: 0.2, out: o.out });
  }

  /** Org tree: a root node, then levels that branch from one focus node each (Business → Departments → Functions → Processes → Tasks).
   *  o: { x, y, w, root, levels: [[labels], ...], focus: [index per level], nw, nh, gap (between levels), dark }
   *  → { nodes: [[item]], links: [[path]] } — items have .cx/.cy/.w/.h; animate with G.treeRun(t, T, times) */
  function tree(parent, o) {
    const nw = o.nw || 230, nh = o.nh || 84, gap = o.gap ?? 70, svg = P.svgLayer(parent), all = [[]], links = [[]];
    const node = (label, cx, cy, i, lvl) => {
      const it = P.sheet(parent, { x: cx - nw / 2, y: cy, w: nw, h: nh, rot: ((i + lvl) % 2 ? 1 : -1) * 1.2, seed: 120 + lvl * 10 + i,
        color: lvl === 0 ? 'var(--p)' : (o.hl && o.hl[lvl] === i) ? 'var(--y)' : '#F7F8FC', dark: o.dark, cls: 'tnode' });
      const d = dirOf(label); it.in.setAttribute('dir', d);
      it.in.style.cssText = `display:flex;align-items:center;justify-content:center;text-align:center;padding:0 12px;box-sizing:border-box;font:800 ${(o.size || 26) * (P.SC || 1)}px/1.15 var(--f-heavy);color:${lvl === 0 ? '#fff' : 'var(--ink)'}`;
      it.in.textContent = label; it.cx = cx; it.cy = cy; it.w = nw; it.h = nh; return it;
    };
    const rootX = o.x + o.w / 2; all[0].push(node(o.root, rootX, o.y, 0, 0));
    let par = all[0][0];
    o.levels.forEach((labels, li) => {
      const lvl = li + 1, n = labels.length, step = Math.min(nw + 40, (o.w - nw) / Math.max(1, n - 1));
      const span = (n - 1) * step, px0 = Math.max(o.x + nw / 2, Math.min(o.x + o.w - nw / 2 - span, par.cx - span / 2));
      const cy = o.y + lvl * (nh + gap), row = [], lk = [];
      labels.forEach((lb, i) => {
        const cx = px0 + i * step, it = node(lb, cx, cy, i, lvl); row.push(it);
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', o.linkCls || 'w');
        const y0 = par.cy + nh + 4, y1 = cy - 4, ym = (y0 + y1) / 2;
        p.setAttribute('d', `M${par.cx} ${y0} L${par.cx} ${ym} L${cx} ${ym} L${cx} ${y1}`); svg.appendChild(p); p._len = p.getTotalLength(); lk.push(reg(p));
      });
      all.push(row); links.push(lk);
      par = row[(o.focus && o.focus[li] != null) ? o.focus[li] : Math.floor(n / 2)];
    });
    return { nodes: all, links, kind: 'tree' };
  }
  function treeRun(t, Tr, times, o = {}) {
    Tr.nodes.forEach((row, lvl) => row.forEach((it, i) => {
      const ti = times[lvl] + i * (o.stagger ?? 0.12);
      if (lvl > 0) P.draw(t, Tr.links[lvl][i], ti - 0.2, 0.25, { out: o.out });
      P.slap(t, it, ti, { from: 0.25, spin: (i % 2 ? 4 : -4), out: o.out });
    }));
  }

  /** People · Process · Tech triangle: 3 illustration badges on the corners, ink sides, a label in the middle.
   *  o: { x, y (centre), r, corners: [{ ill, icon, label, color }], size, labelColor } → { corners, sides } */
  function triangle(parent, o) {
    const r = o.r || 260, size = o.size || 170, svg = P.svgLayer(parent);
    const pts = [-90, 150, 30].map((a) => [o.x + r * Math.cos(a * Math.PI / 180), o.y + r * Math.sin(a * Math.PI / 180)]);
    const sides = pts.map((p, i) => {
      const q = pts[(i + 1) % 3], k = size * 0.62 / Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], b = [q[0] - (q[0] - p[0]) * k, q[1] - (q[1] - p[1]) * k];
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('class', o.sideCls || 'y');
      e.setAttribute('d', `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`); svg.appendChild(e); e._len = e.getTotalLength(); return reg(e);
    });
    const corners = o.corners.map((c, i) => Object.assign(badge(parent, { x: pts[i][0], y: pts[i][1], size, ill: c.ill, icon: c.icon, color: c.color || '#F7F8FC',
      label: c.label, labelColor: o.labelColor || '#F7F8FC', labelSize: o.labelSize || 36, rot: [0, -4, 4][i], dark: true }), { px: pts[i][0], py: pts[i][1] }));
    return { corners, sides, pts, kind: 'triangle' };
  }
  function triangleRun(t, Tg, times, o = {}) {
    Tg.corners.forEach((c, i) => { P.slap(t, c, times[i], { from: 0.4, out: o.out }); if (c.label) P.rise(t, c.label, times[i] + 0.1, { out: o.out }); });
    Tg.sides.forEach((s, i) => P.draw(t, s, times[Math.min(i + 1, 2)] + 0.1, 0.35, { out: o.out }));
  }

  window.G = { tree, treeRun, triangle, triangleRun, donut, donutRun, ICONS, icon, badge, person, callout, doc, screen, bars, barsRun, compare, compareRun, hub, hubRun, cycle, cycleRun,
    stack, stackRun, funnel, funnelRun, meter, meterRun, checklist, checkRun, timeline, timelineRun, matrix, matrixRun, team, teamRun };
})();
