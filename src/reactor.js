// the same reactor the game shows while loading, so moving from the launcher to the game feels like one thing
// (this is the launcher's reactor.js)
export const Reactor = (() => {
  const canvas = document.getElementById("sky"), g = canvas.getContext("2d");
  const BLUE = "47,123,255", SKY = "100,168,255", TAU = Math.PI * 2;
  const R = { heat: 0, progress: -1, x: .7, y: .5, size: 1, dim: 1, calm: false, asleep: false };
  const cur = { heat: 0, progress: 0, ring: 0, x: .7, y: .5, size: .5, dim: 0, mx: 0, my: 0 };
  let W = 0, H = 0, mx = 0, my = 0, last = 0, t = 0, pulse = 0, queued = false;
  const dust = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, p: Math.random() * TAU }));

  function fit() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * d; canvas.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    wake();
  }
  function glow(x, y, r, rgb, a) {
    const s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, `rgba(${rgb},${a})`); s.addColorStop(.4, `rgba(${rgb},${a * .35})`); s.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = s; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  // an ellipse arc that fades from one strength to another along its length
  function arc(r, squash, tilt, from, sweep, width, rgb, a0, a1) {
    const n = a0 === a1 ? 1 : Math.max(6, Math.ceil(Math.abs(sweep) * 14));
    g.lineWidth = width;
    for (let i = 0; i < n; i++) {
      g.strokeStyle = `rgba(${rgb},${a0 + (a1 - a0) * (i + 1) / n})`;
      g.beginPath();
      g.ellipse(0, 0, r, r * squash, tilt, from + sweep * i / n, from + sweep * Math.min(n, i + 1.1) / n, sweep < 0);
      g.stroke();
    }
  }
  function ease(k, to, rate, dt) { cur[k] += (to - cur[k]) * (1 - Math.exp(-rate * dt)); }

  function draw(now) {
    queued = false;
    if (R.asleep || document.hidden) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    t += dt * (R.calm ? .15 : 1 + cur.heat * .9);
    ease("heat", R.heat, 4, dt); ease("ring", R.progress >= 0 ? 1 : 0, 6, dt); ease("progress", Math.max(0, R.progress), 7, dt);
    ease("x", R.x, 4.5, dt); ease("y", R.y, 4.5, dt); ease("size", R.size, 4, dt); ease("dim", R.dim, 5, dt);
    ease("mx", R.calm ? 0 : mx, 4, dt); ease("my", R.calm ? 0 : my, 4, dt);
    pulse *= Math.exp(-3 * dt);

    g.fillStyle = "#0a0b0f"; g.fillRect(0, 0, W, H);
    const cx = cur.x * W - cur.mx * 16, cy = cur.y * H - cur.my * 12, r = Math.min(W, H) * .25 * cur.size;
    glow(cx, cy, Math.max(W, H) * .62, "24,52,112", .55 * cur.dim + .12);
    g.strokeStyle = `rgba(${SKY},.045)`; g.lineWidth = 1; g.beginPath();
    for (let x = (t * 6 + cur.mx * 6) % 56 - 56; x < W + 56; x += 56) { g.moveTo(x, 0); g.lineTo(x, H); }
    for (let y = (t * 3 + cur.my * 6) % 56 - 56; y < H + 56; y += 56) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
    for (const p of dust) {
      const x = ((p.x + t * .006 * p.z) % 1) * (W + 40) - 20 - cur.mx * 26 * p.z;
      const y = (((p.y - t * .012 * p.z) % 1 + 1) % 1) * (H + 40) - 20 - cur.my * 26 * p.z;
      g.fillStyle = `rgba(${SKY},${p.z * (.18 + .4 * (.5 + .5 * Math.sin(t * 1.1 + p.p)))})`;
      g.beginPath(); g.arc(x, y, .6 + p.z * 1.2, 0, TAU); g.fill();
    }

    g.save(); g.translate(cx, cy); g.globalAlpha = Math.max(0, Math.min(1, cur.dim));
    const h = cur.heat + pulse;
    glow(0, 0, r * 1.9, BLUE, .16 + .16 * h);
    for (let i = 0; i < 72; i++) {
      const a = TAU * i / 72 + t * .05, w = .5 + .5 * Math.sin(t * 1.5 + i * .5), big = i % 6 === 0;
      const r1 = r * 1.13, r2 = r1 + r * (big ? .09 : .045) * (.6 + .4 * w + h * .5);
      g.strokeStyle = `rgba(${big ? SKY : BLUE},${(.25 + .45 * w) * (1 - cur.ring * .55)})`; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); g.stroke();
    }
    g.lineWidth = 1; g.strokeStyle = "#2c2d33"; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
    arc(r, 1, 0, t * .6, TAU * .3, 2.6, SKY, 0, 1);
    arc(r, 1, 0, t * .6 + 3.4, TAU * .18, 2.6, BLUE, 0, 1);
    arc(r * .86, 1, 0, -t * .9, -TAU * .22, 1.8, SKY, 0, .8);
    for (let i = 0; i < 3; i++) {
      const tilt = Math.PI / 3 * i + t * .08, rr = r * .74, head = t * (1.6 + i * .35) + i * 2.1;
      arc(rr, .36, tilt, 0, TAU, 1, BLUE, .4, .4);
      arc(rr, .36, tilt, head - 1.3, 1.3, 2.2, SKY, 0, 1);
      const ex = Math.cos(head) * rr, ey = Math.sin(head) * rr * .36;
      const x = ex * Math.cos(tilt) - ey * Math.sin(tilt), y = ex * Math.sin(tilt) + ey * Math.cos(tilt);
      glow(x, y, r * .15, SKY, .9); glow(x, y, r * .05, "255,255,255", 1);
    }
    const b = .5 + .5 * Math.sin(t * 2.2);
    glow(0, 0, r * (.5 + .05 * b + .2 * h), BLUE, .95);
    glow(0, 0, r * (.28 + .03 * b + .1 * h), SKY, 1);
    glow(0, 0, r * (.16 + .02 * b + .04 * h), "255,255,255", 1);
    if (cur.ring > .01) {
      const rr = r * 1.32;
      g.lineWidth = 3; g.strokeStyle = `rgba(44,45,51,${cur.ring})`; g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.stroke();
      if (cur.progress > .002) {
        const end = -Math.PI / 2 + TAU * Math.min(1, cur.progress);
        g.lineWidth = 4; g.strokeStyle = `rgba(${SKY},${cur.ring})`; g.beginPath(); g.arc(0, 0, rr, -Math.PI / 2, end); g.stroke();
        glow(Math.cos(end) * rr, Math.sin(end) * rr, r * .14, SKY, cur.ring);
      }
    }
    g.restore();
    wake();
  }
  function wake() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  addEventListener("resize", fit);
  addEventListener("pointermove", e => { if (e.pointerType === "touch") return; mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; });
  document.addEventListener("visibilitychange", wake);
  fit();
  R.wake = wake;
  R.pulse = n => { pulse = Math.max(pulse, n); };
  return R;
})();
