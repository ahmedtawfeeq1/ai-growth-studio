// ILLUSTRATIONS: original flat cut-out drawings in the brand palette (window.I), drawn in code (no stock art).
// Each one is an SVG on a 200×200 grid, given a white sticker outline + paper shadow so it sits in the collage.
// I.add(root, { name, x, y, size, rot, outline }) → item { el, rot } for P.drop / P.slap / P.place / P.walk.
(() => {
  const C = window.C;
  const { el, reg } = C;
  const P_ = '#5B4BF5', PD = '#3A2DC4', INK = '#17133D', Y = '#FFC845', LAV = '#E4E0FF', LAV2 = '#B9AFFF', WHT = '#FFFFFF', CORAL = '#FF7A59', MINT = '#1FAE8A';
  const S = (inner) => `<svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  const ART = {
    // laptop with an AI chat on screen
    laptop: S(`<path d="M28 44h144a8 8 0 0 1 8 8v86H20V52a8 8 0 0 1 8-8z" fill="${INK}"/><rect x="30" y="54" width="140" height="76" rx="4" fill="${WHT}"/>
      <rect x="40" y="62" width="70" height="14" rx="7" fill="${LAV}"/><rect x="88" y="82" width="74" height="14" rx="7" fill="${P_}"/><rect x="40" y="102" width="56" height="14" rx="7" fill="${LAV}"/>
      <circle cx="104" cy="109" r="3" fill="${INK}"/><circle cx="114" cy="109" r="3" fill="${INK}"/><circle cx="124" cy="109" r="3" fill="${INK}"/>
      <path d="M8 140h184l-10 16H18z" fill="${LAV2}"/><rect x="84" y="141" width="32" height="5" rx="2.5" fill="${PD}"/>`),
    // friendly AI bot
    bot: S(`<line x1="100" y1="22" x2="100" y2="44" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="20" r="10" fill="${Y}"/>
      <rect x="44" y="44" width="112" height="86" rx="26" fill="${P_}"/><rect x="58" y="62" width="84" height="48" rx="18" fill="${INK}"/>
      <circle cx="82" cy="86" r="9" fill="${Y}"/><circle cx="118" cy="86" r="9" fill="${Y}"/><path d="M86 100q14 9 28 0" stroke="${LAV2}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="34" y="74" width="12" height="28" rx="6" fill="${PD}"/><rect x="154" y="74" width="12" height="28" rx="6" fill="${PD}"/>
      <path d="M62 136h76a14 14 0 0 1 14 14v26H48v-26a14 14 0 0 1 14-14z" fill="${LAV2}"/><circle cx="100" cy="158" r="8" fill="${Y}"/>`),
    // a puzzle piece (missing piece of context)
    puzzle: S(`<path d="M40 60h34a18 18 0 1 1 36 0h34v34a18 18 0 1 0 0 36v34h-34a18 18 0 1 1-36 0H40v-34a18 18 0 1 0 0-36z" fill="${Y}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M92 104q8-20 24-6t-10 26" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".25"/>`),
    // stack of reports
    reports: S(`<rect x="52" y="34" width="104" height="136" rx="6" fill="${LAV2}" transform="rotate(8 104 102)"/><rect x="46" y="30" width="104" height="136" rx="6" fill="${LAV}" transform="rotate(-5 98 98)"/>
      <rect x="44" y="30" width="108" height="140" rx="6" fill="${WHT}" stroke="${INK}" stroke-width="4"/>
      <rect x="58" y="44" width="56" height="9" rx="4.5" fill="${INK}"/><rect x="60" y="96" width="14" height="30" rx="2" fill="${LAV}"/><rect x="80" y="82" width="14" height="44" rx="2" fill="${P_}"/><rect x="100" y="104" width="14" height="22" rx="2" fill="${LAV}"/><rect x="120" y="74" width="14" height="52" rx="2" fill="${Y}"/>
      <rect x="58" y="138" width="80" height="7" rx="3.5" fill="${LAV}"/><rect x="58" y="151" width="60" height="7" rx="3.5" fill="${LAV}"/>`),
    // monthly calendar page
    calendar: S(`<rect x="30" y="40" width="140" height="132" rx="12" fill="${WHT}" stroke="${INK}" stroke-width="5"/><path d="M30 52a12 12 0 0 1 12-12h116a12 12 0 0 1 12 12v24H30z" fill="${P_}"/>
      <rect x="62" y="28" width="10" height="26" rx="5" fill="${INK}"/><rect x="128" y="28" width="10" height="26" rx="5" fill="${INK}"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="${46 + (i % 4) * 28}" y="${88 + Math.floor(i / 4) * 26}" width="20" height="18" rx="4" fill="${i === 6 ? Y : LAV}"/>`).join('')}`),
    // target with an arrow (the KPI / the goal)
    target: S(`<circle cx="94" cy="106" r="70" fill="${WHT}" stroke="${INK}" stroke-width="5"/><circle cx="94" cy="106" r="50" fill="${CORAL}"/><circle cx="94" cy="106" r="31" fill="${WHT}"/><circle cx="94" cy="106" r="13" fill="${CORAL}"/>
      <line x1="96" y1="104" x2="172" y2="34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M160 28l22-6-6 22-8-8z" fill="${Y}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`),
    // idea bulb
    bulb: S(`<g stroke="${Y}" stroke-width="7" stroke-linecap="round"><line x1="100" y1="10" x2="100" y2="26"/><line x1="36" y1="40" x2="48" y2="52"/><line x1="164" y1="40" x2="152" y2="52"/><line x1="20" y1="100" x2="36" y2="100"/><line x1="180" y1="100" x2="164" y2="100"/></g>
      <path d="M100 38a52 52 0 0 1 30 94c-6 5-8 11-8 18H78c0-7-2-13-8-18a52 52 0 0 1 30-94z" fill="${Y}" stroke="${INK}" stroke-width="5"/>
      <rect x="76" y="150" width="48" height="12" rx="4" fill="${INK}"/><rect x="80" y="166" width="40" height="12" rx="4" fill="${INK}"/><path d="M88 110l12 14 12-14" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    // magnifier over lines (analysis)
    magnifier: S(`<rect x="22" y="40" width="120" height="130" rx="8" fill="${WHT}" stroke="${INK}" stroke-width="4"/><rect x="36" y="58" width="80" height="8" rx="4" fill="${LAV}"/><rect x="36" y="76" width="64" height="8" rx="4" fill="${LAV}"/><rect x="36" y="94" width="88" height="8" rx="4" fill="${LAV}"/><rect x="36" y="112" width="56" height="8" rx="4" fill="${LAV}"/>
      <circle cx="118" cy="104" r="40" fill="${LAV}" fill-opacity=".55" stroke="${P_}" stroke-width="12"/><line x1="148" y1="134" x2="182" y2="170" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>`),
    // two chat bubbles (a conversation / questions)
    chat: S(`<path d="M24 34h108a14 14 0 0 1 14 14v52a14 14 0 0 1-14 14H64l-26 22v-22H24a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14z" fill="${P_}"/>
      <circle cx="54" cy="74" r="8" fill="${WHT}"/><circle cx="78" cy="74" r="8" fill="${WHT}"/><circle cx="102" cy="74" r="8" fill="${WHT}"/>
      <path d="M86 102h90a14 14 0 0 1 14 14v38a14 14 0 0 1-14 14h-14v20l-22-20H86a14 14 0 0 1-14-14v-38a14 14 0 0 1 14-14z" fill="${WHT}" stroke="${INK}" stroke-width="4"/>
      <rect x="88" y="120" width="80" height="8" rx="4" fill="${LAV2}"/><rect x="88" y="138" width="56" height="8" rx="4" fill="${LAV2}"/>`),
    // question mark on a torn yellow note
    question: S(`<path d="M30 30l140 6-4 134-136-6z" fill="${Y}"/><path d="M76 82a26 26 0 1 1 36 24c-8 4-12 9-12 17v6" stroke="${INK}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="100" cy="150" r="9" fill="${INK}"/>`),
    // folder with files (context file)
    folder: S(`<path d="M20 50h54l14 16h92v100H20z" fill="${PD}"/><rect x="44" y="40" width="96" height="70" rx="4" fill="${WHT}" transform="rotate(-6 92 75)"/><rect x="60" y="48" width="96" height="70" rx="4" fill="${LAV}" transform="rotate(5 108 83)"/>
      <path d="M20 84h160l-10 82H30z" fill="${P_}"/><rect x="70" y="112" width="60" height="14" rx="7" fill="${Y}"/>`),
    // checked clipboard (done / the habit)
    clipboard: S(`<rect x="40" y="30" width="120" height="152" rx="12" fill="${WHT}" stroke="${INK}" stroke-width="5"/><rect x="72" y="20" width="56" height="24" rx="8" fill="${P_}"/>
      ${[0, 1, 2].map((i) => `<rect x="58" y="${64 + i * 36}" width="20" height="20" rx="5" fill="${i < 2 ? MINT : LAV}"/>${i < 2 ? `<path d="M62 ${74 + i * 36}l5 5 8-10" stroke="${WHT}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}<rect x="88" y="${68 + i * 36}" width="56" height="10" rx="5" fill="${LAV}"/>`).join('')}`),
    // person at a desk (the reader / the manager)
    reader: S(`<circle cx="100" cy="56" r="26" fill="#F4D3B8"/><path d="M72 46c4-18 22-26 38-20 12 4 18 14 18 24-10-6-24-8-38-6-8 1-14 2-18 2z" fill="${INK}"/>
      <path d="M48 140c0-30 22-50 52-50s52 20 52 50z" fill="${P_}"/><rect x="20" y="138" width="160" height="14" rx="4" fill="${INK}"/><rect x="60" y="112" width="80" height="30" rx="4" fill="${WHT}" stroke="${INK}" stroke-width="4"/><rect x="70" y="122" width="40" height="6" rx="3" fill="${LAV2}"/>`),
  };

  /** o: { name, x, y (top-left), size, rot, outline: 10|14|18 } */
  function add(parent, o) {
    const size = o.size || 220;
    const wrap = el('div', { class: 'pp on-dark illo', style: `left:${o.x}px;top:${o.y}px;width:${size}px;height:${size}px;transform-origin:50% 50%` }, parent);
    const inner = el('div', { style: `width:100%;height:100%;filter:url(#stk${o.outline || 10})` }, wrap, ART[o.name] || ART.question);
    return { el: reg(wrap, { r: o.rot || 0 }), inner, rot: o.rot || 0, dark: true, kind: 'illo', size };
  }
  window.I = { add, ART, names: Object.keys(ART) };
})();
