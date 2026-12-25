/**
 * The animation behind the four-scene page. One frame loop writes every transform; React only renders
 * the markup once. startStory() returns a function that stops everything.
 *
 * All image and video addresses are the originals, used as given and never re-hosted.
 */

declare global {
  interface Window {
    hiven?: { go: (scene: number, instant?: boolean) => boolean; readonly state: number };
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

const PANELS = ["hero", "bene", "handOut", "rows", "scene"] as const;
type Panel = (typeof PANELS)[number];

/* ---------- Cutouts: crop, then trim the pale halo off the edge ---------- */

const SRC = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2F";
type Cutout = { x: number; y: number; w: number; h: number; nw: number; url: string };
const JAR: Cutout = { x: 214, y: 158, w: 592, h: 680, nw: 1024,
  url: SRC + "hf_20261123_061027_50e61758-34cf-4e20-b115-380d40ae9a87.png&w=1024&q=85" };
const HAND: Cutout = { x: 0, y: 240, w: 858, h: 262, nw: 1024,
  url: SRC + "hf_20261123_061028_dd300bd1-4172-4809-abac-c1b9e7660381.png&w=1024&q=85" };
/** What the label in the jar's photo says, and the box it fills there, in the cut-out's own pixels. */
const NAME = { was: { x: 140, y: 258, w: 316, h: 88 }, says: "DASTRANJ", width: 292 };
const JAR_R = JAR.h / JAR.w, HAND_R = HAND.h / HAND.w;

function trimAlpha(px: Uint8ClampedArray, w: number, h: number) {
  let a = new Uint8ClampedArray(w * h);
  for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3];

  for (let pass = 0; pass < 2; pass++) {                 // erode 2 px
    const out = new Uint8ClampedArray(a.length);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      let m = a[i];
      if (x > 0 && a[i - 1] < m) m = a[i - 1];
      if (x < w - 1 && a[i + 1] < m) m = a[i + 1];
      if (y > 0 && a[i - w] < m) m = a[i - w];
      if (y < h - 1 && a[i + w] < m) m = a[i + w];
      out[i] = m;
    }
    a = out;
  }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {   // feather once
    let sum = a[i] * 4, n = 4;
    if (x > 0) { sum += a[i - 1]; n++; }
    if (x < w - 1) { sum += a[i + 1]; n++; }
    if (y > 0) { sum += a[i - w]; n++; }
    if (y < h - 1) { sum += a[i + w]; n++; }
    px[i * 4 + 3] = sum / n;
  }
}

/** Made once, then kept, so coming back to the page doesn't do it again. */
const made = new Map<string, Promise<string>>();

/**
 * The photo was taken with the brand's first name on the label. The paper is mended from the blank
 * strips above and below that word, column by column, and today's name is set in its place.
 */
function relabel(g: CanvasRenderingContext2D, font: string) {
  const { x, y, w, h } = NAME.was, strip = 6;
  const area = g.getImageData(x, y, w, h), px = area.data;
  const mean = (x0: number, y0: number, c: number) => {
    let sum = 0, n = 0;
    for (let yy = y0; yy < y0 + strip; yy++) for (let xx = Math.max(0, x0 - 5); xx <= Math.min(w - 1, x0 + 5); xx++, n++) sum += px[(yy * w + xx) * 4 + c];
    return sum / n;
  };
  for (let i = 0; i < w; i++) {
    const top = [0, 1, 2].map(c => mean(i, 0, c)), low = [0, 1, 2].map(c => mean(i, h - strip, c));
    for (let j = strip; j < h - strip; j++) {
      const t = (j - strip) / (h - 2 * strip), grain = (((i * 73 + j * 151) ^ (i * j)) % 7 - 3) * .6;
      for (let c = 0; c < 3; c++) px[(j * w + i) * 4 + c] = top[c] * (1 - t) + low[c] * t + grain;
    }
  }
  g.putImageData(area, x, y);
  g.fillStyle = "#33200f";
  g.textAlign = "center";
  g.font = `600 100px ${font}`;
  const size = 100 * NAME.width / g.measureText(NAME.says).width;
  g.font = `600 ${size}px ${font}`;
  g.fillText(NAME.says, x + w / 2, y + h / 2 + .354 * size);   // .354em is half of Playfair's capitals
}

function trimmed(o: Cutout) {
  let job = made.get(o.url);
  if (!job) {
    job = cut(o);
    made.set(o.url, job);
    job.catch(() => made.delete(o.url));
  }
  return job;
}

async function cut(o: Cutout) {
  const im = new Image();
  im.crossOrigin = "anonymous";
  im.src = o.url;
  await im.decode();
  const cv = document.createElement("canvas");
  cv.width = o.w; cv.height = o.h;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(im, o.x, o.y, o.w, o.h, 0, 0, o.w, o.h);
  const data = g.getImageData(0, 0, o.w, o.h);
  trimAlpha(data.data, o.w, o.h);
  g.putImageData(data, 0, 0);
  if (o.url === JAR.url) {
    const font = getComputedStyle(document.getElementById("mark")!).fontFamily;
    await document.fonts.load(`600 40px ${font}`, NAME.says).catch(() => {});
    relabel(g, font);
  }
  const blob = await new Promise<Blob | null>((ok) => cv.toBlob(ok, "image/webp", 0.92));
  if (!blob) throw new Error("canvas export failed");
  return URL.createObjectURL(blob);
}

/* ---------- Easing and channels ---------- */

type Ease = (x: number) => number;

function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const f = (a: number, b: number, t: number) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) {
      const d = f(x1, x2, t) - x;
      if (Math.abs(d) < 1e-6) break;
      if (d > 0) hi = t; else lo = t;
      t = (lo + hi) / 2;
    }
    return f(y1, y2, t);
  };
}
const EJ = bezier(.3, 0, .05, 1);      // jar moves
const EP = bezier(.3, 0, .15, 1);      // panels and fades
const EF = bezier(.25, .1, .25, 1);    // opacity
const EY = bezier(.5, 0, .1, 1);       // delayed drop
const EI = bezier(.5, 0, 0, 1);        // load intro

// A tweened value (always an array). Each segment is {to, delay, dur, ease}; dur and ease may be
// given per axis, which bends the path. A new run always starts from the live value.
type Segment = { to: number | number[]; delay?: number; dur?: number | number[]; ease?: Ease | Ease[] };

class Channel {
  v: number[];
  private q: { to: number[]; delay: number; dur: number | number[]; ease: Ease | Ease[] }[] = [];
  private from: number[] = [];
  private t0 = 0;
  constructor(...v: number[]) { this.v = v; }
  get value() { return this.v[0]; }
  snap(...v: number[]) { this.v = v; this.q = []; }
  run(...segs: Segment[]) {
    this.q = segs.map(g => ({ delay: 0, dur: 0, ease: EF, ...g, to: [g.to].flat() }));
    this.from = this.v.slice();
    this.t0 = performance.now();
  }
  tick(now: number) {
    while (this.q.length) {
      const g = this.q[0], at = (i: number) => Array.isArray(g.dur) ? g.dur[i] : g.dur;
      const t = now - this.t0 - g.delay, end = Math.max(...[g.dur].flat());
      if (t < end) {
        if (t > 0) this.v = g.to.map((to, i) => {
          const ease = Array.isArray(g.ease) ? g.ease[i] : g.ease;
          return this.from[i] + (to - this.from[i]) * (at(i) > 0 ? ease(t / at(i)) : 1);
        });
        return;
      }
      this.v = g.to.slice();
      this.from = this.v.slice();
      this.t0 += g.delay + end;
      this.q.shift();
    }
  }
}

// Resting values for each state. The jar comes from the layout keyframes K.
const REST: Record<Panel, number>[] = [
  { hero: 1, bene: 0, handOut: 0, rows: 0, scene: 0 },
  { hero: 0, bene: 0, handOut: 0, rows: 0, scene: 0 },
  { hero: 0, bene: 1, handOut: 0, rows: 1, scene: 0 },
  { hero: 0, bene: 1, handOut: 1, rows: 0, scene: 1 },
];

// Circle centres: x, y in the 1440x900 UI box; px as a fraction of the width in portrait.
const CHIPS = [
  { x: 230, y: 421, px: .25 },     // Acacia
  { x: 454, y: 268, px: .20 },     // Lavender
  { x: 720, y: 196, px: .50 },     // Honeycomb
  { x: 988, y: 278, px: .80 },     // Pollen
  { x: 1212, y: 439, px: .75 },    // Resin
];

export function startStory(stage: HTMLElement) {
  const ending = new AbortController(), { signal } = ending;
  let frame = 0;

  const $ = <T extends HTMLElement = HTMLElement>(id: string) => stage.querySelector<T>("#" + id)!;
  const nav = $("nav"), hero = $("hero"), heroFrame = $("heroFrame"), mark = $("mark"),
        ingr = $("ingr"), bene = $("bene"), rows = $("rows"), scene = $("scene"), cta = $("cta"),
        jar = $<HTMLImageElement>("jar"), hand = $<HTMLImageElement>("hand");
  const chips = [...ingr.children] as HTMLElement[];
  const layers = [hero, ingr, bene, scene];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  type Placed = Cutout & { img: HTMLImageElement; raw: boolean };
  const jarCut: Placed = { ...JAR, img: jar, raw: false }, handCut: Placed = { ...HAND, img: hand, raw: false };


  // Falls back to the untouched file, which sizeCutout() lines up instead.
  async function cutout(o: Placed) {
    const url = await trimmed(o).catch(() => null);
    if (signal.aborted) return;
    o.raw = !url;
    o.img.src = url ?? o.url;
    if (o.raw && started) layout();
    await o.img.decode().catch(() => {});
  }

  // Size an <img> so its crop rectangle is `w` px wide with its top-left corner at the layout origin.
  function sizeCutout(o: Placed, w: number) {
    const k = w / o.w, st = o.img.style;
    st.width = (o.raw ? o.nw * k : w) + "px";
    st.margin = o.raw ? `${-o.y * k}px 0 0 ${-o.x * k}px` : "0";
    if (o === jarCut) st.transformOrigin = o.raw ? `${(o.x + o.w / 2) * k}px ${(o.y + o.h) * k}px` : "50% 100%";
  }

  const ch: Record<Panel | "jar", Channel> = {
    jar: new Channel(0, 0, 1),
    hero: new Channel(1),
    bene: new Channel(0),
    handOut: new Channel(0),
    rows: new Channel(0),
    scene: new Channel(0),
  };
  /* ---------- Layout ---------- */

  let vw = 0, vh = 0, K: number[][] = [], jarW = 1, hw = 0, hx0 = 0, handTop = 0;

  function layout() {
    vw = window.innerWidth;
    vh = stage.clientHeight;
    const portrait = vw / vh < .9;
    const s = Math.max(vw / 1440, vh / 900), fl = (vw - 1440 * s) / 2, ft = (vh - 900 * s) / 2;   // cover: plates
    const c = Math.min(vw / 1440, vh / 900), ul = (vw - 1440 * c) / 2, ut = (vh - 900 * c) / 2;   // contain: UI
    const F = (x: number, y: number, w: number) => ({ x: fl + x * s, y: ft + y * s, w: w * s });
    const U = (x: number, y: number, w: number) => ({ x: ul + x * c, y: ut + y * c, w: w * c });
    const vars = (o: Record<string, number>) => { for (const k in o) stage.style.setProperty("--" + k, o[k] + "px"); };

    vars({ s, c, fl, ft });
    vars(portrait ? {
      chip: clamp(.17 * vw, 58, 96), cn: clamp(.034 * vw, 12, 17), cs: clamp(.029 * vw, 11, 15),
      rt: clamp(.13 * vw, 48, 76), rh: clamp(.042 * vw, 15, 22), rp: clamp(.033 * vw, 12, 16),
      rg: clamp(.022 * vh, 12, 26), rw: vw,
      th: clamp(.052 * vw, 16, 34), tf: 14, tb: 20,
    } : {
      chip: Math.max(44, 116 * c), cn: Math.max(12, 21 * c), cs: Math.max(11, 17.5 * c),
      rt: Math.max(48, 96 * c), rh: Math.max(14, 25 * c), rp: Math.max(11, 16.5 * c),
      rg: Math.max(14, 40 * c), rw: Math.max(200, 330 * c),
      th: Math.max(17, 34 * c), tf: Math.max(12, 16 * c), tb: Math.max(16, 30 * c),
    });
    const chip = portrait ? clamp(.17 * vw, 58, 96) : Math.max(44, 116 * c);
    const navBottom = nav.getBoundingClientRect().bottom;

    /* Chips */
    const dy = portrait ? 0 : Math.max(0, navBottom + 6 - (ut + 196 * c - chip / 2));
    const kx = Math.max(c, .96 * vw / 1440);
    const top = Math.max(64, .06 * vh) + chip / 2 + 8;
    // The second portrait row also has to clear the labels of the first (Lavender and Pollen hang lowest).
    const row2 = Math.max(top + chip + Math.max(84, .10 * vh),
      top + .35 * chip + Math.max(chips[1].offsetHeight, chips[3].offsetHeight) + 10);
    const py = [row2, top + .35 * chip, top, top + .35 * chip, row2];
    const boxes = CHIPS.map((d, i) => {
      const x = portrait ? d.px * vw : vw / 2 + (d.x - 720) * kx;
      const y = portrait ? py[i] + .55 * chip : ut + d.y * c + dy;
      const el = chips[i];
      el.style.left = x + "px";
      el.style.top = y + "px";
      return { l: x - el.offsetWidth / 2, r: x + el.offsetWidth / 2, b: y - chip / 2 + el.offsetHeight };
    });

    /* K0: on the rock. On very wide, short screens the lid would run into the nav, so cap its height. */
    const K0 = F(720, 490, 290);
    if (portrait) K0.w = Math.min(K0.w, .48 * vw);
    K0.w = Math.min(K0.w, (K0.y - navBottom - 8) / JAR_R);

    /* K1: large, cropped by the bottom edge, always below the labels above it */
    let K1: { x: number; y: number; w: number };
    if (portrait) {
      K1 = { x: vw / 2, y: 0, w: Math.min(.72 * vw, .42 * vh) };
    } else {
      K1 = U(720, 1012, 466);
      K1.y += dy;
    }
    K1.y = Math.max(K1.y, vh + .16 * K1.w * JAR_R);        // keeps the crop on near-square windows too
    for (const b of boxes)
      if (portrait || (b.r > K1.x - K1.w / 2 && b.l < K1.x + K1.w / 2)) K1.y = Math.max(K1.y, b.b + 10 + K1.w * JAR_R);

    /* Benefit rows */
    const left = ul + 915 * c, side = Math.max(18, .06 * vw);
    Object.assign(rows.style, portrait
      ? { left: side + "px", right: side + "px", top: Math.max(64, .07 * vh) + 10 + "px", transform: "none", maxWidth: "none" }
      : { left: left + "px", right: "auto", top: "50%", transform: "translateY(-44%)", maxWidth: vw - left - Math.max(16, 42 * c) + "px" });

    /* K2: in the palm, 63% along the hand. The wrist must stay past the left edge at every width. */
    let K2: { x: number; y: number; w: number };
    if (portrait) {
      K2 = { x: vw / 2, y: .80 * vh, w: Math.min(.40 * vw, .22 * vh) };
      K2.w = Math.min(K2.w, (K2.y - rows.offsetTop - rows.offsetHeight - 14) / JAR_R);   // stay below the text
      hw = Math.max(3.2 * K2.w, vw / 1.26 + 2);
      hx0 = K2.x - .63 * hw;
    } else {
      K2 = U(465, 640, 300);
      hw = 3.05 * K2.w;
      hx0 = 465 * c - .56 * hw;
      K2.x = hx0 + .63 * hw;
    }
    // .03 puts the palm over about the bottom 10% of the jar; .13 would leave its right side floating.
    handTop = K2.y + .03 * K2.w * JAR_R - .30 * hw * HAND_R;

    /* K4: on the wooden pedestal */
    const K4 = F(720, 697, 183);

    K = [K0, K1, K2, K4].map(k => [k.x, k.y, k.w]);
    jarW = Math.max(...K.map(k => k[2]));
    sizeCutout(jarCut, jarW);
    sizeCutout(handCut, hw);

    /* Wordmark: cap centre level with the jar's upper quarter, clear of the nav */
    mark.style.fontSize = "100px";
    const range = document.createRange();
    range.selectNodeContents(mark.firstChild!);
    const em = 100 * (portrait ? .9 * vw : Math.min(960 * s, .9 * vw)) / range.getBoundingClientRect().width;
    const capMid = K0.y - .75 * K0.w * JAR_R;
    mark.style.fontSize = em + "px";
    mark.style.top = Math.max(capMid - .354 * em, navBottom + 12) - .2 * em + "px";

    /* Tagline and button */
    cta.style.top = (portrait ? Math.max(84, .13 * vh) : ut + 150 * c) + "px";

    snap();
  }

  function snap() {
    ch.jar.snap(...K[state]);
    for (const k of PANELS) ch[k].snap(REST[state][k]);
  }

  /* ---------- States and transitions ---------- */

  let state = 0, started = false, introAt: number | null = null, onTimer: ReturnType<typeof setTimeout> | undefined;

  function go(n: number, instant = false) {
    n = clamp(Math.round(n), 0, 3);
    if (n === state && !instant) return false;
    const from = state;
    state = n;
    instant ||= reduced.matches;
    clearTimeout(onTimer);
    layers.forEach((el, i) => { el.removeAttribute("data-on"); el.inert = i !== n; });
    const on = (ms: number) => {
      if (ms) onTimer = setTimeout(() => layers[n].setAttribute("data-on", ""), ms);
      else layers[n].setAttribute("data-on", "");
    };
    if (instant) { snap(); on(0); return true; }

    const back = n < from, r = REST[n];
    // The jump from the palm to the pedestal is one bent path: across first, sinking the whole time.
    ch.jar.run(from === 2 && n === 3
      ? { to: K[3], dur: [700, 1600, 1600], ease: [EJ, EY, EJ] }
      : { to: K[n], dur: 1150, ease: EJ });
    ch.hero.run({ to: r.hero, dur: 700, ease: EP });

    if (n < 2) {
      ch.bene.run({ to: 0, dur: 650, ease: EP });
      ch.scene.run({ to: 0, dur: 650, ease: EP });
      ch.rows.run({ to: 0, dur: 500, ease: EF });
      ch.handOut.run({ to: 0, delay: 650 });               // reset once the panel has carried it off screen
      on(n === 1 ? (back ? 600 : 1000) : 0);
    } else if (n === 2) {
      ch.bene.run({ to: 1, dur: 650, ease: EP });
      ch.scene.run({ to: 0, dur: 650, ease: EP });
      ch.rows.run({ to: 1, delay: back ? 300 : 0, dur: 500, ease: EF });
      ch.handOut.run({ to: 0, delay: 150, dur: 650, ease: EP });
      on(back ? 350 : 550);
    } else {
      ch.scene.run({ to: 1, delay: 350, dur: 650, ease: EP });
      ch.rows.run({ to: 0, dur: 400, ease: EF });
      if (ch.bene.value > .001) {
        ch.bene.run({ to: 1, dur: 650, ease: EP });
        ch.handOut.run({ to: 1, dur: 600, ease: EP });
      } else {                                             // nav jump: set up the benefits panel behind the dark scene
        ch.handOut.snap(1);
        ch.bene.run({ to: 1, delay: 1000 });
      }
      on(1350);
    }
    return true;
  }

  /* ---------- Hero water: two copies of one clip, crossfaded into a loop ---------- */

  const FADE = .6;
  let front = $<HTMLVideoElement>("waterA"), behind = $<HTMLVideoElement>("waterB"), fadeAt: number | null = null, waterOn = false;

  function endFade() {
    front.pause();
    front.style.opacity = "0";
    behind.style.opacity = "1";
    [front, behind] = [behind, front];
    fadeAt = null;
  }

  function water(now: number) {
    const want = started && !reduced.matches && (state === 0 || ch.hero.value >= .01);
    if (want !== waterOn) {
      waterOn = want;
      if (want) {
        front.preload = behind.preload = "auto";
        front.play().catch(() => {});                      // autoplay refused: the still plate stays
      } else {
        if (fadeAt !== null) endFade();
        front.pause();
        behind.pause();
        if (reduced.matches) front.style.opacity = behind.style.opacity = "0";
      }
    }
    if (!want) return;
    if (fadeAt !== null) {
      if (fadeAt === 0) { if (!behind.seeking && behind.readyState > 1) fadeAt = now; else return; }
      const p = (now - fadeAt) / (FADE * 1000);
      if (p >= 1) endFade(); else behind.style.opacity = String(p);
      return;
    }
    if (front.currentTime > 0 && front.style.opacity !== "1") front.style.opacity = "1";
    if (front.duration && front.currentTime >= front.duration - FADE) {
      behind.currentTime = 0;
      behind.style.zIndex = "2";
      front.style.zIndex = "1";
      behind.play().catch(() => {});
      fadeAt = 0;                                          // the fade itself waits until the first frame is ready
    }
  }

  /* ---------- Render loop ---------- */

  const written = new Map<string, string>();
  function put(el: HTMLElement, prop: "transform" | "visibility" | "opacity", val: string) {   // skip writes that change nothing
    const key = el.id + prop;
    if (written.get(key) === val) return;
    written.set(key, val);
    el.style[prop] = val;
  }

  function render(now: number) {
    for (const c of Object.values(ch)) c.tick(now);
    const [x, y, w] = ch.jar.v, heroV = ch.hero.value, beneV = ch.bene.value, sceneV = ch.scene.value, out = ch.handOut.value;
    let lift = 0;
    if (introAt !== null) {
      const p = (now - introAt) / 1600;
      if (p >= 1) introAt = null; else lift = (1 - EI(p)) * .276 * vh;
    }
    put(jar, "transform", `translate3d(${x - jarW / 2}px, ${y - jarW * JAR_R + lift}px, 0) scale(${w / jarW})`);
    put(hand, "transform", `translate3d(${hx0 - out * (hx0 + 1.05 * hw)}px, ${handTop + (1 - beneV) * vh}px, 0)`);
    put(hand, "visibility", beneV > 0 && out < 1 ? "visible" : "hidden");
    put(hero, "opacity", String(heroV));
    put(hero, "visibility", heroV > 0 ? "visible" : "hidden");
    put(heroFrame, "transform", `translate3d(0, ${lift}px, 0) scale(${1 + (1 - heroV) * .06})`);
    put(bene, "transform", `translateY(${(1 - beneV) * 100}%)`);
    put(rows, "opacity", String(ch.rows.value));
    put(scene, "transform", `translateY(${(1 - sceneV) * 100}%)`);
    nav.toggleAttribute("data-light", sceneV > .96);
    water(now);
    frame = requestAnimationFrame(render);
  }

  /* ---------- Input: one gesture, one step ---------- */

  let lockUntil = 0;
  function jump(n: number) {
    if (!started || performance.now() < lockUntil) return;
    if (go(n)) lockUntil = performance.now() + 1000;
  }

  let wheelAt = -1e9, wheelAbs = 0, wheelSum = 0, wheelLive = false;
  addEventListener("wheel", e => {
    if (e.ctrlKey) return;                                 // leave browser zoom alone
    e.preventDefault();
    const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh : 1), abs = Math.abs(d), now = performance.now();
    const gap = now - wheelAt > 160, fresh = gap || abs > 1.6 * wheelAbs + 4;
    wheelAt = now;
    wheelAbs = abs;
    if (now < lockUntil) { wheelLive = false; return; }
    if (fresh) {
      if (gap || !wheelLive) wheelSum = 0;                 // a push that is still ramping up keeps its total
      wheelLive = true;
    }
    if (!wheelLive) return;                                // the tail of a gesture that has already stepped
    wheelSum += d;
    if (Math.abs(wheelSum) > 24) { wheelLive = false; jump(state + Math.sign(wheelSum)); }
  }, { passive: false, signal });

  let touch: { x: number; y: number } | null = null;
  const zoomed = (e: TouchEvent) => e.touches.length > 1 || (window.visualViewport?.scale ?? 1) > 1.01;
  addEventListener("touchstart", e => {
    touch = zoomed(e) ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true, signal });
  addEventListener("touchmove", e => {
    if (zoomed(e)) { touch = null; return; }               // leave pinch zoom alone
    if (e.cancelable) e.preventDefault();
    if (!touch) return;
    const dx = e.touches[0].clientX - touch.x, dy = e.touches[0].clientY - touch.y;
    if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) { touch = null; jump(state - Math.sign(dy)); }
  }, { passive: false, signal });

  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const to = ({ ArrowDown: state + 1, PageDown: state + 1, " ": state + (e.shiftKey ? -1 : 1),
                 ArrowUp: state - 1, PageUp: state - 1, Home: 0, End: 3 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (!e.repeat) jump(to);
  }, { signal });

  stage.addEventListener("click", e => {
    const a = (e.target as Element).closest<HTMLElement>("[data-go]");
    if (!a) return;
    e.preventDefault();
    if (started && go(+a.dataset.go!)) lockUntil = performance.now() + 1000;
  }, { signal });

  addEventListener("resize", () => { if (window.innerWidth !== vw || stage.clientHeight !== vh) layout(); }, { signal });

  /* ---------- Start ---------- */

  function start() {
    if (started || signal.aborted) return;
    started = true;
    layout();
    if (!reduced.matches) introAt = performance.now();
    stage.removeAttribute("data-intro");
  }

  window.hiven = { go, get state() { return state; } };   // for testing: hiven.go(2), hiven.go(2, true)

  layers.forEach((el, i) => { el.inert = i !== 0; });
  layout();
  frame = requestAnimationFrame(render);

  // next/font gives the families names of its own, so ask the elements which ones they use.
  const text = getComputedStyle(stage).fontFamily, display = getComputedStyle(mark).fontFamily;
  const fontsReady = Promise.all([400, 500].flatMap(w => [text, display].map(f => document.fonts.load(`${w} 20px ${f}`).catch(() => {}))));
  Promise.all([fontsReady, cutout(jarCut), cutout(handCut), $<HTMLImageElement>("plate").decode().catch(() => {})]).then(start);
  const failsafe = setTimeout(() => {
    if (started) return;
    start();
    fontsReady.then(() => { if (!signal.aborted) layout(); });   // text widths change if the fonts arrive late
  }, 3500);

  // Muted has to be set here: React leaves the attribute out of the server's HTML, and sound blocks autoplay.
  front.muted = behind.muted = true;

  return () => {
    ending.abort();
    cancelAnimationFrame(frame);
    clearTimeout(onTimer);
    clearTimeout(failsafe);
    for (const v of [front, behind]) { v.pause(); v.style.opacity = "0"; }
    layers.forEach((el) => el.removeAttribute("data-on"));
    stage.setAttribute("data-intro", "");
    delete window.hiven;
  };
}
