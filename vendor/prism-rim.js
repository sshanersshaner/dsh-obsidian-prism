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
