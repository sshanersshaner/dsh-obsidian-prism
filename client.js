window.__ModuleLoader__.load({
  id: 'dsh-prism-skin',
  factory(require) {
    const React = require('react');
/* SPDX-License-Identifier: GPL-3.0-only
 * Adapted from RMvdesi/obsidian-prism dual-mascot-rig.js
 * Source commit: f9294d6bb617ed45a1830b441ac5e1ca2795d6b7
 * Modified 2026-12-05: DSH adaptation by the Skin workspace contributors.
 * Scoped roots/storage; no UMD globals or optional host bridges.
 */
function createMascotRig(G) {
  'use strict';

  /**
   * 双宠像素骨架与物理引擎（Aligned to Official Claude Clawd Pixel Grammar）
   * - 主宠栅格 PX = 3 (每格 3 CSS px), 离散动画节拍 TICK = 100ms
   * - 主体与腿爪耳尾零黑描边、零眼高光噪点、纯方块几何、暗部色 's'、1x2 竖瞳 'o'
   * - 动作道具采用同色系柔和中间调渲染
   */
  const PX = 3;
  const TICK = 100;
  const { max, min, round, abs, floor, random, sin, cos, PI } = Math;
  const clamp = (v, lo, hi) => max(lo, min(hi, v));
  const isFin = Number.isFinite;
  const isFn = (v) => typeof v === 'function';
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const nowMs = () => performance.now();

  const OFFICIAL_OPEN_REF = [
    '..############..',
    '..############..',
    '..##o######o##..',
    '..##o######o##..',
    '..############..',
    '################',
    '################',
    '..############..',
    '...#.#....#.#...',
    '...#.#....#.#...',
  ];

  const decodePal = (s, base) => {
    const o = base ? { ...base } : {};
    for (const p of s.split(';')) o[p[0]] = p[1] === 'r' ? p.slice(1) : '#' + p.slice(1);
    return o;
  };
  const SHARED_PROP_PALETTE = decodePal(
    'k9c958c;wfbf8f1;cecdfc6;ga8a194;B5b8fb9;bcfe3ee;rcc4f45;ye8b64a;hrgba(20, 20, 19, 0.20);d9a8e80;D6f8ca6;pef9aa6;n8b5e3c;l6a6158;e78716a;F9e3324;fc9642a;Ye0a23c;Vfff1dc;mrgba(120, 112, 104, 0.55);G7dff9b;trgba(125, 255, 155, 0.38);Nff6bd6;urgba(255, 107, 214, 0.38);Weffff3;Z232120;z756f69;A3d8bff;Ed6e8ff;C2753a8;irgba(80, 150, 255, 0.78);Irgba(80, 150, 255, 0.32);Lff3b30;Hffd6d2;xb3312a;jrgba(255, 80, 60, 0.78);Jrgba(255, 80, 60, 0.32);Pd87e64;Mded6cc;Rff3b4f;ac6d9f7;v788eac;K9b72f2;S3f7f5c'
  );
  const PALETTES = {};
  for (const row of (
    'clawd:1:#d97757;sbf684c;o141413;Od97757;qe8a88e;Qf1cbbb|' +
    'cat:1:#947fd6;s735eb5;o141413;ka89fc4;B6a8fd6;O947fd6;qb6a7e6;Qd9cff6|' +
    'dragon:1:#d7dfef;s95a1c2;o1e1936;Oc6cce6;qbfbde6;Qe2e1f7;Uedf1fc;Ta3a5d6;X818ab2|' +
    'whale:1:#4e6fff;s3450cf;o141413;O4e6fff;q86a2ff;Qc7d6ff;Ue5f0ff;Ta8cbff;X38bdf8|' +
    'cowboy:0:#d97757;sbf684c;o141413;H8b5e3c;Ra6744e;hrgba(20, 20, 19, 0.18)|' +
    'shades:0:#e0896b;sc16f53;o141413;G141413;g6d778a;wffffff;hrgba(20, 20, 19, 0.18)|' +
    'wizard:0:#8a74cf;s6a56aa;o141413;M5c4b9e;ye8b64a;bcfe3ee;hrgba(20, 20, 19, 0.18)'
  ).split('|')) {
    const [name, sh, spec] = row.split(':');
    PALETTES[name] = decodePal(spec, sh === '1' ? SHARED_PROP_PALETTE : null);
  }

  const RIM_PALS = Object.fromEntries(
    'default:164,208,255;155,114,203;37,99,235;124,58,237|warm:255,220,176;240,163,126;194,89,52;217,119,6|cobalt:148,228,255;66,133,244;29,78,216;2,132,199|iris:221,214,254;165,138,248;91,33,182;139,92,246|amber:253,230,138;242,184,75;180,83,9;245,158,11|mono:236,242,248;148,163,184;51,65,85;100,116,139'
      .split('|').map((s) => { const [k, v] = s.split(':'); return [k, v.split(';')]; })
  );
  const HABITAT_LIGHT_STYLE_ID = 'dsh-prism-mascot-habitat-light-css';
  const ROOT_MARKER = 'data-dsh-prism-mascot-root';
  const rootRefs = new WeakMap();
  const chromaSessionGates = new WeakMap();
  const acquireRoot = (root) => {
    let rec = rootRefs.get(root);
    if (!rec) { rec = { count: 0, marked: root.hasAttribute(ROOT_MARKER) }; rootRefs.set(root, rec); }
    rec.count += 1;
    root.setAttribute(ROOT_MARKER, '');
    return () => { if (--rec.count === 0) { if (!rec.marked) root.removeAttribute(ROOT_MARKER); rootRefs.delete(root); } };
  };
  const HABITAT_MODES = Object.freeze('lamp,lantern,candle,campfire,crystal,starjar,cactus,hourglass,coffee,books,vinyl'.split(','));
  const HABITAT_LIGHT_KIND = Object.freeze({ lamp: 'warm', lantern: 'warm', candle: 'warm', campfire: 'warm', crystal: 'prism', starjar: 'prism' });
  const HABITAT_POOLS = Object.freeze({
    night: HABITAT_MODES.slice(0, 6),
    morning: ['coffee', 'cactus', 'books'],
    afternoon: ['cactus', 'coffee', 'books', 'vinyl', 'crystal'],
    evening: ['lantern', 'lamp', 'starjar', 'candle', 'vinyl'],
  });
  const resolveHabitatModeForTime = (nowMsVal = Date.now(), seed = 0, scheduleUntil = 0) => {
    const t = isFin(nowMsVal) ? nowMsVal : Date.now();
    if (t < scheduleUntil) return 'hourglass';
    const h = new Date(t).getHours();
    const pool = h >= 21 || h < 6 ? HABITAT_POOLS.night : h < 11 ? HABITAT_POOLS.morning : h < 17 ? HABITAT_POOLS.afternoon : HABITAT_POOLS.evening;
    return pool[abs(floor(t / 864e5) * 7 + h + floor(Number(seed) || 0)) % pool.length];
  };
  const HABITAT_LIGHT_CSS = (() => {
    const R = '[' + ROOT_MARKER + ']', H = '.dsh-prism-habitat-prop', L = H + '[data-habitat-light]', W = H + '[data-habitat-light="warm"]', P = H + '[data-habitat-light="prism"]';
    const LT = R + '[data-ag-cs-theme="light"]', Z = R + ':is([data-ag-cs-perf-mode="performance"],[data-ag-cs-perf-mode="eco"],[data-ag-cs-motion="off"],[data-ag-cs-win-blur="1"],[data-ag-pp-open="1"])';
    const cv = (k, o = 0) => '--dsh-prism-mascot-hc0:' + RIM_PALS[k][o] + ';--dsh-prism-mascot-hc1:' + RIM_PALS[k][o + 1];
    const rg = (c, a) => 'rgba(var(--dsh-prism-mascot-hc' + c + '),' + (a === 0 ? '0' : 'var(--dsh-prism-mascot-' + a + ')') + ')';
    return (
      H + '{position:absolute;overflow:visible;pointer-events:none!important}' +
      L + '{--dsh-prism-mascot-ha0:.32;--dsh-prism-mascot-ha1:.15;--dsh-prism-mascot-ha2:.048;--dsh-prism-mascot-ga0:.26;--dsh-prism-mascot-ga1:.1;--dsh-prism-mascot-hd:4.8s}' +
      L + '::before,' + L + '::after{content:"";position:absolute;left:50%;pointer-events:none!important;z-index:-1;will-change:opacity;animation:dsh-prism-mascot-hab-breath var(--dsh-prism-mascot-hd) ease-in-out infinite}' +
      L + '::before{top:38%;width:48px;height:46px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle closest-side at 50% 50%,' + rg(0, 'ha0') + ' 0%,' + rg(0, 'ha1') + ' 34%,' + rg(1, 'ha2') + ' 62%,' + rg(1, 0) + ' 90%)}' +
      L + '::after{bottom:3px;width:58px;height:8px;transform:translateX(-50%);background:radial-gradient(ellipse closest-side at 50% 50%,' + rg(0, 'ga0') + ' 0%,' + rg(1, 'ga1') + ' 44%,' + rg(1, 0) + ' 82%)}' +
      W + '{' + cv('amber') + '}' + H + ':is([data-habitat-mode="candle"],[data-habitat-mode="campfire"]){--dsh-prism-mascot-hd:4.3s}' +
      P + '{' + cv('default') + ';--dsh-prism-mascot-hd:5.2s}' +
      'cobalt,iris,amber,mono'.split(',').map((k) => R + '[data-ag-cs-accent="' + k + '"] ' + P + '{' + cv(k) + '}' + LT + '[data-ag-cs-accent="' + k + '"] ' + P + '{' + cv(k, 2) + '}').join('') +
      R + ':is([data-ag-cs-palette="warm"],[data-ag-cs-palette="claude"]):not([data-ag-cs-accent="cobalt"],[data-ag-cs-accent="iris"],[data-ag-cs-accent="amber"],[data-ag-cs-accent="mono"]) ' + P + '{' + cv('warm') + '}' +
      LT + ' ' + L + '{--dsh-prism-mascot-ha0:.16;--dsh-prism-mascot-ha1:.065;--dsh-prism-mascot-ha2:.02;--dsh-prism-mascot-ga0:.12;--dsh-prism-mascot-ga1:.04}' + LT + ' ' + W + '{' + cv('amber', 2) + '}' + LT + ' ' + P + '{' + cv('default', 2) + '}' +
      '@keyframes dsh-prism-mascot-hab-breath{0%,100%{opacity:.78}50%{opacity:1}}' +
      Z + ' ' + L + '::before,' + Z + ' ' + L + '::after{animation:none!important;opacity:.86}' +
      '@media (prefers-reduced-motion:reduce){' + R + ':not([data-ag-cs-ignore-rm="1"]) ' + L + '::before,' + R + ':not([data-ag-cs-ignore-rm="1"]) ' + L + '::after{animation:none!important;opacity:.86}}'
    );
  })();
  const habStyleRefs = new Map();
  let habitatStyleSeq = 0;
  const rmStyleEl = (el) => { try { if (el) (isFn(el.remove) ? el.remove() : el.parentNode?.removeChild?.(el)); } catch {} };
  const ensureHabitatStyle = (host, tok) => {
    const d = host?.ownerDocument;
    if (!d || !isFn(d.createElement)) return null;
    let rec = habStyleRefs.get(host);
    if (!rec) { rec = { toks: new Set(), el: null }; habStyleRefs.set(host, rec); }
    if (tok) rec.toks.add(tok);
    try {
      if (rec.el?.parentNode === host) return rec.el;
      const st = d.createElement('style');
      st.id = HABITAT_LIGHT_STYLE_ID + '-' + (++habitatStyleSeq) + '-' + (G.crypto?.randomUUID?.() || random().toString(36).slice(2));
      st.setAttribute('data-dsh-prism-owned', 'mascot');
      st.textContent = HABITAT_LIGHT_CSS;
      host.appendChild(st);
      return (rec.el = st);
    } catch { return null; }
  };
  const releaseHabitatStyle = (host, tok) => {
    const rec = habStyleRefs.get(host);
    if (!rec) return;
    if (tok) rec.toks.delete(tok);
    if (rec.toks.size === 0) { rmStyleEl(rec.el); habStyleRefs.delete(host); }
  };
  const disposeHabitatStyle = (host) => {
    for (const [scope, rec] of habStyleRefs) {
      if (host && scope !== host) continue;
      rec.toks.clear();
      releaseHabitatStyle(scope, null);
    }
  };

  const F = (rows, ox = 0, oy = 0, extra = null) =>
    extra ? { rows, ox, oy, ...extra } : { rows, ox, oy };
  const rep = (s, n) => Array(n).fill(s);

  function mirrorFrame(fr, partW) {
    const w = max(...fr.rows.map((r) => r.length));
    const rows = fr.rows.map((r) => r.padEnd(w, '.').split('').reverse().join(''));
    return F(rows, partW - (fr.ox + w), fr.oy, fr.grounded ? { grounded: true } : null);
  }

  function recolorFrame(fr, map) {
    return {
      ...fr,
      rows: fr.rows.map((r) => r.replace(/./g, (ch) => map[ch] || ch)),
    };
  }

  const SPRITE_ATLAS_RAW =
    'c.shadow!w12=2,10,g:12h;w14=1,10,g:14h;w10=3,10,g:10h|c.body!stand=2,0:12#*8;tall=2,-1:12#*9;squash=1,2:.12s./14#*6;squash2=1,4:.12s./14#*4;flat=2,7:12s/12#*2;turnL=2,0:11#s*8;turnR=~turnL;leanR=2,0:.12#*4/12#.*4;leanL=~leanR;peek=2,2:12#*6|c.eyes!open=4,2:o6.o*2;openL=@open,3,2;openR=@open,5,2;half=4,3:o6.o;shut=3,3:oo6.oo;happy=3,2:.o6.o./o.o4.o.o;squint=4,2:o6.o/.o4.o./o6.o;wide=3,2:oo6.oo*2;peekOpen=@open,4,4;peekHalf=@half,4,5;flatEyes=4,8:oo4.oo;blink=3,3:ss6.ss;upL=@open,3,1;up=@open,4,1;upR=@open,5,1|c.mouth!small=6,5:.ss.;yawn=6,5:4s/.ss.|c.legs!stand=2,8:.#.#4.#.#.*2;crouch=2,9:.#.#4.#.#.;tuck=2,8:..#.#..#.#..*2;walkA=2,8:.#.s4.#.s./.#6.#3.;walkB=~walkA;dangle=2,8:.#.#4.#.#./.#.#8.*2;dangle2=~dangle;flailA=2,8:#3.#..#3.#/#10.#;flailB=2,8:..#.#..#.#../4.#..#4.;flailC=2,8:#..#4.#..#/3.#4.#..#|c.clawL!stub=0,5:##*2;front=0,5:ss*2;up=0,-2:##*2/#.;peekGrip=1,7:ss;flatLeft=@peekGrip,0,8;open=0,4:##/.#/##|c.clawR!stub=14,5:##*2;front=14,5:ss*2;up=14,-2:##*2/.#;low=14,8:3#*2;reach1=14,4:3.##/5#;write1=@front,13,6;write2=@front;peekGrip=13,7:ss;flatRight=@peekGrip,14,8;open=14,4:##/#./##;waveOut=14,-1:.##*2/#..|k.ears!stand=2,-1:#10.#/##8.##;nod=@stand,2,0;loaf=@stand,2,2;airplane=0,0:##12.##/3#10.3#;peek=@stand,2,1;flat=1,6:#12.#;twitchL=2,-1:11.#/##8.##;twitchR=~twitchL|k.body!stand=2,1:12#*7;loaf=1,4:.12s./14#*5;stretch=2,0:s11#/12#*2/.11#*2/..10#/12#*2;turnL=2,1:11#s*7;turnR=~turnL;leanR=2,1:.12#*4/12#.*3;leanL=~leanR|k.eyes!loafShut=3,6:oo6.oo;loafHalf=4,6:o6.o|k.paws!none=0,0:;groom1=12,4:ss*2;groom2=@groom1,12,3;cheer=0,2:#14.#*2;up=0,-1:##12.##*2;peekGrip=1,7:ss10.ss;write1=@groom1,13,5;write2=@groom1,14,6;upR=14,0:##*2|' +
    'k.tail!up=14,3:.s/.#*2/##;sway=14,3:.#*2/s#/#.;curl=14,4:##/.#/s#;loaf=14,6:.#*2/s#;puff=14,2:.#/##*2/s#/#.|' +
    'd.ears!stand=1,-1:.T12.T./..XT8.TX..;nod=@stand,1,0;loaf=@stand,1,0;airplane=1,-1:T14.T/.XT10.TX.;peek=@stand,1,1;flat=1,6:.T12.T.;twitchL=1,-1:.E12.T./..XT8.TX..;twitchR=~twitchL,1,-1|' +
    'd.body!stand=2,1:12#*4/3#6U3#/3#6q3#/3#6U3#;squash=1,2:.12s./14#*2/4#6U4#/4#6q4#/4#6U4#;loaf=@squash;stretch=2,0:s11#/12#*2/.11#*2/..3#6U#/3#6q3#/3#6U3#;flat=2,7:12s/12#/3#6U3#;turnL=2,1:11#s*4/##6U3#s/##6q3#s/##6U3#s;turnR=~turnL;leanR=2,1:.12#*4/3#6U3#./3#6q3#./3#6U3#.;leanL=~leanR;peek=2,2:12#*4/3#6U3#/3#6q3#|' +
    'd.legs!stand=2,8:.##6.##.*2;crouch=2,9:.##6.##.;tuck=2,8:..##4.##..*2;walkA=2,8:.##6.ss./.##9.;walkB=~walkA;dangle=2,8:.##6.##./.##9.*2;dangle2=~dangle;flailA=2,8:##8.##*2;flailB=2,8:..##4.##../3.##..##3.;flailC=2,8:##..##4.##/3.##4.##.|' +
    'd.paws!none=0,2:X14.X/Xq12.qX/.X12.X.;cheer=0,0:X14.X/Xq12.qX/.XX10.XX.;up=-1,1:XX14.XX/Xqq12.qqX/.XX12.XX.;upR=0,0:14.XX/13.qX/13.X.;groom1=0,2:X14.X/Xq11.ss/.X11.ss;groom2=@groom1,0,1;write1=0,3:X14./Xq11.ss/.X11.ss;write2=0,3:X14./Xq12.ss/.X12.ss;peekGrip=1,7:ss10.ss;tuck=1,4:X12.X*2|' +
    'd.tail!up=14,4:3.T/..XT/.##./##s.;sway=14,5:3.T/.##T/##s.;curl=14,6:.##T/##s.;loaf=@curl;puff=14,3:3.T/..#T/.##./##s.|' +
    'w.body!stand=2,1:.10#./12#*4/##8U##/#10U#/.#8U#./..8T..;squash=1,3:..10s../.12#./14#*2/##10U##/.#10U#./..10T..;loaf=2,4:.10s./12#*2/##8U##/#10U#/.10T.;stretch=2,0:.s9#./12#*4/##8U##/#10U#/.#8U#./..8T..;flat=2,7:.10s./12#/#10U#;turnL=2,1:.9#s./11#s*4/#8U##s/10U#s/.8U#s./..8T..;turnR=~turnL;leanR=2,1:..10#/.12#*4/.##8U##/#10U#./.#8U#../..8T..;leanL=1,1:.10#../12#.*4/##8U##./.#10U#/..#8U#./..8T..;peek=2,2:.10#./12#*4/##8T##|' +
    'w.paws!none=0,6:.s/ss;flap=0,5:ss/.s;cheer=0,4:ss12.ss/.s12.s.;up=@cheer,0,2;upR=14,4:ss/.s;groom1=0,5:.s11.ss/ss11.ss;groom2=@groom1,0,4;write1=@groom1,0,5;write2=0,6:.s12.ss/ss12.ss;peekGrip=1,7:ss10.ss;tuck=1,7:s|' +
    'w.tail!up=13,1:..#..#/..4#/3.##./..3#./.3#../##s3.;sway=13,2:3.#..#/..4#./..3#../.3#3./##s4.;curl=13,3:..#.#./..3#./.3#../##s3.;loaf=13,5:..#.#./.3#../##s3.;puff=13,0:..#..#/..4#/..3#./.3#../3#3./##s3.|' +
    'p!dragonFlame0=14,4:.f./YVf/.f.;dragonFlame1=14,3:..fF./.YVfF/VYYfF/.fF..;dragonFlame2=14,3:3.fF./.fYVfF/VYYfF./..fF..;whaleSpout0=5,-3:.B..B./..AA../..BA../..AA..;whaleSpout1=4,-5:.B4.B./B.A..A.B/..AB.BA./3.AA3./3.BA3./3.AA3.;whaleSpout2=3,-5:..B4.B../.A6.A./B3.BB3.B/4.AA4./.B..BA..B./4.AA4.;quill1=15,3:..B/.B./k..;quill2=@quill1,16,4;sheet=12,8:6c/ckk3c/6g;mug=13,4:..4D/3DbwD/D.DbbD/3DbbD/..4D;cloth1=13,2:cw../w3c/.cwc/..c.;cloth2=14,3:..cw/3cw/.cwc/..c.;bowl=12,7:5w/DBwBD/.3D.;bowlEmpty=12,8:D3gD/.3D.;chop1=12,4:3.n/..n./.n../n3.;chop2=12,3:3.n/..n./.n../w3.;fishDish=11,7:.PPsPP./7D/.5D.;fishBone=11,7:.M.M.M./7D/.5D.;envS=12,5:6d/ddwwdd/dwddwd/d4wd/6d;envSOpen=12,4:..dd../.dwwd./6d/d4wd*2/6d;letter=14,1:7d/d5cd/d3gccd/d5cd/d4gcd/d5cd/dggccrd/7d;seed=15,8,g:On/nO;p1=16,7,g:O/l*2;p2=16,6,g:O/l*3;p3=14,5,g:..O../..l../O.l.O/.3l./..l..;p4=14,3,g:..O../O.l.O/.3l./O.l.O/.3l./..l..*2;d1=13,0,g:3.O3./O5.O/.O3.O./7./O5.O/7.*2/3.O3.;d2=13,-2,g:.q3.q./3.q3./q5.q/7./.q3.q./7./3.q3.;wilt1=14,3,g:..q../q.l.q/.3l./q.l.q/.3l./..l..*2;wilt2=14,4,g:q4./.q.q./..ll./.q.l./..ll./..l..;wilt3=15,6,g:Q.Q/.l./Ql./.l.;bfUp=13,-4:B3.B/BB.BB/.BkB./..k..;bfDn=13,-4:5.*2/BBkBB/.BkB.;bfLeftUp=@bfUp,1,-5;bfLeftDn=@bfDn,1,-5;bfRest=7,-3:..B../.BB../..k..;stickUp=14,-9:WW/GG*6;stickLT=9,-9:5.tt/WG3.tt/.GG..tt/..GG.tt/3.GGtt/4.GGt/5.GG;stickRT=~stickLT,14,-9;sirenDim=5,-4:..LL../.4x.*2/6l;sirenL=5,-4:..Lx../.HLxx./.LLxx./6l;sirenF=5,-4:..HH../.LHHL./.4L./6l;sirenR=~sirenL;beamL=-1,-7:J5./.j4./..j3./6./J3j../6./.Jjj..;beamF=4,-7:J..JJ..J/.j.jj.j.;micStand=1,4,g:6.ZZ6./6.Zz6./6.ZZ6./6.Z7.*2/5.4Z5.;micSink1=1,6,g:6.ZZ6./6.Zz6./6.ZZ6./5.4Z5.;micSink2=1,8,g:6.ZZ6./5.4Z5.;smoke=6,-4:.m./mm./.mm/.m.;iceCrystal=5,-6:..av../.aavv./3a3v/.aavv./..av..;iceCrystalHi=@iceCrystal,5,-7;laser0=16,7,g:.p./pRp/.p.;laser1=18,8,g:.R./RpR;laser2=15,8,g:pRp/.R.;blueprint=12,2:7B/B4EBB/BE3BEB/B4EBB/BE3BEB/7B;headband=1,1:.12L.L/..10H..L;goalFlame0=4,-7,g:3.Y3./..fYf../.FfYfF./FfYVYfF;goalFlame1=4,-7,g:..Y4./.fYf..Y/FfYVYf./.FfYfF.;goggles=3,0:gAAg..gAAg/gEAg..gEAg;iceCrystalSpin=6,-7:.av./aavv*2/.av.;flag0=14,-6:l4A./lAAyA./l4A./l5.*4;flag1=14,-6:l..3A/lAAyAA/l3A../l5.*4;shadesProp=3,2:4Z..4Z/ZEZZ..ZEZZ;surfboard=1,8,g:..10A../.A10EA.;waveSplash0=-3,6,g:..E./E.A./.AA.;waveSplash1=-3,6,g:E3./.EA./AA..;cloudBig=12,2:..3w../.w3Ew./5wbw/.5b.;cloudMid=13,3:.3w./wEEbw/.3b.;cubeGlow=13,3:.y.y./A3EA/AEyEA/5A;hourglass0=13,1:5n/.byb./..y../.b.b./5n;hourglass1=13,1:5n/.b.b./..y../.byb./5n;pocketWatch=12,4:..y../.ywy./ywnwy/.3y.;micHand=13,2:.ZZ./ZwZZ/.gg./..g.*2;spotlight=5,-9:..VV../.VyyV./V.yy.V;book0=12,4:5B/B3wB/BwgwB/B3wB/5B;book1=12,4:BB.BB/BwBwB/BwgwB/BwBwB/BB.BB;bulbOff=5,-8:..gg../.g..g.*2/..cc..;bulbOn=5,-9:y.yy.y/.yVVy./y4Vy/..yy../..cc..;hotCup0=12,3:.m..m./m..m../5D./D3nDD/D3nD./.3D..;hotCup1=12,3:m..m../.m..m./5D./D3nDD/D3nD./.3D..;donut0=12,4:.3p./pywpp/pp.pn/5n/.3n.;donut1=12,4:.pp../pyw../pp.pn/5n/.3n.;habCactus=0,0,g:3.P3./..lGl../l.lGl../lGlGl.l/..lGlGl/.5n./..3n..;habLamp=0,0,g:3.yy3./..lYYl../.lYVVYl./.l4Vl./..yVVy../3.zy3./3.z4./..zzy3./.l4zl.;habLantern=0,0,g:3.kk3./..k..k../..4y../.l.VV.l./.lbVVbl./.lbYYbl./.l.ff.l./..4y../.nyYYyn./.6n.;habCandle=0,0,g:3.V4./..YV4./..fVf3./..3w3./..wcc3./..wcw3./..wcc.yy/.5y.y/..nyyn..;habCampfire=0,0,g:5.V../3.Y4./..fVY3./.fYVVf../.FfVYFf./.nnFFnn./z6ez/.z4lz.;habCrystal=0,0,g:4.E3./3.EAK../.E.EAK../.AKAAK.E/.AKCAKAK/.CKCCKKC/.z3ZKKz/3Zz4Z/.6Z.;habStarjar=0,0,g:3.nn3./..bnnb../.bEIIEb./.bIVVIb./.bIAEKb./.b.EV.b./.bIiiIb./.bbEEbb./..4b..;habHourglass=0,0,g:.5n./.nbybn./..byb../3.y3./..byb../.nbybn./.5n.;habCoffee=0,0,g:..m.m3./3.m.m../..m.m3./.w3nw../.wccwcww/.wccwc.w/.wccwcww/.g4wg.;habBooks=0,0,g:..rryrr./..r3wr./.BBy4B/.B4wB./4SyySS/S6cS/8S;habVinyl=0,0,g:6.kk/..4Zk./.ZZrrZk./.ZZyZZg./.6Z./8n/3nkkyyn|s!heart=5,-7:.r.r./5r/.3r./..r..;spark=5,-8:..y..*2/5y/..y..*2;z1=10,-6:4k/..k./.k../4k;z2=12,-9:3k/.k./3k;vein=5,-7:.r.r./rr.rr/5./rr.rr/.r.r.;bang=6,-8:.r.*3/3./.r.;q=5,-9:.3k./k3.k/3.k./..k../5./..k..;note=5,-8:..kk./..k.k/..k../3k../kk3.;sweat=13,-4:.B./BbB*2/.B.;tilde=5,-7:.k3./k.k.k/3.k.;dozeZ0=@z2,12,-3;dozeZ1=@z1,13,-7;dozeZ2=14,-12:5k/3.k./..k../.k3./5k;fireSpark0=5,-8:..Y../f3.V/..f..;fireSpark1=5,-9:.V..f/..Y../f4.;fireSpark2=5,-8:f..Y./4.V/.f3.;sleepBubble0=12,4:.b./bEb/.b.;sleepBubble1=12,3:.bb./bEwb/bEEb/.bb.|m!cowboy=0,-2:5.6H5./3.10H3./..12R../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.;shades=0,0:..12#../..4Gg##g4G../..12G../16#/..12#../3.#.#4.#.#3.;wizard=0,-3:7.MM7./6.MyMM6./5.6M5./..12M../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.|ma.cowboy!trick=0,-2:4.6H6./..10H4./.12R3./..12#../..##o6#o##../16#/..12#../..#..#4.#..#..|ma.shades!trick=0,0:..12#../..GwGGw##GwGGw../..12G../16#/..12#../3.#.#4.#.#3.|ma.wizard!trick=0,-3:5.y10./4.yMyMM7./5.6M5./..12M../..12#../..##o6#o##../16#/..12#y./3.#.#4.#.#.y.';

  function decodeSpriteAtlas(raw) {
    const out = { c: {}, k: {}, d: {}, w: {}, p: {}, s: {}, m: {}, ma: {} };
    for (const sec of raw.split('|')) {
      const bi = sec.indexOf('!');
      const pk = sec.slice(0, bi).split('.');
      const grp = {};
      for (const item of sec.slice(bi + 1).split(';')) {
        const eq = item.indexOf('=');
        const name = item.slice(0, eq);
        const rhs = item.slice(eq + 1);
        const c0 = rhs[0];
        if (c0 === '@' || c0 === '~') {
          const [ref, ox, oy] = rhs.slice(1).split(',');
          const src = c0 === '~' ? mirrorFrame(grp[ref], 16) : grp[ref];
          grp[name] = ox !== undefined ? { ...src, ox: +ox, oy: +oy } : c0 === '~' ? src : { ...src };
          continue;
        }
        const co = rhs.indexOf(':');
        const [ox, oy, fl] = rhs.slice(0, co).split(',');
        const body = rhs.slice(co + 1);
        const rows = [];
        if (body) {
          for (const seg of body.split('/')) {
            const st = seg.indexOf('*');
            const rRaw = st >= 0 ? seg.slice(0, st) : seg;
            const n = st >= 0 ? +seg.slice(st + 1) : 1;
            const row = rRaw.replace(/(\d+)(.)/g, (_, cnt, ch) => ch.repeat(+cnt));
            for (let i = 0; i < n; i++) rows.push(row);
          }
        }
        grp[name] = fl === 'g' ? { ox: +ox, oy: +oy, grounded: true, rows } : { ox: +ox, oy: +oy, rows };
      }
      if (pk.length === 1) out[pk[0]] = grp;
      else out[pk[0]][pk[1]] = grp;
    }
    return out;
  }

  const _A = decodeSpriteAtlas(SPRITE_ATLAS_RAW);
  const CLAWD_PARTS = _A.c;
  const CAT_PARTS = { shadow: CLAWD_PARTS.shadow, ..._A.k, mouth: CLAWD_PARTS.mouth, legs: CLAWD_PARTS.legs };
  CAT_PARTS.body.squash = CLAWD_PARTS.body.squash;
  CAT_PARTS.body.flat = CLAWD_PARTS.body.flat;
  CAT_PARTS.body.peek = CLAWD_PARTS.body.peek;
  for (const [ek, ef] of Object.entries(CLAWD_PARTS.eyes)) {
    if (ek === 'peekHalf') continue;
    CAT_PARTS.eyes[ek] = ek === 'peekOpen' || ek === 'flatEyes' ? ef : { ...ef, oy: ef.oy + 1 };
  }
  const DRAGON_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.d,
    eyes: CAT_PARTS.eyes,
    mouth: CLAWD_PARTS.mouth,
  };
  const WHALE_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.w,
    ears: {},
    legs: {},
    eyes: {
      ...CAT_PARTS.eyes,
      loafShut: { ...CAT_PARTS.eyes.loafShut, oy: 5 },
      loafHalf: { ...CAT_PARTS.eyes.loafHalf, oy: 5 },
    },
    mouth: CLAWD_PARTS.mouth,
  };
  const PROPS = _A.p;
  const SYMS = _A.s;
  const MINI_SPRITES = _A.m;
  const MINI_ANIM_FRAMES = _A.ma;
  for (const id of ['cowboy', 'shades', 'wizard']) {
    const b = MINI_SPRITES[id];
    MINI_ANIM_FRAMES[id].walkB = { ox: b.ox, oy: b.oy, rows: [...b.rows.slice(0, -1), '..s#.#....#.#s..'] };
  }

  ['stickUp', 'stickLT', 'stickRT'].forEach((k) => {
    PROPS[k + 'M'] = recolorFrame(mirrorFrame(PROPS[k], 16), { G: 'N', t: 'u' });
  });
  PROPS.beamR = mirrorFrame(PROPS.beamL, 16);
  ['sirenDim', 'sirenL', 'sirenF', 'sirenR', 'beamL', 'beamR', 'beamF'].forEach((k) => {
    PROPS[k + 'B'] = recolorFrame(PROPS[k], { L: 'A', H: 'E', x: 'C', j: 'i', J: 'I' });
  });

  (() => {
    const sil = new Set();
    for (let y = 0; y <= 7; y++) for (let x = 2; x <= 13; x++) sil.add(`${x},${y}`);
    for (let y = 5; y <= 6; y++) [0, 1, 14, 15].forEach((x) => sil.add(`${x},${y}`));
    for (let y = 8; y <= 9; y++) [3, 5, 10, 12].forEach((x) => sil.add(`${x},${y}`));
    const glow = (x, y) =>
      y <= 9 && !sil.has(`${x},${y}`) && [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => sil.has(`${x + dx},${y + dy}`)));
    const X0 = -3;
    const W = 22;
    const TONGUES = [
      [[-1, 15, 3, 3, 1], [3, 2, 3, 3, 0], [7, 10, 2, 3, -1.5], [11, 4, 3, 3, 0], [16, 14, 3, 3, -0.5]],
      [[-1, 14, 3, 3, 1.5], [3, 3, 3, 3, 0], [7, 11, 3, 2, -2], [11, 3, 3, 3, 0], [16, 15, 3, 3, -1]],
    ];
    const base = (x) => (x >= 2 && x <= 13 ? 0 : x >= 0 && x <= 15 ? 5 : 8);
    const mk = (k, f) => {
      const tips = TONGUES[f % 2].map(([cx, h, sl, sr, lean], i) => {
        const by = base(cx);
        return { cx, by, ty: by - round(h * k), sl, sr, h, sw: lean + 2.4 * sin((f * PI) / 2 + i * 1.3) };
      });
      const heat = (x, y) =>
        max(-1, ...tips.map(({ cx, by, ty, sl, sr, sw }) => {
          const rel = max(0, min(1, (by - y) / max(1, by - ty)));
          const c = cx + sw * rel * rel;
          return y - ty - (x < c ? sl : sr) * abs(x - c);
        }));
      const embers = new Set();
      tips.forEach(({ cx, ty, h, sw }, i) => {
        if (i % 3 === f % 3 && h * k >= 4) embers.add(`${round(cx + sw + (i % 2 ? 1 : -1))},${ty - 2}`);
      });
      let y0 = 0;
      for (let y = -16; y <= 9; y++) for (let i = 0; i < W; i++) if (heat(X0 + i, y) >= 0 || embers.has(`${X0 + i},${y}`)) y0 = min(y0, y);
      const cells = [];
      for (let y = y0 - 1; y <= 9; y++) {
        cells.push(Array.from({ length: W }, (_, i) => {
          const x = X0 + i;
          if (sil.has(`${x},${y}`)) return '.';
          if (glow(x, y)) return 'V';
          if (embers.has(`${x},${y}`)) return 'f';
          const e = heat(x, y);
          return e < 0 ? '.' : e < 1 ? 'F' : e < 4 ? 'f' : 'Y';
        }).join(''));
      }
      return F(cells, X0, y0 - 1, { grounded: true });
    };
    [[1, 0.35], [2, 0.7], [3, 1.05]].forEach(([lv, k]) => {
      for (let f = 0; f < 4; f++) PROPS['fire' + lv + f] = mk(k, f);
    });
  })();

  const RIGID_LAYERS = new WeakSet();
  const SYM_LAYERS = new WeakSet();
  Object.values(PROPS).forEach((l) => RIGID_LAYERS.add(l));
  Object.values(SYMS).forEach((l) => {
    RIGID_LAYERS.add(l);
    SYM_LAYERS.add(l);
  });

  const SHIFT_CACHE = new WeakMap();
  function shiftFrame(fr, dx, dy) {
    if (!fr || (!dx && !dy)) return fr;
    let bucket = SHIFT_CACHE.get(fr);
    if (!bucket) {
      bucket = new Map();
      SHIFT_CACHE.set(fr, bucket);
    }
    const key = dx + ',' + dy;
    let out = bucket.get(key);
    if (!out) {
      out = { ...fr, ox: fr.ox + dx, oy: fr.oy + dy };
      bucket.set(key, out);
      if (RIGID_LAYERS.has(fr)) RIGID_LAYERS.add(out);
      if (SYM_LAYERS.has(fr)) SYM_LAYERS.add(out);
    }
    return out;
  }

  function resolveClawdStandGrid() {
    const grid = Array.from({ length: 10 }, () => Array(16).fill('.'));
    const paint = (part) => {
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch !== '.' && ch !== ' ') {
            const x = part.ox + rx;
            const y = part.oy + ry;
            if (y >= 0 && y < 10 && x >= 0 && x < 16) grid[y][x] = ch;
          }
        }
      });
    };
    paint(CLAWD_PARTS.legs.stand);
    paint(CLAWD_PARTS.body.stand);
    paint(CLAWD_PARTS.eyes.open);
    paint(CLAWD_PARTS.clawL.stub);
    paint(CLAWD_PARTS.clawR.stub);
    return grid.map((r) => r.join(''));
  }

  function drawLayerSet(ctx, oxGrid, oyGrid, pxSize, palette, layers, colorResolver = null) {
    let lf = '';
    for (const part of layers) {
      if (!part || !part.rows || !part.rows.length) continue;
      for (let ry = 0; ry < part.rows.length; ry++) {
        const row = part.rows[ry], py = (oyGrid + part.oy + ry) * pxSize, gy = part.oy + ry;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          const gx = part.ox + rx;
          const color = colorResolver ? colorResolver(ch, gx, gy, palette) : palette[ch];
          if (!color) continue;
          let r = 1;
          while (rx + r < row.length) {
            const nc = row[rx + r];
            if (nc === '.' || nc === ' ') break;
            if ((colorResolver ? colorResolver(nc, gx + r, gy, palette) : palette[nc]) !== color) break;
            r++;
          }
          if (color !== lf) ctx.fillStyle = lf = color;
          ctx.fillRect((oxGrid + gx) * pxSize, py, pxSize * r, pxSize);
          rx += r - 1;
        }
      }
    }
  }

  function compositeGrid(layers) {
    const scan = (fn) => {
      for (const part of layers) {
        if (!part?.rows) continue;
        part.rows.forEach((row, ry) => {
          for (let rx = 0; rx < row.length; rx++) {
            const ch = row[rx];
            if (ch !== '.' && ch !== ' ') fn(part.ox + rx, part.oy + ry, ch);
          }
        });
      }
    };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    scan((x, y) => { minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y); });
    if (minX === Infinity) return null;
    const W = maxX - minX + 1, H = maxY - minY + 1, g = Array.from({ length: H }, () => Array(W).fill('.'));
    scan((x, y, ch) => { g[y - minY][x - minX] = ch; });
    return { g, minX, minY, W, H };
  }

  function pickSeams(lines, count, remove, protectTail) {
    const n = lines.length;
    if (!count || n < 3) return new Set();
    const center = (n - 1) / 2;
    const cand = [];
    for (let i = 0; i < n; i++) {
      const line = lines[i];
      const blank = !/[^.]/.test(line);
      const pure = !blank && /^[#.]+$/.test(line);
      const same = (i > 0 && lines[i - 1] === line) || (i < n - 1 && lines[i + 1] === line);
      let score = abs(i - center) + (pure ? 0 : same ? 2 : 20);
      if (blank) score += 40;
      if (protectTail && i >= n - protectTail) score += 30;
      if (i === 0 || i === n - 1) score += 8;
      cand.push({ i, score, pure });
    }
    cand.sort((a, b) => a.score - b.score || a.i - b.i);
    const chosen = new Set();
    const limit = min(count, n - 2);
    for (const c of cand) {
      if (chosen.size >= limit) break;
      if (remove && !c.pure) {
        const ok = (j) => j >= 0 && j < n && !chosen.has(j) && lines[j] === lines[c.i];
        if (!ok(c.i - 1) && !ok(c.i + 1)) continue;
      }
      chosen.add(c.i);
    }
    for (const c of cand) {
      if (chosen.size >= limit) break;
      chosen.add(c.i);
    }
    return chosen;
  }

  function buildSeamMap(n, removeSet, dupSet) {
    const map = [];
    for (let i = 0; i < n; i++) {
      if (removeSet.has(i)) continue;
      map.push(i);
      if (dupSet.has(i)) map.push(i);
    }
    return map;
  }

  /**
   * 对弹性部件做整数格挤压，返回 { layer, shiftX(x), shiftY(y) }。
   * sqW / sqH 为整数格增量（正=拉宽/拉高，负=压窄/压扁）。
   */
  function squashLayersToGrid(layers, sqW, sqH) {
    const comp = compositeGrid(layers);
    if (!comp) return null;
    const { g, minX, minY, W, H } = comp;
    const rowsStr = g.map((r) => r.join(''));
    const colsStr = Array.from({ length: W }, (_, x) => g.map((r) => r[x]).join(''));
    const dw = max(-(W - 2), round(sqW || 0));
    const dh = max(-(H - 2), round(sqH || 0));
    const colPick = pickSeams(colsStr, abs(dw), dw < 0, 0);
    const rowPick = pickSeams(rowsStr, abs(dh), dh < 0, 2);
    const colMap = buildSeamMap(W, dw < 0 ? colPick : new Set(), dw > 0 ? colPick : new Set());
    const rowMap = buildSeamMap(H, dh < 0 ? rowPick : new Set(), dh > 0 ? rowPick : new Set());
    const newW = colMap.length;
    const newH = rowMap.length;
    const left = minX + round((W - newW) / 2); // 水平中心锚定
    const top = minY + (H - newH); // 底边锚定
    const rows = rowMap.map((ry) => colMap.map((cx) => g[ry][cx]).join(''));
    const targetOf = (map, src, n) => {
      for (let s = src; s < n; s++) {
        const t = map.indexOf(s);
        if (t >= 0) return t;
      }
      return map.length;
    };
    const shiftY = (y) => {
      if (y > minY + H - 1) return 0;
      const src = max(0, y - minY);
      return top + targetOf(rowMap, src, H) - (minY + src);
    };
    const shiftX = (x) => {
      const src = clamp(x - minX, 0, W - 1);
      return left + targetOf(colMap, src, W) - (minX + src);
    };
    return { layer: { rows, ox: left, oy: top }, shiftX, shiftY };
  }

  const DOZE_TICK = 400;
  const LAYER_SIG_MAP = new WeakMap();

  function computeLayersFrameIdx(layers) {
    let key = '';
    for (let i = 0; i < layers.length; i++) {
      const l = layers[i];
      if (!l) continue;
      let sig = LAYER_SIG_MAP.get(l);
      if (sig === undefined) {
        sig = Array.isArray(l.rows)
          ? `${l.ox || 0},${l.oy || 0},${l.grounded ? 1 : 0}:${l.rows.join('/')}`
          : String(i);
        LAYER_SIG_MAP.set(l, sig);
      }
      key += (key ? '|' : '') + sig;
    }
    return key;
  }

  function renderPixelLayers(canvas, dpr, oxGrid, oyGrid, pxSize, palette, layers, options = {}) {
    const ctx = options.ctx || canvas._ctx || (canvas._ctx = canvas.getContext('2d'));
    if (!ctx) return;
    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.imageSmoothingEnabled = false;

    const mirror = !!options.mirror;
    const tyPx = round(Number(options.tyPx || 0) / pxSize) * pxSize;
    const rotDeg = Number(options.rotDeg || 0);
    const clipBottomY = options.clipBottomY;
    const sqW =
      options.sqW !== undefined ? round(options.sqW) : round(16 * (Number(options.sxScale || 1) - 1));
    const sqH =
      options.sqH !== undefined ? round(options.sqH) : round(10 * (Number(options.syScale || 1) - 1));

    const anchorX = (oxGrid + 8) * pxSize;
    const anchorY = (oyGrid + 10) * pxSize;

    const groundedLayers = [];
    const bodyLayers = [];
    const rigidLayers = [];
    for (const layer of layers) {
      if (!layer) continue;
      if (layer.grounded) groundedLayers.push(layer);
      else if (RIGID_LAYERS.has(layer)) rigidLayers.push(layer);
      else bodyLayers.push(layer);
    }

    let elasticLayers;
    if ((sqW || sqH) && bodyLayers.length) {
      const sq = squashLayersToGrid(bodyLayers, sqW, sqH);
      if (sq) {
        elasticLayers = [sq.layer];
        for (const r of rigidLayers) {
          const w = max(1, ...r.rows.map((row) => row.length));
          const dx = round((sq.shiftX(r.ox) + sq.shiftX(r.ox + w - 1)) / 2);
          const dy = sq.shiftY(r.oy + r.rows.length - 1);
          elasticLayers.push(shiftFrame(r, dx, dy));
        }
      }
    }
    if (!elasticLayers) elasticLayers = [...bodyLayers, ...rigidLayers];

    ctx.save();
    if (typeof clipBottomY === 'number' && isFn(ctx.clip)) {
      ctx.beginPath();
      if (isFn(ctx.rect)) ctx.rect(0, 0, cssW, clipBottomY);
      else { ctx.moveTo(0, 0); ctx.lineTo(cssW, 0); ctx.lineTo(cssW, clipBottomY); ctx.lineTo(0, clipBottomY); ctx.closePath(); }
      ctx.clip();
    }
    if (groundedLayers.length) {
      ctx.save();
      if (mirror) { ctx.translate(anchorX, 0); ctx.scale(-1, 1); ctx.translate(-anchorX, 0); }
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, palette, groundedLayers);
      ctx.restore();
    }
    const paintElastic = (c2) => {
      c2.save(); c2.translate(0, tyPx);
      if (mirror) {
        const flipSet = [], symSet = [];
        for (const l of elasticLayers) (SYM_LAYERS.has(l) ? symSet : flipSet).push(l);
        c2.save(); c2.translate(anchorX, 0); c2.scale(-1, 1); c2.translate(-anchorX, 0);
        drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, flipSet, options.colorResolver || null);
        if (isFn(options.overlayPainter)) options.overlayPainter(c2, oxGrid, oyGrid, pxSize);
        c2.restore();
        if (symSet.length) {
          const placed = symSet.map((s) => ({ ...s, ox: 16 - (s.ox + max(1, ...s.rows.map((r) => r.length))) }));
          drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, placed, options.colorResolver || null);
        }
      } else {
        drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, elasticLayers, options.colorResolver || null);
        if (isFn(options.overlayPainter)) options.overlayPainter(c2, oxGrid, oyGrid, pxSize);
      }
      if (isFn(options.rimPainter)) options.rimPainter(c2, cssW, oxGrid, oyGrid, pxSize);
      c2.restore();
    };
    if (!rotDeg) {
      paintElastic(ctx);
    } else {
      const rotC = (c2) => { c2.translate(anchorX, anchorY); c2.rotate((rotDeg * PI) / 180); c2.translate(-anchorX, -anchorY); };
      let off = canvas.__dshPrismRotOff;
      const docRef = canvas.ownerDocument;
      if (!off && docRef && isFn(docRef.createElement)) off = canvas.__dshPrismRotOff = docRef.createElement('canvas');
      const offCtx = off ? off._ctx || (off._ctx = off.getContext('2d')) : null;
      if (!offCtx) {
        rotC(ctx); paintElastic(ctx);
      } else {
        if (off.width !== canvas.width || off.height !== canvas.height) { off.width = canvas.width; off.height = canvas.height; }
        offCtx.setTransform(dpr, 0, 0, dpr, 0, 0); offCtx.clearRect(0, 0, cssW, cssH); offCtx.imageSmoothingEnabled = false;
        paintElastic(offCtx);
        ctx.imageSmoothingEnabled = false;
        rotC(ctx);
        ctx.drawImage(off, 0, 0, cssW, cssH);
      }
    }
    ctx.restore();
  }

  const BLINKABLE_POSES = new Set(['idle', 'walk', 'lookNod', 'readAlong', 'gaze']);
  const SLOW_TAIL_POSES = new Set(['idle', 'lookNod', 'readAlong', 'gaze']);
  const CRYSTAL_HIDE_POSES = new Set([
    'siren', 'onFire', 'cheerSticks', 'peek', 'flat', 'rickroll', 'carry', 'whaleSpout',
    'slashGoal', 'slashBoost', 'slashSchedule', 'slashGrill', 'slashLearnBulb',
  ]);
  const CRYSTAL_OK_SYMS = new Set([SYMS.sweat, SYMS.z1, SYMS.z2, SYMS.dozeZ0, SYMS.dozeZ1, SYMS.dozeZ2, SYMS.sleepBubble0, SYMS.sleepBubble1]);
  const YAWN_STRETCH_SPLIT = 10;

  const PLANT_STAGES_C = [[5, 'seed'], [9, 'p1'], [13, 'p2'], [17, 'p3'], [23, 'p4'], [27, 'wilt1'], [31, 'wilt2']];
  const PLANT_STAGES_K = [[5, 'seed'], [9, 'p1'], [13, 'p2'], [17, 'p3'], [23, 'p4']];
  const pickStage = (t, v, fb) => { for (const [lim, k] of t) if (v < lim) return k; return fb; };

  const POSE_DSL_RAW =
    'flat:sh=w14,b=flat,e=flatEyes,l=~,C:L=flatLeft,C:R=flatRight,K:a=flat,K:w=~,K:t=curl|' +
    'dangle:sh=~,e=wide,l=dangle/flailA/dangle2/flailB~4,C:b=turnL/turnR~f,C:L=up,C:R=up,K:a=airplane,K:t=puff|' +
    'write:l=crouch,z=1,1=sheet,2=quill1/quill2~f,C:b=stand/turnR~f,C:R=write1/write2~f,K:a=stand/nod~f,K:w=write1/write2~f,K:t=sway/curl~f|' +
    'happy:e=happy,C:b=squash/stand~f,C:l=crouch/stand~f,C:L=up,C:R=up,K:a=nod/stand~f,K:w=cheer,K:t=up/puff~f|' +
    'pet:e=happy,C:b=squash/stand~f,C:l=crouch/stand~f,C:L=up,C:R=up,K:a=nod/stand~f,K:w=cheer,K:t=up/puff~f|' +
    'jiggle:l=flailA/flailB/flailC~3,e=happy,C:L=up,C:R=up,K:a=stand,K:t=puff|' +
    'peek:z=1,N:l=crouch,e=open/open/open/half~4,C:L=front,C:R=front,K:t=curl,W:e=peekOpen/peekOpen/peekOpen/loafHalf~4,W:w=tuck,W:t=loaf|' +
    'angry:b=squash/stand~f,l=walkA/walkB~f,C:e=squint,K:a=airplane,K:e=wide,K:t=puff|' +
    'groom:K:a=nod,K:e=shut,K:w=groom1/groom2~f|' +
    'tilt:b=turnL,e=half,K:a=nod,K:t=curl|' +
    'wow:e=wide,C:b=tall,C:L=up,C:R=up,K:a=stand,K:w=up,K:t=puff|' +
    'sulk:b=turnL,e=squint/shut~c,l=tuck,y=vein,C:L=front,C:R=front,K:a=airplane,K:t=curl|' +
    'polish:b=turnR,e=open/open/happy/open~4,1=mug,2=cloth1/cloth2~c,C:R=front,K:a=stand|' +
    'chaseDot:S:a=airplane,S:b=squash/stretch~c,S:e=wide,S:l=walkA/stand~c,S:t=puff,S:1=laser0/laser1/laser2~l,S:y=spark|' +
    'stretch:e=shut,y=tilde,C:b=tall,C:l=stand,C:L=up,C:R=up,K:a=stand,K:b=stretch,K:t=puff|' +
    'spinHop:b=turnR/stand/turnL/squash~4,e=open/open/open/happy~4,l=tuck/tuck/tuck/crouch~4,K:t=puff|' +
    'cheerSticks:b=squash/stand~f,l=crouch/stand~f,e=happy,1=stickLT/stickUp/stickRT/stickUp~4,2=stickRTM/stickUpM/stickLTM/stickUpM~4,y=note,C:L=up,C:R=up,K:a=stand/nod~c,K:w=up,K:t=puff|' +
    'chatGreet:b=stand/squash~c,e=happy,y=heart/note~c,C:L=up/stub~c,K:a=nod,K:t=up/puff~c|' +
    'balance:e=wide,C:L=open,C:R=open,K:a=airplane,K:w=cheer,K:t=puff|' +
    'worry:e=half/squint~c,l=tuck,y=sweat,C:L=front,C:R=front,K:a=airplane,K:t=curl|' +
    'salute:e=happy,y=spark,C:R=up,K:a=stand,K:w=upR,K:t=up|' +
    'carry:C:e=up,C:L=open,C:R=open|' +
    'eat:C:b=stand/squash~23-,K:b=stand/squash~21-,C:l=stand/crouch~23-,K:l=stand/crouch~21-,C:e=half/open~c,C:e=happy/~23-,K:e=happy/half~21-,C:1=bowlEmpty/bowl~21-,K:1=bowlEmpty/bowl~19-,2=chop2/chop1~c,C:2=~/~21-,K:2=~/~19-,C:Y=heart/~23-,K:Y=heart/~21-,K:a=nod|' +
    'eatFish:b=stand/squash~21-,l=stand/crouch~21-,C:e=half,K:e=half/open~c,e=happy/~21-,1=fishBone/fishDish~19-,Y=heart/~21-,K:a=stand/nod~21-,K:t=sway/up~c|' +
    'catStretch:S:a=loaf/nod~18-,S:b=loaf/stretch~18-,S:e=loafHalf/shut~18-,S:l=~/~18-,S:t=loaf/up~18-,S:Y=z1/tilde~18-|' +
    'dragonFlame:b=turnR,e=happy/happy/happy/happy/squint/squint~l,m=small,1=dragonFlame0/dragonFlame1/dragonFlame2~l,y=fireSpark0/fireSpark1/fireSpark2~l,K:a=airplane,K:w=up/cheer~c,K:t=puff,C:L=up,C:R=front|' +
    'whaleSpout:b=squash/stand~c,N:l=crouch/stand~c,W:l=~,e=happy,1=whaleSpout0/whaleSpout1/whaleSpout2~l,K:a=nod/stand~c,K:w=cheer/up~c,K:t=puff,C:L=up,C:R=up|' +
    'letter:b=turnR,e=open,e=half/~10-19,e=happy/~19-,1=envS/letter~0-6,1=envSOpen/~6-11,Y=heart/~19-,K:a=nod|' +
    'rickroll:b=leanR/squash/leanL/stand~4,e=happy/open~c,1=micStand/micSink1~0-31,1=micSink2/~34-,y=note,K:a=stand/nod~c,K:w=cheer,C:L=up/stub~c,C:R=stub/up~c|' +
    'readAlong:e=open/open/half/half~l,e=open/~0-2,e=open/~14-,z=0/0/1/1~l,z=0/~0-2,z=0/~14-,N:l=stand/stand/crouch/crouch~l,N:l=stand/~0-2,N:l=stand/~14-,C:y=note|' +
    'yawn:e=half,e=shut/~2-9,m=small/~0-2,m=yawn/~2-9,y=tilde/~4-9,K:a=nod/~0-9,K:t=puff/~2-9,K:t=curl/~9-,C:b=tall/~2-9,C:L=up/~2-9,C:R=up/~2-9|' +
    'wave:e=happy,K:a=nod,K:w=upR/upR/none/none~l,K:w=none/~12-,K:y=note,C:R=up/up/waveOut/waveOut~l,C:R=stub/~12-,C:y=note/heart~0-12|' +
    'slashPlan:b=turnR,1=blueprint,e=happy/open~14-,z=1/~8-11,l=crouch/~8-11,y=spark/note~14-,K:a=nod,K:w=write1,K:t=sway,C:R=front|' +
    'slashGoal:0=goalFlame1/goalFlame0~c,b=squash/stand~0-8,l=crouch/stand~0-8,e=happy/squint~14-,1=headband,y=spark,K:a=nod/stand~0-8,K:w=cheer/up~0-8,K:t=puff,C:L=front/up~0-8,C:R=front/up~0-8|' +
    'slashBoost:e=wide,1=goggles,2=iceCrystal/iceCrystalSpin/iceCrystalHi/iceCrystalSpin~4,y=spark,K:a=stand,K:w=up,K:t=puff,C:L=up,C:R=up|' +
    'slashTeam:e=happy,1=flag0/flag1~c,y=spark,C:R=up,K:a=stand,K:w=upR,K:t=puff|' +
    'slashBrowser:0=waveSplash1/waveSplash0~c,b=leanR/turnR~c,1=shadesProp,2=surfboard,y=spark,K:a=airplane,K:t=puff|' +
    'slashCompact:b=squash/leanR~c,b=stand/~16-,l=crouch/stand~c,l=stand/~16-,e=happy/squint~16-,1=cloudBig/cubeGlow~0-9,1=cloudMid/~9-16,y=spark/~16-,K:a=stand/nod~16-,K:w=up/cheer~16-,K:t=puff/sway~16-,C:L=up/front~16-,C:R=up/front~16-|' +
    'slashSchedule:1=hourglass1/hourglass0~c,2=pocketWatch,e=half/open~c,e=happy/~10-14,z=1/~10-14,l=crouch/~10-14,y=note,K:a=nod,K:t=sway,C:R=front|' +
    'slashGrill:e=squint,1=spotlight,2=micHand,y=q,C:R=front,K:a=nod,K:w=write1,K:t=curl|' +
    'slashLearnBook:e=half/open~c,1=book0/book1~c,y=note,C:R=front,K:a=nod,K:w=write1,K:t=sway|' +
    'slashLearnBulb:1=bulbOn/bulbOff~9-,e=happy/half~9-,y=spark/q~9-,K:a=stand/nod~9-,K:t=puff/curl~9-,C:R=up/~9-|' +
    'nightSip:e=half/happy~c,1=hotCup0/hotCup1~c,y=tilde,C:R=front,K:a=nod,K:t=curl|' +
    'feedCoffee:e=happy,1=hotCup0/hotCup1~c,y=heart,C:R=front,K:a=nod/stand~f,K:t=up/puff~f|' +
    'feedDonut:b=squash/stand~c,l=crouch/stand~c,e=happy,1=donut0/donut1~0-10,y=heart,K:a=nod/stand~c,K:t=up/puff~c,C:R=front';

  const DSL_KEY_MAP = { 0: 'backProp', sh: 'shadow', b: 'body', e: 'eyes', l: 'legs', L: 'clawL', R: 'clawR', a: 'ears', w: 'paws', t: 'tail', m: 'mouth', 1: 'prop1', 2: 'prop2', y: 'extraSym', Y: 'forceSym', z: 'sink' };
  const POSE_DSL = Object.create(null);
  for (const seg of POSE_DSL_RAW.split('|')) {
    const idx = seg.indexOf(':');
    POSE_DSL[seg.slice(0, idx)] = seg.slice(idx + 1).split(',').map((kv) => {
      let scope = '';
      let rest = kv;
      if (rest[1] === ':') { scope = rest[0]; rest = rest.slice(2); }
      const eq = rest.indexOf('=');
      const prop = DSL_KEY_MAP[rest.slice(0, eq)];
      const rawV = rest.slice(eq + 1);
      if (rawV === '~') return [scope, prop, 0, null];
      const tIdx = rawV.lastIndexOf('~');
      if (tIdx >= 0) {
        const m = rawV.slice(tIdx + 1);
        const parts = rawV.slice(0, tIdx).split('/').map((x) => (x === '~' ? null : x));
        const di = m.indexOf('-');
        return [scope, prop, di >= 0 ? [+m.slice(0, di), m.slice(di + 1) ? +m.slice(di + 1) : 1e9] : m, parts];
      }
      return [scope, prop, 0, prop === 'sink' ? +rawV : rawV];
    });
  }

  function applyDslPose(s, rules, c) {
    for (const [sc, prop, mode, val] of rules) {
      if (sc && (sc === 'C' ? c.isFelineRig : sc === 'K' ? !c.isFelineRig : sc === 'S' ? !c.isCat : sc === 'W' ? !c.isWhale : c.isWhale)) continue;
      let v = val;
      if (mode) {
        if (Array.isArray(mode)) v = val[c.lt >= mode[0] && c.lt < mode[1] ? 0 : 1];
        else if (mode === 'f') v = val[c.frameMod ? 0 : 1];
        else if (mode === 'c') v = val[c.clipMod ? 0 : 1];
        else if (mode === '4') v = val[c.phase4];
        else if (mode === '3') v = val[c.tickIdx % 3];
        else if (mode === 'l') v = val[c.lt % val.length];
        if (v === '') continue;
      }
      if (prop === 'extraSym') { if (!c.sym) s.extraSym = v; }
      else if (prop === 'forceSym') s.extraSym = v;
      else s[prop] = prop === 'sink' && v !== null ? +v : v;
    }
  }

  const POSE_RECIPES = {
    idle: null,
    squash(s, { isFelineRig, isWhale, p }) {
      s.shadow = 'w14'; s.body = 'squash'; s.legs = isWhale ? null : 'crouch';
      if (isFelineRig) { s.ears = 'nod'; s.eyes = 'half'; if (isWhale) s.paws = 'tuck'; } else s.eyes = shiftFrame(p.eyes.squint, 0, 1);
    },
    loaf(s, { isCat, isWhale, poseKey, tickIdx }) {
      if (!isCat && !isWhale) return;
      s.shadow = 'w14'; s.ears = 'loaf'; s.body = 'loaf'; s.legs = null;
      if (isWhale) s.paws = 'tuck';
      s.eyes = 'loafShut';
      s.tail = poseKey === 'sleep' || isWhale ? 'loaf' : floor(tickIdx / 4) % 2 ? 'loaf' : 'curl';
    },
    sleep(s, c) {
      if (c.isCat || c.isWhale) POSE_RECIPES.loaf(s, c);
      else if (c.isDragon) { s.shadow = 'w14'; s.body = 'squash'; s.ears = 'loaf'; s.eyes = 'shut'; s.legs = 'tuck'; s.paws = 'tuck'; s.tail = 'curl'; }
      else { s.body = 'squash'; s.eyes = 'shut'; s.legs = 'tuck'; }
    },
    walk(s, { isCat, isDragon, isWhale, tickIdx, opts }) {
      const b = floor(tickIdx / 2) % 4;
      if (isWhale) {
        s.legs = null;
        if (b % 2 === 0) s.sink = -1;
        s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
        s.paws = b < 2 ? 'flap' : 'none';
        s.tail = b < 2 ? 'puff' : 'sway';
        return;
      }
      s.legs = ['walkA', 'stand', 'walkB', 'stand'][b];
      if (b % 2 === 0) s.sink = 1;
      if (isCat) s.tail = b < 2 ? 'up' : 'sway';
      else if (isDragon) {
        s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
        s.paws = b % 2 === 0 ? 'cheer' : 'none';
        s.tail = b < 2 ? 'up' : 'sway';
      } else s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
    },
    plant(s, { isFelineRig, lt, sym, p }) {
      s.legs = lt < 8 ? 'crouch' : 'stand';
      if (isFelineRig) {
        s.ears = 'nod'; s.body = lt < 8 ? 'squash' : 'stand'; s.eyes = lt >= 16 && lt <= 24 ? 'happy' : 'open';
        s.prop1 = pickStage(PLANT_STAGES_K, lt, 'wilt2'); s.prop2 = lt >= 17 && lt < 21 ? 'd1' : null;
      } else {
        s.body = lt < 8 ? 'squash2' : 'stand'; s.clawR = lt < 8 ? 'low' : 'stub';
        s.eyes = lt < 8 ? shiftFrame(p.eyes.open, 0, 3) : lt >= 16 && lt <= 24 ? 'happy' : lt > 24 ? 'half' : 'open';
        s.prop1 = pickStage(PLANT_STAGES_C, lt, 'wilt3');
        s.prop2 = lt >= 17 && lt < 21 ? 'd1' : lt >= 21 && lt < 23 ? 'd2' : null;
        s.extraSym = lt > 28 ? SYMS.sweat : sym;
      }
    },
    butterfly(s, { isFelineRig, lt, clipMod, sym }) {
      const lp = lt % 16 >= 8, r = lt >= 24 && lt <= 30;
      s.eyes = r ? 'happy' : lp ? 'openL' : 'openR';
      s.prop1 = r ? 'bfRest' : lp ? (clipMod ? 'bfLeftUp' : 'bfLeftDn') : clipMod ? 'bfUp' : 'bfDn';
      s.extraSym = r ? SYMS.spark : sym;
      if (isFelineRig) { s.ears = r ? 'nod' : 'stand'; s.tail = clipMod ? 'sway' : 'puff'; } else s.clawR = lt % 10 < 5 ? 'reach1' : 'stub';
    },
    onFire(s, { lt }) {
      const cool = lt >= 30;
      s.backProp = cool ? null : 'fire' + (lt < 5 ? 1 : lt < 10 ? 2 : 3) + (lt % 4);
      s.prop1 = 'mug'; s.eyes = 'open'; s.extraSym = cool ? PROPS.smoke : SYMS['fireSpark' + (lt % 3)];
    },
    siren(s, { isFelineRig, lt, clipMod }) {
      const x = floor(lt / 6) % 2 ? 'B' : '', i = lt % 4, bn = ['beamL', 'beamF', 'beamR', null][i];
      s.body = clipMod ? 'squash' : 'stand'; s.eyes = 'wide';
      s.prop1 = ['sirenL', 'sirenF', 'sirenR', 'sirenDim'][i] + x; s.prop2 = bn ? bn + x : null;
      s.extraSym = clipMod ? SYMS.bang : SYMS.sweat; if (isFelineRig) s.ears = 'airplane';
    },
    lookNod(s, { isFelineRig, lt, opts, sym }) {
      const fL = opts.dir === 'left', at = Number(opts.clipParam ?? (isFelineRig ? 9 : 5)), nod = lt >= at && lt < at + 2;
      s.body = fL ? 'turnL' : 'turnR'; s.eyes = nod ? 'happy' : fL ? 'openL' : 'openR';
      if (nod) { s.sink = 1; s.legs = 'crouch'; }
      s.extraSym = sym || (lt >= at + 2 && lt < at + 8 ? (isFelineRig ? SYMS.heart : SYMS.note) : null);
    },
    gaze(s, { isCat, isDragon, opts }) {
      const fL = opts.dir === 'left', up = opts.clipParam === 1;
      s.body = fL ? 'turnL' : 'turnR'; s.eyes = up ? (fL ? 'upL' : 'upR') : fL ? 'openL' : 'openR';
      if ((isCat || isDragon) && (opts.earTwitch === 'L' || opts.earTwitch === 'R')) s.ears = opts.earTwitch === 'L' ? 'twitchL' : 'twitchR';
    },
  };

  const ALL_POSE_KEYS = Array.from(new Set([...Object.keys(POSE_DSL), ...Object.keys(POSE_RECIPES), 'yawnStretch']));

  function resolvePart(dict, val) {
    return typeof val === 'string' ? dict[val] || null : val || null;
  }

  function buildClipLayers(kind, poseKey, tickIdx, opts = {}) {
    if (poseKey === 'yawnStretch') {
      const lt = Number(opts.clipTick ?? tickIdx);
      const first = lt < YAWN_STRETCH_SPLIT;
      return buildClipLayers(kind, first ? 'yawn' : 'stretch', tickIdx, {
        ...opts,
        clipTick: first ? lt : lt - YAWN_STRETCH_SPLIT,
      });
    }
    const isCat = kind === 'cat';
    const isDragon = kind === 'dragon';
    const isWhale = kind === 'whale';
    const isFelineRig = isCat || isDragon || isWhale;
    const p = isCat ? CAT_PARTS : isDragon ? DRAGON_PARTS : isWhale ? WHALE_PARTS : CLAWD_PARTS;
    const frameMod = tickIdx % 2;
    const phase4 = tickIdx % 4;
    const sym = opts.sym ? SYMS[opts.sym] : null;
    const lt = Number(opts.clipTick ?? tickIdx);
    const clipMod = lt % 2;
    const blinkStage = opts.blinkStage || (opts.blink ? 'closed' : null);

    const s = {
      backProp: null,
      shadow: opts.noShadow ? null : 'w12',
      body: 'stand',
      eyes: opts.eyeScan === -1 ? 'openL' : opts.eyeScan === 1 ? 'openR' : 'open',
      legs: isWhale ? null : 'stand',
      mouth: null,
      prop1: null,
      prop2: null,
      extraSym: sym,
      sink: 0,
      clawL: isFelineRig ? null : 'stub',
      clawR: isFelineRig ? null : 'stub',
      ears: isFelineRig ? 'stand' : null,
      paws: isFelineRig ? 'none' : null,
      tail: isFelineRig ? ['up', 'sway', 'curl', 'up'][phase4] : null,
    };

    const ctx = { isCat, isDragon, isWhale, isFelineRig, p, poseKey, tickIdx, lt, frameMod, clipMod, phase4, opts, sym };
    if (hasOwn(POSE_RECIPES, poseKey)) {
      if (POSE_RECIPES[poseKey]) POSE_RECIPES[poseKey](s, ctx);
    } else if (POSE_DSL[poseKey]) {
      applyDslPose(s, POSE_DSL[poseKey], ctx);
    }

    if (isFelineRig && s.body === 'squash' && s.ears === 'stand') s.ears = 'nod';
    if (isDragon && (poseKey === 'happy' || poseKey === 'pet')) s.paws = frameMod ? 'up' : 'cheer';
    if (isDragon && poseKey === 'peek') s.paws = 'tuck';
    if (isWhale && (poseKey === 'happy' || poseKey === 'pet') && !s.prop1) s.prop1 = frameMod ? 'whaleSpout1' : 'whaleSpout0';
    if (isWhale && poseKey === 'flat') s.tail = 'loaf';
    if (isFelineRig && SLOW_TAIL_POSES.has(poseKey)) {
      s.tail = opts.reduced ? 'up' : floor(tickIdx / 3) % 2 ? 'sway' : 'up';
    }
    if (poseKey === 'idle') {
      if (isCat || isDragon) {
        if (opts.earTwitch === 'L' || opts.earTwitch === 'R') s.ears = 'twitch' + opts.earTwitch;
        if (isDragon && opts.clawSnap) s.paws = 'cheer';
      } else if (isWhale) {
        if (opts.earTwitch) s.tail = 'puff';
        if (opts.clawSnap) s.paws = 'flap';
      } else if (opts.clawSnap === 'L' || opts.clawSnap === 'R') s['claw' + opts.clawSnap] = 'open';
      if (opts.breath) {
        s.sink = 1;
        if (!isWhale) s.legs = 'crouch';
        if (s.shadow) s.shadow = 'w14';
      }
    }
    if (isWhale && s.sink > 0) {
      if (s.body === 'stand') s.body = 'squash';
      s.sink = 0;
    }

    let backProp = resolvePart(PROPS, s.backProp);
    let shadow = resolvePart(p.shadow, s.shadow);
    let legs = resolvePart(p.legs, s.legs);
    let body = resolvePart(p.body, s.body);
    let mouth = resolvePart(p.mouth, s.mouth);
    let eyes = resolvePart(p.eyes, s.eyes);
    let prop1 = resolvePart(PROPS, s.prop1);
    let prop2 = resolvePart(PROPS, s.prop2);
    let extraSym = resolvePart(SYMS, s.extraSym) || (typeof s.extraSym === 'object' ? s.extraSym : null);

    if (blinkStage && BLINKABLE_POSES.has(poseKey)) {
      const eyeDx = eyes === p.eyes.open ? 0 : eyes === p.eyes.openL ? -1 : eyes === p.eyes.openR ? 1 : null;
      if (eyeDx !== null) eyes = shiftFrame(blinkStage === 'half' ? p.eyes.half : p.eyes.blink, eyeDx, 0);
    }

    const sh = (f) => (s.sink ? shiftFrame(f, 0, s.sink) : f);
    if (!isFelineRig) {
      let clawL = resolvePart(p.clawL, s.clawL), clawR = resolvePart(p.clawR, s.clawR);
      if (s.body === 'squash') {
        if (clawL === p.clawL.up) clawL = shiftFrame(clawL, 0, 2);
        if (clawR === p.clawR.up) clawR = shiftFrame(clawR, 0, 2);
      }
      let crystal = null;
      if (opts.crystal && !CRYSTAL_HIDE_POSES.has(poseKey) && !(extraSym && !CRYSTAL_OK_SYMS.has(extraSym))) {
        crystal = opts.crystalBob ? PROPS.iceCrystalHi : PROPS.iceCrystal;
      }
      return [backProp, shadow, legs, sh(body), sh(mouth), sh(eyes), sh(clawL), sh(clawR), prop1, prop2, crystal, extraSym].filter(Boolean);
    }

    const ears = resolvePart(p.ears, s.ears), paws = resolvePart(p.paws, s.paws), tail = resolvePart(p.tail, s.tail);
    return [backProp, shadow, sh(tail), legs, sh(body), sh(mouth), sh(ears), sh(eyes), sh(paws), prop1, prop2, extraSym].filter(Boolean);
  }

  const BLINK_SINGLE = ['half', 'closed', 'half'];
  const BLINK_DOUBLE = ['half', 'closed', 'half', 'closed', 'half'];
  // 迷你蟹眨眼帧缓存：把竖瞳 o 替换为暗面色 s
  const MINI_BLINK_CACHE = new WeakMap();
  function miniBlinkFrame(fr) {
    let out = MINI_BLINK_CACHE.get(fr);
    if (!out) {
      out = recolorFrame(fr, { o: 's' });
      MINI_BLINK_CACHE.set(fr, out);
    }
    return out;
  }

  // ── 纯几何碰撞与擦肩经过判定（供主宠自主散步 / 拖拽 / 单元契约共测） ──
  const CRAB_ENCOUNTER_SEQ = new WeakMap();

  function classifyPairEncounter(opts = {}) {
    const {
      xA = 0,
      yA = 0,
      walkingA = false,
      dirA = 1,
      xB = 0,
      yB = 0,
      walkingB = false,
      dirB = -1,
      contactDist = 42,
      verticalTol = 22,
    } = opts;
    if (abs(yA - yB) > verticalTol) return null;
    const dx = xB - xA;
    if (abs(dx) >= contactDist) return null;
    if (!walkingA && !walkingB) return null;
    const sign = dx >= 0 ? 1 : -1;
    const dA = dirA >= 0 ? 1 : -1;
    const dB = dirB >= 0 ? 1 : -1;

    // 1. 双向相向逼近 → 迎面轻撞 (bump)
    if (walkingA && walkingB && dA * sign > 0 && dB * sign < 0) {
      return { kind: 'bump', sign };
    }
    // 2. 单方朝静止伙伴靠近且尚未完全跨过 → 擦肩经过 (passBy)
    if (walkingA && !walkingB && dA * sign > 0 && abs(dx) >= 10) {
      return { kind: 'passBy', mover: 'A', stationary: 'B', dir: dA };
    }
    if (walkingB && !walkingA && dB * sign < 0 && abs(dx) >= 10) {
      return { kind: 'passBy', mover: 'B', stationary: 'A', dir: dB };
    }
    // 3. 同向行走且后方追上前车 → 超车擦肩经过 (passBy)
    if (walkingA && walkingB && dA === dB && abs(dx) >= 8) {
      const rearIsA = dA > 0 ? xA < xB : xA > xB;
      return {
        kind: 'passBy',
        mover: rearIsA ? 'A' : 'B',
        stationary: rearIsA ? 'B' : 'A',
        dir: dA,
      };
    }
    return null;
  }

  // ── 迷你三蟹舞台走廊漫步与碰钳/翻越经过逻辑 ─────────────────────────────
  function stepMiniCrabCorridor(crabs, opts = {}) {
    const minX = isFin(opts.minX) ? opts.minX : 2;
    const maxX = max(minX + 16, isFin(opts.maxX) ? opts.maxX : 220);
    const contactDist = isFin(opts.contactDist) ? opts.contactDist : 26;
    const nowTick = isFin(opts.nowTick) ? opts.nowTick : 0;
    const events = [];
    if (!Array.isArray(crabs) || crabs.length === 0) return events;

    let pairCounts = CRAB_ENCOUNTER_SEQ.get(crabs);
    if (!pairCounts) {
      pairCounts = new Map();
      CRAB_ENCOUNTER_SEQ.set(crabs, pairCounts);
    }

    // 1. 自由状态下的迷你蟹匀速漫步 + 走廊边界折返
    for (const mc of crabs) {
      if (!mc || mc.act) continue;
      if (!isFin(mc.px)) mc.px = isFin(mc.x) ? mc.x : minX;
      if ((mc.bumpUntilTick || -1) > nowTick) {
        mc.px = clamp(mc.px, minX, maxX);
        continue;
      }
      const spd = isFin(mc.speed) ? mc.speed : 1.0;
      mc.dir = mc.dir >= 0 ? 1 : -1;
      let next = mc.px + mc.dir * spd;
      if (next <= minX) {
        next = minX;
        mc.dir = 1;
      } else if (next >= maxX) {
        next = maxX;
        mc.dir = -1;
      }
      mc.px = next;
    }

    // 2. 两两检测接触：迎面交替触发 crabBump / crabPass；同向追及触发 crabPass
    for (let i = 0; i < crabs.length; i++) {
      const a = crabs[i];
      if (!a || a.act || (a.cooldownTick || -99) > nowTick) continue;
      for (let j = i + 1; j < crabs.length; j++) {
        const b = crabs[j];
        if (!b || b.act || (b.cooldownTick || -99) > nowTick) continue;
        const dx = b.px - a.px;
        if (abs(dx) >= contactDist) continue;
        const sign = dx >= 0 ? 1 : -1;
        const dA = a.dir >= 0 ? 1 : -1;
        const dB = b.dir >= 0 ? 1 : -1;
        const headOn = dA * sign > 0 && dB * sign < 0;
        const sameDirChase = dA === dB && abs(dx) >= 4;
        if (!headOn && !sameDirChase) continue;

        const doPass = (vaulter, yielded) => {
          vaulter.px = clamp(vaulter.px + vaulter.dir * 8, minX, maxX);
          vaulter.passHopUntilTick = nowTick + 4;
          yielded.blinkAt = nowTick;
          a.cooldownTick = b.cooldownTick = nowTick + 9;
          events.push({ type: 'crabPass', pair: `${vaulter.id}-${yielded.id}` });
        };
        if (headOn) {
          const pairKey = [a.id, b.id].sort().join('-');
          const count = pairCounts.get(pairKey) || 0;
          pairCounts.set(pairKey, count + 1);
          if (count % 2 === 0) {
            a.px = clamp(a.px - sign * 3, minX, maxX);
            b.px = clamp(b.px + sign * 3, minX, maxX);
            a.dir = -sign;
            b.dir = sign;
            a.bumpUntilTick = b.bumpUntilTick = nowTick + 3;
            a.cooldownTick = b.cooldownTick = nowTick + 8;
            events.push({ type: 'crabBump', pair: `${a.id}-${b.id}` });
          } else {
            doPass(a, b);
          }
        } else {
          const rearIsA = dA > 0 ? a.px < b.px : a.px > b.px;
          doPass(rearIsA ? a : b, rearIsA ? b : a);
        }
        break;
      }
    }
    return events;
  }

  // ── Google 四色全息棱镜虹彩光谱插值 & 5 宠一维刚体防重叠 & 遇障决策纯函数 ──────
  const CHROMA_HEX = ['#4285F4', '#9B72CB', '#EA4335', '#FBBC04', '#5CC6FC'];
  const CHROMA_STOPS = CHROMA_HEX.map((h) => [0, 2, 4].map((o) => parseInt(h.slice(o + 1, o + 3), 16)));

  const CHROMA_CACHE = Object.create(null);

  function evalChromaColorAt(gx, gy, phase = 0, isShadow = false) {
    const sum = gx + gy;
    const pNorm = ((phase % 1) + 1) % 1;
    const pStep = round(pNorm * 12);
    const cacheable = Number.isInteger(sum) && sum >= -64 && sum <= 128 && abs(pNorm * 12 - pStep) < 1e-5;
    let cKey = 0;
    if (cacheable) {
      cKey = ((pStep % 12) << 9) | ((sum + 64) << 1) | (isShadow ? 1 : 0);
      const hit = CHROMA_CACHE[cKey];
      if (hit) return hit;
    }
    const raw = (sum * 0.068 - (cacheable ? (pStep % 12) / 12 : phase)) % 1;
    const u = (raw < 0 ? raw + 1 : raw) * CHROMA_STOPS.length;
    const i0 = floor(u) % CHROMA_STOPS.length;
    const i1 = (i0 + 1) % CHROMA_STOPS.length;
    const t = u - floor(u);
    const s = t * t * (3 - 2 * t);
    const c0 = CHROMA_STOPS[i0];
    const c1 = CHROMA_STOPS[i1];
    let r = c0[0] + (c1[0] - c0[0]) * s;
    let g = c0[1] + (c1[1] - c0[1]) * s;
    let b = c0[2] + (c1[2] - c0[2]) * s;
    if (isShadow) {
      r = r * 0.68 + 18 * 0.14;
      g = g * 0.68 + 22 * 0.14;
      b = b * 0.72 + 40 * 0.14;
    }
    const hex = (v) => clamp(round(v), 0, 255).toString(16).padStart(2, '0');
    const out = `#${hex(r)}${hex(g)}${hex(b)}`;
    if (cacheable) CHROMA_CACHE[cKey] = out;
    return out;
  }

  /**
   * 一维地面刚体防重叠与向空旷侧推挤分离求解器
   * 输入 bodies: Array<{ id: string, cx: number, halfW: number, locked?: boolean }>
   * 原地更新每个非 locked 角色的 cx，保证净间距 >= minGap（默认 6px）
   */
  function resolveGroundSeparation(bodies, stageMinX = 12, stageMaxX = 708, minGap = 6) {
    const clampB = (b) => { if (!b.locked) b.cx = clamp(b.cx, stageMinX + b.halfW, stageMaxX - b.halfW); };
    if (!Array.isArray(bodies) || bodies.length < 2) {
      if (Array.isArray(bodies) && bodies.length === 1) clampB(bodies[0]);
      return bodies;
    }
    const span = max(40, stageMaxX - stageMinX);
    const totalHalfW = bodies.reduce((s, b) => s + b.halfW * 2, 0);
    const maxFeasibleGap = bodies.length > 1 ? max(0, (span - totalHalfW) / (bodies.length - 1)) : minGap;
    const effGap = min(minGap, maxFeasibleGap);

    const ordered = bodies
      .map((b, idx) => ({ b, idx }))
      .sort((a, z) => (abs(a.b.cx - z.b.cx) > 0.01 ? a.b.cx - z.b.cx : a.idx - z.idx))
      .map((x) => x.b);

    for (const b of ordered) clampB(b);

    for (let iter = 0; iter < 6; iter++) {
      let moved = false;
      for (let i = 0; i < ordered.length - 1; i++) {
        const left = ordered[i], right = ordered[i + 1], req = left.halfW + right.halfW + effGap, dist = right.cx - left.cx;
        if (dist >= req - 0.01) continue;
        const overlap = req - dist;
        moved = true;
        if (left.locked && right.locked) continue;
        if (left.locked) right.cx += overlap;
        else if (right.locked) left.cx -= overlap;
        else {
          const leftRoom = max(0, left.cx - left.halfW - stageMinX);
          const rightRoom = max(0, stageMaxX - (right.cx + right.halfW));
          const sumRoom = leftRoom + rightRoom;
          const wRight = sumRoom > 1 ? rightRoom / sumRoom : 0.5;
          left.cx -= overlap * (1 - wRight);
          right.cx += overlap * wRight;
        }
        clampB(left); clampB(right);
      }
      // 二次单向扫掠消除靠墙挤压残余
      for (let i = 0; i < ordered.length - 1; i++) {
        const l = ordered[i];
        const r = ordered[i + 1];
        const req = l.halfW + r.halfW + effGap;
        if (r.cx - l.cx < req && !r.locked) {
          r.cx = min(stageMaxX - r.halfW, l.cx + req);
        }
      }
      for (let i = ordered.length - 1; i > 0; i--) {
        const l = ordered[i - 1];
        const r = ordered[i];
        const req = l.halfW + r.halfW + effGap;
        if (r.cx - l.cx < req && !l.locked) {
          l.cx = max(stageMinX + l.halfW, r.cx - req);
        }
      }
      if (!moved) break;
    }
    return bodies;
  }

  /**
   * 散步遇障三种灵动越障决策器：
   * - 'leapfrog': 抛物线撑跳越过对方头顶（峰值 ~26px）落到另一侧继续走
   * - 'autoPerch': 顺势轻跳坐上对方（或塔顶）头顶搭便车
   * - 'greetTurn': 驻足眨眼/拉墨镜偷瞄/挥魔杖闪星后礼貌转身
   */
  function chooseObstacleAction(opts = {}) {
    const canLeap = opts.canLeap !== false;
    const canPerch = !!opts.canPerch;
    const roll = isFin(opts.roll) ? opts.roll : random();
    if (canLeap && canPerch) {
      if (roll < 0.42) return 'leapfrog';
      if (roll < 0.74) return 'autoPerch';
      return 'greetTurn';
    }
    if (canLeap) return roll < 0.58 ? 'leapfrog' : 'greetTurn';
    if (canPerch) return roll < 0.52 ? 'autoPerch' : 'greetTurn';
    return 'greetTurn';
  }

  // ── 自由点选桌宠阵容编解码（向后兼容 5 预设 + dual 别名，单物种纯开关 0/1，主宠总数 <= 4，旧多数量自动夹紧）──
  const MASCOT_SPECIES_ORDER = ['c', 'k', 'd', 'w'];
  const MASCOT_MAX_PER_SPECIES = 1;
  const MASCOT_MAX_TOTAL = 4;
  const mkR = (c, k, d, w, m) => ({ c, k, d, w, minis: !!m });
  const MASCOT_PRESET_MAP = { off: mkR(0, 0, 0, 0), crab: mkR(1, 1, 0, 0), dual: mkR(1, 1, 0, 0), minis: mkR(1, 1, 0, 0, 1), quad: mkR(1, 1, 1, 1), 'quad-minis': mkR(1, 1, 1, 1, 1) };

  function parseMascotSpec(raw) {
    if (raw === false) return mkR(0, 0, 0, 0);
    if (typeof raw !== 'string') return null;
    if (hasOwn(MASCOT_PRESET_MAP, raw)) return { ...MASCOT_PRESET_MAP[raw] };
    if (!raw.startsWith('r:') || raw.length <= 2) return null;
    const m = /^r:(?:([ckdw][0-4](?:,[ckdw][0-4])*)?(\+m)?)$/.exec(raw);
    if (!m) return null;
    const out = mkR(0, 0, 0, 0, m[2]);
    const seen = new Set();
    let rawTotal = 0;
    let total = 0;
    if (m[1]) {
      for (const tok of m[1].split(',')) {
        const sp = tok[0];
        const cnt = Number(tok.slice(1));
        if (seen.has(sp) || !Number.isInteger(cnt) || cnt < 0 || cnt > 4) return null;
        seen.add(sp);
        rawTotal += cnt;
        const clamped = cnt > 0 ? 1 : 0;
        out[sp] = clamped;
        total += clamped;
      }
    }
    if (rawTotal > 6 || total > MASCOT_MAX_TOTAL) return null;
    return out;
  }

  function encodeMascotSpec(spec) {
    const src = spec && typeof spec === 'object' ? spec : {};
    const counts = { c: 0, k: 0, d: 0, w: 0 };
    let rem = MASCOT_MAX_TOTAL;
    for (const sp of MASCOT_SPECIES_ORDER) {
      const n = clamp(Number(src[sp]) > 0 ? 1 : 0, 0, min(MASCOT_MAX_PER_SPECIES, rem));
      counts[sp] = n;
      rem -= n;
    }
    const minis = Boolean(src.minis);
    const total = counts.c + counts.k + counts.d + counts.w;
    if (total === 0 && !minis) return 'off';
    if (counts.c === 1 && counts.k === 1 && counts.d === 0 && counts.w === 0) return minis ? 'minis' : 'crab';
    if (counts.c === 1 && counts.k === 1 && counts.d === 1 && counts.w === 1) return minis ? 'quad-minis' : 'quad';
    const parts = [];
    for (const sp of MASCOT_SPECIES_ORDER) {
      if (counts[sp] > 0) parts.push(sp + counts[sp]);
    }
    return 'r:' + parts.join(',') + (minis ? '+m' : '');
  }

  function normalizeMascotValue(raw, fallback = 'crab') {
    const parsed = parseMascotSpec(raw);
    return parsed ? encodeMascotSpec(parsed) : fallback;
  }

  function isValidMascotValue(raw) {
    return typeof raw === 'string' && parseMascotSpec(raw) !== null;
  }

  function mountDualMascotStage(hostEl, options = {}) {
    if (!hostEl) return null;
    const doc = hostEl.ownerDocument;
    const win = G;
    const rootElement = options.rootElement || hostEl;
    if (!doc || win !== doc.defaultView || hostEl.nodeType !== 1 || rootElement.nodeType !== 1 ||
        rootElement.ownerDocument !== doc || rootElement === doc.documentElement || rootElement === doc.body ||
        (rootElement !== hostEl && !rootElement.contains(hostEl))) {
      throw new TypeError('Mascot stage needs the real window and an owned root containing hostEl.');
    }
    const releaseRoot = acquireRoot(rootElement);
    const hadStageClass = hostEl.classList.contains('ps-mascot-stage');
    hostEl.classList.add('ps-mascot-stage');
    let hostSleep = false;
    let inspectState = null;
    let wb = false;
    const WB = 'data-ag-cs-win-blur';
    const PM = 'data-ag-prism-mode';
    const PP_OPEN = 'data-ag-pp-open';
    const PERF_M = 'data-ag-cs-perf-mode';
    let mode = options.mode === 'eco' ? 'eco' : 'full';
    const previousPerfMode = rootElement.getAttribute(PERF_M);
    rootElement.setAttribute(PERF_M, mode);
    // Event timestamps measure the gesture, independently of main-thread delivery delay.
    const pointerTime = (evt) => {
      const now = nowMs();
      let time = Number(evt?.timeStamp);
      if (time > 1e12) time -= Number(win?.performance?.timeOrigin || 0);
      return Number.isFinite(time) && time > 0 && abs(time - now) < 60000 ? time : now;
    };
    const isDocHidden = () => !!(doc?.hidden);
    const isPerf = () => {
      const r = rootElement, pm = String(r?.dataset?.agCsPerfMode || r?.getAttribute?.(PERF_M) || '').trim().toLowerCase();
      return pm === 'performance' || pm === 'eco';
    };
    const isPpOpen = () => rootElement?.getAttribute?.(PP_OPEN) === '1' && isPerf();
    const isAttrB = () => {
      const root = rootElement;
      if (!root) return false;
      const val = isFn(root.getAttribute) ? root.getAttribute(WB) : null;
      if (val === '1') return true;
      if (val === '0') return false;
      return Boolean(isFn(root.hasAttribute) && root.hasAttribute(WB));
    };
    const isWindowBlurred = () => Boolean(isDocHidden() || isAttrB() || wb);
    const isHostSleeping = () => {
      if (hostSleep) return true;
      const root = rootElement;
      if (!root) return false;
      return isFn(root.getAttribute) && root.getAttribute(PM) === 'chat';
    };
    const readDpr = () => min((win?.devicePixelRatio) || 1, isPerf() ? 1 : 2);
    let dpr = readDpr();
    const rand = (a, b) => a + random() * (b - a);
    const ticksIn = (minMs, maxMs) => max(1, round(rand(minMs, maxMs) / TICK));

    let tickIdx = 0;
    let disposed = false;
    let parked = false;
    let vramReclaimed = false;
    const isHostDetached = () => !!(hostEl?.isConnected === false);
    const isVramSleepState = () => Boolean(disposed || parked || isDocHidden() || isHostSleeping() || isHostDetached());
    const NO_TR_ATTRS = 'translate=no,data-no-translate=true,data-dsh-prism-owned=mascot'.split(',').map((s) => s.split('='));
    const markNoTrOwned = (el) => {
      if (el?.setAttribute) for (const [k, v] of NO_TR_ATTRS) el.setAttribute(k, v);
      return el;
    };

    // prefers-reduced-motion（协同 data-ag-cs-ignore-rm 契约；无 matchMedia 安全降级 false）
    const IGN_RM = 'data-ag-cs-ignore-rm', MOT_A = 'data-ag-cs-motion';
    const resolveRm = (v) => {
      const r = rootElement;
      return r?.getAttribute?.(MOT_A) === 'off' ? true : r?.getAttribute?.(IGN_RM) === '1' ? false : !!v;
    };
    let reducedMotion = false, reducedMq = null;
    const onReducedChange = (e) => {
      reducedMotion = resolveRm((e || reducedMq)?.matches);
      if (reducedMotion) freezeMotion(); else lastActivityAt = nowMs();
      syncHeartbeat();
    };
    try {
      if (win && isFn(win.matchMedia)) {
        reducedMq = win.matchMedia('(prefers-reduced-motion: reduce)');
        reducedMotion = resolveRm(reducedMq?.matches);
        if (isFn(reducedMq?.addEventListener)) reducedMq.addEventListener('change', onReducedChange);
        else if (isFn(reducedMq?.addListener)) reducedMq.addListener(onReducedChange);
      }
    } catch { reducedMotion = false; reducedMq = null; }
    if (options.reducedMotion !== undefined) reducedMotion = resolveRm(options.reducedMotion);

    // 统一托管的延时器（剧目分镜 / 起跳预备），dispose 时全部清理
    const pendingTimers = new Set();
    const later = (ms, fn) => {
      const id = setTimeout(() => {
        pendingTimers.delete(id);
        if (!disposed) fn();
      }, ms);
      pendingTimers.add(id);
      return id;
    };

    const fillKeys = (o, keys, val) => { for (const k of keys.split(',')) o[k] = val; return o; };
    const createActorState = (id, kind, label, phaseTicks, phaseOff = 0) => {
      const a = {
        id, kind, label, pose: 'idle', phaseOff,
        nextBlinkTick: phaseTicks + ticksIn(2400, 6000),
        nextBreathTick: phaseTicks + ticksIn(2800, 4200),
        nextTwitchTick: phaseTicks + ticksIn(6000, 10000),
        nextSnapTick: phaseTicks + ticksIn(8000, 12000),
        nextGlanceAt: nowMs() + phaseTicks * TICK + rand(3000, 7000),
        walkStepTick: -1,
        lastRender: fillKeys({ cw: 0, ch: 0 }, 'poseKey,frameIdx,flip,tintState,tyPx,sqW,sqH,lastRot,clipBottomY', null),
      };
      fillKeys(a, 'x,y,vx,vy,rot,overrideUntil,overrideRot,clipStartTick,symUntil,flying,throws,lastThrowAt,pokeCount,lastPokeAt,nodY,nodUntil,eyeScan,seqStartTick,glanceDir,glanceUntil,balRot,passBoostUntil,lastDomRot,awakeUntil,typeWriteUntil', 0);
      fillKeys(a, 'sqx,sqy,patrolDir,twitchLen', 1);
      fillKeys(a, 'blinkTick,breathTick,twitchTick,snapTick,forceTwitchStart,typeWriteTick', -99);
      fillKeys(a, 'overridePose,sym,stackedOn,el,canvas,seq,seqThen,faceDir,clipParam,prevX,lastFx,lastSq,lastDomX,lastDomY,lastDomZ', null);
      fillKeys(a, 'dragging,ballisticActive,mirror,blinkDouble,glanceSecond', false);
      fillKeys(a, 'twitchSide,snapSide,forceTwitchSide', 'R');
      return a;
    };

    // 物种挂载顺序保持 k(cat) -> c(clawd) -> d(dragon) -> w(whale)，100% 兼容原有 ['cat','clawd'] / ['cat','clawd','dragon','whale'] 断言
    const SPECIES_DEF = [
      { key: 'k', kind: 'cat', label: 'Gemini Cat', basePhase: 14 },
      { key: 'c', kind: 'clawd', label: 'Claude Clawd', basePhase: 0 },
      { key: 'd', kind: 'dragon', label: 'GPT Dragon', basePhase: 23 },
      { key: 'w', kind: 'whale', label: 'DeepSeek Whale', basePhase: 31 },
    ];
    const buildRosterSpecs = (r) => {
      const specs = [];
      for (const sd of SPECIES_DEF) {
        if (!(Number(r[sd.key]) > 0)) continue;
        specs.push({
          id: sd.kind,
          kind: sd.kind,
          label: sd.label,
          phaseTicks: sd.basePhase,
          phaseOff: specs.length * 4 + (sd.key === 'k' ? 4 : sd.key === 'd' ? 7 : sd.key === 'w' ? 10 : 0),
        });
      }
      return specs;
    };
    const resolveInitialRoster = (opts) => {
      if (opts.mascot !== undefined) {
        const parsed = parseMascotSpec(opts.mascot);
        if (parsed) return parsed;
      }
      const q = !!opts.quadEnabled;
      return { c: 1, k: 1, d: q ? 1 : 0, w: q ? 1 : 0, minis: !!opts.miniPileEnabled };
    };
    let roster = resolveInitialRoster(options);
    let mascotSpec = encodeMascotSpec(roster);
    const actors = Object.create(null);
    let activeIds = [];
    for (const sp of buildRosterSpecs(roster)) {
      actors[sp.id] = createActorState(sp.id, sp.kind, sp.label, sp.phaseTicks, sp.phaseOff);
      activeIds.push(sp.id);
    }

    const miniCrabs = [
      { id: 'cowboy', x: 16, dir: 1 },
      { id: 'shades', x: 76, dir: -1 },
      { id: 'wizard', x: 136, dir: 1 },
    ];
    miniCrabs.forEach((mc, idx) => {
      mc.kind = 'mini';
      mc.blinkAt = -99;
      mc.nextBlink = ticksIn(1500, 6000);
      mc.lastX = mc.px = mc.x;
      mc.speed = [1.05, 0.86, 1.18][idx] || 1.0;
      fillKeys(mc, 'y,vx,vy,rot,balRot,flying,perchUntil,lastDomRot', 0);
      fillKeys(mc, 'bumpUntilTick,passHopUntilTick,cooldownTick', -1);
      fillKeys(mc, 'dragging,ballisticActive,mirror', false);
      fillKeys(mc, 'stackedOn,leap,act,lastDomX,lastDomY,lastDomZ,lastFrameKey', null);
    });

    const rAF =
      (win && isFn(win.requestAnimationFrame) && win.requestAnimationFrame.bind(win)) ||
      (typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (fn) => later(16, () => fn(nowMs())));

    const CHROMA_STORE_KEY = 'dsh-prism:mascot:chroma:v1';
    const getStorage = () => options.storage || null;
    const readChromaSaved = () => {
      try {
        const st = getStorage();
        return Boolean(st?.getItem(CHROMA_STORE_KEY) === '1');
      } catch {
        return false;
      }
    };
    const writeChromaSaved = (on) => {
      try {
        const st = getStorage();
        if (!st) return;
        if (on) st.setItem(CHROMA_STORE_KEY, '1');
        else if (isFn(st.removeItem)) st.removeItem(CHROMA_STORE_KEY);
        else st.setItem(CHROMA_STORE_KEY, '0');
      } catch {
        /* 忽略存储受限环境 */
      }
    };

    const normalizeCamp = (c) => (c === 'claude' || c === 'gemini' || c === 'gpt' || c === 'deepseek' ? c : 'gemini');
    let camp = normalizeCamp(options.camp);
    let quadEnabled = roster.d > 0 || roster.w > 0;
    const activeMainIds = () => activeIds;
    const activeMainActors = () => activeIds.map((id) => actors[id]).filter(Boolean);
    const CAMP_TO_KIND = { claude: 'clawd', gemini: 'cat', gpt: 'dragon', deepseek: 'whale' };
    const campActors = (targetCamp = camp) => {
      const k = CAMP_TO_KIND[targetCamp] || 'cat';
      return activeMainActors().filter((a) => a.kind === k);
    };
    const workingActors = () => {
      const matched = campActors(camp);
      if (matched.length) return matched;
      const all = activeMainActors();
      return all.length ? [all[0]] : [];
    };
    const isWorkingActor = (a) => Boolean(a && workingActors().includes(a));
    const leaderActor = () => workingActors()[0] || null;
    const partnerActor = () => {
      const list = activeMainActors();
      if (!list.length) return null;
      const ws = workingActors();
      const nonWorker = list.find((a) => !ws.includes(a));
      if (nonWorker) return nonWorker;
      const lead = ws[0] || list[0];
      return list.find((a) => a !== lead) || lead;
    };
    let streaming = !!options.streaming;
    let streamTier = Number(options.streamTier || 2);
    let hasError = !!options.hasError;
    let yieldMode = options.yieldMode || 'none';
    let leapOffsetY = Number(options.leapOffsetY || 0);
    const nR = (v) => (isFin(Number(v)) ? max(0, Number(v)) : 0);
    let popoverRightWidth = nR(options.popoverRightWidth), leftReserveWidth = nR(options.leftReserveWidth), rightReserveWidth = nR(options.rightReserveWidth);
    let miniPileEnabled = !!roster.minis;
    let orchestrator = !!options.orchestrator;
    let prismaticCoat = readChromaSaved();
    let sharedSessionGates = !options.storage ? chromaSessionGates.get(hostEl) : null;
    if (!sharedSessionGates) {
      sharedSessionGates = { tuned: false, forged: false };
      if (!options.storage) chromaSessionGates.set(hostEl, sharedSessionGates);
    }
    const chromaGates = sharedSessionGates;
    const chromaTapTimes = [];
    let chromaPhase = 0;
    const chromaSparks = [];
    let fxCanvasCleared = true;

    // 打盹生态：45s（深夜 30s）无用户操作 → 哈欠 → 打盹；安稳入睡超静默阈值后 0Hz 停表转事件唤醒
    const DOZE_AFTER_MS = 45000;
    const DOZE_AFTER_NIGHT_MS = 30000;
    const qMs = isFin(options.quietAfterMs) ? max(0, Number(options.quietAfterMs)) : 12000;
    const quietDelay = () => mode === 'eco' ? min(qMs, 2000) : qMs;
    let dozing = false, dAt = 0;
    let lastActivityAt = nowMs();
    let lastHandoffAt = 0;
    let duetUntil = 0;
    let lastCrabStepTick = -1;
    const pairCooldowns = new Map();
    const canTriggerPair = (key, now, cdMs) => {
      const until = pairCooldowns.get(key) || 0;
      if (now < until) return false;
      pairCooldowns.set(key, now + cdMs);
      return true;
    };
    // Optional bond/codex is outside this adapter; retain call sites as inert bookkeeping hooks.
    const rb = () => {};
    let lastInteraction = { type: null, pair: null, at: 0, tick: -1 };
    const recordInteraction = (type, pair, now = nowMs()) => { lastInteraction = { type, pair, at: now, tick: tickIdx }; };
    let pauseTimer = 0;
    let theaterTimer = 0;
    let theaterCursor = 0;
    let tickTimer = null;
    let currentTickMs = 0;
    let lastMiniDisplay = null;
    const rim = { on: false, x: -9999, s: 0, t: 'default', d: true };
    let rimSig = '0';
    const perfStats = { canvasDraws: 0, canvasSkips: 0, evalSkips: 0, domTransformWrites: 0, domTransformSkips: 0 };

    const CANVAS_W = 96, CANVAS_H = 84, OX = 8, OY = 17, PEEK_Y = 7, MINI_PEEK_Y = 2;
    if (isFn(hostEl.replaceChildren)) hostEl.replaceChildren();
    else if (isFn(hostEl.removeChild)) { let c; while ((c = hostEl.firstChild || hostEl.children?.[0])) hostEl.removeChild(c); }
    else if (Array.isArray(hostEl.children)) hostEl.children.length = 0;

    const zeroCv = (cv, drop) => {
      if (!cv) return;
      cv.width = cv.height = 0;
      if (drop) {
        cv._ctx = null;
        if (cv.__dshPrismRotOff) { zeroCv(cv.__dshPrismRotOff, 1); cv.__dshPrismRotOff = null; }
      }
    };
    const rmNode = (n) => {
      if (!n) return;
      if (isFn(n.remove)) n.remove();
      else if (n.parentNode?.removeChild) n.parentNode.removeChild(n);
      else if (hostEl?.removeChild) try { hostEl.removeChild(n); } catch {}
    };

    const miniGroupEl = markNoTrOwned(doc.createElement('div'));
    miniGroupEl.className = 'ag-v2-mini-pile';
    if (miniGroupEl.style) miniGroupEl.style.zIndex = 'auto';
    hostEl.appendChild(miniGroupEl);
    const mountMiniDom = (mc) => {
      if (mc.canvas) return;
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-mini-crab-canvas';
      cv.width = round(40 * dpr); cv.height = round(32 * dpr);
      cv.dataset.miniCrab = mc.id;
      for (const [k, v] of [['role', 'button'], ['tabindex', '0'], ['draggable', 'false'], ['aria-label', mc.id + ' mini crab']]) cv.setAttribute(k, v);
      if (cv.style) Object.assign(cv.style, { pointerEvents: 'auto', cursor: 'grab', touchAction: 'none', transformOrigin: '20px 26px' });
      miniGroupEl.appendChild(cv);
      mc.canvas = mc.el = cv;
      mc._ctx = isFn(cv.getContext) ? (cv._ctx = cv.getContext('2d')) : null;
      mc.lastFrameKey = null;
    };
    const dropPtrCleanup = (e) => {
      if (!isFn(e._pointerCleanup)) return;
      const idx = cleanups.indexOf(e._pointerCleanup);
      if (idx >= 0) cleanups.splice(idx, 1);
      try { e._pointerCleanup(); } catch {}
      e._pointerCleanup = null;
    };
    const clrDomRef = (e) => {
      e._ctx = e.el = e.canvas = e.lastDomX = e.lastDomY = e.lastDomZ = null;
      e.lastDomRot = 0; e.lastDomDirect = e.lastDomDrag = undefined;
    };
    const unmountMiniDom = (mc) => {
      if (!mc.canvas && !mc.el) return;
      dropPtrCleanup(mc);
      zeroCv(mc.canvas, true); rmNode(mc.canvas || mc.el);
      mc.lastFrameKey = null; clrDomRef(mc);
    };
    const syncMiniDom = (bindPtr = true) => {
      for (const mc of miniCrabs) {
        if (miniPileEnabled) {
          const had = !!mc.canvas;
          mountMiniDom(mc);
          if (!had && (vramReclaimed || isVramSleepState())) zeroCv(mc.canvas);
          if (bindPtr && !mc._pointerCleanup && mc.el) bindEntityPointer(mc);
        } else unmountMiniDom(mc);
      }
    };
    if (miniPileEnabled) miniCrabs.forEach(mountMiniDom);

    const createActorDom = (actor, beforeNode = null) => {
      if (actor.el) return;
      const btn = markNoTrOwned(doc.createElement('div'));
      btn.className = 'ag-v2-mascot-actor';
      for (const [k, v] of [['data-mascot-id', actor.id], ['data-no-press-spring', '1'], ['role', 'button'], ['tabindex', '0'], ['draggable', 'false'], ['aria-label', actor.label]]) btn.setAttribute(k, v);
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-mascot-canvas';
      cv.setAttribute('draggable', 'false');
      cv.setAttribute('aria-hidden', 'true');
      cv.width = round(CANVAS_W * dpr);
      cv.height = round(CANVAS_H * dpr);
      if (cv.style) cv.style.transformOrigin = `${(OX + 8) * PX}px ${(OY + 10) * PX}px`;
      btn.appendChild(cv);
      actor.el = btn;
      actor.canvas = cv;
      actor._ctx = isFn(cv.getContext) ? (cv._ctx = cv.getContext('2d')) : null;
      if (beforeNode?.parentNode === hostEl && isFn(hostEl.insertBefore)) hostEl.insertBefore(btn, beforeNode);
      else hostEl.appendChild(btn);
    };

    for (const a of activeMainActors()) createActorDom(a);

    const fxCanvas = markNoTrOwned(doc.createElement('canvas'));
    fxCanvas.className = 'ag-v2-chroma-fx';
    const releaseFxCanvas = () => {
      fxCanvas.width = fxCanvas.height = 0;
      if (fxCanvas.style) { fxCanvas.style.width = fxCanvas.style.height = '0px'; fxCanvas.style.display = 'none'; }
      fxCanvasCleared = true;
    };
    if (fxCanvas.style) Object.assign(fxCanvas.style, { position: 'absolute', left: '0', bottom: '0', pointerEvents: 'none', zIndex: '42', imageRendering: 'pixelated' });
    releaseFxCanvas();
    hostEl.appendChild(fxCanvas);

    // 右侧角落微缩像素栖息地摆件（11 款 crispEdges SVG + 纯 GPU 三层氛围光，0 Canvas 0 innerHTML）
    const habStyleTok = {};
    ensureHabitatStyle(hostEl, habStyleTok);
    const habitatEl = markNoTrOwned(doc.createElement('div'));
    habitatEl.className = 'dsh-prism-habitat-prop';
    habitatEl.setAttribute('aria-hidden', 'true');
    if (habitatEl.style) Object.assign(habitatEl.style, { position: 'absolute', right: '28px', bottom: '2px', width: '24px', height: '30px', pointerEvents: 'none', overflow: 'visible', zIndex: '14', imageRendering: 'pixelated', backgroundRepeat: 'no-repeat', backgroundSize: '24px 30px' });
    hostEl.appendChild(habitatEl);
    let habitatPreview = 'auto', scheduleWatchUntil = 0, lastHabitatKey = '', habModeC = '', habModeAt = -1, habCheckTick = -10;
    const habitatSeed = isFin(options.habitatSeed) ? floor(Number(options.habitatSeed)) : floor(random() * 60);
    const getWallNow = isFn(options.getNow) ? options.getNow : () => Date.now();
    const habSvgCache = {};
    const resolveHabitatMode = (force = false) => {
      if (habitatPreview !== 'auto') return habitatPreview;
      const wNow = getWallNow();
      if (!force && habModeC && abs(wNow - habModeAt) < 1000) return habModeC;
      habModeAt = wNow;
      return (habModeC = resolveHabitatModeForTime(wNow, habitatSeed, scheduleWatchUntil));
    };
    const isLightTheme = () => rootElement?.getAttribute?.('data-ag-cs-theme') === 'light';
    const resolveHabitatToneKey = (lightKind, dark) => {
      if (lightKind === 'warm') return 'amber';
      const r = rootElement, acc = r?.getAttribute?.('data-ag-cs-accent') || 'follow';
      if (acc === 'cobalt' || acc === 'iris' || acc === 'amber' || acc === 'mono') return acc;
      const pal = r?.getAttribute?.('data-ag-cs-palette') || 'obsidian';
      return pal === 'warm' || pal === 'claude' || (!dark && pal === 'obsidian' && r?.getAttribute?.('data-ag-cs-light-preset') === 'alabaster') ? 'warm' : 'default';
    };
    const evalActorHabLight = (a, mode = resolveHabitatMode(), save = false) => {
      const lk = HABITAT_LIGHT_KIND[mode] || null;
      if (!a || !lk) return { lv: 0, dir: 0, tone: 'amber', dark: true, strength: 0 };
      const sw = readStageWidth(), cx = entCx(a), fy = a.stackedOn ? footYOf(a) : (a.y || 0), dk = !isLightTheme();
      const tn = resolveHabitatToneKey(lk, dk), k = `${mode}|${sw}|${round(cx)}|${round(fy)}|${tn}|${dk ? 1 : 0}`;
      if (save && a._habK === k && a._habL) return a._habL;
      const dxH = cx - max(24, sw - 40), dist = max(0, 1 - abs(dxH) / 240), vert = max(0, 1 - abs(fy) / 56);
      const str = dist * (0.45 + 0.55 * dist) * vert * (dk ? 1 : 0.55), lv = round(str * 10);
      const res = { lv, dir: lv > 0 ? clamp(round(-dxH / 42), -2, 2) : 0, tone: tn, dark: dk, strength: round(str * 100) / 100 };
      if (save) { a._habK = k; a._habL = res; }
      return res;
    };
    const buildHabitatSvgUri = (mode) => {
      if (habSvgCache[mode]) return habSvgCache[mode];
      const spr = PROPS[HABITAT_MODES.includes(mode) ? 'hab' + mode[0].toUpperCase() + mode.slice(1) : 'habCactus'];
      if (!spr || !spr.rows) return '';
      const cell = 3, oy = max(0, floor(30 / cell) - spr.rows.length), pal = PALETTES.clawd, rects = [];
      for (let ry = 0; ry < spr.rows.length; ry++) {
        const row = spr.rows[ry], py = (oy + spr.oy + ry) * cell;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx], col = ch !== '.' && ch !== ' ' ? pal[ch] : '';
          if (!col) continue;
          let r = 1;
          while (rx + r < row.length && row[rx + r] === ch) r++;
          rects.push(`<rect x="${(spr.ox + rx) * cell}" y="${py}" width="${cell * r}" height="${cell}" fill="${col}"/>`);
          rx += r - 1;
        }
      }
      return (habSvgCache[mode] = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="30" viewBox="0 0 24 30" shape-rendering="crispEdges">${rects.join('')}</svg>`)}")`);
    };
    const setOptA = (el, k, on, v) => (on ? el?.setAttribute?.(k, v) : el?.removeAttribute?.(k));
    const renderHabitatProp = (force = false) => {
      if (isVramSleepState()) return;
      if (!force && tickIdx - habCheckTick < 10 && lastHabitatKey) return;
      habCheckTick = tickIdx;
      const mode = resolveHabitatMode(force);
      if (!force && mode === lastHabitatKey) return;
      lastHabitatKey = mode;
      const uri = buildHabitatSvgUri(mode);
      if (uri && habitatEl.style) habitatEl.style.backgroundImage = uri;
      habitatEl.setAttribute('data-habitat-mode', mode);
      const lk = HABITAT_LIGHT_KIND[mode] || '';
      setOptA(habitatEl, 'data-habitat-light', Boolean(lk), lk);
    };
    renderHabitatProp(true);

    const resizeStageCvs = () => {
      for (const a of activeMainActors()) {
        if (a?.canvas) { a.canvas.width = round(CANVAS_W * dpr); a.canvas.height = round(CANVAS_H * dpr); }
        if (a?.lastRender) a.lastRender.poseKey = null;
      }
      for (const mc of miniCrabs) {
        if (mc.canvas) { mc.canvas.width = round(40 * dpr); mc.canvas.height = round(32 * dpr); }
        mc.lastFrameKey = null;
      }
    };

    // ── A1 VRAM 0x0 回收与唤醒恢复（document.hidden / park / hostSleep / detached） ──
    const reclaimStageVram = () => {
      if (vramReclaimed) return;
      vramReclaimed = true;
      releaseFxCanvas();
      for (const a of activeMainActors()) {
        zeroCv(a?.canvas);
        if (a?.lastRender) { a.lastRender.poseKey = null; a.lastRender.cw = a.lastRender.ch = 0; }
      }
      for (const mc of miniCrabs) { zeroCv(mc.canvas); mc.lastFrameKey = null; }
    };

    const restoreStageVram = () => {
      const mains = activeMainActors();
      const mainsOk = mains.every((a) => a.canvas && a.canvas.width > 0);
      const minisOk = !miniPileEnabled || miniCrabs.every((mc) => mc.canvas && mc.canvas.width > 0);
      if (!vramReclaimed && mainsOk && minisOk) return false;
      dpr = readDpr();
      vramReclaimed = false;
      resizeStageCvs();
      lastHabitatKey = '';
      return true;
    };

    // ── 多宠统一图腾塔拓扑、抽底重力补位与地面刚体防重叠核心 ─────────────────
    const miniById = new Map(miniCrabs.map((m) => [m.id, m]));
    const getEnt = (id) => (hasOwn(actors, id) ? actors[id] : miniById.get(id) || null);
    const isMiniEnt = (ent) => Boolean(ent?.kind === 'mini');
    const entHalfW = (ent) => (isMiniEnt(ent) ? 13 : 22);
    const mountStepH = (hid, r = null) => { const h = getEnt(hid); return !h || isMiniEnt(h) ? 16 : isMiniEnt(r) ? (h.kind === 'whale' ? 13 : 16) : (h.kind === 'whale' ? 22 : 25); };
    const allActiveEnts = () => (miniPileEnabled ? [...activeMainActors(), ...miniCrabs] : activeMainActors());
    const maxTowerDepthAllowed = () => activeMainActors().length + (miniPileEnabled ? miniCrabs.length : 0);

    const syncStageDpr = () => {
      const nextDpr = readDpr();
      if (nextDpr === dpr) return false;
      dpr = nextDpr;
      resizeStageCvs();
      return true;
    };

    const cleanups = [];
    const bindEvs = (t, evs, on, cap) => {
      const f = t?.[on ? 'addEventListener' : 'removeEventListener'];
      if (isFn(f)) for (const [e, h, o] of evs) f.call(t, e, h, o ?? cap);
    };
    const regEvs = (t, evs, cap) => {
      if (!t || !isFn(t.addEventListener)) return;
      bindEvs(t, evs, true, cap);
      cleanups.push(() => bindEvs(t, evs, false, cap));
    };
    const MASCOT_DRAG_ATTR = 'data-ag-cs-mascot-drag';
    const RESIZE_ATTR = 'data-ag-cs-resizing';
    let rootMascotDragAttr = false;
    const syncMascotDragRootAttr = () => {
      const anyDragging =
        !disposed &&
        (activeMainActors().some((a) => !!a.dragging) ||
          miniCrabs.some((mc) => !!mc.dragging));
      if (rootMascotDragAttr === anyDragging) return;
      rootMascotDragAttr = anyDragging;
      const htmlEl = rootElement;
      if (!htmlEl) return;
      try { setOptA(htmlEl, MASCOT_DRAG_ATTR, anyDragging, '1'); } catch {}
    };
    const initHostW = hostEl.clientWidth;
    let hasMeasuredHostWidth = typeof initHostW === 'number' && initHostW > 0;
    let cachedHostWidth = hasMeasuredHostWidth ? initHostW : 0;
    const isMockHostWidth = hasOwn(hostEl, 'clientWidth');
    let pdOn = false, reboundTm = null, resizeRaf = 0, pendPrevW = 0, pendNextW = 0;
    const isStageResizing = () =>
      Boolean(pdOn || rootElement.getAttribute?.(RESIZE_ATTR) === '1');
    const snapRot = (deg) => {
      const v = Number(deg) || 0;
      return abs(v) < 0.05 ? 0 : round(v * 100) / 100;
    };
    const applyMiniTransform = (mc, tx, ty, tz, rot = 0) => {
      const dom = mc.canvas || mc.el;
      if (!dom || !dom.style) return;
      const nextRot = snapRot(rot);
      if (mc.lastDomX !== tx || mc.lastDomY !== ty || mc.lastDomRot !== nextRot) {
        mc.lastDomX = tx;
        mc.lastDomY = ty;
        mc.lastDomRot = nextRot;
        dom.style.transform = nextRot
          ? `translate3d(${tx}px, ${ty}px, 0) rotate(${nextRot}deg)`
          : `translate3d(${tx}px, ${ty}px, 0)`;
        perfStats.domTransformWrites += 1;
      } else {
        perfStats.domTransformSkips += 1;
      }
      if (tz != null && mc.lastDomZ !== tz) {
        mc.lastDomZ = tz;
        dom.style.zIndex = tz;
      }
    };
    const clearReboundTm = () => { if (reboundTm) { clearTimeout(reboundTm); pendingTimers.delete(reboundTm); reboundTm = null; } };
    const onPd = () => { pdOn = true; }, onPu = () => { pdOn = false; }, pOpt = { capture: true, passive: true };
    regEvs(win, [['pointerdown', onPd, pOpt], ['pointerup', onPu, pOpt], ['pointercancel', onPu, pOpt], ['blur', onPu]]);
    cleanups.push(() => {
      clearReboundTm();
      if (resizeRaf) { try { win?.cancelAnimationFrame?.(resizeRaf); } catch {} resizeRaf = 0; }
    });
    const maxXFor = (w) => entBounds(false, w).hi;
    const miniZ = (m) => (yieldMode === 'peek' ? '8' : m.dragging ? '39' : m.stackedOn ? String(25 + getStackDepth(m.id) * 2) : '25');
    const syncMiniNode = (m, rawX, rawY, rot = 0) => {
      const dom = m.canvas || m.el;
      if (!dom) return;
      const d = syncDirectMotionDomAttr(m, dom), tx = snapCoord(rawX, d), ty = snapCoord(rawY, d);
      if (m.stackedOn) { m.px = tx; m.lastX = round(tx); }
      applyMiniTransform(m, tx, ty, miniZ(m), rot);
    };
    const syncTower = (a, now = nowMs()) => {
      if (isMiniEnt(a)) syncMiniNode(a, isFin(a.px) ? a.px : a.x, (a.y || 0) + (yieldMode === 'peek' && !a.dragging ? MINI_PEEK_Y : 0), a.dragging || a.ballisticActive ? a.rot : 0);
      else applyActorTransform(a, now);
      for (const cid of getTowerMembers(a.id)) {
        if (cid === a.id) continue;
        const r = getEnt(cid);
        if (!r) continue;
        if (isMiniEnt(r)) syncMiniNode(r, entCx(a) - 32, footYOf(r) + (yieldMode === 'peek' && !r.dragging ? PEEK_Y : 0));
        else applyActorTransform(r, now);
      }
    };
    const freeMain = (a) => !!(a?.el && !a.dragging && !a.stackedOn);
    const applyReboundGlide = (a) => {
      if (reducedMotion) return;
      const now = nowMs();
      for (const cid of getTowerMembers(a.id)) {
        const ent = getEnt(cid);
        if (ent?.el?.style) {
          const seq = (ent.glideSeq = (ent.glideSeq || 0) + 1);
          ent.glideUntil = now + 320;
          ent.el.style.transition = 'transform 320ms cubic-bezier(.22,1,.36,1)';
          later(340, () => {
            if (!disposed && ent.glideSeq === seq && ent.el?.style && !ent.lastDomDirect && ent.el.style.transition.includes('320ms')) {
              ent.el.style.transition = '';
              ent.glideUntil = 0;
            }
          });
        }
      }
    };
    const launchRebound = (a, targetCapX) => {
      if (disposed || !freeMain(a) || !a.sideEdgeSnap || a.sidePushOriginX == null) return;
      const ox = a.sidePushOriginX;
      const { lo: minAx, hi: fm } = entBounds(false, max(readStageWidth(), cachedHostWidth));
      const tx = max(minAx, min(ox, targetCapX, fm));
      const dist = tx - a.x;
      a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = 0; a.sideEdgeDirectUntil = 0;
      if (dist >= 28 && !reducedMotion && !findDirectRider(a.id)) {
        const vy0 = -clamp(4.4 + dist / 220, 4.6, 8.2);
        let svy = vy0, sy = 0, sb = 0, sGain = 0, sMul = 1;
        for (let t = 0; t < 160; t++) {
          svy = (svy + 0.44) * 0.988; sMul *= 0.988; sy += svy; sGain += sMul;
          if (sy >= 0) {
            sy = 0;
            if (abs(svy) > 2.4 && sb < 2) { svy *= -0.36; sMul *= 0.82; sb += 1; } else break;
          }
        }
        startEntityBallistic(a, dist / max(1, sGain), vy0, { noSnap: true, reboundTargetX: tx, reboundNoBump: true });
        renderAllFrames();
      } else if (tx > a.x + 1) { a.x = tx; syncTower(a); applyReboundGlide(a); }
      else syncTower(a);
    };
    const planReboundTargets = () => {
      const { lo: minAx, hi: maxAx } = entBounds(false, max(readStageWidth(), cachedHostWidth));
      let capX = maxAx;
      return activeMainActors()
        .filter((a) => freeMain(a) && a.sideEdgeSnap && a.sidePushOriginX != null)
        .sort((u, v) => v.sidePushOriginX - u.sidePushOriginX)
        .map((a) => { const tx = clamp(capX, minAx, a.sidePushOriginX); capX = max(minAx, tx - 56); return { a, tx }; });
    };
    const scheduleRebound = () => {
      clearReboundTm();
      reboundTm = later(120, () => {
        reboundTm = null;
        if (!isStageResizing()) planReboundTargets().forEach(({ a, tx }, idx) => (idx ? later(55 * idx, () => launchRebound(a, tx)) : launchRebound(a, tx)));
      });
    };
    const onStageResizeReleased = () => {
      if (disposed || isStageResizing()) return;
      const plan = planReboundTargets();
      if (!plan.length) return;
      if (plan.some(({ a, tx }) => tx > a.x + 2)) scheduleRebound();
      else plan.forEach(({ a }) => { a.sideEdgeDirectUntil = 0; syncDirectMotionDomAttr(a, a.el); });
    };
    const handleStageWidthResize = (prevW, nw) => {
      if (disposed || !isFin(nw) || nw <= 0 || nw === prevW) return;
      const now = nowMs(), { lo: minAx, hi: nextMaxX } = entBounds(false, nw), mains = activeMainActors(), resizingNow = isStageResizing();
      if (nw < prevW) {
        clearReboundTm();
        if (!mains.some((a) => freeMain(a) && a.x >= nextMaxX - 96)) return;
        const beforeX = mains.map((a) => (a ? a.x : 0)), order = mains.map((_, i) => i).sort((i, j) => beforeX[j] - beforeX[i]);
        let capX = nextMaxX;
        for (const i of order) {
          const a = mains[i];
          if (!freeMain(a)) continue;
          if (a.x > capX) { a.x = capX; capX = max(minAx, capX - 1); } else capX = clamp(a.x - 1, minAx, capX);
        }
        enforceGroundSeparation();
        for (let i = 0; i < mains.length; i++) {
          const a = mains[i];
          if (!freeMain(a)) continue;
          if (a.x < beforeX[i] - 0.5 || a.x >= nextMaxX - 4) {
            if (a.sidePushOriginX == null) a.sidePushOriginX = beforeX[i];
            a.sideEdgeSnap = true; a.sideEdgeOffset = max(0, nextMaxX - a.x);
            a.sideEdgeDirectUntil = now + (resizingNow ? 220 : 180); syncTower(a, now);
          }
        }
        return;
      }
      if (!mains.some((a) => freeMain(a) && a.sideEdgeSnap && a.sidePushOriginX != null)) return;
      let needReb = false;
      const prevMaxX = maxXFor(prevW);
      for (const a of mains) {
        if (!freeMain(a) || !a.sideEdgeSnap || a.sidePushOriginX == null) continue;
        const off = a.sideEdgeOffset || 0;
        if (!reboundTm && a.x < prevMaxX - off - 64) { a.sideEdgeSnap = false; a.sidePushOriginX = null; continue; }
        const tx = clamp(nextMaxX - off, minAx, a.sidePushOriginX);
        if (resizingNow) {
          clearReboundTm();
          a.sideEdgeDirectUntil = now + 220; a.x = tx; syncTower(a, now);
          if (tx >= a.sidePushOriginX - 1) { a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = 0; }
        } else needReb = true;
      }
      if (needReb) scheduleRebound();
    };
    const schedStageResize = (prevW, nw) => {
      if (!pendPrevW) pendPrevW = prevW;
      pendNextW = nw;
      if (resizeRaf) return;
      const flush = () => {
        if (disposed) return;
        resizeRaf = 0;
        const p = pendPrevW, n = pendNextW;
        pendPrevW = pendNextW = 0;
        handleStageWidthResize(p, n);
      };
      if (win && isFn(win.requestAnimationFrame)) resizeRaf = win.requestAnimationFrame(flush);
      else flush();
    };
    if (!isMockHostWidth && typeof ResizeObserver === 'function' && hostEl?.nodeType === 1) {
      try {
        const hostRo = new ResizeObserver((entries) => {
          if (disposed) return;
          const lastEntry = entries?.length ? entries[entries.length - 1] : null;
          const cr = lastEntry?.contentRect;
          // 仅读取 contentRect.width，杜绝折叠/空帧回退读 hostEl.clientWidth 触发同步回流
          const nw = cr && typeof cr.width === 'number' ? round(cr.width) : 0;
          const dprChanged = syncStageDpr();
          if (nw > 0) {
            const prevW = cachedHostWidth || 720;
            hasMeasuredHostWidth = true;
            cachedHostWidth = nw;
            if (nw !== prevW) schedStageResize(prevW, nw);
          }
          if (dprChanged) renderAllFrames();
        });
        hostRo.observe(hostEl);
        cleanups.push(() => hostRo.disconnect());
      } catch {}
    }
    const readStageWidth = () => {
      if (isMockHostWidth) return hostEl.clientWidth || 720;
      if (!hasMeasuredHostWidth) {
        const w = hostEl.clientWidth;
        if (typeof w === 'number' && w > 0) {
          cachedHostWidth = w;
          hasMeasuredHostWidth = true;
        }
      }
      return cachedHostWidth || 720;
    };

    const stageBoundsX = (w = readStageWidth()) => {
      const r = max(14 + (popoverRightWidth > 0 ? min(w - 150, popoverRightWidth + 16) : 0), rightReserveWidth > 0 ? min(max(14, w - 96), rightReserveWidth) : 14);
      const minX = max(14, leftReserveWidth > 0 ? min(max(14, w - r - 82), leftReserveWidth) : 14);
      return { minX, maxX: max(minX + 82, w - r) };
    };
    const entBounds = (mini, w = readStageWidth()) => {
      const { minX, maxX } = stageBoundsX(w), hw = mini ? 13 : 22, off = mini ? 32 : 48, lo = minX + hw - off;
      return { lo, hi: max(lo, maxX - hw - off) };
    };
    const clampActorX = (x) => { const b = entBounds(false); return clamp(x, b.lo, b.hi); };
    const entCx = (ent) => (isMiniEnt(ent) ? 12 + (isFin(ent.px) ? ent.px : ent.x) + 20 : ent.x + 48);
    const setCx = (ent, cx) => {
      const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent), c = clamp(cx, minX + hw, maxX - hw);
      if (isMiniEnt(ent)) { ent.px = c - 32; ent.lastX = round(ent.px); } else ent.x = c - 48;
    };

    const findDirectRider = (holderId) => {
      for (const e of [...activeMainActors(), ...miniCrabs]) {
        if (e.stackedOn === holderId) return e;
      }
      return null;
    };

    const walkStack = (id) => {
      let d = 0, cur = getEnt(id);
      const seen = new Set();
      while (cur?.stackedOn && !seen.has(cur.id)) {
        seen.add(cur.id);
        const base = getEnt(cur.stackedOn);
        if (!base) break;
        d += 1; cur = base;
      }
      return { root: cur, depth: d };
    };
    const getStackDepth = (id) => walkStack(id).depth;
    const getTowerRoot = (id) => walkStack(id).root;

    const getTowerMembers = (anyId) => {
      const root = getTowerRoot(anyId);
      if (!root) return [];
      const chain = [root.id];
      const seen = new Set(chain);
      let curId = root.id;
      while (true) {
        const next = findDirectRider(curId);
        if (!next || seen.has(next.id)) break;
        seen.add(next.id);
        chain.push(next.id);
        curId = next.id;
      }
      return chain;
    };

    const getStackTop = (anyId) => {
      const chain = getTowerMembers(anyId);
      return chain.length ? getEnt(chain[chain.length - 1]) : getEnt(anyId);
    };

    const listAllTowers = () => {
      const out = [];
      const visited = new Set();
      for (const e of allActiveEnts()) {
        if (visited.has(e.id)) continue;
        const chain = getTowerMembers(e.id);
        chain.forEach((cid) => visited.add(cid));
        if (chain.length >= 2) out.push(chain);
      }
      return out;
    };

    const footYOf = (ent) => {
      if (!ent) return 0;
      if (ent.stackedOn) {
        const seen = new Set([ent.id]);
        let cur = ent;
        let yAcc = 0;
        while (cur?.stackedOn && !seen.has(cur.stackedOn)) {
          seen.add(cur.stackedOn);
          const base = getEnt(cur.stackedOn);
          if (!base) break;
          yAcc -= mountStepH(base.id, cur);
          cur = base;
        }
        return (cur ? cur.y || 0 : 0) + yAcc;
      }
      return ent.y || 0;
    };

    const syncStack = () => {
      for (const root of allActiveEnts()) {
        if (root.stackedOn) continue;
        const chain = getTowerMembers(root.id);
        if (chain.length < 2) continue;
        const rootCx = entCx(root);
        let yCursor = root.y || 0;
        for (let i = 1; i < chain.length; i++) {
          const prev = getEnt(chain[i - 1]);
          const rider = getEnt(chain[i]);
          if (!rider || rider.dragging) break;
          yCursor -= mountStepH(prev.id, rider);
          setCx(rider, rootCx);
          rider.y = yCursor;
        }
      }
    };

    const enforceGroundSeparation = (lockedId = null) => {
      const { minX, maxX } = stageBoundsX();
      const groundList = [];
      for (const e of allActiveEnts()) {
        if (e.stackedOn || e.dragging || e.ballisticActive) continue;
        if ((e.y || 0) < -3 || e.leap) continue;
        if (isMiniEnt(e) && e.act && (e.act.type === 'ride' || e.act.type === 'leap' || e.act.type === 'chase' || e.act.type === 'scatter')) continue;
        groundList.push({
          id: e.id,
          ent: e,
          cx: entCx(e),
          halfW: entHalfW(e),
          locked: e.id === lockedId,
        });
      }
      if (groundList.length >= 2) {
        resolveGroundSeparation(groundList, minX, maxX, 6);
        for (const item of groundList) {
          if (!item.locked) setCx(item.ent, item.cx);
        }
      }
      syncStack();
    };

    const spawnChromaBurst = (cx, cy, count = 12, gentle = false) => {
      for (let i = 0; i < count; i++) {
        if (chromaSparks.length >= 48) chromaSparks.shift();
        const ang = gentle
          ? -PI * (0.25 + random() * 0.5)
          : (i / max(1, count)) * PI * 2 + (random() - 0.5) * 0.18;
        const spd = gentle ? 0.6 + random() * 0.9 : 2.2 + (i % 2) * 1.15 + random() * 0.6;
        chromaSparks.push({
          x: cx + (gentle ? (random() - 0.5) * 14 : 0),
          y: cy + (gentle ? -4 - random() * 8 : 0),
          vx: cos(ang) * spd,
          vy: sin(ang) * spd - (gentle ? 0.8 : 1.1),
          life: 0,
          maxLife: gentle ? 6 : 11,
          color: CHROMA_HEX[i % CHROMA_HEX.length],
          size: gentle ? 3 : i % 3 === 0 ? 4 : 3,
        });
      }
    };

    const clampMinis = () => {
      const { lo, hi } = entBounds(true);
      for (const m of miniCrabs) if (!m.dragging && !m.stackedOn && !m.act && !m.leap) { const c = isFin(m.px) ? m.px : m.x; if (c < lo || c > hi) m.px = m.lastX = round(clamp(c, lo, hi)); }
    };

    const getRestPositions = () => {
      const mains = activeMainActors();
      const n = mains.length;
      if (n === 0) return {};
      const w = readStageWidth(), { maxX } = stageBoundsX(w), { lo: minAx } = entBounds(false, w);
      const safeRight = popoverRightWidth > 0 ? max(185, w - popoverRightWidth - 18) : rightReserveWidth > 0 ? maxX + 2 : w - 12;
      const leaderX = clampActorX(safeRight - 82);
      if (n === 1) return { [mains[0].id]: leaderX };
      if (n === 2 && roster.c === 1 && roster.k === 1 && !roster.d && !roster.w) {
        const partnerX = clampActorX(leaderX - 66);
        return camp === 'claude' ? { clawd: leaderX, cat: partnerX } : { cat: leaderX, clawd: partnerX };
      }
      const lead = leaderActor() || mains[0];
      const step = min(62, max(28, floor((leaderX - max(16, minAx)) / max(1, n - 1))));
      const restOrder = mains.filter((a) => a !== lead);
      const pos = { [lead.id]: leaderX };
      restOrder.forEach((a, idx) => {
        pos[a.id] = clampActorX(leaderX - step * (idx + 1));
      });
      return pos;
    };

    const resetHomePositions = (animateWalk = false) => {
      const pos = getRestPositions();
      for (const id of activeMainIds()) {
        const a = actors[id];
        if (a.dragging || a.stackedOn) continue;
        a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = a.sideEdgeDirectUntil = 0;
        const target = pos[id];
        if (animateWalk && !reducedMotion && abs(a.x - target) > 6 && a.y === 0) {
          a.overridePose = 'walk'; a.overrideUntil = nowMs() + 380; a.overrideRot = 0;
        }
        a.x = target;
        if (a.y > 0) a.y = 0;
      }
      clampMinis();
      enforceGroundSeparation();
    };

    resetHomePositions(false);

    const playSeq = (a, steps, then) => { a.seq = steps.map(([pose, ticks, sqW = 0, sqH = 0, lift = 0]) => ({ pose, ticks, sqW, sqH, lift })); a.seqStartTick = tickIdx + 1; a.seqThen = then || null; };
    const seqStep = (a) => {
      if (!a.seq) return null;
      let k = max(0, tickIdx - a.seqStartTick);
      for (const st of a.seq) { if (k < st.ticks) return st; k -= st.ticks; }
      a.seq = null; const then = a.seqThen; a.seqThen = null; if (then) then(); return null;
    };
    const seqTotalMs = (steps) => steps.reduce((s, st) => s + st[1] * TICK, 0) + TICK;
    const landingSteps = (ft) => [['flat', ft, 2, 0], ['idle', 1, -2, 1], ['idle', 1, 2, -1]];
    const hopSteps = (ap) => [['squash', 1, 2, -1, 0], [ap, 1, -1, 1, -2], [ap, 1, 0, 0, -4], [ap, 1, 0, 0, -4], [ap, 1, 0, 0, -2], ['idle', 1, 2, -1, 0]];

    const resolvePoseFor = (actor, now) => {
      if (actor.dragging) return 'dangle';
      if (yieldMode === 'peek') return 'peek';
      const st = seqStep(actor);
      if (st) return st.pose;
      if (actor.overridePose && now < actor.overrideUntil) return actor.overridePose;
      if (actor.overridePose && now >= actor.overrideUntil) {
        actor.overridePose = null;
        actor.overrideRot = 0;
        actor.mirror = false;
        actor.faceDir = null;
        actor.clipParam = null;
      }
      const isWorker = isWorkingActor(actor);
      const clickedAwake = now < (actor.awakeUntil || 0);
      if (hasError && isWorker) return 'angry';
      if (streaming) {
        if (isWorker) return 'write';
        if (clickedAwake) return actor.pose || 'idle';
        return actor.kind === 'cat' || actor.kind === 'whale' ? 'loaf' : 'sleep';
      }
      if (dozing) return 'sleep';
      if (!isWorker && !clickedAwake && (actor.kind === 'cat' || actor.kind === 'whale') && floor(now / 9000) % 2 === 1) return 'loaf';
      return actor.pose || 'idle';
    };

    const effectiveRot = (a, now) => {
      if (a.stackedOn && a.balRot && !a.dragging) return a.balRot;
      return now < a.overrideUntil && a.overrideRot ? a.overrideRot : a.rot;
    };

    const isEntDirectMotion = (ent) => {
      if (!ent) return false;
      const now = nowMs(), rz = isStageResizing();
      const chk = (e, ckY) => e.dragging || e.ballisticActive || e.leap || (e.sideEdgeSnap && rz) || (e.sideEdgeDirectUntil > 0 && now < e.sideEdgeDirectUntil) || (ckY && (e.y || 0) < -0.4);
      if (chk(ent, !ent.stackedOn)) return true;
      const root = ent.stackedOn ? getTowerRoot(ent.id) : null;
      return Boolean(root && root !== ent && chk(root, true));
    };

    const setDomFlag = (el, k, on, prop, a, b) => { if (on) el.setAttribute?.(k, '1'); else el.removeAttribute?.(k); el.style[prop] = on ? a : b; };
    const syncDirectMotionDomAttr = (ent, domEl) => {
      if (!domEl || !domEl.style) return false;
      const direct = isEntDirectMotion(ent), dragNow = !!(ent?.dragging);
      if (ent.lastDomDirect !== direct) { ent.lastDomDirect = direct; setDomFlag(domEl, 'data-direct', direct, 'transition', 'none', ''); }
      if (ent.lastDomDrag !== dragNow) { ent.lastDomDrag = dragNow; setDomFlag(domEl, 'data-dragging', dragNow, 'cursor', 'grabbing', 'grab'); }
      syncMascotDragRootAttr();
      return direct;
    };

    const snapCoord = (v, direct) => (direct ? round(v * 100) / 100 : round(v));

    const applyActorTransform = (actor, now = nowMs()) => {
      if (!actor.el) return;
      let yPx = actor.y;
      if (actor.stackedOn) {
        const root = getTowerRoot(actor.id);
        const worldCx = entCx(root || actor);
        actor.x = clampActorX(worldCx - 48);
        yPx = footYOf(actor) + (yieldMode === 'leap' ? -leapOffsetY : yieldMode === 'peek' && !actor.dragging ? PEEK_Y : 0);
      } else if (yieldMode === 'leap' && !actor.dragging && actor.y === 0) {
        yPx -= leapOffsetY;
      } else if (yieldMode === 'peek' && !actor.dragging) {
        yPx += PEEK_Y;
      }
      const direct = syncDirectMotionDomAttr(actor, actor.el);
      const depth = actor.stackedOn ? getStackDepth(actor.id) : 0;
      const tx = snapCoord(actor.x, direct);
      const ty = snapCoord(yPx + (now < actor.nodUntil ? actor.nodY : 0), direct);
      const tz = yieldMode === 'peek' ? '8' : actor.dragging ? '38' : depth > 0 ? String(24 + depth * 2) : '24';
      if (actor.lastDomX !== tx || actor.lastDomY !== ty) {
        actor.lastDomX = tx;
        actor.lastDomY = ty;
        actor.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        perfStats.domTransformWrites += 1;
      } else {
        perfStats.domTransformSkips += 1;
      }
      // 60fps GPU rot on inner canvas
      const nextRot = snapRot(inspectState ? 0 : effectiveRot(actor, now));
      if (actor.lastDomRot !== nextRot) {
        actor.lastDomRot = nextRot;
        actor.lastRender.lastRot = nextRot;
        if (actor.canvas?.style) actor.canvas.style.transform = nextRot ? `rotate(${nextRot}deg)` : '';
        perfStats.domTransformWrites += 1;
      }
      if (actor.lastDomZ !== tz) {
        actor.lastDomZ = tz;
        actor.el.style.zIndex = tz;
      }
    };

    // ── 待机微动作：随机眨眼 / 呼吸下沉 / 耳尖抖动 / 单钳开合 / 左顾右盼 ──
    const updateIdleFx = (a, pose, now) => {
      // 眨眼计时在任何姿态下推进，仅在可眨眼姿态生效；减少动态时依旧保留
      if (tickIdx >= a.nextBlinkTick) {
        a.blinkTick = tickIdx;
        a.blinkDouble = random() < 0.15;
        a.nextBlinkTick = tickIdx + ticksIn(2400, 6000) + (a.blinkDouble ? 5 : 3);
      }
      const bk = tickIdx - a.blinkTick;
      const blinkSeq = a.blinkDouble ? BLINK_DOUBLE : BLINK_SINGLE;
      const fx = {
        blinkStage: bk >= 0 && bk < blinkSeq.length ? blinkSeq[bk] : null,
        breath: false,
        earTwitch: null,
        clawSnap: null,
        glance: 0,
      };
      const idleNow = pose === 'idle' && !a.seq && !a.dragging;
      if (reducedMotion || !idleNow) {
        // 非待机期间把到期的微动作顺延，避免回到待机瞬间扎堆触发
        if (tickIdx >= a.nextBreathTick) a.nextBreathTick = tickIdx + ticksIn(800, 1800);
        if (tickIdx >= a.nextTwitchTick) a.nextTwitchTick = tickIdx + ticksIn(1500, 4000);
        if (tickIdx >= a.nextSnapTick) a.nextSnapTick = tickIdx + ticksIn(1500, 4000);
        a.glanceDir = 0;
        if (now >= a.nextGlanceAt) a.nextGlanceAt = now + rand(1500, 4000);
        return fx;
      }
      // 呼吸：每 2.8~4.2s 下沉 1 格持续 2 拍
      if (tickIdx >= a.nextBreathTick) {
        a.breathTick = tickIdx;
        a.nextBreathTick = tickIdx + ticksIn(2800, 4200);
      }
      const brk = tickIdx - a.breathTick;
      fx.breath = brk >= 0 && brk < 2;
      if (a.kind === 'cat' || a.kind === 'dragon' || a.kind === 'whale') {
        // 耳尖抖动 / 龙角闪光 / 鲸尾拍浪：6~10s 一次，1~2 拍
        if (tickIdx >= a.nextTwitchTick) {
          a.twitchTick = tickIdx;
          a.twitchLen = random() < 0.5 ? 1 : 2;
          a.twitchSide = random() < 0.5 ? 'L' : 'R';
          a.nextTwitchTick = tickIdx + ticksIn(6000, 10000);
        }
        const tk = tickIdx - a.twitchTick;
        if (tk >= 0 && tk < a.twitchLen) fx.earTwitch = a.twitchSide;
      }
      if (a.kind === 'clawd' || a.kind === 'dragon' || a.kind === 'whale') {
        // 单钳开合 / 龙翼微振 / 鲸鳍轻摆：8~12s 一次，开-合-开-合 共 4 拍
        if (tickIdx >= a.nextSnapTick) {
          a.snapTick = tickIdx;
          a.snapSide = random() < 0.5 ? 'L' : 'R';
          a.nextSnapTick = tickIdx + ticksIn(8000, 12000);
        }
        const sk = tickIdx - a.snapTick;
        if (sk >= 0 && sk < 4 && sk % 2 === 0) fx.clawSnap = a.snapSide;
      }
      // 左顾右盼：随机方向 + 随机驻留，30% 概率回看另一侧
      if (!a.glanceDir && now >= a.nextGlanceAt) {
        a.glanceDir = random() < 0.5 ? -1 : 1;
        a.glanceUntil = now + rand(600, 1800);
        a.glanceSecond = random() < 0.3;
      }
      if (a.glanceDir && now >= a.glanceUntil) {
        if (a.glanceSecond) {
          a.glanceDir = -a.glanceDir;
          a.glanceUntil = now + rand(500, 1400);
          a.glanceSecond = false;
        } else {
          a.glanceDir = 0;
          a.nextGlanceAt = now + rand(4000, 9000);
        }
      }
      fx.glance = a.glanceDir;
      return fx;
    };

    const updateBalance = () => {
      for (const id of activeMainIds()) {
        const top = actors[id], base = top.stackedOn ? getEnt(top.stackedOn) : null;
        const target = base && !reducedMotion && base.prevCx != null ? max(-8, min(8, -(entCx(base) - base.prevCx) * 4)) : 0;
        top.balRot = abs(target) >= abs(top.balRot) ? target : top.balRot * 0.55 + target * 0.45;
        if (abs(top.balRot) < 0.4) top.balRot = 0;
      }
      for (const e of allActiveEnts()) e.prevCx = entCx(e);
    };
    const dozeSymFor = (a) => {
      const offNight = Number(a.phaseOff) || 0, offDay = (offNight * 2 + (a.kind === 'cat' ? 1 : a.kind === 'whale' ? 3 : 0)) % 18;
      if (isLateNight()) return reducedMotion ? 'sleepBubble0' : (tickIdx + offNight) % 12 < 6 ? 'sleepBubble0' : 'sleepBubble1';
      if (reducedMotion) return 'dozeZ1';
      const ph = (tickIdx + offDay) % 18;
      return ph < 4 ? 'dozeZ0' : ph < 8 ? 'dozeZ1' : ph < 12 ? 'dozeZ2' : null;
    };
    const crabRiding = () => miniPileEnabled && miniCrabs.some((mc) => mc.act && mc.act.type === 'ride' && tickIdx >= mc.act.start);
    const miniActPose = (mc, baseSprite, anim) => {
      const act = mc.act;
      if (!act) return null;
      const t = tickIdx - act.start;
      if (t < 0) return null;
      let k0 = t, segIdx = -1;
      for (let i = 0; i < act.segs.length; i++) {
        if (k0 < act.segs[i].ticks) { segIdx = i; break; }
        k0 -= act.segs[i].ticks;
      }
      if (segIdx < 0) { mc.act = null; return null; }
      const seg = act.segs[segIdx], k = (k0 + 1) / seg.ticks;
      const x = seg.x0 + (seg.x1 - seg.x0) * k, y = seg.y0 + (seg.y1 - seg.y0) * k - (seg.arc || 0) * sin(PI * k);
      if (act.abort && act.abort(segIdx)) {
        mc.px = mc.lastX = crabSafeX(x);
        const cy = round(y / 2) * 2;
        mc.y = cy < 0 ? cy : 0;
        mc.act = null;
        if (act.onAbort) act.onAbort();
        if (mc.y < 0) startEntityBallistic(mc, 0, 0, { noSnap: true });
        return null;
      }
      if (seg.x1 !== seg.x0) mc.mirror = seg.x1 < seg.x0;
      else if (seg.face) mc.mirror = seg.face < 0;
      const still = MINI_SPRITES[mc.id], blinking = tickIdx - mc.blinkAt >= 0 && tickIdx - mc.blinkAt < 2;
      let sprite;
      if (seg.sprite === 'walk') sprite = tickIdx % 2 ? anim.walkB : still;
      else if (seg.sprite === 'trick') sprite = anim.trick;
      else if (seg.sprite === 'wave') sprite = reducedMotion || k0 % 4 < 2 ? anim.trick : still;
      else if (seg.sprite === 'sit') sprite = k0 >= 8 && k0 < 14 && k0 % 4 < 2 ? anim.trick : blinking ? miniBlinkFrame(still) : still;
      else sprite = blinking ? miniBlinkFrame(still) : still;
      return { x: round(x), y: round(y / 2) * 2, sprite: sprite || baseSprite, mirror: mc.mirror, hopPx: seg.hop && !reducedMotion && k0 % 4 < 2 ? -2 : 0 };
    };
    const crabHostCenter = (mc) => 12 + mc.lastX + 20;
    const crabSafeX = (x) => { const b = entBounds(true); return clamp(round(x), b.lo, b.hi); };
    const crabMaxX = () => entBounds(true).hi;
    const nearestFreeCrab = (hx) => miniCrabs.filter((mc) => !mc.act || tickIdx - mc.act.start < 0).sort((m1, m2) => abs(crabHostCenter(m1) - hx) - abs(crabHostCenter(m2) - hx))[0] || null;
    const actorFree = (a, now) => !a.dragging && !a.ballisticActive && !a.stackedOn && !a.seq && a.y === 0 && !(a.overridePose === 'dangle' && now < a.overrideUntil);
    const mkSeg = (ticks, x0, x1, sprite, ex) => ({ ticks, x0, x1, y0: 0, y1: 0, sprite, ...ex });
    const crabsWave = () => {
      if (!miniPileEnabled) return;
      miniCrabs.forEach((mc, idx) => {
        if (mc.act && mc.act.type === 'ride') return;
        const x = crabSafeX(mc.lastX);
        mc.act = { type: 'wave', start: tickIdx + 1 + idx * 2, segs: [mkSeg(14, x, x, 'wave', { hop: true })] };
      });
    };
    const scatterCrabsNear = (hx) => {
      if (!miniPileEnabled || reducedMotion) return;
      let hit = 0;
      miniCrabs.forEach((mc, idx) => {
        if (mc.act && mc.act.type === 'ride') return;
        const d = crabHostCenter(mc) - hx;
        if (abs(d) >= 64) return;
        hit = 1;
        const dir = d >= 0 ? 1 : -1, x0 = crabSafeX(mc.lastX), far = crabSafeX(x0 + dir * 26);
        mc.act = {
          type: 'scatter', start: tickIdx + (idx % 2),
          segs: [mkSeg(5, x0, far, 'walk', { arc: 6 }), mkSeg(4, far, far, 'still', { face: -dir }), mkSeg(9, far, x0, 'walk')],
        };
      });
      if (hit) rb('mini_crabs');
    };
    let crabSerial = 0;
    const runCrabChase = (force) => {
      const now = nowMs(), cat = actors.cat || activeMainActors().find((a) => a.kind === 'cat') || activeMainActors()[0];
      if (!cat || !miniPileEnabled || reducedMotion || dozing || !actorFree(cat, now) || (!force && stageBusy())) return false;
      const mc = nearestFreeCrab(cat.x + 48);
      if (!mc) return false;
      const x0 = crabSafeX(mc.lastX), crabLeft = x0 + 32 < cat.x + 48, tx = crabSafeX(crabLeft ? cat.x - 26 : cat.x + 58), catDir = crabLeft ? -1 : 1;
      const dist = abs(tx - x0), approach = clamp(round(dist / 7), 3, 36), flee = clamp(round(dist / 10), 4, 28);
      mc.act = {
        type: 'chase', start: tickIdx + 1,
        segs: [mkSeg(approach, x0, tx, 'walk'), mkSeg(6, tx, tx, 'wave', { face: -catDir }), mkSeg(flee, tx, x0, 'walk', { hop: true })],
      };
      const serial = (crabSerial += 1), t0 = (approach + 1) * TICK;
      const alive = () => serial === crabSerial && !disposed && !reducedMotion && actors[cat.id] === cat && !cat.dragging && !cat.stackedOn && !dozing;
      later(t0, () => { if (alive()) { startClip(cat, 'wow', 500, { sym: 'bang' }); renderAllFrames(); } });
      later(t0 + 500, () => { if (alive()) startClip(cat, 'walk', 1200, { patrolDir: catDir, mirror: catDir > 0, sym: 'spark', symDurationMs: 600 }); });
      later(t0 + 1750, () => { if (alive()) { startClip(cat, 'tilt', 900, { rot: -9, sym: 'q' }); renderAllFrames(); } });
      later(t0 + 2750, () => {
        if (alive() && !stageBusy()) resetHomePositions(true);
      });
      return true;
    };

    // 迷你蟹骑头：走到 Clawd（或任意在场主宠）脚边 → 整格弧线跳上头顶坐一会儿（中途挥手）→ 跳下走回
    const runCrabRide = (force) => {
      const now = nowMs();
      const clawd = actors.clawd || activeMainActors().find((a) => a.kind === 'clawd') || activeMainActors()[0];
      if (!clawd || !miniPileEnabled || reducedMotion || dozing || yieldMode !== 'none') return false;
      if (!actorFree(clawd, now) || findDirectRider(clawd.id)) return false;
      if (!force && stageBusy()) return false;
      const mc = nearestFreeCrab(clawd.x + 48);
      if (!mc) return false;
      const x0 = crabSafeX(mc.lastX);
      const clawdX0 = clawd.x;
      // 宿主头顶（Clawd 33px，cat/dragon/whale 30px）减去迷你蟹脚底距宿主底 11px → -22px / -19px
      const headX = crabSafeX(round(clawd.x + 16));
      const headY = clawd.kind === 'clawd' ? -22 : -19;
      const side = x0 + 32 < clawd.x + 48 ? -1 : 1;
      const sideX = crabSafeX(headX + side * 36);
      const approach = max(1, min(36, round(abs(sideX - x0) / 7)));
      const SIT = 22;
      const act = {
        type: 'ride',
        start: tickIdx + 1,
        segs: [
          mkSeg(approach, x0, sideX, 'walk'),
          mkSeg(4, sideX, headX, 'trick', { y1: headY, arc: 10 }),
          mkSeg(SIT, headX, headX, 'sit', { y0: headY, y1: headY, face: -side }),
          mkSeg(4, headX, sideX, 'trick', { y0: headY, arc: 8 }),
          mkSeg(max(2, approach), sideX, x0, 'walk'),
        ],
        // 宿主被拖走 / 移除 / 起飞 / 位移 / 叠叠乐时，蟹立即放弃骑头回到原位
        abort: (segIdx) =>
          segIdx >= 1 &&
          segIdx <= 3 &&
          (actors[clawd.id] !== clawd ||
            clawd.dragging ||
            clawd.stackedOn ||
            findDirectRider(clawd.id) ||
            clawd.y !== 0 ||
            abs(clawd.x - clawdX0) > 2 ||
            yieldMode !== 'none' ||
            dozing),
        onAbort: () => {
          if (clawd.overridePose === 'carry') clawd.overrideUntil = 0;
        },
      };
      mc.act = act;
      const tLand = (1 + approach + 4) * TICK;
      later(tLand, () => {
        if (mc.act !== act || actors[clawd.id] !== clawd) return;
        startClip(clawd, 'carry', SIT * TICK + 60);
        renderAllFrames();
      });
      later(tLand + (SIT + 4) * TICK, () => {
        if (mc.act !== act || actors[clawd.id] !== clawd) return;
        startClip(clawd, 'happy', 700, { sym: 'spark' });
        renderAllFrames();
      });
      rb('mini_crabs', 0, now);
      return true;
    };

    // 舞台棱镜像素星屑渲染器（无粒子时自动缩回 0×0 释放 GPU 显存纹理，0 常驻开销）
    const stepAndPaintChromaFx = () => {
      if (!chromaSparks.length) {
        if (!fxCanvasCleared || fxCanvas.width || fxCanvas.height) releaseFxCanvas();
        return;
      }
      fxCanvasCleared = false;
      const wCss = max(240, readStageWidth());
      const hCss = 160;
      const tw = round(wCss * dpr);
      const th = round(hCss * dpr);
      if (fxCanvas.style?.display === 'none') fxCanvas.style.display = '';
      if (fxCanvas.width !== tw || fxCanvas.height !== th) {
        fxCanvas.width = tw;
        fxCanvas.height = th;
        if (fxCanvas.style) { fxCanvas.style.width = `${wCss}px`; fxCanvas.style.height = `${hCss}px`; }
      }
      const ctx = fxCanvas._ctx || (fxCanvas._ctx = fxCanvas.getContext('2d'));
      if (!ctx) { chromaSparks.length = 0; releaseFxCanvas(); return; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, wCss, hCss);
      ctx.imageSmoothingEnabled = false;
      for (let i = chromaSparks.length - 1; i >= 0; i--) {
        const sp = chromaSparks[i];
        sp.life += 1;
        if (sp.life > sp.maxLife) { chromaSparks.splice(i, 1); continue; }
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.28;
        ctx.fillStyle = sp.life % 3 === 1 ? '#FFFFFF' : sp.color;
        ctx.fillRect(round(sp.x / PX) * PX, round((hCss - 8 + sp.y) / PX) * PX, sp.size, sp.size);
      }
      if (!chromaSparks.length) releaseFxCanvas();
    };

    let lastChromaStepTick = -1;
    const evalRimQ = (a) => {
      if (!rim.on || !a) return [0, 0];
      const dx = entCx(a) - rim.x, fy = a.stackedOn ? footYOf(a) : (a.y || 0);
      const lv = round(rim.s * max(0, 1 - abs(dx) / 240) * max(0, 1 - abs(fy) / 48) * 5);
      return [lv, lv > 0 ? clamp(round(-dx / 75), -2, 2) : 0];
    };
    const renderAllFrames = (now = nowMs()) => {
      if (isVramSleepState()) { reclaimStageVram(); return; }
      restoreStageVram();
      syncStageDpr();
      renderHabitatProp(false);
      const curHabMode = resolveHabitatMode(false);
      const habLk = HABITAT_LIGHT_KIND[curHabMode] || '';
      const eSig = habLk ? `${curHabMode}|${readStageWidth()}|${isLightTheme() ? 1 : 0}|${resolveHabitatToneKey(habLk, !isLightTheme())}` : curHabMode;
      if (prismaticCoat && !reducedMotion && !dozing && lastChromaStepTick !== tickIdx) {
        lastChromaStepTick = tickIdx;
        if (tickIdx % 3 === 0) chromaPhase = (chromaPhase + 1 / 12) % 1;
      }
      const mains = activeMainActors();
      const hasStack = mains.some((e) => e.stackedOn) || (miniPileEnabled && miniCrabs.some((e) => e.stackedOn));
      if (hasStack) syncStack();
      let movedAny = false;

      for (const id of activeMainIds()) {
        const a = actors[id];
        if (!a || !a.canvas) continue;
        if (a.typeWriteUntil > 0 && tickIdx !== a.typeWriteTick) {
          const twRem = a.typeWriteUntil - now;
          a.typeWriteUntil = 0;
          if (twRem > 0 && !reducedMotion && !dozing && !a.dragging && !a.stackedOn && !(a.overridePose && now < a.overrideUntil)) {
            startClip(a, 'write', twRem, { face: 'left', sym: 'note' });
          }
        }
        let pose = resolvePoseFor(a, now);
        const st = seqStep(a);

        // 待机巡逻位移（每拍定步推进，底下散步时稳稳驮着头顶整串伙伴同步移动）
        if (pose === 'walk' && !a.dragging && !a.stackedOn && !a.leap && now < a.overrideUntil && !reducedMotion && a.walkStepTick !== tickIdx) {
          a.walkStepTick = tickIdx; movedAny = true;
          const { lo, hi } = entBounds(false);
          const stepPx = now < a.passBoostUntil ? 1.4 * 1.55 : 1.4;
          a.x = clamp(a.x + a.patrolDir * stepPx, lo, hi);
          if (a.x <= lo + 2 || a.x >= hi - 2) a.patrolDir *= -1;
          if (hasStack) syncStack();
        }

        // 自动搭便车超时后轻巧侧跳落地
        if (a.stackedOn && a.perchUntil > 0 && now >= a.perchUntil && !a.dragging) {
          a.perchUntil = 0;
          const prevY = footYOf(a);
          const jumpDir = a.kind === 'cat' ? 1 : -1;
          a.stackedOn = null;
          rstEnt(a, { keepFly: true });
          a.y = prevY;
          startEntityBallistic(a, jumpDir * 2.8, -3.6, { noSnap: true });
        }

        // 主动抛物线撑跳越过 / 搭便车跃上（Leapfrog / AutoPerch，峰值 ~26px）
        if (a.leap && !a.dragging) {
          const lp = a.leap;
          const k = min(1, (tickIdx - lp.startTick + 1) / max(1, lp.ticks));
          const cx = lp.cx0 + (lp.cx1 - lp.cx0) * k;
          setCx(a, cx);
          a.y = -round(lp.peak * sin(PI * k));
          pose = k < 1 ? 'spinHop' : 'idle';
          if (k >= 1) {
            a.leap = null;
            a.y = 0;
            if (lp.landOnto) {
              const holder = getEnt(lp.landOnto);
              if (holder && !holder.dragging && getTowerMembers(holder.id).length < maxTowerDepthAllowed()) {
                a.stackedOn = holder.id;
                a.perchUntil = now + 7600;
                a.sym = 'heart';
                a.symUntil = now + 1000;
                playSeq(a, [['happy', 1, 2, -1, 0]]);
                syncStack();
              } else {
                playSeq(a, [['idle', 1, 2, -1, 0]]);
                enforceGroundSeparation();
              }
            } else {
              playSeq(a, [['idle', 1, 2, -1, 0]]);
              enforceGroundSeparation();
            }
          }
          syncStack();
        }

        // 叠叠乐上层失衡：张钳/张爪
        if (a.stackedOn && pose === 'idle' && abs(a.balRot) > 1.5) pose = 'balance';

        const sym =
          inspectState
            ? inspectState.sym || null
            : a.sym && now < a.symUntil
              ? a.sym
              : dozing && pose === 'sleep'
                ? dozeSymFor(a)
                : pose === 'sleep' || pose === 'loaf'
                  ? tickIdx % 8 < 4
                    ? 'z1'
                    : 'z2'
                  : pose === 'angry'
                    ? 'vein'
                    : null;
        const localTick = inspectState
          ? inspectState.tick
          : pose === 'write'
            ? streamTier >= 3
              ? tickIdx
              : floor(tickIdx / 2)
            : tickIdx;
        const fx = updateIdleFx(a, pose, now);
        a.lastFx = fx;
        const hasRider = Boolean(findDirectRider(id));
        const effectivePose = inspectState ? inspectState.pose : hasRider && pose === 'idle' ? 'squash' : pose;
        const sulkJitter = effectivePose === 'sulk' && !reducedMotion && !inspectState ? (tickIdx % 4 < 2 ? 0 : -PX) : 0;
        const liftPx = st?.lift && !reducedMotion ? st.lift * PX : 0;
        const nodOffset = sulkJitter + liftPx;
        let sqW = inspectState ? inspectState.sqW : st ? st.sqW : 0;
        let sqH = inspectState ? inspectState.sqH : st ? st.sqH : 0;
        if (!inspectState && !st && hasRider && pose !== 'idle') sqH = -1;
        a.lastSq = { w: sqW, h: sqH };
        const ftk = tickIdx - a.forceTwitchStart;
        const forcedTwitch = ftk >= 0 && ftk < 4 && ftk !== 2 ? a.forceTwitchSide : null;

        const crystalActive = id === 'clawd' && orchestrator && !hasRider && !crabRiding();
        const cBob = !reducedMotion && floor(tickIdx / 6) % 2 === 1;
        const noSh = a.dragging || a.y < -2 || !!a.stackedOn;
        const blinkStage = inspectState ? null : fx.blinkStage;
        const breath = inspectState ? false : fx.breath;
        const earTwitch = inspectState ? null : forcedTwitch || fx.earTwitch;
        const clawSnap = inspectState ? null : fx.clawSnap;
        const eyeScan = inspectState ? 0 : a.eyeScan || fx.glance;
        const isChromaCat = a.kind === 'cat' && prismaticCoat;
        const phaseBucket = isChromaCat ? round(chromaPhase * 12) : 0;
        const earSparkPhase = isChromaCat ? floor(tickIdx / 2) % 10 : -1;
        const flip = inspectState ? inspectState.mirror : !!a.mirror;
        const snappedTy = round(Number(nodOffset || 0) / PX) * PX;
        const rc = a.lastRender, cw = a.canvas.width, ch = a.canvas.height;
        const ek = !inspectState && !st && !a.dragging && !a.ballisticActive && !a.leap && !(a.y < -3) && (effectivePose === 'idle' || effectivePose === 'sleep' || effectivePose === 'loaf')
          ? [effectivePose, effectivePose === 'idle' ? (a.kind === 'clawd' || reducedMotion ? 0 : floor(localTick / 3) & 1) : effectivePose === 'loaf' && a.kind === 'cat' ? (floor(localTick / 4) & 1) : 0, sym, blinkStage, breath, earTwitch, clawSnap, eyeScan, crystalActive && (cBob ? 2 : 1), noSh, flip, hasRider, isChromaCat && `${phaseBucket}_${earSparkPhase}`, rimSig, eSig, round(a.x), round(a.stackedOn ? footYOf(a) : (a.y || 0))].join('|')
          : null;
        if (ek && rc.poseKey === effectivePose && rc.ek === ek && rc.cw === cw && rc.ch === ch) {
          perfStats.canvasSkips += 1; perfStats.evalSkips += 1; continue;
        }
        const layers = buildClipLayers(a.kind, effectivePose, localTick, {
          clipTick: inspectState ? inspectState.tick : max(0, tickIdx - a.clipStartTick),
          sym, blinkStage, breath, earTwitch, clawSnap,
          clipParam: a.clipParam, reduced: reducedMotion,
          crystal: crystalActive, crystalBob: cBob, eyeScan, noShadow: noSh,
          dir: a.faceDir || (a.vx < 0 || a.patrolDir < 0 ? 'left' : 'right'),
        });

        if (
          isChromaCat &&
          !reducedMotion &&
          (a.dragging || a.leap || a.y < -3 || (st?.lift) || (effectivePose === 'walk' && now < a.overrideUntil))
        ) {
          spawnChromaBurst(entCx(a), footYOf(a) - 6, 1, true);
        }

        const rulerOn = !!(inspectState?.ruler);
        const [bLv, bDir] = inspectState ? [0, 0] : evalRimQ(a);
        const hL = inspectState ? null : a.dragging || a.ballisticActive ? (a._habL || null) : evalActorHabLight(a, curHabMode, true);
        const hLv = hL ? hL.lv : 0, hDir = hL ? hL.dir : 0, hTone = hL ? hL.tone : 'amber', hDark = hL ? hL.dark : true;
        const tintState = `${a.kind}:${crystalActive ? 1 : 0}:${rulerOn ? 1 : 0}:${isChromaCat ? `p${phaseBucket}_${earSparkPhase}` : '0'}${bLv ? `:r${bLv}_${bDir}_${rim.t}_${rim.d ? 1 : 0}` : ''}${hLv ? `:h${hLv}_${hDir}_${hTone}_${hDark ? 1 : 0}` : ''}`;
        const frameIdx = computeLayersFrameIdx(layers);
        rc.ek = ek;
        if (rc.poseKey === effectivePose && rc.frameIdx === frameIdx && rc.flip === flip && rc.tintState === tintState && rc.tyPx === snappedTy && rc.sqW === sqW && rc.sqH === sqH && rc.cw === cw && rc.ch === ch) {
          perfStats.canvasSkips += 1;
        } else {
          Object.assign(rc, { poseKey: effectivePose, frameIdx, flip, tintState, tyPx: snappedTy, sqW, sqH, cw, ch });
          const colorResolver = isChromaCat
            ? (ch, gx, gy, pal) => (ch === '#' ? evalChromaColorAt(gx, gy, chromaPhase, false) : ch === 's' ? evalChromaColorAt(gx, gy, chromaPhase, true) : pal[ch])
            : null;
          const overlayPainter =
            rulerOn || (isChromaCat && (earSparkPhase < 3 || (earSparkPhase >= 5 && earSparkPhase < 8)))
              ? (c2, oxG, oyG, pxS) => {
                  if (isChromaCat && (earSparkPhase < 3 || (earSparkPhase >= 5 && earSparkPhase < 8))) {
                    const leftEar = earSparkPhase < 3, sx = (oxG + (leftEar ? 2 : 13)) * pxS, sy = (oyG - 3) * pxS;
                    c2.fillStyle = '#FFFFFF';
                    c2.fillRect(sx, sy, pxS, pxS);
                    if (earSparkPhase === 1 || earSparkPhase === 6) {
                      c2.fillRect(sx - pxS, sy, pxS, pxS); c2.fillRect(sx + pxS, sy, pxS, pxS);
                      c2.fillRect(sx, sy - pxS, pxS, pxS); c2.fillRect(sx, sy + pxS, pxS, pxS);
                    }
                  }
                  if (rulerOn) { c2.fillStyle = 'rgba(234,67,53,0.92)'; c2.fillRect(0, (oyG + 10) * pxS - 1, (oxG + 20) * pxS, 1); }
                }
              : null;
          const rimPainter = bLv > 0 || hLv > 0
            ? (c2, cw, oxG, oyG, pxS) => {
                if (typeof c2.createRadialGradient !== 'function') return;
                const by = (oyG + 10) * pxS;
                c2.save();
                c2.globalCompositeOperation = 'source-atop';
                const paintG = (gx, gy, r, rx, ry, rw, rh, c0, a0, c1, a1, st1) => {
                  const g = c2.createRadialGradient(gx, gy, 0, gx, gy, r);
                  g.addColorStop(0, `rgba(${c0},${a0.toFixed(3)})`);
                  if (c1) g.addColorStop(st1, `rgba(${c1},${a1.toFixed(3)})`);
                  g.addColorStop(1, `rgba(${c1 || c0},0)`);
                  c2.fillStyle = g; c2.fillRect(rx, max(0, ry), rw, rh);
                };
                if (bLv > 0) {
                  const p = RIM_PALS[rim.t] || RIM_PALS.default, o = rim.d ? 0 : 2, lv = (bLv / 5) * (rim.d ? 1 : 0.65), gx = (oxG + 8) * pxS + bDir * 9;
                  paintG(gx, by + 2, 34, 0, by - 30, cw, 30, p[o], 0.36 * lv, p[o + 1], 0.16 * lv, 0.5);
                  paintG(gx, by, 26, 0, by - pxS, cw, pxS, p[o], 0.3 * lv);
                }
                if (hLv > 0) {
                  const p = RIM_PALS[hTone] || RIM_PALS.amber, o = hDark ? 0 : 2, lv = (hLv / 10) * (bLv > 0 ? 0.85 : 1);
                  const gx = (oxG + 8) * pxS + hDir * 12, gy = (oyG + 6) * pxS;
                  paintG(gx, gy, 32, 0, (oyG - 2) * pxS, cw, 13 * pxS, p[o], 0.42 * lv, p[o + 1], 0.18 * lv, 0.52);
                  if (hDir !== 0) {
                    const ex = (oxG + (hDir > 0 ? 14 : 1)) * pxS;
                    paintG(ex + pxS * 0.5, gy, 20, ex - pxS, (oyG - 1) * pxS, pxS * 3, 11 * pxS, p[o], 0.34 * lv);
                  }
                }
                c2.restore();
              }
            : null;
          renderPixelLayers(a.canvas, dpr, OX, OY, PX, PALETTES[a.kind], layers, {
            ctx: a._ctx, mirror: flip, tyPx: snappedTy, sqW, sqH, rotDeg: 0, colorResolver, overlayPainter, rimPainter,
          });
          perfStats.canvasDraws += 1;
        }
      }

      const nextMiniDisplay = miniPileEnabled ? 'flex' : 'none';
      if (lastMiniDisplay !== nextMiniDisplay) {
        lastMiniDisplay = nextMiniDisplay;
        miniGroupEl.style.display = nextMiniDisplay;
      }
      if (miniPileEnabled) {
        syncMiniDom(true);
        const { lo: crabMinX, hi: crabMaxPx } = entBounds(true);
        if (!reducedMotion && !dozing && yieldMode !== 'peek' && lastCrabStepTick !== tickIdx) {
          lastCrabStepTick = tickIdx;
          const freeCorridorCrabs = miniCrabs.filter((mc) => !mc.dragging && !mc.ballisticActive && !mc.stackedOn && !mc.leap && mc.y === 0);
          const crabEvs = stepMiniCrabCorridor(freeCorridorCrabs, {
            minX: crabMinX,
            maxX: crabMaxPx,
            contactDist: 26,
            nowTick: tickIdx,
          });
          if (crabEvs.length) {
            recordInteraction(crabEvs[0].type, crabEvs[0].pair, now);
          }
        }
        syncStack();
        miniCrabs.forEach((mc, idx) => {
          const anim = MINI_ANIM_FRAMES[mc.id];
          const moving = !reducedMotion && !dozing && yieldMode !== 'peek';

          if (mc.stackedOn && mc.perchUntil > 0 && now >= mc.perchUntil && !mc.dragging) {
            mc.perchUntil = 0; const prevY = footYOf(mc), jumpDir = idx % 2 === 0 ? -1 : 1;
            mc.stackedOn = null; mc.y = prevY;
            startEntityBallistic(mc, jumpDir * 2.8, -3.6, { noSnap: true });
          }
          if (mc.leap && !mc.dragging) {
            const lp = mc.leap, k = min(1, (tickIdx - lp.startTick + 1) / max(1, lp.ticks));
            setCx(mc, lp.cx0 + (lp.cx1 - lp.cx0) * k);
            mc.y = -round(lp.peak * sin(PI * k));
            if (k >= 1) {
              mc.leap = null; mc.y = 0;
              const holder = lp.landOnto ? getEnt(lp.landOnto) : null;
              if (holder && !holder.dragging && getTowerMembers(holder.id).length < maxTowerDepthAllowed()) {
                mc.stackedOn = holder.id; mc.perchUntil = now + 7200; syncStack();
              } else enforceGroundSeparation();
            }
          }
          const cycle = (tickIdx + idx * 7) % 24, isTrick = moving && !mc.stackedOn && cycle >= 18;
          const inBump = moving && tickIdx < mc.bumpUntilTick, inPassHop = moving && tickIdx < mc.passHopUntilTick;
          let sprite = mc.dragging ? (tickIdx % 2 === 0 ? anim.walkB : MINI_SPRITES[mc.id])
            : mc.leap || inBump || (isTrick && !inPassHop) || (mc.stackedOn && cycle >= 20) ? anim.trick
            : !mc.stackedOn && moving && tickIdx % 4 >= 2 ? anim.walkB : MINI_SPRITES[mc.id];
          if (tickIdx >= mc.nextBlink) { mc.blinkAt = tickIdx; mc.nextBlink = tickIdx + ticksIn(2600, 6500); }
          if (!mc.dragging && tickIdx - mc.blinkAt >= 0 && tickIdx - mc.blinkAt < 2 && !isTrick && !inBump) sprite = miniBlinkFrame(sprite);
          const tc = cycle - 18;
          let hopPx = 0;
          if (!mc.dragging && !mc.stackedOn && !mc.leap) {
            if (inPassHop) { const rem = mc.passHopUntilTick - tickIdx; hopPx = rem === 2 || rem === 3 ? -4 : -2; }
            else if (inBump) hopPx = -2;
            else if (moving) hopPx = (isTrick ? (tc === 1 || tc === 2 ? -1 : 0) : (tickIdx + idx * 3) % 14 === 0 ? -1 : 0) * 2;
          }
          const actPos = !mc.dragging && !mc.stackedOn && !mc.leap ? miniActPose(mc, sprite, anim) : null;
          const targetSprite = actPos ? actPos.sprite : sprite, targetMirror = actPos ? !!actPos.mirror : !!(moving && mc.dir < 0);
          const targetTy = actPos ? actPos.hopPx : hopPx, mcDirect = syncDirectMotionDomAttr(mc, mc.canvas);
          let targetX, targetY;
          if (mc.stackedOn && !mc.dragging) {
            targetX = snapCoord(entCx(getTowerRoot(mc.id) || mc) - 32, mcDirect);
            targetY = snapCoord(footYOf(mc) + (yieldMode === 'peek' ? PEEK_Y : 0), mcDirect);
            mc.px = targetX; mc.lastX = round(targetX);
          } else if (actPos) {
            targetX = actPos.x; targetY = actPos.y;
            if (actPos.y === 0) mc.px = mc.lastX = clamp(actPos.x, crabMinX, crabMaxPx);
          } else {
            const rawX = mc.dragging ? mc.px : clamp(moving ? mc.px : (mc.px ?? mc.x), crabMinX, crabMaxPx);
            targetX = snapCoord(rawX, mcDirect);
            targetY = snapCoord((mc.y || 0) + (yieldMode === 'peek' && !mc.dragging && !mc.stackedOn && !mc.leap ? MINI_PEEK_Y : 0), mcDirect);
            mc.lastX = round(targetX);
          }
          const mz = miniZ(mc);
          if (!mc.canvas) return;
          const mKey = `${computeLayersFrameIdx([targetSprite])}|${targetMirror ? 1 : 0}|${targetTy}|${mc.canvas.width}`;
          if (mc.lastFrameKey !== mKey) {
            mc.lastFrameKey = mKey;
            renderPixelLayers(mc.canvas, dpr, 2, 5, 2, PALETTES[mc.id], [targetSprite], { ctx: mc._ctx, mirror: targetMirror, tyPx: targetTy });
          }
          applyMiniTransform(mc, targetX, targetY, mz, mc.dragging || mc.ballisticActive ? mc.rot : 0);
        });
      } else {
        miniCrabs.forEach((mc) => { mc.act = mc.stackedOn = null; mc.dragging = mc.ballisticActive = false; mc.rot = mc.y = 0; });
        syncMascotDragRootAttr();
      }
      const draggingMain = mains.find((a) => a.dragging);
      if (movedAny || draggingMain || hasStack || miniPileEnabled || mains.some((a) => a.leap || a.ballisticActive)) {
        enforceGroundSeparation(draggingMain ? draggingMain.id : (miniCrabs.find((m) => m.dragging) || {}).id || null);
      }
      for (const a of mains) applyActorTransform(a, now);
      if (miniPileEnabled) {
        const miniPeekY = yieldMode === 'peek' ? MINI_PEEK_Y : 0;
        for (const mc of miniCrabs) {
          if (!mc.dragging && !mc.ballisticActive && !mc.stackedOn && !mc.act && !mc.leap && mc.y === 0) {
            syncDirectMotionDomAttr(mc, mc.canvas);
            applyMiniTransform(mc, round(mc.px), miniPeekY, null, 0);
          }
        }
      }
      if (chromaSparks.length || !fxCanvasCleared) stepAndPaintChromaFx();
    };

    const startClip = (actor, pose, durationMs, opts = {}) => {
      const now = nowMs();
      actor.overridePose = pose;
      actor.overrideUntil = now + durationMs;
      actor.overrideRot = opts.rot || 0;
      actor.mirror = !!opts.mirror;
      actor.faceDir = opts.face || null;
      actor.clipParam = opts.param ?? null;
      actor.clipStartTick = tickIdx;
      if (opts.sym) {
        actor.sym = opts.sym;
        actor.symUntil = now + (opts.symDurationMs || durationMs);
      }
      if (opts.patrolDir) actor.patrolDir = opts.patrolDir;
    };

    // 统一清理角色瞬态姿态/物理状态，根治交叉打断导致的残余旋转/镜像/序列卡死
    const rstEnt = (ent, opts = {}) => {
      if (!ent) return;
      if (!opts.keepFly) ent.flying += 1;
      if (!opts.keepBallistic) ent.ballisticActive = false;
      ent.leap = null;
      if (!opts.keepVel) ent.vx = ent.vy = 0;
      ent.rot = 0;
      if (isMiniEnt(ent)) { if (!opts.keepAct) ent.act = null; return; }
      if (!opts.keepPose) { ent.overridePose = null; ent.overrideUntil = 0; }
      ent.typeWriteUntil = 0;
      ent.overrideRot = ent.balRot = 0;
      if (!opts.keepMirror) ent.mirror = false;
      ent.faceDir = ent.clipParam = null;
      if (!opts.keepSeq) ent.seq = ent.seqThen = null;
    };

    // 减少动态开启：中止抛掷/巡逻/序列与星屑，回到静态待机
    function freezeMotion() {
      chromaSparks.length = 0;
      releaseFxCanvas();
      for (const a of activeMainActors()) {
        const keepPose = a.overridePose && a.overridePose !== 'walk' && a.overridePose !== 'dangle';
        rstEnt(a, { keepPose });
        a.passBoostUntil = 0;
        if (!a.stackedOn) a.y = 0;
      }
      miniCrabs.forEach((mc) => {
        rstEnt(mc, { keepAct: Boolean(mc.act && mc.act.type === 'wave') });
        mc.bumpUntilTick = -1;
        mc.passHopUntilTick = -1;
        mc.cooldownTick = -1;
        if (!mc.stackedOn) {
          mc.y = 0;
          mc.px = mc.x;
          mc.lastX = mc.x;
        }
      });
      for (const a of activeMainActors()) {
        if (a.overridePose === 'carry') a.overrideUntil = 0;
      }
      resetHomePositions(false);
    }

    const toggleChromaResonance = (now, targetCat = null) => {
      prismaticCoat = !prismaticCoat;
      writeChromaSaved(prismaticCoat);
      const cat = targetCat || actors.cat || activeMainActors().find((a) => a.kind === 'cat') || leaderActor();
      if (!cat) return;
      rstEnt(cat);
      const catCx = entCx(cat);
      const catFootY = footYOf(cat);
      if (prismaticCoat) {
        spawnChromaBurst(catCx, catFootY - 18, 12, false);
        playSeq(cat, hopSteps('spinHop'));
        cat.sym = 'spark';
        cat.symUntil = now + 1500;
        recordInteraction('chromaAwaken', cat.id, now);
      } else {
        spawnChromaBurst(catCx, catFootY - 16, 6, true);
        startClip(cat, 'groom', 800, { sym: 'note' });
        recordInteraction('chromaRest', cat.id, now);
      }
    };

    const isActorSleepingPose = (a, now = nowMs()) => {
      if (!a || isMiniEnt(a)) return false;
      if (dozing) return true;
      const w = isWorkingActor(a);
      return !w && now >= (a.awakeUntil || 0) && (streaming || ((a.kind === 'cat' || a.kind === 'whale') && floor(now / 9000) % 2 === 1));
    };
    const triggerPoke = (actor, fromPointer) => {
      if (!actor) return;
      const now = nowMs(), woke = Boolean(actor._wokeOnDown || isActorSleepingPose(actor, now));
      actor._wokeOnDown = false;
      if (dozing && !isHostSleeping() && !isDocHidden()) { dozing = false; dAt = 0; lastActivityAt = now; }
      if (woke) actor.awakeUntil = now + 20000;
      markActivity();
      if (fromPointer && woke) {
        actor.flying += 1; actor.seq = null; actor.pokeCount = 0; actor.lastPokeAt = now;
        startClip(actor, 'sulk', 1100, { mirror: true, sym: 'vein' });
        recordInteraction('sleepWakeGrumpy', actor.id, now);
        renderAllFrames(now);
        return;
      }

      if (actor.kind === 'cat') {
        const towerLen = getTowerMembers(actor.id).length;
        if (towerLen >= 2 && (prismaticCoat || (chromaGates.tuned && chromaGates.forged))) {
          while (chromaTapTimes.length && now - chromaTapTimes[0] > 2600) chromaTapTimes.shift();
          chromaTapTimes.push(now);
          if (chromaTapTimes.length >= 4) {
            chromaTapTimes.length = 0;
            actor.pokeCount = 0;
            toggleChromaResonance(now, actor);
            renderAllFrames(now);
            return;
          }
          startClip(actor, 'happy', 550, { sym: 'spark' });
          rb('poke', actor.kind, now);
          renderAllFrames(now);
          return;
        }
      }

      if (now - actor.lastPokeAt > 4500) actor.pokeCount = 0;
      actor.pokeCount += 1;
      actor.lastPokeAt = now;
      const inTower = getTowerMembers(actor.id).length >= 2;

      if (actor.pokeCount === 1) {
        const firstPose =
          actor.kind === 'cat' && random() < 0.45
            ? 'groom'
            : actor.kind === 'dragon' && random() < 0.55
              ? 'dragonFlame'
              : actor.kind === 'whale' && random() < 0.55
                ? 'whaleSpout'
                : 'happy';
        startClip(actor, firstPose, firstPose === 'dragonFlame' || firstPose === 'whaleSpout' ? 1400 : 750, { sym: 'spark' });
        if (fromPointer && !inTower) startEntityBallistic(actor, 0, -4.4, { anticipate: true });
      } else if (actor.pokeCount === 2) {
        // 作废第 1 击可能挂起的 200ms 延迟弹射，防止 jiggle 被滞后弹飞打断
        actor.flying += 1;
        actor.seq = null;
        startClip(actor, 'jiggle', 950, { sym: 'note' });
      } else if (actor.pokeCount === 3) {
        actor.flying += 1;
        startClip(actor, 'tilt', 1100, { rot: -9, sym: 'q' });
      } else if (actor.pokeCount === 4) {
        startClip(actor, 'wow', 950, { sym: 'bang' });
        if (fromPointer && !inTower) startEntityBallistic(actor, 0, -3.2, { anticipate: true });
      } else {
        actor.flying += 1;
        actor.pokeCount = 0;
        startClip(actor, 'sulk', 3200, { mirror: true, sym: 'vein' });
      }
      rb('poke', actor.kind, now);
      renderAllFrames(now);
    };

    // ── 紧凑时间轴剧本表驱动：日常剧场 + 彩蛋 + 合演（Batch 2 Slash 剧场复用此执行器）──
    const DAILY_BASE = 'letter,plant,butterfly,walk'.split(',');
    const DAILY_POOL = {
      clawd: [...'polish,eat,stretch,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
      cat: [...'groom,eatFish,chaseDot,catStretch,yawnStretch'.split(','), ...DAILY_BASE],
      dragon: [...'dragonFlame,polish,eat,stretch,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
      whale: [...'whaleSpout,eatFish,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
    };
    const DAILY_WEIGHTS = { wave: 1.3, yawn: 0.6, yawnStretch: 1.1, dragonFlame: 2.2, whaleSpout: 2.2 };
    const NIGHT_BOOST = new Set(['yawn', 'yawnStretch', 'stretch', 'catStretch']);
    const CLIP_MS = { wave: 1500, yawn: 1300, yawnStretch: 2200, dragonFlame: 2400, whaleSpout: 2400 };
    const isLateNight = () => {
      const h = new Date().getHours();
      return h >= 23 || h < 5;
    };
    const pickDaily = (pool) => {
      const night = isLateNight();
      const ws = pool.map((k) => (DAILY_WEIGHTS[k] ?? 1) * (night && NIGHT_BOOST.has(k) ? 3 : 1));
      let r = random() * ws.reduce((s, w) => s + w, 0);
      for (let i = 0; i < pool.length; i++) {
        r -= ws[i];
        if (r < 0) return pool[i];
      }
      return pool[pool.length - 1];
    };
    const EGGS = ['onFire', 'cheerSticks', 'rickroll', 'siren'];
    const DUETS = [['chatGreet', 0.4], ['lookNod', 0.25], ['catRub', 0.2], ['readAlong', 0.15]];
    const pickDuet = () => {
      let r = random();
      for (const [k, w] of DUETS) if ((r -= w) < 0) return k;
      return 'chatGreet';
    };

    const stageBusy = () =>
      streaming ||
      hasError ||
      yieldMode !== 'none' ||
      activeMainActors().some((a) => a.dragging || a.stackedOn) ||
      miniCrabs.some((m) => m.dragging || m.stackedOn);

    let duetSerial = 0;
    const THEATER_SCRIPTS = {
      lookNod: (ctx) => {
        const mains = ctx.mains;
        const steps = [];
        for (let i = 0; i < mains.length; i += 2) {
          const a = mains[i];
          const b = mains[i + 1];
          if (b) {
            const f = faceToward(a, b);
            steps.push([0, a.id, 'lookNod', 2000, { face: f, param: 5 }]);
            steps.push([0, b.id, 'lookNod', 2000, { face: f === 'right' ? 'left' : 'right', param: 9 }]);
          } else {
            steps.push([0, a.id, 'lookNod', 2000, { face: 'left', param: 5 }]);
          }
        }
        return { dur: 2500, steps };
      },
      readAlong: (ctx) => ({
        dur: 2500,
        steps: ctx.mains.map((a, idx) => [0, a.id, 'readAlong', 1600, idx % 2 === 0 ? { sym: 'note' } : {}]),
      }),
      chatGreet: (ctx) => ({
        dur: 2500,
        steps: [
          ...ctx.mains.map((a) =>
            a.kind === 'dragon'
              ? [0, a.id, 'dragonFlame', 2200, { sym: 'spark' }]
              : a.kind === 'whale'
                ? [0, a.id, 'whaleSpout', 2200, { sym: 'heart' }]
                : a.kind === 'cat'
                  ? [0, a.id, 'chatGreet', 2400, { mirror: true, sym: 'note' }]
                  : [0, a.id, 'chatGreet', 2400, { sym: 'heart' }]
          ),
          [0, 'crabsWave'],
        ],
      }),
      catRub: (ctx) => {
        const cat = ctx.mains.find((a) => a.kind === 'cat');
        const buddy = ctx.mains.find((a) => a !== cat && a.kind === 'clawd') || ctx.mains.find((a) => a !== cat);
        if (!cat || !buddy) return THEATER_SCRIPTS.chatGreet(ctx);
        const dir = buddy.x < cat.x ? -1 : 1;
        const wt = min(16, round(max(0, abs(buddy.x - cat.x) - 46) / 1.4));
        const wm = wt * TICK;
        const steps = [];
        if (wt >= 2) steps.push([0, cat.id, 'walk', wm, { patrolDir: dir }]);
        steps.push([wm, cat.id, 'groom', 1600, { mirror: dir < 0 }]);
        steps.push([wm + 400, buddy.id, 'pet', 1300, { sym: 'heart' }]);
        if (wt >= 2) steps.push([wm + 1700, cat.id, 'walk', wm, { patrolDir: -dir }]);
        steps.push([wm * 2 + 1800, 'resetHome']);
        return { dur: wm * 2 + 2000, steps };
      },
    };

    const runDuet = (name) => {
      const now = nowMs();
      const mains = activeMainActors();
      if (!mains.length) {
        if (miniPileEnabled) { crabsWave(); renderAllFrames(now); }
        return;
      }
      const specFn = THEATER_SCRIPTS[name] || THEATER_SCRIPTS.chatGreet;
      const spec = specFn({ mains, now });
      const serial = (duetSerial += 1);
      duetUntil = now + (spec.dur || 2500);
      const alive = () => serial === duetSerial && !disposed && !stageBusy() && !reducedMotion && !isHostSleeping() && !isWindowBlurred();
      const exec = (step) => {
        const [, who, pose, dur, opts] = step;
        if (who === 'crabsWave') crabsWave();
        else if (who === 'resetHome') resetHomePositions(false);
        else if (isFn(who)) who();
        else if (hasOwn(actors, who) && actors[who]) startClip(actors[who], pose, dur, opts || {});
      };
      for (const st of spec.steps) {
        if (!st[0]) exec(st);
        else later(st[0], () => { if (alive()) { exec(st); renderAllFrames(); } });
      }
      renderAllFrames(now);
    };

    const canTheater = () => !disposed && !dozing && !parked && !isHostDetached() && !isDocHidden() && !isHostSleeping() && !isWindowBlurred() && !isPpOpen();
    const pickNextTheater = () => {
      if (disposed || isHostDetached() || parked) { theaterTimer = 0; return; }
      if (!stageBusy() && !reducedMotion && canTheater()) {
        const now = nowMs();
        const mains = activeMainActors();
        const allIdle = mains.every((a) => !a.overridePose || now >= a.overrideUntil);
        const crabBusy = miniCrabs.some((mc) => mc.act);

        if (!mains.length) {
          if (miniPileEnabled && !crabBusy && random() < 0.35) {
            crabsWave();
            renderAllFrames(now);
          }
        } else if (miniPileEnabled && allIdle && !crabBusy && random() < 0.18) {
          const r = random();
          if (r < 0.4 ? runCrabChase(false) : r < 0.8 ? runCrabRide(false) : (crabsWave(), true)) renderAllFrames(now);
        } else if (allIdle && random() < 0.3) {
          runDuet(pickDuet());
        } else {
          const target = mains[theaterCursor % mains.length];
          theaterCursor += 1;
          if (!target.overridePose || now >= target.overrideUntil) {
            if (random() < 0.06) {
              startClip(target, EGGS[floor(random() * EGGS.length)], 3800);
            } else {
              const clip = pickDaily(DAILY_POOL[target.kind] || DAILY_POOL.clawd);
              startClip(target, clip, CLIP_MS[clip] || 3600, { patrolDir: random() < 0.5 ? -1 : 1 });
              if (clip === 'walk') {
                const walker = target;
                const backOk = () => !stageBusy() && !reducedMotion && actors[walker.id] === walker && !walker.seq && walker.y === 0 && !isHostSleeping();
                later(3700, () => { if (backOk()) startClip(walker, 'walk', 3600, { patrolDir: -walker.patrolDir }); });
                later(7400, () => { if (backOk()) resetHomePositions(true); });
              }
            }
            renderAllFrames(now);
          }
        }
      }
      theaterTimer = canTheater() ? setTimeout(pickNextTheater, 4600 + round(random() * 2600)) : 0;
    };
    const scheduleTheater = (delayMs) => {
      clearTimeout(theaterTimer);
      theaterTimer = canTheater() ? setTimeout(pickNextTheater, delayMs ?? 4600 + round(random() * 2600)) : 0;
    };
    scheduleTheater(3800);

    const trySnapOntoTower = (mover, now = nowMs()) => {
      if (!mover || mover.dragging) return false;
      const moverChain = getTowerMembers(mover.id), maxDepth = maxTowerDepthAllowed(), moverCx = entCx(mover), moverFootY = mover.y || 0, seenRoots = new Set(moverChain);
      for (const cand of allActiveEnts()) {
        const root = getTowerRoot(cand.id);
        if (!root || seenRoots.has(root.id)) continue;
        seenRoots.add(root.id);
        if (root.dragging || root.ballisticActive || root.leap || (root.y || 0) < -4) continue;
        if (!isMiniEnt(root) && now < root.overrideUntil && ['onFire', 'siren', 'spinHop'].includes(root.overridePose)) continue;
        const baseChain = getTowerMembers(root.id);
        if (baseChain.length + moverChain.length > maxDepth) continue;
        const top = getEnt(baseChain[baseChain.length - 1]);
        if (!top || top.dragging || top.ballisticActive || top.leap || ((top.y || 0) < -2 && !top.stackedOn)) continue;
        const perchY = footYOf(top) - mountStepH(top.id, mover);
        if (abs(moverCx - entCx(top)) <= 28 && moverFootY >= perchY - 24 && moverFootY <= perchY + 20) {
          rstEnt(mover, { keepFly: true });
          mover.stackedOn = top.id; mover.y = mover.perchUntil = 0;
          if (!isMiniEnt(mover)) { mover.overridePose = 'happy'; mover.overrideUntil = now + 950; mover.sym = 'heart'; mover.symUntil = now + 1100; playSeq(mover, [['happy', 1, 2, -1]]); }
          syncStack(); rb('tower_stack', 't:' + top.id, now); renderAllFrames(now); return true;
        }
      }
      return false;
    };
    const startGravitySettle = (subRoot, targetHolderId) => {
      if (!subRoot) return;
      const subLen = getTowerMembers(subRoot.id).length;
      const landSettle = (holder, playAnim) => {
        subRoot.ballisticActive = false; subRoot.vx = subRoot.vy = subRoot.rot = subRoot.y = 0;
        if (holder) {
          subRoot.stackedOn = holder.id;
          if (playAnim && !isMiniEnt(subRoot)) playSeq(subRoot, [['idle', 1, 2, -1]]);
          syncStack();
        } else {
          subRoot.stackedOn = null;
          if (playAnim && !isMiniEnt(subRoot)) playSeq(subRoot, landingSteps(1));
          enforceGroundSeparation();
        }
      };
      if (reducedMotion) {
        subRoot.flying += 1;
        const holder = targetHolderId ? getEnt(targetHolderId) : null;
        landSettle(holder && !holder.dragging && getTowerMembers(holder.id).length + subLen <= maxTowerDepthAllowed() ? holder : null, false);
        renderAllFrames(); return;
      }
      const settleId = (subRoot.flying += 1);
      subRoot.ballisticActive = true;
      syncDirectMotionDomAttr(subRoot, isMiniEnt(subRoot) ? subRoot.canvas : subRoot.el);
      let vy = 0.65, prev = nowMs();
      const step = (now) => {
        if (disposed || settleId !== subRoot.flying || subRoot.dragging) { if (disposed || subRoot.dragging) subRoot.ballisticActive = false; return; }
        const k = max(0.5, min(2.5, (now - prev) / 16.6667)); prev = now;
        let holder = targetHolderId ? getEnt(targetHolderId) : null;
        if (holder && (holder.dragging || getTowerMembers(holder.id).includes(subRoot.id) || getTowerMembers(holder.id).length + subLen > maxTowerDepthAllowed())) holder = null;
        const goalY = holder ? footYOf(holder) - mountStepH(holder.id, subRoot) : 0;
        if (isDocHidden() || isHostSleeping() || parked) { landSettle(holder, false); syncTower(subRoot, now); reclaimStageVram(); return; }
        if (holder) { const curCx = entCx(subRoot); setCx(subRoot, curCx + (entCx(holder) - curCx) * min(1, 0.35 * k)); }
        vy = min(14, vy + 0.54 * k); subRoot.y += vy * k; subRoot.vy = vy;
        if (subRoot.y >= goalY) { landSettle(holder, true); syncTower(subRoot, now); renderAllFrames(now); return; }
        syncStack(); syncTower(subRoot, now); rAF(step);
      };
      rAF(step);
    };
    const detachWithGravitySettle = (pulledId) => {
      const pulled = getEnt(pulledId);
      if (!pulled) return;
      const lowerHolderId = pulled.stackedOn || null, upperRider = findDirectRider(pulledId);
      if (upperRider) {
        const riderStartFootY = footYOf(upperRider), riderStartCx = entCx(upperRider);
        upperRider.stackedOn = null; upperRider.perchUntil = 0;
        rstEnt(upperRider, { keepFly: true });
        setCx(upperRider, riderStartCx); upperRider.y = riderStartFootY;
      }
      pulled.stackedOn = null; pulled.perchUntil = 0;
      if (upperRider) startGravitySettle(upperRider, lowerHolderId);
    };
    const dismountRidersSideHop = (baseId) => {
      const chain = getTowerMembers(baseId), idx = chain.indexOf(baseId);
      if (idx < 0 || idx >= chain.length - 1) return false;
      const snapshots = chain.slice(idx + 1).map((id) => getEnt(id)).filter(Boolean).map((r) => ({ r, footY: footYOf(r), cx: entCx(r) }));
      for (const s of snapshots) { s.r.stackedOn = null; s.r.perchUntil = 0; rstEnt(s.r, { keepFly: true }); s.r.y = s.footY; setCx(s.r, s.cx); }
      snapshots.forEach((s, i) => {
        const dir = i % 2 === 0 ? -1 : 1;
        if (reducedMotion) { setCx(s.r, s.cx + dir * (28 + i * 18)); s.r.y = 0; }
        else { const isM = isMiniEnt(s.r); startEntityBallistic(s.r, dir * ((isM ? 2.6 : 2.8) + i * 0.6), (isM ? -3.5 : -3.8) - i * 0.4, { noSnap: true }); }
      });
      if (reducedMotion) { enforceGroundSeparation(); renderAllFrames(); }
      return true;
    };
    const triggerObstacleEncounter = (moverId, obstacleId, forcedAction = null) => {
      const mover = getEnt(moverId), obs = getEnt(obstacleId);
      if (!mover || !obs || mover.id === obs.id) return null;
      const now = nowMs(), obsRoot = getTowerRoot(obs.id) || obs;
      if (obsRoot.id === mover.id) return null;
      const moverCx = entCx(mover), obsCx = entCx(obsRoot), dir = moverCx <= obsCx ? 1 : -1;
      const landCx = obsCx + dir * (entHalfW(obsRoot) + entHalfW(mover) + 12), { minX, maxX } = stageBoundsX(), mHw = entHalfW(mover);
      const canLeap = landCx >= minX + mHw + 2 && landCx <= maxX - mHw - 2, obsTowerLen = getTowerMembers(obsRoot.id).length;
      const canPerch = getTowerMembers(mover.id).length === 1 && obsTowerLen < maxTowerDepthAllowed();
      let action = forcedAction || chooseObstacleAction({ canLeap, canPerch });
      if (action === 'autoPerch' && !canPerch) action = canLeap ? 'leapfrog' : 'greetTurn';
      if (action === 'leapfrog' && !canLeap) action = canPerch ? 'autoPerch' : 'greetTurn';
      if (action === 'leapfrog') {
        const peak = min(62, 26 + max(0, obsTowerLen - 1) * 14);
        rstEnt(mover, { keepFly: true });
        if (reducedMotion) { setCx(mover, landCx); mover.y = 0; enforceGroundSeparation(); }
        else {
          mover.leap = { cx0: moverCx, cx1: landCx, peak, startTick: tickIdx, ticks: 6, landOnto: null };
          if (!isMiniEnt(mover)) { mover.faceDir = dir > 0 ? 'right' : 'left'; mover.sym = 'spark'; mover.symUntil = now + 750; }
        }
      } else if (action === 'autoPerch') {
        const top = getStackTop(obsRoot.id);
        rstEnt(mover, { keepFly: true });
        if (reducedMotion) { mover.stackedOn = top.id; mover.y = 0; mover.perchUntil = now + 7200; syncStack(); }
        else {
          mover.leap = { cx0: moverCx, cx1: entCx(top), peak: max(26, abs(footYOf(top) - mountStepH(top.id, mover)) + 10), startTick: tickIdx, ticks: 5, landOnto: top.id };
          if (!isMiniEnt(obsRoot) && !obsRoot.dragging && !obsRoot.stackedOn) startClip(obsRoot, 'walk', 2800, { patrolDir: dir });
        }
      } else {
        action = 'greetTurn';
        if (isMiniEnt(mover)) { mover.act = null; mover.bumpUntilTick = tickIdx + 6; mover.blinkAt = tickIdx; mover.dir = -dir; setCx(mover, moverCx - dir * 4); }
        else {
          mover.nextBlinkTick = tickIdx; mover.patrolDir = -dir;
          startClip(mover, mover.kind === 'clawd' ? 'wave' : 'tilt', 560, { face: dir > 0 ? 'right' : 'left', sym: 'note', rot: mover.kind === 'cat' ? -8 : 0 });
          later(520, () => { if (!disposed && !stageBusy() && !reducedMotion && !dozing && !mover.dragging && !mover.stackedOn) startClip(mover, 'walk', 2000, { patrolDir: -dir }); });
        }
        if (isMiniEnt(obsRoot)) { obsRoot.bumpUntilTick = tickIdx + 5; obsRoot.blinkAt = tickIdx; }
        else { obsRoot.nextBlinkTick = tickIdx; obsRoot.nodY = PX; obsRoot.nodUntil = now + 180; }
      }
      recordInteraction(action, `${mover.id}->${obsRoot.id}`, now); renderAllFrames(now);
      return action;
    };

    // 统一主宠 + 迷你蟹弹道物理循环
    const launchEntity = (ent, vx0, vy0, bopts = {}) => {
      const mini = isMiniEnt(ent), flightId = (ent.flying += 1);
      const hasReboundTarget = !mini && typeof bopts.reboundTargetX === 'number' && isFin(bopts.reboundTargetX);
      const vLim = mini ? 14 : 18, maxVx = hasReboundTarget ? 64 : vLim;
      let vx = clamp(vx0, -maxVx, maxVx), vy = clamp(vy0, -vLim, vLim), bounces = 0, scattered = false;
      rstEnt(ent, { keepFly: true, keepVel: true, keepBallistic: true });
      ent.ballisticActive = true;
      if (!mini) { ent.reboundNoBump = !!bopts.reboundNoBump; ent.overridePose = 'dangle'; ent.overrideUntil = nowMs() + 3000; }
      syncDirectMotionDomAttr(ent, mini ? ent.canvas : ent.el);
      let prev = nowMs();
      const step = (now) => {
        if (disposed || flightId !== ent.flying || ent.dragging) { if (disposed || ent.dragging) ent.ballisticActive = false; return; }
        if (isDocHidden() || isHostSleeping() || parked) {
          if (hasReboundTarget) ent.x = clampActorX(bopts.reboundTargetX);
          if (!mini) ent.reboundNoBump = false;
          rstEnt(ent, { keepFly: true }); ent.y = 0; enforceGroundSeparation();
          if (!mini) applyActorTransform(ent, now); else syncTower(ent, now);
          reclaimStageVram();
          return;
        }
        const k = max(0.5, min(2.5, (now - prev) / 16.6667)); prev = now;
        vy += (mini ? 0.46 : 0.44) * k;
        const drag = Math.pow(mini ? 0.985 : 0.988, k); vx *= drag; vy *= drag;
        const { lo: mainMinX, hi: mainMaxX } = entBounds(false);
        if (mini) {
          const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent);
          let cx = entCx(ent) + vx * k;
          if (cx < minX + hw) { cx = minX + hw; vx = -0.45 * vx; }
          else if (cx > maxX - hw) { cx = maxX - hw; vx = -0.45 * vx; }
          setCx(ent, cx); ent.y = max(-180, (ent.y || 0) + vy * k);
        } else {
          ent.x += vx * k; ent.y += vy * k;
          if (hasReboundTarget) {
            const targetX = clamp(bopts.reboundTargetX, mainMinX, mainMaxX);
            if ((vx >= 0 && ent.x > targetX) || (vx < 0 && ent.x < targetX)) { ent.x = targetX; vx = 0; }
          }
          if (ent.x < mainMinX) { ent.x = mainMinX; vx = -0.45 * vx; }
          else if (ent.x > mainMaxX) { ent.x = mainMaxX; vx = -0.45 * vx; }
          if (ent.y < -180) { ent.y = -180; vy = -0.45 * vy; }
        }
        ent.vx = vx; ent.vy = vy;
        if (!bopts.noSnap && vy >= 0 && trySnapOntoTower(ent, now)) return;
        if (!mini && !bopts.reboundNoBump) {
          for (const other of activeMainActors()) {
            if (other === ent) continue;
            if (!other.reboundNoBump && !other.dragging && !other.stackedOn && !ent.stackedOn && abs(ent.x - other.x) < 42 && abs(ent.y - other.y) < 22 && ((ent.x < other.x && vx > 0.35) || (ent.x >= other.x && vx < -0.35)) && canTriggerPair('ballistic', now, 650)) {
              const sign = ent.x < other.x ? -1 : 1, incomingVx = vx;
              ent.x = clampActorX(other.x + sign * 42);
              vx = -incomingVx * 0.46; if (abs(vx) < 1.6) vx = sign * 1.8;
              ent.sym = 'sweat'; ent.symUntil = now + 750;
              startClip(other, 'wow', 800, { sym: 'bang', face: sign < 0 ? 'left' : 'right' });
              startEntityBallistic(other, clamp(incomingVx * 0.62 || -sign * 2.6, -7.2, 7.2), -2.7);
              recordInteraction('ballisticBump', `${ent.id}->${other.id}`, now);
              renderAllFrames(now);
              break;
            }
          }
        }
        if (ent.y >= 0) {
          ent.y = 0;
          if (!mini && !scattered) { scattered = true; scatterCrabsNear(ent.x + 48); }
          if (abs(vy) > (mini ? 2.6 : 2.4) && bounces < (mini ? 1 : 2)) {
            vy = -vy * (mini ? 0.32 : 0.36); vx *= mini ? 0.78 : 0.82; bounces += 1;
            if (!mini) playSeq(ent, [['flat', 1, 2, 0]]);
          } else {
            const impact = abs(vy);
            if (hasReboundTarget) ent.x = clamp(bopts.reboundTargetX, mainMinX, mainMaxX);
            if (!mini) ent.reboundNoBump = false;
            rstEnt(ent, { keepFly: true });
            if (!mini) {
              const steps = landingSteps(impact > 1.2 || bounces > 0 ? 2 : 1);
              playSeq(ent, steps);
              if (ent.throws >= 3) { ent.throws = 0; startClip(ent, 'angry', 1400 + seqTotalMs(steps), { sym: 'vein' }); rb('toss_angry', ent.kind, now); }
            }
            enforceGroundSeparation();
            if (!mini) applyActorTransform(ent, now); else syncTower(ent, now);
            renderAllFrames(now);
            return;
          }
        }
        ent.rot = clamp(-vx * 0.65, -14, 14); ent.vx = vx; ent.vy = vy;
        syncStack();
        if (mini) syncTower(ent, now);
        else { applyActorTransform(ent, now); if (resolvePoseFor(ent, now) !== ent.lastRender.poseKey) renderAllFrames(now); }
        rAF(step);
      };
      rAF(step);
    };
    const startEntityBallistic = (ent, vx0, vy0, bopts = {}) => {
      if (!ent) return;
      const mini = isMiniEnt(ent);
      if (!mini && Math.hypot(vx0, vy0) > 2.2) dismountRidersSideHop(ent.id);
      if (reducedMotion) {
        rstEnt(ent, { keepPose: !mini && ent.overridePose !== 'dangle' });
        if (!mini && typeof bopts.reboundTargetX === 'number' && isFin(bopts.reboundTargetX)) ent.x = clampActorX(bopts.reboundTargetX);
        if (bopts.noSnap || !trySnapOntoTower(ent, nowMs())) {
          ent.y = 0; enforceGroundSeparation();
          if (!mini) applyActorTransform(ent); else syncTower(ent);
          renderAllFrames();
        }
        return;
      }
      if (!mini && bopts.anticipate && ent.y === 0 && !ent.stackedOn) {
        const prepId = (ent.flying += 1);
        ent.ballisticActive = false;
        playSeq(ent, [['squash', 2, 2, -1]]);
        later(TICK * 2, () => { if (ent.flying === prepId && !ent.dragging) launchEntity(ent, vx0, vy0, bopts); });
        return;
      }
      launchEntity(ent, vx0, vy0, bopts);
    };

    const dragReleaseHooks = [];
    const releaseAllDrags = () => { for (const fn of dragReleaseHooks) try { fn(); } catch {} };
    let dragRafPending = false, dragRafId = 0, typeRaf = 0;
    const schedTypeRender = () => { if (!disposed && !typeRaf) typeRaf = rAF(() => { typeRaf = 0; if (!disposed) renderAllFrames(); }); };
    const cAF =
      (win && isFn(win.cancelAnimationFrame) && win.cancelAnimationFrame.bind(win)) ||
      (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : null);
    const scheduleDragRender = () => {
      if (dragRafPending || disposed) return;
      dragRafPending = true;
      dragRafId = rAF((frameNow) => {
        dragRafId = 0;
        dragRafPending = false;
        if (!disposed) renderAllFrames(frameNow);
      });
    };

    // ── 投喂彩蛋（右键=甜甜圈 / Alt+左键=热咖啡）：立即消气清 pokeCount 并解除 sulk ──
    const feedActor = (actor, item = 'donut') => {
      if (!actor || isMiniEnt(actor) || disposed) return false;
      const now = nowMs();
      markActivity();
      actor.pokeCount = 0;
      actor.lastPokeAt = 0;
      if (actor.overridePose === 'sulk' || actor.overridePose === 'angry') {
        rstEnt(actor);
      }
      const pose = item === 'coffee' ? 'feedCoffee' : 'feedDonut';
      startClip(actor, pose, 2200, { sym: 'heart' });
      recordInteraction(pose, actor.id, now);
      renderAllFrames(now);
      return true;
    };

    // 统一主宠 + 迷你蟹指针拖拽绑定（主宠附带右键甜甜圈 & Alt+左键热咖啡投喂）
    const bindEntityPointer = (ent) => {
      const mini = isMiniEnt(ent), domNode = mini ? ent.canvas : ent.el, dragThreshold = mini ? 2.5 : 7;
      let downX = 0, downY = 0, startX = 0, startY = 0, cachedA = 0, cachedB = 680;
      let lastMoveT = 0, moved = false, petTimer = 0, petTriggered = false, pid = null, lastEv = null, scaleX = 1, scaleY = 1;
      const bad = (e) => pid != null && e?.pointerId != null && e.pointerId !== pid;
      const endP = (p) => {
        const id = pid ?? p;
        clearTimeout(petTimer);
        if (lastMoveT) { lastMoveT = 0; bindEvs(win, winEvs, false, true); }
        pid = lastEv = null;
        if (id != null) try { ent.el?.releasePointerCapture?.(id); } catch {}
      };
      const onDown = (evt) => {
        if (yieldMode === 'peek' || evt.button !== 0 || (mini && !miniPileEnabled)) return;
        evt.preventDefault(); evt.stopPropagation();
        if (!mini && evt.altKey) { feedActor(ent, 'coffee'); return; }
        if (lastMoveT) onEnd();
        const downNow = nowMs();
        pid = evt.pointerId ?? null; lastEv = null; lastMoveT = pointerTime(evt);
        // Pointer client coordinates are viewport pixels; physics uses unscaled host pixels.
        const hostRect = hostEl.getBoundingClientRect?.();
        scaleX = hostRect?.width > 0 && hostEl.clientWidth > 0 ? hostEl.clientWidth / hostRect.width : 1;
        scaleY = hostRect?.height > 0 && hostEl.clientHeight > 0 ? hostEl.clientHeight / hostRect.height : 1;
        if (pid != null) try { ent.el.setPointerCapture?.(pid); } catch {}
        bindEvs(win, winEvs, true, true);
        if (ent.glideUntil && downNow < ent.glideUntil) {
          ent.glideSeq = (ent.glideSeq || 0) + 1; ent.glideUntil = 0;
          try {
            const er = ent.el?.getBoundingClientRect?.(), hr = hostEl?.getBoundingClientRect?.();
            if (er && hr && isFin(er.left) && isFin(hr.left) && ((isFin(er.width) && er.width > 0) || (isFin(er.right) && er.right > er.left))) {
              if (mini) setCx(ent, er.left - hr.left + 20);
              else ent.x = clampActorX(er.left - hr.left);
            }
          } catch {}
          for (const cid of mini ? [ent.id] : getTowerMembers(ent.id)) {
            const m = getEnt(cid);
            if (!m) continue;
            m.glideSeq = (m.glideSeq || 0) + 1; m.glideUntil = 0;
            if (m.el?.style) m.el.style.transition = '';
          }
          if (!mini) syncTower(ent);
        }
        if (!mini) ent.reboundNoBump = false;
        const b = entBounds(mini);
        cachedA = b.lo; cachedB = b.hi; startX = mini ? entCx(ent) - 32 : ent.x;
        downX = evt.clientX; downY = evt.clientY;
        startY = ent.stackedOn ? footYOf(ent) : ent.y || 0;
        moved = petTriggered = false;
        if (!mini) {
          ent._wokeOnDown = isActorSleepingPose(ent, downNow);
          if (ent._wokeOnDown) ent.awakeUntil = downNow + 20000;
          if (dozing && !isHostSleeping() && !isDocHidden()) { dozing = false; dAt = 0; lastActivityAt = downNow; }
        }
        markActivity(); rstEnt(ent);
        if (!mini) {
          clearTimeout(petTimer);
          petTimer = setTimeout(() => { if (!moved && !disposed) { petTriggered = true; startClip(ent, 'pet', 1100, { sym: 'heart' }); rb('pet', ent.kind); renderAllFrames(); } }, 360);
        }
      };
      const onMove = (evt) => {
        if (!lastMoveT || evt === lastEv || bad(evt)) return;
        lastEv = evt;
        if (evt.buttons != null && !(evt.buttons & 1)) { onEnd(); return; }
        const dxTotal = (evt.clientX - downX) * scaleX, dyTotal = (evt.clientY - downY) * scaleY;
        let justStarted = false;
        if (!moved && Math.hypot(dxTotal, dyTotal) > dragThreshold) {
          moved = justStarted = true; clearTimeout(petTimer); detachWithGravitySettle(ent.id);
          if (!mini) { ent.sideEdgeSnap = false; ent.sidePushOriginX = null; ent.sideEdgeDirectUntil = 0; }
          ent.ballisticActive = false; ent.dragging = true;
          syncDirectMotionDomAttr(ent, domNode); syncMascotDragRootAttr();
        }
        if (!moved) return;
        evt.stopPropagation?.();
        const now = pointerTime(evt), dt = max(4, now - lastMoveT), prevY = justStarted ? startY : (ent.y || 0), nextY = clamp(startY + dyTotal, -180, 0);
        const nextX = clamp(startX + dxTotal, cachedA, cachedB), prevX = justStarted ? startX : mini ? ent.px : ent.x;
        const vx = (ent.vx = ent.vx * 0.4 + ((nextX - prevX) / dt) * 9.6);
        ent.vy = ent.vy * 0.4 + ((nextY - prevY) / dt) * 9.6;
        ent.rot = clamp(-vx * 0.7, -14, 14);
        lastMoveT = now; ent.y = nextY;
        if (mini) { ent.px = nextX; ent.lastX = round(nextX); applyMiniTransform(ent, snapCoord(nextX, true), snapCoord(nextY, true), '39', ent.rot); }
        else { ent.x = nextX; applyActorTransform(ent, now); }
        justStarted ? renderAllFrames(now) : scheduleDragRender();
        if (!mini && !reducedMotion && ent.dragging && ent.y > -22) {
          const av = abs(vx);
          for (const other of activeMainActors()) {
            if (other === ent || other.dragging || other.stackedOn || other.y !== 0 || abs(ent.x - other.x) >= 38) continue;
            if (av >= 2.0 && canTriggerPair('dragBump', now, 750)) {
              const pushDir = vx >= 0 ? 1 : -1;
              startClip(other, 'wow', 750, { sym: 'bang', face: pushDir > 0 ? 'left' : 'right' });
              startEntityBallistic(other, pushDir * min(5.2, av * 0.58), -2.5);
              recordInteraction('dragBump', `${ent.id}->${other.id}`, now); scheduleDragRender(); break;
            } else if (av < 2.0 && canTriggerPair('dragPass', now, 1400)) {
              gaze(other, ent.x < other.x ? 'left' : 'right', 750, false, 'note'); hop(other, 'wave');
              recordInteraction('dragPass', `${ent.id}->${other.id}`, now); scheduleDragRender(); break;
            }
          }
          if (miniPileEnabled && ent.y > -16 && av > 1.4 && canTriggerPair('dragCrab', now, 800) && miniCrabs.some((mc) => !mc.act && !mc.stackedOn && abs(crabHostCenter(mc) - (ent.x + 48)) < 32)) {
            scatterCrabsNear(ent.x + 48); recordInteraction('crabScatter', ent.id, now); scheduleDragRender();
          }
        }
      };
      const onEnd = (evt) => {
        const isUp = evt?.type === 'pointerup';
        if ((!lastMoveT && (isUp || !ent.dragging)) || bad(evt)) return;
        const prevMoveT = lastMoveT, wasDrag = moved || (!isUp && ent.dragging);
        moved = ent.dragging = false;
        endP(evt?.pointerId);
        if (wasDrag) {
          if (!mini) ent._wokeOnDown = false;
          if (!isUp) {
            ent.ballisticActive = false; ent.vx = ent.vy = ent.rot = 0;
            syncMascotDragRootAttr(); syncDirectMotionDomAttr(ent, domNode);
            if (!disposed) startEntityBallistic(ent, 0, 0, { noSnap: true });
            return;
          }
          syncMascotDragRootAttr();
          const pNow = pointerTime(evt);
          if (pNow - prevMoveT > 35) ent.vx = ent.vy = 0;
          if (Math.hypot(ent.vx, ent.vy) < 4.5 && trySnapOntoTower(ent, pNow)) { syncDirectMotionDomAttr(ent, domNode); return; }
          if (!mini) { const w = Date.now(); ent.throws = w - ent.lastThrowAt > 8000 ? 1 : ent.throws + 1; ent.lastThrowAt = w; }
          const mul = mini ? 0.78 : 0.85;
          startEntityBallistic(ent, ent.vx * mul, ent.vy * mul); return;
        }
        if (!isUp) return;
        if (mini) { ent.bumpUntilTick = tickIdx + 6; ent.passHopUntilTick = tickIdx + 4; rb('mini_crabs'); renderAllFrames(); }
        else if (!petTriggered) triggerPoke(ent, true);
      };
      const winEvs = [['pointermove', onMove], ['pointerup', onEnd], ['pointercancel', onEnd]];
      dragReleaseHooks.push(onEnd);
      const onContextMenu = (evt) => { if (!mini && yieldMode !== 'peek') { evt.preventDefault(); evt.stopPropagation(); feedActor(ent, 'donut'); } };
      const onKeyDown = (evt) => {
        if (disposed || yieldMode === 'peek' || ent.dragging || evt.ctrlKey || evt.metaKey || evt.isComposing) return;
        const key = evt.key.length === 1 ? evt.key.toLowerCase() : evt.key;
        if (evt.altKey && key !== 'Enter') return;
        const activation = key === 'Enter' || key === ' ';
        const known = activation || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape', 's'].includes(key) || (!mini && ['p', 'f', 'c'].includes(key));
        if (!known) return;
        evt.preventDefault(); evt.stopPropagation();
        if (evt.repeat && !['ArrowLeft', 'ArrowRight'].includes(key)) return;
        markActivity();
        if (activation) {
          if (mini) { ent.bumpUntilTick = tickIdx + 6; ent.passHopUntilTick = tickIdx + 4; }
          else if (evt.altKey) feedActor(ent, 'coffee');
          else triggerPoke(ent, true);
        } else if (key === 'p') {
          startClip(ent, 'pet', 1100, { sym: 'heart' });
        } else if (key === 'f' || key === 'c') {
          feedActor(ent, key === 'c' ? 'coffee' : 'donut');
        } else if (key === 's') {
          const candidates = allActiveEnts().filter((other) => other !== ent && !getTowerMembers(ent.id).includes(other.id));
          candidates.sort((a, b) => abs(entCx(a) - entCx(ent)) - abs(entCx(b) - entCx(ent)));
          if (candidates[0]) mountOntoStack(ent.id, candidates[0].id);
        } else {
          detachWithGravitySettle(ent.id); rstEnt(ent);
          if (key === 'ArrowUp') { ent.y = -24; startEntityBallistic(ent, 0, -6); }
          else { ent.y = 0; if (key === 'ArrowLeft' || key === 'ArrowRight') setCx(ent, entCx(ent) + (key === 'ArrowLeft' ? -12 : 12)); enforceGroundSeparation(); }
        }
        renderAllFrames();
      };
      const onNativeDrag = (evt) => { evt.preventDefault(); evt.stopPropagation(); };
      domNode.setAttribute('aria-keyshortcuts', mini ? 'Enter Space ArrowLeft ArrowRight ArrowUp ArrowDown S Escape' : 'Enter Space P F C Alt+Enter ArrowLeft ArrowRight ArrowUp ArrowDown S Escape');
      domNode.setAttribute('title', mini ? 'Enter/Space: interact; arrows: move/toss/release; S: stack; Esc: release' : 'Enter/Space: poke; P: pet; F: donut; C or Alt+Enter: coffee; arrows: move/toss/release; S: stack; Esc: release');
      const ptrEvs = [['pointerdown', onDown], ...winEvs, ['lostpointercapture', onEnd], ['keydown', onKeyDown], ['dragstart', onNativeDrag]];
      if (!mini) ptrEvs.push(['contextmenu', onContextMenu]);
      bindEvs(ent.el, ptrEvs, true);
      const unbind = () => {
        endP();
        const idx = dragReleaseHooks.indexOf(onEnd);
        if (idx >= 0) dragReleaseHooks.splice(idx, 1);
        bindEvs(ent.el, ptrEvs, false);
      };
      ent._pointerCleanup = unbind; cleanups.push(unbind);
    };

    const unmountActorDom = (a) => {
      if (!a) return;
      a.stackedOn = null;
      for (const e of [...Object.values(actors), ...miniCrabs]) if (e?.stackedOn === a.id) { e.stackedOn = null; e.y = 0; }
      rstEnt(a); a.dragging = false; a.y = 0;
      dropPtrCleanup(a); zeroCv(a.canvas, 1); rmNode(a.el);
      clrDomRef(a);
      if (a.lastRender) a.lastRender.poseKey = null, a.lastRender.cw = a.lastRender.ch = 0;
    };

    const syncRosterActors = () => {
      const nextSpecs = buildRosterSpecs(roster);
      const nextIds = nextSpecs.map((s) => s.id);
      const nextSet = new Set(nextIds);
      let domChanged = false;
      for (const oldId of activeIds) {
        if (!nextSet.has(oldId)) {
          const oldActor = actors[oldId];
          if (oldActor) unmountActorDom(oldActor);
          delete actors[oldId];
          domChanged = true;
        }
      }
      for (const sp of nextSpecs) {
        let a = actors[sp.id];
        if (!a) {
          a = createActorState(sp.id, sp.kind, sp.label, sp.phaseTicks, sp.phaseOff);
          actors[sp.id] = a;
        }
        if (!a.el) {
          createActorDom(a, fxCanvas);
          if (vramReclaimed || isVramSleepState()) zeroCv(a.canvas);
          bindEntityPointer(a);
          domChanged = true;
        }
      }
      activeIds = nextIds;
      quadEnabled = roster.d > 0 || roster.w > 0;
      miniPileEnabled = !!roster.minis;
      syncMiniDom(true);
      mascotSpec = encodeMascotSpec(roster);
      syncMascotDragRootAttr();
      return domChanged;
    };

    for (const a of activeMainActors()) bindEntityPointer(a);
    if (miniPileEnabled) miniCrabs.forEach((mc) => mc.el && bindEntityPointer(mc));

    const hasDozeTransition = (now) =>
      activeMainActors().some((a) => a.overridePose && now < a.overrideUntil);
    const inTrans = () =>
      [...activeMainActors(), ...miniCrabs].some(
        (e) => e.dragging || e.ballisticActive || e.leap || e.y < -0.4 || abs(e.vy) > 0.01
      ) || !!reboundTm;
    const canDrawNow = () => !isVramSleepState() && !isWindowBlurred() && !isPpOpen();
    const syncPwr = () => {
      if (disposed) return;
      if (isHostDetached() || parked || isDocHidden() || isHostSleeping()) { syncHeartbeat(); reclaimStageVram(); return; }
      if (!isAttrB()) { wb = false; if (dozing) { wakeUp(); return; } }
      syncHeartbeat();
      if (!theaterTimer && currentTickMs > 0 && !dozing && !reducedMotion) scheduleTheater();
      if (canDrawNow()) renderAllFrames();
    };
    const onWBlur = () => {
      if (disposed) return;
      wb = true;
      releaseAllDrags();
      syncHeartbeat();
    };
    const onWFocus = () => { wb = false; syncPwr(); };
    regEvs(win, [['blur', onWBlur], ['focus', onWFocus]]);
    const HAB_THEME_ATTRS = ['data-ag-cs-theme', 'data-ag-cs-accent', 'data-ag-cs-palette', 'data-ag-cs-light-preset'];
    const rootAttrs = [WB, PM, PP_OPEN, PERF_M, RESIZE_ATTR, IGN_RM, MOT_A, ...HAB_THEME_ATTRS];
    {
      let wasResizingAttr = Boolean(rootElement.getAttribute(RESIZE_ATTR) === '1');
      const onRootMut = (records) => {
        if (disposed) return;
        const nowResizingAttr = Boolean(rootElement.getAttribute(RESIZE_ATTR) === '1');
        const resizeEnded = wasResizingAttr && !nowResizingAttr;
        wasResizingAttr = nowResizingAttr;
        if (resizeEnded) onStageResizeReleased();
        if (Array.isArray(records) && records.some((r) => r && (r.attributeName === IGN_RM || r.attributeName === MOT_A))) onReducedChange(reducedMq);
        if (!Array.isArray(records) || records.some((r) => !r || !r.attributeName || r.attributeName === WB || r.attributeName === PM || r.attributeName === PP_OPEN || r.attributeName === PERF_M)) syncPwr();
        else if (records.some((r) => r && HAB_THEME_ATTRS.includes(r.attributeName)) && canDrawNow()) renderAllFrames();
      };
      if (isFn(win.MutationObserver)) {
        try {
          const mo = new win.MutationObserver(onRootMut);
          mo.observe(rootElement, { attributes: true, attributeFilter: rootAttrs });
          cleanups.push(() => mo.disconnect());
        } catch {}
      }
    }

    // ── 生态联动：活动唤醒 / 打盹 / 领衔交接 / 外部事件 notify ───────────────
    const faceToward = (from, to) => (!from || !to || to.x >= from.x ? 'right' : 'left');

    const isQS = (now = nowMs()) => dozing && !stageBusy() && !hasDozeTransition(now) && dAt > 0 && now - dAt >= quietDelay();
    const isHbPaused = (now = nowMs()) => isHostDetached() || parked || isDocHidden() || isHostSleeping() || isPpOpen() || (isWindowBlurred() && (dozing || !inTrans())) || (reducedMotion && !inTrans()) || (isQS(now) && !inTrans());
    const onHeartbeat = () => {
      if (disposed) return;
      const now = nowMs();
      if (isHbPaused(now)) { syncHeartbeat(now); if (isVramSleepState()) reclaimStageVram(); return; }
      tickIdx += 1; updateBalance(); ecoTick(now); renderAllFrames(now); syncHeartbeat(now);
    };
    function syncHeartbeat(now = nowMs()) {
      let targetMs = TICK;
      if (disposed || isHbPaused(now)) targetMs = 0;
      else if (dozing && !stageBusy() && !hasDozeTransition(now)) targetMs = DOZE_TICK;
      if (targetMs === 0 || dozing || reducedMotion) { clearTimeout(theaterTimer); theaterTimer = 0; }
      else if (!theaterTimer) scheduleTheater();
      if (isVramSleepState()) reclaimStageVram();
      if (targetMs === currentTickMs) return;
      if (tickTimer !== null) { clearInterval(tickTimer); tickTimer = null; }
      currentTickMs = targetMs;
      if (targetMs > 0) { tickTimer = setInterval(onHeartbeat, targetMs); if (tickTimer && isFn(tickTimer.unref)) tickTimer.unref(); }
    }
    function wakeUp() {
      if (!dozing) return;
      dozing = false; dAt = 0; lastActivityAt = nowMs(); syncHeartbeat();
      activeMainActors().forEach((a, i) => {
        const go = () => { if (!dozing && actors[a.id] === a) startClip(a, a.kind === 'whale' ? 'whaleSpout' : 'stretch', a.kind === 'whale' ? 1200 : 1100); };
        if (!i) go(); else later(TICK * 2 * i, go);
      });
      renderAllFrames();
    }
    function markActivity() {
      if (!isAttrB()) wb = false;
      lastActivityAt = nowMs();
      if (dozing && !isHostSleeping() && !isWindowBlurred()) wakeUp(); else syncHeartbeat();
    }
    function startDoze(skipYawn) {
      if (dozing) return;
      dozing = true; dAt = nowMs();
      for (const a of activeMainActors()) { a.awakeUntil = a.typeWriteUntil = 0; if (a.overridePose && a.overridePose !== 'dangle') a.overrideUntil = 0; a.eyeScan = 0; }
      if (!skipYawn) {
        const prePose = isLateNight() ? 'nightSip' : 'yawn', preMs = isLateNight() ? 1800 : 1200;
        activeMainActors().forEach((a, idx) => {
          if (!idx) startClip(a, prePose, preMs); else later(400 * idx, () => { if (dozing) startClip(a, prePose, preMs); });
        });
      }
      const now = nowMs(); renderAllFrames(now); syncHeartbeat(now);
    }

    const bumpSeq = (p) => [['squash', 1, 2, -1, 0], [p, 2, -1, 1, -2], ['idle', 1, 1, -1, 0]];

    // 每拍生态检查：忙碌视为活动；空闲超时则打盹；检测自主散步遇障（撑跳越过 / 搭便车 / 礼貌转身）与伙伴碰撞
    const ecoTick = (now) => {
      if (stageBusy()) {
        lastActivityAt = now;
        if (dozing) wakeUp();
        return;
      }
      if (!dozing && now - lastActivityAt > (isLateNight() ? DOZE_AFTER_NIGHT_MS : DOZE_AFTER_MS)) {
        startDoze(false);
        return;
      }
      if (reducedMotion || dozing || now < duetUntil) return;

      const mains = activeMainActors();
      const freeG = (e) => !e.dragging && !e.ballisticActive && !e.stackedOn && !e.leap && e.y === 0;
      const isWalk = (a) => resolvePoseFor(a, now) === 'walk' && now < a.overrideUntil;
      for (let i = 0; i < mains.length; i++) {
        const a = mains[i];
        if (!freeG(a)) continue;
        const aW = isWalk(a);
        for (let j = i + 1; j < mains.length; j++) {
          const b = mains[j];
          if (!freeG(b)) continue;
          const enc = classifyPairEncounter({
            xA: a.x, yA: a.y, walkingA: aW, dirA: a.patrolDir,
            xB: b.x, yB: b.y, walkingB: isWalk(b), dirB: b.patrolDir,
            contactDist: 46, verticalTol: 22,
          });
          if (enc?.kind === 'bump' && canTriggerPair(`mainWalk:${a.id}:${b.id}`, now, 1200)) {
            a.x = clampActorX(a.x - enc.sign * 5);
            b.x = clampActorX(b.x + enc.sign * 5);
            a.faceDir = enc.sign > 0 ? 'right' : 'left';
            b.faceDir = enc.sign > 0 ? 'left' : 'right';
            a.sym = 'bang'; b.sym = 'spark';
            a.symUntil = b.symUntil = now + 850;
            a.overridePose = b.overridePose = 'idle';
            a.overrideUntil = b.overrideUntil = now + 440;
            playSeq(a, bumpSeq('wow'));
            playSeq(b, bumpSeq('tilt'));
            later(420, () => {
              if (disposed || stageBusy() || reducedMotion || dozing) return;
              startClip(a, 'walk', 2200, { patrolDir: -enc.sign });
              startClip(b, 'walk', 2200, { patrolDir: enc.sign });
            });
            recordInteraction('bump', `${a.id}-${b.id}`, now);
            return;
          }
          if (enc?.kind === 'passBy' && canTriggerPair(`mainPass:${a.id}:${b.id}`, now, 1500)) {
            triggerObstacleEncounter((enc.mover === 'A' ? a : b).id, (enc.mover === 'A' ? b : a).id);
            return;
          }
        }
      }

      // 场景 4 · 散步遇障（主宠与自由迷你蟹相遇时触发撑跳越过 / 自动搭便车 / 驻足眨眼转身）
      if (miniPileEnabled) {
        for (const a of mains) {
          if (!freeG(a)) continue;
          const aWalk = isWalk(a);
          for (const mc of miniCrabs) {
            if (!freeG(mc) || mc.act) continue;
            const d = entCx(mc) - entCx(a);
            if (abs(d) < 40 && canTriggerPair(`obs:${a.id}:${mc.id}`, now, 1600)) {
              if (aWalk && d * a.patrolDir > 0) { triggerObstacleEncounter(a.id, mc.id); return; }
              if (d * mc.dir < 0) { triggerObstacleEncounter(mc.id, a.id); return; }
            }
          }
        }
      }
    };

    // 原地整格小跳（减少动态 / 拖拽 / 叠叠乐 / 腾空时跳过，直接回调）
    const hop = (a, airPose, then) => {
      const now = nowMs();
      const partnerOnTop = Boolean(findDirectRider(a.id));
      if (reducedMotion || !actorFree(a, now) || partnerOnTop) {
        if (then) then();
        return;
      }
      playSeq(a, hopSteps(airPose), then);
    };

    // 扫视：转身 + 竖瞳偏向；up=true 时抬头
    const gaze = (a, dir, ms, up = false, sym = null) => {
      const now = nowMs();
      if (a.dragging || (a.overridePose === 'dangle' && now < a.overrideUntil)) return;
      startClip(a, 'gaze', ms, { face: dir === 'left' ? 'left' : 'right', param: up ? 1 : 0, sym: sym || undefined });
    };

    // 领衔位交接：新阵营下蹲小跳交换站位；落地后新阵营全员冒 spark、旧阵营点头，三蟹迎宾挥手
    const campHandoff = (prevCamp = null) => {
      const now = nowMs();
      if (now - lastHandoffAt < 700) return;
      lastHandoffAt = now;
      duetUntil = now + 1200;
      const workers = workingActors();
      const leader = workers[0] || null;
      if (!leader) {
        crabsWave(); rb('camp_handoff', [], now);
        renderAllFrames();
        return;
      }
      rb('camp_handoff', 1, now);
      const prevList = prevCamp ? campActors(prevCamp).filter((a) => !workers.includes(a)) : [];
      const old = prevList[0] || partnerActor();
      const hasOld = Boolean(old && old !== leader);
      const finish = () => {
        if (disposed) return;
        for (const w of workers) startClip(w, 'happy', 900, { sym: 'spark' });
        if (hasOld) startClip(old, 'lookNod', 1300, { face: faceToward(old, leader), param: 2 });
        crabsWave();
        renderAllFrames();
      };
      if (reducedMotion) {
        resetHomePositions(false);
        finish();
        return;
      }
      const jumpers = hasOld ? [...workers, old] : [...workers];
      let pending = jumpers.length;
      const done = () => {
        pending -= 1;
        if (pending === 0) finish();
      };
      for (const a of jumpers) hop(a, 'jiggle', done);
      later(TICK * 2, () => resetHomePositions(false));
    };

    const celebrateDone = () => {
      const mains = activeMainActors();
      if (!mains.length) {
        crabsWave();
        return;
      }
      const workers = workingActors();
      const workerSet = new Set(workers);
      const now = nowMs();
      for (const w of workers) {
        w.sym = 'heart';
        w.symUntil = now + 1500;
      }
      if (reducedMotion) {
        mains.forEach((a) =>
          startClip(
            a,
            workerSet.has(a) ? 'happy' : a.kind === 'whale' ? 'whaleSpout' : 'happy',
            900,
            workerSet.has(a) ? { sym: 'heart' } : {}
          )
        );
        return;
      }
      mains.forEach((a) => hop(a, 'jiggle'));
    };

    // ── 9 大 Slash 指令专属微剧场（2.4~2.8s，演完归零 0fps）──────────────────
    let lastVialWarnAt = 0;
    const SLASH_HANDLERS = {
      plan(workers, partners, fP) {
        for (const w of workers) startClip(w, 'slashPlan', 2600);
        for (const p of partners) {
          startClip(p, 'tilt', 1300, { rot: -8, sym: 'q', face: fP(p) });
          later(1350, () => { if (!disposed && actors[p.id] === p) startClip(p, 'lookNod', 1200, { face: fP(p), param: 2 }); });
        }
      },
      goal(workers, partners) {
        for (const w of workers) startClip(w, 'slashGoal', 2600);
        for (const p of partners) startClip(p, 'salute', 2400, { sym: 'spark' });
      },
      boost(workers, partners) {
        for (const w of workers) {
          startClip(w, 'slashBoost', 2600);
          if (!reducedMotion) { spawnChromaBurst(entCx(w), footYOf(w) - 18, 12, false); hop(w, 'slashBoost'); }
        }
        for (const p of partners) startClip(p, 'wow', 2200, { sym: 'spark' });
      },
      teamwork(workers, partners) {
        for (const w of workers) startClip(w, 'slashTeam', 2800);
        for (const p of partners) startClip(p, 'salute', 2600, { sym: 'spark' });
        if (miniPileEnabled) {
          const mid = round(readStageWidth() * 0.45);
          miniCrabs.forEach((mc, idx) => {
            if (mc.act?.type === 'ride') return;
            const x0 = crabSafeX(mc.lastX), tx = crabSafeX(mid + (idx - 1) * 28);
            mc.act = {
              type: 'wave', start: tickIdx + 1,
              segs: [mkSeg(6, x0, tx, 'walk'), mkSeg(14, tx, tx, 'wave', { hop: true }), mkSeg(6, tx, x0, 'walk')],
            };
          });
        }
      },
      browser(workers, partners) {
        for (const w of workers) {
          const startX = w.x, dir = startX > readStageWidth() * 0.5 ? -1 : 1;
          startClip(w, 'slashBrowser', 2600, { mirror: dir < 0 });
          if (!reducedMotion && !w.stackedOn && !w.dragging) {
            w.x = clampActorX(startX + dir * 28);
            later(2200, () => { if (!disposed && actors[w.id] === w && !w.dragging && !w.stackedOn) resetHomePositions(true); });
          }
        }
        for (const p of partners) startClip(p, 'wow', 2200, { sym: 'spark' });
      },
      compact() {
        for (const a of activeMainActors()) startClip(a, 'slashCompact', 2800, a.kind === 'cat' || a.kind === 'whale' ? { mirror: true } : {});
      },
      schedule(workers, partners, fP) {
        scheduleWatchUntil = getWallNow() + 18e5;
        renderHabitatProp(true);
        for (const w of workers) startClip(w, 'slashSchedule', 2600);
        for (const p of partners) startClip(p, 'lookNod', 2200, { face: fP(p), param: 3 });
      },
      'grill-me'(workers, partners, fP) {
        for (const w of workers) startClip(w, 'slashGrill', 2600);
        for (const p of partners) startClip(p, 'lookNod', 2400, { face: fP(p), param: 4 });
      },
      learn() {
        for (const a of activeMainActors()) startClip(a, a.kind === 'cat' || a.kind === 'dragon' ? 'slashLearnBook' : 'slashLearnBulb', 2600);
      },
    };
    const runSlashTheater = (rawCmd) => {
      const cmd = String(rawCmd || '').replace(/^\/+/, '').trim().toLowerCase();
      const norm = cmd === 'swarm' ? 'teamwork' : cmd;
      const fn = cmd && !disposed && hasOwn(SLASH_HANDLERS, norm) ? SLASH_HANDLERS[norm] : null;
      if (!fn) return false;
      const now = nowMs();
      const workers = workingActors();
      const leader = workers[0] || null;
      const partners = activeMainActors().filter((a) => !workers.includes(a));
      duetUntil = now + 2900;
      fn(workers, partners, (p) => faceToward(p, leader));
      recordInteraction('slash:' + norm, leader ? leader.id : 'minis', now);
      return true;
    };

    const NOTIFY = {
      activity() {},
      'slash-cmd'(p) { if (!runSlashTheater(p?.cmd)) NOTIFY.send(); },
      'effort-tier'(p) {
        const tier = String(p?.tier || '').toLowerCase();
        if (tier !== 'high' && tier !== 'xhigh') return;
        const workers = workingActors();
        if (!workers.length) return;
        for (const w of workers) {
          startClip(w, 'slashBoost', 2200, { sym: 'spark' });
          if (!reducedMotion) spawnChromaBurst(entCx(w), footYOf(w) - 16, 6, true);
        }
        recordInteraction('effort-tier:' + tier, workers[0].id, nowMs());
      },
      'vial-high'() {
        const wallNow = Date.now(), mains = activeMainActors();
        if (wallNow - lastVialWarnAt < 600000 || !mains.length) return;
        lastVialWarnAt = wallNow;
        const leftPet = mains.reduce((best, cur) => (cur.x < best.x ? cur : best), mains[0]);
        if (leftPet.dragging || leftPet.stackedOn) return;
        const origX = leftPet.x;
        if (!reducedMotion) leftPet.x = clampActorX(16);
        startClip(leftPet, 'worry', 2200, { face: 'left', mirror: true, sym: 'sweat' });
        recordInteraction('vial-high', leftPet.id, nowMs());
        later(2300, () => {
          if (!disposed && actors[leftPet.id] === leftPet && !leftPet.dragging && !leftPet.stackedOn) {
            leftPet.x = clampActorX(origX); resetHomePositions(true); renderAllFrames();
          }
        });
      },
      'aura-complete'() {
        const now = nowMs(), mains = activeMainActors();
        if (!mains.length) { crabsWave(); recordInteraction('aura-complete', 'minis', now); return; }
        duetUntil = now + 2200;
        const cat = mains.find((a) => a.kind === 'cat'), clawd = mains.find((a) => a.kind === 'clawd');
        for (const a of mains) {
          if (a.kind === 'dragon') startClip(a, 'dragonFlame', 2000, { sym: 'spark' });
          else if (a.kind === 'whale') startClip(a, 'whaleSpout', 2000, { sym: 'heart' });
          else if (a.kind === 'cat') startClip(a, 'happy', 2000, { face: clawd ? faceToward(a, clawd) : 'left', sym: 'spark' });
          else startClip(a, 'happy', 2000, { face: cat ? faceToward(a, cat) : 'right', sym: 'heart' });
        }
        if (!reducedMotion) mains.forEach((a) => hop(a, 'happy'));
        recordInteraction('aura-complete', mains.length > 2 ? 'multi' : 'clawd-cat', now);
      },
      campSwitch() { campHandoff(); },
      'model-shift'() { chromaGates.tuned = true; for (const w of workingActors()) gaze(w, 'left', 800, true, 'spark'); rb('camp_handoff', 1); },
      'vial-opened'() { chromaGates.tuned = true; activeMainActors().forEach((a) => gaze(a, 'left', 820, false, 'spark')); },
      'code-copied'() {
        chromaGates.forged = true; const now = nowMs();
        for (const w of workingActors()) { w.nodY = PX; w.nodUntil = now + 180; w.sym = 'note'; w.symUntil = now + 850; }
        rb('code_copied', 1, now);
      },
      'files-changed'() { chromaGates.forged = true; for (const w of workingActors()) startClip(w, 'salute', 780, { sym: 'spark' }); rb('files_changed', 1); },
      complete() { chromaGates.forged = true; celebrateDone(); rb('task_complete'); },
      orchestrator(p) { orchestrator = !!p.on; if (orchestrator) { activeMainActors().forEach((a) => gaze(a, 'left', 900, true, 'spark')); rb('camp_handoff', 1); } },
      streamDone(p) {
        if (p.error) { activeMainActors().forEach((a) => startClip(a, 'worry', 1500, { sym: 'sweat' })); return; }
        chromaGates.forged = true; celebrateDone(); rb('task_complete');
      },
      ripple(p) {
        const x = Number(p.x);
        if (!isFin(x)) return;
        for (const a of activeMainActors()) {
          const dir = x < a.x + 48 ? 'left' : 'right';
          gaze(a, dir, 700);
          if (a.kind === 'cat' || a.kind === 'dragon') { a.forceTwitchStart = tickIdx; a.forceTwitchSide = dir === 'left' ? 'L' : 'R'; }
        }
        rb('ripple_gaze');
      },
      send() {
        const workers = workingActors(), leader = workers[0] || null;
        if (!leader) { crabsWave(); rb('send_salute', []); return; }
        for (const w of workers) startClip(w, 'salute', 900, { sym: 'spark' });
        for (const p of activeMainActors()) if (!workers.includes(p)) startClip(p, 'lookNod', 1200, { face: faceToward(p, leader), param: 2 });
        rb('send_salute', 1);
      },
      'host-sleep'(p) { hostSleep = !!(p?.sleep); syncVis(); },
      'roof-land'() {
        if (reducedMotion || dozing || yieldMode === 'peek' || isVramSleepState()) return;
        for (const a of activeMainActors()) if (!a.dragging && !a.seq) startClip(a, 'squash', 240);
      },
    };
    const syncVis = () => { syncHeartbeat(); if (isVramSleepState()) reclaimStageVram(); else if (!isWindowBlurred()) renderAllFrames(); };
    const handleNotify = (event, payload) => {
      if (disposed) return;
      const fn = hasOwn(NOTIFY, event) ? NOTIFY[event] : null;
      if (!fn) return;
      const pl = payload && typeof payload === 'object' ? payload : {};
      if (event === 'host-sleep' || event === 'roof-land') {
        fn(pl);
        if (event === 'roof-land' && !reducedMotion && !dozing && yieldMode !== 'peek' && !isVramSleepState()) renderAllFrames();
        return;
      }
      const wasDozing = dozing; markActivity();
      if (event === 'activity') { if (wasDozing) renderAllFrames(); return; }
      fn(pl); renderAllFrames();
    };
    const onApproach = () => { if (yieldMode !== 'peek' && (dozing || nowMs() - lastActivityAt >= 1000)) markActivity(); };
    regEvs(hostEl, [['pointerenter', onApproach, { passive: true }], ['pointermove', onApproach, { passive: true }]]);
    const onVisibilityChange = () => { if (!disposed) { if (isDocHidden()) releaseAllDrags(); syncVis(); } };
    regEvs(doc, [['visibilitychange', onVisibilityChange]]);
    const mountOntoStack = (riderId, holderId) => {
      const rider = getEnt(riderId), holder = getEnt(holderId);
      if (!rider || !holder || rider.id === holder.id || (!miniPileEnabled && (isMiniEnt(rider) || isMiniEnt(holder)))) return false;
      const top = getStackTop(holder.id);
      if (!top || getTowerMembers(top.id).includes(rider.id) || getTowerMembers(top.id).length + getTowerMembers(rider.id).length > maxTowerDepthAllowed()) return false;
      if (rider.stackedOn) detachWithGravitySettle(rider.id);
      rider.flying += 1; rider.ballisticActive = false; rider.leap = null;
      if (isMiniEnt(rider)) rider.act = null;
      rider.stackedOn = top.id; rider.y = rider.vx = rider.vy = rider.rot = rider.perchUntil = 0;
      if (!isMiniEnt(rider)) { rider.seq = null; startClip(rider, 'happy', 900, { sym: 'heart' }); }
      syncStack(); rb('tower_stack', 't:' + top.id); renderAllFrames(); return true;
    };

    const syncPeekInteractivity = () => {
      const isPeek = yieldMode === 'peek';
      if (hostEl) {
        setOptA(hostEl, 'data-ag-mascot-peek', isPeek, '1');
        if (hostEl.style) { hostEl.style.pointerEvents = isPeek ? 'none' : ''; hostEl.style.zIndex = isPeek ? '8' : ''; }
      }
      if (isPeek) releaseAllDrags();
      for (const a of activeMainActors()) {
        if (!a?.el) continue;
        if (isPeek && !a.dragging) { a.seq = a.overridePose = null; a.overrideUntil = 0; }
        a.el.setAttribute?.('tabindex', isPeek ? '-1' : '0');
        setOptA(a.el, 'aria-hidden', isPeek, 'true');
        if (a.el.style) a.el.style.pointerEvents = isPeek ? 'none' : '';
        applyActorTransform(a, nowMs());
      }
      if (miniGroupEl?.style) miniGroupEl.style.pointerEvents = isPeek ? 'none' : '';
      for (const mc of miniCrabs) {
        if (!mc?.el) continue;
        mc.el.setAttribute('tabindex', isPeek ? '-1' : '0');
        setOptA(mc.el, 'aria-hidden', isPeek, 'true');
        if (mc.el.style) mc.el.style.pointerEvents = isPeek ? 'none' : 'auto';
        const mz = miniZ(mc);
        if (mc.lastDomZ !== mz) {
          mc.lastDomZ = mz;
          if (mc.el.style) mc.el.style.zIndex = mz;
        }
      }
    };

    syncPeekInteractivity();
    renderAllFrames();
    syncHeartbeat();

    const stVec = () => [popoverRightWidth, camp, streaming, streamTier, hasError, yieldMode, leapOffsetY, miniPileEnabled, quadEnabled, orchestrator, reducedMotion, mascotSpec, leftReserveWidth, rightReserveWidth, mode];
    return {
      setState(next = {}) {
        const prev = stVec();
        if (next.mode === 'full' || next.mode === 'eco') {
          mode = next.mode;
          rootElement.setAttribute(PERF_M, mode);
        }
        const { camp: c, streaming: st, streamTier: tr, hasError: er, yieldMode: ym, leapOffsetY: ly, popoverRightWidth: pw, leftReserveWidth: lw, rightReserveWidth: rw, orchestrator: or, reducedMotion: rm, mascot: ms, quadEnabled: qe, miniPileEnabled: mp } = next;
        if (c !== undefined) camp = normalizeCamp(c);
        if (st !== undefined) streaming = !!st;
        if (tr !== undefined) streamTier = Number(tr || 2);
        if (er !== undefined) hasError = !!er;
        if (ym !== undefined) yieldMode = ym || 'none';
        if (ly !== undefined) leapOffsetY = Number(ly || 0);
        if (pw !== undefined) popoverRightWidth = nR(pw);
        if (lw !== undefined) leftReserveWidth = nR(lw);
        if (rw !== undefined) rightReserveWidth = nR(rw);
        if (or !== undefined) orchestrator = !!or;
        if (rm !== undefined) {
          reducedMotion = resolveRm(rm);
          if (reducedMotion && !prev[10]) freezeMotion();
          else if (!reducedMotion && prev[10]) lastActivityAt = nowMs();
        }
        let nextRoster = { ...roster }, rosterFromSpec = false;
        if (ms !== undefined) {
          const parsed = parseMascotSpec(ms);
          if (parsed) { nextRoster = parsed; rosterFromSpec = true; }
        }
        if (!rosterFromSpec) {
          if (qe !== undefined) {
            if (qe) {
              if (!nextRoster.c && !nextRoster.k && !nextRoster.d && !nextRoster.w) nextRoster.c = nextRoster.k = 1;
              nextRoster.d = nextRoster.w = 1;
            } else {
              nextRoster.d = nextRoster.w = 0;
              if (!nextRoster.c && !nextRoster.k) nextRoster.c = nextRoster.k = 1;
            }
          }
          if (mp !== undefined) nextRoster.minis = !!mp;
        }
        roster = nextRoster; mascotSpec = encodeMascotSpec(nextRoster);
        quadEnabled = nextRoster.d > 0 || nextRoster.w > 0; miniPileEnabled = !!nextRoster.minis;
        const cur = stVec();
        if (cur.every((v, i) => v === prev[i])) return;
        if (mascotSpec !== prev[11] || quadEnabled !== prev[8]) {
          if (syncRosterActors()) { resetHomePositions(false); syncPeekInteractivity(); }
        } else if (miniPileEnabled !== prev[7]) {
          syncMiniDom(true);
          syncPeekInteractivity();
        }
        const rChg = leftReserveWidth !== prev[12] || rightReserveWidth !== prev[13];
        if (camp !== prev[1]) {
          markActivity(); campHandoff(prev[1]);
          if (nowMs() - lastHandoffAt > 50) resetHomePositions(popoverRightWidth !== prev[0] || rChg);
        } else if (popoverRightWidth !== prev[0] || miniPileEnabled !== prev[7]) {
          resetHomePositions(popoverRightWidth !== prev[0]);
        } else if (rChg) {
          const { lo, hi } = entBounds(false);
          for (const a of activeMainActors()) if (!a.dragging && !a.stackedOn && (a.x < lo || a.x > hi)) { a.x = clamp(a.x, lo, hi); a.sideEdgeSnap = false; a.sidePushOriginX = null; }
          clampMinis();
          enforceGroundSeparation();
        }
        if (yieldMode !== prev[5] || leapOffsetY !== prev[6]) syncPeekInteractivity();
        if ((streaming || hasError) && dozing && !isHostSleeping() && !isWindowBlurred()) { dozing = false; dAt = 0; lastActivityAt = nowMs(); }
        if (reducedMotion !== prev[10] || streaming !== prev[2] || hasError !== prev[4] || yieldMode !== prev[5] || orchestrator !== prev[9] || mascotSpec !== prev[11]) syncHeartbeat();
        if (mode !== prev[14]) syncHeartbeat();
        renderAllFrames();
      },
      notify: handleNotify,
      stackOnto: mountOntoStack,
      pullFromStack(id, mode = 'settle') {
        const ent = getEnt(id);
        if (!ent) return false;
        if (mode === 'sideHop') return dismountRidersSideHop(ent.id);
        const origCx = entCx(ent);
        detachWithGravitySettle(ent.id); rstEnt(ent); ent.y = 0;
        setCx(ent, origCx - 64); enforceGroundSeparation(); renderAllFrames(); return true;
      },
      triggerObstacle: triggerObstacleEncounter,
      triggerDemo(kind) {
        const now = nowMs(), leader = leaderActor(), partner = partnerActor();
        inspectState = null;
        const stageObs = (mode) => {
          if (!leader || !partner || leader === partner) return;
          partner.stackedOn = leader.stackedOn = null;
          partner.y = leader.y = 0;
          const mid = round((clampActorX(9999) + 16) * 0.48);
          partner.x = clampActorX(mid);
          leader.x = clampActorX(mid - 50);
          triggerObstacleEncounter(leader.id, partner.id, mode);
        };
        const DEMO = {
          doze: () => startDoze(true),
          wake: markActivity,
          theater: () => { markActivity(); runDuet(pickDuet()); },
          campSwitch: () => {
            markActivity();
            const prevC = camp;
            const presentCamps = ['claude', 'gemini', 'gpt', 'deepseek'].filter((c) => campActors(c).length > 0);
            const order = presentCamps.length >= 2 ? presentCamps : quadEnabled ? ['claude', 'gemini', 'gpt', 'deepseek'] : ['claude', 'gemini'];
            camp = order[(order.indexOf(camp) + 1) % order.length];
            lastHandoffAt = 0;
            campHandoff(prevC);
          },
          streamDone: () => { markActivity(); NOTIFY.streamDone({ error: false }); },
          crabRide: () => { markActivity(); miniPileEnabled = true; roster.minis = true; mascotSpec = encodeMascotSpec(roster); syncMiniDom(true); resetHomePositions(false); runCrabRide(true); },
          bump: () => {
            markActivity();
            const mains = activeMainActors();
            const c = actors.clawd || mains[0];
            const k = (actors.cat && actors.cat !== c ? actors.cat : mains.find((a) => a !== c)) || null;
            if (!c || !k) return;
            const mid = round((clampActorX(9999) + 16) * 0.46);
            c.stackedOn = k.stackedOn = null; c.y = k.y = 0;
            c.x = clampActorX(mid - 20); k.x = clampActorX(mid + 20);
            c.sym = 'bang'; k.sym = 'spark'; c.symUntil = k.symUntil = now + 900;
            playSeq(c, bumpSeq('wow')); playSeq(k, bumpSeq('tilt'));
            recordInteraction('bump', `${c.id}-${k.id}`, now);
          },
          passBy: () => { markActivity(); stageObs('leapfrog'); },
          leapfrog: () => stageObs('leapfrog'),
          autoPerch: () => stageObs('autoPerch'),
          greetTurn: () => stageObs('greetTurn'),
          stack: () => {
            if (partner && leader && partner !== leader) mountOntoStack(partner.id, leader.id);
            else if (miniPileEnabled && miniCrabs.length >= 2) mountOntoStack(miniCrabs[1].id, miniCrabs[0].id);
          },
          unstack: () => {
            for (const e of allActiveEnts()) { e.stackedOn = null; e.perchUntil = 0; rstEnt(e); e.y = 0; }
            resetHomePositions(true);
          },
          toss: () => {
            if (!leader) return;
            dismountRidersSideHop(leader.id);
            if (leader.stackedOn) detachWithGravitySettle(leader.id);
            leader.y = -48;
            startEntityBallistic(leader, -3.5, -7.8);
          },
          poke: () => { if (leader) triggerPoke(leader, false); },
          feedDonut: () => { if (leader) feedActor(leader, 'donut'); },
          feedCoffee: () => { if (leader) feedActor(leader, 'coffee'); },
          vialHigh: () => { lastVialWarnAt = 0; NOTIFY['vial-high']({}); },
          auraComplete: () => NOTIFY['aura-complete']({}),
          effortHigh: () => NOTIFY['effort-tier']({ tier: 'xhigh' }),
        };
        if (hasOwn(DEMO, kind)) DEMO[kind]();
        else if (typeof kind === 'string' && /^(?:slash:|\/)/.test(kind)) { markActivity(); runSlashTheater(kind.replace(/^(?:slash:|\/)/, '')); }
        else if (leader) {
          const mapped = { fire: 'onFire', cheer: 'cheerSticks', rickroll: 'rickroll', siren: 'siren' }[kind] || kind;
          if (['onFire', 'siren', 'spinHop'].includes(mapped)) dismountRidersSideHop(leader.id);
          startClip(leader, mapped, 3800);
          if (partner && partner !== leader && ['onFire', 'cheerSticks', 'rickroll', 'siren'].includes(mapped)) {
            startClip(partner, mapped === 'cheerSticks' ? 'cheerSticks' : 'wow', 3600, { sym: mapped === 'siren' ? 'sweat' : 'spark' });
          }
        }
        renderAllFrames(now);
      },
      inspectPose(opts = null) {
        if (!opts || opts.active === false) {
          inspectState = null;
          syncHeartbeat();
          renderAllFrames();
          return null;
        }
        inspectState = {
          pose: opts.pose || 'idle',
          tick: isFin(opts.tick) ? max(0, floor(opts.tick)) : tickIdx,
          mirror: !!opts.mirror,
          sqW: round(Number(opts.sqW || 0)),
          sqH: round(Number(opts.sqH || 0)),
          ruler: !!opts.ruler,
          sym: opts.sym || null,
        };
        tickIdx = inspectState.tick;
        renderAllFrames();
        return { ...inspectState };
      },
      stepTick(delta = 1) {
        const d = round(Number(delta || 1));
        tickIdx = max(0, tickIdx + d);
        if (inspectState) inspectState.tick = tickIdx;
        renderAllFrames();
        return tickIdx;
      },
      listPoses() {
        return ALL_POSE_KEYS.slice();
      },
      poke(id = 'cat') {
        const target = actors[id] || activeMainActors()[0] || null;
        if (target) triggerPoke(target, false);
      },
      feed(id = 'cat', item = 'donut') {
        const target = actors[id] || activeMainActors()[0] || null;
        return target ? feedActor(target, item) : false;
      },
      setHabitatPreview(mode = 'auto') {
        habitatPreview = mode === 'auto' || HABITAT_MODES.includes(mode) ? mode : 'auto';
        renderHabitatProp(true);
        if (canDrawNow()) renderAllFrames();
        return resolveHabitatMode();
      },
      onUserType(text = '') {
        const now = nowMs(); markActivity();
        const workers = workingActors(); if (!workers.length) return;
        const mains = activeMainActors();
        const s = typeof text === 'string' ? text : '', tail = (s.length > 16 ? s.slice(-16) : s).trimEnd().slice(-4);
        const isQ = /[?？]$/.test(tail);
        if (isQ || /[!！]$/.test(tail)) {
          for (const a of mains) a.typeWriteUntil = 0;
          for (const w of workers) { startClip(w, isQ ? 'tilt' : 'wow', isQ ? 750 : 700, isQ ? { rot: -9, sym: 'q' } : { sym: 'bang' }); applyActorTransform(w, now); }
          rb('typing_punct', 1, now);
          schedTypeRender();
        } else {
          const sc = mains.find((a) => a.kind === 'clawd') || workers[0];
          const wasTyping = !!(sc && !sc.dragging && !sc.stackedOn && !workers.some((w) => w.eyeScan) && (
            sc.typeWriteUntil > now + 400 || (sc.overridePose === 'write' && sc.overrideUntil > now + 400)
          ));
          if (sc && !sc.dragging && !sc.stackedOn) {
            if (sc.overridePose === 'write' && now < sc.overrideUntil) {
              sc.overrideUntil = now + 1200;
              if (sc.sym === 'note') sc.symUntil = now + 1200;
            } else { sc.typeWriteUntil = now + 1200; sc.typeWriteTick = tickIdx; }
          }
          for (const w of workers) { w.nodY = PX; w.nodUntil = now + 140; w.eyeScan = 0; }
          clearTimeout(pauseTimer);
          pauseTimer = setTimeout(() => {
            if (disposed) return;
            for (const w of workingActors()) w.eyeScan = tickIdx % 2 ? -1 : 1;
            schedTypeRender();
            later(500, () => { for (const w of activeMainActors()) w.eyeScan = 0; });
          }, 450);
          if (!wasTyping) schedTypeRender();
        }
      },
      setRimLight(n = null) {
        if (disposed) return;
        const on = Boolean(n?.active && Number(n.strength) > 0.015), x = on ? Number(n.localX) || 0 : -9999;
        const s = on ? max(0, min(1, Number(n.strength) || 0)) : 0, t = on && RIM_PALS[n.toneKey] ? n.toneKey : 'default', d = on ? n.dark !== false : true;
        const sig = on ? `1|${round(x / 24)}|${round(s * 6)}|${t}|${d ? 1 : 0}` : '0';
        if (sig === rimSig) return;
        const mains = activeMainActors(), prevQ = mains.map((a) => evalRimQ(a).join(','));
        const prevT = rim.t, prevD = rim.d;
        rimSig = sig; rim.on = on; rim.x = x; rim.s = s; rim.t = t; rim.d = d;
        const changed = mains.some((a, i) => {
          const nq = evalRimQ(a);
          return `${nq[0]},${nq[1]}` !== prevQ[i] || (nq[0] > 0 && (t !== prevT || d !== prevD));
        });
        if (!changed || !canDrawNow()) return;
        renderAllFrames();
      },
      getLayoutSnapshot() {
        const now = nowMs(), habMode = resolveHabitatMode(), habLight = evalActorHabLight(actors.clawd || activeMainActors()[0] || null, habMode);
        return {
          mode, camp, mascot: mascotSpec, roster: { ...roster }, miniPileEnabled, quadEnabled, reducedMotion, yieldMode, dozing, orchestrator,
          leftReserveWidth, rightReserveWidth,
          rimLight: { active: rim.on, strength: round(rim.s * 100) / 100, toneKey: rim.t },
          habitat: { mode: habMode, lightKind: HABITAT_LIGHT_KIND[habMode] || null, poolSize: HABITAT_MODES.length, clawdLightStrength: habLight.strength, scheduleActive: getWallNow() < scheduleWatchUntil },
          towers: listAllTowers(),
          chromaResonance: { active: prismaticCoat, tuned: chromaGates.tuned, forged: chromaGates.forged, sparkCount: chromaSparks.length },
          perf: { timerIntervalMs: currentTickMs, timerPaused: isHostDetached() || parked || isWindowBlurred() || isHostSleeping() || currentTickMs === 0, quietPaused: isQS(), vramReclaimed, ...perfStats },
          lastInteraction: { ...lastInteraction },
          minis: miniCrabs.map((mc) => ({ id: mc.id, act: mc.act && tickIdx >= mc.act.start ? mc.act.type : null, x: round(mc.lastX), y: round(mc.stackedOn ? footYOf(mc) : mc.y || 0), worldCx: round(entCx(mc)), dir: mc.dir, stackedOn: mc.stackedOn, leap: !!mc.leap })),
          actors: activeMainIds().map((id) => {
            const a = actors[id], rect = a.el ? a.el.getBoundingClientRect() : null, fx = a.lastFx || {};
            return {
              id, x: a.x, y: a.y, footY: round(footYOf(a)), worldCx: round(entCx(a)),
              pose: resolvePoseFor(a, now), sym: a.sym && now < a.symUntil ? a.sym : null, rot: effectiveRot(a, now),
              pokeCount: a.pokeCount, stackedOn: a.stackedOn, leap: !!a.leap,
              rect: rect ? { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom } : null,
              squash: a.lastSq ? { ...a.lastSq } : { w: 0, h: 0 }, blinkStage: fx.blinkStage || null, breath: !!fx.breath,
              earTwitch: fx.earTwitch || null, clawSnap: fx.clawSnap || null, glance: fx.glance || 0, tick: tickIdx,
              renderCache: { poseKey: a.lastRender.poseKey, frameIdx: a.lastRender.frameIdx, flip: a.lastRender.flip, tintState: a.lastRender.tintState, lastX: a.lastDomX, lastY: a.lastDomY, lastRot: a.lastRender.lastRot },
            };
          }),
        };
      },
      getDebugState() { const snap = this.getLayoutSnapshot(); return { ...snap, habitat: { ...snap.habitat, preview: habitatPreview } }; },
      park(on = true) { if (!disposed) { parked = !!on; syncVis(); } },
      resume() { if (!disposed) { parked = false; syncHeartbeat(); if (canDrawNow()) renderAllFrames(); } },
      syncPowerState: syncPwr,
      getHopBridge() { return null; },
      getBondState() { return null; },
      flushBond() { return false; },
      destroy() { this.dispose(); },
      dispose() {
        if (disposed) return;
        disposed = true; rim.on = false; rim.s = 0; rimSig = '0';
        if (previousPerfMode === null) rootElement.removeAttribute(PERF_M);
        else rootElement.setAttribute(PERF_M, previousPerfMode);
        const liveMains = activeMainActors();
        for (const e of [...liveMains, ...miniCrabs]) if (e) { e.dragging = e.ballisticActive = false; e.rot = 0; }
        syncMascotDragRootAttr();
        if (tickTimer !== null) { clearInterval(tickTimer); tickTimer = null; }
        currentTickMs = 0;
        for (const id of [dragRafId, typeRaf, resizeRaf]) if (id && cAF) try { cAF(id); } catch {}
        dragRafId = typeRaf = resizeRaf = 0; dragRafPending = false;
        clearTimeout(pauseTimer); clearTimeout(theaterTimer);
        pendingTimers.forEach((t) => clearTimeout(t)); pendingTimers.clear();
        try { reducedMq?.removeEventListener?.('change', onReducedChange) ?? reducedMq?.removeListener?.(onReducedChange); } catch {}
        pairCooldowns.clear();
        try { reclaimStageVram(); zeroCv(fxCanvas, 1); for (const e of [...liveMains, ...miniCrabs]) if (e) { e._ctx = null; zeroCv(e.canvas, 1); } } catch {}
        cleanups.forEach((fn) => fn());
        for (const n of [miniGroupEl, ...liveMains.map((a) => a.el), fxCanvas, habitatEl]) rmNode(n);
        releaseHabitatStyle(hostEl, habStyleTok);
        releaseRoot();
        hostEl.removeAttribute('data-ag-mascot-peek');
        if (!hadStageClass) hostEl.classList.remove('ps-mascot-stage');
      },
    };
  }

  const mascotArt = {
    source: 'ch10-rig', PALETTES, MINI_SPRITES, MINI_ANIM_FRAMES, PROPS, SYMS, buildClipLayers, drawLayerSet,
    drawMainActor(ctx, kind, poseKey, tickIdx, oxGrid, oyGrid, pxSize, opts = {}) {
      if (!ctx) return 0;
      const layers = buildClipLayers(kind, poseKey, tickIdx, opts);
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, PALETTES[kind] || PALETTES.clawd, layers);
      return layers.length;
    },
    drawMiniCrab(ctx, id, frameKey, oxGrid, oyGrid, pxSize) {
      if (!ctx) return 0;
      const spr = frameKey && MINI_ANIM_FRAMES[id]?.[frameKey] ? MINI_ANIM_FRAMES[id][frameKey] : MINI_SPRITES[id];
      if (!spr) return 0;
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, PALETTES[id] || PALETTES.cowboy, [spr]);
      return 1;
    },
  };

  return {
    PX, TICK, DOZE_TICK, OFFICIAL_OPEN_REF, PALETTES, CLAWD_PARTS, CAT_PARTS, DRAGON_PARTS, WHALE_PARTS,
    MINI_SPRITES, MINI_ANIM_FRAMES, PROPS, SYMS, mascotArt, MASCOT_SPECIES_ORDER, MASCOT_MAX_PER_SPECIES, MASCOT_MAX_TOTAL,
    HABITAT_MODES, HABITAT_LIGHT_KIND, HABITAT_LIGHT_STYLE_ID, HABITAT_LIGHT_CSS, resolveHabitatModeForTime,
    parseMascotSpec, encodeMascotSpec, normalizeMascotValue, isValidMascotValue, resolveClawdStandGrid,
    drawLayerSet, renderPixelLayers, buildClipLayers, classifyPairEncounter, stepMiniCrabCorridor,
    evalChromaColorAt, resolveGroundSeparation, chooseObstacleAction, mountDualMascotStage, dispose: disposeHabitatStyle,
  };
}

/* SPDX-License-Identifier: GPL-3.0-only
 * Adapted from RMvdesi/obsidian-prism motion-engine.js
 * Source commit: f9294d6bb617ed45a1830b441ac5e1ca2795d6b7
 * Modified 2026-12-05: DSH adaptation; spring math/WAAPI only.
 * No imports, exports, globals, host selectors, or host mutation.
 */
function createPrismMotion(window) {
  'use strict';
  const presets = Object.freeze({
    snappy: { stiffness: 420, damping: 30, mass: 0.9 },
    bouncy: { stiffness: 380, damping: 20, mass: 1 },
    default: { stiffness: 380, damping: 26, mass: 1 },
    gentle: { stiffness: 260, damping: 26, mass: 1.05 },
    micro: { stiffness: 440, damping: 24, mass: 0.85 },
    indicator: { stiffness: 430, damping: 32, mass: 0.9 },
  });
  const tiers = new Set(['off', 'subtle', 'standard', 'ultra']);
  const cache = new Map();
  const animations = new WeakMap();
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const bezierFallback = 'cubic-bezier(0.22, 1.25, 0.36, 1)';

  function springLinear(options = {}) {
    const preset = typeof options === 'string' ? presets[options] : options && options.preset ? presets[options.preset] : null;
    const stiffness = clamp(+((options && options.stiffness) ?? (preset && preset.stiffness) ?? 380), 20, 3000);
    const damping = clamp(+((options && options.damping) ?? (preset && preset.damping) ?? 26), 1, 400);
    const mass = clamp(+((options && options.mass) ?? (preset && preset.mass) ?? 1), 0.05, 20);
    const velocity = clamp(+((options && options.velocity) ?? 0), -50, 50);
    const restDelta = clamp(+((options && options.restDelta) ?? 0.001), 0.0001, 0.05);
    const restSpeed = clamp(+((options && options.restSpeed) ?? 0.001), 0.0001, 0.05);
    const sampleCount = Math.round(clamp(+((options && options.sampleCount) ?? 40), 12, 96));
    const key = `${stiffness}|${damping}|${mass}|${velocity}|${restDelta}|${restSpeed}|${sampleCount}`;
    if (cache.has(key)) return cache.get(key);

    const w0 = Math.sqrt(stiffness / mass);
    const z = damping / (2 * Math.sqrt(stiffness * mass));
    let position;
    if (z < 1 - 1e-5) {
      const wd = w0 * Math.sqrt(1 - z * z);
      const b = (velocity - z * w0) / wd;
      position = (time) => time <= 0 ? 0 : 1 + Math.exp(-z * w0 * time) * (-Math.cos(wd * time) + b * Math.sin(wd * time));
    } else if (z > 1 + 1e-5) {
      const g = w0 * Math.sqrt(z * z - 1);
      const r1 = -z * w0 + g;
      const r2 = -z * w0 - g;
      const c1 = (velocity + r2) / (2 * g);
      const c2 = -1 - c1;
      position = (time) => time <= 0 ? 0 : 1 + c1 * Math.exp(r1 * time) + c2 * Math.exp(r2 * time);
    } else {
      const b = velocity - w0;
      position = (time) => time <= 0 ? 0 : 1 + Math.exp(-w0 * time) * (-1 + b * time);
    }
    const velocityAt = (time) => {
      if (time <= 0) return velocity;
      if (z < 1 - 1e-5) {
        const wd = w0 * Math.sqrt(1 - z * z);
        const b = (velocity - z * w0) / wd;
        const cosine = Math.cos(wd * time), sine = Math.sin(wd * time);
        return Math.exp(-z * w0 * time) * (-z * w0 * (-cosine + b * sine) + wd * sine + b * wd * cosine);
      }
      if (z > 1 + 1e-5) {
        const g = w0 * Math.sqrt(z * z - 1), r1 = -z * w0 + g, r2 = -z * w0 - g;
        const c1 = (velocity + r2) / (2 * g), c2 = -1 - c1;
        return c1 * r1 * Math.exp(r1 * time) + c2 * r2 * Math.exp(r2 * time);
      }
      const b = velocity - w0;
      return Math.exp(-w0 * time) * (-w0 * (-1 + b * time) + b);
    };
    const dt = 1 / 240;
    let endTime = 0.08;
    for (let time = dt; time <= 3.6; time += dt) {
      if (Math.abs(1 - position(time)) > restDelta || Math.abs(velocityAt(time)) > restSpeed) endTime = time;
    }
    const seconds = clamp(endTime + dt, 0.08, 3.6);
    const samples = new Array(sampleCount);
    samples[0] = 0;
    for (let i = 1; i < sampleCount - 1; i++) samples[i] = +position((i / (sampleCount - 1)) * seconds).toFixed(4);
    samples[sampleCount - 1] = 1;
    const result = Object.freeze({ easing: `linear(${samples.join(', ')})`, durationMs: Math.round(seconds * 1000), samples: Object.freeze(samples), solveAt: position });
    if (cache.size >= 64) cache.delete(cache.keys().next().value);
    cache.set(key, result);
    return result;
  }

  const noop = (durationMs = 0, easing = 'linear') => ({ animation: null, durationMs, easing, finished: Promise.resolve(), cancel() {} });
  const commitFinal = (element, frames) => {
    if (!element?.style || !frames) return;
    let last = Array.isArray(frames) ? frames[frames.length - 1] : null;
    if (!last && typeof frames === 'object') {
      last = {};
      for (const [property, value] of Object.entries(frames)) last[property] = Array.isArray(value) ? value[value.length - 1] : value;
    }
    if (last) for (const [property, value] of Object.entries(last)) {
      if (!['offset', 'easing', 'composite'].includes(property) && value != null) {
        try { element.style[property] = String(value); } catch {}
      }
    }
  };

  function spring(element, keyframes, options = {}) {
    if (!element || !keyframes) return noop();
    const tier = tiers.has(options.motionTier) ? options.motionTier : 'standard';
    const slot = String(options.slot || 'default');
    let slots = animations.get(element);
    if (!slots) animations.set(element, (slots = new Map()));
    const previous = slots.get(slot);
    if (previous) {
      try { if (options.interrupt === 'commit') previous.commitStyles?.(); previous.cancel(); } catch {}
      slots.delete(slot);
    }
    const fill = options.fill || 'none';
    if (tier === 'off') {
      if (options.commitFinal !== false && (fill === 'forwards' || fill === 'both' || options.applyReducedFinal)) commitFinal(element, keyframes);
      return noop(0, 'step-end');
    }
    const subtle = tier === 'subtle';
    const solved = subtle ? null : springLinear(options);
    const durationMs = subtle ? 120 : Number.isFinite(options.durationMs) ? Math.max(16, Math.round(options.durationMs)) : solved.durationMs;
    const easing = subtle ? 'ease-out' : window?.CSS?.supports?.('animation-timing-function', 'linear(0, 1)') === false ? bezierFallback : solved.easing;
    const frames = subtle && Array.isArray(keyframes) && keyframes.length > 2 ? [keyframes[0], keyframes[keyframes.length - 1]] : keyframes;
    const delay = Math.max(0, +options.delay || 0);
    if (typeof element.animate !== 'function') {
      if (fill === 'forwards' || fill === 'both') commitFinal(element, frames);
      return noop(durationMs, easing);
    }
    let animation;
    try { animation = element.animate(frames, { duration: durationMs, delay, easing, fill }); }
    catch {
      try { animation = element.animate(frames, { duration: Math.min(durationMs, 360), delay, easing: subtle ? 'ease-out' : bezierFallback, fill }); }
      catch { if (fill === 'forwards' || fill === 'both') commitFinal(element, frames); return noop(durationMs, easing); }
    }
    slots.set(slot, animation);
    const clear = () => { if (slots.get(slot) === animation) slots.delete(slot); };
    const finished = animation?.finished?.then
      ? animation.finished.then(() => { clear(); if (options.commitOnFinish && animation.commitStyles) { try { animation.commitStyles(); animation.cancel(); } catch {} } }, clear)
      : Promise.resolve();
    return { animation, durationMs, easing, finished, cancel() { try { animation?.cancel?.(); } catch {} clear(); } };
  }

  return Object.freeze({ springLinear, spring });
}

/* SPDX-License-Identifier: GPL-3.0-only
 * Adapted from RMvdesi/obsidian-prism ripple-core.js
 * Source commit: f9294d6bb617ed45a1830b441ac5e1ca2795d6b7
 * Modified 2026-12-05: DSH factory retains the upstream wave solver and glyph renderer.
 * WebGL/global exports/Antigravity controller are not used by this adapter.
 */
function createPrismRipple(window) {
  'use strict';
  const M = Math;
  const RIPPLE = {
    fontSize: 10,
    cellWidth: 7,
    cellHeight: 15,
    changeRate: 2,
    digitRatio: 0.3,
    cloudScale: 100,
    cloudCoverage: 1,
    cloudSoftness: 0.1,
    cloudDrift: 8,
    idleAlphaLight: 0.172,
    idleAlphaDark: 0.13,
    speedNear: 1100,
    speedFar: 80,
    speedFalloff: 240,
    damping: 1,
    borderCells: 6,
    turbulence: 0.45,
    turbulenceScale: 180,
    sourceFrequency: 6,
    sourceRadius: 36,
    sourceAmplitude: 1.4,
    waveGain: 3.5,
    glowDecay: 1.2,
    glowAlpha: 0.3,
    waveAlpha: 0.85,
    patchScale: 60,
    patchFloor: 0.3,
    edgeFeather: 0.05,
    breathPeriod: 10.5,
    breathDepth: 0.24,
    breathScale: 280,
    calmAlpha: 0.45,
    calmFeather: 36,
    lightAlphaScale: 0.72,
    lightInkCool: [74, 90, 118],
    lightWaveCool: [37, 99, 235],
    lightCoolMix: 0.68,
    waveAlphaCap: 0.7,
    injectSoftness: 0.8,
    injectLoadDecay: 0.9,
    heightKnee: 0.9,
    heightCap: 1.6,

    auraTint: 0.48,
    auraLift: 0.78,
    prismTint: 0.68,
    prismCap: 0.74,
    prismBands: 3,
    prismSlopeScale: 60,
    prismThreshold: 0.20,
    nebulaTint: 0.58,
    nebulaLift: 1.08,
    nebulaFrameMs: 28,
    idleUploadMs: 500,
    nebulaPeriods: [8.4, 10.8, 12.8],
  };
  const WAVE_STEP = 1 / 600;
  const MAX_ADVANCE = 0.05;
  const REST_HEIGHT = 0.003;
  const DIGITS = '0123456789';
  const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const GLYPHS = DIGITS + LETTERS;
  const COVERAGE_TO_THRESHOLD = 0.39;
  const INVISIBLE_ALPHA = 0.01;
  const TAU = M.PI * 2;
  const SPECTRUM = [
    [66, 133, 244],
    [155, 114, 203],
    [234, 67, 53],
    [251, 188, 4],
  ];
  // 白昼高饱和宝石四色（Royal Cobalt #2563EB / Iris #7C3AED / Coral #EA4335 / Amber #D97706）
  const SPECTRUM_LIGHT = [
    [37, 99, 235],
    [124, 58, 237],
    [234, 67, 53],
    [217, 119, 6],
  ];
  const PRISM_LEVELS = 7;
  const HUE_LEVELS = 32;
  const TANH_LUT = new Float32Array(513);
  for (let i = 0; i < 513; i++) TANH_LUT[i] = M.tanh(i * 0.01);
  const fTanh = (x) => { const a = x < 0 ? -x : x, v = a >= 5.12 ? 1 : TANH_LUT[(a * 100 + 0.5) | 0]; return x < 0 ? -v : v; };
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = M.imul(h ^ (h >>> 13), 1274126177) | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const x0 = M.floor(x);
    const y0 = M.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const top = hash(x0, y0) + (hash(x0 + 1, y0) - hash(x0, y0)) * sx;
    const bottom = hash(x0, y0 + 1) + (hash(x0 + 1, y0 + 1) - hash(x0, y0 + 1)) * sx;
    return top + (bottom - top) * sy;
  }
  function fractalNoise(x, y) {
    return (valueNoise(x, y) * 4 + valueNoise(x * 2.1 + 7, y * 2.1 + 3) * 2 + valueNoise(x * 4.3 + 13, y * 4.3 + 11)) / 7;
  }
  function glyphIndex(column, row, tick) {
    const digit = hash(column * 7 + tick * 13, row * 11 + tick * 3) < RIPPLE.digitRatio;
    const pick = hash(column * 131 + tick, row * 197 + tick * 7);
    return digit ? M.floor(pick * DIGITS.length) : DIGITS.length + M.floor(pick * LETTERS.length);
  }
  function smooth(value) {
    const clamped = M.max(0, M.min(1, value));
    return clamped * clamped * (3 - 2 * clamped);
  }
  function cloudClear(x, y) {
    const noise = fractalNoise(x / RIPPLE.cloudScale, y / RIPPLE.cloudScale);
    const threshold = 0.5 + (RIPPLE.cloudCoverage - 0.5) * COVERAGE_TO_THRESHOLD;
    const cloud = smooth((noise - threshold + RIPPLE.cloudSoftness) / (2 * RIPPLE.cloudSoftness));
    return 0.22 + 0.78 * cloud;
  }
  function patchClear(x, y) {
    const noise = fractalNoise(x / RIPPLE.patchScale + 31, y / RIPPLE.patchScale + 17);
    return RIPPLE.patchFloor + (1 - RIPPLE.patchFloor) * smooth((noise - 0.35) / 0.3);
  }
  const GLYPH_SPECTRA_DARK = {
    0: SPECTRUM,
    1: [[148, 74, 52], [217, 119, 87], [238, 155, 122], [246, 189, 96]],
    2: [[27, 73, 178], [49, 134, 255], [92, 198, 252], [140, 224, 255]],
    3: [[91, 33, 182], [139, 92, 246], [165, 138, 248], [221, 214, 254]],
    4: [[146, 64, 14], [217, 119, 6], [242, 184, 75], [253, 230, 138]],
    5: [[100, 116, 139], [148, 163, 184], [203, 213, 225], [241, 245, 249]],
  };
  const GLYPH_SPECTRA_LIGHT = {
    0: SPECTRUM_LIGHT,
    1: [[154, 52, 18], [194, 89, 52], [217, 119, 87], [217, 119, 6]],
    2: [[29, 78, 216], [37, 99, 235], [2, 132, 199], [56, 189, 248]],
    3: [[76, 29, 149], [109, 40, 217], [124, 58, 237], [147, 51, 234]],
    4: [[120, 53, 15], [180, 83, 9], [217, 119, 6], [234, 88, 12]],
    5: [[30, 41, 59], [51, 65, 85], [71, 85, 105], [100, 116, 139]],
  };
  function spectrumRgb(t, out, dark = true, spectrumCode = 0) {
    const bank = dark === false ? GLYPH_SPECTRA_LIGHT : GLYPH_SPECTRA_DARK;
    const stops = bank[spectrumCode] || (dark === false ? SPECTRUM_LIGHT : SPECTRUM);
    let f = (t - M.floor(t)) * 4;
    const i = M.min(3, M.floor(f));
    f -= i;
    const a = stops[i];
    const b = stops[(i + 1) & 3];
    out[0] = a[0] + (b[0] - a[0]) * f;
    out[1] = a[1] + (b[1] - a[1]) * f;
    out[2] = a[2] + (b[2] - a[2]) * f;
    return out;
  }
  const HORIZON_SPECTRUM = [[15, 23, 58], [49, 134, 255], [92, 198, 252], [187, 226, 255]];
  const NEBULA_PHASES = [0.35, 2.45, 4.55], NEBULA_ANGLES = [2.85, 0.52, 4.62], NEBULA_HUES = [0.04, 0.54, 0.80];
  function computeNebulaLobes(seconds, width, height, still, out) {
    const t = still ? 2.4 : seconds;
    const w = M.max(1, width);
    const h = M.max(1, height);
    const diag = M.sqrt(w * w + h * h);
    const periods = RIPPLE.nebulaPeriods || [8.4, 10.8, 12.8];
    for (let i = 0; i < 3; i++) {
      const period = M.max(1, Number(periods[i]) || 10);
      const rawSin = 0.5 + 0.5 * M.sin((TAU * t) / period + NEBULA_PHASES[i]);
      const env = rawSin * rawSin * (3 - 2 * rawSin);
      const strength = still ? 0.28 : 0.04 + 0.96 * M.pow(env, 1.3);
      const dir = i === 1 ? -1 : 1;
      const ang = NEBULA_ANGLES[i] + 0.52 * M.sin(t * (0.13 + i * 0.023) + i * 1.7) + dir * t * (0.045 + i * 0.006);
      const ringR = 0.34 + 0.045 * M.cos(t * (0.11 + i * 0.019) + i * 1.1);
      const lobe = out[i];
      lobe.x = (0.5 + ringR * 1.06 * M.cos(ang)) * w;
      lobe.y = (0.5 + ringR * 0.92 * M.sin(ang)) * h;
      lobe.radius = diag * (0.29 + 0.06 * strength);
      lobe.strength = strength;
      const hue = NEBULA_HUES[i] + 0.14 * M.sin(t * 0.09 + i * 2.1);
      lobe.hue = hue - M.floor(hue);
    }
    return out;
  }
  function clampDim(n) { return n > 0 && Number.isFinite(n) ? M.floor(n) : 0; }
  function createWaveField(columns, rows, random = M.random) {
    columns = clampDim(columns);
    rows = clampDim(rows);
    const cells = columns * rows;
    const height = new Float32Array(cells);
    const velocity = new Float32Array(cells);
    const speedSquared = new Float32Array(cells);
    const speedFactor = new Float32Array(cells);
    const damping = new Float32Array(cells);
    const seed = random() * 1000;
    const { cellWidth, cellHeight } = RIPPLE;
    const widthSquared = cellWidth * cellWidth;
    const heightSquared = cellHeight * cellHeight;
    const invW2 = 1 / widthSquared;
    const invH2 = 1 / heightSquared;
    const loadDecay = M.exp(-WAVE_STEP / RIPPLE.injectLoadDecay);
    const wakeLoadDecay = M.exp(-WAVE_STEP / 0.2);
    const knee = RIPPLE.heightKnee;
    const span = M.max(0.01, RIPPLE.heightCap - RIPPLE.heightKnee);
    const sources = [];
    let moving = false;
    let behind = 0;
    let load = 0;
    let wakeLoad = 0;
    let baseSpeedPrimed = false;
    let actC0 = columns;
    let actC1 = -1;
    let actR0 = rows, actR1 = -1, rExp = new Float64Array(32), cExp = new Float64Array(64);
    const setCell = (cell, col, row, noise) => {
      speedFactor[cell] = M.min(1.4, M.max(0.3, 1 + RIPPLE.turbulence * (noise - 0.5) * 3.2));
      const edge = M.min(col, row, columns - 1 - col, rows - 1 - row);
      const border = M.max(0, 1 - edge / RIPPLE.borderCells);
      damping[cell] = RIPPLE.damping + border * border * 12;
    };
    if (columns >= 32 && rows >= 16) {
      const gCols = M.ceil(columns / 2) + 1;
      const gRows = M.ceil(rows / 2) + 1;
      const coarse = new Float32Array(gCols * gRows);
      for (let gr = 0; gr < gRows; gr++) {
        const r = M.min(rows - 1, gr * 2);
        const ny = (r * cellHeight) / RIPPLE.turbulenceScale + seed;
        for (let gc = 0; gc < gCols; gc++) {
          const c = M.min(columns - 1, gc * 2);
          coarse[gr * gCols + gc] = fractalNoise((c * cellWidth) / RIPPLE.turbulenceScale + seed, ny);
        }
      }
      for (let row = 0; row < rows; row++) {
        const gr = row >> 1;
        const ty = (row & 1) * 0.5;
        const rowOff0 = gr * gCols;
        const rowOff1 = M.min(gRows - 1, gr + 1) * gCols;
        for (let column = 0; column < columns; column++) {
          const gc = column >> 1;
          const gc1 = M.min(gCols - 1, gc + 1);
          const tx = (column & 1) * 0.5;
          const n0 = coarse[rowOff0 + gc] + (coarse[rowOff0 + gc1] - coarse[rowOff0 + gc]) * tx;
          const n1 = coarse[rowOff1 + gc] + (coarse[rowOff1 + gc1] - coarse[rowOff1 + gc]) * tx;
          setCell(row * columns + column, column, row, n0 + (n1 - n0) * ty);
        }
      }
    } else {
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          setCell(
            row * columns + column,
            column,
            row,
            fractalNoise((column * cellWidth) / RIPPLE.turbulenceScale + seed, (row * cellHeight) / RIPPLE.turbulenceScale + seed)
          );
        }
      }
    }
    function primeFarBaseline() {
      if (baseSpeedPrimed) return;
      const far = RIPPLE.speedFar;
      for (let i = 0; i < cells; i++) {
        const s = far * speedFactor[i];
        const sq = s * s;
        if (sq > speedSquared[i]) speedSquared[i] = sq;
      }
      baseSpeedPrimed = true;
    }
    function boostSpeeds(column, row, reachPx, boost, falloff) {
      primeFarBaseline();
      const maxSq = reachPx * reachPx, rC = M.ceil(reachPx / cellWidth), rR = M.ceil(reachPx / cellHeight);
      const r0 = M.max(0, row - rR), r1 = M.min(rows - 1, row + rR), c0 = M.max(0, column - rC), c1 = M.min(columns - 1, column + rC);
      for (let r = r0; r <= r1; r++) {
        const dy = (r - row) * cellHeight, dy2 = dy * dy, rB = r * columns;
        for (let c = c0; c <= c1; c++) {
          const dx = (c - column) * cellWidth, d2 = dx * dx + dy2;
          if (d2 > maxSq) continue;
          const cell = rB + c, sp = (RIPPLE.speedFar + boost * M.exp(-M.sqrt(d2) / falloff)) * speedFactor[cell], sq = sp * sp;
          if (sq > speedSquared[cell]) speedSquared[cell] = sq;
        }
      }
    }
    const raiseSpeeds = (c, r) => boostSpeeds(c, r, RIPPLE.speedFalloff * 4.6, RIPPLE.speedNear - RIPPLE.speedFar, RIPPLE.speedFalloff);
    const raiseWakeSpeeds = (c, r, sn) => boostSpeeds(c, r, RIPPLE.speedFalloff * 0.65, (RIPPLE.speedNear - RIPPLE.speedFar) * (0.14 + 0.14 * sn), RIPPLE.speedFalloff * 0.55);
    const softGain = (k, ld) => { const n = 1 + ld; return M.tanh(k * n) / (M.tanh(k) * n); };
    const injectGain = () => softGain(RIPPLE.injectSoftness, load);
    const skimmerGain = () => softGain(0.85, wakeLoad);
    function drive() {
      let keep = 0;
      for (let s = 0; s < sources.length; s++) {
        const source = sources[s];
        if (source.delay > 0) {
          source.delay -= WAVE_STEP;
          sources[keep++] = source;
          continue;
        }
        const freq = source.frequency || RIPPLE.sourceFrequency;
        const envelope = M.sin((M.PI * source.time) / source.duration);
        const rate = M.cos(TAU * freq * source.time) * TAU * RIPPLE.sourceFrequency;
        const radius = RIPPLE.sourceRadius * source.radiusScale;
        const inv2r2 = 1 / (2 * radius * radius);
        const gain = RIPPLE.sourceAmplitude * source.amplitudeScale * envelope * rate * WAVE_STEP;
        const reachColumns = M.ceil((radius * 3) / cellWidth);
        const reachRows = M.ceil((radius * 3) / cellHeight);
        const r0 = M.max(0, source.row - reachRows);
        const r1 = M.min(rows - 1, source.row + reachRows);
        const c0 = M.max(0, source.column - reachColumns);
        const c1 = M.min(columns - 1, source.column + reachColumns);
        if (r0 < actR0) actR0 = r0;
        if (r1 > actR1) actR1 = r1;
        if (c0 < actC0) actC0 = c0;
        if (c1 > actC1) actC1 = c1;
        const rL = r1 - r0 + 1, cL = c1 - c0 + 1;
        if (rL > rExp.length) rExp = new Float64Array(rL);
        if (cL > cExp.length) cExp = new Float64Array(cL);
        for (let r = r0; r <= r1; r++) { const dy = (r - source.row) * cellHeight; rExp[r - r0] = M.exp(-(dy * dy) * inv2r2); }
        for (let c = c0; c <= c1; c++) { const dx = (c - source.column) * cellWidth; cExp[c - c0] = M.exp(-(dx * dx) * inv2r2); }
        for (let r = r0; r <= r1; r++) {
          const rG = gain * rExp[r - r0], rB = r * columns;
          for (let c = c0; c <= c1; c++) {
            const i = rB + c; let v = height[i] + rG * cExp[c - c0], av = v < 0 ? -v : v;
            if (av > knee) v = (v < 0 ? -1 : 1) * (knee + span * fTanh((av - knee) / span));
            height[i] = v;
          }
        }
        source.time += WAVE_STEP;
        if (source.time < source.duration) sources[keep++] = source;
      }
      sources.length = keep;
    }
    function step() {
      let peak = 0;
      if (actC0 <= actC1 && actR0 <= actR1) {
        const rStart = M.max(0, actR0 - 1);
        const rEnd = M.min(rows - 1, actR1 + 1);
        const cStart = M.max(0, actC0 - 1);
        const cEnd = M.min(columns - 1, actC1 + 1);
        const decayMul = 1 - 0.35 * WAVE_STEP;
        for (let r = rStart; r <= rEnd; r++) {
          const rowBase = r * columns;
          const hasAbove = r > 0;
          const hasBelow = r < rows - 1;
          for (let c = cStart; c <= cEnd; c++) {
            const cell = rowBase + c;
            const here = height[cell];
            const left = c > 0 ? height[cell - 1] : here;
            const right = c < columns - 1 ? height[cell + 1] : here;
            const above = hasAbove ? height[cell - columns] : here;
            const below = hasBelow ? height[cell + columns] : here;
            const laplacian = (left + right - 2 * here) * invW2 + (above + below - 2 * here) * invH2;
            velocity[cell] += (speedSquared[cell] * laplacian - damping[cell] * velocity[cell]) * WAVE_STEP;
          }
        }
        let nC0 = columns;
        let nC1 = -1;
        let nR0 = rows;
        let nR1 = -1;
        for (let r = rStart; r <= rEnd; r++) {
          const rowBase = r * columns;
          for (let c = cStart; c <= cEnd; c++) {
            const cell = rowBase + c;
            const vel = velocity[cell];
            let h = (height[cell] + vel * WAVE_STEP) * decayMul;
            const a = h < 0 ? -h : h;
            const av = vel < 0 ? -vel : vel;
            if (a > peak) peak = a;
            if (a > 1e-5 || av > 5e-5) {
              height[cell] = h;
              if (c < nC0) nC0 = c;
              if (c > nC1) nC1 = c;
              if (r < nR0) nR0 = r;
              if (r > nR1) nR1 = r;
            } else if (h !== 0 || vel !== 0) {
              height[cell] = 0;
              velocity[cell] = 0;
            }
          }
        }
        actC0 = nC0;
        actC1 = nC1;
        actR0 = nR0;
        actR1 = nR1;
      }
      drive();
      if (peak === 0 && actC0 <= actC1) {
        for (let r = actR0; r <= actR1; r++) {
          const rowBase = r * columns;
          for (let c = actC0; c <= actC1; c++) {
            const a = M.abs(height[rowBase + c]);
            if (a > peak) peak = a;
          }
        }
      }
      load *= loadDecay;
      wakeLoad *= wakeLoadDecay;
      moving = sources.length > 0 || peak > REST_HEIGHT;
      if (!moving) {
        if (actC0 <= actC1 && actR0 <= actR1) {
          for (let r = actR0; r <= actR1; r++) {
            const s = r * columns + actC0;
            const e = r * columns + actC1 + 1;
            height.fill(0, s, e);
            velocity.fill(0, s, e);
          }
        } else {
          height.fill(0);
          velocity.fill(0);
        }
        speedSquared.fill(0);
        load = 0;
        wakeLoad = 0;
        baseSpeedPrimed = false;
        actC0 = columns;
        actC1 = -1;
        actR0 = rows;
        actR1 = -1;
      }
    }
    return {
      height,
      active: () => moving,
      disturb(column, row, opts) {
        if (columns <= 0 || rows <= 0) return;
        if (!Number.isFinite(column) || !Number.isFinite(row)) return;
        const c = M.max(0, M.min(columns - 1, M.floor(column)));
        const r = M.max(0, M.min(rows - 1, M.floor(row)));
        const o = opts && typeof opts === 'object' ? opts : null;
        if (o?.wake) {
          raiseWakeSpeeds(c, r, Number.isFinite(o.speedNorm) ? M.max(0, M.min(1, o.speedNorm)) : 0.5);
        } else {
          raiseSpeeds(c, r);
        }
        const nP = (v, fb) => (Number.isFinite(v) && v > 0 ? v : fb);
        const nZ = (v, fb) => (Number.isFinite(v) ? M.max(0, v) : fb);
        const duration = nP(o?.duration, (2 + M.floor(random() * 2)) / RIPPLE.sourceFrequency);
        const radiusScale = nP(o?.radiusScale, 0.78 + random() * 0.92);
        const baseAmp = nZ(o?.amplitudeScale, 0.78 + random() * 0.72);
        const frequency = nP(o?.frequency, RIPPLE.sourceFrequency);
        const loadWeight = nZ(o?.loadWeight, 1);
        const delay = nP(o?.delay, 0);
        sources.push({
          column: c,
          row: r,
          time: 0,
          delay,
          duration,
          radiusScale,
          amplitudeScale: baseAmp * injectGain(),
          frequency,
          skimmer: false,
        });
        load += loadWeight;
        moving = true;
      },
      skimmer(column, row, speedNorm = 0.5) {
        if (columns <= 0 || rows <= 0) return;
        if (!Number.isFinite(column) || !Number.isFinite(row)) return;
        const c = M.max(0, M.min(columns - 1, M.floor(column)));
        const r = M.max(0, M.min(rows - 1, M.floor(row)));
        const s = Number.isFinite(Number(speedNorm)) ? M.max(0, M.min(1, Number(speedNorm))) : 0.5;
        raiseWakeSpeeds(c, r, s);
        const amp = (0.048 + 0.088 * s) * skimmerGain();
        const last = sources.length > 0 ? sources[sources.length - 1] : null;
        if (last && last.skimmer && M.abs(last.column - c) <= 2 && M.abs(last.row - r) <= 2 && last.time < 0.036) {
          last.column = c;
          last.row = r;
          last.amplitudeScale = M.min(0.145, M.max(last.amplitudeScale, amp));
          moving = true;
          return;
        }
        if (sources.length >= 24) {
          const dropIdx = sources.findIndex((src) => src.skimmer);
          if (dropIdx >= 0) sources.splice(dropIdx, 1);
        }
        const duration = 0.105;
        sources.push({
          column: c,
          row: r,
          time: 0,
          duration,
          radiusScale: 0.52,
          amplitudeScale: amp,
          frequency: 1.5 / duration,
          skimmer: true,
        });
        wakeLoad = M.min(2.4, wakeLoad + 0.28);
        moving = true;
      },
      advance(s, m = 0) { const d = M.min(s, MAX_ADVANCE); behind = m > 0 ? M.min(behind + d, MAX_ADVANCE * 2) : behind + d; let n = 0; while (behind >= WAVE_STEP && (!(m > 0) || n < m)) { step(); behind -= WAVE_STEP; n += 1; } },
    };
  }
  function parseCssColorToRgb(cssColor) {
    const s = String(cssColor || '').trim();
    if (!s) return null;
    if (s[0] === '#') {
      const hex = s.slice(1);
      if (hex.length === 3) {
        return [parseInt(hex[0] + hex[0], 16), parseInt(hex[1] + hex[1], 16), parseInt(hex[2] + hex[2], 16)];
      }
      if (hex.length >= 6) {
        return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
      }
    }
    const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
    if (m) return [M.round(Number(m[1])), M.round(Number(m[2])), M.round(Number(m[3]))];
    return null;
  }
  const VERTEX_SHADER = `#version 300 es
void main() {
vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

  const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform sampler2D cells;
uniform sampler2D atlas;
uniform highp vec2 size;
uniform vec2 grid;
uniform highp vec2 cellPixels;
uniform highp vec2 atlasCell;
uniform float glyphCount;
uniform vec3 ink;
uniform vec3 wave;
uniform highp vec4 aura;
uniform vec4 optics;
uniform float auraLift;
uniform float auraPhase;
uniform float lightMode;
uniform highp vec4 neb0;
uniform highp vec4 neb1;
uniform highp vec4 neb2;
uniform vec4 nebOpt;
uniform float nebulaLift;
uniform float spectrumMode;
uniform vec3 uSpec0;
uniform vec3 uSpec1;
uniform vec3 uSpec2;
uniform vec3 uSpec3;
uniform highp vec4 uIdleParams;
uniform highp vec4 uIdleMetrics;
out vec4 color;
vec3 spectrum(float t) {
float f = fract(t) * 4.0;
vec3 a = mix(uSpec0, uSpec1, clamp(f, 0.0, 1.0));
vec3 b = mix(a, uSpec2, clamp(f - 1.0, 0.0, 1.0));
vec3 c = mix(b, uSpec3, clamp(f - 2.0, 0.0, 1.0));
return mix(c, uSpec0, clamp(f - 3.0, 0.0, 1.0));
}
float fastAtan2Turns(vec2 v) {
float ax = abs(v.x), ay = abs(v.y);
float mn = min(ax, ay), mx = max(ax, ay) + 1e-6;
float a = mn / mx;
float s = a * a;
float r = ((-0.04649647 * s + 0.15931422) * s - 0.32762276) * s * a + a;
if (ay > ax) r = 1.5707963 - r;
if (v.x < 0.0) r = 3.1415927 - r;
if (v.y < 0.0) r = -r;
return r * 0.15915494;
}
float hash2Gpu(highp vec2 p) {
highp vec2 q = fract(p * vec2(0.1031, 0.1030));
q += dot(q, q.yx + 33.33);
return fract((q.x + q.y) * q.x);
}
float vNoiseGpu(highp vec2 p) {
highp vec2 i = floor(p);
vec2 f = fract(p);
vec2 u = f * f * (3.0 - 2.0 * f);
return mix(mix(hash2Gpu(i), hash2Gpu(i + vec2(1.0, 0.0)), u.x),
mix(hash2Gpu(i + vec2(0.0, 1.0)), hash2Gpu(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fNoiseGpu(highp vec2 p) {
return (vNoiseGpu(p) * 4.0 + vNoiseGpu(p * 2.1 + vec2(7.0, 3.0)) * 2.0 + vNoiseGpu(p * 4.3 + vec2(13.0, 11.0))) * (1.0 / 7.0);
}
void main() {
highp vec2 position = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
highp vec2 cell = min(floor(position / cellPixels), grid - 1.0);
vec4 data = texelFetch(cells, ivec2(cell), 0);
if (data.g <= 0.0) { color = vec4(0.0); return; }
highp vec2 local = position - cell * cellPixels;
float glyph = floor(data.r * 255.0 + 0.5);
highp vec2 inAtlas = vec2(glyph * atlasCell.x + local.x * atlasCell.x / cellPixels.x, local.y * atlasCell.y / cellPixels.y);
float coverage = texture(atlas, inAtlas / vec2(glyphCount * atlasCell.x, atlasCell.y)).a;
if (coverage <= 0.001) { color = vec4(0.0); return; }
vec3 rgb = mix(ink, wave, data.b);
float alpha = data.g;
if (uIdleParams.w > 0.5 && data.b <= 0.001) {
highp vec2 cssPos = (cell + 0.5) * uIdleMetrics.xy;
float cNoise = fNoiseGpu(vec2((cssPos.x + uIdleParams.x) * uIdleMetrics.z, cssPos.y * uIdleMetrics.z));
float cCloud = 0.22 + 0.78 * smoothstep(0.595, 0.795, cNoise);
float bPhase = fNoiseGpu(cssPos * uIdleMetrics.w + vec2(53.0, 71.0)) * 10.681415;
float breath = 1.0 - 0.12 * (1.0 + uIdleParams.y * cos(bPhase) + uIdleParams.z * sin(bPhase));
alpha *= cCloud * breath;
if (alpha < 0.01) { color = vec4(0.0); return; }
}
float packed = floor(data.a * 255.0 + 0.5);
float level = floor(packed / 32.0);
float prismAmt = level / 7.0;
float hue = (packed - level * 32.0) / 32.0;
float wAura = 0.0;
vec3 auraRgb = uSpec0;
if (aura.w > 0.001) {
vec2 rel = position - aura.xy;
float ar = max(1.0, aura.z);
if (abs(rel.x) < ar && abs(rel.y) < ar) {
float d2 = dot(rel, rel);
if (d2 < ar * ar) {
float invD = inversesqrt(max(d2, 1e-6));
float rNorm = (d2 * invD) / ar;
float u = 1.0 - rNorm;
float s = u * u * (3.0 - 2.0 * u);
wAura = s * (0.35 + 0.65 * s);
float ang = fastAtan2Turns(rel) + 0.5;
auraRgb = spectrum(ang - rNorm * 0.45 + auraPhase);
}
}
}
float wNeb = 0.0;
vec3 nebAcc = vec3(0.0);
for (int i = 0; i < 3; i++) {
vec4 nb = i == 0 ? neb0 : (i == 1 ? neb1 : neb2);
float nh = i == 0 ? nebOpt.x : (i == 1 ? nebOpt.y : nebOpt.z);
if (nb.w > 0.001) {
vec2 nr = position - nb.xy;
float rad = max(1.0, nb.z);
if (abs(nr.x) < rad && abs(nr.y) < rad) {
float nd2 = dot(nr, nr);
if (nd2 < rad * rad) {
float invNd = inversesqrt(max(nd2, 1e-6));
float rn = (nd2 * invNd) / rad;
float u = 1.0 - rn;
float s = u * u * (3.0 - 2.0 * u);
float wi = s * (0.30 + 0.70 * s) * nb.w;
float nang = fastAtan2Turns(nr);
wNeb += wi;
nebAcc += spectrum(nh + nang * 0.22 - rn * 0.26) * wi;
}
}
}
}
vec3 nebRgb = wNeb > 0.0001 ? nebAcc / wNeb : uSpec0;
float wNebC = min(1.0, wNeb);
float nebT = wNebC * nebOpt.w;
float auraT = wAura * optics.x * aura.w;
float prismT = prismAmt * optics.y * optics.w * (0.88 + 0.12 * wAura);
float total = auraT + prismT + nebT;
if (lightMode > 0.5) {
alpha = min(0.88, alpha * (1.0 + (auraLift + 0.72) * wAura * aura.w + prismT * 0.62 + nebulaLift * 0.66 * wNebC));
} else if (wAura > 0.0 || wNebC > 0.0) {
alpha = min(1.0, alpha * (1.0 + auraLift * wAura * aura.w + nebulaLift * wNebC));
}
if (total > 0.0001) {
float capped = min(optics.z, total);
float mixAmt = mix(capped, min(0.96, capped * 1.36), lightMode);
vec3 tintRgb = (auraRgb * auraT + spectrum(hue) * prismT + nebRgb * nebT) / total;
rgb = mix(rgb, tintRgb, mixAmt);
}
float a = alpha * coverage;
color = vec4(rgb * a, a);
}`;
  function getGlyphSpectrumStops(dark, specCode) {
    const bank = dark === false ? GLYPH_SPECTRA_LIGHT : GLYPH_SPECTRA_DARK;
    return bank[specCode] || (dark === false ? SPECTRUM_LIGHT : SPECTRUM);
  }
  function readAura(palette) {
    const cfg = palette.aura && palette.aura.active ? palette.aura : null;
    return {
      x: cfg ? Number(cfg.x || 0) : 0,
      y: cfg ? Number(cfg.y || 0) : 0,
      radius: cfg ? M.max(1, Number(cfg.radius || 230)) : 230,
      strength: cfg ? M.max(0, M.min(1, Number(cfg.strength ?? 1))) : 0,
    };
  }
  function packFieldDrawParams(pal, rd) {
    const amb = clampFinite(pal.ambientIntensity, 1, 0, 1), sc = Number(pal.spectrumCode ?? 0);
    const st = getGlyphSpectrumStops(pal.dark, sc), au = pal.aura?.active ? pal.aura : null;
    const neb = pal.nebula, nL = pal.nebulaLiftScale ?? 1;
    const mkN = (b) => (b ? [b.x * rd, b.y * rd, b.radius * rd, b.strength * amb] : [0, 0, 1, 0]);
    const n255 = (c) => [c[0] / 255, c[1] / 255, c[2] / 255];
    return {
      font: pal.fontFamily || 'monospace', dpr: rd, lightMode: pal.dark === false ? 1 : 0, ink: n255(pal.ink), wave: n255(pal.wave),
      aura: au ? [Number(au.x || 0) * rd, Number(au.y || 0) * rd, M.max(1, Number(au.radius || 230)) * rd, clampFinite(au.strength, 1, 0, 1) * amb] : [0, 0, 230 * rd, 0],
      optics: [RIPPLE.auraTint * (sc === 5 ? 0.55 : 1), RIPPLE.prismTint * (sc === 5 ? 0.45 : 1), RIPPLE.prismCap, pal.prismStrength],
      auraLift: RIPPLE.auraLift * amb * (pal.auraLiftScale ?? 1), auraPhase: pal.auraPhase || 0,
      sp0: n255(st[0]), sp1: n255(st[1]), sp2: n255(st[2]), sp3: n255(st[3]),
      idle: [pal.cloudDriftPx || 0, pal.breathSinW || 0, pal.breathCosW ?? 1, 1],
      n0: mkN(neb?.[0]), n1: mkN(neb?.[1]), n2: mkN(neb?.[2]),
      nOpt: [neb?.[0]?.hue || 0, neb?.[1]?.hue || 0, neb?.[2]?.hue || 0, RIPPLE.nebulaTint * amb * (sc === 5 ? 0.45 : 1) * (0.35 + 0.65 * nL)],
      nLift: RIPPLE.nebulaLift * amb * nL,
    };
  }
  function linkGlProgram(gl, vsSrc, fsSrc, uniformNames) {
    const comp = (t, s) => {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { const l = gl.getShaderInfoLog(sh) || 'shader err'; gl.deleteShader?.(sh); throw new Error(l); }
      return sh;
    };
    const vs = comp(gl.VERTEX_SHADER, vsSrc), fs = comp(gl.FRAGMENT_SHADER, fsSrc), prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    gl.deleteShader?.(vs); gl.deleteShader?.(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link err');
    gl.useProgram(prog);
    const u = {};
    for (const n of uniformNames) u[n] = gl.getUniformLocation(prog, n);
    return { prog, u };
  }
  function createWebGL2Renderer(canvas, columns, rows) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl || gl.isContextLost?.()) return null;
    const atlasCanvas = canvas.ownerDocument.createElement('canvas'), atlasContext = atlasCanvas.getContext('2d');
    if (!atlasContext) return null;
    let cols = columns, rowsN = rows, data = new Uint8Array(cols * rowsN * 4);
    let program, cellTexture, atlasTexture, uniforms, atlasKey = '';
    const createTex = (unit, filter) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    };
    const allocCellTex = () => { if (cellTexture) gl.deleteTexture(cellTexture); cellTexture = createTex(0, gl.NEAREST); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, cols, rowsN); };
    const free = () => { if (program) gl.deleteProgram(program); if (cellTexture) gl.deleteTexture(cellTexture); if (atlasTexture) gl.deleteTexture(atlasTexture); program = cellTexture = atlasTexture = null; };
    function build() {
      free();
      const built = linkGlProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER, 'cells,atlas,size,grid,cellPixels,atlasCell,glyphCount,ink,wave,aura,optics,auraLift,auraPhase,lightMode,neb0,neb1,neb2,nebOpt,nebulaLift,uSpec0,uSpec1,uSpec2,uSpec3,uIdleParams,uIdleMetrics'.split(','));
      program = built.prog; uniforms = built.u;
      allocCellTex(); atlasTexture = createTex(1, gl.LINEAR);
      gl.uniform1i(uniforms.cells, 0); gl.uniform1i(uniforms.atlas, 1);
      if (uniforms.uIdleMetrics) gl.uniform4f(uniforms.uIdleMetrics, RIPPLE.cellWidth, RIPPLE.cellHeight, 1 / RIPPLE.cloudScale, 1 / RIPPLE.breathScale);
      atlasKey = '';
    }
    function buildAtlas(font, dpr) {
      const key = font + '|' + dpr;
      if (key === atlasKey) return;
      const w = M.ceil(RIPPLE.cellWidth * dpr), h = M.ceil(RIPPLE.cellHeight * dpr);
      atlasCanvas.width = w * GLYPHS.length; atlasCanvas.height = h;
      atlasContext.setTransform(w / RIPPLE.cellWidth, 0, 0, h / RIPPLE.cellHeight, 0, 0);
      atlasContext.clearRect(0, 0, RIPPLE.cellWidth * GLYPHS.length, RIPPLE.cellHeight);
      atlasContext.font = `${RIPPLE.fontSize}px ${font}`; atlasContext.textBaseline = 'middle'; atlasContext.textAlign = 'center'; atlasContext.fillStyle = '#fff';
      for (let i = 0; i < GLYPHS.length; i++) atlasContext.fillText(GLYPHS[i], i * RIPPLE.cellWidth + RIPPLE.cellWidth / 2, RIPPLE.cellHeight / 2);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.uniform2f(uniforms.atlasCell, w, h); gl.uniform1f(uniforms.glyphCount, GLYPHS.length);
      atlasKey = key;
    }
    try { build(); } catch { try { free(); } catch {} return null; }
    const u3 = (l, v) => { if (l) gl.uniform3f(l, v[0], v[1], v[2]); }, u4 = (l, v) => { if (l) gl.uniform4f(l, v[0], v[1], v[2], v[3]); };
    const api = {
      mode: 'webgl2', gpuIdleMod: true, data, build,
      resize(nc, nr) {
        if (!program || gl.isContextLost?.() || nc <= 0 || nr <= 0) return false;
        cols = nc; rowsN = nr; data = new Uint8Array(cols * rowsN * 4); api.data = data; allocCellTex(); return true;
      },
      isContextLost: () => Boolean(gl.isContextLost?.()),
      draw(palette, dpr, uploadCells = true) {
        if (!program || gl.isContextLost?.()) return;
        const p = packFieldDrawParams(palette, dpr);
        buildAtlas(p.font, dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.size, canvas.width, canvas.height);
        gl.uniform2f(uniforms.grid, cols, rowsN);
        gl.uniform2f(uniforms.cellPixels, RIPPLE.cellWidth * dpr, RIPPLE.cellHeight * dpr);
        u3(uniforms.ink, p.ink); u3(uniforms.wave, p.wave);
        u4(uniforms.aura, p.aura); u4(uniforms.optics, p.optics);
        gl.uniform1f(uniforms.auraLift, p.auraLift); gl.uniform1f(uniforms.auraPhase, p.auraPhase); gl.uniform1f(uniforms.lightMode, p.lightMode);
        u3(uniforms.uSpec0, p.sp0); u3(uniforms.uSpec1, p.sp1); u3(uniforms.uSpec2, p.sp2); u3(uniforms.uSpec3, p.sp3);
        u4(uniforms.uIdleParams, p.idle); u4(uniforms.neb0, p.n0); u4(uniforms.neb1, p.n1); u4(uniforms.neb2, p.n2);
        u4(uniforms.nebOpt, p.nOpt); gl.uniform1f(uniforms.nebulaLift, p.nLift);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cellTexture);
        if (uploadCells !== false) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rowsN, gl.RGBA, gl.UNSIGNED_BYTE, data);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose(keep) { free(); if (!keep) try { gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {} },
    };
    return api;
  }
  const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  function create2DRenderer(canvas, columns, rows) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const doc = canvas.ownerDocument;
    const atlas = doc && doc.createElement ? doc.createElement('canvas') : null;
    const atlasCtx = atlas ? atlas.getContext('2d', { willReadFrequently: true }) : null;
    if (!atlasCtx) return null;
    let cols = columns, rowsN = rows, data = new Uint8Array(cols * rowsN * 4);
    const auraTintRgb = [0, 0, 0], prismTintRgb = [0, 0, 0], nebSampleRgb = [0, 0, 0];
    const nebLobeScaled = [
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
    ];
    let mask = null, atlasKey = '', gw = 1, gh = 1, image = null, pixels = null;
    function buildAtlas(font, dpr) {
      const key = font + '|' + dpr;
      if (key === atlasKey && mask) return;
      const { cellWidth, cellHeight } = RIPPLE;
      gw = M.max(1, M.ceil(cellWidth * dpr));
      gh = M.max(1, M.ceil(cellHeight * dpr));
      atlas.width = gw * GLYPHS.length;
      atlas.height = gh;
      atlasCtx.setTransform(gw / cellWidth, 0, 0, gh / cellHeight, 0, 0);
      atlasCtx.clearRect(0, 0, cellWidth * GLYPHS.length, cellHeight);
      atlasCtx.font = `${RIPPLE.fontSize}px ${font}`;
      atlasCtx.textBaseline = 'middle';
      atlasCtx.textAlign = 'center';
      atlasCtx.fillStyle = '#fff';
      for (let i = 0; i < GLYPHS.length; i++) {
        atlasCtx.fillText(GLYPHS[i], i * cellWidth + cellWidth / 2, cellHeight / 2);
      }
      const src = atlasCtx.getImageData(0, 0, atlas.width, gh).data;
      const stride = atlas.width;
      mask = new Uint8Array(GLYPHS.length * gw * gh);
      for (let g = 0; g < GLYPHS.length; g++) {
        for (let y = 0; y < gh; y++) {
          for (let x = 0; x < gw; x++) {
            mask[(g * gh + y) * gw + x] = src[(y * stride + g * gw + x) * 4 + 3];
          }
        }
      }
      atlasKey = key;
    }
    function ensureImage() {
      if (!image || image.width !== canvas.width || image.height !== canvas.height) {
        image = ctx.createImageData(M.max(1, canvas.width), M.max(1, canvas.height));
        pixels = new Uint32Array(image.data.buffer);
      }
    }
    const api2d = {
      mode: '2d',
      data,
      build() { atlasKey = ''; },
      resize(nc, nr) {
        if (nc <= 0 || nr <= 0) return false;
        cols = nc; rowsN = nr;
        data = new Uint8Array(cols * rowsN * 4);
        api2d.data = data;
        return true;
      },
      draw(palette, dpr) {
        buildAtlas(palette.fontFamily, dpr);
        ensureImage();
        pixels.fill(0);
        const W = image.width;
        const H = image.height;
        const ink = palette.ink;
        const wave = palette.wave;
        const isLight = palette.dark === false;
        const amb = Number.isFinite(Number(palette.ambientIntensity)) ? M.max(0, M.min(1, Number(palette.ambientIntensity))) : 1;
        const specCode = Number(palette.spectrumCode ?? 0);
        const aura = readAura(palette);
        const auraStrength = aura.strength * amb;
        const auraOn = auraStrength > 0.001;
        const auraPhase = palette.auraPhase || 0;
        const ax = aura.x * dpr;
        const ay = aura.y * dpr;
        const ar = aura.radius * dpr;
        const ar2 = ar * ar;
        const nebSrc = amb > 0.001 ? palette.nebula : null;
        let nebActiveCount = 0;
        for (let i = 0; i < 3; i++) {
          const srcLobe = nebSrc && nebSrc[i];
          const dstLobe = nebLobeScaled[i];
          if (srcLobe && srcLobe.strength * amb > 0.001) {
            dstLobe.x = srcLobe.x * dpr;
            dstLobe.y = srcLobe.y * dpr;
            dstLobe.r = M.max(1, srcLobe.radius * dpr);
            dstLobe.r2 = dstLobe.r * dstLobe.r;
            dstLobe.s = srcLobe.strength * amb;
            dstLobe.hue = srcLobe.hue;
            nebActiveCount++;
          } else {
            dstLobe.s = 0;
          }
        }
        const auraTintScale = RIPPLE.auraTint * (specCode === 5 ? 0.55 : 1);
        const auraLiftScale = RIPPLE.auraLift * (palette.auraLiftScale ?? 1);
        const nebL = palette.nebulaLiftScale ?? 1;
        const nebTintScale = RIPPLE.nebulaTint * amb * (specCode === 5 ? 0.45 : 1) * (0.35 + 0.65 * nebL);
        const nebLiftScale = RIPPLE.nebulaLift * amb * nebL;
        const prismGain = RIPPLE.prismTint * palette.prismStrength * (specCode === 5 ? 0.45 : 1);
        const stepX = RIPPLE.cellWidth * dpr;
        const stepY = RIPPLE.cellHeight * dpr;
        const cellArea = gw * gh;
        for (let r = 0; r < rowsN; r++) {
          const dy0 = M.round(r * stepY);
          if (dy0 >= H) break;
          const hRows = M.min(gh, H - dy0);
          const cyPx = r * stepY + stepY / 2;
          const py = cyPx - ay;
          const py2 = py * py;
          const ndy0 = cyPx - nebLobeScaled[0].y;
          const ndy1 = cyPx - nebLobeScaled[1].y;
          const ndy2 = cyPx - nebLobeScaled[2].y;
          const ndy02 = ndy0 * ndy0;
          const ndy12 = ndy1 * ndy1;
          const ndy22 = ndy2 * ndy2;
          for (let c = 0; c < cols; c++) {
            const at = (r * cols + c) * 4;
            let alpha = data[at + 1] / 255;
            if (alpha <= 0) continue;
            const mixT = data[at + 2] / 255;
            let cr = ink[0] + (wave[0] - ink[0]) * mixT;
            let cg = ink[1] + (wave[1] - ink[1]) * mixT;
            let cb = ink[2] + (wave[2] - ink[2]) * mixT;
            const packed = data[at + 3];
            const cxPx = c * stepX + stepX / 2;
            let wAura = 0;
            let auraT = 0;
            let auraHue = 0;
            if (auraOn) {
              const px = cxPx - ax;
              const d2 = px * px + py2;
              if (d2 < ar2) {
                const rNorm = M.sqrt(d2) / ar;
                const u = 1 - rNorm;
                const s = u * u * (3 - 2 * u);
                wAura = s * (0.35 + 0.65 * s);
                auraT = wAura * auraTintScale * auraStrength;
                const ang = M.atan2(py, px + 1e-5) / TAU + 0.5;
                auraHue = ang - rNorm * 0.45 + auraPhase;
              }
            }
            let wNeb = 0;
            let nebR = 0;
            let nebG = 0;
            let nebB = 0;
            if (nebActiveCount > 0) {
              for (let i = 0; i < 3; i++) {
                const lb = nebLobeScaled[i];
                if (lb.s <= 0) continue;
                const ndx = cxPx - lb.x;
                const ndy = i === 0 ? ndy0 : (i === 1 ? ndy1 : ndy2);
                const nd2 = ndx * ndx + (i === 0 ? ndy02 : (i === 1 ? ndy12 : ndy22));
                if (nd2 < lb.r2) {
                  const rn = M.sqrt(nd2) / lb.r;
                  const u = 1 - rn;
                  const s = u * u * (3 - 2 * u);
                  const wi = s * (0.30 + 0.70 * s) * lb.s;
                  const nang = M.atan2(ndy, ndx + 1e-5) / TAU;
                  spectrumRgb(lb.hue + nang * 0.22 - rn * 0.26, nebSampleRgb, !isLight, specCode);
                  wNeb += wi;
                  nebR += nebSampleRgb[0] * wi;
                  nebG += nebSampleRgb[1] * wi;
                  nebB += nebSampleRgb[2] * wi;
                }
              }
            }
            const wNebC = wNeb > 1 ? 1 : wNeb;
            const nebT = wNebC * nebTintScale;
            const prismT = packed > 31 ? ((packed >> 5) / PRISM_LEVELS) * prismGain * (0.88 + 0.12 * wAura) : 0;
            if (isLight) {
              alpha = M.min(0.88, alpha * (1 + (auraLiftScale + 0.72) * wAura * auraStrength + prismT * 0.62 + nebLiftScale * 0.66 * wNebC));
            } else if (wAura > 0 || wNebC > 0) {
              alpha = M.min(1, alpha * (1 + auraLiftScale * wAura * auraStrength + nebLiftScale * wNebC));
            }
            const total = auraT + prismT + nebT;
            if (total > 0.0001) {
              const capped = M.min(RIPPLE.prismCap, total);
              const mixAmt = isLight ? M.min(0.96, capped * 1.36) : capped;
              if (auraT > 0) spectrumRgb(auraHue, auraTintRgb, !isLight, specCode);
              if (prismT > 0) spectrumRgb((packed & 31) / HUE_LEVELS, prismTintRgb, !isLight, specCode);
              const nr = wNeb > 0.0001 ? nebR / wNeb : 0;
              const ng = wNeb > 0.0001 ? nebG / wNeb : 0;
              const nb = wNeb > 0.0001 ? nebB / wNeb : 0;
              const tr = (auraTintRgb[0] * auraT + prismTintRgb[0] * prismT + nr * nebT) / total;
              const tg = (auraTintRgb[1] * auraT + prismTintRgb[1] * prismT + ng * nebT) / total;
              const tb = (auraTintRgb[2] * auraT + prismTintRgb[2] * prismT + nb * nebT) / total;
              cr += (tr - cr) * mixAmt;
              cg += (tg - cg) * mixAmt;
              cb += (tb - cb) * mixAmt;
            }
            const a8 = M.round(alpha * 256);
            const R = M.round(cr) & 255;
            const G = M.round(cg) & 255;
            const B = M.round(cb) & 255;
            const rgb = LITTLE_ENDIAN ? (B << 16) | (G << 8) | R : (R << 24) | (G << 16) | (B << 8);
            const dx0 = M.round(c * stepX);
            if (dx0 >= W) continue;
            const wCols = M.min(gw, W - dx0);
            const m0 = (data[at] % GLYPHS.length) * cellArea;
            let o = dy0 * W + dx0;
            for (let y = 0, m = m0; y < hRows; y++, m += gw, o += W) {
              for (let x = 0; x < wCols; x++) {
                const v = mask[m + x];
                if (v === 0) continue;
                const av = (v * a8) >> 8;
                pixels[o + x] = LITTLE_ENDIAN ? ((av << 24) | rgb) >>> 0 : (rgb | av) >>> 0;
              }
            }
          }
        }
        ctx.putImageData(image, 0, 0);
      },
      dispose() {},
    };
    return api2d;
  }
  function normalizeZones(zones) {
    if (!Array.isArray(zones)) return [];
    const out = [];
    for (const z of zones) {
      if (!z) continue;
      const x = Number(z.x);
      const y = Number(z.y);
      const w = Number(z.w ?? z.width);
      const h = Number(z.h ?? z.height);
      if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) continue;
      out.push({
        x,
        y,
        w,
        h,
        alpha: Number.isFinite(Number(z.alpha)) ? M.max(0, M.min(1, Number(z.alpha))) : RIPPLE.calmAlpha,
        feather: Number.isFinite(Number(z.feather)) ? M.max(1, Number(z.feather)) : RIPPLE.calmFeather,
      });
    }
    return out;
  }
  function zonesKey(list) {
    let key = '';
    for (const z of list) key += `${Math.round(z.x)},${Math.round(z.y)},${Math.round(z.w)},${Math.round(z.h)},${z.alpha},${z.feather};`;
    return key;
  }
  function clampFinite(val, fallback, min, max) {
    const n = Number(val);
    return Number.isFinite(n) ? M.max(min, M.min(max, n)) : fallback;
  }
  function isCanvasDocHidden(canvas) {
    const owner = canvas && canvas.ownerDocument;
    if (owner && typeof owner.hidden === 'boolean') return owner.hidden;
    return Boolean(window?.document?.hidden === true);
  }
  const readPerfMode = (mode) => typeof mode === 'string' ? mode.trim().toLowerCase() : '';
  const pickRen = (cv, o, glFn, c2dFn) => {
    if (o?.externalRenderer) return o.externalRenderer;
    const h2 = Boolean(o?.force2D);
    const m = readPerfMode(cv);
    return (h2 || o?.prefer2D ? null : glFn()) || (!h2 && (o?.no2DFallback || m === 'performance' || m === 'eco') ? null : c2dFn());
  };
  function createGlyphField(canvas, columns, rows, waves, options) {
    columns = clampDim(columns);
    rows = clampDim(rows);
    const renderer = (columns > 0 && rows > 0)
      ? pickRen(canvas, options, () => createWebGL2Renderer(canvas, columns, rows), () => create2DRenderer(canvas, columns, rows))
      : null;
    const isGpuMod = Boolean(renderer && (renderer.gpuIdleMod || renderer.mode === 'webgl2' || renderer.mode === 'worker-webgl2'));
    const { cellWidth, cellHeight } = RIPPLE;
    let cells = 0, glow, patch, glyphs, edge, mask, breathSin, breathCos, wasLit, colClouds;
    let lastIdleRefreshMs = -Infinity, lastIdleDark = null, lastIdleAlphaScale = -1;
    const cloudColumns = new Map();
    const nebulaState = [
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
    ];
    const effective = { dark: true, ink: [0, 0, 0], wave: [0, 0, 0], fontFamily: 'monospace', aura: null, nebula: nebulaState, prismStrength: 1, auraPhase: 0, ambientIntensity: 1, spectrumCode: 0, alphaScale: 1, nebulaLiftScale: 1, auraLiftScale: 1, cloudDriftPx: 0, breathSinW: 0, breathCosW: 1 };
    let lastNebulaEnabled = true, instanceZones = normalizeZones(options && options.calmZones);
    let appliedKey = null, lastZonesRef = null, lastZonesNormalized = [];
    let lastTick = -1, lastDrift = -1, lastDraw = -Infinity, glowing = false, prismBurst = 0, stale = true;
    function initGrid(cN, rN) {
      columns = clampDim(cN); rows = clampDim(rN); cells = columns * rows;
      glow = new Float32Array(cells); patch = new Float32Array(cells); glyphs = new Uint8Array(cells);
      edge = new Float32Array(cells); mask = new Float32Array(cells);
      breathSin = new Float32Array(cells); breathCos = new Float32Array(cells); wasLit = new Uint8Array(cells);
      colClouds = new Array(M.max(0, columns));
      cloudColumns.clear();
      appliedKey = null; lastTick = -1; lastDrift = -1; lastIdleRefreshMs = -Infinity; glowing = false; stale = true;
      const featherCols = M.max(1, columns * RIPPLE.edgeFeather), featherRows = M.max(1, rows * RIPPLE.edgeFeather);
      for (let row = 0; row < rows; row++) {
        const y = row * cellHeight + cellHeight / 2;
        const ey = smooth((M.min(row, rows - 1 - row) + 0.5) / featherRows);
        const rowBase = row * columns;
        for (let column = 0; column < columns; column++) {
          const cell = rowBase + column, x = column * cellWidth + cellWidth / 2;
          patch[cell] = patchClear(x, y);
          const ex = smooth((M.min(column, columns - 1 - column) + 0.5) / featherCols);
          edge[cell] = mask[cell] = ex * ey;
          const phase = fractalNoise(x / RIPPLE.breathScale + 53, y / RIPPLE.breathScale + 71) * TAU * 1.7;
          breathSin[cell] = M.sin(phase); breathCos[cell] = M.cos(phase);
        }
      }
    }
    initGrid(columns, rows);
    function applyZones(list) {
      const key = zonesKey(list);
      if (key === appliedKey) return;
      appliedKey = key;
      for (let row = 0; row < rows; row++) {
        const y = row * cellHeight + cellHeight / 2;
        for (let column = 0; column < columns; column++) {
          const cell = row * columns + column;
          const x = column * cellWidth + cellWidth / 2;
          let calm = 1;
          for (let i = 0; i < list.length; i++) {
            const z = list[i];
            const dx = M.max(z.x - x, 0, x - (z.x + z.w));
            const dy = M.max(z.y - y, 0, y - (z.y + z.h));
            const signed = dx > 0 || dy > 0
              ? M.sqrt(dx * dx + dy * dy)
              : -M.min(x - z.x, z.x + z.w - x, y - z.y, z.y + z.h - y);
            if (signed >= z.feather) continue;
            const inset = z.feather * 0.35;
            const t = smooth((signed + inset) / (z.feather + inset));
            const f = z.alpha + (1 - z.alpha) * t;
            if (f < calm) calm = f;
          }
          mask[cell] = edge[cell] * calm;
        }
      }
      stale = true;
    }
    function resolveZones(palette) {
      const source = palette && Array.isArray(palette.calmZones) ? palette.calmZones : null;
      if (!source) return instanceZones;
      if (source !== lastZonesRef) {
        lastZonesRef = source;
        lastZonesNormalized = normalizeZones(source);
      }
      return lastZonesNormalized;
    }
    const onContextLost = (e) => { e?.preventDefault?.(); try { options?.onContextLost?.(e); } catch {} };
    const onContextRestored = () => { try { renderer?.build?.(); } catch {} stale = true; };
    const ctxEv = (m) => { if (canvas?.[m]) { canvas[m]('webglcontextlost', onContextLost); canvas[m]('webglcontextrestored', onContextRestored); } };
    ctxEv('addEventListener');
    function tickAt(now, still) {
      return still ? 0 : M.floor((now / 1000) * RIPPLE.changeRate);
    }
    function cloudColumn(absolute) {
      let col = cloudColumns.get(absolute);
      if (!col) {
        col = new Float32Array(rows);
        for (let row = 0; row < rows; row++) {
          col[row] = cloudClear(absolute * cellWidth + cellWidth / 2, row * cellHeight + cellHeight / 2);
        }
        cloudColumns.set(absolute, col);
      }
      return col;
    }
    function prepareEffective(palette, seconds, still) {
      const dark = palette.dark !== false;
      const rawSpec = palette.spectrum ?? palette.accentTone ?? palette.accent;
      const specCode =
        rawSpec !== undefined && rawSpec !== null
          ? resolveHorizonSpectrumCode(rawSpec)
          : detectHostSpectrumCode(canvas, dark);
      const cl01 = (v, d) => (v !== undefined ? clampFinite(v, 1, 0, 1) : d);
      const ambient = cl01(palette.ambientIntensity, 1);
      const ink = palette.ink || [146, 148, 156];
      const wave = palette.wave || [214, 218, 228];
      const useCoolLightMix = !dark && (specCode === 0 || specCode === 2);
      const mix = useCoolLightMix ? RIPPLE.lightCoolMix : 0;
      for (let i = 0; i < 3; i++) {
        effective.ink[i] = M.round(ink[i] + (RIPPLE.lightInkCool[i] - ink[i]) * mix);
        effective.wave[i] = M.round(wave[i] + (RIPPLE.lightWaveCool[i] - wave[i]) * mix * 0.65);
      }
      const c = palette.conv === true;
      effective.dark = dark;
      effective.fontFamily = palette.fontFamily || 'monospace';
      effective.aura = ambient <= 0.001 ? null : (palette.aura || null);
      effective.ambientIntensity = ambient;
      effective.spectrumCode = specCode;
      effective.alphaScale = cl01(palette.alphaScale, c ? (ambient <= 0.001 ? 0 : 0.85) : 1);
      effective.nebulaLiftScale = cl01(palette.nebulaLiftScale, c ? 0.75 : 1);
      effective.auraLiftScale = cl01(palette.auraLiftScale, c ? 0.75 : 1);
      if (palette.nebula === false || ambient <= 0.001) {
        effective.nebula = null;
        lastNebulaEnabled = false;
      } else {
        effective.nebula = computeNebulaLobes(seconds, columns * cellWidth, rows * cellHeight, Boolean(still), nebulaState);
        lastNebulaEnabled = true;
      }
      const ps = Number(palette.prismStrength ?? (palette.aura && palette.aura.active ? palette.aura.strength : 1));
      effective.prismStrength = (Number.isFinite(ps) ? M.max(0, M.min(1, ps)) : 1) * ambient;
      const ph = Number.isFinite(Number(palette.auraPhase)) ? Number(palette.auraPhase) : seconds * 0.12;
      effective.auraPhase = ph - M.floor(ph);
      return effective;
    }
    function isFieldBusy() {
      return Boolean(waves && waves.active()) || glowing || prismBurst > 0;
    }
    return {
      mode: renderer ? renderer.mode : 'none',
      isContextLost: () => Boolean(renderer && renderer.isContextLost && renderer.isContextLost()),
      getBufferSize: () => (renderer && renderer.getBufferSize ? renderer.getBufferSize() : { width: canvas?.width || 0, height: canvas?.height || 0 }),
      releaseBackingStore() { renderer?.releaseBackingStore?.(); },
      invalidate() { stale = true; },
      resize(nextCols, nextRows, nextWaves, nextDpr) {
        if (nextWaves) waves = nextWaves;
        const nc = clampDim(nextCols), nr = clampDim(nextRows);
        if (!renderer || typeof renderer.resize !== 'function' || nc <= 0 || nr <= 0) return false;
        if (nc === columns && nr === rows) {
          if (renderer.mode === 'worker-webgl2' && nextDpr) renderer.resize(nc, nr, nextDpr);
          stale = true;
          return true;
        }
        if (!renderer.resize(nc, nr, nextDpr)) return false;
        initGrid(nc, nr);
        return true;
      },
      setCalmZones(zones) {
        instanceZones = normalizeZones(zones);
        stale = true;
      },
      busy: isFieldBusy,
      isSettled: () => !isFieldBusy(),
      triggerLiftoffBurst(normX = 0.5, normY = 0.62) {
        if (!waves || typeof waves.disturb !== 'function' || columns <= 0 || rows <= 0) return false;
        const nx = clampFinite(normX, 0.5, 0, 1);
        const ny = clampFinite(normY, 0.62, 0, 1);
        const col = M.max(0, M.min(columns - 1, M.round(nx * (columns - 1))));
        const row = M.max(0, M.min(rows - 1, M.round(ny * (rows - 1))));
        waves.disturb(col, row, {
          amplitudeScale: 1.55,
          radiusScale: 1.45,
          duration: 0.42,
          frequency: 6.4,
          loadWeight: 0.22,
        });
        waves.disturb(col, M.max(0, row - 1), {
          amplitudeScale: 1.28,
          radiusScale: 2.35,
          duration: 0.56,
          frequency: 4.5,
          delay: 0.035,
          loadWeight: 0.22,
        });
        prismBurst = 1;
        stale = true;
        return true;
      },
      triggerTideSwell() {
        if (!waves || typeof waves.disturb !== 'function' || columns <= 0 || rows <= 0) return false;
        const baseRow = M.max(0, rows - 1 - M.min(2, M.floor(rows * 0.06)));
        for (const [nx, delay, amplitudeScale, radiusScale, duration, frequency] of [
          [0.5, 0, 0.78, 1.32, 0.62, 3.2],
          [0.22, 0.07, 0.66, 1.18, 0.6, 3.1],
          [0.78, 0.14, 0.66, 1.18, 0.6, 3.1],
        ]) {
          waves.disturb(M.max(0, M.min(columns - 1, M.round(nx * (columns - 1)))), baseRow, {
            amplitudeScale, radiusScale, duration, frequency, delay, loadWeight: 0.16,
          });
        }
        stale = true;
        return true;
      },
      needsDraw(now, still) {
        if (isCanvasDocHidden(canvas)) return false;
        if (stale || isFieldBusy() || tickAt(now, still) !== lastTick) return true;
        if (still || !lastNebulaEnabled) return false;
        return M.abs(now - lastDraw) >= RIPPLE.nebulaFrameMs;
      },
      draw(now, palette, still) {
        if (columns <= 0 || rows <= 0 || isCanvasDocHidden(canvas)) return;
        const rawDt = lastDraw > -Infinity ? M.max(0, (now - lastDraw) / 1000) : 0;
        if (!renderer) {
          // 无渲染上下文时依然准确推进尾迹与爆发增益衰减，防止 busy() 永久卡 true
          if (!waves.active()) {
            glowing = false;
            prismBurst = 0;
          } else if (prismBurst > 0) {
            prismBurst = still ? 0 : prismBurst * M.exp(-M.max(0.016, rawDt) / 0.38);
            if (prismBurst < 0.015) prismBurst = 0;
          }
          lastDraw = now;
          stale = false;
          return;
        }
        applyZones(resolveZones(palette || {}));
        const seconds = still ? 0 : now / 1000;
        const eff = prepareEffective(palette || {}, seconds, still);
        const burst = prismBurst;
        if (burst > 0) {
          eff.prismStrength = M.min(1.35, M.max(eff.prismStrength, 0.96) + 0.34 * burst);
        }
        const tick = tickAt(now, still);
        const waveActive = waves.active();
        const omega = (TAU / RIPPLE.breathPeriod) * seconds;
        const bs = M.sin(omega);
        const bc = M.cos(omega);
        eff.cloudDriftPx = seconds * RIPPLE.cloudDrift;
        eff.breathSinW = bs;
        eff.breathCosW = bc;
        const idleUploadGap = isGpuMod ? (RIPPLE.idleUploadMs || 500) : RIPPLE.nebulaFrameMs;
        const needIdleRefresh =
          stale ||
          tick !== lastTick ||
          eff.dark !== lastIdleDark ||
          eff.alphaScale !== lastIdleAlphaScale ||
          !isGpuMod ||
          M.abs(now - lastIdleRefreshMs) >= idleUploadGap;
        const curDpr = renderer.mode === 'worker-webgl2'
          ? (renderer.getBufferSize?.().dpr || 1)
          : canvas.width / (columns * cellWidth);

        if (isGpuMod && !needIdleRefresh && !waveActive && !glowing && burst <= 0) {
          renderer.draw(eff, curDpr, false);
          lastDraw = now;
          return;
        }

        if (tick !== lastTick) {
          for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
              glyphs[row * columns + column] = glyphIndex(column, row, tick);
            }
          }
        }
        const needCpuCloud = !isGpuMod || waveActive || glowing || burst > 0;
        const drift = needCpuCloud ? M.floor((seconds * RIPPLE.cloudDrift) / cellWidth) : 0;
        if (needIdleRefresh) {
          if (needCpuCloud) for (const abs of cloudColumns.keys()) if (abs < drift) cloudColumns.delete(abs);
          lastIdleRefreshMs = now;
          lastIdleDark = eff.dark;
          lastIdleAlphaScale = eff.alphaScale;
        }
        const decay = still
          ? 0
          : (rawDt > 0 ? M.exp(-rawDt / RIPPLE.glowDecay) : (waveActive ? 1 : 0.88));
        const idleAlpha = eff.dark ? RIPPLE.idleAlphaDark : RIPPLE.idleAlphaLight;
        const themeScale = (eff.dark ? 1 : RIPPLE.lightAlphaScale) * eff.alphaScale;
        const breathHalf = RIPPLE.breathDepth * 0.5;
        const cap = RIPPLE.waveAlphaCap;
        const slopeScaleSq = RIPPLE.prismSlopeScale * RIPPLE.prismSlopeScale;
        const prismThreshold = M.min(0.95, M.max(0, RIPPLE.prismThreshold * (1 - 0.38 * burst)));
        const prismThSq = prismThreshold * prismThreshold;
        const crestScale = 0.78 + 0.34 * burst;
        const bandScale = RIPPLE.prismBands / TAU;
        const invCap = 1 / cap;
        const inv2CellW = 1 / (2 * cellWidth);
        const inv2CellH = 1 / (2 * cellHeight);
        const invPrismSpan = 1 / M.max(1e-4, 1 - prismThreshold);
        const idleThemeScale = idleAlpha * themeScale;
        const height = waves.height;
        const { data } = renderer;
        if (needCpuCloud) {
          if (!isGpuMod) {
            for (let c = 0; c < columns; c++) colClouds[c] = cloudColumn(c + drift);
            lastDrift = drift;
          } else if (drift !== lastDrift) {
            colClouds.fill(null);
            lastDrift = drift;
          }
        }
        let brightest = 0;
        const qA = (a, t) => (a < t ? 0 : a >= 1 ? 255 : (a * 255 + 0.5) | 0);
        for (let row = 0; row < rows; row++) {
          const rowBase = row * columns;
          const hasAbove = row > 0;
          const hasBelow = row < rows - 1;
          for (let column = 0; column < columns; column++) {
            const cell = rowBase + column;
            const here = height[cell];
            const prevG = glow[cell];
            if (here === 0 && prevG === 0) {
              if (!needIdleRefresh && wasLit[cell] === 0) continue;
              wasLit[cell] = 0;
              let alpha;
              if (isGpuMod) {
                alpha = idleThemeScale * mask[cell];
              } else {
                const breath = 1 - breathHalf * (1 + bs * breathCos[cell] + bc * breathSin[cell]);
                alpha = idleThemeScale * colClouds[column][row] * breath * mask[cell];
              }
              const at = cell << 2;
              data[at] = glyphs[cell];
              data[at + 1] = qA(alpha, isGpuMod ? 0.001 : INVISIBLE_ALPHA);
              data[at + 2] = 0;
              data[at + 3] = 0;
              continue;
            }
            const breath = 1 - breathHalf * (1 + bs * breathCos[cell] + bc * breathSin[cell]);
            const strength = here === 0 ? 0 : fTanh(RIPPLE.waveGain * (here < 0 ? -here : here));
            const decayed = prevG * decay;
            const shown = decayed > strength ? decayed : strength;
            const lit = shown < 0.01 ? 0 : shown;
            glow[cell] = lit;
            wasLit[cell] = lit > 0 ? 1 : 0;
            let alpha = isGpuMod && lit === 0 ? idleAlpha : idleAlpha * (colClouds[column] || (colClouds[column] = cloudColumn(column + drift)))[row] * breath;
            let packed = 0;
            let waveMix = strength;
            if (lit > 0) {
              if (lit > brightest) brightest = lit;
              const rawRatio = (patch[cell] * (lit * RIPPLE.glowAlpha + strength * RIPPLE.waveAlpha)) * invCap;
              alpha += cap * fTanh(rawRatio);
              const sBoost = strength * 1.15;
              const lBoost = lit * 0.42;
              const mixRaw = sBoost > lBoost ? sBoost : lBoost;
              waveMix = mixRaw > 1 ? 1 : mixRaw;
              const left = column > 0 ? height[cell - 1] : here;
              const right = column < columns - 1 ? height[cell + 1] : here;
              const above = hasAbove ? height[cell - columns] : here;
              const below = hasBelow ? height[cell + columns] : here;
              const gx = (right - left) * inv2CellW;
              const gy = (below - above) * inv2CellH;
              const s2 = (gx * gx + gy * gy) * slopeScaleSq;
              let g = strength * crestScale;
              if (s2 > g * g && s2 > prismThSq) g = M.sqrt(s2);
              if (g > prismThreshold) {
                const amt = smooth((g - prismThreshold) * invPrismSpan);
                const level = M.round(amt * PRISM_LEVELS);
                if (level > 0) {
                  let hue = M.atan2(gy, gx + 1e-6) * bandScale + fTanh(here * 2.4) * 0.3;
                  hue -= M.floor(hue);
                  packed = (level << 5) | (M.floor(hue * HUE_LEVELS) & 31);
                }
              }
            }
            alpha *= mask[cell] * themeScale;
            const at = cell << 2;
            data[at] = glyphs[cell];
            data[at + 1] = qA(alpha, isGpuMod && lit === 0 ? 0.001 : INVISIBLE_ALPHA);
            data[at + 2] = lit > 0 ? M.max(1, (waveMix * 255 + 0.5) | 0) : 0;
            data[at + 3] = packed;
          }
        }
        renderer.draw(eff, curDpr, true);
        if (burst > 0) {
          prismBurst = still ? 0 : burst * M.exp(-M.max(0.016, rawDt) / 0.38);
          if (prismBurst < 0.015) prismBurst = 0;
        }
        glowing = brightest > 0;
        if (!glowing && !waves.active()) {
          glow.fill(0);
          prismBurst = 0;
        }
        lastTick = tick;
        lastDraw = now;
        stale = false;
      },
      dispose(keep) {
        ctxEv('removeEventListener');
        if (renderer) renderer.dispose(keep);
      },
    };
  }
  const DEFAULT_HORIZON_AURA = Object.freeze({
    reach: 0.47,
    prism: 0,
    surge: 0,
    speed: 1,
  });

  const HORIZON_SPECTRUM_MODES = Object.freeze({
    default: 0,
    follow: 0,
    warm: 1,
    alabaster: 1,
    claude: 1,
    cobalt: 2,
    iris: 3,
    amber: 4,
    mono: 5,
    graphite: 5,
    neon: 6,
  });

  const HORIZON_SEMANTIC_MODES = Object.freeze({
    none: 0,
    'awaiting-decision': 1,
    decision: 1,
    'error-halted': 2,
    error: 2,
    'long-task-complete': 3,
    'complete-jade': 3,
  });

  const resolveCode = (v, tbl, max) => {
    if (typeof v === 'number' && Number.isFinite(v)) return M.max(0, M.min(max, M.round(v)));
    const key = String(v || '').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(tbl, key) ? tbl[key] : 0;
  };
  const resolveHorizonSpectrumCode = (m) => resolveCode(m, HORIZON_SPECTRUM_MODES, 6);
  const resolveHorizonSemanticCode = (s) => resolveCode(s, HORIZON_SEMANTIC_MODES, 3);

  function resolveHorizonDpr(devicePixelRatio = 1, baseScale = 0.72, modeOrDoc) {
    const nRaw = Number(devicePixelRatio), raw = Number.isFinite(nRaw) && nRaw > 0 ? nRaw : 1;
    const mode = readPerfMode(modeOrDoc), r3 = (x) => +x.toFixed(3);
    if (mode === 'performance') return M.max(0.5, M.min(0.95, r3(raw * 0.55)));
    if (mode === 'quality') return M.max(0.75, M.min(2.0, r3(raw)));
    if (mode === 'balanced') return raw <= 1 ? M.max(0.5, r3(raw * 0.7)) : M.max(0.7, M.min(1.25, r3(raw * 0.63)));
    const nSc = Number(baseScale), sc = Number.isFinite(nSc) && nSc > 0 ? nSc : 0.72;
    return raw <= 1 ? M.max(0.5, r3(raw * sc)) : M.max(0.72, M.min(1.35, r3(raw * M.min(0.68, sc * 0.9))));
  }

  function detectHostSpectrumCode() { return 0; }

  const HORIZON_PRISM_STOPS = [[63, 125, 224], [135, 100, 200], [206, 88, 108], [126, 104, 212], [74, 164, 216], [45, 154, 130]];
  const HORIZON_NEON_STOPS = [[38, 191, 235], [59, 122, 245], [138, 94, 235], [201, 87, 184]];
  const HORIZON_WARM_STOPS = [[219, 105, 64], [242, 158, 64], [245, 194, 99], [181, 84, 61]];
  const HORIZON_DAYLIGHT_STOPS = [[37, 99, 235], [124, 58, 237], [234, 67, 53], [217, 119, 6], [2, 132, 199]];
  function linLoop(t, st, o, lin = 1) {
    const n = st.length;
    let f = (t - M.floor(t)) * n;
    const i = M.min(n - 1, M.floor(f)), a = st[i], b = st[(i + 1) % n];
    f = smooth(f - i);
    for (let j = 0; j < 3; j++) o[j] = lin ? M.sqrt(M.max(0, a[j] * a[j] * (1 - f) + b[j] * b[j] * f)) : a[j] + (b[j] - a[j]) * f;
    return o;
  }
  function horizonPrismRgb(t, out, dark = true) {
    return linLoop(t, dark === 2 ? HORIZON_NEON_STOPS : dark === 3 ? HORIZON_WARM_STOPS : dark !== false ? HORIZON_PRISM_STOPS : HORIZON_DAYLIGHT_STOPS, out, dark !== false);
  }
  const GLOW_VERT_SHADER = `#version 300 es
void main() {
vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;
  const HORIZON_FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform highp vec2 uRes;
uniform highp float uTime;
uniform float uDpr,uDark,uIntensity,uPresence;
uniform float uReach;
uniform float uPrism;
uniform float uSurge;
uniform float uSpeed;
uniform float uSpectrum;
uniform float uSemantic;
uniform vec4 uPre0,uPre1,uSpecModes;
uniform vec3 uBaseA,uBaseB,uPrismA,uPrismB,uLightA,uLightB,uSurgeLead,uChimeLead,uHotAnchor,uSemA,uSemB;
out vec4 outColor;
const float PI2 = 6.2831853;
const float INV_FIELD_NORM = 1.1304178;
// Procedural hash, interleaved gradient noise & fractional Brownian motion helpers
float hash(highp vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float ign(highp vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));
}
float noise(highp vec2 p) {
  highp vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(
    mix(hash(i), hash(i + vec2(1., 0.)), u.x),
    mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x),
    u.y
  );
}
float fbm(highp vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= .5;
  }
  return v;
}
float fbm3(highp vec2 p) {
  float v = 0.0625, a = .5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= .5;
  }
  return v;
}
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
float cl(float x) { return clamp(x, 0., 1.); }
vec3 cl3(vec3 x) { return clamp(x, 0., 1.); }
float lu(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
// Bottom-weighted halftone dot-matrix modulation
float halftone(highp vec2 px, highp vec2 res, float y, highp float t, float cell, float msk) {
  float ps = 1. / (.55 + y);
  highp vec2 g = vec2((px.x - res.x * .5) * ps, res.y * log(.55 + y));
  g.y += 10. * sin(g.x * .007 + t * .42) + 3.2 * sin(g.x * .019 - t * .28) - t * 1.5;
  float dist = length(fract(g / cell) - .5);
  float aa = clamp(fwidth(dist) * 1.15, .035, .14);
  float r = .08 + .16 * msk;
  return (1. - ss(r - aa, r + aa * .35, dist)) * msk;
}
const vec3 ZENITH_BLUE=vec3(.192,.525,1.),SKY_BLUE=vec3(.361,.776,.988),PRISM_COBALT=vec3(.247,.490,.878),PRISM_IRIS=vec3(.529,.392,.784),DAY_COBALT=vec3(.145,.388,.922),DAY_IRIS=vec3(.486,.227,.929),DAY_CORAL=vec3(.918,.263,.208),DAY_AMBER=vec3(.851,.467,.024),DAY_CERULEAN=vec3(.008,.518,.780),DAY_TERRACOTTA=vec3(.761,.349,.204),ICE_MIST=vec3(.839,.933,1.),WARM_DARK_B=vec3(.851,.467,.341),MONO_DARK_HI=vec3(.847,.878,.929);
highp float sf(highp float t){return smoothstep(0.,1.,fract(t));}
highp vec3 lmix(highp vec3 a,highp vec3 b,highp float f){return sqrt(max(mix(a*a,b*b,clamp(f,0.,1.)),vec3(0.)));}
highp vec3 q4(highp float x,vec3 c0,vec3 c1,vec3 c2,vec3 c3){
  highp float t=fract(x)*4.,f=sf(t);
  return t<1.?lmix(c0,c1,f):t<2.?lmix(c1,c2,f):t<3.?lmix(c2,c3,f):lmix(c3,c0,f);
}
highp vec3 blueLoop(highp float x){
  highp float t=fract(x)*4.,f=sf(t);highp vec3 i=lmix(vec3(.059,.090,.227),ZENITH_BLUE,.84),c=lmix(SKY_BLUE,vec3(.733,.886,1.),.35);
  return t<1.?lmix(ZENITH_BLUE,i,f):t<2.?lmix(i,SKY_BLUE,f):t<3.?lmix(SKY_BLUE,c,f):lmix(c,ZENITH_BLUE,f);
}
highp vec3 prismLoop(highp float x){
  highp float t=fract(x)*6.,f=sf(t);highp vec3 cr=vec3(.808,.345,.424),ir=vec3(.494,.408,.831),sk=vec3(.29,.643,.847),em=vec3(.176,.604,.51);
  return t<1.?lmix(PRISM_COBALT,PRISM_IRIS,f):t<2.?lmix(PRISM_IRIS,cr,f):t<3.?lmix(cr,ir,f):t<4.?lmix(ir,sk,f):t<5.?lmix(sk,em,f):lmix(em,PRISM_COBALT,f);
}
highp vec3 neonLoop(highp float x){return q4(x,vec3(.15,.75,.92),vec3(.23,.48,.96),PRISM_IRIS,vec3(.79,.34,.72));}
highp vec3 warmLoop(highp float x){return q4(x,vec3(.86,.41,.25),vec3(.95,.62,.25),vec3(.96,.76,.39),vec3(.71,.33,.24));}
vec3 daylightInkLoop(float x) {
  float t = fract(x) * 5., f = sf(t);
  return t < 1. ? mix(DAY_COBALT, DAY_IRIS, f)
    : t < 2. ? mix(DAY_IRIS, DAY_CORAL, f)
    : t < 3. ? mix(DAY_CORAL, DAY_AMBER, f)
    : t < 4. ? mix(DAY_AMBER, DAY_CERULEAN, f)
    : mix(DAY_CERULEAN, DAY_COBALT, f);
}
highp vec3 evalBaseDark(highp float ph) {
  return uSpecModes.x > .5 ? lmix(uBaseA, uBaseB, .5 + .5 * sin(ph * PI2)) : blueLoop(ph);
}
highp vec3 evalPrismDark(highp float ph) {
  float m = uSpecModes.y;
  return m < .5 ? prismLoop(ph)
    : m < 1.5 ? lmix(uPrismA, uPrismB, .5 + .5 * sin(ph * PI2 + 1.1))
    : m < 2.5 ? neonLoop(ph)
    : warmLoop(ph);
}
vec3 evalInkLight(float ph, float wP) {
  float m = uSpecModes.z;
  if (m < .5) return daylightInkLoop(ph);
  float w = .5 + .5 * sin(ph * PI2);
  float sw = .5 + .5 * sin(wP);
  return m < 1.5 ? mix(uLightA, uLightB, w)
    : m < 2.5 ? mix(DAY_TERRACOTTA, mix(DAY_AMBER, vec3(.635, .247, .141), sw), .45 + .45 * w)
    : m < 3.5 ? mix(uLightA, uLightB, sw)
    : mix(uLightA, uLightB, .5 * (w + sw));
}
vec3 sm(vec3 a, float p) {
  return uPre1.y > .001 ? mix(a, mix(uSemA, uSemB, .5 + .5 * sin(p * PI2)), uPre1.y) : a;
}
void main() {
  highp vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.));
  float reach = max(uReach, .01), stretch = uPre1.w, sU = max(uSurge, 0.);
  bool dk=uDark>.5,cv=dk&&uPre1.x>4.,isP=uSpecModes.w>.5;
  highp float y=uv.y/reach,yCut=y-.25*stretch;
  if (yCut > (cv ? 1.78 : 1.6) + .22 * sU) { outColor = vec4(0.); return; }
  highp float t = uTime;
  float fc = cv ? ss(.06, .52, uPresence) : 1.;
  highp float topFeather = 1. - ss((cv ? 1.08 : 1.15) + .14 * sU, (cv ? 1.72 : 1.58) + .22 * sU, yCut);
  if (cv) topFeather *= 1. - ss(.68, .99, uv.y);
  highp float wA = sin(uv.x * 5.2 - t * .68), wB = sin(uv.x * 8.6 + t * .46 + 1.4);
  highp float cu = .5 + .32 * wA + .18 * wB;
  highp float xD=(abs(uv.x-.5)-.33)/.14;
  highp float xE = cv
    ? mix(.56, 1., ss(0., .16, uv.x) * (1. - ss(.84, 1., uv.x))) * (1. + .16 * exp(-xD*xD))
    : mix(.35, 1., ss(0., .3, uv.x) * (1. - ss(.7, 1., uv.x)));
  highp float jW = (wA * .65 + wB * .35) * .24;
  highp float hMin = max(y + stretch * (.36 * (-.2975 + jW) - .048125), 0.);
  highp float glowUpper = (cv
    ? (.76 * exp(-hMin * hMin * 2.75) + .24 * exp(-hMin * 2.15)) * (.78 + .4 * cu) + exp(-uv.y * 4.5) * .18 * (1. - ss(.6, 1.3, y))
    : exp(-hMin * hMin * 4.) * (.76 + .42 * cu)) * xE;
  // Coarse analytic early-out before 4x fbm3 sampling
  if (glowUpper * topFeather < 0.0008 && abs(uSurge) < 1e-4) { outColor = vec4(0.); return; }
  highp vec2 px = gl_FragCoord.xy / max(uDpr, .5), res = uRes / max(uDpr, .5), p = (px - res * .5) / max(res.y, 1.);
  highp vec2 q = p + .09 * vec2(fbm3(p * 2.0 + vec2(t * .16, 0.)), fbm3(p * 2.0 + vec2(3.1, -t * .13))) - .045;
  highp float jut = (fbm3(vec2(px.x / 220. + t * .18, t * .11)) - .5) * .68 + jW;
  highp float h = max(y + stretch * (.36 * jut + .11 * (fbm3(vec2(px.x / 90. - t * .21, t * .14 + 3.)) - .5)), 0.);
  highp float glow=cv?((.76*exp(-h*h*mix(2.75,3.45,fc))+.24*exp(-h*mix(2.25,2.15,fc)))*(.78+.4*cu)+exp(-uv.y*4.5)*.18*(.15+.85*fc)*(1.-ss(.6,1.3,y))*ss(.02,.25,uPre1.z+uPresence*.35))*xE:exp(-h*h*4.)*(.76+.42*cu)*xE;
  if (glow * topFeather < 0.0008 && abs(uSurge) < 1e-4) { outColor = vec4(0.); return; }
  highp float xQ=uv.x+.055*sin(uv.x*PI2),basePhase=cv ? xQ * .85 + t * .11 + .18 * fbm3(q * 1.45) : px.x / max(res.x, 1.) * .9 + t * .15 + .22 * fbm3(q * 1.5);
  float sW = uPre1.y, eP = uPre1.z, pP = 0., dPM = 0., dB = 0., sA = 0., sDy = 0., cW = 0., cPh = 0.;
  highp vec3 base=sm(evalBaseDark(basePhase),basePhase);
  highp float n = fbm(q * 3. + t * .16), fd = (1. - exp(-1.8 * glow * (.75 + .45 * n))) * INV_FIELD_NORM;
  if (!dk || eP > 1e-4 || abs(uSurge) > 1e-4) {
    pP = cv
      ? xQ * (isP ? .78 : 1.05) - t * .11 + (isP ? .06 : 0.) + .31 * fbm3(q * 1.75 + vec2(t * .06, -t * .1)) + .24 * y + .1 * jut
      : uv.x * 1.18 - t * .18 + .28 * fbm3(q * 2.1 + vec2(0., t * .12)) + .14 * y;
  }
  vec3 dPT = vec3(0.);
  if (eP > 1e-4 || abs(uSurge) > 1e-4) {
    vec3 pC = sm(evalPrismDark(pP), pP);
    if (eP > 1e-4) {
      float ca = .62 + .38 * ss(-.24, .26, jut);
      if (cv) {
        highp vec3 pL = pC * pC, cL = base * base;
        float pm = ss(0., 1., eP), bL = lu(cL);
        float pu = .82 + .14 * ss(.25, .92, uPresence * .55 + eP * .45);
        float wM = cl((pL.r - max(pL.b, isP ? pL.g * .82 : 0.)) * 1.65);
        cL = mix(mix(cL, bL * vec3(1.14, .94, .66), wM * ss(.04, .52, pm)), mix(vec3(lu(pL)), pL, pu), pm);
        base = sqrt(max(cL, vec3(0.)));
      } else if (dk) {
        float wing = ss(.04, .34, fd) * (1. - .18 * ss(.76, .99, fd));
        base = mix(base, pC, cl(eP * 1.45)) * (.86 + .28 * wing * ca);
      }
      dPT = pC;
      dPM = clamp(eP * 1.25 * (.45 + .55 * ca), 0., .78);
    }
    if (uSurge > 1e-4) {
      float sp = cl(uSurge), xR = (uv.x - .5) * 2., dy = y - (uPre0.y - .15 * xR * xR + .06 * jut);
      float arc = (dy >= 0. ? exp(-dy * dy * 24.) : exp(-dy * dy * 5.2)) * uPre0.x * ss(0., .22, uv.x) * (1. - ss(.78, 1., uv.x));
      sA = arc; sDy = dy - sp * .35;
      vec3 sC = mix(sm(uSurgeLead, pP + .2), sm(evalPrismDark(pP + sDy * 1.3), pP + sDy * 1.3), .62);
      fd = cl(fd + arc * (cv ? .4 : .52));
      if (dk) base = cv ? lmix(base, min(sC * 1.12, 1.), clamp(arc * .68, 0., .78)) : mix(base, sC, clamp(arc * .78, 0., .85));
      dB += arc * .58;
      dPT = mix(dPT, sC, cl(arc * .85));
      dPM = max(dPM, clamp(arc * .82, 0., .85));
    } else if (uSurge < -1e-4) {
      float cp = cl(-uSurge), rx = abs(uv.x - .5), dr = (rx - uPre0.y) / .135, ds = y - uPre0.z;
      float ch = (exp(-dr * dr) + .32 * (1. - cp) * exp(-rx * rx * 18.)) * exp(-ds * ds * 13.5) * (1. - ss(1.05, 1.35, y)) * uPre0.x;
      cW = ch; cPh = uv.x * 1.5 + rx * 2. - cp * .35;
      vec3 cL = sm(uChimeLead, cPh), cC = mix(mix(cL, evalPrismDark(cPh), .22), cL, sW);
      fd = cl(fd + ch * .46);
      if (dk) base = cv ? lmix(base, min(cC * 1.08, 1.), clamp(ch * .78, 0., .86)) : mix(base, cC, clamp(ch * .82, 0., .88));
      dB += ch * .42;
      dPT = mix(dPT, cC, cl(ch * .8));
      dPM = max(dPM, clamp(ch * .75, 0., .82));
    }
  }
  float hot = .75 * ss(.65, 1., fd);
  fd *= topFeather; dB *= topFeather;
  float dotMsk = cl((cv
    ? ss(.18, .44, fd) * (1. - ss(.74, .99, fd)) * (.88 * (.45 + .55 * fc)) * (.34 + .66 * ss(-.1, .24, -jut))
    : ss(.3, .55, fd) * (1. - ss(.7, .98, fd)) * .8 * ss(.12, .32, -jut)) + dB);
  float dA = dotMsk > 0.001 ? halftone(px,res,uv.y,t,cv?10.5:7.,dotMsk) : 0.;
  float gr = hash(px + fract(t * 7.) * 91.) - .5, a, da;
  vec3 c, dc;
  if (cv) {
    highp vec3 fl = base * base * (1.18 + .24 * ss(-.22, .26, jut) * ss(.06, .38, fd) * (1. - .14 * ss(.76, .99, fd)) * (.45 + .55 * fc))
      * (1. + .24 * hot * (.5 + .5 * fc)) * mix(.94, 1.18, cl(uIntensity));
    fl /= (1. + .26 * fl);
    c = cl3(sqrt(max(fl, vec3(0.))) + gr * .015);
    dc = cl3(sqrt(max(fl * 1.72 + vec3(.048), vec3(0.))));
    if (dPM > 1e-4) dc = mix(dc, cl3(dPT * 1.24 + .1), dPM * .74);
    a = clamp(fd * .7 * mix(.78, 1.18, cl(uIntensity)) * uPresence, 0., .86);
    da = clamp(dA * sqrt(a) * .74, 0., .7);
  } else if (dk) {
    vec3 fill = base * (1. + .28 * hot) * mix(.92, 1.24, uIntensity);
    c = fill + gr * .024;
    dc = min(fill * 1.6, 1.);
    if (dPM > 1e-4) dc = mix(dc, cl3(dPT * 1.22 + .08), dPM);
    a = clamp(fd * .56 * mix(.68, 1.24, cl(uIntensity)) * uPresence, 0., 1.);
    da = clamp(dA * sqrt(a) * .78, 0., 1.);
  } else {
    float wP = uv.x * 3.1 + t * .48 + 1.3 * n;
    float dW = clamp((.48 + .46 * eP) * (.58 + .42 * (.48 + .52 * ss(-.24, .26, jut))), 0., .94), ePr = uPre0.w;
    vec3 pI = sm(evalInkLight(pP, wP), pP);
    vec3 wB = sm(isP ? mix(DAY_COBALT, DAY_CERULEAN, .5 + .5 * sin(wP)) : evalInkLight(basePhase, wP), basePhase);
    vec3 iR = mix(wB, pI, dW);
    if (sA > 1e-4) iR = mix(iR, sm(mix(wB, evalInkLight(pP + sDy * 1.3, wP), .68), pP + sDy * 1.3), clamp(sA * .85, 0., .9));
    else if (cW > 1e-4) iR = mix(iR, sm(mix(wB, evalInkLight(cPh, wP), .45), cPh), clamp(cW * .86, 0., .9));
    c = cl3(mix(iR, mix(uHotAnchor, wB * .88, sW), hot * .24) + gr * .022);
    dc = cl3(mix(wB * .86, pI * .92, clamp(.26 + dPM * .68, 0., .9)));
    a = clamp(fd * .66 * mix(1.02, 1.62, cl(uIntensity)) * ePr, 0., .84);
    da = clamp(dA * (.52 + .44 * sqrt(a)) * ePr, 0., .88);
  }
  highp float outAlpha=clamp(a+da*(1.-a),0.,1.);
  highp vec3 premulRgb=clamp(c,0.,1.)*a*(1.-da)+clamp(dc,0.,1.)*da;
  // 3-channel decorrelated triangular PDF dither to prevent 8-bit banding
  if(outAlpha>.0006){
    highp vec2 dp = gl_FragCoord.xy + fract(t * 1.7) * vec2(37., 19.);
    highp vec3 d3=vec3(ign(dp)-ign(dp.yx+vec2(11.3,27.1)),ign(dp+vec2(17.1,31.7))-ign(dp.yx+vec2(43.9,7.3)),ign(dp+vec2(53.3,13.9))-ign(dp.yx+vec2(29.7,61.1)));
    highp float dF=smoothstep(.0006,.008,outAlpha);
    outAlpha = clamp(outAlpha + d3.x * (.85 / 255.) * dF, 0., 1.);
    premulRgb=clamp(premulRgb+d3*(1.15/255.)*dF,vec3(0.),vec3(outAlpha));
  }
  outColor = clamp(vec4(premulRgb, outAlpha), 0., 1.);
}`;
  const GLOW_FRAG_SHADER = HORIZON_FRAGMENT_SHADER;
  let U;
  const _Z3 = [0, 0, 0], _L0 = [.145, .388, .922], _L1 = [.008, .518, .78], _L4 = [.851, .467, .024], _L5 = [.706, .325, .035];
  const _H_BASE_D = [
    [0, _Z3, _Z3],
    [1, [.54, .27, .19], [.74, .44, .26]],
    [0, _Z3, _Z3],
    [1, [.44, .36, .82], [.608, .447, .796]],
    [1, [.82, .545, .2], [.949, .722, .294]],
    [1, [.62, .659, .725], [.847, .878, .929]],
    [0, _Z3, _Z3],
  ];
  const _H_PRISM_D = [
    [0, _Z3, _Z3],
    [3, [.86, .41, .25], [.95, .62, .25]],
    [1, [.259, .522, .957], [.361, .776, .988]],
    [1, [.608, .447, .796], [.71, .56, .96]],
    [1, [.949, .722, .294], [.933, .682, .365]],
    [1, [.62, .659, .725], [.847, .878, .929]],
    [2, _Z3, _Z3],
  ];
  const _H_LIGHT = [
    [0, _L0, _L1],
    [2, [.761, .349, .204], [.635, .247, .141]],
    [3, _L0, _L1],
    [1, [.486, .227, .929], [.31, .275, .898]],
    [1, _L4, _L5],
    [4, [.267, .318, .4], [.416, .475, .569]],
    [1, [.149, .478, .961], [.710, .243, .725]],
  ];
  const _H_SEM_D = {
    1: [[.949, .722, .294], [.95985, .76155, .3591]],
    2: [[.851, .345, .365], [.7866, .301, .325]],
    3: [[.314, .745, .576], [.33186, .75678, .73256]],
  };
  const _H_SEM_L = {
    1: [_L4, [.793, .4102, .0284]],
    2: [[.863, .149, .149], [.77795, .13535, .13885]],
    3: [[.02, .588, .412], [.01496, .5586, .56656]],
  };
  const _HSL = { 0: [.361, .776, .988], 1: [.933, .682, .365], 5: [.847, .878, .929] };
  const _HCL = { 0: [.839, .933, 1], 1: _HSL[1], 5: _HSL[5] };
  const _HHA = { 0: [.19956, .36224, .92312], 1: [.635, .247, .141], 5: [.267, .318, .4] };
  const _HG3 = 'baseA,baseB,prismA,prismB,lightA,lightB,surgeLead,chimeLead,hotAnchor,semA,semB'.split(',');
  const _uCap = (k) => 'u' + k[0].toUpperCase() + k.slice(1);
  let _wp = null, _convMode = false;
  const _c01 = (v) => M.max(0, M.min(1, v));
  const _n3 = (v) => {
    const a = Array.isArray(v) ? v : typeof v === 'string' && (v = v.trim()) ? (parseCssColorToRgb(v) || v.split(',').map(Number)) : 0;
    if (!a || a.length < 3 || !a.every(Number.isFinite)) return 0;
    const k = a[0] > 1 || a[1] > 1 || a[2] > 1 ? 1 / 255 : 1;
    return [_c01(a[0] * k), _c01(a[1] * k), _c01(a[2] * k)];
  };
  const _wpN = (r) => {
    if (!r) return null;
    if (r.mono) return { m: 1 };
    const c = (Array.isArray(r) ? r : r.colors || []).map(_n3).filter(Boolean);
    while (c.length && c.length < 4) c.push(c[c.length - 1]);
    return c.length ? { c } : null;
  };
  function computeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode, cp0, convMode) {
    if (typeof cp0 === 'boolean' && convMode === U) { convMode = cp0; cp0 = null; }
    const wp = _wpN(cp0) || _wp, isConv = convMode !== U ? !!convMode : _convMode;
    const sp = surge > 1e-4 ? _c01(surge) : 0, cp = surge < -1e-4 ? _c01(-surge) : 0;
    const p1m = sp > 0 ? M.pow(1 - sp, 1.45) : cp > 0 ? M.pow(1 - cp, 1.35) : 1;
    const sc = wp?.m ? 5 : M.max(0, M.min(6, M.round(Number(spectrumCode) || 0))), semId = M.floor((Number(semanticCode) || 0) + .001);
    const bd = _H_BASE_D[sc] || _H_BASE_D[0], pd = _H_PRISM_D[sc] || _H_PRISM_D[0], ld = _H_LIGHT[sc] || _H_LIGHT[0];
    const semPair = (dark ? _H_SEM_D : _H_SEM_L)[semId < 1.5 ? 1 : semId < 2.5 ? 2 : 3];
    const hu = {
      pre0: [sp > 0 ? M.sin(sp * M.PI) * (1 - .32 * sp) : cp > 0 ? M.sin(cp * M.PI) * (1 - .28 * cp) : 0, sp > 0 ? 1.15 * (1 - p1m) : cp > 0 ? .04 + .43 * (1 - p1m) : 0, cp > 0 ? .7 * p1m + .04 : 0, M.pow(_c01(presence), .68)],
      pre1: [semId + (isConv ? 8 : 0), semId > .5 ? _c01(1 - (semanticCode - semId) / .98) : 0, sc === 5 ? prism * .28 : prism, .6 * (1 + .08 * (speed - 1))],
      modes: [bd[0], pd[0], ld[0], sc === 0 ? 1 : 0],
      baseA: bd[1], baseB: bd[2], prismA: pd[1], prismB: pd[2], lightA: ld[1], lightB: ld[2],
      surgeLead: _HSL[sc] || _HSL[0], chimeLead: _HCL[sc] || _HCL[0], hotAnchor: _HHA[sc] || _HHA[0],
      semA: semPair[0], semB: semPair[1],
    };
    if (wp?.c) {
      const [a, b, c, d] = wp.c, mul = (v, k) => v.map((x) => M.min(1, x * k)), mw = (v, w) => v.map((x) => x + (1 - x) * w);
      const lk = a[0] * .2126 + a[1] * .7152 + a[2] * .0722 > .76 ? .76 : 1;
      hu.pre1[2] = M.max(prism, .36);
      hu.modes = [1, 1, 4, 0]; hu.baseA = mul(a, .86); hu.baseB = mul(b, .92); hu.prismA = c; hu.prismB = d;
      hu.lightA = mul(a, lk); hu.lightB = mul(b, lk); hu.surgeLead = mw(a, .35); hu.chimeLead = mw(d, .45); hu.hotAnchor = mul(c, .72);
    }
    return hu;
  }
  function createBrandHorizonGLRenderer(canvas) {
    const gl = canvas?.getContext?.('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false }) || null;
    if (!gl || gl.isContextLost?.()) return null;
    let prog = null, u = {};
    const free = () => { if (prog) gl.deleteProgram(prog); prog = null; };
    function build() {
      free();
      const built = linkGlProgram(gl, GLOW_VERT_SHADER, HORIZON_FRAGMENT_SHADER, 'uRes,uDpr,uTime,uDark,uReach,uIntensity,uPresence,uPrism,uSurge,uSpeed,uSpectrum,uSemantic,uPre0,uPre1,uSpecModes'.split(',').concat(_HG3.map(_uCap)));
      prog = built.prog; u = built.u;
    }
    try { build(); } catch { try { free(); } catch {} return null; }
    const u1 = (loc, v) => { if (loc) gl.uniform1f(loc, v); };
    const u3 = (loc, v) => { if (loc && typeof gl.uniform3f === 'function') gl.uniform3f(loc, v[0], v[1], v[2]); };
    const u4 = (loc, v) => { if (loc && typeof gl.uniform4f === 'function') gl.uniform4f(loc, v[0], v[1], v[2], v[3]); };
    return {
      mode: 'webgl2', build, isContextLost: () => !!(gl.isContextLost?.()),
      clear() { if (!prog || gl.isContextLost?.()) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0) {
        if (!prog || gl.isContextLost?.()) return;
        const hu = computeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode);
        gl.viewport(0, 0, w, h); gl.useProgram(prog);
        gl.uniform2f(u.uRes, w, h); u1(u.uDpr, dpr); u1(u.uTime, timeSec);
        u1(u.uDark, dark ? 1 : 0); u1(u.uReach, reach); u1(u.uIntensity, intensity);
        u1(u.uPresence, presence); u1(u.uPrism, prism); u1(u.uSurge, surge);
        u1(u.uSpeed, speed); u1(u.uSpectrum, spectrumCode); u1(u.uSemantic, semanticCode);
        u4(u.uPre0, hu.pre0); u4(u.uPre1, hu.pre1); u4(u.uSpecModes, hu.modes);
        for (const k of _HG3) u3(u[_uCap(k)], hu[k]);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose(keep) { free(); if (!keep) try { gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {} },
    };
  }
  const _T2D_LA = [217, 119, 6, -37, -36, 3];
  const _T2D_SEM = { 1: [[242, 184, 75, 8, 28, 47], _T2D_LA], 2: [[217, 88, 93, -41, -28, -25], [220, 38, 38, -62, -10, -8]], 3: [[80, 190, 147, 12, 8, 105], [5, 150, 105, -3, -18, 94]] };
  const _T2D_SPC = { 5: [[158, 168, 185, 58, 56, 52], [68, 81, 102, 38, 40, 43]], 4: [[209, 139, 51, 33, 45, 24], _T2D_LA], 3: [[112, 92, 209, 69, 51, 36], [124, 58, 237, -45, 12, -8]], 2: [[49, 134, 255, 43, 64, -3], [37, 99, 235, -35, 33, -36]] };
  function sampleHorizonTone2D(spectrumCode, semanticCode, dark, phase, out) {
    const w = 0.5 + 0.5 * M.sin(phase * TAU);
    const ev = (t) => { out[0] = t[0] + t[3] * w; out[1] = t[1] + t[4] * w; out[2] = t[2] + t[5] * w; return out; };
    const sk = semanticCode === 1 ? 1 : semanticCode === 2 ? 2 : semanticCode >= 3 ? 3 : 0;
    if (sk) return ev(_T2D_SEM[sk][dark ? 0 : 1]);
    if (_wp?.c) {
      const f = (phase - M.floor(phase)) * 4, i = f | 0, u = f - i, a = _wp.c[i], b = _wp.c[(i + 1) & 3];
      const k = !dark && a[0] * .2126 + a[1] * .7152 + a[2] * .0722 > .76 ? 194 : 255;
      for (let j = 0; j < 3; j++) out[j] = (a[j] + (b[j] - a[j]) * u) * k;
      return out;
    }
    if (spectrumCode === 6) return horizonPrismRgb(phase, out, 2);
    if (spectrumCode === 1) return dark ? horizonPrismRgb(phase, out, 3) : ev([194, 89, 52, -28, 16, -22]);
    const st = _T2D_SPC[spectrumCode];
    return st ? ev(st[dark ? 0 : 1]) : horizonPrismRgb(phase, out, dark);
  }
  const _2D_SD = [92, 198, 252], _2D_SL = [37, 99, 235], _2D_CD = [214, 238, 255], _2D_CL = [2, 132, 199], _2D_LB = [46, 92, 235], _2D_DB = [32, 85, 202];
  function createBrandHorizon2DRenderer(canvas) {
    const ctx = canvas?.getContext?.('2d') || null;
    if (!ctx) return null;
    let image = null, pixels = null;
    const prismRgb = [0, 0, 0], surgeRgb = [0, 0, 0], bC = [0, 0, 0], dC = [0, 0, 0];
    const ensureImage = (w, h) => { if (!image || image.width !== w || image.height !== h) { image = ctx.createImageData(w, h); pixels = new Uint32Array(image.data.buffer); } };
    const mx3 = (a, b, t) => { for (let j = 0; j < 3; j++) a[j] += (b[j] - a[j]) * t; };
    return {
      mode: '2d', build() {},
      clear() {
        if (typeof ctx.clearRect === 'function') ctx.clearRect(0, 0, canvas.width || 0, canvas.height || 0);
        else if (canvas.width > 0 && canvas.height > 0) { ensureImage(canvas.width, canvas.height); pixels.fill(0); ctx.putImageData(image, 0, 0); }
      },
      draw(w, h, dpr, tS, dk, it, pr, rch = DEFAULT_HORIZON_AURA.reach, pm = 0, sg = 0, spd = 1, sC = 0, seC = 0) {
        if (!w || !h) return;
        ensureImage(w, h); pixels.fill(0);
        const { max, min, sin, exp, pow, round, abs, floor, sqrt, log } = M;
        const c255 = (v) => round(min(255, max(0, v))) & 255, sT = (d, p, o) => sampleHorizonTone2D(sC, seC, d, p, o);
        const rE = max(.01, rch), stS = 1 + .08 * (spd - 1), sUp = max(0, sg);
        const eP = sC === 5 ? pm * .28 : pm, hP = eP > 1e-4, hS = abs(sg) > 1e-4, cM = sC > 0 || seC > 0 || !!_wp;
        const dS = max(.5, dpr), cW = w / dS, cH = h / dS, st = max(1, round(dpr));
        const ePL = dk ? pr : pow(_c01(pr), .68), wGL = dk ? 1 : (1.02 + .6 * _c01(it)), dBM = dk ? (.68 + .56 * _c01(it)) : 1;
        const cv = dk && _convMode, foc = cv ? smooth((pr - .06) / .46) : 1, isP = sC === 0 && !_wp, wT = [1.14, .94, .66];
        const sp0 = sg > 1e-4 ? min(1, sg) : 0, cp0 = sg < -1e-4 ? min(1, -sg) : 0;
        const sE = sp0 ? sin(sp0 * M.PI) * (1 - .32 * sp0) : 0, fY0 = sp0 ? 1.15 * (1 - pow(1 - sp0, 1.45)) : 0;
        const cE = cp0 ? sin(cp0 * M.PI) * (1 - .28 * cp0) : 0, p1c = cp0 ? pow(1 - cp0, 1.35) : 1, rR0 = .04 + .43 * (1 - p1c), sY0 = .7 * p1c + .04;
        for (let py = 0; py < h; py += st) {
          const uY = 1 - py / h, yN = uY / rE;
          if (yN > 1.48 + .25 * sUp) continue;
          const ps = 1 / (.55 + uY), gB = cH * log(.55 + uY);
          for (let px = 0; px < w; px += st) {
            const uX = px / w, cX0 = px / dS, wA = sin(uX * 5.2 - tS * .68), wB = sin(uX * 8.6 + tS * .46 + 1.4);
            const ct = .5 + .32 * wA + .18 * wB, jt = (valueNoise(cX0 / 220 + tS * .18, tS * .11) - .5) * .68 + (wA * .65 + wB * .35) * .24;
            const hJ = max(0, yN + .25 * stS * jt), eX = smooth(uX / (cv ? .16 : .3)) * (1 - smooth((uX - (cv ? .84 : .7)) / (cv ? .16 : .3)));
            const xD = (abs(uX - .5) - .33) / .14, eFd = cv ? (.56 + .44 * eX) * (1 + .16 * exp(-xD * xD)) : .35 + .65 * eX;
            const gV = cv ? (.76 * exp(-hJ * hJ * (2.75 + .7 * foc)) + .24 * exp(-hJ * 2.2)) * (.78 + .4 * ct) * eFd : exp(-hJ * hJ * 4) * (.76 + .42 * ct) * eFd;
            let fd = dk ? min(1, gV * 1.12 * dBM * pr) : min(1, gV * 1.12);
            if (!hS && (dk ? fd < .008 : fd * ePL < .008)) continue;
            const mS = .5 + .5 * sin(uX * 3.2 + tS * .48), xEq = uX + .055 * sin(uX * TAU);
            const pP = cv ? xEq * (isP ? .78 : 1.05) - tS * .11 + (isP ? .06 : 0) + .31 * valueNoise(uX * 2.5 + 1.7 + tS * .06, yN * 1.4 - tS * .1) + .24 * yN + .1 * jt : uX * 1.18 - tS * .18 + .28 * valueNoise(uX * 3.1 + 1.7, yN * 1.6 - tS * .12) + .14 * yN;
            if (dk) {
              if (cM) sT(true, (cv ? xEq * .85 : uX * .8) + tS * .12, bC);
              else { bC[0] = 49 + 43 * mS; bC[1] = 134 + 64 * mS; bC[2] = 255 - 3 * mS; }
            } else {
              if (cM) { sT(false, pP, prismRgb); sT(false, uX * .5 + tS * .08, bC); }
              else { horizonPrismRgb(pP, prismRgb, false); bC[0] = 37 - 35 * mS; bC[1] = 99 + 33 * mS; bC[2] = 235 - 36 * mS; }
              const cL = .48 + .52 * smooth((jt + .24) / .5), e2 = cM ? eP : pm, dW = min(.94, (.48 + .46 * e2) * (.58 + .42 * cL)), dm = min(.9, .26 + e2 * .64);
              for (let j = 0; j < 3; j++) { dC[j] = (cM ? bC[j] * .86 : _2D_DB[j]) * (1 - dm) + prismRgb[j] * .92 * dm; bC[j] += (prismRgb[j] - bC[j]) * dW; }
            }
            let dBt = 0;
            if (hP || hS) {
              if (dk && hP) {
                sT(true, cv ? pP : pP + .18, prismRgb);
                if (cv) {
                  const bL = bC[0] * .2126 + bC[1] * .7152 + bC[2] * .0722, pM = smooth(eP);
                  const wC = _c01((prismRgb[0] - max(prismRgb[2], isP ? prismRgb[1] * .82 : 0)) / 155) * smooth((pM - .04) / .48);
                  for (let j = 0; j < 3; j++) bC[j] = (bC[j] + (bL * wT[j] - bC[j]) * wC) * (1 - pM) + prismRgb[j] * pM;
                } else mx3(bC, prismRgb, min(.92, (.35 + .65 * eP) * smooth((fd - .04) / .32) * (1 - .18 * smooth((fd - .72) / .27)) * (.62 + .38 * smooth((jt + .24) / .5))));
              }
              if (sp0) {
                const xR = (uX - .5) * 2, xS = smooth(uX / .22) * (1 - smooth((uX - .78) / .22)), dy = yN - (fY0 - .15 * xR * xR + .06 * jt);
                const ar = (dy >= 0 ? exp(-dy * dy * 24) : exp(-dy * dy * 5.2)) * sE * xS;
                fd = min(1, fd + ar * .52 * (dk ? pr : 1));
                sT(dk, pP + dy * 1.3 - sp0 * .35, surgeRgb);
                const wA0 = min(.88, ar * .82), sb = dk ? _2D_SD : _2D_SL;
                for (let j = 0; j < 3; j++) bC[j] += ((cM ? surgeRgb[j] : sb[j]) * .34 + surgeRgb[j] * .66 - bC[j]) * wA0;
                dBt += ar * .58 * (dk ? pr : 1);
              } else if (cp0) {
                const rx = abs(uX - .5), dr = (rx - rR0) / .135, dsy = yN - sY0;
                const ch = (exp(-dr * dr) + .32 * (1 - cp0) * expClamp(rx * rx * 18)) * exp(-dsy * dsy * 13.5) * (1 - smooth((yN - 1.05) / .3)) * cE;
                fd = min(1, fd + ch * .46 * (dk ? pr : 1));
                sT(dk, uX * 1.5 + rx * 2 - cp0 * .35, surgeRgb);
                const wC0 = min(.88, ch * .84), cb = dk ? _2D_CD : _2D_CL, cw = dk ? .78 : .55;
                for (let j = 0; j < 3; j++) bC[j] += ((cM ? surgeRgb[j] : cb[j] * cw + surgeRgb[j] * (1 - cw)) - bC[j]) * wC0;
                dBt += ch * .42 * (dk ? pr : 1);
              }
            }
            if (dk ? fd < .008 : fd * ePL < .008) continue;
            const gx = (cX0 - cW * .5) * ps, gy = gB + 10 * sin(gx * .007 + tS * .42) - tS * 1.4;
            const cX = gx / 7 - floor(gx / 7) - .5, cY = gy / 7 - floor(gy / 7) - .5, dt0 = sqrt(cX * cX + cY * cY);
            const bd = min(1, smooth((fd - .25) / .25) * (1 - smooth((fd - .72) / .26)) + dBt);
            let fA, dA, R, G, B;
            if (dk) {
              dA = dt0 < .26 ? (1 - smooth((dt0 - .12) / .14)) * bd * .65 : 0; fA = fd * .48;
              const dL = sC === 5 ? 36 : 56;
              R = c255(bC[0] + dA * (sC === 5 ? 36 : 72)); G = c255(bC[1] + dA * dL); B = c255(bC[2] + dA * (sC === 5 ? 38 : 24));
            } else {
              fA = min(.84, fd * .66 * wGL * ePL);
              dA = dt0 < .24 ? min(.88, (1 - smooth((dt0 - .14) / .1)) * bd * (.52 + .44 * sqrt(fA)) * ePL) : 0;
              const hL = .24 * smooth((fd - .65) / .35), cA = fA + dA * (1 - fA);
              if (cA <= .002) continue;
              const wF = (fA * (1 - dA)) / cA, wD = dA / cA, c3 = (j) => c255((bC[j] * (1 - hL) + (cM ? bC[j] * .85 : _2D_LB[j]) * hL) * wF + dC[j] * wD);
              R = c3(0); G = c3(1); B = c3(2);
            }
            const A = round(_c01(fA + dA * (1 - fA)) * 255) & 255;
            if (A === 0) continue;
            const pk = LITTLE_ENDIAN ? ((A << 24) | (B << 16) | (G << 8) | R) >>> 0 : ((R << 24) | (G << 16) | (B << 8) | A) >>> 0;
            for (let sy = 0; sy < st && py + sy < h; sy++) for (let sx = 0, ro = (py + sy) * w + px; sx < st && px + sx < w; sx++) pixels[ro + sx] = pk;
          }
        }
        ctx.putImageData(image, 0, 0);
      },
      dispose() {},
    };
  }
  const expClamp = (v) => (v > 40 ? 0 : M.exp(-v));
  function parseAmbientScale(raw) {
    if (raw == null || raw === '') return 1;
    const n = Number(raw);
    return !Number.isFinite(n) ? 1 : n <= 0 ? 0 : M.max(0, M.min(1, n > 1 ? n / 100 : n));
  }

  function mountBrandHorizonGlow(canvas, opts = {}) {
    if (!canvas) {
      const N = () => {}, F0 = () => false, dA = () => ({ ...DEFAULT_HORIZON_AURA });
      return {
        mode: 'none', resize: N, invalidate: N, clear: N, draw: N, dispose: N,
        setAuraParams: dA, getAuraParams: dA,
        getExtendedState: () => ({ ...DEFAULT_HORIZON_AURA, spectrum: 'default', semantic: 'none', ambientIntensity: 1, sleeping: true }),
        drawStaticSnapshot: F0, isSleeping: () => true, isContextLost: F0,
      };
    }
    const extRen = opts.externalRenderer || null, cf = clampFinite, mx = M.max, mn = M.min;
    const ren = pickRen(canvas, opts, () => createBrandHorizonGLRenderer(canvas), () => createBrandHorizon2DRenderer(canvas));
    let cssW = mx(0, Number(opts.width ?? canvas.clientWidth ?? 0)), cssH = mx(0, Number(opts.height ?? canvas.clientHeight ?? 0));
    const maxDpr = extRen ? 2 : 1.75;
    let dpr = mx(0.5, mn(maxDpr, Number(opts.dpr || 1)));
    const bAura = {
      reach: cf(opts.reach, DEFAULT_HORIZON_AURA.reach, .05, 1),
      prism: cf(opts.prism, DEFAULT_HORIZON_AURA.prism, 0, 1),
      surge: cf(opts.surge, DEFAULT_HORIZON_AURA.surge, -1, 1),
      speed: cf(opts.speed, DEFAULT_HORIZON_AURA.speed, 0, 3),
    };
    const aAura = { ...bAura };
    let bSpec = opts.spectrum !== U ? String(opts.spectrum) : (opts.accent !== U ? String(opts.accent) : null);
    let bSem = opts.semantic !== U ? String(opts.semantic) : 'none', bAmb = cf(opts.ambientIntensity, 1, 0, 1);
    let aSpec = bSpec || 'default', aSem = bSem, aAmb = bAmb;
    let hasCust = !!extRen || opts.reach !== U || opts.prism !== U || opts.surge !== U || opts.speed !== U;
    let startMs = null, lastClk = null, lastRaw = null, flowSec = 0, lastDraw = -Infinity;
    let lDark = null, lStr = -1, lReach = -1, lPrism = -1, lSurge = -9, lSpeed = -1, lConv = null;
    let lSpec = -1, lSem = -1, lPal = '', semMix = 0, holdSem = 0, clrZ = false, stale = true, slp = false;
    const onCL = (e) => { e?.preventDefault?.(); try { opts?.onContextLost?.(e); } catch {} };
    const onCR = () => { try { ren?.build?.(); } catch {} stale = true; };
    if (!extRen && canvas.addEventListener) { canvas.addEventListener('webglcontextlost', onCL); canvas.addEventListener('webglcontextrestored', onCR); }
    function syncSize(w, h, ndIn) {
      const nw = mx(0, M.round(Number(w || 0))), nh = mx(0, M.round(Number(h || 0)));
      const nd = mx(.5, mn(maxDpr, Number(ndIn || dpr || 1)));
      if (extRen) {
        if (extRen.resize(nw, nh, nd)) { cssW = nw; cssH = nh; dpr = nd; clrZ = false; stale = true; }
        return;
      }
      const pw = mx(1, M.round(nw * nd)), ph = mx(1, M.round(nh * nd));
      if (nw !== cssW || nh !== cssH || nd !== dpr || canvas.width !== pw || canvas.height !== ph) {
        cssW = nw; cssH = nh; dpr = nd;
        if (nw > 0 && nh > 0) { canvas.width = pw; canvas.height = ph; }
        clrZ = false; stale = true;
      }
    }
    if (!extRen && cssW > 0 && cssH > 0 && (!canvas.width || !canvas.height)) syncSize(cssW, cssH, dpr);
    function setAuraParams(ex) {
      if (!ex || typeof ex !== 'object') {
        Object.assign(bAura, DEFAULT_HORIZON_AURA);
        bSpec = null; bSem = aSem = 'none'; bAmb = aAmb = 1; aSpec = 'default'; hasCust = !!extRen;
      } else {
        for (const k of ['reach', 'prism', 'surge', 'speed']) {
          if (ex[k] !== U) bAura[k] = cf(ex[k], bAura[k], k === 'surge' ? -1 : k === 'reach' ? .05 : 0, k === 'speed' ? 3 : 1);
        }
        if (ex.spectrum !== U || ex.accent !== U) bSpec = aSpec = String(ex.spectrum ?? ex.accent);
        if (ex.semantic !== U) bSem = aSem = String(ex.semantic);
        if (ex.ambientIntensity !== U) bAmb = aAmb = cf(ex.ambientIntensity, bAmb, 0, 1);
        hasCust = true;
      }
      Object.assign(aAura, bAura); stale = true;
      return { ...aAura };
    }
    const clearCv = () => { ren?.clear?.(); clrZ = true; slp = true; };
    function renderIn(nowIn, arg1 = {}, sArg, exArg, fStatic = false) {
      if (!ren) return false;
      if (extRen) { if (!extRen.canDraw()) return false; }
      else if (canvas.width <= 0 || canvas.height <= 0 || isCanvasDocHidden(canvas)) return false;
      if (fStatic && nowIn && typeof nowIn === 'object') { exArg = sArg; sArg = arg1; arg1 = nowIn; nowIn = 0; }
      const isObj = typeof arg1 === 'object' && arg1 !== null;
      let still = fStatic, dark = true, rawS = 1, ex = null;
      if (isObj) {
        still = fStatic || !!(arg1.still || arg1.staticSnapshot);
        dark = arg1.dark !== false; rawS = arg1.strength ?? arg1.prismStrength ?? 1;
        const nest = sArg && typeof sArg === 'object' ? sArg : (arg1.extra && typeof arg1.extra === 'object' ? arg1.extra : null);
        if (nest || 'reach,prism,surge,speed,spectrum,accent,semantic,ambientIntensity,continuous,wpPalette,conv'.split(',').some((k) => arg1[k] !== U)) {
          ex = nest ? { ...arg1, ...nest } : arg1;
        }
      } else {
        dark = arg1 !== false; rawS = sArg ?? 1; ex = exArg && typeof exArg === 'object' ? exArg : null;
        still = fStatic || !!(ex && (ex.still || ex.staticSnapshot));
      }
      const amb = ex && ex.ambientIntensity !== U ? cf(ex.ambientIntensity, bAmb, 0, 1) : bAmb;
      aAmb = amb;
      const str = cf(rawS, 1, 0, 1) * amb;
      if (amb <= 0 || (fStatic && str <= 0)) { if (!clrZ) clearCv(); else slp = true; return false; }
      const ga = (k, lo, hi) => (ex?.[k] !== U ? cf(ex[k], bAura[k], lo, hi) : bAura[k]);
      const reach = ga('reach', .05, 1), prism = ga('prism', 0, 1), surge = ga('surge', -1, 1), speed = ga('speed', 0, 3);
      const wp = _wpN(ex?.wpPalette), pk = wp ? String(ex.wpPaletteKey || (wp.m ? 'm' : wp.c[0])) : '';
      const rawSp = ex && (ex.spectrum !== U || ex.accent !== U) ? (ex.spectrum ?? ex.accent) : bSpec;
      const specC = wp?.m ? 5 : rawSp != null ? resolveHorizonSpectrumCode(rawSp) : detectHostSpectrumCode(canvas, dark);
      const rawSem = ex?.semantic !== U ? ex.semantic : bSem, semC = resolveHorizonSemanticCode(rawSem);
      aAura.reach = reach; aAura.prism = prism; aAura.surge = surge; aAura.speed = speed;
      aSpec = rawSp || (specC === 1 ? 'warm' : 'default'); aSem = String(rawSem || 'none');

      const rawNow = Number(nowIn || 0);
      const inSec = !extRen && (ex?.timeUnit === 'sec' || (!isObj && lastRaw !== null && rawNow > 0 && rawNow < 1e4 && M.abs(rawNow - lastRaw) > 0 && M.abs(rawNow - lastRaw) < .5));
      lastRaw = rawNow;
      const nowMs = inSec ? rawNow * 1000 : rawNow;
      if (startMs === null) startMs = nowMs;
      const ext = !!ex || hasCust, realSec = still ? 0 : mx(0, (nowMs - startMs) / 1000);
      const ramp = still || fStatic || ext ? 1 : -(M.cos(M.PI * _c01(realSec / 1.4)) - 1) * .5;
      const baseP = mx(.22, ramp);
      const isConv = ex?.conv !== U ? !!ex.conv : (opts.conv !== U ? !!opts.conv : /\bag-cs-conv-glow\b/.test(String(canvas.className || '')));
      const dirty = fStatic || dark !== lDark || isConv !== lConv || specC !== lSpec || semC !== lSem || pk !== lPal || M.abs((semC > 0 ? 1 : 0) - semMix) > .005 || M.abs(str - lStr) >= .005 || M.abs(reach - lReach) >= .002 || M.abs(prism - lPrism) >= .002 || M.abs(surge - lSurge) >= .001 || M.abs(speed - lSpeed) >= .005;
      const gap = ren.mode === 'webgl2' || extRen ? 0 : ext ? 14 : baseP < 1 ? 33 : 42;
      if (!extRen && !stale && !dirty && (still || (gap > 0 && M.abs(nowMs - lastDraw) < gap))) { if (fStatic) slp = true; return false; }
      let dt = 0;
      if (fStatic) { if (flowSec === 0) flowSec = 2.4; lastClk = nowMs; slp = true; }
      else if (still) { lastClk = nowMs; slp = true; }
      else {
        slp = false;
        if (lastClk === null || nowMs < lastClk) { if (lastClk === null && !extRen) flowSec = mn(2.4, realSec * speed); lastClk = nowMs; }
        else { dt = mn(.35, mx(0, (nowMs - lastClk) / 1000)); lastClk = nowMs; flowSec += dt * speed; }
      }
      if (semC > 0) holdSem = semC;
      if (fStatic || still) semMix = semC > 0 ? 1 : 0;
      else { const tgt = semC > 0 ? 1 : 0; semMix += (tgt - semMix) * mn(1, mx(.04, dt / .45)); if (M.abs(tgt - semMix) < .01) semMix = tgt; }
      const effSem = holdSem > 0 && semMix > .005 ? holdSem + (1 - semMix) * .98 : 0;
      const breath = fStatic ? .64 : still ? .58 : .46 + .24 * M.sin(flowSec * 1.15) + .06 * M.sin(flowSec * 2.05 + .9);
      const inten = !ext && str >= .999 ? breath * (.2 + .8 * str) : breath * (.55 + .45 * str);
      const pres = baseP * (str <= 0 ? 0 : str >= .999 ? 1 : M.pow(str, .78));
      const pWp = _wp, pCv = _convMode;
      _wp = wp; _convMode = isConv;
      try { ren.draw(canvas.width || 0, canvas.height || 0, dpr, 12 + flowSec, dark, inten, pres, reach, prism, surge, speed, specC, effSem, { still: !!still, continuous: !!ex?.continuous }); }
      finally { _wp = pWp; _convMode = pCv; }
      clrZ = stale = false;
      lastDraw = nowMs; lDark = dark; lConv = isConv; lStr = str; lReach = reach; lPrism = prism; lSurge = surge; lSpeed = speed; lSpec = specC; lSem = semC; lPal = pk;
      return true;
    }
    return {
      mode: ren ? ren.mode : 'none', isContextLost: () => !!(ren?.isContextLost?.()),
      getBufferSize: () => (ren?.getBufferSize ? ren.getBufferSize() : { width: canvas.width || 0, height: canvas.height || 0, dpr }),
      releaseBackingStore() { stale = true; slp = true; ren?.releaseBackingStore?.(); },
      resize: syncSize, invalidate() { stale = true; }, clear: clearCv, setAuraParams,
      getAuraParams: () => ({ ...aAura }),
      getExtendedState: () => ({ ...aAura, spectrum: aSpec, semantic: aSem, ambientIntensity: aAmb, sleeping: slp || !!(ren?.isSleeping?.()) }),
      isSleeping: () => slp || !!(ren?.isSleeping?.()),
      draw: (n, a = {}, s, e) => renderIn(n, a, s, e, false),
      drawStaticSnapshot: (n, a = {}, s, e) => { stale = true; return renderIn(n, a, s, e, true); },
      dispose(keep) {
        slp = true;
        if (!extRen && canvas.removeEventListener) { canvas.removeEventListener('webglcontextlost', onCL); canvas.removeEventListener('webglcontextrestored', onCR); }
        ren?.dispose(keep);
      },
    };
  }
  return Object.freeze({ RIPPLE, createWaveField, createGlyphField, mountBrandHorizonGlow, parseCssColorToRgb, parseAmbientScale });
}

/* SPDX-License-Identifier: GPL-3.0-only
 * Derived from RMvdesi/obsidian-prism, commit f9294d6bb617ed45a1830b441ac5e1ca2795d6b7.
 * Modified 2026-12-06 for caller-owned DSH canvases; no host DOM or global publication.
 */
function createPrismRim(G) {
  const W = '255,255,255', rW = (a) => `rgba(${W},${a})`, W98 = rW('.98'), W92 = rW('.92'), NP = '218,226,240';
  const rz = (c) => `rgba(${c},0)`, W0 = rW(0);
  const RIM_PALETTES = Object.fromEntries(
    (
      'default|0=rgba(255,255,255,.96)/.24=#4285F4/.5=#9B72CB/.74=#EA4335/.92=#FBBC04/1=rgba(251,188,4,0)|.56=#C8DDF5/.76=#D6D0F2/.85=rgba(214,208,242,0)/1=rgba(214,208,242,0);' +
      'warm|0=rgba(255,246,238,.95)/.26=#F6BD60/.54=#F0A37E/.82=#D97757/1=rgba(217,119,87,0)|.56=#F3DAC4/.76=#F0CFD3/.85=rgba(240,207,211,0)/1=rgba(240,207,211,0);' +
      'cobalt|0=rgba(240,249,255,.96)/.26=#7CE2FF/.56=#4285F4/.86=#1B49B2/1=rgba(27,73,178,0)|.56=#C5E2F5/.76=#C8D5F5/.85=rgba(200,213,245,0)/1=rgba(200,213,245,0);' +
      'iris|0=rgba(245,243,255,.95)/.26=#DDD6FE/.56=#A58AF8/.86=#6D28D9/1=rgba(109,40,217,0)|.56=#DCD2F5/.76=#ECD2EE/.85=rgba(236,210,238,0)/1=rgba(236,210,238,0);' +
      'amber|0=rgba(255,251,235,.95)/.26=#FDE68A/.56=#F2B84B/.86=#D97706/1=rgba(217,119,6,0)|.56=#F3E4BC/.76=#F2D8BF/.85=rgba(242,216,191,0)/1=rgba(242,216,191,0);' +
      'mono|0=rgba(248,250,252,.92)/.28=#E2E8F0/.6=#94A3B8/.88=#64748B/1=rgba(100,116,139,0)|.56=#DCE2EA/.76=#CFD7E2/.85=rgba(207,215,226,0)/1=rgba(207,215,226,0)'
    )
      .split(';')
      .map((b) => {
        const [k, d, l] = b.split('|');
        const p = (x, w) => (w ? [[0, W98], [.35, W92]] : []).concat(x.split('/').map((t) => { const [u, v] = t.split('='); return [+u, v]; }));
        return [k, { dark: p(d), light: p(l, 1) }];
      })
  );

  const { min: mn, max: mx, ceil: cl, round: rn, abs: ab } = Math;
  const isFn = (v) => typeof v === 'function', T = (f) => { try { return f(); } catch {} };
  const ga = (e, k) => e?.getAttribute?.(k);
  const ra = (e, k) => e?.removeAttribute?.(k);
  const dis = (e) => !e || e.isConnected === false;
  const gbr = (e) => e?.getBoundingClientRect?.();
  const addS = (g, a) => { for (let i = 0; i < a.length; i += 2) g.addColorStop(a[i], a[i + 1]); return g; };
  const radG = (ctx, x, y, r, st) => addS(ctx.createRadialGradient(x, y, 0, x, y, r), st);
  const palS = (g, tk, dk, ws) => { for (const [o, c] of (dk && ws ? ws : (RIM_PALETTES[tk] || RIM_PALETTES.default)[dk ? 'dark' : 'light'])) g.addColorStop(o, c); return g; };
  const rg = (c, a) => `rgba(${c},${a.toFixed(4)})`;
  const boxOf = (cx, cy, r, w, h) => [cx > r ? (cx - r) | 0 : 0, cy > r ? (cy - r) | 0 : 0, mn(w, cl(cx + r)), mn(h, cl(cy + r))];

  const wpSpec = null, wpSig = '';
  const wpOn = () => false, busOf = () => null, winOf = () => G;
  const clrEnt = e => {
    if (e?.ctx && e.cv?.width && e.cv?.height) e.ctx.clearRect(0, 0, e.cv.width, e.cv.height);
    if (e) { e.cl = true; e._s = ''; }
  };
    const cGrad = (e, slot, key, build) => {
      const c = e._gc || (e._gc = Object.create(null)), h = c[slot];
      return h && h.k === key ? h.g : (c[slot] = { k: key, g: build() }).g;
    };


    const strokeRR = (ctx, x, y, w, h, r) => {
      ctx.beginPath();
      if (isFn(ctx.roundRect)) { ctx.roundRect(x, y, w, h, r); return; }
      const cr = mx(0, mn(r, w * .5, h * .5));
      ctx.moveTo(x + cr, y);
      ctx.arcTo(x + w, y, x + w, y + h, cr);
      ctx.arcTo(x + w, y + h, x, y + h, cr);
      ctx.arcTo(x, y + h, x, y, cr);
      ctx.arcTo(x, y, x + w, y, cr);
      ctx.closePath();
    };

    const traceGhost = (ctx, s) => {
      ctx.beginPath();
      const pts = [0, 0, 0, 13.8, 3.6, 10.5, 6.1, 15.6, 8, 14.7, 5.5, 9.6, 10.1, 9.6];
      ctx.moveTo(0, 0);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i] * s, pts[i + 1] * s);
      ctx.closePath();
    };

    const drawRefl = (e, ctx, gx, gy, w, h, dpr, dark, effA, rW, rH, lx, ly) => {
      if ((rW || 0) * (rH || 0) > 120000) return;
      const dO = Math.hypot(lx < 0 ? -lx : lx > rW ? lx - rW : 0, ly < 0 ? -ly : ly > rH ? ly - rH : 0);
      if (dO > 42) return;
      const a = effA * mx(0, 1 - dO / 42) * (dark ? 1 : .36);
      if (a <= 0.01) return;
      const rx = gx + 3.2 * dpr, ry = gy + 4.2 * dpr, gk = `${dpr}|${dark ? 1 : 0}`;
      const cx = rx + 2 * dpr, cy = ry + 3 * dpr, rr = 26 * dpr;
      const [x0, y0, x1, y1] = boxOf(cx, cy, rr, w, h);
      ctx.save(); ctx.globalAlpha = (ctx.globalAlpha ?? 1) * a;
      const sb = '232,238,248', iz = rz(NP);
      if (x1 > x0 && y1 > y0) {
        ctx.save(); ctx.translate(cx, cy);
        ctx.fillStyle = cGrad(e, 'rr', gk, () => radG(ctx, 0, 0, rr, dark ? [0, rg('248,252,255', .135), .45, rg('216,232,252', .05), 1, rz('200,220,250')] : [0, rg(W, .18), .45, rg(NP, .05), 1, rz(sb)]));
        ctx.fillRect(x0 - cx, y0 - cy, x1 - x0, y1 - y0);
        ctx.restore();
      }
      const drawL = (slot, ox, oy, s, lx1, ly1, st) => {
        ctx.save(); ctx.translate(rx + ox * dpr, ry + oy * dpr); traceGhost(ctx, s);
        ctx.fillStyle = cGrad(e, slot, gk, () => addS(ctx.createLinearGradient(0, 0, lx1 * s, ly1 * s), st)); ctx.fill(); ctx.restore();
      };
      drawL('rl1', -.55, -.55, 1.18 * dpr, 8, 16, dark ? [0, rg('232,242,255', .055), .55, rg('204,224,248', .024), 1, rz('180,205,238')] : [0, rg(sb, .08), .55, rg(NP, .03), 1, iz]);
      drawL('rl2', 0, 0, 1.04 * dpr, 7, 15, dark ? [0, rg('252,254,255', .115), .45, rg('222,235,252', .048), 1, rg('190,210,240', .006)] : [0, rg(W, .18), .45, rg(sb, .05), 1, iz]);
      ctx.restore();
    };

    const paintRim = (e, active, lx, ly, radius, dark, toneKey = 'default', amb = 1) => {
      if (!e || !e.ctx || !e.cv || !e.rect) return false;
      if (!active || amb <= 0.001) { clrEnt(e); return true; }
      const isM = !!e.mm, isRB = !isM && !!e.rb, isRT = !isM && !!e.rt, ip = e.ip || 0;
      const dprCap = busOf()?.getAdaptiveDprCap?.(1.5) || 1.5;
      const dpr = mn(winOf()?.devicePixelRatio || G.devicePixelRatio || 1, dprCap);
      const w = mx(4, rn((e.rect.width + ip) * dpr));
      const h = mx(4, rn((e.rect.height + ip) * dpr));
      const cssR = e.br >= 0 ? e.br : 10, dk = dark ? 1 : 0;
      const effA = mx(0, mn(1, amb * (!isM && toneKey === 'mono' ? (wpSpec ? 0.96 : 0.58) : 1)));
      const wpFb = dark && !wpSpec && wpOn();
      const tkK = `${dk}|${toneKey}|${wpSig || (wpFb ? 1 : '')}`;
      const sig = `${w}|${h}|${radius}|${isM ? `${dk}|m|` : tkK}|${isRB ? 'b' : isRT ? 't' : ''}|${effA.toFixed(3)}|${cssR}|${ip}`;
      const stC = e.cv.style, hCv = stC?.display === 'none' || stC?.visibility === 'hidden' || stC?.opacity === '0';
      if (!e.cl && !hCv && e.cv.width === w && e.cv.height === h && e._s === sig && ab(lx - e._x) < 0.5 && ab(ly - e._y) < 0.5) return true;
      if (hCv && stC) { if (stC.display === 'none') stC.display = ''; if (stC.visibility === 'hidden') stC.visibility = ''; if (stC.opacity === '0') stC.opacity = ''; }
      if (e.cv.width !== w || e.cv.height !== h) { e.cv.width = w; e.cv.height = h; }
      e.cl = false; e._s = sig; e._x = lx; e._y = ly;
      const ctx = e.ctx;
      ctx.clearRect(0, 0, w, h);
      const padOff = ip * 0.5, gx = (lx + padOff) * dpr, gy = (ly + padOff) * dpr, gr = radius * dpr;
      const inset = (ip ? 1 : 0.75) * dpr, rw = mx(2, w - inset * 2), rh = mx(2, h - inset * 2), rr = mn(rw * 0.5, rh * 0.5, cssR * dpr);
      const prevA = ctx.globalAlpha, resA = () => { ctx.globalAlpha = prevA ?? 1; return true; };
      const canS = isFn(ctx.save), canClip = canS && isFn(ctx.clip), canTr = canS && isFn(ctx.translate) && isFn(ctx.restore);
      const clipBox = (x, y, cw, ch, cr, drawFn) => { ctx.save(); strokeRR(ctx, x, y, cw, ch, cr); ctx.clip(); drawFn(); ctx.restore(); };
      const strokeRad = (slot, key, tx, ty, rad, lw, al, mk, ex) => {
        const g = canTr ? cGrad(e, slot, key, () => mk(0, 0, rad)) : mk(tx, ty, rad), dx = canTr ? tx : 0, dy = canTr ? ty : 0;
        if (canTr) { ctx.save(); ctx.translate(tx, ty); }
        strokeRR(ctx, inset - dx, inset - dy, rw, rh, rr);
        ctx.globalAlpha = al; ctx.lineWidth = lw; ctx.strokeStyle = g; ctx.stroke();
        if (ex) ex();
        if (canTr) ctx.restore();
      };

      if (isM) {
        if (canClip && isFn(ctx.fillRect)) {
          clipBox(0, 0, w, h, mn(w * .5, h * .5, cssR * dpr), () => {
            const mr = (dark ? 210 : 120) * dpr, [x0, y0, x1, y1] = boxOf(gx, gy, mr, w, h);
            if (x1 > x0 && y1 > y0) {
              const mF = dark
                ? [0, rg('238,245,255', .068), .42, rg('206,224,250', .026), .8, rg('180,202,238', .006), 1, rz('180,202,238')]
                : [0, rg(W, .11), .46, rg(NP, .032), .85, rz(NP), 1, rz(NP)];
              if (canTr) {
                ctx.save(); ctx.globalAlpha = (prevA ?? 1) * effA; ctx.translate(gx, gy);
                ctx.fillStyle = cGrad(e, 'mf', `${mr}|${dk}`, () => radG(ctx, 0, 0, mr, mF));
                ctx.fillRect(x0 - gx, y0 - gy, x1 - x0, y1 - y0); ctx.restore();
              } else {
                ctx.globalAlpha = (prevA ?? 1) * effA;
                ctx.fillStyle = radG(ctx, gx, gy, mr, mF);
                ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
                ctx.globalAlpha = prevA ?? 1;
              }
            }
            if (isFn(ctx.translate) && isFn(ctx.createLinearGradient)) drawRefl(e, ctx, gx, gy, w, h, dpr, dark, effA, e.rect.width, e.rect.height, lx, ly);
          });
        }
        const mSt = dark ? [0, rW('.95'), .24, 'rgba(232,240,252,0.56)', .54, 'rgba(186,202,228,.18)', .85, 'rgba(148,168,198,.03)', 1, rz('148,168,198')] : [0, W98, .35, W92, .58, 'rgba(204,218,242,.74)', .76, 'rgba(216,210,242,.46)', .85, rz('216,210,242'), 1, rz('216,210,242')];
        strokeRad('ms', `${gr}|${dk}`, gx, gy, gr, (dark ? 1.35 : 1.15) * dpr, dark ? effA : mn(.38, effA * .38), (x, y, rad) => radG(ctx, x, y, rad, mSt));
        return resA();
      }

      const mkPal = (x, y, rad) => wpFb ? radG(ctx, x, y, rad, [0, W98, .26, rg('218,226,240', .62), .6, rg('182,196,218', .38), 1, rz(NP)]) : palS(ctx.createRadialGradient(x, y, 0, x, y, rad), toneKey, dark, wpSpec);
      if (isRB || isRT) {
        const gyR = isRT ? -16 * dpr : h + 16 * dpr, grR = (dark ? mx(radius * 1.15, 220) : mn(128, mx(98, radius * 1.05))) * dpr;
        const ob = ly - e.rect.height, md = isRT ? -ly : ob, cd = isRT ? ob : -ly;
        const att = md > 150 ? mx(0, 1 - (md - 150) / 190) : cd > 0 ? mx(0, 1 - cd / 80) : 1;
        const aR = effA * (dark ? (wpSpec ? .52 : .46) : .30) * att;
        if (aR > .004) {
          strokeRad(isRT ? 'rt' : 'rb', `${grR}|${tkK}`, gx, gyR, grR, (wpSpec && dark ? 1.2 : 1.15) * dpr, aR, mkPal);
          if (canClip) {
            clipBox(inset, inset, rw, rh, rr, () => {
              const wh = mn(rh, (isRT ? 16 : 14) * dpr), wr = mx(grR * (dark ? .72 : .82), (dark ? 160 : 102) * dpr), wy = isRT ? -2 * dpr : h + 2 * dpr;
              const yTop = isRT ? inset : mx(0, h - wh), wa = (isRT ? (dark ? .085 : .14) : (dark ? .032 : .05)) * aR, w1 = rW(1);
              if (canTr) {
                ctx.globalAlpha = wa;
                const sc = isRT && isFn(ctx.scale) && wr > 0 && wh > 0;
                ctx.translate(gx, sc ? inset : wy);
                if (sc) ctx.scale(1, wh / wr);
                ctx.fillStyle = cGrad(e, isRT ? 'rwt' : 'rw', `${wr}|${dk}`, () => radG(ctx, 0, 0, wr, sc ? [0, w1, .55, rW('.32'), 1, W0] : [0, w1, 1, W0]));
                ctx.fillRect(-gx, sc ? 0 : yTop - wy, w, sc ? wr : wh);
              } else {
                ctx.globalAlpha = 1;
                ctx.fillStyle = radG(ctx, gx, wy, wr, [0, rg(W, wa), 1, W0]);
                ctx.fillRect(0, yTop, w, wh);
              }
            });
          }
          if (canS && isFn(ctx.createLinearGradient)) {
            const z0 = rz('0,0,0');
            ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.globalAlpha = 1;
            ctx.fillStyle = cGrad(e, isRT ? 'mkt' : 'mk', `${h}`, () =>
              addS(ctx.createLinearGradient(0, isRT ? 0 : h, 0, isRT ? h : 0), [0, '#000', .22, 'rgba(0,0,0,.68)', .48, z0, 1, z0])
            );
            ctx.fillRect(0, 0, w, h); ctx.restore();
          }
        }
        return resA();
      }

      const nmA = dark ? effA : mn(.40, effA * .36);
      if (dark && wpSpec) {
        const grW = gr * 1.16, crR = gr * .54, bgR = gr * .34;
        if (canTr && canClip && isFn(ctx.fillRect)) {
          clipBox(inset, inset, rw, rh, rr, () => {
            ctx.translate(gx, gy);
            ctx.globalAlpha = nmA;
            ctx.fillStyle = cGrad(e, 'nmf', `${bgR}`, () => radG(ctx, 0, 0, bgR, [0, rW('.11'), .55, rW('.03'), 1, W0]));
            ctx.fillRect(-bgR, -bgR, bgR * 2, bgR * 2);
          });
        }
        const mkC = (x, y, r) => radG(ctx, x, y, r, [0, W98, .26, 'rgba(250,253,255,.88)', .58, rW('.30'), 1, W0]);
        const st2 = (lw, a) => { ctx.lineWidth = lw * dpr; ctx.globalAlpha = a; ctx.stroke(); };
        strokeRad('nm', `${grW}|${tkK}`, gx, gy, grW, 4.2 * dpr, mn(1, nmA * .42), mkPal, () => {
          st2(1.85, mn(1, nmA * 1.05));
          ctx.strokeStyle = canTr ? cGrad(e, 'nmc', `${crR}`, () => mkC(0, 0, crR)) : mkC(gx, gy, crR);
          st2(1.15, nmA);
        });
      } else strokeRad('nm', `${gr}|${tkK}`, gx, gy, gr, (dark ? 1.45 : 1.15) * dpr, nmA, mkPal);
      return resA();
    };


  function createRenderer(canvas) {
    const ctx = canvas?.getContext?.('2d');
    if (!ctx) return null;
    const e = { cv: canvas, ctx, ip: 0, mm: false, rb: false, rt: false, br: 12, cl: true, _s: '', _x: -9999, _y: -9999 };
    return {
      draw(point, rect, { isDark = true, toneKey = 'default', ambientIntensity = 1, cornerRadius = 12 } = {}) {
        e.rect = rect; e.br = cornerRadius;
        return paintRim(e, !!point, point?.x ?? -9999, point?.y ?? -9999, isDark ? 240 : 118, isDark, toneKey, ambientIntensity);
      },
      dispose() { clrEnt(e); e._gc = null; canvas.width = canvas.height = 0; },
    };
  }
  return { createRenderer, RIM_PALETTES };
}

/* SPDX-License-Identifier: GPL-3.0-only
 * Derived from RMvdesi/obsidian-prism, commit f9294d6bb617ed45a1830b441ac5e1ca2795d6b7.
 * Modified 2026-12-06 for caller-owned DSH canvases; no host DOM or global publication.
 */
function createPrismCrystal(G) {
  const window = G;
  const ResizeObserver = G.ResizeObserver;
'use strict';
  const M = Math;

  const PROXIMITY_RADIUS_PX = 105, PROXIMITY_ATTACK_SEC = 0.045, PROXIMITY_RELEASE_SEC = 0.28, WAKE_DURATION_SEC = 0.7;

  const clamp = (v, lo, hi) => M.min(hi, M.max(lo, v));

  function resolveCrystalAccentCode(raw) {
    const k = String(raw || 'default').trim().toLowerCase();
    return k === 'mono' || k === 'monochrome' ? 5 : k === 'amber' ? 4 : k === 'iris' ? 3 : k === 'cobalt' ? 2 : k === 'warm' || k === 'claude' || k === 'alabaster' ? 1 : 0;
  }

  const FALLBACK_SPECTRA = {
    0: ['#4c8df6', '#9b72cb', '#d96570', '#f2b84b'],
    1: ['#c25934', '#d97757', '#e59377', '#f6bd60'],
    2: ['#1d4ed8', '#3186ff', '#5cc6fc', '#8ce0ff'],
    3: ['#6d28d9', '#8b5cf6', '#a58af8', '#ddd6fe'],
    4: ['#b45309', '#d97706', '#f2b84b', '#fde68a'],
    5: ['#94a3b8', '#cbd5e1', '#e2e8f0', '#f8fafc'],
  };
  const GL_SPECTRA = [
    [[0.298, 0.553, 0.965], [0.608, 0.447, 0.796], [0.851, 0.396, 0.439], [0.949, 0.722, 0.294]],
    [[0.761, 0.349, 0.204], [0.851, 0.467, 0.341], [0.898, 0.576, 0.467], [0.965, 0.741, 0.376]],
    [[0.114, 0.306, 0.847], [0.192, 0.525, 1.0], [0.361, 0.776, 0.988], [0.549, 0.878, 1.0]],
    [[0.427, 0.157, 0.851], [0.545, 0.361, 0.965], [0.647, 0.541, 0.973], [0.867, 0.839, 0.996]],
    [[0.706, 0.325, 0.035], [0.851, 0.467, 0.024], [0.949, 0.722, 0.294], [0.992, 0.902, 0.541]],
    [[0.76, 0.8, 0.865], [0.8317, 0.8617, 0.9133], [0.9033, 0.9233, 0.9617], [0.975, 0.985, 1.01]],
  ];

  // 计算鼠标局部坐标到圆角胶囊轨道的近场权重 (0..1)
  function computeProximityFactor(localX, localY, width, height, radius = PROXIMITY_RADIUS_PX) {
    if (!Number.isFinite(localX) || !Number.isFinite(localY) || localX < -2000 || localY < -2000) return 0;
    const w = M.max(2, Number(width) || 0), h = M.max(2, Number(height) || 0), r = M.max(1, Number(radius) || PROXIMITY_RADIUS_PX);
    const capR = M.min(w, h) * 0.5, cx = localX - w * 0.5, cy = localY - h * 0.5;
    const dx = M.max(0, M.abs(cx) - M.max(0, w * 0.5 - capR)), dist = M.hypot(dx, M.abs(cy)) - capR;
    if (dist <= 0) return 1;
    if (dist >= r) return 0;
    const u = 1 - dist / r;
    return u * u * (3 - 2 * u);
  }

  // 4 路异步星芒锚点（着色器与 2D 降级共用）
  const GLINT_ANCHORS = [
    { u: 0.17, v: 0.30, freq: 0.2718282, phase: 0.15, wobFreq: 0.0713, wobAmp: 0.55, wobPhase: 0.4, scale: 1.0 },
    { u: 0.41, v: 0.64, freq: 0.3819660, phase: 1.72, wobFreq: 0.0527, wobAmp: 0.62, wobPhase: 2.1, scale: 0.92 },
    { u: 0.63, v: 0.32, freq: 0.2236068, phase: 3.29, wobFreq: 0.0891, wobAmp: 0.48, wobPhase: 4.3, scale: 1.05 },
    { u: 0.83, v: 0.62, freq: 0.3141593, phase: 4.86, wobFreq: 0.0618, wobAmp: 0.58, wobPhase: 5.6, scale: 0.88 },
  ];
  const REDUCED_GLINT_INTENSITY = [0, 0.42, 0.24, 0], TWO_PI = M.PI * 2;

  // 单路星芒强度（纯函数、零分配）
  function glintIntensityAt(a, t) {
    const wob = a.wobAmp * M.sin(t * TWO_PI * a.wobFreq + a.wobPhase);
    const wave = M.sin(t * TWO_PI * a.freq + a.phase + wob);
    return wave > 0 ? M.pow(wave, 16) : 0;
  }

  /**
   * 零分配版本：把 4 路星芒强度写入调用方提供的定长缓冲（渲染循环每帧复用）。
   */
  function fillGlintIntensities(timeSec, reduceMotion, out) {
    if (reduceMotion) {
      for (let i = 0; i < 4; i++) out[i] = REDUCED_GLINT_INTENSITY[i];
      return out;
    }
    const t = M.max(0, Number(timeSec) || 0);
    for (let i = 0; i < 4; i++) out[i] = glintIntensityAt(GLINT_ANCHORS[i], t);
    return out;
  }

  /**
   * 评估 4 路异步晶体顶点星芒微闪（避免整条跑马灯式扫描）。
   * 对外导出版本每次返回全新数组（语义安全，便于测试 deepEqual 比较）；渲染循环使用 fillGlintIntensities。
   */
  function evaluateDeterministicGlints(timeSec, reduceMotion = false) {
    const t = M.max(0, Number(timeSec) || 0);
    return GLINT_ANCHORS.map((a, idx) => ({
      u: a.u,
      v: a.v,
      scale: a.scale,
      intensity: reduceMotion ? REDUCED_GLINT_INTENSITY[idx] : glintIntensityAt(a, t),
    }));
  }

  function createShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const err = gl.getShaderInfoLog(sh) || 'shader compile error';
      gl.deleteShader(sh);
      throw new Error(err);
    }
    return sh;
  }

  const VS_SRC = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

  const FS_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 u_res;         // CSS 像素尺寸
uniform float u_dpr;        // 设备像素比（用于 ~0.9px 刀锋棱线的设备级抗锯齿）
uniform float u_time;
uniform float u_dark;
uniform vec2 u_pointer;     // 相对胶囊中心的 CSS 坐标（y 轴朝上），远距为 (-9999,-9999)
uniform float u_proximity;  // 0..1，已乘 prismStrength 并经过非对称平滑
uniform float u_reduce;
uniform vec4 u_glints;      // 4 路异步星芒强度
uniform vec4 u_glintU;      // 星芒锚点 u（左原点）
uniform vec4 u_glintV;      // 星芒锚点 v（上原点）
uniform vec2 u_wake;
uniform float u_accent;
uniform float u_ambient;
uniform vec3 u_sp0;
uniform vec3 u_sp1;
uniform vec3 u_sp2;
uniform vec3 u_sp3;

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// 网格空间 Voronoi：3x3 邻域 + inversesqrt 无分支提速
void fVor(vec2 p, out vec2 cId, out vec2 nbId, out vec2 eN, out float eD) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  vec2 mg = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = 0.12 + 0.76 * hash22(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) { md = d; mr = r; mg = g; }
    }
  }
  cId = n + mg;
  nbId = cId;
  eN = vec2(1.0, 0.0);
  eD = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      if (i == 0 && j == 0) continue;
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = 0.12 + 0.76 * hash22(n + g);
      vec2 r = g + o - f;
      vec2 dr = r - mr;
      float d2 = dot(dr, dr);
      if (d2 > 0.00001) {
        vec2 nn = dr * inversesqrt(d2);
        float d = dot(0.5 * (mr + r), nn);
        if (d < eD) { eD = d; eN = nn; nbId = n + g; }
      }
    }
  }
}

float sdCap(vec2 p, vec2 hs, float r) {
  vec2 q = abs(p) - (hs - vec2(r));
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float etchedLockMask(vec2 q, float halfStroke, float aa) {
  float dBody = abs(sdCap(q - vec2(0.0, -2.65), vec2(3.6, 2.45), 1.2)) - halfStroke;
  vec2 qs = q - vec2(0.0, 1.5);
  float dSh = (qs.y >= 0.0 ? abs(length(qs) - 2.25) : length(vec2(abs(qs.x) - 2.25, max(0.0, -0.2 - q.y)))) - halfStroke;
  float dKey = length(q - vec2(0.0, -2.55)) - 0.75;
  return 1.0 - smoothstep(-aa, aa, min(min(dBody, dSh), dKey));
}

// CPU 预传四色停点无分支插值
vec3 cSp(float t) {
  float s = clamp(t, 0.0, 1.0) * 3.0;
  vec3 a = mix(u_sp0, u_sp1, clamp(s, 0.0, 1.0));
  vec3 b = mix(a, u_sp2, clamp(s - 1.0, 0.0, 1.0));
  return mix(b, u_sp3, clamp(s - 2.0, 0.0, 1.0));
}

// 冰透明度梯度色带：TIR 暗渊 -> 冷钢灰 -> 冰透银白 -> 刀锋纯白
vec3 iRmp(float l, float dk) {
  vec3 a = dk > 0.5 ? vec3(0.036, 0.036, 0.044) : vec3(0.25, 0.28, 0.34);
  vec3 st = dk > 0.5 ? vec3(0.38, 0.43, 0.53) : vec3(0.63, 0.69, 0.78);
  vec3 ic = dk > 0.5 ? vec3(0.84, 0.88, 0.95) : vec3(0.90, 0.93, 0.975);
  vec3 wh = vec3(1.02, 1.03, 1.05);
  l = clamp(l, 0.0, 1.2);
  if (l < 0.42) return mix(a, st, smoothstep(0.0, 0.42, l));
  if (l < 0.85) return mix(st, ic, smoothstep(0.42, 0.85, l));
  return mix(ic, wh, clamp((l - 0.85) / 0.35, 0.0, 1.0));
}

void main() {
  vec2 cr = max(u_res, vec2(4.0));
  vec2 px = (vUv - 0.5) * cr;
  vec2 hs = cr * 0.5;
  float capR = min(hs.x, hs.y);
  float dpr = max(1.0, u_dpr);
  float dk = u_dark;

  float sdf = sdCap(px, hs, capR);
  float edgeAa = max(0.65, 0.95 / dpr);
  float alphaMask = 1.0 - smoothstep(-edgeAa, edgeAa, sdf + 0.35 / dpr);
  if (alphaMask < 0.002) {
    fragColor = vec4(0.0);
    return;
  }
  float rimD = max(0.0, -sdf);

  // ── 1. 各向异性 Voronoi 大切面 ──
  float ch = cr.y * 0.66;
  float cw = ch * 2.2;
  float sh = 0.38;
  vec2 gp = vec2(px.x / cw + (px.y / ch) * sh, px.y / ch) + vec2(3.17, 1.41);
  vec2 cId; vec2 nbId; vec2 eNg; float eDg;
  fVor(gp, cId, nbId, eNg, eDg);
  vec2 eNp = vec2(eNg.x / cw, eNg.x * sh / ch + eNg.y / ch);
  float eSc = max(length(eNp), 1e-5);
  float pxD = eDg / eSc;
  vec2 nE = eNp / eSc;

  float h1 = hash21(cId);
  float h2 = hash21(cId + vec2(17.3, 9.1));
  float h3 = hash21(cId + vec2(5.7, 31.4));

  // ── 2. 宏观主光 ──
  float yN = clamp(px.y / max(1.0, hs.y), -1.0, 1.0);
  float cEn = clamp((abs(px.x) - (hs.x - capR)) / max(1.0, capR), 0.0, 1.0);
  vec3 Nr = vec3(sign(px.x) * cEn * 0.55, yN * 0.62, 1.0);
  vec3 N = normalize(Nr + vec3((h1 - 0.5) * 1.10, (h2 - 0.5) * 0.70, 0.0));
  const vec3 V = vec3(0.0, 0.0, 1.0);
  const vec3 Lk = vec3(-0.382012, 0.623283, 0.683601);
  const vec3 Hk = vec3(-0.207807, 0.339053, 0.915843);
  const vec2 LkXY = vec2(-0.522670, 0.852535);
  vec3 rD = refract(-V, N, 1.0 / 1.54);

  float crn = smoothstep(-0.20, 0.80, yN);
  float pav = smoothstep(-0.15, -0.95, yN);
  float lit = clamp((dot(N, Lk) - 0.62) * 2.6, -1.0, 1.0);
  float inr = sin((px.x + rD.x * 42.0) * 0.040 + (px.y + rD.y * 30.0) * 0.11 + 1.3);
  float lum = 0.48 + 0.34 * crn + 0.30 * lit + 0.09 * inr - 0.10 * pav;
  float dyC = (yN - 0.58) * 5.0;
  lum += exp(-dyC * dyC) * (0.20 + 0.12 * lit);

  float tSl = smoothstep(0.50, 0.85, h3) * smoothstep(0.15, -0.35, lit + 0.2 * crn);
  float tir = clamp(pav * (0.30 + 0.75 * tSl), 0.0, 1.0);
  lum = mix(lum, lum * 0.10, tir * (dk > 0.5 ? 0.92 : 0.70));

  vec3 col = iRmp(lum, dk);
  float cZ = (1.0 - crn) * (1.0 - pav) * smoothstep(0.30, 0.70, lum);
  vec3 cT = u_accent > 4.5
    ? vec3(0.84, 0.87, 0.92)
    : (u_accent > 0.5 ? mix(vec3(0.82, 0.85, 0.90), cSp(0.55), 0.55) : vec3(0.72, 0.82, 0.97));
  col = mix(col, cT * (0.55 + 0.5 * lum), cZ * (dk > 0.5 ? 0.22 : 0.16) * (0.35 + 0.65 * u_ambient));
  float hk1 = max(dot(N, Hk), 0.0), hk2 = hk1 * hk1, hk4 = hk2 * hk2, hk8 = hk4 * hk4, hk16 = hk8 * hk8;
  col += vec3(0.92, 0.95, 1.0) * (hk16 * hk16 * hk4 * hk2) * (dk > 0.5 ? 0.42 : 0.28);

  // ── 3. 内部斜棱带 ──
  if (u_ambient > 0.01) {
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      float cx = (k == 0 ? 0.27 : (k == 1 ? 0.555 : 0.775)) - 0.5;
      float st = (k == 0 ? 1.0 : (k == 1 ? 0.78 : 0.56)) * u_ambient;
      float d = (px.x + rD.x * 16.0) - cx * cr.x - px.y * (0.80 + 0.12 * fk);
      float vf = 1.0 - smoothstep(0.55, 0.95, abs(yN));
      vec3 tn = u_accent > 4.5
        ? vec3(0.86, 0.89, 0.94)
        : (u_accent > 0.5
          ? cSp(d < 0.0 ? 0.28 : 0.72)
          : (d < 0.0 ? vec3(0.50, 0.68, 1.00) : vec3(0.68, 0.58, 0.98)));
      col = mix(col, tn * (0.62 + 0.40 * clamp(lum, 0.0, 1.0)), 0.15 * exp(-d * d / 4.5) * vf * st);
      col += vec3(0.86, 0.90, 0.98) * exp(-d * d / 1.2) * vf * st * 0.08;
    }
  }

  // ── 4. 刀锋菲涅尔棱线 ──
  vec3 Nb = normalize(vec3(nE * 0.45, 0.89) + vec3(Nr.xy * 0.12, 0.0));
  float rs1 = max(dot(Nb, Hk), 0.0), rs2 = rs1 * rs1, rs4 = rs2 * rs2;
  float rSp = rs4 * rs4 * rs4;
  float fM = 0.55 + 0.45 * yN * yN;
  float eG = mix(0.18, 1.0, step(0.32, hash21(cId + nbId)));
  float aaPx = max(0.75, 1.15 / dpr);
  float bld = 1.0 - smoothstep(max(0.0, 0.85 - aaPx), 0.85 + aaPx, pxD);
  float hr = 1.0 - smoothstep(0.0, 0.55 + aaPx, pxD);
  col += vec3(0.96, 0.98, 1.0) * bld * rSp * eG * fM * (dk > 0.5 ? 0.92 : 0.68);
  col *= 1.0 - hr * (1.0 - rSp) * eG * (dk > 0.5 ? 0.20 : 0.12);

  // ── 5. 近场追光 + 柯西色散 ──
  if (u_proximity > 0.004) {
    vec2 dp = px - u_pointer;
    float sp0 = 1.0 - smoothstep(0.0, max(cr.y * 3.0, 84.0), length(dp * vec2(0.85, 1.2)));
    float sp = sp0 * sqrt(sp0);
    float rc = u_proximity * (0.22 + 0.78 * sp);
    vec3 Lp = normalize(vec3(-dp, capR * 2.6));
    vec3 Hp = normalize(Lp + V);
    float hp1 = max(dot(N, Hp), 0.0), hp2 = hp1 * hp1, hp4 = hp2 * hp2, hp8 = hp4 * hp4;
    col += vec3(0.94, 0.97, 1.0) * ((hp8 * hp8 * hp8 * hp2) * 0.42 + sp * 0.10) * rc;
    float fiM = smoothstep(0.60, 0.95, dot(N, Lp)) * (0.30 + 0.70 * h2);
    vec3 fi = cSp(fract(h1 * 1.7 + dot(N.xy, Lp.xy) * 1.4 + 0.2));
    col = mix(col, col * mix(vec3(1.0), fi * 1.55, 0.40), fiM * rc * (u_accent > 4.5 ? 0.18 : 0.38));
    float el1 = max(dot(Nb, Hp), 0.0), el2 = el1 * el1, el4 = el2 * el2;
    float eL = el4 * el4 * el1 * eG;
    float fT = (pxD - 0.55) / 2.2;
    float fMk = smoothstep(0.0, 0.12, fT) * (1.0 - smoothstep(0.82, 1.0, fT));
    col += cSp(fT) * fMk * eL * rc * (u_accent > 4.5 ? 0.25 : 1.0) * (0.6 + 0.8 * sp) * (dk > 0.5 ? 1.70 : 1.25);
    col += vec3(1.0) * bld * eL * rc * 0.55;
  }

  // ── 6. 4 路异步冷白十字星芒 ──
  for (int i = 0; i < 4; i++) {
    float gi = u_glints[i] * u_ambient;
    if (gi > 0.01) {
      vec2 g = px - vec2((u_glintU[i] - 0.5) * cr.x, (0.5 - u_glintV[i]) * cr.y);
      vec2 rg = vec2(g.x * 0.956 - g.y * 0.292, g.x * 0.292 + g.y * 0.956);
      float sx = abs(rg.x);
      float sy = abs(rg.y);
      float spX = exp(-rg.y * rg.y * 2.4) * exp(-sx * 0.24);
      float spY = exp(-rg.x * rg.x * 2.4) * exp(-sy * 0.40);
      float co = exp(-dot(g, g) * 0.42) + exp(-length(g) * 0.55) * 0.30;
      float tM = u_accent > 4.5 ? 0.0 : 0.70;
      vec3 tX = mix(vec3(1.0), cSp(fract(sx * 0.085 + float(i) * 0.23)) * 1.25, smoothstep(2.5, 7.0, sx) * tM);
      vec3 tY = mix(vec3(1.0), cSp(fract(sy * 0.120 + float(i) * 0.31)) * 1.25, smoothstep(2.0, 5.0, sy) * tM);
      col += (vec3(0.96, 0.98, 1.0) * co * 1.20 + tX * spX * 0.78 + tY * spY * 0.62) * gi * (dk > 0.5 ? 1.15 : 0.80);
    }
  }

  // ── 7. 光学唤醒 ──
  if (u_wake.y > 0.001) {
    float d = px.x - (u_wake.x - 0.5) * cr.x - px.y * 0.55;
    col += vec3(0.90, 0.95, 1.0) * (exp(-d * d / 60.0) * 0.55 + exp(-d * d / 1.6) * 0.80) * u_wake.y;
  }

  // ── 8. 胶囊外缘：厚玻璃侧壁暗化 + 内移菲涅尔亮缘（避开 rimD<1px 半透明抗锯齿带防白毛边） ──
  vec2 rN = normalize(vec2(sign(px.x) * max(0.0, abs(px.x) - (hs.x - capR)), px.y) + vec2(0.0001));
  float rL = 0.20 + 0.80 * smoothstep(-0.3, 0.85, dot(rN, LkXY));
  float wS = 1.0 - smoothstep(0.0, 3.2, rimD);
  float rimLine = smoothstep(1.0, 1.8, rimD) * (1.0 - smoothstep(1.8, 3.0, rimD));
  if (dk > 0.5) {
    col *= 1.0 - wS * 0.42;
    col += vec3(0.88, 0.93, 1.0) * rimLine * rL * 0.34;
  } else {
    col *= 1.0 - wS * 0.20;
    col += vec3(1.0) * rimLine * rL * 0.28;
    float tL = smoothstep(0.3, 0.9, rimD) * (1.0 - smoothstep(1.1, 1.1 + aaPx, rimD));
    col = mix(col, vec3(0.47, 0.52, 0.59), tL * 0.72);
  }

  // ── 9. 可调滑块模式 ──
  if (u_reduce > 1.5) {
    float fU = clamp(u_reduce > 3.5 ? (u_reduce - 4.0) : (u_reduce - 2.0), 0.0, 1.0);
    float aM = 1.0 - smoothstep(fU - 0.012, fU + 0.012, vUv.x);
    vec3 sT = u_accent > 4.5 ? vec3(0.90, 0.95, 1.0) : cSp(clamp(vUv.x * 0.82 + 0.08, 0.0, 1.0));

    float tSh = smoothstep(0.14, 0.96, yN);
    float wSh = 1.0 - smoothstep(0.0, 5.2, rimD);
    float dBv = (yN + 0.86) / 0.14;
    float bBv = exp(-dBv * dBv);
    float dCs = max(0.0, vUv.x - fU) / 0.065;
    float kCs = exp(-dCs * dCs);
    float bW = (1.0 - smoothstep(0.0, 1.15 + aaPx, pxD)) * (0.30 + 0.50 * eG);
    float tLq = u_reduce > 3.5 ? 0.0 : u_time * 0.65;
    float w1 = sin(px.x * 0.056 - tLq * 1.15 + sin(px.y * 0.16 + tLq * 0.72) * 1.35);
    float w2 = sin(px.x * 0.094 + px.y * 0.13 + tLq * 0.84 + h1 * 1.5);
    float lFl = 0.5 + 0.5 * (w1 * 0.58 + w2 * 0.42);
    float lCs = pow(clamp(lFl, 0.0, 1.0), 2.8);
    float dBd = (yN + 0.10 - 0.16 * sin(px.x * 0.044 - tLq)) / 0.48;
    float lBd = exp(-dBd * dBd);
    float lAm = 0.32 + 0.68 * u_ambient;
    vec3 lTn = mix(vec3(0.36, 0.52, 0.82), sT, u_accent > 4.5 ? 0.15 : 0.42);
    vec3 gC;
    if (dk > 0.5) {
      gC = mix(vec3(0.092, 0.108, 0.152), vec3(0.040, 0.048, 0.072), tSh * 0.86);
      gC += vec3(0.030, 0.036, 0.054) * (h1 - 0.5);
      gC += vec3(0.28, 0.36, 0.52) * bW * (0.20 + 0.24 * lFl) * (1.0 - tSh * 0.45);
      gC += lTn * (lCs * 0.22 + lFl * 0.07) * lBd * lAm;
      gC *= 1.0 - wSh * 0.48;
      gC *= 1.0 - kCs * 0.52;
      gC += vec3(0.28, 0.35, 0.48) * bBv * 0.24 * (1.0 - kCs * 0.68);
    } else {
      gC = mix(vec3(0.75, 0.79, 0.87), vec3(0.58, 0.64, 0.74), tSh * 0.78);
      gC += vec3(0.035) * (h1 - 0.5);
      gC -= vec3(0.10, 0.12, 0.16) * bW * 0.24;
      gC += mix(vec3(0.88, 0.94, 1.0), lTn, 0.35) * lCs * lBd * 0.18 * lAm;
      gC *= 1.0 - wSh * 0.20;
      gC *= 1.0 - kCs * 0.24;
      gC += vec3(1.0) * bBv * 0.28;
    }

    float eB = 0.25 + 0.75 * fU;
    float gM = dk > 0.5 ? 1.0 : 0.72;
    vec3 aC = pow(max(col, vec3(0.0)), vec3(1.06)) * (dk > 0.5 ? 1.08 : 1.02);
    float dTr = (yN - 0.52 - N.x * 0.14) / 0.16, tBr = exp(-dTr * dTr);
    float dKn = (yN - 0.62 - N.x * 0.07) / 0.085, tKn = exp(-dKn * dKn);
    float dBn = (yN + 0.72 - N.x * 0.06) / 0.10, bBn = exp(-dBn * dBn);
    aC += vec3(0.95, 0.98, 1.0) * (tBr * 0.12 + tKn * 0.22) * gM;
    aC += mix(vec3(0.72, 0.86, 1.0), sT, 0.50) * bBn * 0.22 * eB * gM;
    aC += vec3(0.96, 0.98, 1.0) * bld * rSp * eG * (dk > 0.5 ? 0.36 : 0.24);
    aC += sT * (0.10 + 0.16 * eB) * (0.40 + 0.60 * crn) * (0.35 + 0.65 * u_ambient) * gM;
    float dEg = max(0.0, fU - vUv.x) / 0.07;
    aC += mix(vec3(0.90, 0.96, 1.0), sT, 0.42) * exp(-dEg * dEg) * aM * (dk > 0.5 ? 0.26 : 0.16);
    col = mix(gC, aC, aM);
  }

  col = max(col, vec3(0.0));
  col = col / (1.0 + col * 0.12);

  vec2 lC = vec2(hs.x - 15.5, 0.0);
  if (u_reduce < 1.5 && abs(px.x - lC.x) < 6.5 && abs(px.y) < 7.2) {
    float lAa = max(0.35, 0.68 / dpr);
    float sM = etchedLockMask(px - (lC + vec2(0.6, -0.8)), 0.625, lAa);
    col = mix(col, dk > 0.5 ? vec3(0.024, 0.031, 0.063) : vec3(0.094, 0.133, 0.227), sM * (dk > 0.5 ? 0.56 : 0.20));
    float eM = etchedLockMask(px - lC, 0.525, lAa);
    col = mix(col, dk > 0.5 ? vec3(0.933, 0.961, 1.0) : vec3(0.149, 0.188, 0.282), clamp(eM * (dk > 0.5 ? (0.54 + u_proximity * 0.28) : (0.50 + u_proximity * 0.224)), 0.0, 1.0));
  }

  col += (hash21(gl_FragCoord.xy + vec2(17.0, 59.0)) - 0.5) * (2.0 / 255.0);
  fragColor = vec4(clamp(col, 0.0, 1.0) * alphaMask, alphaMask);
}`;

  /**
   * 胶囊内壁激光微蚀刻锁印记（磨砂半透明，无任何背景圆球，直接镂刻于右侧晶体内）
   */
  function drawLaserEtchedLock(ctx, cssW, cssH, isDark, proximityFactor) {
    const cx = cssW - 15.5;
    const cy = cssH * 0.5;
    const boost = proximityFactor * 0.28;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawLockPath = (ox, oy) => {
      ctx.beginPath();
      // 锁环拱门
      ctx.arc(cx + ox, cy - 1.5 + oy, 2.25, M.PI, 0, false);
      ctx.lineTo(cx + 2.25 + ox, cy + 0.2 + oy);
      ctx.moveTo(cx - 2.25 + ox, cy - 1.5 + oy);
      ctx.lineTo(cx - 2.25 + ox, cy + 0.2 + oy);
      // 锁体细框
      ctx.roundRect(cx - 3.6 + ox, cy + 0.2 + oy, 7.2, 4.9, 1.2);
      ctx.stroke();
      // 微缩锁芯刻痕
      ctx.beginPath();
      ctx.arc(cx + ox, cy + 2.55 + oy, 0.75, 0, M.PI * 2);
      ctx.fill();
    };

    // 内壁微暗折射投影层
    ctx.strokeStyle = isDark ? 'rgba(6, 8, 16, 0.56)' : 'rgba(24, 34, 58, 0.20)';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 1.25;
    drawLockPath(0.6, 0.8);

    // 激光磨砂银白刻蚀主线
    ctx.strokeStyle = isDark
      ? `rgba(238, 245, 255, ${(0.54 + boost).toFixed(3)})`
      : `rgba(38, 48, 72, ${(0.50 + boost * 0.8).toFixed(3)})`;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 1.05;
    drawLockPath(0, 0);

    ctx.restore();
  }

  const GC = new WeakMap();
  const addSt = (g, s) => { for (let i = 0; i < s.length; i += 2) g.addColorStop(s[i], s[i + 1]); return g; };
  const cGrad = (ctx, slot, k, fn) => {
    let c = GC.get(ctx);
    if (!c) GC.set(ctx, (c = Object.create(null)));
    const h = c[slot];
    return h && h.k === k ? h.g : (c[slot] = { k, g: fn() }).g;
  };

  function drawFallback2D(ctx, cssW, cssH, isDark, pointerLocal, proximityFactor, glintIntensities, wakeU, wakeAmp, accentCode = 0, ambientScale = 1, sliderFillRatio = -1) {
    const r = cssH * 0.5, dKey = `${cssH}|${isDark ? 1 : 0}`;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, cssW, cssH, r);
    ctx.clip();

    // 全局明暗梯度（按高度与主题缓存）
    ctx.fillStyle = cGrad(ctx, 'b', dKey, () => addSt(ctx.createLinearGradient(0, 0, 0, cssH), isDark ? [0, '#c4ccd8', 0.22, '#dfe5ee', 0.55, '#8d97a8', 0.85, '#2a2e37', 1, '#0b0b0e'] : [0, '#e9eef5', 0.22, '#f7f9fc', 0.55, '#c9d1dd', 1, '#5d6778']));
    ctx.fillRect(0, 0, cssW, cssH);

    // 确定性斜切长切面：每列一条斜分割线，约 10~12 块
    const cols = M.max(4, M.round(cssW / 52));
    const xs = [];
    for (let i = 0; i <= cols; i++) {
      const jitter = i === 0 || i === cols ? 0 : M.sin(i * 4.7) * 0.18;
      xs.push(((i + jitter) / cols) * cssW);
    }
    const spectrum = FALLBACK_SPECTRA[accentCode] || FALLBACK_SPECTRA[0];
    const lightDirX = -0.53;
    const lightDirY = -0.85;
    const edges = [];

    const facetPoly = (pts, idx, lowerHalf) => {
      const shade = 0.5 + 0.5 * M.sin(idx * 2.37 + 0.8);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
      ctx.closePath();
      if (shade > 0.55) {
        ctx.fillStyle = `rgba(255, 255, 255, ${((shade - 0.55) * (isDark ? 0.42 : 0.5)).toFixed(3)})`;
      } else {
        const a = (0.55 - shade) * (lowerHalf ? (isDark ? 0.9 : 0.42) : isDark ? 0.32 : 0.16);
        ctx.fillStyle = isDark ? `rgba(9, 9, 11, ${a.toFixed(3)})` : `rgba(40, 50, 70, ${a.toFixed(3)})`;
      }
      ctx.fill();

      if (pointerLocal.x > -2000 && proximityFactor > 0.02) {
        let cx = 0;
        let cy = 0;
        for (const p of pts) {
          cx += p[0];
          cy += p[1];
        }
        cx /= pts.length;
        cy /= pts.length;
        const spot = proximityFactor * M.max(0, 1 - M.hypot(cx - pointerLocal.x, cy - pointerLocal.y) / 95);
        if (spot > 0.05) {
          ctx.save();
          ctx.globalAlpha = spot * 0.22;
          ctx.fillStyle = spectrum[idx % spectrum.length];
          ctx.fill();
          ctx.restore();
        }
      }
    };

    let fIdx = 0;
    for (let i = 0; i < cols; i++) {
      const x0 = xs[i];
      const x1 = xs[i + 1];
      const midA = cssH * (0.38 + 0.24 * (0.5 + 0.5 * M.sin(i * 3.1 + 1.2)));
      const midB = cssH * (0.38 + 0.24 * (0.5 + 0.5 * M.sin((i + 1) * 3.1 + 1.2)));
      const slant = cssH * 0.35;
      facetPoly([[x0 + slant, 0], [x1 + slant, 0], [x1, midB], [x0, midA]], fIdx++, false);
      facetPoly([[x0, midA], [x1, midB], [x1 - slant, cssH], [x0 - slant, cssH]], fIdx++, true);
      edges.push([x0, midA, x1, midB]);
      edges.push([x0 + slant, 0, x0, midA]);
      edges.push([x0, midA, x0 - slant, cssH]);
    }

    // 棱线：仅朝向主光的棱亮出 ~0.9px 刀锋，其余为几乎不可见的暗细缝
    for (let e = 0; e < edges.length; e++) {
      const [ax, ay, bx, by] = edges[e];
      const len = M.hypot(bx - ax, by - ay) || 1;
      const nx = -(by - ay) / len;
      const ny = (bx - ax) / len;
      const facingLight = M.abs(nx * lightDirX + ny * lightDirY);
      const sel = 0.5 + 0.5 * M.sin(e * 5.13 + 0.7);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      if (facingLight * sel > 0.42) {
        ctx.lineWidth = 1.0;
        ctx.strokeStyle = `rgba(250, 252, 255, ${(0.22 + 0.34 * facingLight * sel).toFixed(3)})`;
      } else {
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = isDark ? 'rgba(9, 9, 11, 0.16)' : 'rgba(60, 70, 90, 0.10)';
      }
      ctx.stroke();
    }

    // 2 条内部斜棱带（随 accentCode 与 ambientScale 联动）
    if (ambientScale > 0.01) {
      ctx.lineWidth = 1.6;
      const prevAlpha = ctx.globalAlpha;
      ctx.globalAlpha = 0.14 * ambientScale;
      [0.27, 0.555].forEach((u, k) => {
        const x = u * cssW;
        ctx.strokeStyle = accentCode === 5 ? '#e2e8f0' : spectrum[k === 0 ? 0 : 1];
        ctx.beginPath();
        ctx.moveTo(x + cssH * 0.4, 2);
        ctx.lineTo(x - cssH * 0.4, cssH - 2);
        ctx.stroke();
      });
      ctx.globalAlpha = prevAlpha;
    }

    // 近场追光与唤醒扫光（支持 translate 时复用原点缓存渐变）
    const hasTr = typeof ctx.translate === 'function';
    if (pointerLocal.x > -2000 && proximityFactor > 0.02) {
      const a = 0.28 * proximityFactor;
      if (hasTr) { ctx.save(); ctx.globalAlpha = a; ctx.translate(pointerLocal.x, pointerLocal.y); }
      ctx.fillStyle = hasTr
        ? cGrad(ctx, 'p', '70', () => addSt(ctx.createRadialGradient(0, 0, 0, 0, 0, 70), [0, 'rgba(240,246,255,1)', 1, 'rgba(240,246,255,0)']))
        : addSt(ctx.createRadialGradient(pointerLocal.x, pointerLocal.y, 0, pointerLocal.x, pointerLocal.y, 70), [0, `rgba(240,246,255,${a.toFixed(3)})`, 1, 'rgba(240,246,255,0)']);
      ctx.fillRect(hasTr ? -pointerLocal.x : 0, hasTr ? -pointerLocal.y : 0, cssW, cssH);
      if (hasTr) ctx.restore();
    }
    if (wakeAmp > 0.001) {
      const sx = wakeU * cssW, a = 0.55 * wakeAmp;
      if (hasTr) { ctx.save(); ctx.globalAlpha = a; ctx.translate(sx, 0); }
      ctx.fillStyle = hasTr
        ? cGrad(ctx, 'w', '32', () => addSt(ctx.createLinearGradient(-16, 0, 16, 0), [0, 'rgba(235,244,255,0)', 0.5, 'rgba(235,244,255,1)', 1, 'rgba(235,244,255,0)']))
        : addSt(ctx.createLinearGradient(sx - 16, 0, sx + 16, 0), [0, 'rgba(235,244,255,0)', 0.5, `rgba(235,244,255,${a.toFixed(3)})`, 1, 'rgba(235,244,255,0)']);
      ctx.fillRect(hasTr ? -sx : 0, 0, cssW, cssH);
      if (hasTr) ctx.restore();
    }

    // 异步星芒（尖端微分光，受 ambientScale 调制）
    for (let i = 0; i < 4; i++) {
      const inten = glintIntensities[i] * ambientScale;
      if (inten <= 0.05) continue;
      const a = GLINT_ANCHORS[i];
      const gx = a.u * cssW;
      const gy = a.v * cssH;
      ctx.save();
      ctx.globalAlpha = inten * (isDark ? 0.9 : 0.75);
      ctx.lineWidth = 1.0;
      ctx.strokeStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(gx - 4.5, gy - 1.2);
      ctx.lineTo(gx + 4.5, gy + 1.2);
      ctx.moveTo(gx - 1.2, gy + 4.5);
      ctx.lineTo(gx + 1.2, gy - 4.5);
      ctx.stroke();
      if (accentCode !== 5) {
        ctx.globalAlpha = inten * 0.5;
        ctx.fillStyle = spectrum[0];
        ctx.fillRect(gx - 7, gy - 2.1, 1, 1);
        ctx.fillStyle = spectrum[3];
        ctx.fillRect(gx + 6, gy + 1.1, 1, 1);
      }
      ctx.restore();
    }

    // 2D 降级滑块分区（按高度与主题缓存空槽与高光渐变）
    if (sliderFillRatio >= 0) {
      const splitX = clamp(sliderFillRatio, 0, 1) * cssW;
      if (splitX < cssW) {
        ctx.fillStyle = cGrad(ctx, 's', dKey, () => addSt(ctx.createLinearGradient(0, 0, 0, cssH), isDark ? [0, '#07090f', 0.45, '#10141f', 0.92, '#141a28', 1, '#263046'] : [0, '#96a2b6', 0.55, '#bcc6d6', 1, '#e4eaf4']));
        ctx.fillRect(splitX, 0, cssW - splitX, cssH);
      }
      if (splitX > 1) {
        ctx.fillStyle = cGrad(ctx, 'g', dKey, () => addSt(ctx.createLinearGradient(0, 0, 0, cssH), [0, 'rgba(255,255,255,.08)', 0.22, isDark ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.24)', 0.42, 'rgba(255,255,255,.02)', 1, 'rgba(255,255,255,0)']));
        ctx.fillRect(0, 0, splitX, cssH);
      }
    }

    // 外缘内缩避开 clip 抗锯齿毛边带
    ctx.beginPath();
    ctx.roundRect(1.25, 1.25, cssW - 2.5, cssH - 2.5, M.max(1, r - 1.25));
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = isDark ? 'rgba(225, 235, 250, 0.20)' : 'rgba(112, 122, 138, 0.65)';
    ctx.stroke();

    ctx.restore();
  }

  /**
   * 挂载 Orchestrator 写实切割白水晶棱镜条。
   * 支持 WebGL2 实时光学着色与 2D 降级；尺寸由 ResizeObserver 缓存，支持 display:none -> visible 的懒尺寸自愈。
   */
  function mountCrystalPrismBar(canvas, options = {}) {
    if (!canvas || !canvas.getContext) return null;

    const getState = typeof options.getState === 'function' ? options.getState : () => ({ isDark: true, prismStrength: 1 });
    let reduceMotion = Boolean(options.reduceMotion);
    const force2D = Boolean(options.force2D);

    let pointerClientX = -9999, pointerClientY = -9999, pointerLocalX = -9999, pointerLocalY = -9999;
    let rectAge = 0, currentProximity = 0, targetProximity = 0, elapsedTime = 0.25, lastCssW = 0, lastCssH = 0, wakeT = -1;
    let hasDrawnFrame = false, lastDrawW = -1, lastDrawH = -1, lastDrawDpr = -1, lastDrawDark = null;
    let lastDrawStrength = -1, lastDrawAccent = -1, lastDrawAmbient = -1, lastDrawReduce = null, lastDrawHideLock = null;
    let lastDrawFillRatio = -1, fillSettleSec = 0, liquidAccumSec = 0, wasLiquidFlow = false, wasProximityActive = false;
    let wasGlintActive = false, wasWaking = false, glintAccumSec = 0, drawCount = 0, skippedCount = 0;
    const glintBuf = new Float32Array(4), lastDrawnGlint = new Float32Array(4);

    let cachedW = 0, cachedH = 0, cachedL = 0, cachedT = 0, hasRect = false, resizeObserver = null;
    const seedSizeFromRect = () => {
      const rect = typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null;
      cachedW = rect ? rect.width : canvas.width || 0;
      cachedH = rect ? rect.height : canvas.height || 0;
      if (rect && rect.width >= 10) { cachedL = rect.left; cachedT = rect.top; hasRect = true; rectAge = 0; }
      return rect;
    };
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const box = entry.contentRect;
          cachedW = box.width;
          cachedH = box.height;
        }
        hasRect = false;
        rectAge = 999; // 布局变化后下一帧校准指针局部坐标
      });
      try {
        resizeObserver.observe(canvas);
      } catch {}
    }
    seedSizeFromRect();

    let rendererMode = '2d';
    let glState = null;
    let ctx2d = null;

    const initWebGL2 = (gl) => {
      let vs = null, fs = null, prog = null, buf = null;
      try {
      vs = createShader(gl, gl.VERTEX_SHADER, VS_SRC);
      fs = createShader(gl, gl.FRAGMENT_SHADER, FS_SRC);
      prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs); vs = null;
      gl.deleteShader(fs); fs = null;
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        const info = gl.getProgramInfoLog(prog) || 'program link error';
        throw new Error(info);
      }
      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      const ul = (name) => gl.getUniformLocation(prog, name);
      return {
        gl, prog, buf,
        u: {
          res: ul('u_res'), dpr: ul('u_dpr'), time: ul('u_time'), dark: ul('u_dark'),
          pointer: ul('u_pointer'), proximity: ul('u_proximity'), reduce: ul('u_reduce'),
          glints: ul('u_glints'), glintU: ul('u_glintU'), glintV: ul('u_glintV'),
          wake: ul('u_wake'), accent: ul('u_accent'), ambient: ul('u_ambient'),
          sp0: ul('u_sp0'), sp1: ul('u_sp1'), sp2: ul('u_sp2'), sp3: ul('u_sp3'),
        },
      };
      } catch (error) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        if (prog) gl.deleteProgram(prog);
        if (buf) gl.deleteBuffer(buf);
        throw error;
      }
    };

    const readPerfMode = () => options.performanceMode === 'performance' ? 'performance' : 'quality';
    if (!force2D) {
      try {
        const pm = readPerfMode();
        const gl = canvas.getContext('webgl2', {
          alpha: true, antialias: pm === 'quality', premultipliedAlpha: true, preserveDrawingBuffer: false,
          powerPreference: pm === 'performance' ? 'low-power' : 'default',
        });
        if (gl) { glState = initWebGL2(gl); rendererMode = 'webgl2'; }
      } catch { glState = null; }
    }

    if (!glState) {
      ctx2d = canvas.getContext('2d');
      if (!ctx2d) { resizeObserver?.disconnect(); return null; }
      rendererMode = '2d';
    }

    const onContextLost = (e) => {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
    };
    const onContextRestored = () => {
      if (glState && glState.gl) {
        try {
          glState = initWebGL2(glState.gl);
          hasDrawnFrame = false;
        } catch {}
      }
    };
    if (rendererMode === 'webgl2' && typeof canvas.addEventListener === 'function') {
      canvas.addEventListener('webglcontextlost', onContextLost);
      canvas.addEventListener('webglcontextrestored', onContextRestored);
    }

    const readPrismStrength = (st) => clamp(Number(st.prismStrength ?? 1), 0, 1);

    // 指针事件时优先复用缓存 rect，避免高频 pointermove 反复触发同步回流
    const syncPointerFromRect = (force = false) => {
      if (pointerClientX < -2000 || pointerClientY < -2000) { pointerLocalX = pointerLocalY = -9999; return; }
      if (!force && hasRect && rectAge < 0.8) { pointerLocalX = pointerClientX - cachedL; pointerLocalY = pointerClientY - cachedT; return; }
      rectAge = 0;
      const rect = typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null;
      if (!rect || rect.width < 10) { hasRect = false; pointerLocalX = pointerLocalY = -9999; return; }
      if (!resizeObserver) { cachedW = rect.width; cachedH = rect.height; }
      cachedL = rect.left; cachedT = rect.top; hasRect = true;
      pointerLocalX = pointerClientX - cachedL; pointerLocalY = pointerClientY - cachedT;
    };

    const step = (dtSec = 0.016) => {
      const dt = clamp(Number(dtSec) || 0.016, 0.001, 0.08);
      if (!reduceMotion) {
        elapsedTime += dt;
      }

      // 无 ResizeObserver 环境才逐帧读取 rect
      if (!resizeObserver) seedSizeFromRect();
      if (cachedW < 12 || cachedH < 10) {
        return false;
      }

      // 指针静止但页面滚动 / 重排时，低频校准局部坐标
      if (pointerClientX > -2000) {
        rectAge += dt;
        if (rectAge > 1.5) syncPointerFromRect(true);
      }

      const st = getState() || {};
      if (st.reduceMotion !== undefined) {
        reduceMotion = Boolean(st.reduceMotion);
      }
      const isDark = st.isDark !== false;
      const hideLock = Boolean(st.hideLock);
      const fillRatio = hideLock ? clamp(Number(st.fillRatio ?? 1), 0, 1) : -1;
      const fillChanged = M.abs(fillRatio - lastDrawFillRatio) > 0.0008;
      if (fillChanged && hasDrawnFrame) {
        fillSettleSec = 0.24;
      } else if (fillSettleSec > 0) {
        fillSettleSec = M.max(0, fillSettleSec - dt);
      }
      const ambientVal = clamp(Number(st.ambientIntensity ?? 1), 0, 1);
      const prismStrengthVal = clamp(readPrismStrength(st) * ambientVal, 0, 1);
      const accentCode = resolveCrystalAccentCode(st.accentTone ?? st.spectrum ?? 'default');
      const cssW = M.round(cachedW * 10) / 10;
      const cssH = M.round(cachedH * 10) / 10;
      lastCssW = cssW;
      lastCssH = cssH;

      targetProximity =
        !reduceMotion && ambientVal > 0.001 && pointerLocalX > -2000
          ? computeProximityFactor(pointerLocalX, pointerLocalY, cssW, cssH, PROXIMITY_RADIUS_PX) * prismStrengthVal
          : 0;
      // 非对称指数平滑：attack ≈45ms / release ≈280ms（按真实 dt；禁动效或关闭氛围光时立即收敛）
      if (reduceMotion || ambientVal <= 0.001) {
        currentProximity = 0;
      } else {
        const tau = targetProximity > currentProximity ? PROXIMITY_ATTACK_SEC : PROXIMITY_RELEASE_SEC;
        currentProximity += (targetProximity - currentProximity) * (1 - M.exp(-dt / tau));
        if (M.abs(targetProximity - currentProximity) < 0.001) {
          currentProximity = targetProximity;
        }
      }

      const maxDpr = readPerfMode() === 'performance' ? 1.0 : 1.5;
      const dpr = M.min(maxDpr, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
      const targetW = M.max(4, M.round(cssW * dpr));
      const targetH = M.max(4, M.round(cssH * dpr));

      const glintMotionOff = reduceMotion || ambientVal <= 0.001;
      fillGlintIntensities(elapsedTime, glintMotionOff, glintBuf);
      if (ambientVal <= 0.001) {
        glintBuf[0] = 0;
        glintBuf[1] = 0;
        glintBuf[2] = 0;
        glintBuf[3] = 0;
      }

      // 光学唤醒：扫光位置（u 空间）与包络，星芒随扫光依次点亮
      let wakeU = 0;
      let wakeAmp = 0;
      if (wakeT >= 0) {
        if (glintMotionOff) {
          wakeT = -1;
        } else {
          wakeT += dt;
          const p = wakeT / WAKE_DURATION_SEC;
          if (p >= 1) {
            wakeT = -1;
          } else {
            const eased = p < 0.5 ? 2 * p * p : 1 - M.pow(-2 * p + 2, 2) / 2;
            wakeU = -0.1 + 1.2 * eased;
            wakeAmp = M.pow(M.sin(M.PI * p), 0.6) * ambientVal;
            for (let i = 0; i < 4; i++) {
              const d = wakeU - GLINT_ANCHORS[i].u;
              const boost = M.exp(-(d * d) / 0.006) * 0.95;
              if (boost > glintBuf[i]) glintBuf[i] = boost;
            }
          }
        }
      }

      const maxGlint = M.max(glintBuf[0], glintBuf[1], glintBuf[2], glintBuf[3]);
      let maxGlintDelta = 0;
      for (let i = 0; i < 4; i++) {
        const gd = M.abs(glintBuf[i] - lastDrawnGlint[i]);
        if (gd > maxGlintDelta) maxGlintDelta = gd;
      }
      glintAccumSec += dt;
      liquidAccumSec += dt;
      const proximityActive = currentProximity > 0.001;
      const liquidFlowActive = hideLock && !reduceMotion && ambientVal > 0.001 && fillRatio >= 0 && fillRatio < 0.985;
      const liquidDirty = liquidFlowActive && liquidAccumSec >= 0.036;
      const glintVisible = !glintMotionOff && maxGlint > 0.015;
      const glintDirty =
        !glintMotionOff &&
        ((glintVisible && maxGlintDelta > 0.012 && glintAccumSec >= 0.030) || (!glintVisible && wasGlintActive));
      const wakingNow = wakeT >= 0 && wakeAmp > 0.001;
      const paramsChanged =
        !hasDrawnFrame ||
        canvas.width !== targetW ||
        canvas.height !== targetH ||
        cssW !== lastDrawW ||
        cssH !== lastDrawH ||
        dpr !== lastDrawDpr ||
        isDark !== lastDrawDark ||
        accentCode !== lastDrawAccent ||
        reduceMotion !== lastDrawReduce ||
        hideLock !== lastDrawHideLock ||
        fillChanged ||
        M.abs(ambientVal - lastDrawAmbient) > 0.002 ||
        M.abs(prismStrengthVal - lastDrawStrength) > 0.002;

      const needsRender =
        paramsChanged ||
        proximityActive ||
        wasProximityActive ||
        glintDirty ||
        liquidDirty ||
        wakingNow ||
        wasWaking;

      if (!needsRender) {
        skippedCount += 1;
        return false;
      }

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      if (glState) {
        const { gl, prog, u } = glState;
        gl.viewport(0, 0, targetW, targetH);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);

        gl.uniform2f(u.res, cssW, cssH);
        gl.uniform1f(u.dpr, dpr);
        gl.uniform1f(u.time, elapsedTime);
        gl.uniform1f(u.dark, isDark ? 1.0 : 0.0);
        // 着色器坐标系 y 轴朝上，这里翻转指针 y
        if (pointerLocalX > -2000) {
          gl.uniform2f(u.pointer, pointerLocalX - cssW * 0.5, cssH * 0.5 - pointerLocalY);
        } else {
          gl.uniform2f(u.pointer, -9999, -9999);
        }
        gl.uniform1f(u.proximity, currentProximity);
        gl.uniform1f(u.reduce, hideLock ? (reduceMotion ? 4.0 : 2.0) + fillRatio : (reduceMotion ? 1.0 : 0.0));
        gl.uniform4f(u.glints, glintBuf[0], glintBuf[1], glintBuf[2], glintBuf[3]);
        gl.uniform4f(u.glintU, GLINT_ANCHORS[0].u, GLINT_ANCHORS[1].u, GLINT_ANCHORS[2].u, GLINT_ANCHORS[3].u);
        gl.uniform4f(u.glintV, GLINT_ANCHORS[0].v, GLINT_ANCHORS[1].v, GLINT_ANCHORS[2].v, GLINT_ANCHORS[3].v);
        gl.uniform2f(u.wake, wakeU, wakeAmp);
        gl.uniform1f(u.accent, accentCode);
        gl.uniform1f(u.ambient, ambientVal);
        const spBank = GL_SPECTRA[accentCode] || GL_SPECTRA[0];
        if (typeof gl.uniform3f === 'function') {
          gl.uniform3f(u.sp0, spBank[0][0], spBank[0][1], spBank[0][2]);
          gl.uniform3f(u.sp1, spBank[1][0], spBank[1][1], spBank[1][2]);
          gl.uniform3f(u.sp2, spBank[2][0], spBank[2][1], spBank[2][2]);
          gl.uniform3f(u.sp3, spBank[3][0], spBank[3][1], spBank[3][2]);
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (ctx2d) {
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.clearRect(0, 0, cssW, cssH);
        const localCorner =
          pointerLocalX > -2000 ? { x: pointerLocalX, y: pointerLocalY } : { x: -9999, y: -9999 };
        drawFallback2D(ctx2d, cssW, cssH, isDark, localCorner, currentProximity, glintBuf, wakeU, wakeAmp, accentCode, ambientVal, fillRatio);
        if (!hideLock) drawLaserEtchedLock(ctx2d, cssW, cssH, isDark, currentProximity);
      }

      hasDrawnFrame = true;
      lastDrawW = cssW;
      lastDrawH = cssH;
      lastDrawDpr = dpr;
      lastDrawDark = isDark;
      lastDrawStrength = prismStrengthVal;
      lastDrawAccent = accentCode;
      lastDrawAmbient = ambientVal;
      lastDrawReduce = reduceMotion;
      lastDrawHideLock = hideLock;
      lastDrawFillRatio = fillRatio;
      wasProximityActive = proximityActive;
      wasGlintActive = glintVisible;
      wasLiquidFlow = liquidFlowActive;
      wasWaking = wakingNow;
      glintAccumSec = 0;
      liquidAccumSec = 0;
      for (let i = 0; i < 4; i++) lastDrawnGlint[i] = glintBuf[i];
      drawCount += 1;
      return true;
    };

    const isIdle = () => {
      if (!hasDrawnFrame || wakeT >= 0 || fillSettleSec > 0 || currentProximity > 0.001 || targetProximity > 0.001) return false;
      if (reduceMotion || lastDrawAmbient === 0) return true;
      if (wasLiquidFlow) return false;
      fillGlintIntensities(elapsedTime, false, glintBuf);
      return M.max(glintBuf[0], glintBuf[1], glintBuf[2], glintBuf[3]) <= 0.015;
    };

    return {
      step,
      isIdle,
      isMotionHot: () => wakeT >= 0 || fillSettleSec > 0 || currentProximity > 0.001 || targetProximity > 0.001 || wasProximityActive || wasWaking || wasLiquidFlow,
      setReduceMotion(flag) {
        const next = Boolean(flag);
        if (reduceMotion !== next) {
          reduceMotion = next;
          if (next) {
            wakeT = -1;
            currentProximity = 0;
            targetProximity = 0;
          }
          hasDrawnFrame = false;
        }
      },
      invalidate() {
        hasDrawnFrame = false;
      },
      setPointerClient(clientX, clientY) {
        pointerClientX = Number.isFinite(clientX) ? clientX : -9999;
        pointerClientY = Number.isFinite(clientY) ? clientY : -9999;
        // 仅更新目标位置；近场光强由 step 中的非对称指数平滑逼近，不再瞬时覆盖
        syncPointerFromRect();
      },
      /** 光学唤醒：播放一次约 700ms 自左向右的冷白扫光，星芒依次点亮；reduceMotion 时为空操作 */
      wake() {
        if (reduceMotion) return;
        wakeT = 0;
      },
      getDebugState() {
        fillGlintIntensities(elapsedTime, reduceMotion, glintBuf);
        let active = 0;
        for (let i = 0; i < 4; i++) if (glintBuf[i] > 0.05) active++;
        return {
          rendererMode,
          zeroCopy: rendererMode === 'webgl2',
          width: lastCssW,
          height: lastCssH,
          proximityFactor: M.round(currentProximity * 1000) / 1000,
          dispersionActive: currentProximity > 0.05 && lastDrawAccent !== 5,
          accentCode: lastDrawAccent >= 0 ? lastDrawAccent : 0,
          ambientIntensity: lastDrawAmbient >= 0 ? lastDrawAmbient : 1,
          reduceMotion,
          activeGlints: active,
          waking: wakeT >= 0,
          idle: isIdle(),
          drawCount,
          skippedCount,
        };
      },
      dispose({ keepContext = false } = {}) {
        if (resizeObserver) {
          try {
            resizeObserver.disconnect();
          } catch {}
          resizeObserver = null;
        }
        if (typeof canvas.removeEventListener === 'function') {
          canvas.removeEventListener('webglcontextlost', onContextLost);
          canvas.removeEventListener('webglcontextrestored', onContextRestored);
        }
        if (glState) {
          const { gl, prog, buf } = glState;
          try {
            gl.deleteProgram(prog);
            gl.deleteBuffer(buf);
            if (!keepContext) {
              const ext = gl.getExtension('WEBGL_lose_context');
              if (ext) ext.loseContext();
            }
          } catch {}
          glState = null;
        }
        ctx2d = null;
      },
    };
  }

  return {
    PROXIMITY_RADIUS_PX,
    resolveCrystalAccentCode,
    computeProximityFactor,
    evaluateDeterministicGlints,
    mountCrystalPrismBar,
  };

}

/* SPDX-License-Identifier: GPL-3.0-only
 * DSH-owned interaction/ambient adapters for Prism.
 * Modified 2026-12-06; original spring, glyph, wave and horizon renderers retained.
 */
const PRISM_TIERS = new Set(['off', 'subtle', 'standard', 'ultra']);
const PRISM_BUTTON_SELECTOR = '[data-sidebar-toggle], [data-sidebar-opener], [data-context-menu-trigger], [data-composer-card] button, header[data-window-drag] button, [data-menu-material] button, [data-trigger-menu] button, .ps-settings button, .ps-settings summary';
const PRISM_MENU_SELECTOR = '[data-menu-material], [data-trigger-menu], [role="menu"], [role="listbox"], .ps-settings';

function createPrismEffects(window, document, { tier = 'standard', mode = 'full' } = {}) {
  const motion = createPrismMotion(window);
  const chosenTier = PRISM_TIERS.has(tier) ? tier : 'standard';
  const full = mode !== 'eco';
  const animations = new Set();
  const menuVisibility = new WeakMap();
  const reduced = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)'); } catch { return null; } })();
  let disposed = false;

  const inactive = () => disposed || chosenTier === 'off' || Boolean(reduced?.matches) || document.hidden === true;
  const cancelOwned = () => { for (const handle of animations) handle.cancel(); animations.clear(); };
  const animate = (element, keyframes, slot, delay = 0) => {
    if (inactive()) return;
    const handle = motion.spring(element, keyframes, {
      motionTier: chosenTier, preset: chosenTier === 'ultra' ? 'bouncy' : 'default', slot, fill: 'none', delay,
    });
    if (!handle.animation) return;
    animations.add(handle);
    handle.finished.then(() => animations.delete(handle), () => animations.delete(handle));
  };
  const isHidden = element => Boolean(element.closest?.('[hidden], [inert], [aria-hidden="true"]'));
  const isDisabled = element => Boolean(element.disabled || element.getAttribute('aria-disabled') === 'true' || element.matches?.(':disabled'));
  const asElement = target => target?.nodeType === 1 ? target : target?.parentElement || null;
  const findButton = target => {
    const element = asElement(target)?.closest?.(PRISM_BUTTON_SELECTOR);
    if (!element || element.closest('[data-no-press-spring], [data-dsh-prism-owned="mascot"]')) return null;
    return document.documentElement?.contains(element) && !isDisabled(element) && !isHidden(element) ? element : null;
  };
  const hoverFrames = chosenTier === 'subtle'
    ? [{ scale: full ? '1.018' : '1.012' }, { scale: '1' }]
    : [{ scale: '1' }, { scale: full ? '1.045' : '1.02' }, { scale: '1' }];
  const pressFrames = chosenTier === 'subtle'
    ? [{ scale: full ? '0.98' : '0.985' }, { scale: '1' }]
    : [{ scale: '1' }, { scale: full ? '0.94' : '0.975' }, { scale: '1' }];
  const menuFrames = full
    ? [{ opacity: 0.45, scale: '0.96', translate: '0 7px' }, { opacity: 1, scale: '1', translate: '0 0' }]
    : [{ opacity: 0.8 }, { opacity: 1 }];
  const onPointerOver = event => {
    if (event.pointerType === 'touch' || inactive()) return;
    const button = findButton(event.target);
    if (button && !(event.relatedTarget && button.contains(event.relatedTarget))) animate(button, hoverFrames, 'button-hover');
  };
  const onFocusIn = event => {
    const button = findButton(event.target);
    if (!button) return;
    try { if (button.matches(':focus-visible')) animate(button, hoverFrames, 'button-focus'); }
    catch { animate(button, hoverFrames, 'button-focus'); }
  };
  const onPointerDown = event => {
    if (event.button !== 0 || event.isPrimary === false) return;
    const button = findButton(event.target);
    if (button) animate(button, pressFrames, 'button-press');
  };
  const onKeyDown = event => {
    if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
    const button = findButton(event.target);
    if (button) animate(button, pressFrames, 'button-key-press');
  };
  const considerMenu = element => {
    if (!element?.matches?.(PRISM_MENU_SELECTOR)) return;
    const visible = !inactive() && !isHidden(element) && element.getClientRects?.().length > 0;
    const wasVisible = menuVisibility.get(element) === true;
    menuVisibility.set(element, visible);
    if (!visible || wasVisible) return;
    animate(element, menuFrames, 'menu-enter');
    if (full && chosenTier !== 'subtle') {
      const items = element.querySelectorAll('[role="menuitem"], [role="option"], .ps-setting');
      Array.from(items).slice(0, 16).forEach((item, index) => animate(item,
        [{ opacity: 0.55, translate: '0 4px' }, { opacity: 1, translate: '0 0' }], 'menu-stagger', Math.min(index * 28, 224)));
    }
  };
  const scanMenus = root => {
    if (root?.nodeType === 1) considerMenu(root);
    for (const element of root?.querySelectorAll?.(PRISM_MENU_SELECTOR) || []) considerMenu(element);
  };
  const observer = typeof window.MutationObserver === 'function' && document.body
    ? new window.MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'attributes') considerMenu(record.target);
        for (const node of record.addedNodes || []) scanMenus(node);
        for (const node of record.removedNodes || []) scanMenus(node);
      }
    }) : null;
  if (chosenTier !== 'off') {
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('focusin', onFocusIn, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('keydown', onKeyDown, { passive: true });
    observer?.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['role', 'hidden', 'aria-hidden', 'data-menu-material'] });
    if (!inactive()) scanMenus(document.body);
  }
  const onStateChange = () => { if (inactive()) cancelOwned(); else scanMenus(document.body); };
  reduced?.addEventListener?.('change', onStateChange);
  if (reduced?.addListener && !reduced.addEventListener) reduced.addListener(onStateChange);
  document.addEventListener('visibilitychange', onStateChange);
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onStateChange);
      reduced?.removeEventListener?.('change', onStateChange);
      if (reduced?.removeListener && !reduced.removeEventListener) reduced.removeListener(onStateChange);
      observer?.disconnect();
      cancelOwned();
    },
  };
}

function advancePrismWaves(waves, elapsedSeconds) {
  const elapsed = Math.min(.15, Math.max(0, Number(elapsedSeconds) || 0));
  const steps = Math.max(1, Math.ceil(elapsed / .05));
  for (let step = 0; step < steps; step++) waves.advance(elapsed / steps, 30);
}

function prismAmbientProfile(mode, tier, devicePixelRatio = 1) {
  const full = mode !== 'eco';
  const dpr = Math.max(.5, Number(devicePixelRatio) || 1);
  return {
    full,
    fps: (full ? { subtle: 40, standard: 60, ultra: 60 } : { subtle: 15, standard: 20, ultra: 24 })[tier] || 0,
    dpr: Math.min(full ? 2 : 1, dpr),
    glowDpr: Math.min(1.75, dpr),
    intensity: full ? (tier === 'subtle' ? .6 : 1) : (tier === 'subtle' ? .42 : .65),
  };
}

function prismAmbientSpectrum({ accent = 'follow', darkPalette = 'obsidian', lightPalette = 'crystal' }, dark) {
  if (['mono', 'cobalt', 'iris', 'amber'].includes(accent)) return accent;
  return (dark ? darkPalette === 'warm' : lightPalette === 'alabaster') ? 'warm' : 'default';
}

function prismRoofPoint(rect, clientX, clientY, excludedRects = []) {
  const x = clientX - rect.left, y = clientY - rect.top;
  if (!(Number.isFinite(x) && Number.isFinite(y) && rect.width > 0 && rect.height > 0 && x >= 0 && y >= 0 && x <= rect.width && y <= rect.height)) return null;
  return excludedRects.some(excluded => excluded && prismRoofPoint(excluded, clientX, clientY)) ? null : { x, y };
}

// Preserve known contexts across same-node effect restarts; cleanup must never
// create a new context merely to discover whether a detached canvas had one.
const PRISM_CANVAS_CONTEXTS = new WeakMap();
function rememberPrismCanvasContext(canvas, rendererMode) {
  if (rendererMode !== 'webgl2') return;
  try {
    const context = canvas.getContext('webgl2');
    if (context) PRISM_CANVAS_CONTEXTS.set(canvas, context);
  } catch {}
}
function releasePrismCanvasContexts(canvases) {
  for (const canvas of canvases) {
    if (canvas?.isConnected !== false) continue;
    const context = PRISM_CANVAS_CONTEXTS.get(canvas);
    PRISM_CANVAS_CONTEXTS.delete(canvas);
    try { context?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
  }
}

function mountPrismAmbient(canvas, { tier = 'standard', mode = 'full', rippleFrequency = 'medium', glowCanvas = null, accent = 'follow', darkPalette = 'obsidian', lightPalette = 'crystal', getExcludedRects = () => [] } = {}) {
  const document = canvas?.ownerDocument;
  const window = document?.defaultView;
  if (!canvas || !window || !document) return { dispose() {} };
  const chosenTier = PRISM_TIERS.has(tier) ? tier : 'standard';
  const ripple = createPrismRipple(window);
  const reduced = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)'); } catch { return null; } })();
  let waves = null, field = null, glow = null, raf = 0, lastFrame = 0, width = 0, height = 0, dpr = 0;
  let disposed = false, intersecting = true, blurred = false, contextLost = false;
  const rippleInterval = ({ low: 1500, medium: 1000, high: 500, unlimited: 0 })[rippleFrequency] ?? 1000;
  let lastX = null, lastY = null, lastMoveAt = 0, lastDisturbAt = -Infinity, carry = 0;
  const aura = { x: 0, y: 0, radius: 230, active: false, strength: 0 };
  let auraAt = -Infinity;
  const options = { accent, darkPalette, lightPalette };
  const profile = () => prismAmbientProfile(mode, chosenTier, window.devicePixelRatio);
  const disabled = () => disposed || !profile().fps || Boolean(reduced?.matches) || document.hidden === true || blurred || !intersecting || contextLost || canvas.isConnected === false;
  const stop = () => {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    field?.dispose?.(true); glow?.dispose?.(true);
    field = glow = waves = null;
    canvas.width = canvas.height = 0;
    if (glowCanvas) glowCanvas.width = glowCanvas.height = 0;
    width = height = dpr = lastFrame = 0;
    lastX = lastY = null; carry = 0; aura.active = false;
  };
  const resize = () => {
    if (disabled()) return stop();
    const rect = canvas.getBoundingClientRect();
    const nextWidth = Math.max(0, rect.width || canvas.clientWidth || 0);
    const nextHeight = Math.max(0, rect.height || canvas.clientHeight || 0);
    const next = profile();
    if (!nextWidth || !nextHeight) return stop();
    if (nextWidth === width && nextHeight === height && next.dpr === dpr && waves) return;
    field?.dispose?.(true); glow?.dispose?.(true); glow = null;
    width = nextWidth; height = nextHeight; dpr = next.dpr;
    const columns = Math.ceil(width / ripple.RIPPLE.cellWidth), rows = Math.ceil(height / ripple.RIPPLE.cellHeight);
    canvas.width = Math.max(1, Math.round(columns * ripple.RIPPLE.cellWidth * dpr));
    canvas.height = Math.max(1, Math.round(rows * ripple.RIPPLE.cellHeight * dpr));
    waves = ripple.createWaveField(columns, rows);
    field = null;
    try {
      field = ripple.createGlyphField(canvas, columns, rows, waves, { prefer2D: !next.full });
      rememberPrismCanvasContext(canvas, field?.mode);
    }
    catch (error) { window.console?.warn('Prism glyph renderer unavailable', error); }
    if (next.full && glowCanvas) {
      try {
        glow = ripple.mountBrandHorizonGlow(glowCanvas, { width, height, dpr: next.glowDpr, reach: .47 });
        rememberPrismCanvasContext(glowCanvas, glow?.mode);
        glow?.resize(width, height, next.glowDpr);
      } catch (error) { window.console?.warn('Prism horizon renderer unavailable', error); }
    } else if (glowCanvas) glowCanvas.width = glowCanvas.height = 0;
    lastX = lastY = null; carry = 0;
  };
  const palette = now => {
    const style = window.getComputedStyle(canvas);
    const color = (name, fallback) => ripple.parseCssColorToRgb(style.getPropertyValue(name)) || fallback;
    const background = color('--dsw-alias-bg-base', [11, 11, 14]);
    const dark = background[0] * .2126 + background[1] * .7152 + background[2] * .0722 < 128;
    const spectrum = prismAmbientSpectrum(options, dark);
    const intensity = profile().intensity;
    const age = Math.max(0, now - auraAt);
    const fade = age <= 750 ? 1 : Math.max(0, (1200 - age) / 450);
    aura.active = fade > 0;
    aura.strength = fade * fade * (3 - 2 * fade);
    return {
      dark, spectrum, aura, auraPhase: now * .0006,
      ink: dark ? (darkPalette === 'warm' ? [180, 174, 162] : [146, 148, 156]) : (lightPalette === 'alabaster' ? [102, 92, 78] : [85, 102, 130]),
      wave: dark && spectrum === 'default' ? [214, 218, 228] : color('--dsw-alias-brand-primary', [102, 157, 246]),
      fontFamily: 'ui-monospace, Consolas, monospace',
      ambientIntensity: intensity, alphaScale: intensity, nebulaLiftScale: profile().full ? 1 : .55,
      auraLiftScale: profile().full ? 1 : .6, prismStrength: intensity * (spectrum === 'mono' ? .45 : 1),
    };
  };
  const draw = now => {
    raf = 0;
    if (disabled()) return stop();
    const frameGap = 1000 / profile().fps;
    if (lastFrame && now - lastFrame < frameGap - .5) { raf = window.requestAnimationFrame(draw); return; }
    const delta = lastFrame ? Math.max(0, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    if (!waves || !width || !height) resize();
    if (!waves || (!field && !glow)) return;
    advancePrismWaves(waves, delta);
    const pal = palette(now);
    glow?.draw(now, { dark: pal.dark, strength: 1, reach: .47, ambientIntensity: pal.ambientIntensity, spectrum: pal.spectrum, continuous: true });
    field?.draw(now, pal, false);
    raf = window.requestAnimationFrame(draw);
  };
  const wake = () => {
    if (disabled()) return stop();
    if (!raf) { resize(); if (waves) raf = window.requestAnimationFrame(draw); }
  };
  const disturbAt = (event, press) => {
    if (disabled()) return;
    // Capture observes pet events before their own handlers; never cancel a DSH event.
    const target = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
    if (target?.closest?.('[role="dialog"], [role="menu"], [role="listbox"]')) return;
    const rect = canvas.getBoundingClientRect();
    let point = prismRoofPoint(rect, event.clientX, event.clientY);
    if (point) point = prismRoofPoint(rect, event.clientX, event.clientY, getExcludedRects());
    if (!point) { lastX = lastY = null; carry = 0; return; }
    if (!waves) resize();
    if (!waves) return;
    const now = window.performance.now();
    aura.x = point.x; aura.y = point.y; auraAt = now;
    const column = Math.floor(point.x / ripple.RIPPLE.cellWidth), row = Math.floor(point.y / ripple.RIPPLE.cellHeight);
    if (press) {
      if (now - lastDisturbAt >= rippleInterval) {
        waves.disturb(column, row, profile().full ? undefined : { amplitudeScale: .65, radiusScale: .8, duration: .28 });
        lastDisturbAt = now;
      }
    } else if (lastX !== null && now - lastDisturbAt >= Math.max(rippleInterval, profile().full ? 16 : 48)) {
      const distance = Math.hypot(point.x - lastX, point.y - lastY);
      const speed = distance / Math.max(.004, (now - lastMoveAt) / 1000);
      carry += distance;
      if (speed >= 220 && carry >= 42) {
        waves.skimmer?.(column, row, Math.min(1, Math.max(.05, (speed - 220) / 1800)) * (profile().full ? 1 : .65));
        carry = Math.min(20, carry - 42); lastDisturbAt = now;
      }
    }
    lastX = point.x; lastY = point.y; lastMoveAt = now;
    wake();
  };
  const onMove = event => disturbAt(event, false);
  const onPress = event => { if (event.button === 0 && event.isPrimary !== false) disturbAt(event, true); };
  const onStateChange = () => disabled() ? stop() : wake();
  const onBlur = () => { blurred = true; stop(); };
  const onFocus = () => { blurred = false; wake(); };
  const onLost = event => { event.preventDefault(); contextLost = true; if (raf) window.cancelAnimationFrame(raf); raf = 0; };
  const onRestored = () => { contextLost = false; stop(); wake(); };
  const resizeObserver = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(() => { resize(); wake(); }) : null;
  const visibilityObserver = typeof window.IntersectionObserver === 'function' ? new window.IntersectionObserver(entries => {
    intersecting = entries.some(entry => entry.isIntersecting);
    onStateChange();
  }) : null;
  if (chosenTier !== 'off') {
    resizeObserver?.observe(canvas);
    visibilityObserver?.observe(canvas);
    document.addEventListener('pointermove', onMove, { passive: true, capture: true });
    document.addEventListener('pointerdown', onPress, { passive: true, capture: true });
    document.addEventListener('visibilitychange', onStateChange);
    window.addEventListener('blur', onBlur); window.addEventListener('focus', onFocus);
    canvas.addEventListener('webglcontextlost', onLost); canvas.addEventListener('webglcontextrestored', onRestored);
    glowCanvas?.addEventListener('webglcontextlost', onLost); glowCanvas?.addEventListener('webglcontextrestored', onRestored);
    reduced?.addEventListener?.('change', onStateChange);
    if (reduced?.addListener && !reduced.addEventListener) reduced.addListener(onStateChange);
  }
  onStateChange();
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      stop(); resizeObserver?.disconnect(); visibilityObserver?.disconnect();
      document.removeEventListener('pointermove', onMove, true); document.removeEventListener('pointerdown', onPress, true);
      document.removeEventListener('visibilitychange', onStateChange);
      window.removeEventListener('blur', onBlur); window.removeEventListener('focus', onFocus);
      canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored);
      glowCanvas?.removeEventListener('webglcontextlost', onLost); glowCanvas?.removeEventListener('webglcontextrestored', onRestored);
      releasePrismCanvasContexts([canvas, glowCanvas]);
      reduced?.removeEventListener?.('change', onStateChange);
      if (reduced?.removeListener && !reduced.removeEventListener) reduced.removeListener(onStateChange);
    },
  };
}

/* SPDX-License-Identifier: GPL-3.0-only
 * DSH lifecycle adapter for the original composer Prism rim, 2026-12-06.
 * Canvas nodes belong to React; no host node mutation or replacement.
 */
function prismRimTone({ isDark = true, accentTone = 'follow', darkPalette = 'obsidian', lightPalette = 'crystal' } = {}) {
  if (['mono', 'cobalt', 'iris', 'amber'].includes(accentTone)) return accentTone;
  if (['warm', 'claude', 'alabaster'].includes(accentTone)) return 'warm';
  return (isDark ? darkPalette === 'warm' : lightPalette === 'alabaster') ? 'warm' : 'default';
}

function prismRimProfile(mode, tier) {
  return { fps: mode === 'eco' || tier === 'off' ? 0 : tier === 'subtle' ? 40 : 60, intensity: tier === 'subtle' ? .6 : 1 };
}

function mountPrismRim(canvas, { mode = 'full', tier = 'standard', getState = () => ({}) } = {}) {
  const document = canvas?.ownerDocument, window = document?.defaultView;
  const profile = prismRimProfile(mode, tier);
  if (!canvas || !window || !profile.fps) return { dispose() {} };
  const rimCore = createPrismRim(window);
  const reduced = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)'); } catch { return null; } })();
  let disposed = false, visible = true, blurred = document.hasFocus?.() === false;
  let rim = null, attempted = false, raf = 0, last = 0, point = null;
  const cap = { capture: true, passive: true };
  const inactive = () => disposed || !visible || blurred || document.hidden === true || reduced?.matches || canvas.isConnected === false;
  const stop = () => {
    if (raf) window.cancelAnimationFrame(raf);
    raf = last = 0; point = null;
    rim?.dispose();
    rim = null; attempted = false;
    canvas.width = canvas.height = 0;
  };
  const schedule = () => { if (!raf && !inactive()) raf = window.requestAnimationFrame(draw); };
  const ensure = () => {
    if (attempted) return;
    attempted = true;
    rim = rimCore.createRenderer(canvas);
  };
  function draw(now) {
    raf = 0;
    if (inactive()) return stop();
    const gap = 1000 / profile.fps;
    if (last && now - last < gap - .5) return schedule();
    last = now;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 12 || rect.height < 10) return stop();
    try {
      ensure();
      const options = getState() || {};
      const local = point ? { x: point.x - rect.left, y: point.y - rect.top } : null;
      const near = local && local.x >= -105 && local.x <= rect.width + 105 && local.y >= -105 && local.y <= rect.height + 105;
      rim?.draw(near ? local : null, rect, { isDark: options.isDark !== false, toneKey: prismRimTone(options), ambientIntensity: profile.intensity, cornerRadius: options.cornerRadius });
    } catch (error) {
      console.warn('Prism composer rim unavailable', error);
      stop();
      return;
    }
    schedule();
  }
  const reconcile = () => { if (inactive()) stop(); else schedule(); };
  const pointer = event => {
    if (inactive() || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
    // Drawing checks the composer rectangle. This passive capture never consumes input.
    point = { x: event.clientX, y: event.clientY };
  };
  const leave = () => { point = null; };
  const blur = () => { blurred = true; reconcile(); };
  const focus = () => { blurred = false; reconcile(); };
  const resizeObserver = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(reconcile) : null;
  resizeObserver?.observe(canvas);
  const intersection = typeof window.IntersectionObserver === 'function' ? new window.IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    reconcile();
  }) : null;
  intersection?.observe(canvas);
  document.addEventListener('visibilitychange', reconcile);
  document.documentElement?.addEventListener('pointerleave', leave, { passive: true });
  window.addEventListener('pointermove', pointer, cap);
  window.addEventListener('pointerdown', pointer, cap);
  window.addEventListener('blur', blur);
  window.addEventListener('focus', focus);
  window.addEventListener('resize', reconcile, { passive: true });
  reduced?.addEventListener?.('change', reconcile);
  if (!reduced?.addEventListener) reduced?.addListener?.(reconcile);
  reconcile();
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      resizeObserver?.disconnect(); intersection?.disconnect();
      document.removeEventListener('visibilitychange', reconcile);
      document.documentElement?.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointermove', pointer, cap);
      window.removeEventListener('pointerdown', pointer, cap);
      window.removeEventListener('blur', blur); window.removeEventListener('focus', focus);
      window.removeEventListener('resize', reconcile);
      reduced?.removeEventListener?.('change', reconcile);
      if (!reduced?.removeEventListener) reduced?.removeListener?.(reconcile);
    },
  };
}

/* SPDX-License-Identifier: GPL-3.0-only
 * Read-only composer geometry for a slot-owned Prism surface, 2026-12-06.
 */
function projectPrismCardBounds(surfaceRect, cardRect, surfaceWidth, surfaceHeight, radius = 0) {
  const values = [surfaceRect?.left, surfaceRect?.top, surfaceRect?.width, surfaceRect?.height,
    cardRect?.left, cardRect?.top, cardRect?.width, cardRect?.height, surfaceWidth, surfaceHeight];
  if (!values.every(Number.isFinite) || surfaceRect.width <= 0 || surfaceRect.height <= 0
      || cardRect.width <= 0 || cardRect.height <= 0 || surfaceWidth <= 0 || surfaceHeight <= 0) return null;
  const scaleX = surfaceWidth / surfaceRect.width;
  const scaleY = surfaceHeight / surfaceRect.height;
  const width = cardRect.width * scaleX, height = cardRect.height * scaleY;
  return {
    left: (cardRect.left - surfaceRect.left) * scaleX,
    top: (cardRect.top - surfaceRect.top) * scaleY,
    width, height,
    radius: Math.min(Number.isFinite(radius) ? Math.max(0, radius) : 0, width / 2, height / 2),
  };
}

function observePrismComposer(surface, onChange) {
  const window = surface?.ownerDocument?.defaultView;
  if (!surface || !window) {
    onChange(null);
    return { refresh() {}, dispose() {} };
  }
  let disposed = false, frame = null, card = null, previous;
  const same = (a, b) => a === b || (a && b && ['left', 'top', 'width', 'height', 'radius'].every(key => a[key] === b[key]));
  function publish(bounds) {
    if (same(previous, bounds)) return;
    previous = bounds;
    onChange(bounds);
  }
  function refresh() {
    if (disposed || frame !== null) return;
    frame = window.requestAnimationFrame(() => {
      frame = null;
      if (!disposed) measure();
    });
  }
  function onRadiusTransition(event) {
    if (event.target === card && /^border-(?:(?:top|bottom)-(?:left|right)-)?radius$/.test(event.propertyName)) refresh();
  }
  const resize = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(refresh) : null;
  function measure() {
    const nextCard = surface.querySelector('[data-composer-card]');
    if (nextCard !== card) {
      if (card) resize?.unobserve(card);
      card = nextCard;
      if (card) resize?.observe(card);
    }
    if (!surface.isConnected || !card?.isConnected) { publish(null); return; }
    const surfaceStyle = window.getComputedStyle(surface), cardStyle = window.getComputedStyle(card);
    if ([surfaceStyle, cardStyle].some(style => style.display === 'none' || ['hidden', 'collapse'].includes(style.visibility))) {
      publish(null); return;
    }
    publish(projectPrismCardBounds(surface.getBoundingClientRect(), card.getBoundingClientRect(),
      surface.clientWidth, surface.clientHeight, parseFloat(cardStyle.borderRadius)));
  }
  const mutation = typeof window.MutationObserver === 'function' ? new window.MutationObserver(refresh) : null;
  resize?.observe(surface);
  mutation?.observe(surface, { childList: true, subtree: true });
  surface.addEventListener('scroll', refresh, { passive: true, capture: true });
  surface.addEventListener('transitionend', onRadiusTransition, { passive: true, capture: true });
  surface.addEventListener('transitioncancel', onRadiusTransition, { passive: true, capture: true });
  window.addEventListener('resize', refresh, { passive: true });
  measure();
  return {
    refresh,
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      resize?.disconnect(); mutation?.disconnect();
      surface.removeEventListener('scroll', refresh, true);
      surface.removeEventListener('transitionend', onRadiusTransition, true);
      surface.removeEventListener('transitioncancel', onRadiusTransition, true);
      window.removeEventListener('resize', refresh);
      card = null;
    },
  };
}

// SPDX-License-Identifier: GPL-3.0-only
// Palette values adapted from RMvdesi/obsidian-prism style.css:30-95,147-161.
// Source f9294d6bb617ed45a1830b441ac5e1ca2795d6b7; DSH mapping modified 2026-12-05.
const PRISM_DEFAULTS = Object.freeze({
  enabled: true, darkPalette: 'obsidian', lightPalette: 'crystal', accent: 'follow',
  corners: 'balanced', motion: 'standard', performanceMode: 'full', mascot: 'quad', ambient: true, rippleFrequency: 'medium',
});
const PRISM_CHOICES = {
  darkPalette: ['obsidian', 'warm'], lightPalette: ['crystal', 'alabaster'],
  accent: ['follow', 'cobalt', 'iris', 'amber', 'mono'], corners: ['sharp', 'balanced', 'soft'],
  rippleFrequency: ['low', 'medium', 'high', 'unlimited'],
  motion: ['off', 'subtle', 'standard', 'ultra'], performanceMode: ['full', 'eco'], mascot: ['off', 'crab', 'minis', 'quad', 'quad-minis'],
};
function normalizePrism(input) {
  const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  return Object.fromEntries(Object.entries(PRISM_DEFAULTS).map(([key, fallback]) => [key,
    typeof fallback === 'boolean' ? (typeof raw[key] === 'boolean' ? raw[key] : fallback)
      : PRISM_CHOICES[key].includes(raw[key]) ? raw[key] : fallback,
  ]));
}
function prismTokens(input) {
  const prefs = normalizePrism(input);
  const warm = prefs.darkPalette === 'warm';
  const alabaster = prefs.lightPalette === 'alabaster';
  const pair = (light, dark) => ({ light, dark });
  const tokens = {
    '--dsw-alias-bg-base': pair(alabaster ? '#F6F4EE' : '#F4F7FB', warm ? '#141413' : '#0B0B0E'),
    '--dsw-alias-bg-layer-1': pair('#FFFFFF', warm ? '#1B1A18' : '#141418'),
    '--dsw-alias-bg-layer-2': pair(alabaster ? '#F1EEE6' : '#ECF1F9', warm ? '#22201D' : '#1C1C22'),
    '--dsw-alias-bg-overlay': pair(alabaster ? '#FDFBF7' : '#FCFDFE', warm ? '#181614' : '#17181E'),
    '--dsw-alias-border-l1': pair(alabaster ? '#2A20141D' : '#0F172A1C', warm ? '#F5F0E60E' : '#DAE4FF0D'),
    '--dsw-alias-border-l2': pair(alabaster ? '#2A201428' : '#0F172A26', warm ? '#F5F0E614' : '#DAE4FF11'),
    '--dsw-alias-brand-primary': pair(alabaster ? '#C25934' : '#2563EB', warm ? '#D97757' : '#669DF6'),
    '--dsw-alias-label-primary': pair(alabaster ? '#1C1814' : '#0F172A', warm ? '#F2EFE9' : '#F2F2F5'),
    '--dsw-alias-label-secondary': pair(alabaster ? '#574F45' : '#4B5B73', warm ? '#A39E93' : '#8A8A98'),
    '--dsw-alias-state-error-primary': pair('#DC2626', '#E5534B'),
    '--dsw-alias-state-idle-primary': pair(alabaster ? '#645B50' : '#596880', warm ? '#6E6A61' : '#626270'),
    '--dsw-alias-state-success-primary': pair(alabaster ? '#15803D' : '#059669', warm ? '#56A87E' : '#50A37B'),
    '--dsw-alias-state-warn-primary': pair('#D97706', warm ? '#E5A93B' : '#F2B84B'),
    '--dsw-specific-sidebar-fill': pair(alabaster ? '#EBE6DC' : '#E8EEF6', warm ? '#10100F' : '#09090B'),
  };
  const accents = { cobalt: ['#2563EB', '#669DF6'], iris: ['#7C3AED', '#A58AF8'], amber: ['#D97706', '#F2B84B'], mono: ['#334155', '#D4D7E0'] };
  if (accents[prefs.accent]) tokens['--dsw-alias-brand-primary'] = pair(...accents[prefs.accent]);
  const foreground = color => {
    const rgb = color.slice(1).match(/../g).map(part => parseInt(part, 16) / 255)
      .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    const luminance = rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
    return luminance > .1791288 ? '#000000' : '#FFFFFF';
  };
  const brand = tokens['--dsw-alias-brand-primary'];
  tokens['--dsw-alias-label-primary-foreground'] = pair(foreground(brand.light), foreground(brand.dark));
  const radii = { sharp: [2, 4, 6, 10, 14, 16], balanced: [4, 6, 10, 13, 16, 18], soft: [6, 10, 14, 16, 20, 22] };
  ['xs', 'sm', 'md', 'lg', 'xl', 'panel'].forEach((name, i) => {
    const px = `${radii[prefs.corners][i]}px`;
    tokens[`--dsw-radius-${name}`] = pair(px, px);
  });
  return tokens;
}

// Display preferences only. No profile, account, session or message data is stored.
function createPrismStore(win) {
  const key = 'dsh-prism:appearance:v1';
  const listeners = new Set();
  function load() {
    try {
      const raw = win.localStorage.getItem(key);
      return { prefs: normalizePrism(raw === null ? null : JSON.parse(raw)), storageIssue: false };
    } catch { return { prefs: normalizePrism(null), storageIssue: true }; }
  }
  let snapshot = load();
  const notify = () => listeners.forEach(fn => fn());
  const storageChanged = event => {
    if (event.key === key || event.key === null) { snapshot = load(); notify(); }
  };
  win.addEventListener('storage', storageChanged);
  return {
    getSnapshot: () => snapshot,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    update(patch) {
      const prefs = normalizePrism({ ...snapshot.prefs, ...patch });
      let storageIssue = false;
      try { win.localStorage.setItem(key, JSON.stringify(prefs)); } catch { storageIssue = true; }
      snapshot = { prefs, storageIssue };
      notify();
    },
    reset() { this.update(PRISM_DEFAULTS); },
    dispose() { win.removeEventListener('storage', storageChanged); listeners.clear(); },
  };
}

const h = React.createElement;
const PRISM_SOURCE = 'dsh-prism-skin';
const SKIN_STYLE = "/* SPDX-License-Identifier: GPL-3.0-only\n * Geometry from obsidian-prism/style.css:510-518, commit\n * f9294d6bb617ed45a1830b441ac5e1ca2795d6b7; DSH-owned stage adaptation.\n * Modified 2026-12-05 by the Skin workspace contributors.\n * React mounts this as a real-height child of the official composer slot.\n */\n.ps-mascot-stage {\n  position: relative;\n  isolation: isolate;\n  width: 100%;\n  height: var(--ps-mascot-height, 96px);\n  min-height: 84px;\n  max-height: 110px;\n  flex: 0 0 auto;\n  z-index: 22;\n  visibility: visible;\n  overflow: visible;\n  pointer-events: none;\n  user-select: none;\n  -webkit-user-select: none;\n  -webkit-user-drag: none;\n}\n\n.ps-roof[data-prism-mode=\"full\"] .ps-mascot-stage {\n  --ps-mascot-height: 120px;\n  max-height: 132px;\n}\n\n.ps-mascot-stage .ag-v2-mascot-actor {\n  position: absolute;\n  inset: auto auto 0 0;\n  width: 96px;\n  height: 84px;\n  pointer-events: auto;\n  cursor: grab;\n  touch-action: none;\n  -webkit-user-drag: none;\n  transition: transform .22s cubic-bezier(.22, 1, .36, 1);\n}\n\n.ps-mascot-stage .ag-v2-mascot-actor::after {\n  content: \"\";\n  position: absolute;\n  left: 50%;\n  bottom: 5px;\n  width: 44px;\n  height: 8px;\n  transform: translateX(-50%);\n  border-radius: 999px;\n  background: radial-gradient(50% 50% at 50% 50%, #0000006b, #00000029 58%, #0000);\n  pointer-events: none;\n  z-index: 0;\n}\n\n.ps-mascot-stage .ag-v2-mascot-canvas {\n  position: relative;\n  z-index: 1;\n  width: 96px;\n  height: 84px;\n  display: block;\n  image-rendering: pixelated;\n  pointer-events: none;\n  -webkit-user-drag: none;\n}\n\n.ps-mascot-stage .ag-v2-mini-pile {\n  position: absolute;\n  left: 12px;\n  bottom: 1px;\n  height: 32px;\n  display: none;\n  align-items: flex-end;\n  pointer-events: none;\n  z-index: 20;\n}\n\n.ps-mascot-stage .ag-v2-mini-crab-canvas {\n  position: absolute;\n  inset: auto auto 0 0;\n  width: 40px;\n  height: 32px;\n  image-rendering: pixelated;\n  pointer-events: auto;\n  cursor: grab;\n  touch-action: none;\n  -webkit-user-drag: none;\n  transition: transform .1s linear;\n}\n\n.ps-mascot-stage :is(.ag-v2-mascot-actor, .ag-v2-mini-crab-canvas):is(:active, [data-direct=\"1\"]) {\n  transition: none !important;\n  will-change: transform;\n}\n\n.ps-mascot-stage :is(.ag-v2-mascot-actor, .ag-v2-mini-crab-canvas):is(:active, [data-dragging=\"1\"]) {\n  cursor: grabbing !important;\n}\n\n.ps-mascot-stage :is(.ag-v2-mascot-actor, .ag-v2-mini-crab-canvas):focus-visible {\n  outline: 2px solid var(--ps-mascot-focus, var(--dsw-alias-label-primary));\n  outline-offset: 2px;\n  border-radius: 4px;\n}\n\n.ps-mascot-stage[data-ag-mascot-peek=\"1\"] :is(.ag-v2-mascot-actor, .ag-v2-mini-crab-canvas, .ag-v2-mini-pile) {\n  pointer-events: none !important;\n  cursor: default !important;\n}\n\n.ps-mascot-stage[data-ag-mascot-peek=\"1\"] .ag-v2-mascot-actor::after {\n  opacity: 0;\n}\n\n.ps-mascot-stage[data-ag-cs-motion=\"off\"] :is(.ag-v2-mascot-actor, .ag-v2-mini-crab-canvas) {\n  transition: none !important;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .ps-mascot-stage :is(.ag-v2-mascot-actor, .ag-v2-mini-crab-canvas) {\n    transition: none !important;\n  }\n}\n\n/* SPDX-License-Identifier: GPL-3.0-only\n * Prism material adaptation, modified 2026-12-05. Host geometry stays with DSH.\n */\nbody[data-dsh-prism-skin] {\n  --dsh-prism-edge: color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);\n}\nbody[data-dsh-prism-skin] [data-composer-card] {\n  --dsw-elevation-stroke-color: var(--dsw-alias-border-l2);\n  border-radius: var(--dsw-radius-panel);\n  background-color: var(--dsw-alias-bg-layer-1);\n  background-image: linear-gradient(145deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, transparent), transparent 42%);\n  box-shadow: var(--dsw-elevation-soft), inset 0 1px 0 color-mix(in srgb, white 9%, transparent);\n  transition: box-shadow 180ms ease, border-radius 180ms ease;\n}\nbody[data-dsh-prism-skin] header[data-window-drag]:has([data-conversation-header-leading]) {\n  background-image: linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1) 55%, transparent), transparent 82%);\n}\nbody[data-dsh-prism-skin] [data-trigger-menu],\nbody[data-dsh-prism-skin] [data-menu-material] {\n  border-radius: var(--dsw-radius-lg);\n  background-color: var(--dsw-alias-bg-overlay);\n  box-shadow: var(--dsw-elevation-prominent), inset 0 1px 0 color-mix(in srgb, white 8%, transparent);\n}\nbody[data-dsh-prism-skin] [data-sidebar-scrollport] [aria-current=\"page\"] {\n  background-image: linear-gradient(110deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent), transparent);\n}\nbody[data-dsh-prism-motion=\"off\"] [data-composer-card] { transition: none; }\n.ps-settings {\n  color: var(--dsw-alias-label-primary);\n  background: var(--dsw-alias-bg-layer-1);\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--dsw-radius-lg);\n  padding: 16px;\n  margin-block: 12px;\n  max-width: 680px;\n  line-height: 1.55;\n}\n.ps-settings h3 { margin: 0 0 8px; font-size: 1rem; }\n.ps-settings p { margin-block: 8px; }\n.ps-muted { color: var(--dsw-alias-label-secondary); font-size: .9em; }\n.ps-storage-error, .ps-roof-error { color: var(--dsw-alias-state-error-primary); }\n.ps-fields { border: 0; padding: 0; margin: 0; min-width: 0; }\n.ps-fields:disabled { opacity: .6; }\n.ps-setting {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  min-height: 44px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  padding-block: 6px;\n}\n.ps-setting select, .ps-settings button {\n  font: inherit;\n  color: var(--dsw-alias-label-primary);\n  border: 1px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-2);\n  border-radius: var(--dsw-radius-sm);\n  padding: 6px 10px;\n  min-height: 34px;\n  max-width: 65%;\n}\n.ps-setting select { min-width: 100px; }\n.ps-setting input { accent-color: var(--dsw-alias-brand-primary); width: 18px; height: 18px; }\n.ps-settings button, .ps-settings summary { cursor: pointer; }\n.ps-settings button { margin-block: 8px; }\n.ps-settings :is(select, input, button, summary):focus-visible {\n  outline: 2px solid var(--dsw-alias-label-primary);\n  outline-offset: 3px;\n}\n.ps-settings summary { padding-block: 8px; }\n/* Full mode borrows Prism's layered sheen and prismatic edge on verified DSH surfaces. */\nbody[data-dsh-prism-skin][data-dsh-prism-mode=\"full\"] [data-composer-card] {\n  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l2));\n  background-image: radial-gradient(110% 70px at 50% 0, color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent), transparent 75%), linear-gradient(172deg, color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent), transparent 56%);\n  box-shadow: var(--dsw-elevation-soft), inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent), 0 0 24px -12px color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, transparent);\n}\nbody[data-dsh-prism-skin][data-dsh-prism-mode=\"full\"] [data-composer-card]:focus-within {\n  box-shadow: var(--dsw-elevation-soft), inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 15%, transparent), 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent), 0 0 28px -9px color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent);\n}\nbody[data-dsh-prism-skin][data-dsh-prism-mode=\"full\"] header[data-window-drag]:has([data-conversation-header-leading]) {\n  background-image: radial-gradient(80% 100% at 50% 0, color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent), transparent), linear-gradient(180deg, var(--dsw-alias-bg-layer-1), color-mix(in srgb, var(--dsw-alias-bg-base) 88%, transparent));\n  box-shadow: inset 0 -1px 0 var(--dsw-alias-border-l1);\n}\nbody[data-dsh-prism-skin][data-dsh-prism-mode=\"full\"] :is([data-trigger-menu], [data-menu-material]) {\n  background-image: linear-gradient(172deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent), transparent 52%);\n  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, var(--dsw-alias-border-l2));\n}\nbody[data-dsh-prism-skin] :is([data-composer-card], header[data-window-drag]) button,\n.ps-settings :is(button, select) {\n  transition: background-color 140ms ease, border-color 140ms ease, box-shadow 180ms ease;\n}\nbody[data-dsh-prism-skin][data-dsh-prism-mode=\"full\"] :is([data-composer-card], header[data-window-drag]) button:hover:not(:disabled),\n.ps-settings button:hover:not(:disabled) {\n  background-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, var(--dsw-alias-bg-layer-2));\n  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);\n}\nbody[data-dsh-prism-motion=\"off\"] :is([data-composer-card], header[data-window-drag]) button,\nbody[data-dsh-prism-motion=\"off\"] .ps-settings :is(button, select) { transition: none; }\n/* The official frame wraps the scroll body in every conversation phase.\n * Keep both wrappers out of stacking contexts so host popovers can escape. */\n.ps-conversation-surface, .ps-surface-content { position: relative; display: flex; flex: 1; flex-direction: column; min-width: 0; min-height: 0; }\n/* Leave the card opaque, but let the field continue through the surrounding seat. */\nbody[data-dsh-prism-skin] .ps-conversation-surface [data-composer-seat] { background: transparent; }\n.ps-ambient-layer { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }\n.ps-ambient, .ps-glow { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }\n.ps-glow { z-index: 0; }\n.ps-ambient { z-index: 1; }\n.ps-ambient-layer[data-prism-mode=\"eco\"] .ps-glow { display: none; }\n.ps-ambient-layer[data-prism-mode=\"eco\"] .ps-ambient { opacity: .8; }\n/* Only the one-pixel outline is visible; no shader fills the editor surface. */\n.ps-composer-rim {\n  position: absolute; box-sizing: border-box; padding: 1px; pointer-events: none; z-index: 10;\n  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);\n  -webkit-mask-composite: xor;\n  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);\n  mask-composite: exclude;\n}\n.ps-composer-rim::before { content: \"\"; position: absolute; inset: 0; border-radius: inherit; background: conic-gradient(from 110deg, #7ca8ff70, #ab8be8a0, #d7b57c90, #8fd8caa0, #7ca8ff70); }\n.ps-composer-rim:not([data-prism-accent=\"follow\"])::before { background: linear-gradient(135deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 75%, transparent), color-mix(in srgb, var(--dsw-alias-label-primary) 32%, transparent), color-mix(in srgb, var(--dsw-alias-brand-primary) 65%, transparent)); }\n.ps-rim { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; pointer-events: none; }\n/* Upstream's 84px stage overlaps the card top by 9px, rather than standing on a bar.\n * Keep companions above the host composer seat; leave blank space pointer-transparent. */\n.ps-pet-roof { position: absolute; height: 84px; pointer-events: none; z-index: 20; }\n.ps-pet-roof .ps-mascot-stage { height: 84px; min-height: 84px; max-height: 84px; }\n.ps-pet-clearance { height: 75px; flex: 0 0 75px; pointer-events: none; }\n.ps-roof-error { position: absolute; inset: 0; font-size: .85em; }\n@media (max-width: 420px) {\n  .ps-settings { padding: 12px; }\n  .ps-setting { gap: 8px; }\n  .ps-setting select { font-size: .9em; }\n}\n@media (prefers-reduced-motion: reduce) {\n  body[data-dsh-prism-skin] [data-composer-card] { transition: none !important; }\n  body[data-dsh-prism-skin] :is([data-composer-card], header[data-window-drag]) button,\n  .ps-settings :is(button, select) { transition: none !important; }\n  .ps-ambient-layer { display: none; }\n}\n\n/* Current DSH 0.2.2-rc.5 data attributes verified in installed frontend output.\n * See workspace docs/DSH-RESEARCH.md for evidence; no hashed classes.\n */\nbody[data-dsh-prism-skin] [data-chat-flow-kind] [data-code-wrap]:has([data-code-block-banner]) {\n  background-color: var(--dsw-alias-bg-layer-1);\n  border-color: var(--dsw-alias-border-l2);\n  border-radius: var(--dsw-radius-lg);\n  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);\n}\nbody[data-dsh-prism-skin] [data-chat-flow-kind] [data-code-block-banner] {\n  background-image: linear-gradient(120deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent), transparent 70%);\n  border-color: var(--dsw-alias-border-l1);\n}\n";
const PRISM_MESSAGES = {"en":{"title":"Prism appearance","scope":"Changes apply immediately in this browser. DSH still controls light/dark mode and font size.","enabled":"Enable Prism","darkPalette":"Dark palette","lightPalette":"Light palette","accent":"Accent","corners":"Corners","motion":"Motion","mascot":"Companions","ambient":"Background ripples","reset":"Restore defaults","obsidian":"Obsidian","warm":"Warm","crystal":"Crystal","alabaster":"Alabaster","follow":"Follow palette","cobalt":"Cobalt","iris":"Iris","amber":"Amber","mono":"Monochrome","sharp":"Sharp","balanced":"Balanced","soft":"Soft","off":"Off","subtle":"Subtle","standard":"Standard","ultra":"Ultra","crab":"Crab and cat","minis":"Mini crabs","quad":"Four companions","quad-minis":"Four companions and mini crabs","saved":"Preferences stay in this browser and changes are saved immediately.","storageIssue":"Browser storage is unavailable or contains invalid data. Changes work for this page; saving may fail until storage is available.","rippleFrequency":"Ripple frequency","low":"Low","medium":"Medium","high":"High","unlimited":"Unlimited","performanceMode":"Effects mode","full":"Full","eco":"Energy saving","performanceHelp":"Full restores the original background glyph waves, horizon glow, composer rim lighting and pointer effects. Energy saving lowers drawing resolution and ambient frame rate; companion interactions and throw physics stay the same. Motion strength remains a separate setting.","motionHelp":"Off freezes companion motion and hides ripples. System reduced motion also takes priority in both modes. Turning companions off removes their stage.","helpTitle":"Companion controls","help":"Click to poke, hold to pet, right-click for a donut, Alt-click for coffee. Drag and release while moving to throw with your release velocity; pause before releasing to place or stack. With a companion focused: Enter/Space pokes, P pets, F feeds a donut, C gives coffee, arrows move/toss/release, S stacks, Escape releases.","credits":"Independent DSH adaptation of Obsidian Prism by RMvdesi. Original pixel art and interactions retained. GPL-3.0-only; see the included notices.","roof":"Prism companion roof","stageError":"Companions could not start. Open Prism in Plugins to turn them off or retry after refreshing.","clawd":"Clawd crab","cat":"Gemini cat","dragon":"GPT dragon","whale":"DeepSeek whale","cowboy":"Cowboy mini crab","shades":"Shades mini crab","wizard":"Wizard mini crab","petHint":"Enter/Space: poke; P: pet; F: donut; C or Alt+Enter: coffee; arrows: move/toss/release; S: stack; Escape: release","miniHint":"Enter/Space: interact; arrows: move/toss/release; S: stack; Escape: release"},"zh":{"title":"Prism 外观","scope":"修改在当前浏览器立即生效。明暗模式和字号仍由 DSH 设置控制。","enabled":"启用 Prism","darkPalette":"深色配色","lightPalette":"浅色配色","accent":"强调色","corners":"圆角","motion":"动效","mascot":"像素伙伴","ambient":"背景涟漪","reset":"恢复默认","obsidian":"Obsidian · 冷黑","warm":"Warm · 暖黑","crystal":"Crystal · 冷白","alabaster":"Alabaster · 米白","follow":"跟随配色","cobalt":"钴蓝","iris":"鸢尾紫","amber":"琥珀","mono":"单色","sharp":"利落","balanced":"均衡","soft":"柔和","off":"关闭","subtle":"轻微","standard":"标准","ultra":"强烈","crab":"螃蟹与猫","minis":"迷你蟹","quad":"四位伙伴","quad-minis":"四位伙伴与迷你蟹","saved":"展示偏好只保存在当前浏览器，修改后立即保存。","storageIssue":"浏览器存储不可用或数据损坏。修改仍在当前页面生效；存储恢复前可能无法保存。","rippleFrequency":"波纹频率","low":"低","medium":"中","high":"高","unlimited":"不限制","performanceMode":"效果模式","full":"完整","eco":"节能","performanceHelp":"完整模式还原主会话背景的原版字形涟漪、地平线辉光、输入框近场彩边与指针效果；节能模式降低绘制分辨率和环境动效帧率，保留输入框细彩边。两种模式均保留宠物互动与松手惯性，动效强度可另外调整。","motionHelp":"关闭动效会冻结宠物动作并隐藏涟漪；两种模式都遵循系统“减少动态效果”。关闭像素伙伴会移除舞台。","helpTitle":"宠物操作","help":"点击轻戳，按住抚摸，右键喂甜甜圈，Alt+点击给咖啡。拖动中松手会按释放方向与速度惯性抛出；停住再松手可放下或叠放。聚焦宠物后：Enter/空格轻戳，P 抚摸，F 喂甜甜圈，C 给咖啡，方向键移动/抛起/放下，S 叠放，Escape 解叠。","credits":"基于 RMvdesi 的 Obsidian Prism 独立适配 DSH，保留原像素图与交互。采用 GPL-3.0-only；归属与许可见随附通知。","roof":"Prism 输入框屋顶伙伴","stageError":"宠物启动失败。可在插件页的 Prism 设置中关闭，或刷新后重试。","clawd":"Clawd 螃蟹","cat":"Gemini 猫","dragon":"GPT 龙","whale":"DeepSeek 鲸鱼","cowboy":"牛仔迷你蟹","shades":"墨镜迷你蟹","wizard":"巫师迷你蟹","petHint":"Enter/空格：轻戳；P：抚摸；F：甜甜圈；C 或 Alt+Enter：咖啡；方向键：移动/抛起/放下；S：叠放；Escape：解叠","miniHint":"Enter/空格：互动；方向键：移动/抛起/放下；S：叠放；Escape：解叠"}};

return {
  inject: ['slots', 'theme', 'locale'],
  apply(ctx) {
    ctx.effect(() => {
      const store = createPrismStore(window);
      const ns = `${PRISM_SOURCE}.appearance`;
      const removeLocales = Object.entries(PRISM_MESSAGES).map(([lang, dict]) => ctx.locale.register(ns, lang, dict));
      const t = ctx.locale.bind(ns);
      const subscribeLocale = fn => ctx.locale.subscribe(fn);
      const getLocale = () => ctx.locale.getSnapshot();
      const subscribeTheme = fn => ctx.on('theme/change', fn);
      const getTheme = () => ctx.theme.getTheme();
      function useText() { React.useSyncExternalStore(subscribeLocale, getLocale); return t; }
      function usePrefs() { return React.useSyncExternalStore(store.subscribe, store.getSnapshot); }

      function Appearance({ view }) {
        const text = useText();
        const { prefs, storageIssue } = usePrefs();
        if (view === 'summary') return text('title');
        const select = (key, values) => h('label', { className: 'ps-setting', key },
          h('span', null, text(key)),
          h('select', { value: prefs[key], onChange: e => store.update({ [key]: e.target.value }) },
            values.map(value => h('option', { key: value, value }, text(value)))));
        const toggle = key => h('label', { className: 'ps-setting', key },
          h('span', null, text(key)), h('input', { type: 'checkbox', checked: prefs[key], onChange: e => store.update({ [key]: e.target.checked }) }));
        return h('section', { className: 'ps-settings', 'aria-label': text('title') },
          h('h3', null, text('title')), h('p', { className: 'ps-muted' }, text('scope')),
          toggle('enabled'),
          h('fieldset', { disabled: !prefs.enabled, className: 'ps-fields' },
            select('performanceMode', ['full', 'eco']),
            select('darkPalette', ['obsidian', 'warm']), select('lightPalette', ['crystal', 'alabaster']),
            select('accent', ['follow', 'cobalt', 'iris', 'amber', 'mono']), select('corners', ['sharp', 'balanced', 'soft']),
            select('motion', ['off', 'subtle', 'standard', 'ultra']), select('mascot', ['off', 'crab', 'minis', 'quad', 'quad-minis']),
            toggle('ambient'), select('rippleFrequency', ['low', 'medium', 'high', 'unlimited'])),
          h('p', { className: 'ps-muted' }, text('performanceHelp')),
          h('p', { className: 'ps-muted' }, text('motionHelp')),
          h('button', { type: 'button', onClick: () => store.reset() }, text('reset')),
          h('p', { role: 'status', className: storageIssue ? 'ps-storage-error' : 'ps-muted' }, text(storageIssue ? 'storageIssue' : 'saved')),
          h('details', null, h('summary', null, text('helpTitle')), h('p', null, text('help'))),
          h('p', { className: 'ps-muted' }, text('credits')));
      }

      function MascotHost({ prefs }) {
        const hostRef = React.useRef(null);
        const stageRef = React.useRef(null);
        const [failed, setFailed] = React.useState(false);
        const text = useText();
        const theme = React.useSyncExternalStore(subscribeTheme, getTheme);
        React.useLayoutEffect(() => {
          const host = hostRef.current;
          const rig = createMascotRig(window);
          try {
            stageRef.current = rig.mountDualMascotStage(host, { rootElement: host, mascot: prefs.mascot, camp: 'deepseek', mode: prefs.performanceMode });
            if (!stageRef.current) setFailed(true);
          } catch (error) { console.error('Prism companions failed to mount', error); setFailed(true); }
          const visibility = typeof window.IntersectionObserver === 'function' ? new window.IntersectionObserver(entries => {
            const visible = entries.some(entry => entry.isIntersecting);
            host.inert = !visible;
            stageRef.current?.park(!visible);
          }) : null;
          visibility?.observe(host);
          return () => { visibility?.disconnect(); stageRef.current?.dispose(); stageRef.current = null; rig.dispose(host); };
        }, []);
        React.useLayoutEffect(() => {
          const host = hostRef.current;
          host.setAttribute('data-ag-cs-theme', theme.active.colorScheme);
          host.setAttribute('data-ag-cs-palette', prefs.darkPalette);
          host.setAttribute('data-ag-cs-light-preset', prefs.lightPalette);
          host.setAttribute('data-ag-cs-accent', prefs.accent);
          host.setAttribute('data-ag-cs-motion', prefs.motion);
          stageRef.current?.setState({ mascot: prefs.mascot, mode: prefs.performanceMode });
          // The rig owns these nodes; localized hints stay inside our exclusive host.
          for (const el of host.querySelectorAll('[data-mascot-id], [data-mini-crab]')) {
            const mini = el.hasAttribute('data-mini-crab');
            const id = el.getAttribute(mini ? 'data-mini-crab' : 'data-mascot-id');
            const hint = text(mini ? 'miniHint' : 'petHint');
            el.setAttribute('aria-label', `${text(id)}. ${hint}`);
            el.setAttribute('title', hint);
          }
        }, [prefs, theme, text, ctx.locale.getSnapshot().revision]);
        return h(React.Fragment, null,
          h('div', { ref: hostRef, className: 'ps-mascot-stage', 'data-dsh-prism-owned': 'mascot' }),
          failed && h('p', { role: 'status', className: 'ps-roof-error' }, text('stageError')));
      }
      function Ambient({ tier, mode, rippleFrequency, accent, darkPalette, lightPalette, surfaceRef }) {
        const canvasRef = React.useRef(null);
        const glowRef = React.useRef(null);
        const theme = React.useSyncExternalStore(subscribeTheme, getTheme);
        const scheme = theme.active.colorScheme;
        React.useEffect(() => {
          const layer = mountPrismAmbient(canvasRef.current, { tier, mode, rippleFrequency, glowCanvas: glowRef.current, accent, darkPalette, lightPalette,
            getExcludedRects: () => Array.from(surfaceRef.current?.querySelectorAll('[data-composer-card]') || [], card => card.getBoundingClientRect()) });
          return () => layer.dispose();
        }, [tier, mode, rippleFrequency, accent, darkPalette, lightPalette, scheme, surfaceRef]);
        return h('div', { className: 'ps-ambient-layer', 'data-prism-mode': mode, 'aria-hidden': 'true' },
          h('canvas', { ref: glowRef, className: 'ps-glow' }),
          h('canvas', { ref: canvasRef, className: 'ps-ambient' }));
      }
      function ComposerRim({ prefs, bounds }) {
        const canvasRef = React.useRef(null);
        const theme = React.useSyncExternalStore(subscribeTheme, getTheme);
        const scheme = theme.active.colorScheme;
        React.useEffect(() => {
          if (!canvasRef.current) return;
          const rim = mountPrismRim(canvasRef.current, { mode: prefs.performanceMode, tier: prefs.motion,
            getState: () => ({ isDark: scheme === 'dark', accentTone: prefs.accent, darkPalette: prefs.darkPalette,
              lightPalette: prefs.lightPalette, cornerRadius: Number.parseFloat(bounds.radius) || 0 }) });
          return () => rim.dispose();
        }, [prefs.performanceMode, prefs.motion, prefs.accent, prefs.darkPalette, prefs.lightPalette, scheme, bounds.radius]);
        return h('div', { className: 'ps-composer-rim', 'data-prism-accent': prefs.accent, 'aria-hidden': 'true',
          style: { left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height, borderRadius: bounds.radius } },
          prefs.performanceMode === 'full' && prefs.motion !== 'off' && h('canvas', { ref: canvasRef, className: 'ps-rim' }));
      }
      function PrismScene({ children }) {
        const { prefs } = usePrefs();
        const text = useText();
        const surfaceRef = React.useRef(null);
        const [bounds, setBounds] = React.useState(null);
        React.useLayoutEffect(() => {
          if (!prefs.enabled) { setBounds(null); return; }
          const observer = observePrismComposer(surfaceRef.current, setBounds);
          return () => observer.dispose();
        }, [prefs.enabled, prefs.corners]);
        // The official frame owns both the scroll body and composer in every phase.
        // Keep children in the same foreground wrapper even when Prism is disabled.
        return h('div', { ref: surfaceRef, className: 'ps-conversation-surface' },
          prefs.enabled && prefs.ambient && prefs.motion !== 'off' && h(Ambient, { key: prefs.performanceMode,
            tier: prefs.motion, mode: prefs.performanceMode, rippleFrequency: prefs.rippleFrequency, accent: prefs.accent, darkPalette: prefs.darkPalette,
            lightPalette: prefs.lightPalette, surfaceRef }),
          h('div', { className: 'ps-surface-content' }, children),
          prefs.enabled && bounds && h(ComposerRim, { prefs, bounds }),
          prefs.enabled && bounds && prefs.mascot !== 'off' && h('section', { className: 'ps-pet-roof', 'aria-label': text('roof'),
            style: { left: bounds.left, top: bounds.top - 75, width: bounds.width } }, h(MascotHost, { prefs })));
      }
      function PrismPetClearance() {
        const { prefs } = usePrefs();
        return prefs.enabled && prefs.mascot !== 'off' ? h('div', { className: 'ps-pet-clearance', 'aria-hidden': 'true' }) : null;
      }

      const body = document.body;
      const flags = ['data-dsh-prism-skin', 'data-dsh-prism-motion', 'data-dsh-prism-mode'];
      const previous = flags.map(name => body.getAttribute(name));
      const style = document.createElement('style');
      style.setAttribute('data-dsh-prism-owned', 'skin');
      style.textContent = SKIN_STYLE;
      document.head.appendChild(style);
      let restoreTokens = () => {};
      let effects = { dispose() {} };
      let signature;
      function applyAppearance() {
        const prefs = store.getSnapshot().prefs;
        const next = JSON.stringify([prefs.enabled, prefs.darkPalette, prefs.lightPalette, prefs.accent, prefs.corners, prefs.motion, prefs.performanceMode]);
        if (signature === next) return;
        signature = next;
        effects.dispose();
        restoreTokens();
        restoreTokens = () => {};
        if (prefs.enabled) {
          body.setAttribute(flags[0], 'enabled');
          body.setAttribute(flags[1], prefs.motion);
          body.setAttribute(flags[2], prefs.performanceMode);
          restoreTokens = ctx.theme.overrideTokens(PRISM_SOURCE, prismTokens(prefs));
          effects = createPrismEffects(window, document, { tier: prefs.motion, mode: prefs.performanceMode });
        } else { flags.forEach(name => body.removeAttribute(name)); }
      }
      applyAppearance();
      const unsubscribe = store.subscribe(applyAppearance);
      const removeScene = ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
        name: 'conversation.hero.frame', id: 'dsh-prism-scene',
      }, PrismScene));
      const removeRoof = ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
        name: 'conversation.input.dock', id: 'dsh-prism-companions', order: 30,
      }, PrismPetClearance));
      const removeSettings = ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
        name: 'plugins.bundle.config', key: PRISM_SOURCE,
      }, Appearance));
      return () => {
        removeSettings(); removeRoof(); removeScene(); unsubscribe(); store.dispose();
        effects.dispose(); restoreTokens(); style.remove();
        removeLocales.forEach(dispose => dispose());
        flags.forEach((name, index) => {
          if (previous[index] === null) body.removeAttribute(name);
          else body.setAttribute(name, previous[index]);
        });
      };
    });
  },
};

  },
});
