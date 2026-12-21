// STARTER / STYLE DEMO (v5): replace with the approved storyboard.
// House rules shown here: every scene has its own composition (presenter · eye close-up · giant number · split before/after ·
// big cycle · end card), a real illustration or infographic in each, layered paper (tape, staples, overlaps, white scribbles),
// phone-size type (P.SC), presenter face never covered, captions + series marker + handle, a real CTA at the end.
// Times are fixed seconds for the demo. In a real video use marks from the voice: C.bt('mark') or P.find('…').
(() => {
  const { W, H, pick, scene, lerp, clamp, put } = C;
  C.fonts = ['800 80px "Bricolage Grotesque"', '500 30px "DM Sans"', '700 60px "Readex Pro"', '800 60px "Alexandria"', '900 60px "Alexandria"'];
  const IMG = '../assets/brand/';
  const tall = C.FMT === '9x16' || C.FMT === '4x5';
  const RR = tall ? 1010 : 1790;   // right edge for Arabic labels
  const EYES = { src: IMG + 'headshot-bw.png', size: '230%', pos: '59% 16%' };
  const T = { s1: 0, l1: 0.5, l2: 0.95, brush: 1.4, il1: 1.8, il2: 2.2, tag: 2.6,
              s2: 4.2, eyes: 4.3, ti2: 4.9, doc: 5.4, b: [5.9, 6.4, 6.9], puz: 7.5,
              s3: 8.6, ti3: 8.7, big: 9.1, fr: 9.3, bot: 9.8, st: [10.6, 11.1, 11.6],
              s4: 12.8, bef: 13.0, x: 13.6, div: 14.2, chat: 14.8, aft1: 15.4, aft2: 16.0,
              s5: 17.2, ti5: 17.3, cy: [17.7, 18.2, 18.7, 19.2], mid: 19.5, wipe: 20.1,
              end: 20.8, e1: 21.3, e2: 21.8, e3: 22.3, done: 24 };

  // ---------------------------------------------------------------- 1 · PRESENTER: Presenter big, labels above him, illustrations around
  scene({
    name: 'hook', from: T.s1, to: T.s2,
    build(root, S) {
      K.desk(root, { seed: 1 });
      S.st = K.sticker(root, tall ? { x: 300, y: 860, h: 1060, src: IMG + 'presenter-main.png', rot: 1, outline: 18 }
                                  : { x: 1160, y: 130, h: 1000, src: IMG + 'presenter-main.png', rot: 1, outline: 14 });
      S.l1 = K.label(root, { text: 'الـ AI', right: tall ? 960 : 1060, x: 0, y: tall ? 190 : 140, size: tall ? 120 : 124, rot: -2, seed: 3 });
      S.l2 = K.label(root, { text: '*مبيسألش*', right: tall ? 1030 : 1110, x: 0, y: tall ? 350 : 330, size: tall ? 128 : 140, rot: 2, seed: 4 });
      S.stp = K.staple(root, tall ? { x: 870, y: 370, rot: -12 } : { x: 960, y: 350, rot: -12 });
      S.br = K.brush(root, { x: tall ? 300 : 470, y: tall ? 560 : 560, w: tall ? 600 : 600, h: 24, rot: -2, color: 'var(--y)' });
      S.tag = K.label(root, { text: 'الطريقة 3', tag: 'AI Soft Skills', tagKind: 'p', x: 560, right: tall ? 1020 : null, y: tall ? 650 : 660, size: 46, rot: -4, seed: 5 });
      S.lap = I.add(root, tall ? { name: 'laptop', x: 0, y: 1000, size: 380, rot: -9 } : { name: 'laptop', x: 110, y: 610, size: 420, rot: -7 });
      S.q = I.add(root, tall ? { name: 'question', x: 80, y: 600, size: 170, rot: -12 } : { name: 'question', x: 1730, y: 70, size: 160, rot: 10 });
      S.arr = K.scribble(root, tall ? { kind: 'arrow', x: 250, y: 1340, w: 140, h: 90, cls: 'y' } : { kind: 'arrow', x: 520, y: 760, w: 180, h: 90, cls: 'y' });
    },
    run(t, b, S) {
      P.walk(t, S.st, T.s1 + 0.05, { from: 'right', dist: 560, dur: 1.2, sway: 2, bob: 7, rest: 0.35 });
      P.slap(t, S.l1, T.l1, { from: 0.22, spin: -6 });
      P.slap(t, S.l2, T.l2, { from: 0.22, spin: 6 });
      P.slap(t, S.stp, T.l2 + 0.25, { from: 0.6, spin: 0 });
      K.paint(t, S.br, T.brush, 0.35, { rtl: true });
      P.place(t, S.lap, T.il1, { from: 'left', dist: 320, idle: 2 });
      P.draw(t, S.arr, T.il1 + 0.3, 0.35);
      P.slap(t, S.q, T.il2, { from: 0.5, spin: 14 });
      P.slap(t, S.tag, T.tag, { from: 0.25, spin: -6 });
    },
  });

  // ---------------------------------------------------------------- 2 · EYE CLOSE-UP + the report with gaps and the missing pieces
  scene({
    name: 'missing', from: T.s2, to: T.s3,
    build(root, S) {
      K.desk(root, { seed: 2 });
      S.eyes = K.scrap(root, tall ? { x: 70, y: 200, w: 940, h: 400, rot: -2, seed: 8, ...EYES } : { x: 80, y: 120, w: 760, h: 320, rot: -2, seed: 8, ...EYES });
      S.title = K.label(root, { text: 'ناقصه *context*', right: tall ? 1000 : 860, x: 0, y: tall ? 540 : 400, size: tall ? 96 : 84, rot: 2, seed: 6 });
      S.tape = P.tape(root, tall ? { x: 860, y: 552, w: 130, rot: 8 } : { x: 760, y: 410, w: 120, rot: 8 });
      const d = tall ? { x: 330, y: 780, w: 420, h: 560 } : { x: 1000, y: 210, w: 400, h: 540 };
      S.doc = G.doc(root, { ...d, rot: -2, title: 'Monthly report', lines: 7, gaps: [1, 3, 5], seed: 14, dark: true });
      const k = d.w / 380, gy = (i) => d.y + (210 + i * 30 + 9) * k;
      const pts = tall ? [[165, 860, 1, 'target', 'الـ KPI'], [915, 980, 3, 'reader', 'مين هيقرا'], [165, 1220, 5, 'clipboard', 'القرار']]
                       : [[880, 640, 1, 'target', 'الـ KPI'], [1560, 330, 3, 'reader', 'مين هيقرا'], [1560, 650, 5, 'clipboard', 'القرار']];
      S.lines = pts.map(([x, y, gi]) => P.ink(root, { d: `M${x} ${y} L${x < d.x ? d.x + 24 : d.x + d.w - 24} ${gy(gi)}`, cls: 'w dash' }));
      S.badges = pts.map(([x, y, , ill, lb], i) => G.badge(root, { x, y, size: tall ? 150 : 140, ill, color: i === 0 ? 'var(--y)' : '#F7F8FC', label: lb, labelColor: '#F7F8FC', labelSize: 32, rot: i % 2 ? 4 : -4, dark: true }));
      S.puz = I.add(root, tall ? { name: 'puzzle', x: 800, y: 1170, size: 230, rot: 14 } : { name: 'puzzle', x: 330, y: 580, size: 230, rot: -10 });
    },
    run(t, b, S) {
      P.drop(t, S.eyes, T.eyes, { from: 0.1, idle: 4 });
      P.slap(t, S.title, T.ti2, { from: 0.2, spin: 5 });
      P.slap(t, S.tape, T.ti2 + 0.3);
      P.drop(t, S.doc, T.doc, { idle: 3 });
      S.doc.bars.forEach((bar, i) => put(bar, { sy: Math.max(0.001, C.spHit(t, T.doc + 0.35 + i * 0.07, 'default')) }));
      S.doc.gaps.forEach((g, i) => P.slap(t, { el: g, rot: 0 }, T.b[i] + 0.25, { from: 0.5, spin: 0 }));
      S.badges.forEach((bd, i) => { P.slap(t, bd, T.b[i], { from: 0.4 }); P.rise(t, bd.label, T.b[i] + 0.1); P.draw(t, S.lines[i], T.b[i] + 0.05, 0.3); });
      P.slap(t, S.puz, T.puz, { from: 0.4, spin: 18 });
    },
  });

  // ---------------------------------------------------------------- 3 · GIANT NUMBER cut by a torn frame + the bot + ranked labels
  scene({
    name: 'probable', from: T.s3, to: T.s4,
    build(root, S) {
      K.desk(root, { seed: 3 });
      S.title = K.label(root, { text: 'بيختار *الأشيع*', right: RR, x: 0, y: tall ? 210 : 100, size: tall ? 96 : 84, rot: -2, seed: 9 });
      S.bot = I.add(root, tall ? { name: 'bot', x: 40, y: 170, size: 250, rot: -8 } : { name: 'bot', x: 1080, y: 560, size: 280, rot: -8 });
      S.big = K.big(root, { text: '62%', x: tall ? 70 : 150, y: tall ? 520 : 280, size: tall ? 360 : 400, color: 'var(--y)', rot: -3 });
      S.frame = K.frame(root, tall ? { x: 40, y: 470, w: 1000, h: 460, rot: -2, thick: 20, seed: 35 } : { x: 100, y: 230, w: 940, h: 480, rot: -2, thick: 20, seed: 35 });
      S.cap = K.label(root, { text: 'إجابة عامة', tag: 'MOST LIKELY', tagKind: 'y', right: tall ? 980 : 1000, x: 0, y: tall ? 900 : 680, size: 50, rot: 3, seed: 10 });
      S.list = K.labelStack(root, { items: ['إجابة وسط', 'إجابة لشركتك'], tag: ['28%', '10%'], tagKind: '', right: tall ? 960 : 1790, x: 0, y: tall ? 1120 : 300, size: 56, gap: 24, seed: 11 });
      S.arr = K.scribble(root, tall ? { kind: 'arrow', x: 270, y: 330, w: 170, h: 130, cls: 'w' } : { kind: 'arrow', x: 1060, y: 520, w: 120, h: 80, cls: 'w' });
    },
    run(t, b, S) {
      P.slap(t, S.title, T.ti3, { from: 0.2, spin: -5 });
      P.drop(t, S.big, T.big, { from: 0.35 });
      P.drop(t, S.frame, T.fr, { from: 0.06 });
      P.slap(t, S.cap, T.fr + 0.4, { from: 0.25, spin: 5 });
      P.drop(t, S.bot, T.bot, { idle: 5 });
      P.draw(t, S.arr, T.bot + 0.2, 0.35);
      K.stackRun(t, S.list, T.st);
    },
  });

  // ---------------------------------------------------------------- 4 · SPLIT: before (top / right) vs after (bottom / left), "flip the task" across the middle
  scene({
    name: 'flip', from: T.s4, to: T.s5,
    build(root, S) {
      K.desk(root, { seed: 4, doodles: false });
      // before half
      S.bpatch = P.sheet(root, tall ? { x: -40, y: 200, w: W + 80, h: 600, edge: 'torn', torn: 'b', amp: 14, seed: 50, color: '#2E2775', rim: false, dark: true }
                                    : { x: 960, y: -40, w: 1000, h: H + 80, edge: 'torn', torn: 'l', amp: 14, seed: 50, color: '#2E2775', rim: false, dark: true });
      S.rep = I.add(root, tall ? { name: 'reports', x: 90, y: 290, size: 360, rot: -6 } : { name: 'reports', x: 1160, y: 260, size: 380, rot: -6 });
      S.cross = K.scribble(root, tall ? { kind: 'cross', x: 120, y: 330, w: 300, h: 300, cls: 'coral' } : { kind: 'cross', x: 1190, y: 300, w: 320, h: 320, cls: 'coral' });
      S.bl = K.label(root, { text: 'report عام', tag: 'قبل', tagKind: '', right: tall ? 1000 : 1800, x: 0, y: tall ? 420 : 720, size: 58, rot: 2, seed: 51 });
      // the move, across the divide
      S.div = K.label(root, { text: '*اقلب* المهمة', right: tall ? 900 : 1150, x: 0, y: tall ? 760 : 470, size: tall ? 100 : 104, rot: -3, seed: 52 });
      S.dt1 = P.tape(root, tall ? { x: 300, y: 770, w: 120, rot: -20 } : { x: 600, y: 480, w: 120, rot: -20 });
      S.dt2 = P.tape(root, tall ? { x: 880, y: 770, w: 120, rot: 18 } : { x: 1130, y: 480, w: 120, rot: 18 });
      // after half
      S.chat = I.add(root, tall ? { name: 'chat', x: 80, y: 1000, size: 290, rot: 6 } : { name: 'chat', x: 160, y: 640, size: 300, rot: 6 });
      S.a1 = K.label(root, { text: 'الـ AI يسألك الأول', right: tall ? 1000 : 860, x: 0, y: tall ? 1010 : 160, size: 54, rot: -2, seed: 53 });
      S.a2 = K.label(root, { text: 'report لشركتك', tag: 'بعد', tagKind: 'y', right: tall ? 1000 : 860, x: 0, y: tall ? 1150 : 300, size: 62, rot: 2, seed: 54 });
    },
    run(t, b, S) {
      P.place(t, S.bpatch, T.bef - 0.1, { from: tall ? 'up' : 'right', dist: 200 });
      P.drop(t, S.rep, T.bef, { idle: 6 });
      P.slap(t, S.bl, T.bef + 0.3, { from: 0.2, spin: 4 });
      P.draw(t, S.cross, T.x, 0.35);
      P.slap(t, S.div, T.div, { from: 0.25, spin: -6 });
      P.slap(t, S.dt1, T.div + 0.25); P.slap(t, S.dt2, T.div + 0.35);
      P.place(t, S.chat, T.chat, { from: 'left', dist: 260, idle: 8 });
      P.slap(t, S.a1, T.aft1, { from: 0.2, spin: -5 });
      P.slap(t, S.a2, T.aft2, { from: 0.2, spin: 5 });
    },
  });

  // ---------------------------------------------------------------- 5 · BIG CYCLE (the monthly habit) with illustrated stops + presenter walking in
  scene({
    name: 'habit', from: T.s5, to: T.end,
    build(root, S) {
      K.desk(root, { seed: 5 });
      S.title = K.label(root, { text: 'اعملها *عادة*', right: tall ? RR : 1130, x: 0, y: tall ? 210 : 90, size: tall ? 96 : 84, rot: 2, seed: 13 });
      const items = [{ ill: 'calendar', label: 'أول الشهر', color: 'var(--y)' }, { ill: 'question', label: 'يسألك' }, { ill: 'chat', label: 'تجاوب' }, { ill: 'folder', label: 'context file' }];
      S.cy = G.cycle(root, tall ? { x: 520, y: 830, r: 300, size: 170, items, labelColor: '#F7F8FC', labelSize: 32, arcCls: 'y', dark: true }
                                : { x: 720, y: 520, r: 230, size: 140, items, labelColor: '#F7F8FC', labelSize: 30, arcCls: 'y', dark: true });
      S.mid = K.label(root, { text: 'كل شهر', x: 0, right: tall ? 640 : 830, y: tall ? 790 : 485, size: 60, rot: -3, seed: 14 });
      S.st = K.sticker(root, tall ? { x: 760, y: 1170, h: 700, src: IMG + 'presenter-alt.png', rot: 0, outline: 14 } : { x: 1340, y: 230, h: 840, src: IMG + 'presenter-alt.png', rot: 0, outline: 14 });
      S.wipe = P.wipeSheet(root, { torn: 'l', color: '#2E2775' });
    },
    run(t, b, S) {
      P.slap(t, S.title, T.ti5, { from: 0.2, spin: 5 });
      G.cycleRun(t, S.cy, T.cy);
      P.slap(t, S.mid, T.mid, { from: 0.3, spin: -8 });
      P.walk(t, S.st, T.s5 + 0.3, { from: 'right', dist: 520, dur: 1.4, sway: 2.4, bob: 8, rest: 0.4 });
      const u = C.ease.inOut(clamp((t - T.wipe) / 0.75));
      put(S.wipe.el, { x: lerp(W + 140, 0, u), hide: t < T.wipe, filter: P.shadow(0.7 * (1 - u) + 0.2, true) });
    },
  });

  // ---------------------------------------------------------------- 6 · END CARD with a real action (comment) + handle
  scene({
    name: 'end', from: T.end, to: T.done,
    build(root, S) {
      K.desk(root, { seed: 6 });
      const f = tall ? { x: 230, y: 200, w: 620, h: 700 } : { x: 220, y: 150, w: 540, h: 640 };
      S.scrap = K.scrap(root, { x: f.x + 28, y: f.y + 28, w: f.w - 56, h: f.h - 56, rot: 2, src: IMG + 'headshot-bw.png', pos: '50% 20%', seed: 21 });
      S.frame = K.frame(root, { ...f, rot: -3, thick: 20, seed: 33 });
      S.stp = K.staple(root, { x: f.x + f.w - 70, y: f.y + 18, rot: 20 });
      S.name = K.label(root, { text: 'أحمد توفيق', right: tall ? 960 : 1720, x: 0, y: tall ? 950 : 220, size: tall ? 100 : 104, rot: 2, seed: 22 });
      S.role = K.label(root, { text: 'AI Product Lead & Automation Expert', x: tall ? 140 : 940, y: tall ? 1110 : 390, size: 34, rot: -1, seed: 23 });
      S.chat = I.add(root, tall ? { name: 'chat', x: 60, y: 1180, size: 220, rot: -8 } : { name: 'chat', x: 820, y: 560, size: 220, rot: -8 });
      S.cta = K.label(root, { text: 'اكتبلي في كومنت', tag: 'COMMENT', tagKind: 'y', right: tall ? 1000 : 1720, x: 0, y: tall ? 1230 : 560, size: 60, rot: -2, seed: 24 });
      S.cta2 = K.label(root, { text: 'أكتر سؤال فرق معاك', right: tall ? 980 : 1700, x: 0, y: tall ? 1350 : 680, size: 50, rot: 2, seed: 25, color: 'var(--y)' });
    },
    run(t, b, S) {
      P.drop(t, S.scrap, T.end + 0.1, { idle: 7 });
      P.drop(t, S.frame, T.end + 0.25, { from: 0.08 });
      P.slap(t, S.stp, T.end + 0.6, { from: 0.6, spin: 0 });
      P.slap(t, S.name, T.e1, { from: 0.2, spin: 5 });
      P.slap(t, S.role, T.e1 + 0.35, { from: 0.2, spin: -4 });
      P.slap(t, S.chat, T.e2, { from: 0.4, spin: 10 });
      P.slap(t, S.cta, T.e2 + 0.15, { from: 0.25, spin: -6 });
      P.slap(t, S.cta2, T.e3, { from: 0.25, spin: 6 });
    },
  });

  K.series({ text: 'اليوم 1 من 60', handle: '@yourhandle', from: 0.3, to: T.end });
  P.captions({ to: T.end, lines: pick(1, 2, 2), size: pick(36, 40, 40), chunk: pick(9, 6, 6) });
  C.start();
})();
