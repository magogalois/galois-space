/* Custom animated widgets usable from chapter Markdown as <TagName .../>.
 * dil.js renders any tag registered on window.DILComponents. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const reg = (window.DILComponents = window.DILComponents || {});
  const EN = () => window.I18N && window.I18N.lang === "en";
  const L = (ko, en) => (EN() ? en : ko);

  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  }
  function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ---------- complex helpers ---------- */
  const C = (re, im = 0) => ({ re, im });
  const add = (a, b) => C(a.re + b.re, a.im + b.im);
  const sub = (a, b) => C(a.re - b.re, a.im - b.im);
  const mul = (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  const twiddle = (p, N) => C(Math.cos(-2 * Math.PI * p / N), Math.sin(-2 * Math.PI * p / N));
  function fmt(z) {
    const r = (v) => { const s = (Math.abs(v) < 5e-3 ? 0 : v).toFixed(2).replace(/\.?0+$/, ""); return s === "-0" ? "0" : s; };
    const re = r(z.re), im = r(z.im);
    if (im === "0") return re.replace("-", "−");
    const imAbs = im.replace("-", ""), sign = im.startsWith("-") ? "−" : "+";
    const imTxt = (imAbs === "1" ? "" : imAbs) + "j";
    return re === "0" ? (sign === "−" ? "−" : "") + imTxt : `${re.replace("-", "−")}${sign}${imTxt}`;
  }
  const W_LABEL = { 0: "1", 1: "(1−j)/√2", 2: "−j", 3: "−(1+j)/√2" };

  /* ---------- MFCC / Fbank pipeline, computed on a synthetic speech frame ---------- */
  reg.MFCCPipeline = function () {
    const SR = 16000, FL = 400, NFFT = 512, NMEL = 40, NCEP = 13;
    // synthetic utterance: silence – voiced vowel (f0 ≈ 140 Hz, formants) – silence
    const DUR = 0.6, N = Math.round(SR * DUR);
    let seed = 3; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
    const x = new Float32Array(N);
    for (let n = 0; n < N; n++) {
      const t = n / SR, env = t > 0.1 && t < 0.48 ? Math.sin(Math.PI * (t - 0.1) / 0.38) ** 0.6 : 0;
      const f0 = 140 + 15 * Math.sin(t * 9);
      let v = 0;
      for (let k = 1; k * f0 < 7000; k++) {
        const fk = k * f0, form = [700, 1220, 2600, 3500].reduce((s, F, i) => s + [1, .7, .3, .15][i] / (1 + ((fk - F) / [110, 140, 200, 260][i]) ** 2), 0.03);
        v += (form / k) * Math.sin(2 * Math.PI * fk * t + k * k * 0.7);   // 1/k glottal tilt × formant resonances
      }
      x[n] = 0.35 * env * v + 0.004 * rnd();
    }
    const start = Math.round(0.25 * SR);
    const frame = Array.from(x.slice(start, start + FL));
    const pre = frame.map((v, n) => v - 0.97 * (n ? frame[n - 1] : x[start - 1]));
    const ham = Array.from({ length: FL }, (_, n) => 0.54 - 0.46 * Math.cos(2 * Math.PI * n / (FL - 1)));
    const win = pre.map((v, n) => v * ham[n]);
    const pow = [];
    for (let k = 0; k <= NFFT / 2; k++) {
      let re = 0, im = 0;
      for (let n = 0; n < FL; n++) { const a = -2 * Math.PI * k * n / NFFT; re += win[n] * Math.cos(a); im += win[n] * Math.sin(a); }
      pow.push((re * re + im * im) / NFFT);
    }
    const mel = (f) => 2595 * Math.log10(1 + f / 700), imel = (m) => 700 * (10 ** (m / 2595) - 1);
    const edges = Array.from({ length: NMEL + 2 }, (_, i) => imel((i / (NMEL + 1)) * mel(SR / 2)) / (SR / 2) * (NFFT / 2));
    const filt = (i, k) => { const [a, b, c] = [edges[i], edges[i + 1], edges[i + 2]]; return k < a || k > c ? 0 : k <= b ? (k - a) / (b - a || 1) : (c - k) / (c - b || 1); };
    const melE = Array.from({ length: NMEL }, (_, i) => pow.reduce((s, p, k) => s + filt(i, k) * p, 0) + 1e-10);
    const logMel = melE.map((e) => Math.log(e));
    const mfcc = Array.from({ length: NCEP }, (_, q) => logMel.reduce((s, v, m) => s + v * Math.cos(Math.PI * q * (m + 0.5) / NMEL), 0) * Math.sqrt((q ? 2 : 1) / NMEL));

    /* mini plots */
    const W = 240, H = 110;
    function plot(drawFn) { const s = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "mp-svg" }); drawFn((t, a) => svgEl(t, a, s)); return s; }
    const line = (vals, put, opts = {}) => {
      const lo = opts.lo ?? Math.min(...vals), hi = opts.hi ?? Math.max(...vals), pad = 8;
      const d = vals.map((v, i) => `${i ? "L" : "M"}${(pad + (i / (vals.length - 1)) * (W - 2 * pad)).toFixed(1)} ${(H - pad - ((v - lo) / (hi - lo || 1)) * (H - 2 * pad)).toFixed(1)}`).join("");
      put("path", { d, fill: "none", stroke: opts.c || "#3b82c4", "stroke-width": opts.w || 1.3 });
    };
    const bars = (vals, put, c, signed) => {
      const pad = 8, bw = (W - 2 * pad) / vals.length, hi = Math.max(...vals.map(Math.abs)), lo = signed ? -hi : Math.min(...vals);
      const Y = (v) => H - pad - ((v - lo) / (hi - lo || 1)) * (H - 2 * pad), y0 = signed ? Y(0) : H - pad;
      if (signed) put("line", { x1: pad, x2: W - pad, y1: y0, y2: y0, stroke: "currentColor", "stroke-opacity": .3 });
      vals.forEach((v, i) => { const y = Y(v); put("rect", { x: pad + i * bw + bw * .12, y: Math.min(y, y0), width: bw * .76, height: Math.max(1, Math.abs(y0 - y)), fill: c, rx: 1 }); });
    };
    const ds = (arr, step) => arr.filter((_, i) => i % step === 0);

    const STEPS = [
      { id: "a", t: L("(a) 음성 구간 · 프레임", "(a) Speech · frame"), s: L("25 ms 창(주황)으로 잘라냅니다", "Cut a 25 ms window (orange)"),
        p: () => plot((put) => { line(ds(Array.from(x), 20), put, { c: "currentColor", w: .9 }); const fx = 8 + (start / N) * (W - 16), fw = (FL / N) * (W - 16); put("rect", { x: fx - 2, y: 6, width: fw + 4, height: H - 12, fill: "#f26d0f", "fill-opacity": .2, stroke: "#f26d0f" }); }) },
      { id: "b", t: "(b) Pre-emphasis", s: "y[n] = x[n] − 0.97·x[n−1]", p: () => plot((put) => line(pre, put)) },
      { id: "c", t: L("(c) Hamming 윈도우", "(c) Hamming window"), s: L("양 끝을 부드럽게 0으로", "taper both ends to 0"),
        p: () => plot((put) => { const m = Math.max(...win.map(Math.abs)); line(ham.map((v) => v * m), put, { c: "#f26d0f", lo: -m, hi: m }); line(ham.map((v) => -v * m), put, { c: "#f26d0f", lo: -m, hi: m }); line(win, put, { lo: -m, hi: m }); }) },
      { id: "d", t: "(d) FFT", s: L("파워 스펙트럼 (dB), 0~8 kHz", "power spectrum (dB), 0–8 kHz"), p: () => plot((put) => line(pow.map((p) => 10 * Math.log10(p + 1e-10)), put, { lo: Math.max(...pow.map((p) => 10 * Math.log10(p + 1e-10))) - 70 })) },
      { id: "e", t: "(e) Mel filter bank", s: L(`Mel 필터 ${NMEL}개의 에너지`, `energies of ${NMEL} Mel filters`), p: () => plot((put) => bars(melE, put, "#7c8aa0")) },
      { id: "f", t: "(f) Log", s: L("log-Mel = Fbank 특징", "log-Mel = Fbank feature"), badge: L("Fbank80 · 최신 모델의 입력", "Fbank80 · input to modern models"), p: () => plot((put) => bars(logMel.map((v) => v - Math.min(...logMel) + 0.3), put, "#f26d0f")) },
      { id: "g", t: "(g) DCT", s: L(`MFCC ${NCEP}개 계수`, `${NCEP} MFCC coefficients`), badge: L("MFCC · GMM-HMM 시대", "MFCC · GMM-HMM era"), p: () => plot((put) => bars(mfcc.slice(1), put, "#9aa3ad", true)) },
    ];

    const root = h("div", "mp");
    const grid = h("div", "mp-grid");
    const cards = STEPS.map((st, i) => {
      if (i) grid.appendChild(h("div", "mp-arrow", "→"));
      const c = h("div", "mp-card mp-" + st.id);
      if (st.badge) c.appendChild(h("div", "mp-badge", st.badge));
      c.appendChild(h("div", "mp-t", st.t));
      c.appendChild(st.p());
      c.appendChild(h("div", "mp-s", st.s));
      grid.appendChild(c);
      return c;
    });
    root.appendChild(grid);
    const cap = h("div", "fs-cap");
    cap.innerHTML = L("합성한 모음 소리의 한 프레임(25 ms)을 실제로 계산한 결과입니다. <b>(f) Log까지 계산한 80차원 log-Mel(Fbank80)</b>이 Conformer·Whisper 같은 최신 모델의 입력이고, 여기에 <b>(g) DCT</b>를 더해 앞쪽 13개 계수만 남긴 것이 전통적인 MFCC입니다. (그림에서는 보기 쉽게 Mel 필터를 40개로 줄였습니다.)",
      "These are actual computations on one 25 ms frame of a synthetic vowel. The <b>80-dim log-Mel computed up to (f) Log (Fbank80)</b> is the input to modern models such as Conformer and Whisper; adding <b>(g) DCT</b> and keeping only the first 13 coefficients gives the traditional MFCC. (The figure uses 40 Mel filters for readability.)");
    root.appendChild(cap);
    // a slow highlight walks through the steps
    let k = 0, raf = 0, acc = 0, last = 0, visible = true;
    function loop(now) {
      if (!root.isConnected && last) return;
      acc += last ? now - last : 0; last = now;
      if (acc > 1400) { acc = 0; k = (k + 1) % STEPS.length; cards.forEach((c, i) => c.classList.toggle("on", i === k)); }
      if (visible) raf = requestAnimationFrame(loop); else last = 0;
    }
    cards[0].classList.add("on");
    if (window.IntersectionObserver) new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) { last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } }).observe(root);
    raf = requestAnimationFrame(loop);
    return root;
  };

  /* ---------- Mel filter bank: N triangular filters on a mel-spaced grid ---------- */
  reg.MelFilterbank = function () {
    const SR = 16000, FMAX = SR / 2;
    const mel = (f) => 2595 * Math.log10(1 + f / 700), imel = (m) => 700 * (10 ** (m / 2595) - 1);
    let n = 80;
    const root = h("div", "sw");
    const svg = svgEl("svg", { viewBox: "0 0 760 262", class: "sw-svg" }); root.appendChild(svg);
    const g = svgEl("g", {}, svg);
    const info = h("div", "fs-cap"); root.appendChild(info);
    const row = h("div", "f3-row"); const lab = h("label", "fw-flabel");
    const sl = h("input"); Object.assign(sl, { type: "range", min: 8, max: 128, step: 1 }); sl.value = n;
    sl.addEventListener("input", (e) => { n = +e.target.value; draw(); });
    const chip = (v) => { const b = h("button", "fftb-btn", String(v)); b.addEventListener("click", () => { n = v; sl.value = v; draw(); }); return b; };
    row.append(lab, sl, chip(40), chip(80), chip(128)); root.appendChild(row);
    const put = (tag, a) => svgEl(tag, a, g);
    const txt = (x, y, s, anchor = "middle", cls = "f3-lbl") => { const t = put("text", { x, y, class: cls, "text-anchor": anchor }); t.textContent = s; };
    function draw() {
      g.textContent = "";
      const X = (f) => 30 + (f / FMAX) * 710, Y0 = 210, H = 150;
      const pts = Array.from({ length: n + 2 }, (_, i) => imel((i / (n + 1)) * mel(FMAX)));
      for (let i = 1; i <= n; i++) {
        const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
        put("path", { d: `M${X(a)} ${Y0} L${X(b)} ${Y0 - H} L${X(c)} ${Y0}`, fill: i % 2 ? "#f26d0f" : "#3b82c4", "fill-opacity": .1, stroke: i % 2 ? "#f26d0f" : "#3b82c4", "stroke-width": n > 90 ? .8 : 1.2 });
      }
      put("path", { d: `M30 ${Y0} H740`, class: "f3-axis strong" });
      for (let k = 0; k <= 8; k++) { put("line", { x1: X(k * 1000), y1: Y0, x2: X(k * 1000), y2: Y0 + 5, class: "f3-axis strong" }); txt(X(k * 1000), Y0 + 20, `${k}k`); }
      txt(740, Y0 + 40, "Hz", "end");
      const below1k = pts.slice(1, n + 1).filter((f) => f < 1000).length, above4k = pts.slice(1, n + 1).filter((f) => f >= 4000).length;
      put("rect", { x: X(0), y: 30, width: X(1000) - X(0), height: 18, fill: "#2f9e7a", "fill-opacity": .15 });
      txt(X(500), 43, L(`필터 ${below1k}개`, `${below1k} filters`));
      put("rect", { x: X(4000), y: 30, width: X(8000) - X(4000), height: 18, fill: "#e5484d", "fill-opacity": .1 });
      txt(X(6000), 43, L(`필터 ${above4k}개`, `${above4k} filters`));
      txt(30, 18, "0 ~ 1 kHz", "start", "f3-lbl dim");
      txt(740, 18, L("4 ~ 8 kHz", "4–8 kHz"), "end", "f3-lbl dim");
      lab.innerHTML = L(`Mel 필터 수 <b>${n}개</b>`, `Mel filters <b>${n}</b>`);
      info.innerHTML = L(`삼각형 하나가 Mel 필터 하나입니다. 필터는 Mel 척도에서 같은 간격으로 놓이기 때문에 <b>저주파에는 촘촘하게, 고주파에는 넓게</b> 퍼집니다. 지금 0~1 kHz에는 ${below1k}개, 4~8 kHz에는 ${above4k}개가 있습니다. 사람의 귀가 낮은 소리의 차이에 더 민감한 것과 같은 원리입니다. 각 프레임의 파워 스펙트럼에 이 필터들을 곱해 더하고 log를 취한 ${n}개 숫자가 그 프레임의 Fbank${n} 특징입니다.`,
        `Each triangle is one Mel filter. The filters are evenly spaced on the Mel scale, so they are <b>dense at low frequencies and wide at high frequencies</b>: right now ${below1k} sit in 0–1 kHz and ${above4k} in 4–8 kHz — just as our ears are more sensitive to differences between low sounds. Multiplying each frame's power spectrum by these filters, summing, and taking the log gives the ${n} numbers that form that frame's Fbank${n} feature.`);
    }
    draw();
    return root;
  };

  /* ---------- SpecAugment: frequency and time masks on a log-Mel spectrogram ---------- */
  reg.SpecAugment = function () {
    const NM = 40, NT = 120;                           // displayed mel rows × frames
    let seed = 7, useF = true, useT = true;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // synthetic speech log-Mel: harmonics shaped by moving formants, a fricative, and pauses
    const mel = (f) => 2595 * Math.log10(1 + f / 700), MMAX = mel(8000);
    const rowHz = (m) => 700 * (10 ** (((m + 0.5) / NM) * MMAX / 2595) - 1);
    const seg = (t) => (t < 8 || (t > 50 && t < 58) || t > 112) ? "sil" : (t >= 74 && t < 86) ? "fric" : "voiced";
    const spec = [];
    for (let t = 0; t < NT; t++) {
      const col = [], kind = seg(t);
      const f0 = 120 + 30 * Math.sin(t / 15);
      const F = [550 + 250 * Math.sin(t / 11), 1500 + 500 * Math.sin(t / 8 + 1), 2600 + 200 * Math.sin(t / 6)];
      for (let m = 0; m < NM; m++) {
        const hz = rowHz(m), bw = rowHz(m + 0.5) - rowHz(m - 0.5);
        let e = 1e-4 * (1 + 0.6 * Math.sin(m * 12.9898 + t * 78.233) ** 2);        // background noise
        if (kind === "voiced") {
          const env = F.reduce((a, fc, i) => a + [1, .5, .25][i] * Math.exp(-((hz - fc) ** 2) / (2 * (110 + 60 * i) ** 2)), 0) + 0.006;
          const d = Math.abs(hz - Math.round(hz / f0) * f0);                      // distance to the nearest harmonic
          const harm = Math.exp(-(d * d) / (2 * (0.3 * bw + 12) ** 2));          // comb shows only in narrow low bins
          e += env * (0.08 + 0.92 * harm) * Math.exp(-hz / 2500);
        } else if (kind === "fric") {
          e += 0.35 * Math.exp(-((hz - 5500) ** 2) / (2 * 1500 ** 2)) * (0.7 + 0.3 * Math.sin(m * 3.1 + t) ** 2);
        }
        col.push(Math.max(0, Math.min(1, (Math.log10(e) + 4.2) / 4.2)));
      }
      spec.push(col);
    }
    let masks = { f: [], t: [] };
    const reroll = () => {
      masks = { f: [], t: [] };
      for (let i = 0; i < 2; i++) { const w = 2 + Math.floor(rnd() * 6), s = Math.floor(rnd() * (NM - w)); masks.f.push([s, w]); }
      for (let i = 0; i < 2; i++) { const w = 6 + Math.floor(rnd() * 14), s = Math.floor(rnd() * (NT - w)); masks.t.push([s, w]); }
    };
    reroll();
    const root = h("div", "sw");
    const svg = svgEl("svg", { viewBox: "0 0 760 260", class: "sw-svg" }); root.appendChild(svg);
    const g = svgEl("g", {}, svg);
    const info = h("div", "fs-cap"); root.appendChild(info);
    const row = h("div", "f3-row");
    const tf = h("button", "fs-pill f3-view", L("주파수 마스크", "Frequency mask"));
    const tt = h("button", "fs-pill f3-view", L("시간 마스크", "Time mask"));
    const rr = h("button", "fftb-btn", L("🎲 다시 뽑기", "🎲 Re-roll"));
    tf.addEventListener("click", () => { useF = !useF; draw(); }); tt.addEventListener("click", () => { useT = !useT; draw(); }); rr.addEventListener("click", () => { reroll(); draw(); });
    row.append(tf, tt, h("span", "fftb-sp"), rr); root.appendChild(row);
    const color = (v) => { const c = [[13, 8, 135], [126, 3, 168], [204, 71, 120], [248, 149, 64], [240, 249, 33]]; const x = v * 4, i = Math.min(3, Math.floor(x)), f = x - i; return `rgb(${c[i].map((a, k) => Math.round(a + (c[i + 1][k] - a) * f)).join(",")})`; };
    function draw() {
      g.textContent = "";
      const CW = 690 / NT, CH = 200 / NM, X0 = 50, Y0 = 20;
      const masked = (t, m) => (useF && masks.f.some(([s, w]) => m >= s && m < s + w)) || (useT && masks.t.some(([s, w]) => t >= s && t < s + w));
      for (let t = 0; t < NT; t++) for (let m = 0; m < NM; m++) {
        svgEl("rect", { x: (X0 + t * CW).toFixed(1), y: (Y0 + (NM - 1 - m) * CH).toFixed(1), width: (CW + .4).toFixed(1), height: (CH + .4).toFixed(1), fill: masked(t, m) ? "#2b2b33" : color(spec[t][m]) }, g);
      }
      const lbl = (x, y, s, a = "middle", extra = {}) => { const e = svgEl("text", { x, y, class: "f3-lbl", "text-anchor": a, ...extra }, g); e.textContent = s; };
      lbl(X0 - 8, Y0 + 8, "80", "end"); lbl(X0 - 8, Y0 + 200, "0", "end");
      lbl(18, Y0 + 104, L("Mel 빈", "Mel bin"), "middle", { transform: `rotate(-90 18 ${Y0 + 104})` });
      lbl(X0 + 345, 248, L("시간 (프레임, 10 ms 간격) →", "time (frames, 10 ms apart) →"));
      tf.classList.toggle("on", useF); tt.classList.toggle("on", useT);
      info.innerHTML = L(`학습할 때마다 log-Mel 스펙트로그램의 일부를 무작위로 가립니다. <b>주파수 마스크</b>는 몇 개의 Mel 대역(가로 띠)을, <b>시간 마스크</b>는 몇 개의 프레임(세로 띠)을 지웁니다. 모델은 일부가 빠진 입력에서도 내용을 알아맞혀야 하므로, 잡음이나 끊김에 강해지고 과적합이 줄어듭니다. 원 신호를 바꾸는 것이 아니라 <b>특징 위에서</b> 하기 때문에 계산이 거의 들지 않습니다.`,
        `Each time a sample is used for training, random parts of its log-Mel spectrogram are hidden. A <b>frequency mask</b> erases a few Mel bands (horizontal stripes) and a <b>time mask</b> erases a few frames (vertical stripes). The model must still recognize the content with pieces missing, so it becomes robust to noise and dropouts and overfits less. Because it works <b>on the features</b>, not the waveform, it costs almost nothing.`);
    }
    draw();
    return root;
  };

  /* ---------- Conv subsampling: 10 ms frames → 40 ms frames ---------- */
  reg.ConvSubsampling = function () {
    const root = h("div", "sw");
    const svg = svgEl("svg", { viewBox: "0 0 760 250", class: "sw-svg" }); root.appendChild(svg);
    const g = svgEl("g", {}, svg);
    const info = h("div", "fs-cap"); root.appendChild(info);
    const ROWS = [
      { n: 32, y: 40, label: L("Fbank80 · 10 ms마다 1프레임 (100 프레임/초)", "Fbank80 · one frame per 10 ms (100 frames/s)") },
      { n: 16, y: 120, label: L("Conv2d (3×3, stride 2) → 20 ms (50 프레임/초)", "Conv2d (3×3, stride 2) → 20 ms (50 frames/s)") },
      { n: 8, y: 200, label: L("Conv2d (3×3, stride 2) → 40 ms (25 프레임/초)", "Conv2d (3×3, stride 2) → 40 ms (25 frames/s)") },
    ];
    let sel = 3, raf = 0, last = 0, acc = 0, auto = true;
    const W = 680, X0 = 40;
    const cx = (r, i) => X0 + (i + 0.5) * (W / ROWS[r].n);
    function covers(r, i) { // indices in row r-1 used by box i of row r (kernel 3, stride 2, centred)
      return [2 * i - 1, 2 * i, 2 * i + 1].filter((k) => k >= 0 && k < ROWS[r - 1].n);
    }
    function draw() {
      g.textContent = "";
      const on = [new Set(), new Set(), new Set([sel])];
      covers(2, sel).forEach((k) => on[1].add(k));
      on[1].forEach((k) => covers(1, k).forEach((j) => on[0].add(j)));
      ROWS.forEach((row, r) => {
        const bw = W / row.n;
        const t = svgEl("text", { x: X0, y: row.y - 10, class: "f3-lbl", "text-anchor": "start" }, g); t.textContent = row.label;
        for (let i = 0; i < row.n; i++) {
          const hot = on[r].has(i);
          const rect = svgEl("rect", { x: X0 + i * bw + 1, y: row.y, width: bw - 2, height: 26, rx: 4, fill: hot ? "#f26d0f" : "currentColor", "fill-opacity": hot ? .85 : .08, stroke: hot ? "#f26d0f" : "currentColor", "stroke-opacity": hot ? 1 : .2, style: r === 2 ? "cursor:pointer" : "" }, g);
          if (r === 2) rect.addEventListener("click", () => { auto = false; sel = i; draw(); });
        }
      });
      [[2, 1], [1, 0]].forEach(([r, p]) => on[r].forEach((i) => covers(r, i).forEach((k) => {
        svgEl("line", { x1: cx(r, i), y1: ROWS[r].y, x2: cx(p, k), y2: ROWS[p].y + 26, stroke: "#f26d0f", "stroke-opacity": .55 }, g);
      })));
      const n0 = on[0].size;
      info.innerHTML = L(`아래 줄의 칸 하나(40 ms)는 위로 올라가면 <b>입력 ${n0}프레임(${n0 * 10} ms)</b>을 봅니다. 두 번의 stride-2 합성곱이 시간 축 길이를 <b>1/4</b>로 줄여, 10초 음성이 1,000프레임에서 250프레임이 됩니다. Self-attention의 계산량은 길이의 제곱에 비례하므로 약 <b>16배</b> 가벼워집니다. 아래 줄의 칸을 눌러 보세요.`,
        `One box in the bottom row (40 ms) sees <b>${n0} input frames (${n0 * 10} ms)</b>. Two stride-2 convolutions shrink the time axis to <b>1/4</b>, so 10 seconds of audio go from 1,000 frames to 250. Self-attention cost grows with the square of the length, so this makes it about <b>16× lighter</b>. Click a box in the bottom row.`);
    }
    function loop(now) {
      if (!root.isConnected && last) return;
      acc += last ? now - last : 0; last = now;
      if (acc > 1100) { acc = 0; sel = (sel + 1) % ROWS[2].n; draw(); }
      if (auto) raf = requestAnimationFrame(loop);
    }
    draw(); raf = requestAnimationFrame(loop);
    return root;
  };

  /* ---------- Conformer block explorer ---------- */
  reg.ConformerBlock = function () {
    const MODS = [
      { k: "ffn1", name: "½ Feed Forward", tag: "FFN", c: "#7c8aa0",
        d: L("Linear(×4 확장) → Swish → Dropout → Linear. 출력에 ½을 곱해 더합니다(half-step residual). 각 프레임을 독립적으로 변환해 표현력을 높입니다.",
             "Linear (×4 expansion) → Swish → Dropout → Linear, added back with a factor of ½ (half-step residual). Transforms each frame independently to add capacity.") },
      { k: "mhsa", name: "Multi-Head Self-Attention", tag: "MHSA", c: "#3b82c4",
        d: L("모든 프레임이 서로를 참고하는 <b>전역(global)</b> 문맥 모델링입니다. 상대 위치 인코딩(relative positional encoding)을 써서 길이가 다른 발화에도 잘 일반화됩니다. 문장 전체의 흐름, 멀리 떨어진 단어 사이의 관계를 잡습니다.",
             "<b>Global</b> context: every frame can look at every other frame. Relative positional encoding helps it generalize to utterances of different lengths. Captures sentence-level structure and long-range relations.") },
      { k: "conv", name: "Convolution Module", tag: "Conv", c: "#f26d0f",
        d: L("가까운 프레임들 사이의 <b>국소(local)</b> 패턴을 잡습니다. 음소 하나는 수십~수백 ms에 걸치고, 포먼트의 이동·자음의 짧은 파열 같은 신호는 이웃 프레임에 몰려 있어 합성곱이 attention보다 효율적으로 포착합니다.",
             "Captures <b>local</b> patterns among nearby frames. A phoneme spans tens to hundreds of milliseconds, and cues like formant transitions or short consonant bursts sit in neighboring frames, which convolution captures more efficiently than attention."),
        sub: [["LayerNorm", ""], ["Pointwise Conv", L("채널 ×2", "channels ×2")], ["GLU", L("게이트로 절반 선택", "gate keeps half")], ["Depthwise Conv", L("커널 31 · 채널별", "kernel 31 · per channel")], ["BatchNorm", ""], ["Swish", ""], ["Pointwise Conv", L("채널 섞기", "mix channels")], ["Dropout", ""]] },
      { k: "ffn2", name: "½ Feed Forward", tag: "FFN", c: "#7c8aa0",
        d: L("첫 번째와 같은 구조입니다. FFN 두 개가 attention과 convolution을 앞뒤로 감싸는 형태를 <b>Macaron</b> 구조라고 부릅니다.",
             "Same as the first one. Two half-step FFNs sandwiching attention and convolution is called the <b>Macaron</b> structure.") },
      { k: "ln", name: "LayerNorm", tag: "LN", c: "#9aa3ad",
        d: L("블록 출력을 정규화해 다음 블록으로 넘깁니다. 이 블록을 보통 12~18개 쌓아 인코더를 만듭니다.",
             "Normalizes the block output before the next block. Encoders typically stack 12–18 of these blocks.") },
    ];
    let open = "conv";
    const root = h("div", "cfm");
    const left = h("div", "cfm-stack"), right = h("div", "cfm-detail");
    root.append(left, right);
    function draw() {
      left.textContent = "";
      left.appendChild(h("div", "cfm-io", L("입력 (40 ms 프레임)", "Input (40 ms frames)")));
      MODS.forEach((m) => {
        left.appendChild(h("div", "cfm-plus", m.k === "ln" ? "↓" : "⊕ residual"));
        const b = h("button", "cfm-mod" + (open === m.k ? " on" : ""));
        b.style.setProperty("--c", m.c);
        b.innerHTML = `<span class="cfm-tag">${m.tag}</span>${m.name}`;
        b.addEventListener("click", () => { open = m.k; draw(); });
        left.appendChild(b);
      });
      left.appendChild(h("div", "cfm-io", L("출력 → 다음 Conformer 블록", "Output → next Conformer block")));
      const m = MODS.find((x) => x.k === open);
      right.innerHTML = `<div class="cfm-title" style="--c:${m.c}">${m.name}</div><p>${m.d}</p>`;
      if (m.sub) {
        const flow = h("div", "cfm-sub");
        m.sub.forEach(([a, b], i) => { if (i) flow.appendChild(h("span", "cfm-arrow", "→")); const s = h("span", "cfm-op"); s.innerHTML = `<b>${a}</b>${b ? `<small>${b}</small>` : ""}`; flow.appendChild(s); });
        right.appendChild(flow);
        right.appendChild(h("p", "cfm-note", L("입력을 그대로 더하는 residual 연결이 모듈 전체를 감쌉니다.", "A residual connection adds the module's input back to its output.")));
      }
    }
    draw();
    return root;
  };

  /* ---------- Dynamic microphone: cross-section, animated ---------- */
  reg.DynamicMic = function () {
    const ORANGE = "#f26d0f", BLUE = "#3b82c4", RED = "#e5484d";
    const root = h("div", "sw mic");
    const svg = svgEl("svg", { viewBox: "0 0 820 370", class: "sw-svg", role: "img", "aria-label": L("다이내믹 마이크 단면도", "Dynamic microphone cross-section") });
    root.appendChild(svg);
    const defs = svgEl("defs", {}, svg);
    const pat = svgEl("pattern", { id: "mic-mesh", width: 7, height: 7, patternUnits: "userSpaceOnUse" }, defs);
    svgEl("circle", { cx: 3.5, cy: 3.5, r: 1.3, fill: "currentColor", "fill-opacity": .28 }, pat);
    const hatch = svgEl("pattern", { id: "mic-coil", width: 5, height: 5, patternUnits: "userSpaceOnUse" }, defs);
    svgEl("rect", { width: 5, height: 5, fill: ORANGE, "fill-opacity": .25 }, hatch);
    svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 5, stroke: ORANGE, "stroke-width": 2.2 }, hatch);
    const mk = svgEl("marker", { id: "mic-arrow", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    svgEl("path", { d: "M0 0 L10 5 L0 10 z", fill: BLUE }, mk);

    const stat = svgEl("g", {}, svg), dyn = svgEl("g", {}, svg), lab = svgEl("g", {}, svg);
    const S = (tag, a, p = stat) => svgEl(tag, a, p);
    const T = (x, y, s, a = {}, p = lab) => { const t = svgEl("text", { x, y, class: "mic-lbl", ...a }, p); t.textContent = s; return t; };
    const CABLE = "M352 180 C 420 180 430 296 520 296 H658";
    const callout = (x1, y1, x2, y2, s, anchor = "start") => { S("path", { d: `M${x1} ${y1} L${x2} ${y2}`, class: "mic-leader" }, lab); T(x2 + (anchor === "start" ? 4 : -4), y2 + 4, s, { "text-anchor": anchor }); };

    // body: grille head + housing
    S("path", { d: "M70 60 H330 Q352 60 352 82 V278 Q352 300 330 300 H70 Q40 300 40 270 V90 Q40 60 70 60 Z", class: "mic-body" });
    S("path", { d: "M70 60 H150 V300 H70 Q40 300 40 270 V90 Q40 60 70 60 Z", fill: "url(#mic-mesh)", stroke: "none" });
    S("line", { x1: 150, y1: 60, x2: 150, y2: 300, class: "mic-thin" });
    // magnet assembly (fixed): back plate, centre pole (N), outer ring (S)
    S("rect", { x: 312, y: 84, width: 24, height: 192, rx: 3, class: "mic-steel" });
    S("rect", { x: 212, y: 142, width: 100, height: 76, rx: 3, class: "mic-magnet-n" });
    S("rect", { x: 262, y: 84, width: 50, height: 34, rx: 3, class: "mic-magnet-s" });
    S("rect", { x: 262, y: 242, width: 50, height: 34, rx: 3, class: "mic-magnet-s" });
    T(262, 185, "N", { class: "mic-pole" }, stat); T(287, 106, "S", { class: "mic-pole" }, stat); T(287, 264, "S", { class: "mic-pole" }, stat);
    // magnetic field lines across the gaps
    [270, 290].forEach((x) => {
      S("line", { x1: x, y1: 140, x2: x, y2: 122, stroke: BLUE, "stroke-width": 1.4, "marker-end": "url(#mic-arrow)" });
      S("line", { x1: x, y1: 220, x2: x, y2: 238, stroke: BLUE, "stroke-width": 1.4, "marker-end": "url(#mic-arrow)" });
    });
    // output: cable, XLR socket, scope
    S("path", { d: CABLE, class: "mic-cable" });
    S("circle", { cx: 690, cy: 296, r: 32, class: "mic-xlr" });
    [[678, 286, "1"], [702, 286, "2"], [690, 308, "3"]].forEach(([x, y, n]) => { S("circle", { cx: x, cy: y, r: 5, class: "mic-pin" }); T(x, y + 3.5, n, { class: "mic-pin-n" }, stat); });
    S("rect", { x: 600, y: 40, width: 210, height: 180, rx: 12, class: "mic-scope" });
    S("line", { x1: 612, y1: 140, x2: 798, y2: 140, class: "mic-thin" });

    // labels
    T(95, 40, L("그릴 (망)", "Grille"), { "text-anchor": "middle" });
    T(14, 336, L("① 음파", "① Sound waves"));
    T(705, 64, L("④ 출력 전압", "④ Output voltage"), { "text-anchor": "middle", class: "mic-lbl strong" });
    T(690, 350, L("XLR 단자 · 1 GND · 2 (+) · 3 (−)", "XLR socket · 1 GND · 2 (+) · 3 (−)"), { "text-anchor": "middle", class: "mic-lbl dim" });
    callout(287, 101, 372, 64, L("자석 (S극)", "Magnet (S pole)"));
    callout(280, 131, 372, 130, L("③ 보이스 코일", "③ Voice coil"));
    T(376, 148, L("자석 틈의 자기장 속", "in the magnetic gap"), { class: "mic-lbl dim" });
    callout(240, 200, 372, 212, L("자석 (N극)", "Magnet (N pole)"));
    callout(324, 270, 372, 262, L("요크 (철판)", "Yoke (steel)"));

    // moving parts
    const sound = (t) => 0.62 * Math.sin(2 * Math.PI * 0.9 * t) + 0.32 * Math.sin(2 * Math.PI * 2.3 * t + 1) + 0.12 * Math.sin(2 * Math.PI * 5.1 * t);
    const hist = [];
    let t = 0, playing = true, raf = 0, last = 0, visible = true;
    function frame() {
      dyn.textContent = "";
      const d = 9 * sound(t), dv = (9 * (sound(t + 0.01) - sound(t - 0.01))) / 0.02;
      // sound waves arriving from the left
      for (let k = 0; k < 4; k++) {
        const ph = ((t * 0.55 + k / 4) % 1), x = -10 + ph * 150, op = Math.sin(Math.PI * ph) * 0.8;
        svgEl("path", { d: `M${x} ${110} Q ${x + 22} 180 ${x} 250`, fill: "none", stroke: "currentColor", "stroke-opacity": op.toFixed(2), "stroke-width": 2 }, dyn);
      }
      const xd = 178 + d;
      // suspension + diaphragm (dome)
      svgEl("path", { d: `M162 92 Q170 86 ${xd} 96`, class: "mic-susp" }, dyn);
      svgEl("path", { d: `M162 268 Q170 274 ${xd} 264`, class: "mic-susp" }, dyn);
      svgEl("path", { d: `M${xd} 96 Q ${xd - 30} 180 ${xd} 264`, class: "mic-diaphragm" }, dyn);
      // coil former (cylinder walls in section) + windings in the gap
      svgEl("rect", { x: xd, y: 124, width: 120, height: 4, class: "mic-former" }, dyn);
      svgEl("rect", { x: xd, y: 232, width: 120, height: 4, class: "mic-former" }, dyn);
      svgEl("rect", { x: xd + 78, y: 120, width: 40, height: 12, fill: "url(#mic-coil)", stroke: ORANGE }, dyn);
      svgEl("rect", { x: xd + 78, y: 228, width: 40, height: 12, fill: "url(#mic-coil)", stroke: ORANGE }, dyn);
      // movement arrow above the diaphragm
      const ax = xd - 6;
      svgEl("path", { d: `M${ax - 14} 80 H${ax + 14}`, stroke: ORANGE, "stroke-width": 1.6, "marker-end": dv > 0 ? "url(#mic-arrow)" : "", "marker-start": dv < 0 ? "url(#mic-arrow)" : "" }, dyn);
      // current pulses travelling down the cable (speed ∝ induced voltage)
      const cable = CABLE;
      svgEl("path", { d: cable, fill: "none", stroke: dv >= 0 ? ORANGE : BLUE, "stroke-width": 3, "stroke-dasharray": "4 10", "stroke-dashoffset": (-t * 60 * Math.sign(dv)).toFixed(1), "stroke-opacity": Math.min(1, 0.25 + Math.abs(dv) / 40).toFixed(2) }, dyn);
      // scope: induced voltage ∝ velocity of the coil
      hist.push(dv); if (hist.length > 186) hist.shift();
      let ds = ""; hist.forEach((v, i) => { ds += `${i ? "L" : "M"}${(612 + i).toFixed(1)} ${(140 - v * 0.6).toFixed(1)}`; });
      svgEl("path", { d: ds, fill: "none", stroke: ORANGE, "stroke-width": 2 }, dyn);
      // diaphragm label follows it
      const tl = svgEl("text", { x: xd + 12, y: 340, class: "mic-lbl", "text-anchor": "start" }, dyn); tl.textContent = L("② 다이어프램", "② Diaphragm");
      svgEl("path", { d: `M${xd + 8} 328 L${xd - 6} 252`, class: "mic-leader" }, dyn);
    }
    function loop(now) {
      if (!root.isConnected && last) return;
      if (last) t += Math.min(now - last, 50) / 1000;
      last = now;
      frame();
      if (playing && visible) raf = requestAnimationFrame(loop); else last = 0;
    }
    const cap = h("div", "fs-cap");
    cap.innerHTML = L(
      "<b>① 음파</b>가 얇은 막인 <b>② 다이어프램</b>을 밀고 당기면, 뒤에 붙은 <b>③ 보이스 코일</b>이 자석의 N극과 S극 사이 틈(파란 화살표 = 자기장)에서 앞뒤로 움직입니다. 자기장 속에서 도선이 움직이면 전압이 생기므로(전자기 유도), 코일의 움직임이 그대로 <b>④ 출력 전압</b>이 되어 XLR 케이블로 나갑니다. 소리의 에너지로 전기를 만들기 때문에 <b>별도의 전원이 필요 없습니다</b>.",
      "When <b>① sound waves</b> push and pull the thin <b>② diaphragm</b>, the <b>③ voice coil</b> attached behind it moves back and forth in the gap between the magnet's N and S poles (blue arrows = magnetic field). A wire moving through a magnetic field produces a voltage (electromagnetic induction), so the coil's motion becomes the <b>④ output voltage</b> that leaves through the XLR cable. The sound itself supplies the energy, so <b>no external power is needed</b>.");
    root.appendChild(cap);
    const ctr = h("div", "fs-ctr");
    const btn = h("button", "fftb-btn", L("❚❚ 멈춤", "❚❚ Pause"));
    btn.addEventListener("click", () => { playing = !playing; btn.textContent = playing ? L("❚❚ 멈춤", "❚❚ Pause") : L("▶ 재생", "▶ Play"); if (playing) { last = 0; raf = requestAnimationFrame(loop); } });
    ctr.append(h("span", "fftb-sp"), btn);
    root.appendChild(ctr);
    // only animate while on screen
    if (window.IntersectionObserver) new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && playing) { last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } }).observe(root);
    frame();
    raf = requestAnimationFrame(loop);
    return root;
  };

  /* ---------- Flow: a simple left-to-right process diagram ---------- */
  // <Flow items={[["title","sub"], …]} />
  reg.Flow = function (A) {
    const root = h("div", "flow");
    (A.items || []).forEach((it, i) => {
      if (i) root.appendChild(h("div", "flow-arrow", "→"));
      const box = h("div", "flow-step");
      box.appendChild(h("div", "flow-no", String(i + 1).padStart(2, "0")));
      box.appendChild(h("div", "flow-t", Array.isArray(it) ? it[0] : it));
      if (Array.isArray(it) && it[1]) box.appendChild(h("div", "flow-s", it[1]));
      root.appendChild(box);
    });
    return root;
  };

  /* ---------- Sampling and aliasing ---------- */
  reg.SamplingAliasing = function () {
    const RATES = [8, 16, 44.1, 48];
    let fs = 16, f = 3;                                   // kHz
    const root = h("div", "sw");
    const svg = svgEl("svg", { viewBox: "0 0 720 250", class: "sw-svg" }); root.appendChild(svg);
    const g = svgEl("g", {}, svg);
    const info = h("div", "fs-cap"); root.appendChild(info);
    const row1 = h("div", "f3-row"), row2 = h("div", "f3-row");
    row1.appendChild(h("span", "fw-flabel", L("샘플링 레이트", "Sampling rate")));
    const rateBtns = RATES.map((r) => { const b = h("button", "fs-pill f3-view", `${r} kHz`); b.addEventListener("click", () => { fs = r; slider.max = r; if (f > r) f = r; slider.value = f; draw(); }); row1.appendChild(b); return [r, b]; });
    const fl = h("label", "fw-flabel");
    const slider = h("input"); Object.assign(slider, { type: "range", min: 0.1, max: fs, step: 0.1 }); slider.value = f;
    slider.addEventListener("input", (e) => { f = +e.target.value; draw(); });
    row2.append(fl, slider);
    root.append(row1, row2);
    const put = (tag, a) => svgEl(tag, a, g);
    const txt = (x, y, s, cls = "f3-lbl", anchor = "middle") => { const t = put("text", { x, y, class: cls, "text-anchor": anchor }); t.textContent = s; };

    function draw() {
      g.textContent = "";
      const nyq = fs / 2, W = 12 / fs;                  // show 12 sample periods (ms)
      const alias = Math.abs(f - Math.round(f / fs) * fs);
      const ok = f <= nyq + 1e-9;
      const X = (t) => 20 + (t / W) * 680, Y = (v) => 95 - v * 70;
      put("path", { d: "M20 95 H700", class: "f3-axis" });
      let d = ""; for (let k = 0; k <= 1400; k++) { const t = (k / 1400) * W; d += `${k ? "L" : "M"}${X(t).toFixed(1)} ${Y(Math.sin(2 * Math.PI * f * t)).toFixed(1)}`; }
      put("path", { d, fill: "none", stroke: "currentColor", "stroke-opacity": ok ? .55 : .25, "stroke-width": 1.4 });
      if (!ok) {   // what the samples actually describe
        const fa = f - Math.round(f / fs) * fs;          // signed alias: same values at every sample
        let da = "";
        for (let k = 0; k <= 600; k++) { const t = (k / 600) * W; da += `${k ? "L" : "M"}${X(t).toFixed(1)} ${Y(Math.sin(2 * Math.PI * fa * t)).toFixed(1)}`; }
        put("path", { d: da, fill: "none", stroke: "#e5484d", "stroke-width": 2, "stroke-dasharray": "6 4" });
      }
      for (let n = 0; n <= 12; n++) {
        const t = n / fs, v = Math.sin(2 * Math.PI * f * t);
        put("line", { x1: X(t), y1: 95, x2: X(t), y2: Y(v), stroke: "#3b82c4", "stroke-opacity": .5 });
        put("circle", { cx: X(t), cy: Y(v), r: 5, fill: "#3b82c4", stroke: "var(--paper, #fff)", "stroke-width": 1.5 });
      }
      txt(20, 18, L(`시간 (0 ~ ${(W).toFixed(2)} ms) · 파란 점 = 샘플`, `time (0 – ${W.toFixed(2)} ms) · blue dots = samples`), "f3-lbl", "start");
      // frequency ruler 0 … fs with the Nyquist frequency
      const FX = (v) => 20 + (v / fs) * 680, y0 = 210;
      put("rect", { x: FX(0), y: y0 - 10, width: FX(nyq) - FX(0), height: 20, fill: "#2f9e7a", "fill-opacity": .14 });
      put("rect", { x: FX(nyq), y: y0 - 10, width: FX(fs) - FX(nyq), height: 20, fill: "#e5484d", "fill-opacity": .1 });
      put("path", { d: `M${FX(0)} ${y0} H${FX(fs)}`, class: "f3-axis strong" });
      put("line", { x1: FX(nyq), y1: y0 - 16, x2: FX(nyq), y2: y0 + 16, stroke: "currentColor", "stroke-width": 1.5 });
      txt(FX(nyq), y0 - 22, L(`나이퀴스트 ${nyq} kHz`, `Nyquist ${nyq} kHz`), "f3-lbl");
      txt(FX(0), y0 + 30, "0", "f3-lbl"); txt(FX(fs), y0 + 30, `${fs} kHz`, "f3-lbl", "end");
      txt(FX(nyq / 2), y0 - 16, L("기록 가능", "recordable"), "f3-lbl"); txt(FX(nyq * 1.5), y0 - 16, L("에일리어싱", "aliasing"), "f3-lbl");
      put("circle", { cx: FX(f), cy: y0, r: 7, fill: ok ? "#2f9e7a" : "#e5484d" });
      if (!ok) { put("path", { d: `M${FX(f)} ${y0 + 8} Q ${FX((f + alias) / 2)} ${y0 + 34} ${FX(alias)} ${y0 + 8}`, fill: "none", stroke: "#e5484d", "stroke-dasharray": "4 3" }); put("circle", { cx: FX(alias), cy: y0, r: 6, fill: "none", stroke: "#e5484d", "stroke-width": 2 }); }

      fl.innerHTML = L(`신호 주파수 <b>f = ${f.toFixed(1)} kHz</b>`, `Signal frequency <b>f = ${f.toFixed(1)} kHz</b>`);
      rateBtns.forEach(([r, b]) => b.classList.toggle("on", r === fs));
      info.innerHTML = ok
        ? L(`<b>${f.toFixed(1)} kHz ≤ 나이퀴스트 주파수 ${nyq} kHz</b> — 1주기에 샘플이 2개 이상 찍히므로, 파란 점만으로 원래 신호를 복원할 수 있습니다.`,
            `<b>${f.toFixed(1)} kHz ≤ Nyquist frequency ${nyq} kHz</b> — there are at least two samples per cycle, so the blue dots alone can rebuild the original signal.`)
        : L(`<b>에일리어싱: ${f.toFixed(1)} kHz &gt; ${nyq} kHz</b> — 샘플이 너무 드물어서 파란 점이 <span style="color:#e5484d">${alias.toFixed(1)} kHz</span>의 느린 파형(빨간 점선)으로 잘못 기록됩니다. 그래서 ADC 앞의 anti-aliasing filter가 나이퀴스트 주파수 이상의 성분을 미리 제거합니다.`,
            `<b>Aliasing: ${f.toFixed(1)} kHz &gt; ${nyq} kHz</b> — the samples are too sparse, so the blue dots get recorded as a slower <span style="color:#e5484d">${alias.toFixed(1)} kHz</span> wave (red dashes). That is why the anti-aliasing filter before the ADC removes everything above the Nyquist frequency.`);
    }
    draw();
    return root;
  };

  /* ---------- Quantization: bits → levels, error and SNR ---------- */
  reg.QuantizationBits = function () {
    let bits = 3;
    const root = h("div", "sw");
    const svg = svgEl("svg", { viewBox: "0 0 720 260", class: "sw-svg" }); root.appendChild(svg);
    const g = svgEl("g", {}, svg);
    const info = h("div", "fs-cap"); root.appendChild(info);
    const row = h("div", "f3-row");
    const fl = h("label", "fw-flabel");
    const slider = h("input"); Object.assign(slider, { type: "range", min: 1, max: 16, step: 1 }); slider.value = bits;
    slider.addEventListener("input", (e) => { bits = +e.target.value; draw(); });
    row.append(fl, slider); root.appendChild(row);
    const put = (tag, a) => svgEl(tag, a, g);
    function draw() {
      g.textContent = "";
      const levels = 2 ** bits, step = 2 / levels;
      const q = (v) => Math.max(-1 + step / 2, Math.min(1 - step / 2, (Math.floor(v / step) + 0.5) * step));
      const sig = (t) => 0.92 * Math.sin(2 * Math.PI * t) + 0.05 * Math.sin(2 * Math.PI * 5 * t);
      const X = (t) => 20 + t * 680, Y = (v) => 100 - v * 80, YE = (e) => 222 - (e / step) * 50;
      put("path", { d: "M20 100 H700", class: "f3-axis" });
      if (levels <= 64) for (let k = 0; k <= levels; k++) { const y = Y(-1 + k * step); put("line", { x1: 20, x2: 700, y1: y, y2: y, stroke: "currentColor", "stroke-opacity": .07 }); }
      let ds = "", dq = "", de = "";
      for (let k = 0; k <= 720; k++) {
        const t = k / 720, v = sig(t), qv = q(v);
        ds += `${k ? "L" : "M"}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`;
        dq += `${k ? "L" : "M"}${X(t).toFixed(1)} ${Y(qv).toFixed(1)}`;
        de += `${k ? "L" : "M"}${X(t).toFixed(1)} ${YE(v - qv).toFixed(1)}`;
      }
      put("path", { d: ds, fill: "none", stroke: "currentColor", "stroke-opacity": .35, "stroke-width": 1.5 });
      put("path", { d: dq, fill: "none", stroke: "#f26d0f", "stroke-width": 2.2 });
      put("path", { d: "M20 222 H700", class: "f3-axis" });
      put("path", { d: de, fill: "none", stroke: "#e5484d", "stroke-width": 1.3, "stroke-opacity": .8 });
      const t1 = put("text", { x: 20, y: 14, class: "f3-lbl", "text-anchor": "start" }); t1.textContent = L("회색 = 아날로그 신호 · 주황 = 양자화된 값", "gray = analog signal · orange = quantized values");
      const t2 = put("text", { x: 20, y: 196, class: "f3-lbl", "text-anchor": "start" }); t2.textContent = L("빨강 = 양자화 오차 (단계 폭 기준으로 확대)", "red = quantization error (scaled to the step size)");
      const snr = 6.02 * bits + 1.76;
      fl.innerHTML = L(`비트 수 <b>${bits} bit</b>`, `Bit depth <b>${bits} bit</b>`);
      info.innerHTML = L(`<b>${bits} bit = ${levels.toLocaleString()}단계</b>로 진폭을 나눕니다. 한 단계 크기는 전체 범위의 1/${levels.toLocaleString()}이고, 이론적인 신호 대 양자화 잡음비는 약 <b>${snr.toFixed(1)} dB</b> (≈ 6.02 × bit + 1.76)입니다.${bits >= 16 ? " 음성인식에서 쓰는 16 bit에서는 계단이 너무 촘촘해 눈으로 구분되지 않습니다." : bits <= 4 ? " 비트가 적으면 계단이 거칠고 오차(잡음)가 커집니다." : ""}`,
        `The amplitude is split into <b>${bits} bit = ${levels.toLocaleString()} levels</b>. One step is 1/${levels.toLocaleString()} of the full range, and the theoretical signal-to-quantization-noise ratio is about <b>${snr.toFixed(1)} dB</b> (≈ 6.02 × bits + 1.76).${bits >= 16 ? " At the 16 bit used for speech recognition the steps are too fine to see." : bits <= 4 ? " With few bits the staircase is coarse and the error (noise) is large." : ""}`);
    }
    draw();
    return root;
  };

  /* ---------- Framing & windowing ---------- */
  reg.FramingWindow = function () {
    const WINDOWS = {
      hamming: { name: "Hamming", w: (n, N) => 0.54 - 0.46 * Math.cos(2 * Math.PI * n / N) },
      hann: { name: "Hann", w: (n, N) => 0.5 - 0.5 * Math.cos(2 * Math.PI * n / N) },
      blackman: { name: "Blackman", w: (n, N) => 0.42 - 0.5 * Math.cos(2 * Math.PI * n / N) + 0.08 * Math.cos(4 * Math.PI * n / N) },
      rect: { name: "Rectangular", w: () => 1 },
    };
    const DUR = 200;                                      // ms of signal shown
    let win = 25, hop = 10, type = "hamming", sel = 4;
    // speech-like test signal: voiced bursts with a gliding pitch
    const speech = (ms) => {
      const t = ms / 1000, env = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (ms - 15) / 80)))) + 0.8 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (ms - 115) / 70))));
      const f0 = 140 + 40 * Math.sin(t * 9);
      let v = 0; for (let k = 1; k <= 5; k++) v += Math.sin(2 * Math.PI * k * f0 * t + k) / k;
      return env * v * 0.62 + 0.03 * Math.sin(2 * Math.PI * 1900 * t);
    };
    const root = h("div", "sw");
    const svg = svgEl("svg", { viewBox: "0 0 720 330", class: "sw-svg" }); root.appendChild(svg);
    const g = svgEl("g", {}, svg);
    const info = h("div", "fs-cap"); root.appendChild(info);
    const r1 = h("div", "f3-row"), r2 = h("div", "f3-row"), r3 = h("div", "f3-row");
    const wl = h("label", "fw-flabel"), hl = h("label", "fw-flabel");
    const ws = h("input"); Object.assign(ws, { type: "range", min: 10, max: 50, step: 1 }); ws.value = win;
    const hs = h("input"); Object.assign(hs, { type: "range", min: 5, max: 40, step: 1 }); hs.value = hop;
    ws.addEventListener("input", (e) => { win = +e.target.value; if (hop > win) { hop = win; hs.value = hop; } draw(); });
    hs.addEventListener("input", (e) => { hop = Math.min(+e.target.value, win); hs.value = hop; draw(); });
    r1.append(wl, ws); r2.append(hl, hs);
    const typeBtns = Object.entries(WINDOWS).map(([k, v]) => { const b = h("button", "fs-pill f3-view", v.name); b.addEventListener("click", () => { type = k; draw(); }); r3.appendChild(b); return [k, b]; });
    r3.appendChild(h("span", "fftb-sp"));
    const play = h("button", "fftb-btn primary", L("▶ 슬라이딩", "▶ Slide")); r3.appendChild(play);
    root.append(r1, r2, r3);
    const put = (tag, a) => svgEl(tag, a, g);
    const txt = (x, y, s, anchor = "start") => { const t = put("text", { x, y, class: "f3-lbl", "text-anchor": anchor }); t.textContent = s; };
    const COLORS = ["#f26d0f", "#3b82c4"];

    function frames() { const out = []; for (let s = 0; s + win <= DUR + 1e-9; s += hop) out.push(s); return out; }
    function draw() {
      g.textContent = "";
      const W = WINDOWS[type].w, fr = frames();
      sel = Math.min(sel, fr.length - 1);
      const X = (ms) => 20 + (ms / DUR) * 680, Y = (v) => 90 - v * 55;
      txt(20, 14, L("음성 신호와 프레임 (주황/파랑 = 이웃한 프레임의 윈도우)", "Speech signal and frames (orange/blue = neighboring frame windows)"));
      put("path", { d: "M20 90 H700", class: "f3-axis" });
      let d = ""; for (let k = 0; k <= 1400; k++) { const ms = (k / 1400) * DUR; d += `${k ? "L" : "M"}${X(ms).toFixed(1)} ${Y(speech(ms)).toFixed(1)}`; }
      put("path", { d, fill: "none", stroke: "currentColor", "stroke-opacity": .55, "stroke-width": 1 });
      fr.forEach((s, i) => {
        let dw = ""; for (let k = 0; k <= 40; k++) { const ms = s + (k / 40) * win; dw += `${k ? "L" : "M"}${X(ms).toFixed(1)} ${(152 - W(k, 40) * 34).toFixed(1)}`; }
        const on = i === sel;
        put("path", { d: dw, fill: "none", stroke: COLORS[i % 2], "stroke-width": on ? 2.6 : 1.1, "stroke-opacity": on ? 1 : .45 });
        if (on) put("rect", { x: X(s), y: 30, width: X(s + win) - X(s), height: 124, fill: "#f26d0f", "fill-opacity": .08, stroke: "#f26d0f", "stroke-opacity": .5 });
      });
      txt(20, 168, L(`윈도우 함수 (${WINDOWS[type].name})`, `Window function (${WINDOWS[type].name})`));
      // selected frame: raw vs windowed
      const s0 = fr[sel], BX = (k) => 20 + (k / 200) * 680, BY = (v) => 262 - v * 55;
      txt(20, 196, L(`프레임 ${sel + 1}: ${s0}~${s0 + win} ms · 회색 = 잘라낸 그대로, 주황 = 윈도우 적용 후`, `Frame ${sel + 1}: ${s0}–${s0 + win} ms · gray = raw cut, orange = after windowing`));
      put("path", { d: "M20 262 H700", class: "f3-axis" });
      let dr = "", dwn = "";
      for (let k = 0; k <= 200; k++) { const ms = s0 + (k / 200) * win, v = speech(ms); dr += `${k ? "L" : "M"}${BX(k).toFixed(1)} ${BY(v).toFixed(1)}`; dwn += `${k ? "L" : "M"}${BX(k).toFixed(1)} ${BY(v * W(k, 200)).toFixed(1)}`; }
      put("path", { d: dr, fill: "none", stroke: "currentColor", "stroke-opacity": .3, "stroke-width": 1.2 });
      put("path", { d: dwn, fill: "none", stroke: "#f26d0f", "stroke-width": 2 });

      wl.innerHTML = L(`Window size <b>${win} ms</b>`, `Window size <b>${win} ms</b>`);
      hl.innerHTML = L(`Step (hop) size <b>${hop} ms</b>`, `Step (hop) size <b>${hop} ms</b>`);
      typeBtns.forEach(([k, b]) => b.classList.toggle("on", k === type));
      const overlap = Math.round((1 - hop / win) * 100), fps = Math.round(1000 / hop), spf = Math.round(win * 16);
      const tip = win < 20 || win > 40 || hop > win / 2 || hop < win / 4
        ? L(" 일반적인 설정(창 20~40 ms, 이동 10~20 ms, 이동 = 창의 1/2~1/4)에서 벗어나 있습니다.", " This is outside the usual setting (window 20–40 ms, hop 10–20 ms, hop = 1/2–1/4 of the window).")
        : L(" 음성 인식에서 흔히 쓰는 설정입니다.", " A typical setting for speech recognition.");
      info.innerHTML = L(`프레임 길이 ${win} ms(16 kHz에서 <b>${spf}샘플</b>), ${hop} ms씩 이동 → 1초에 <b>${fps}프레임</b>, 이웃 프레임과 <b>${overlap}%</b> 겹칩니다.${tip} 윈도우는 프레임 양 끝을 0에 가깝게 줄여, 잘라낸 경계에서 생기는 왜곡(스펙트럼 누설)을 줄입니다.${type === "rect" ? " Rectangular는 그대로 잘라 경계가 급하게 끊깁니다." : ""}`,
        `Frames are ${win} ms long (<b>${spf} samples</b> at 16 kHz) and move by ${hop} ms → <b>${fps} frames</b> per second, overlapping their neighbors by <b>${overlap}%</b>.${tip} The window tapers both ends of each frame toward zero, reducing the distortion (spectral leakage) caused by the cut edges.${type === "rect" ? " Rectangular just cuts, so the edges end abruptly." : ""}`);
      play.textContent = sliding ? L("❚❚ 멈춤", "❚❚ Stop") : L("▶ 슬라이딩", "▶ Slide");
    }
    let sliding = false, raf = 0, acc = 0, last = 0;
    function loop(now) {
      if (!root.isConnected && last) { sliding = false; return; }
      acc += last ? now - last : 0; last = now;
      if (acc > 380) { acc = 0; sel++; if (sel >= frames().length) { sel = frames().length - 1; sliding = false; } }
      draw();
      if (sliding) raf = requestAnimationFrame(loop); else last = 0;
    }
    play.addEventListener("click", () => { if (sliding) { sliding = false; cancelAnimationFrame(raf); draw(); return; } sliding = true; sel = 0; acc = 0; last = 0; raf = requestAnimationFrame(loop); });
    draw();
    return root;
  };

  /* ---------- Fourier transform in 3D: the wound signal is a helix along the time axis ---------- */
  reg.FourierHelix3D = function (A) {
    const T = 2, SIGF = 3, L3 = 3, END = L3 + 0.9, WALL = -3.0;
    const xsig = (t) => 1 + Math.cos(2 * Math.PI * SIGF * t);
    const TX = (t) => -L3 + (t / T) * 2 * L3;               // time → X
    const ORANGE = "#f26d0f", BLUE = "#3b82c4";
    const VIEWS = {
      iso: { yaw: -0.62, pitch: 0.38, label: L("3D로 보기", "3D view") },
      side: { yaw: 0, pitch: 0.3, label: L("옆에서 보기", "From the side") },
      end: { yaw: -Math.PI / 2, pitch: 0.001, label: L("시간축 끝에서 보기", "Down the time axis") },
    };
    let f = A.f != null ? +A.f : 3, tNow = T, yaw = VIEWS.iso.yaw, pitch = VIEWS.iso.pitch, view = "iso";

    const root = h("div", "f3");
    const svg = svgEl("svg", { viewBox: "0 0 720 400", class: "f3-svg", role: "img" });
    root.appendChild(svg);
    const scene = svgEl("g", {}, svg);
    const cap = h("div", "fs-cap f3-cap");
    root.appendChild(cap);

    // controls
    const row1 = h("div", "f3-row"), row2 = h("div", "f3-row");
    const viewBtns = Object.entries(VIEWS).map(([k, v]) => { const b = h("button", "fs-pill f3-view", v.label); b.addEventListener("click", () => setView(k)); row1.appendChild(b); return [k, b]; });
    row1.appendChild(h("span", "fftb-sp"));
    const play = h("button", "fftb-btn primary", L("▶ 감기", "▶ Wind"));
    row1.appendChild(play);
    const fl = h("label", "fw-flabel");
    const slider = h("input"); Object.assign(slider, { type: "range", min: 0.2, max: 6, step: 0.05 }); slider.value = f;
    const chip = (v, ko, en) => { const b = h("button", "fftb-btn", L(ko, en)); b.addEventListener("click", () => { f = v; slider.value = v; draw(); }); return b; };
    row2.append(fl, slider, chip(2.3, "2.3 Hz · 박자 안 맞음", "2.3 Hz · out of step"), chip(3, "3 Hz · 박자 맞음", "3 Hz · in step"));
    root.append(row1, row2);

    /* projection: world X = time, Y = real part, Z = imaginary part */
    function project([X, Y, Z]) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = X * cy - Y * sy, y1 = X * sy + Y * cy;          // yaw around the vertical axis
      const y2 = y1 * cp + Z * sp, z2 = -y1 * sp + Z * cp;        // pitch: tilt to look down
      const k = 34 / (34 + y2), s = 40;                          // mild perspective so loops line up end-on
      return [360 + x1 * k * s, 200 - z2 * k * s, y2];
    }
    const P = (pts) => pts.map((p, i) => { const q = project(p); return `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join("");
    const put = (tag, a) => svgEl(tag, a, scene);
    const label = (p, s, a = {}) => { const q = project(p); const strong = /strong/.test(a.class || ""); const t = put("text", { x: q[0], y: q[1], class: "f3-lbl", "text-anchor": strong ? "start" : "middle", ...a }); t.textContent = s; return t; };
    const along = () => Math.abs(Math.cos(yaw)) * Math.cos(pitch);   // ~0 when looking down the time axis
    const helixPt = (t) => { const r = xsig(t), a = -2 * Math.PI * f * t; return [TX(t), r * Math.cos(a), r * Math.sin(a)]; };

    function draw() {
      scene.textContent = "";
      const N = 700, pts = [], ghost = [], proj = [];
      let sy = 0, sz = 0, n = 0;
      for (let k = 0; k <= N; k++) {
        const t = (k / N) * T, p = helixPt(t);
        ghost.push(p);
        if (t <= tNow + 1e-9) { pts.push(p); proj.push([END, p[1], p[2]]); sy += p[1]; sz += p[2]; n++; }
      }
      const com = n ? [sy / n, sz / n] : [0, 0];

      // back wall: the original signal over time
      put("path", { d: P([[-L3, WALL, -1.25], [L3, WALL, -1.25], [L3, WALL, 1.25], [-L3, WALL, 1.25], [-L3, WALL, -1.25]]), class: "f3-plane" });
      const sig = []; for (let k = 0; k <= 300; k++) { const t = (k / 300) * T; sig.push([TX(t), WALL, (xsig(t) - 1) * 1.05]); }
      put("path", { d: P(sig), fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-opacity": .55 });
      if (along() > 0.3) label([-L3 + 0.1, WALL, 1.45], L("신호 x(t)", "signal x(t)"), { class: "f3-lbl strong" });

      // end screen: the complex plane seen down the time axis
      const S = 2.3;
      put("path", { d: P([[END, -S, -S], [END, S, -S], [END, S, S], [END, -S, S], [END, -S, -S]]), class: "f3-plane" });
      put("path", { d: P([[END, -S, 0], [END, S, 0]]) + P([[END, 0, -S], [END, 0, S]]), class: "f3-axis" });
      put("path", { d: P(proj), fill: "none", stroke: ORANGE, "stroke-width": 1.3, "stroke-opacity": .75 });
      label([END, 0.05, S + 0.25], L("복소평면", "complex plane"), { class: "f3-lbl strong" });

      // time axis with ticks
      put("path", { d: P([[-L3 - 0.4, 0, 0], [END, 0, 0]]), class: "f3-axis strong" });
      const op = Math.max(0, Math.min(1, (along() - 0.25) / 0.35));
      if (op > 0) {
        for (let s = 0; s <= T + 1e-9; s += 0.5) { put("path", { d: P([[TX(s), 0, -0.08], [TX(s), 0, 0.08]]), class: "f3-axis strong" }); label([TX(s), 0, -0.35], `${s}s`, { opacity: op }); }
        label([-L3 - 0.55, 0, 0.15], L("시간 →", "time →"), { "text-anchor": "end", opacity: op });
      }

      // the helix (ghost for the not-yet-wound part)
      put("path", { d: P(ghost), fill: "none", stroke: "currentColor", "stroke-opacity": .12, "stroke-width": 1.2 });
      put("path", { d: P(pts), fill: "none", stroke: ORANGE, "stroke-width": 2.2 });

      // needle tip at every signal peak: in step they line up on one side, out of step they scatter
      const peaks = [];
      for (let k = 0; k / SIGF <= tNow + 1e-9; k++) peaks.push(helixPt(k / SIGF));
      if (peaks.length > 1 && Math.abs(f - SIGF) < 0.08) put("path", { d: P([peaks[0], peaks[peaks.length - 1]]), stroke: ORANGE, "stroke-width": 1.2, "stroke-dasharray": "2 4" });
      peaks.forEach((p) => {
        const a = project(p), b = project([END, p[1], p[2]]);
        put("circle", { cx: b[0], cy: b[1], r: 4, fill: ORANGE, "fill-opacity": .8 });
        put("circle", { cx: a[0], cy: a[1], r: 5.5, fill: ORANGE, stroke: "var(--paper, #fff)", "stroke-width": 1.8 });
      });

      // needle at the current time + its shadow on the screen
      if (n) {
        const p = pts[pts.length - 1], a = project([p[0], 0, 0]), b = project(p), c = project([END, p[1], p[2]]);
        put("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: ORANGE, "stroke-width": 3, "stroke-linecap": "round" });
        put("line", { x1: b[0], y1: b[1], x2: c[0], y2: c[1], stroke: ORANGE, "stroke-width": 1, "stroke-dasharray": "3 4", "stroke-opacity": .6 });
        put("circle", { cx: b[0], cy: b[1], r: 4.5, fill: ORANGE });
      }
      // balance point on the screen
      const o = project([END, 0, 0]), q = project([END, com[0], com[1]]);
      put("line", { x1: o[0], y1: o[1], x2: q[0], y2: q[1], stroke: BLUE, "stroke-width": 3 });
      put("circle", { cx: q[0], cy: q[1], r: 7, fill: BLUE, stroke: "var(--paper, #fff)", "stroke-width": 2 });

      // caption
      const dist = Math.hypot(com[0], com[1]);
      const inStep = Math.abs(f - SIGF) < 0.08 || Math.abs(f) < 0.08;
      const what = {
        iso: L("바늘(주황)이 시간축을 따라 앞으로 나아가면서 돌아, <b>용수철 같은 나선</b>을 그립니다. 나선이 굵어지는 곳은 뒤 벽의 신호(회색)가 큰 곳이고, 주황 점은 신호가 가장 클 때의 바늘 끝입니다. 오른쪽 화면은 이 나선을 시간축 끝에서 들여다본 그림자입니다.",
               "The needle (orange) turns as it moves along the time axis, tracing a <b>spring-like helix</b>. The helix bulges where the signal on the back wall (gray) is large, and the orange dots mark the needle tip at each signal peak. The screen on the right is the helix's shadow, seen from the end of the time axis."),
        side: L("옆에서 보면 나선(주황)이 뒤 벽의 신호(회색)가 클 때 굵어지고 작을 때 가늘어집니다. 바늘 길이가 곧 신호 크기이기 때문입니다.",
                "From the side, the helix (orange) bulges where the signal on the back wall (gray) is large and narrows where it is small, because the needle's length is the signal's size."),
        end: L("시간축 끝에서 들여다보면 나선이 한 판 위에 겹쳐 보입니다. 이것이 2D에서 본 <b>감은 모양</b>이고, 파란 점이 그 <b>균형점</b>입니다.",
               "Looking down the time axis, the whole helix piles up on one plane. That is the <b>wound shape</b> from the 2D steps, and the blue dot is its <b>balance point</b>."),
      }[view] || L("드래그해서 자유롭게 돌려 볼 수 있습니다. 오른쪽 화면이 시간축 끝에서 본 복소평면입니다.", "Drag to rotate freely. The screen on the right is the complex plane seen from the end of the time axis.");
      const verdict = tNow < T - 1e-6 ? "" : inStep && f > 0.1
        ? L(`<b>f = ${f.toFixed(2)} Hz는 신호의 박자와 같습니다.</b> 주황 점들이 시간축과 나란히 <b>한 줄</b>로 늘어서고(같은 쪽으로 불룩), 화면에서는 한 점에 겹칩니다. 그래서 균형점이 가운데에서 ${dist.toFixed(2)}만큼 떨어집니다 → 이 주파수 성분이 있습니다.`,
            `<b>f = ${f.toFixed(2)} Hz matches the signal's rhythm.</b> The orange dots line up in <b>one row</b> parallel to the time axis (bulging to the same side) and land on a single spot on the screen, so the balance point sits ${dist.toFixed(2)} from the middle → this frequency is present.`)
        : L(`f = ${f.toFixed(2)} Hz는 신호의 박자(3 Hz)와 다릅니다. 주황 점들이 시간축 둘레로 흩어져 불룩한 부분이 서로 상쇄되고, 균형점이 가운데 근처(${dist.toFixed(2)})에 있습니다.`,
            `f = ${f.toFixed(2)} Hz differs from the signal's rhythm (3 Hz). The orange dots scatter around the time axis, the bulges cancel out, and the balance point stays near the middle (${dist.toFixed(2)}).`);
      cap.innerHTML = `${what}${verdict ? `<p>${verdict}</p>` : ""}`;
      fl.innerHTML = L(`바늘 속도 <b>f = ${f.toFixed(2)} Hz</b>`, `Needle speed <b>f = ${f.toFixed(2)} Hz</b>`);
      viewBtns.forEach(([k, b]) => b.classList.toggle("on", k === view));
      play.textContent = winding ? L("❚❚ 멈춤", "❚❚ Stop") : L("▶ 감기", "▶ Wind");
    }

    /* animation: camera moves between views; ▶ winds the helix from t = 0 */
    let raf = 0, last = 0, winding = false, cam = null;
    function loop(now) {
      if (!root.isConnected && last) return;
      const dt = last ? Math.min(now - last, 50) / 1000 : 0; last = now;
      if (cam) {
        cam.p = Math.min(1, cam.p + dt / 0.9);
        const e = cam.p < .5 ? 2 * cam.p * cam.p : 1 - Math.pow(-2 * cam.p + 2, 2) / 2;
        yaw = cam.y0 + (cam.y1 - cam.y0) * e; pitch = cam.p0 + (cam.p1 - cam.p0) * e;
        if (cam.p >= 1) cam = null;
      }
      if (winding) { tNow += dt * T / 6; if (tNow >= T) { tNow = T; winding = false; } }
      draw();
      if (cam || winding) raf = requestAnimationFrame(loop); else last = 0;
    }
    const kick = () => { cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(loop); };
    function setView(k) { view = k; cam = { p: 0, y0: yaw, p0: pitch, y1: VIEWS[k].yaw, p1: VIEWS[k].pitch }; kick(); }
    play.addEventListener("click", () => { if (winding) { winding = false; draw(); return; } winding = true; tNow = 0; kick(); });
    slider.addEventListener("input", (e) => { f = +e.target.value; draw(); });

    // drag to rotate
    let drag = null;
    svg.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, yaw, pitch }; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); });
    svg.addEventListener("pointermove", (e) => {
      if (!drag) return;
      yaw = drag.yaw + (e.clientX - drag.x) / 160;
      pitch = Math.max(-1.2, Math.min(1.35, drag.pitch + (e.clientY - drag.y) / 160));
      cam = null; view = "free"; draw();
    });
    const stop = () => { drag = null; };
    svg.addEventListener("pointerup", stop); svg.addEventListener("pointercancel", stop);

    draw();
    return root;
  };

  /* ---------- Fourier transform, explained in five small animated steps ---------- */
  reg.FourierSteps = function () {
    const T = 2, SIGF = 3;                       // a 3 Hz signal, 2 seconds long
    const x = (t) => 1 + Math.cos(2 * Math.PI * SIGF * t);
    const R = 58;                                // px per unit of signal
    const ORANGE = "#f26d0f", BLUE = "#3b82c4";

    const STEPS = [
      { title: L("바늘이 돈다", "A spinning needle"),
        text: L("먼저 시계 바늘 하나를 떠올려 보세요. 이 바늘은 1초에 <b>f</b>바퀴, 시계 방향으로 돕니다. 푸리에 변환 식의 \\(e^{-j2\\pi ft}\\)가 바로 이 <b>도는 바늘</b>입니다. 복소평면은 바늘이 도는 <b>판</b>일 뿐입니다.",
                "Picture the hand of a clock. It turns clockwise <b>f</b> times per second. In the Fourier transform, \\(e^{-j2\\pi ft}\\) is exactly this <b>spinning needle</b>. The complex plane is just the <b>dial</b> it spins on.") },
      { title: L("바늘 길이 = 신호 크기", "Needle length = signal size"),
        text: L("이제 바늘의 길이를 신호에 맞춰 바꿉니다. 왼쪽 신호가 크면 바늘이 길어지고, 작으면 짧아집니다. 바늘 끝이 지나간 자리를 이으면 오른쪽 같은 <b>꽃 모양</b>이 생깁니다. 이것이 \\(x(t)\\cdot e^{-j2\\pi ft}\\), 곧 신호를 판 위에 <b>감은 모양</b>입니다.",
                "Now let the needle's length follow the signal: long when the signal on the left is large, short when it is small. Joining the points its tip passes through draws the <b>flower shape</b> on the right. That is \\(x(t)\\cdot e^{-j2\\pi ft}\\): the signal <b>wound around the dial</b>.") },
      { title: L("균형점 찾기", "Find the balance point"),
        text: L("감은 모양 위의 점마다 똑같은 무게의 구슬을 올려 놓는다고 생각해 보세요. 판이 기울지 않는 <b>균형점</b>(파란 점)이 바로 적분(평균)입니다. 이 경우 구슬이 사방에 고르게 퍼져 있어서 균형점은 <b>한가운데</b>에 있습니다 → 이 속도(1 Hz)의 성분은 <b>없습니다</b>.",
                "Imagine placing a bead of equal weight on every point of the shape. The spot where the dial balances (the blue dot) is the integral, i.e. the average. Here the beads are spread evenly in all directions, so the balance point sits <b>right in the middle</b> → there is <b>no</b> component at this speed (1 Hz).") },
      { title: L("박자가 맞으면 한쪽으로 쏠린다", "In step, it tips to one side"),
        text: L("그네를 밀 때 박자가 맞으면 그네가 점점 높이 올라가죠. 바늘 속도가 신호의 박자(3 Hz)와 같으면, 신호가 가장 클 때(주황 점)마다 바늘이 <b>늘 같은 방향</b>을 가리킵니다. 그래서 모양이 한쪽으로 쏠리고 균형점이 가운데에서 <b>멀어집니다</b>. 박자가 다르면(왼쪽) 주황 점이 사방으로 흩어져 서로 상쇄됩니다.",
                "When you push a swing in time with its rhythm, it goes higher and higher. If the needle spins at the signal's own rhythm (3 Hz), it points <b>the same way</b> every time the signal peaks (orange dots). The shape tips to one side and the balance point moves <b>away from the middle</b>. Out of step (left), the orange dots scatter all around and cancel out.") },
      { title: L("모든 속도로 해 보면 = 푸리에 변환", "Try every speed = the Fourier transform"),
        text: L("바늘 속도 f를 0부터 천천히 올리면서, 균형점이 가운데에서 <b>얼마나 떨어지는지</b>를 오른쪽에 기록합니다. 신호에 들어 있는 박자(3 Hz)에서만 봉우리가 솟습니다. 이 기록이 <b>주파수 스펙트럼 \\(|X(f)|\\)</b>입니다. (0 Hz의 봉우리는 신호의 평균값입니다.)",
                "Slowly raise the needle speed f from 0 and record on the right <b>how far</b> the balance point is from the middle. A peak rises only at the rhythm the signal actually contains (3 Hz). That record is the <b>frequency spectrum \\(|X(f)|\\)</b>. (The peak at 0 Hz is the signal's average value.)") },
    ];

    const root = h("div", "fs");
    const nav = h("div", "fs-nav");
    const pills = STEPS.map((s, i) => { const b = h("button", "fs-pill"); b.innerHTML = `<span>${i + 1}</span>${s.title}`; b.addEventListener("click", () => go(i)); nav.appendChild(b); return b; });
    root.appendChild(nav);
    const svg = svgEl("svg", { viewBox: "0 0 640 300", class: "fs-svg", role: "img" });
    root.appendChild(svg);
    const cap = h("div", "fs-cap");
    root.appendChild(cap);
    const ctr = h("div", "fs-ctr");
    const prev = h("button", "fftb-btn", L("‹ 이전", "‹ Back"));
    const replay = h("button", "fftb-btn", L("↺ 다시 보기", "↺ Replay"));
    const next = h("button", "fftb-btn primary", L("다음 ›", "Next ›"));
    ctr.append(prev, h("span", "fftb-sp"), replay, next);
    root.appendChild(ctr);
    prev.addEventListener("click", () => go(step - 1));
    next.addEventListener("click", () => go(step + 1));
    replay.addEventListener("click", () => go(step));

    /* drawing helpers (everything is redrawn each frame) */
    const g = svgEl("g", {}, svg);
    const add = (tag, a) => svgEl(tag, a, g);
    const text = (x0, y0, s, cls = "fs-lbl", anchor = "middle") => { const t = add("text", { x: x0, y: y0, class: cls, "text-anchor": anchor }); t.textContent = s; return t; };
    function dial(cx, cy, r = 128) {
      add("circle", { cx, cy, r, class: "fs-dial" });
      add("path", { d: `M${cx - r} ${cy} H${cx + r} M${cx} ${cy - r} V${cy + r}`, class: "fs-cross" });
    }
    const pt = (cx, cy, len, ang) => [cx + len * Math.cos(ang), cy - len * Math.sin(ang)];
    function wound(cx, cy, f, upto, step = 0.004) {
      let d = "", sx = 0, sy = 0, n = 0, tip = [cx, cy];
      for (let t = 0; t <= upto + 1e-9; t += step) {
        const p = pt(cx, cy, x(t) * R, -2 * Math.PI * f * t);
        d += (n ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1);
        sx += p[0]; sy += p[1]; n++; tip = p;
      }
      return { d, com: n ? [sx / n, sy / n] : [cx, cy], tip };
    }
    function timeGraph(x0, y0, w, hgt, upto) { // signal on the left, drawn up to `upto` seconds
      add("path", { d: `M${x0} ${y0} H${x0 + w}`, class: "fs-cross" });
      const X = (t) => x0 + (t / T) * w, Y = (v) => y0 - (v / 2) * hgt;
      let all = "", part = "";
      for (let t = 0; t <= T + 1e-9; t += 0.005) { const s = `${t ? "L" : "M"}${X(t).toFixed(1)} ${Y(x(t)).toFixed(1)}`; all += s; if (t <= upto) part += s; }
      add("path", { d: all, class: "fs-sig ghost" });
      add("path", { d: part, class: "fs-sig" });
      return [X(upto), Y(x(upto))];
    }

    const DUR = [6, 7, 7, 8, 9]; // seconds per step animation
    function frame(i, s) {        // s = seconds since the step started
      g.textContent = "";
      const p = Math.min(1, s / DUR[i]);
      if (i === 0) {
        const cx = 320, cy = 150, f = 0.5, ang = -2 * Math.PI * f * s;
        dial(cx, cy);
        add("circle", { cx, cy, r: R * 1.6, class: "fs-path" });
        const [tx, ty] = pt(cx, cy, R * 1.6, ang);
        add("line", { x1: cx, y1: cy, x2: tx, y2: ty, class: "fs-needle" });
        add("circle", { cx: tx, cy: ty, r: 6, fill: ORANGE });
        add("circle", { cx, cy, r: 4, class: "fs-hub" });
        text(cx, 292, L(`1초에 f바퀴 · 지금까지 ${(f * s).toFixed(1)}바퀴`, `f turns per second · ${(f * s).toFixed(1)} turns so far`));
        text(cx + 150, 40, L("시계 방향 ↻", "clockwise ↻"), "fs-lbl dim");
      } else if (i === 1) {
        const t = p * T, f = 1;
        text(160, 34, L("① 신호 x(t)", "① Signal x(t)"), "fs-lbl dim");
        const [mx, my] = timeGraph(30, 200, 260, 120, t);
        add("line", { x1: mx, y1: 200, x2: mx, y2: my, class: "fs-len" });
        add("circle", { cx: mx, cy: my, r: 5, fill: ORANGE });
        const cx = 470, cy = 150; dial(cx, cy);
        text(cx, 34, L("② 판 위에 감은 모양", "② Wound around the dial"), "fs-lbl dim");
        const w = wound(cx, cy, f, t);
        add("path", { d: w.d, class: "fs-wound" });
        add("line", { x1: cx, y1: cy, x2: w.tip[0], y2: w.tip[1], class: "fs-needle" });
        add("circle", { cx: w.tip[0], cy: w.tip[1], r: 5, fill: ORANGE });
        text(470, 292, L("신호가 크면 바늘이 길고, 작으면 짧습니다", "Big signal → long needle, small signal → short needle"));
      } else if (i === 2) {
        const cx = 320, cy = 150, f = 1, t = p * T;
        dial(cx, cy);
        add("path", { d: wound(cx, cy, f, T).d, class: "fs-wound ghost" });
        for (let k = 0; k <= 60 * p; k++) { const tt = (k / 60) * T; const q = pt(cx, cy, x(tt) * R, -2 * Math.PI * f * tt); add("circle", { cx: q[0], cy: q[1], r: 3.2, class: "fs-bead" }); }
        const w = wound(cx, cy, f, Math.max(t, 0.01));
        add("line", { x1: cx, y1: cy, x2: w.com[0], y2: w.com[1], class: "fs-com-line" });
        add("circle", { cx: w.com[0], cy: w.com[1], r: 8, fill: BLUE, class: "fs-com" });
        text(w.com[0] + 14, w.com[1] - 12, L("균형점", "balance point"), "fs-lbl blue", "start");
        text(cx, 292, p < 1 ? L("구슬을 하나씩 올려 놓는 중…", "Placing the beads one by one…") : L("균형점이 거의 한가운데 → 1 Hz 성분은 없음", "Balance point ≈ middle → no 1 Hz component"));
      } else if (i === 3) {
        const t = p * T;
        [[170, 2.3, L("f = 2.3 Hz · 박자가 안 맞음", "f = 2.3 Hz · out of step")], [470, 3, L("f = 3 Hz · 박자가 맞음", "f = 3 Hz · in step")]].forEach(([cx, f, label]) => {
          const cy = 150; dial(cx, cy, 118);
          const w = wound(cx, cy, f, Math.max(t, 0.01));
          add("path", { d: w.d, class: "fs-wound" });
          for (let k = 0; k / SIGF <= t + 1e-9; k++) { const q = pt(cx, cy, x(k / SIGF) * R, -2 * Math.PI * f * k / SIGF); add("circle", { cx: q[0], cy: q[1], r: 6, fill: ORANGE, class: "fs-peak" }); }
          add("line", { x1: cx, y1: cy, x2: w.com[0], y2: w.com[1], class: "fs-com-line" });
          add("circle", { cx: w.com[0], cy: w.com[1], r: 7, fill: BLUE, class: "fs-com" });
          text(cx, 292, label, f === 3 ? "fs-lbl strong" : "fs-lbl");
        });
        text(320, 24, L("주황 점 = 신호가 가장 클 때 바늘 끝의 위치", "Orange dots = where the needle points at each signal peak"), "fs-lbl dim");
      } else {
        const fNow = 0.05 + p * 5.95, cx = 160, cy = 150;
        dial(cx, cy, 118);
        const w = wound(cx, cy, fNow, T, 0.003);
        add("path", { d: w.d, class: "fs-wound" });
        add("line", { x1: cx, y1: cy, x2: w.com[0], y2: w.com[1], class: "fs-com-line" });
        add("circle", { cx: w.com[0], cy: w.com[1], r: 7, fill: BLUE, class: "fs-com" });
        text(cx, 292, `f = ${fNow.toFixed(2)} Hz`, "fs-lbl strong");
        // spectrum recorded so far
        const x0 = 330, y0 = 250, wdt = 290, hgt = 190, FX = (f) => x0 + (f / 6) * wdt;
        add("path", { d: `M${x0} ${y0} H${x0 + wdt}`, class: "fs-cross" });
        for (let k = 0; k <= 6; k++) text(FX(k), y0 + 18, String(k), "fs-lbl dim");
        text(x0 + wdt, y0 + 36, "f (Hz)", "fs-lbl dim", "end");
        text(x0 + wdt / 2, 34, L("균형점까지의 거리 = |X(f)|", "Distance to balance point = |X(f)|"), "fs-lbl dim");
        let d = "";
        for (let f = 0.05; f <= fNow + 1e-9; f += 0.03) {
          const c = wound(0, 0, f, T, 0.01).com; const v = Math.hypot(c[0], c[1]) / R;
          d += `${d ? "L" : "M"}${FX(f).toFixed(1)} ${(y0 - v * hgt).toFixed(1)}`;
        }
        add("path", { d, class: "fs-spec" });
        const v = Math.hypot(w.com[0] - cx, w.com[1] - cy) / R;
        add("circle", { cx: FX(fNow), cy: y0 - v * hgt, r: 5, fill: BLUE });
        if (fNow > 3.1) text(FX(3), y0 - 0.5 * hgt - 12, L("3 Hz 발견!", "Found 3 Hz!"), "fs-lbl strong");
      }
    }

    let step = 0, start = 0, raf = 0;
    function loop(now) {
      if (!root.isConnected && start) return;
      if (!start) start = now;
      const s = (now - start) / 1000;
      frame(step, s);
      if (s < DUR[step] + 0.1 || step === 0) raf = requestAnimationFrame(loop);
    }
    function go(i) {
      step = Math.max(0, Math.min(STEPS.length - 1, i));
      pills.forEach((b, k) => { b.classList.toggle("on", k === step); b.classList.toggle("past", k < step); });
      cap.innerHTML = `<b>${step + 1}. ${STEPS[step].title}</b><p>${STEPS[step].text}</p>`;
      if (window.DILRender && window.DILRender.typeset) window.DILRender.typeset(cap);
      prev.disabled = step === 0; next.disabled = step === STEPS.length - 1;
      cancelAnimationFrame(raf); start = 0; raf = requestAnimationFrame(loop);
    }
    go(0);
    return root;
  };

  /* ---------- Fourier transform as winding a signal around the origin ---------- */
  reg.FourierWinding = function (A) {
    const T = 4, S = 1600, FMAX = 8; // seconds shown, samples, max winding frequency
    const SIGNALS = {
      one: { label: L("3 Hz 코사인", "3 Hz cosine"), f: (t) => 1 + Math.cos(2 * Math.PI * 3 * t) },
      two: { label: "2 Hz + 5 Hz", f: (t) => 1 + 0.7 * Math.cos(2 * Math.PI * 2 * t) + 0.5 * Math.cos(2 * Math.PI * 5 * t) },
      voice: { label: L("기본음 2 Hz + 배음 4·6 Hz", "Fundamental 2 Hz + harmonics 4·6 Hz"), f: (t) => 1 + 0.6 * Math.cos(2 * Math.PI * 2 * t) + 0.35 * Math.cos(2 * Math.PI * 4 * t) + 0.2 * Math.cos(2 * Math.PI * 6 * t) },
    };
    let sig = A.signal && SIGNALS[A.signal] ? A.signal : "one";
    let f = A.f != null ? +A.f : 1.2, wind = 1; // wind: fraction of the signal wrapped (0..1)
    let xs, spec, ymax;

    function compute() {
      xs = Array.from({ length: S }, (_, k) => SIGNALS[sig].f((k / S) * T));
      ymax = Math.max(...xs.map(Math.abs));
      spec = [];
      for (let k = 0; k <= 400; k++) spec.push([(k / 400) * FMAX, Math.hypot(...center((k / 400) * FMAX, 1))]);
    }
    function center(freq, frac) { // (1/t) ∫ x(t) e^{-j2πft} dt over the wrapped part
      const n = Math.max(1, Math.round(S * frac));
      let re = 0, im = 0;
      for (let k = 0; k < n; k++) { const a = -2 * Math.PI * freq * (k / S) * T; re += xs[k] * Math.cos(a); im += xs[k] * Math.sin(a); }
      return [re / n, im / n];
    }

    const root = h("div", "fw");
    const grid = h("div", "fw-grid");
    root.appendChild(grid);
    const panel = (title) => { const p = h("div", "fw-panel"); p.appendChild(h("div", "fw-title", title)); grid.appendChild(p); return p; };

    // 1. time domain
    const pT = panel(L("① 신호 x(t)", "① Signal x(t)"));
    const sT = svgEl("svg", { viewBox: "0 0 300 170", class: "fw-svg" }, pT);
    svgEl("line", { x1: 10, y1: 85, x2: 295, y2: 85, class: "fw-axis" }, sT);
    const tCurve = svgEl("path", { class: "fw-sig" }, sT);
    const tDone = svgEl("path", { class: "fw-sig on" }, sT);
    const tMark = svgEl("circle", { r: 4.5, class: "fw-pen" }, sT);
    svgEl("text", { x: 292, y: 100, "text-anchor": "end", class: "fw-lbl" }, sT).textContent = L(`t (0 ~ ${T}초)`, `t (0 – ${T} s)`);

    // 2. complex plane
    const pC = panel(L("② 판 위에 감은 모양", "② Wound around the dial"));
    const sC = svgEl("svg", { viewBox: "-150 -150 300 300", class: "fw-svg sq" }, pC);
    svgEl("path", { d: "M-140 0 H140 M0 -140 V140", class: "fw-axis" }, sC);
    svgEl("text", { x: 136, y: -6, "text-anchor": "end", class: "fw-lbl" }, sC).textContent = "Re";
    svgEl("text", { x: 6, y: -130, class: "fw-lbl" }, sC).textContent = "Im";
    const cCurve = svgEl("path", { class: "fw-wind" }, sC);
    const cArm = svgEl("line", { x1: 0, y1: 0, class: "fw-arm" }, sC);
    const cPen = svgEl("circle", { r: 4.5, class: "fw-pen" }, sC);
    const cVec = svgEl("line", { x1: 0, y1: 0, class: "fw-vec" }, sC);
    const cDot = svgEl("circle", { r: 7, class: "fw-com" }, sC);
    svgEl("circle", { r: 2.5, class: "fw-origin" }, sC);

    // 3. frequency domain
    const pF = panel(L("③ 균형점까지의 거리 = |X(f)|", "③ Distance to the balance point = |X(f)|"));
    const sF = svgEl("svg", { viewBox: "0 0 300 170", class: "fw-svg" }, pF);
    svgEl("line", { x1: 20, y1: 150, x2: 295, y2: 150, class: "fw-axis" }, sF);
    for (let k = 0; k <= FMAX; k++) svgEl("text", { x: 20 + (k / FMAX) * 270, y: 165, "text-anchor": "middle", class: "fw-lbl" }, sF).textContent = k;
    const fCurve = svgEl("path", { class: "fw-spec" }, sF);
    const fLine = svgEl("line", { y1: 150, y2: 12, class: "fw-fline" }, sF);
    const fDot = svgEl("circle", { r: 5, class: "fw-com" }, sF);
    svgEl("text", { x: 292, y: 142, "text-anchor": "end", class: "fw-lbl" }, sF).textContent = "f (Hz)";

    const info = h("div", "fw-info");
    root.appendChild(info);

    // controls
    const ctr = h("div", "fw-controls");
    const fLabel = h("label", "fw-flabel");
    const slider = h("input"); Object.assign(slider, { type: "range", min: 0, max: FMAX, step: 0.01 }); slider.value = f;
    const sweepBtn = h("button", "fftb-btn primary", L("▶ 주파수 훑기", "▶ Sweep frequency"));
    const windBtn = h("button", "fftb-btn", L("↻ 감는 과정 보기", "↻ Watch the winding"));
    const sel = h("select", "fftb-select");
    for (const [k, v] of Object.entries(SIGNALS)) { const o = h("option", null, v.label); o.value = k; sel.appendChild(o); }
    sel.value = sig;
    const row1 = h("div", "fw-row"); row1.append(fLabel, slider);
    const row2 = h("div", "fw-row"); row2.append(sweepBtn, windBtn, h("span", "fftb-sp"), sel);
    ctr.append(row1, row2);
    root.appendChild(ctr);

    const R = () => 120 / ymax;
    function draw() {
      // time domain
      const tx = (k) => 10 + (k / S) * 285, ty = (v) => 85 - (v / ymax) * 70;
      let d = "";
      for (let k = 0; k < S; k += 2) d += `${k ? "L" : "M"}${tx(k).toFixed(1)} ${ty(xs[k]).toFixed(1)}`;
      tCurve.setAttribute("d", d);
      const n = Math.max(1, Math.round(S * wind));
      let dd = "";
      for (let k = 0; k < n; k += 2) dd += `${k ? "L" : "M"}${tx(k).toFixed(1)} ${ty(xs[k]).toFixed(1)}`;
      tDone.setAttribute("d", dd);
      tMark.setAttribute("cx", tx(n - 1)); tMark.setAttribute("cy", ty(xs[n - 1]));
      tMark.style.display = wind < 1 ? "" : "none";

      // complex plane
      let dc = "", px = 0, py = 0;
      for (let k = 0; k < n; k += 2) {
        const a = -2 * Math.PI * f * (k / S) * T, r = xs[k] * R();
        px = r * Math.cos(a); py = -r * Math.sin(a);
        dc += `${k ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
      }
      cCurve.setAttribute("d", dc);
      const showPen = wind < 1;
      cArm.style.display = cPen.style.display = showPen ? "" : "none";
      cArm.setAttribute("x2", px); cArm.setAttribute("y2", py);
      cPen.setAttribute("cx", px); cPen.setAttribute("cy", py);
      const [gr, gi] = center(f, wind);
      const gx = gr * R(), gy = -gi * R();
      cDot.setAttribute("cx", gx); cDot.setAttribute("cy", gy);
      cVec.setAttribute("x2", gx); cVec.setAttribute("y2", gy);

      // spectrum
      const smax = Math.max(...spec.map((p) => p[1])) || 1;
      const fx = (v) => 20 + (v / FMAX) * 270, fy = (v) => 150 - (v / smax) * 130;
      fCurve.setAttribute("d", spec.map(([q, v], k) => `${k ? "L" : "M"}${fx(q).toFixed(1)} ${fy(v).toFixed(1)}`).join(""));
      fLine.setAttribute("x1", fx(f)); fLine.setAttribute("x2", fx(f));
      const mag = Math.hypot(...center(f, 1));
      fDot.setAttribute("cx", fx(f)); fDot.setAttribute("cy", fy(mag));
      fDot.style.display = wind < 1 ? "none" : "";

      fLabel.innerHTML = L(`바늘 속도 <b>f = ${f.toFixed(2)} Hz</b>`, `Needle speed <b>f = ${f.toFixed(2)} Hz</b>`);
      const peak = spec.some(([q, v]) => Math.abs(q - f) < 0.06 && v > 0.08 && q > 0.2) && mag > 0.08;
      const msg = wind < 1
        ? L(`<b>${(wind * T).toFixed(2)}초</b>까지 감는 중입니다. 바늘(주황)의 길이는 신호의 크기이고, 1초에 ${f.toFixed(2)}바퀴 시계 방향으로 돕니다. 파란 점은 지금까지 그린 모양의 균형점입니다.`,
            `Winding up to <b>${(wind * T).toFixed(2)} s</b>. The needle (orange) is as long as the signal is large and turns clockwise ${f.toFixed(2)} times per second. The blue dot is the balance point of the shape drawn so far.`)
        : f < 0.2
          ? L(`<b>f ≈ 0 Hz</b>: 바늘이 거의 돌지 않으니 균형점은 신호의 평균값(직류 성분)입니다.`, `<b>f ≈ 0 Hz</b>: the needle barely turns, so the balance point is the signal's average (the DC component).`)
          : peak
            ? L(`<b>박자가 맞습니다: 신호에 ${f.toFixed(2)} Hz 성분이 있습니다.</b> 신호가 클 때마다 바늘이 같은 방향을 가리켜 모양이 한쪽으로 쏠리고, 균형점이 가운데에서 멀어집니다 → 봉우리.`,
                `<b>In step: the signal has a ${f.toFixed(2)} Hz component.</b> Every time the signal peaks, the needle points the same way, so the shape tips to one side and the balance point moves away from the middle → a peak.`)
            : L(`박자가 맞지 않습니다. 모양이 사방으로 고르게 퍼져 균형점이 가운데 근처에 머뭅니다 → 이 성분은 거의 없습니다.`, `Out of step. The shape spreads evenly in all directions, so the balance point stays near the middle → almost none of this component.`);
      info.innerHTML = `${msg}<span class="fw-num">X(f)/T = ${fmt(C(...center(f, wind)))}, &nbsp;|X(f)|/T = ${Math.hypot(...center(f, wind)).toFixed(3)}</span>`;
      sweepBtn.textContent = mode === "sweep" ? L("❚❚ 멈춤", "❚❚ Stop") : L("▶ 주파수 훑기", "▶ Sweep frequency");
      windBtn.textContent = mode === "wind" ? L("❚❚ 멈춤", "❚❚ Stop") : L("↻ 감는 과정 보기", "↻ Watch the winding");
    }

    let mode = null, raf = 0, last = 0;
    function loop(t) {
      if (!root.isConnected && last) { mode = null; return; }
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (mode === "sweep") {
        f += dt / 1000 * 0.6;
        if (f >= FMAX) { f = FMAX; mode = null; }
        slider.value = f;
      } else if (mode === "wind") {
        wind += dt / 1000 / 5;
        if (wind >= 1) { wind = 1; mode = null; }
      }
      draw();
      if (mode) raf = requestAnimationFrame(loop); else last = 0;
    }
    function start(m) {
      if (mode === m) { mode = null; cancelAnimationFrame(raf); last = 0; draw(); return; }
      cancelAnimationFrame(raf); last = 0; mode = m;
      if (m === "sweep") { wind = 1; if (f >= FMAX - 0.01) f = 0; }
      if (m === "wind") wind = 0.002;
      raf = requestAnimationFrame(loop);
    }
    sweepBtn.addEventListener("click", () => start("sweep"));
    windBtn.addEventListener("click", () => start("wind"));
    slider.addEventListener("input", (e) => { f = +e.target.value; if (mode === "sweep") { mode = null; cancelAnimationFrame(raf); last = 0; } draw(); });
    sel.addEventListener("change", () => { sig = sel.value; compute(); draw(); });

    compute(); draw();
    return root;
  };

  /* ---------- FFT butterfly (radix-2, decimation in time) ---------- */
  reg.FFTButterfly = function (A) {
    const N = 8, STAGES = 3;
    const order = [0, 4, 2, 6, 1, 5, 3, 7]; // bit-reversed input order
    const SIGNALS = {
      square: { label: L("구형파 [1,1,1,1,0,0,0,0]", "Square [1,1,1,1,0,0,0,0]"), x: [1, 1, 1, 1, 0, 0, 0, 0] },
      impulse: { label: L("임펄스 [1,0,0,0,0,0,0,0]", "Impulse [1,0,0,0,0,0,0,0]"), x: [1, 0, 0, 0, 0, 0, 0, 0] },
      cosine: { label: L("코사인 cos(2πn/8)", "Cosine cos(2πn/8)"), x: Array.from({ length: 8 }, (_, n) => Math.round(Math.cos(2 * Math.PI * n / 8) * 1e6) / 1e6) },
      ramp: { label: L("증가 [0,1,2,…,7]", "Ramp [0,1,2,…,7]"), x: [0, 1, 2, 3, 4, 5, 6, 7] },
    };

    // butterflies in execution order
    const steps = [];
    for (let s = 1; s <= STAGES; s++) {
      const span = 1 << (s - 1), size = span * 2;
      for (let g = 0; g < N; g += size)
        for (let k = 0; k < span; k++) steps.push({ s, i: g + k, j: g + k + span, p: k * (N / size) });
    }

    let vals, current = A.signal && SIGNALS[A.signal] ? A.signal : "square";
    function compute() {
      const x = SIGNALS[current].x.map((v) => C(v));
      vals = [order.map((n) => x[n])];
      for (let s = 1; s <= STAGES; s++) {
        const prev = vals[s - 1], next = prev.slice();
        for (const st of steps.filter((t) => t.s === s)) {
          const wo = mul(twiddle(st.p, N), prev[st.j]);
          next[st.i] = add(prev[st.i], wo); next[st.j] = sub(prev[st.i], wo);
          st.E = prev[st.i]; st.O = prev[st.j]; st.WO = wo;
        }
        vals.push(next);
      }
      // direct DFT for the check at the end
      const direct = Array.from({ length: N }, (_, k) => x.reduce((acc, xn, n) => add(acc, mul(xn, twiddle(k * n, N))), C(0)));
      vals.err = Math.max(...direct.map((d, k) => Math.hypot(d.re - vals[STAGES][k].re, d.im - vals[STAGES][k].im)));
    }

    /* layout */
    const X0 = 96, DX = 200, Y0 = 46, DY = 50, W = 820, H = Y0 * 2 + DY * 7 + 10;
    const cx = (c) => X0 + c * DX, cy = (r) => Y0 + r * DY;

    const root = h("div", "fftb");
    const head = h("div", "fftb-head");
    const stageChips = h("div", "fftb-stages");
    const chipLabels = EN() ? ["Input (bit-reversed order)", "Stage 1 · 2-point DFT ×4", "Stage 2 · 4-point DFT ×2", "Stage 3 · 8-point DFT ×1"] : ["입력 (비트 반전 순서)", "1단계 · 2점 DFT ×4", "2단계 · 4점 DFT ×2", "3단계 · 8점 DFT ×1"];
    const chips = chipLabels.map((t) => { const c = h("span", "fftb-chip", t); stageChips.appendChild(c); return c; });
    head.appendChild(stageChips);
    root.appendChild(head);

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "fftb-svg", role: "img", "aria-label": L("N=8 FFT 버터플라이 다이어그램", "N=8 FFT butterfly diagram") });
    root.appendChild(svg);
    const gLines = svgEl("g", {}, svg), gLabels = svgEl("g", {}, svg), gDots = svgEl("g", {}, svg), gNodes = svgEl("g", {}, svg);

    // stage column captions
    ["x[n]", "Stage 1", "Stage 2", "Stage 3 = X[k]"].forEach((t, c) =>
      svgEl("text", { x: cx(c), y: 18, "text-anchor": "middle", class: "fftb-col" }, gLabels).textContent = t);

    // butterfly lines
    for (const st of steps) {
      const a = st.s - 1, b = st.s;
      const L = (r0, r1, kind) => svgEl("line", { x1: cx(a) + 7, y1: cy(r0), x2: cx(b) - 7, y2: cy(r1), class: "fftb-line " + kind }, gLines);
      st.lines = [L(st.i, st.i, "plus"), L(st.j, st.i, "plus"), L(st.i, st.j, "minus"), L(st.j, st.j, "minus")];
      const wx = cx(a) + 26, wy = cy(st.j) + 16;
      const wl = svgEl("text", { x: wx, y: wy, class: "fftb-w" }, gLabels);
      wl.innerHTML = `W<tspan dy="4" font-size="9">8</tspan><tspan dy="-11" font-size="9">${st.p}</tspan>`;
      const ml = svgEl("text", { x: cx(b) - 30, y: cy(st.j) + 17, class: "fftb-w" }, gLabels); ml.textContent = "−1";
      st.labels = [wl, ml];
    }

    // nodes + value texts
    const nodeVal = [];
    for (let c = 0; c <= STAGES; c++) {
      nodeVal.push([]);
      for (let r = 0; r < N; r++) {
        svgEl("circle", { cx: cx(c), cy: cy(r), r: 5.5, class: "fftb-node" }, gNodes);
        const t = svgEl("text", { x: cx(c) + (c === STAGES ? 14 : 0), y: cy(r) - 10, "text-anchor": c === STAGES ? "start" : "middle", class: "fftb-val" }, gNodes);
        nodeVal[c].push(t);
      }
    }
    order.forEach((n, r) => {
      const t = svgEl("text", { x: cx(0) - 16, y: cy(r) + 4, "text-anchor": "end", class: "fftb-io" }, gLabels);
      t.innerHTML = `x[${n}]`;
    });
    for (let r = 0; r < N; r++) {
      const t = svgEl("text", { x: W - 8, y: cy(r) + 4, "text-anchor": "end", class: "fftb-io" }, gLabels);
      t.textContent = `X[${r}]`;
    }

    // info panel + controls
    const panel = h("div", "fftb-panel");
    const info = h("div", "fftb-info");
    panel.appendChild(info);
    const controls = h("div", "fftb-controls");
    const playBtn = h("button", "fftb-btn primary", L("▶ 재생", "▶ Play"));
    const stepBtn = h("button", "fftb-btn", L("한 단계 ›", "Step ›"));
    const resetBtn = h("button", "fftb-btn", L("↺ 처음부터", "↺ Reset"));
    const sel = h("select", "fftb-select");
    for (const [k, v] of Object.entries(SIGNALS)) { const o = h("option", null, v.label); o.value = k; sel.appendChild(o); }
    sel.value = current;
    const speed = h("select", "fftb-select");
    [["0.5", L("느리게", "Slow")], ["1", L("보통", "Normal")], ["2", L("빠르게", "Fast")]].forEach(([v, t]) => { const o = h("option", null, t); o.value = v; speed.appendChild(o); });
    speed.value = "1";
    controls.append(playBtn, stepBtn, resetBtn, h("span", "fftb-sp"), sel, speed);
    root.append(panel, controls);

    /* animation state */
    let done = 0, phase = 0, playing = false, raf = 0, last = 0;
    const DUR = 1300;

    const animating = () => playing || phase > 0;
    const focus = () => (animating() ? done : done - 1);

    function setInfo() {
      if (focus() < 0) {
        info.innerHTML = L(`<b>입력을 비트 반전 순서로 배치합니다.</b> x[0], x[4], x[2], x[6], … 처럼 인덱스를 2진수로 뒤집은 순서(000→000, 001→100, …)로 놓으면 짝수/홀수 분해가 이웃한 두 점의 계산이 됩니다.`,
          `<b>The inputs are placed in bit-reversed order.</b> Ordering them as x[0], x[4], x[2], x[6], … — the index with its binary digits reversed (000→000, 001→100, …) — turns each even/odd split into a computation on two neighboring points.`);
        return;
      }
      if (done >= steps.length && !animating()) {
        const ok = vals.err < 1e-9;
        info.innerHTML = L(`<b>완료 · 3단계 × 4개 = 12번의 버터플라이</b>로 8점 DFT를 계산했습니다. 곱셈은 버터플라이마다 1번(W·O)이라 직접 계산(N² = 64번)보다 훨씬 적습니다.<br>`,
          `<b>Done · 3 stages × 4 = 12 butterflies</b> computed the 8-point DFT. Each butterfly needs one multiplication (W·O), far fewer than the direct computation (N² = 64).<br>`) +
          `<span class="${ok ? "ok" : "bad"}">${ok ? L("✓ DFT 정의식으로 직접 계산한 결과와 일치합니다.", "✓ Matches the result computed directly from the DFT definition.") : L("DFT 결과와 다릅니다.", "Does not match the DFT result.")}</span>`;
        return;
      }
      const f = focus(), st = steps[f];
      const w = twiddle(st.p, N);
      info.innerHTML = `<b>${L(`${st.s}단계 · 버터플라이 ${f + 1}/12`, `Stage ${st.s} · butterfly ${f + 1}/12`)}</b> — ${L("노드", "nodes")} ${st.i}, ${st.j} &nbsp;·&nbsp; W<sub>8</sub><sup>${st.p}</sup> = ${W_LABEL[st.p] || fmt(w)}
        <div class="fftb-eq"><span class="plus">${L("위", "Top")}: E + W·O = ${fmt(st.E)} + (${fmt(st.WO)}) = <b>${fmt(vals[st.s][st.i])}</b></span>
        <span class="minus">${L("아래", "Bottom")}: E − W·O = ${fmt(st.E)} − (${fmt(st.WO)}) = <b>${fmt(vals[st.s][st.j])}</b></span></div>`;
    }

    function paint() {
      const f = focus();
      const activeStage = done >= steps.length && !animating() ? 4 : f >= 0 ? steps[f].s : 0;
      chips.forEach((c, k) => { c.classList.toggle("on", k === activeStage || (activeStage === 4 && k === 3)); c.classList.toggle("past", k < activeStage); });
      // node values: column 0 always; others once their butterfly finished
      const known = Array.from({ length: STAGES + 1 }, (_, c) => new Array(N).fill(c === 0));
      steps.slice(0, done).forEach((st) => { known[st.s][st.i] = known[st.s][st.j] = true; });
      for (let c = 0; c <= STAGES; c++) for (let r = 0; r < N; r++) nodeVal[c][r].textContent = known[c][r] ? fmt(vals[c][r]) : "";
      gDots.textContent = "";
      steps.forEach((st, k) => {
        const state = k === f && done < steps.length + (animating() ? 0 : 1) && !(done >= steps.length && !animating()) ? "active" : k < done ? "done" : "todo";
        st.lines.forEach((l) => l.setAttribute("data-state", state));
        st.labels.forEach((l) => l.setAttribute("data-state", state));
        if (state === "active" && animating()) {
          const ease = phase < .5 ? 2 * phase * phase : 1 - Math.pow(-2 * phase + 2, 2) / 2;
          st.lines.forEach((l) => {
            const x1 = +l.getAttribute("x1"), y1 = +l.getAttribute("y1"), x2 = +l.getAttribute("x2"), y2 = +l.getAttribute("y2");
            svgEl("circle", { cx: x1 + (x2 - x1) * ease, cy: y1 + (y2 - y1) * ease, r: 4.5, class: "fftb-dot " + l.classList[1] }, gDots);
          });
        }
      });
      // highlight the two input/output nodes of the active butterfly
      gNodes.querySelectorAll("circle").forEach((c) => c.classList.remove("hot"));
      if (f >= 0 && !(done >= steps.length && !animating())) {
        const st = steps[f];
        const circles = gNodes.querySelectorAll("circle");
        [[st.s - 1, st.i], [st.s - 1, st.j], [st.s, st.i], [st.s, st.j]].forEach(([c, r]) => circles[c * N + r].classList.add("hot"));
      }
      playBtn.textContent = playing ? L("❚❚ 일시정지", "❚❚ Pause") : done >= steps.length ? L("▶ 다시 재생", "▶ Replay") : L("▶ 재생", "▶ Play");
      stepBtn.disabled = done >= steps.length;
      setInfo();
    }

    function tick(t) {
      if (!root.isConnected && last) { playing = false; return; }
      const dt = last ? t - last : 16; last = t;
      phase += dt * (+speed.value) / DUR;
      if (phase >= 1) { phase = 0; done++; if (done >= steps.length) { playing = false; } }
      paint();
      if (playing) raf = requestAnimationFrame(tick); else last = 0;
    }
    function play() {
      if (done >= steps.length) { done = 0; phase = 0; }
      playing = !playing;
      if (playing) { last = 0; raf = requestAnimationFrame(tick); } else { cancelAnimationFrame(raf); paint(); }
    }
    playBtn.addEventListener("click", play);
    stepBtn.addEventListener("click", () => {
      playing = false; cancelAnimationFrame(raf); last = 0;
      if (phase > 0) { phase = 0; done++; } else if (done < steps.length) { done++; }
      paint();
    });
    resetBtn.addEventListener("click", () => { playing = false; cancelAnimationFrame(raf); done = 0; phase = 0; last = 0; paint(); });
    sel.addEventListener("change", () => { current = sel.value; compute(); paint(); });

    compute();
    paint();
    return root;
  };
})();
