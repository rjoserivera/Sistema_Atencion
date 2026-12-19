"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import "./sleuth-404.css";

interface Sleuth404Props {
  titulo?: string;
  subtitulo?: string;
  onReintentar?: () => void;
}

const NOTAS_PISO: Array<{ texto: string; nx: string; ny: string }> = [
  { texto: "barrido", nx: "12%", ny: "22%" },
  { texto: "nada", nx: "74%", ny: "16%" },
  { texto: "revisado dos veces", nx: "31%", ny: "70%" },
  { texto: "ni una miga", nx: "86%", ny: "62%" },
  { texto: "sigue sin aparecer", nx: "52%", ny: "88%" },
  { texto: "busqué aquí", nx: "6%", ny: "56%" },
  { texto: "aquí tampoco", nx: "63%", ny: "40%" },
  { texto: "vacío", nx: "22%", ny: "44%" },
  { texto: "desempolvado", nx: "44%", ny: "14%" },
  { texto: "sin rastro", nx: "92%", ny: "34%" },
  { texto: "se mudó", nx: "38%", ny: "32%" },
  { texto: "no hay nadie", nx: "70%", ny: "80%" },
  { texto: "caso frío", nx: "16%", ny: "84%" },
];

const MOTAS_POLVO = [
  { x: "12%", y: "26%", s: "5px", dx: "34px", dy: "-46px", dur: "19s", delay: "-2s" },
  { x: "26%", y: "52%", s: "3.5px", dx: "-26px", dy: "-38px", dur: "24s", delay: "-9s" },
  { x: "38%", y: "18%", s: "4px", dx: "22px", dy: "40px", dur: "21s", delay: "-14s" },
  { x: "49%", y: "63%", s: "3px", dx: "30px", dy: "-30px", dur: "27s", delay: "-5s" },
  { x: "61%", y: "31%", s: "5.5px", dx: "-32px", dy: "34px", dur: "23s", delay: "-17s" },
  { x: "72%", y: "57%", s: "3.5px", dx: "24px", dy: "-44px", dur: "20s", delay: "-11s" },
  { x: "84%", y: "22%", s: "4.5px", dx: "-20px", dy: "42px", dur: "26s", delay: "-3s" },
  { x: "92%", y: "47%", s: "3px", dx: "-28px", dy: "-32px", dur: "22s", delay: "-20s" },
  { x: "5%", y: "68%", s: "4px", dx: "26px", dy: "-36px", dur: "25s", delay: "-7s" },
];

const FRASES_INVESTIGADOR = [
  "Aquí no hay nada.",
  "Ya barrí dos veces.",
  "Ni una miga.",
  "Definitivamente no está.",
  "¿Probamos en el inicio?",
];

const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function Sleuth404({
  titulo = "Página no encontrada",
  subtitulo = "No hay nada en esta dirección.",
  onReintentar,
}: Sleuth404Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLElement>(null);
  const birdRef = useRef<HTMLDivElement>(null);
  const limbBackRef = useRef<SVGPathElement>(null);
  const limbFrontRef = useRef<SVGPathElement>(null);
  const toesBackRef = useRef<SVGPathElement>(null);
  const toesFrontRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const wingRef = useRef<SVGGElement>(null);
  const pupilRef = useRef<SVGCircleElement>(null);
  const armSvgRef = useRef<SVGSVGElement>(null);
  const armLimbRef = useRef<SVGPathElement>(null);
  const armHandRef = useRef<SVGCircleElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLParagraphElement>(null);
  const bubbleTextRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    const bird = birdRef.current;
    const limbBack = limbBackRef.current;
    const limbFront = limbFrontRef.current;
    const toesBack = toesBackRef.current;
    const toesFront = toesFrontRef.current;
    const head = headRef.current;
    const body = bodyRef.current;
    const wing = wingRef.current;
    const pupil = pupilRef.current;
    const armSvg = armSvgRef.current;
    const armLimb = armLimbRef.current;
    const armHand = armHandRef.current;
    const lens = lensRef.current;
    const trail = trailRef.current;
    const bubble = bubbleRef.current;
    const bubbleText = bubbleTextRef.current;
    const hint = hintRef.current;

    if (
      !root ||
      !scene ||
      !bird ||
      !limbBack ||
      !limbFront ||
      !toesBack ||
      !toesFront ||
      !head ||
      !body ||
      !wing ||
      !pupil ||
      !armSvg ||
      !armLimb ||
      !armHand ||
      !lens ||
      !trail ||
      !bubble ||
      !bubbleText ||
      !hint
    ) {
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const VB_MID = 118;
    const VB_FLOOR = 250;
    const GROUND_Y = 248;

    const HIP = [
      { x: 110, y: 208 },
      { x: 128, y: 208 },
    ];
    const THIGH = 25;
    const SHIN = 25;
    const STRIDE = 60;
    const DUTY = 0.6;
    const LIFT = 12;
    const BOB = 6;
    const THRUST = 9;
    const MAX_SPEED = 1.3;
    const LENS_OFF = -0.78;
    const SHOULDER = { x: 150, y: 158 };
    const MOUTH = { x: 146, y: 40 };

    const M = {
      w: 0,
      h: 0,
      groundY: 0,
      scale: 1,
      birdW: 0,
      birdH: 0,
      lensR: 74,
      offX: -58,
      offY: -58,
    };

    const S = {
      bx: 0,
      vx: 0,
      face: 1,
      faceT: 1,
      side: 1,
      walking: false,
      phase: 0,
      step: 0,
      lx: 0,
      ly: 0,
      tlx: 0,
      tly: 0,
      gait: 0,
      frontFootX: 0,
      still: 0,
      t: 0,
      live: false,
      said: -1,
    };

    const prints: HTMLSpanElement[] = [];
    const printTimers: Array<ReturnType<typeof setTimeout>> = [];
    let saying = false;
    let last = 0;
    let raf = 0;

    function footAt(u: number) {
      const sweep = DUTY * STRIDE;
      if (u < DUTY) {
        const s = u / DUTY;
        return { x: (0.5 - s) * sweep, y: 0 };
      }
      const s = (u - DUTY) / (1 - DUTY);
      const e = s * s * (3 - 2 * s);
      return { x: (-0.5 + e) * sweep, y: -LIFT * Math.sin(Math.PI * s) };
    }

    function solveLeg(
      hip: { x: number; y: number },
      foot: { x: number; y: number }
    ) {
      let dx = foot.x - hip.x;
      let dy = foot.y - hip.y;
      let d = Math.hypot(dx, dy) || 0.001;
      const far = THIGH + SHIN - 0.8;
      const near = Math.abs(THIGH - SHIN) + 8;
      if (d > far) {
        dx *= far / d;
        dy *= far / d;
        d = far;
      }
      if (d < near) {
        dx *= near / d;
        dy *= near / d;
        d = near;
      }
      const cosA = clamp(
        (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d),
        -1,
        1
      );
      const ang = Math.atan2(dy, dx) + Math.acos(cosA);
      return {
        knee: {
          x: hip.x + THIGH * Math.cos(ang),
          y: hip.y + THIGH * Math.sin(ang),
        },
        foot: { x: hip.x + dx, y: hip.y + dy },
      };
    }

    function measure() {
      if (!scene || !bird || !root) return;
      const r = scene.getBoundingClientRect();
      const ground =
        parseFloat(getComputedStyle(root).getPropertyValue("--ground")) || 78;
      M.w = r.width;
      M.h = r.height;
      M.groundY = r.height - ground;
      M.birdW = bird.offsetWidth;
      M.birdH = bird.offsetHeight;
      M.scale = bird.offsetHeight / 260 || 1;
      M.lensR =
        parseFloat(getComputedStyle(root).getPropertyValue("--lens-r")) || 74;
      M.offX = M.offY = M.lensR * LENS_OFF;
    }

    function birdPoint(vx: number, vy: number) {
      return {
        x: S.bx + S.faceT * (vx - VB_MID) * M.scale,
        y: M.groundY - (VB_FLOOR - vy) * M.scale,
      };
    }

    function dropPrint() {
      if (!trail) return;
      const el = document.createElement("span");
      el.className = "sleuth-print";
      el.style.setProperty(
        "--fx",
        (S.bx + S.faceT * (S.frontFootX - VB_MID) * M.scale).toFixed(1)
      );
      el.style.setProperty("--fy", (M.groundY + 4).toFixed(1));
      el.style.setProperty("--fd", String(S.face));
      el.style.setProperty(
        "--fr",
        `${(Math.random() * 10 - 5).toFixed(1)}deg`
      );
      trail.appendChild(el);
      requestAnimationFrame(() => el.classList.add("is-in"));
      prints.push(el);

      const t1 = setTimeout(() => {
        el.classList.remove("is-in");
        const t2 = setTimeout(() => el.remove(), 600);
        printTimers.push(t2);
      }, 2600);
      printTimers.push(t1);
      while (prints.length > 14) prints.shift()?.remove();
    }

    function place() {
      if (!bubble) return;
      const m = birdPoint(MOUTH.x, MOUTH.y);
      const bw = bubble.offsetWidth || 120;
      const sx = clamp(
        S.face > 0 ? m.x - bw - 4 : m.x + 4,
        8,
        M.w - bw - 8
      );
      bubble.style.setProperty("--sx", sx.toFixed(1));
      bubble.style.setProperty("--sy", (m.y - 10).toFixed(1));
    }

    function speak(moving: boolean) {
      if (!bubble || !bubbleText) return;
      if (moving) {
        if (saying) {
          saying = false;
          bubble.style.setProperty("--say", "0");
        }
        return;
      }
      if (saying) {
        place();
        return;
      }
      if (S.still < 0.9) return;

      saying = true;
      S.said = (S.said + 1) % FRASES_INVESTIGADOR.length;
      bubbleText.textContent = FRASES_INVESTIGADOR[S.said];
      place();
      bubble.style.setProperty("--say", "1");
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (
        !scene ||
        !bird ||
        !limbBack ||
        !limbFront ||
        !toesBack ||
        !toesFront ||
        !head ||
        !body ||
        !wing ||
        !pupil ||
        !armSvg ||
        !armLimb ||
        !armHand ||
        !lens
      ) {
        return;
      }

      const dt = last ? clamp((now - last) / 1000, 0, 1 / 20) : 1 / 60;
      last = now;
      S.t += dt;

      if (!S.live) {
        S.tlx = M.w * 0.5 + Math.sin(S.t * 0.55) * M.w * 0.3;
        S.tly = M.groundY - M.h * 0.34 + Math.sin(S.t * 1.3) * 12;
      }

      const follow = 1 - Math.exp(-(S.live ? 16 : 5) * dt);
      S.lx = lerp(S.lx, S.tlx, follow);
      S.ly = lerp(S.ly, S.tly, follow);

      const reach = M.birdW * 0.92;
      const standoff = M.birdW * 0.86;

      if (Math.abs(S.lx - S.bx) > M.birdW * 0.8) {
        S.side = S.lx > S.bx ? 1 : -1;
      }

      const edge = M.birdW * 0.42;
      const want = clamp(S.lx - S.side * standoff, edge, M.w - edge);
      const gap = want - S.bx;
      const prevX = S.bx;

      const start = gap * S.side > 0 ? M.birdW * 0.26 : M.birdW * 0.55;
      if (!S.walking && Math.abs(gap) > start) S.walking = true;
      if (S.walking && Math.abs(gap) < 8) S.walking = false;

      if (S.walking) {
        S.face = gap > 0 ? 1 : -1;
        const committed = clamp(S.faceT * S.face, 0, 1);
        const pull = (1 - Math.exp(-4.2 * dt)) * committed;
        const cap = MAX_SPEED * M.birdW * dt;
        S.bx += clamp(gap * pull, -cap, cap);
      } else {
        S.face = S.side;
      }
      S.vx = (S.bx - prevX) / dt;

      S.faceT = lerp(S.faceT, S.face, 1 - Math.exp(-11 * dt));
      const faceR =
        Math.abs(S.faceT) < 0.06
          ? Math.sign(S.faceT || S.face) * 0.06
          : S.faceT;

      const travelled = Math.abs(S.bx - prevX);
      S.phase += (travelled / (STRIDE * M.scale)) * 2 * Math.PI;

      const moving = travelled / dt > 14;
      S.still = moving ? 0 : S.still + dt;
      S.gait = lerp(S.gait, S.walking ? 1 : 0, 1 - Math.exp(-7 * dt));

      const cycle = S.phase / (2 * Math.PI);
      const g = S.gait;

      const bob = -BOB * (0.5 - 0.5 * Math.cos(4 * Math.PI * cycle)) * g;
      const lean = clamp(Math.abs(S.vx) * 0.02, 0, 5) * g;
      body.style.setProperty("--bob", bob.toFixed(2));
      body.style.setProperty("--lean", lean.toFixed(2));

      const hp = (cycle * 2) % 1;
      const thrust =
        hp < 0.72
          ? THRUST * (1 - (hp / 0.72) * 2)
          : (() => {
              const s = (hp - 0.72) / 0.28;
              const e = s * s * (3 - 2 * s);
              return THRUST * (-1 + 2 * e);
            })();
      head.style.setProperty("--hx", (thrust * g).toFixed(2));

      const limbs = [limbBack, limbFront];
      const toes = [toesBack, toesFront];
      for (let i = 0; i < 2; i++) {
        const hip = { x: HIP[i].x, y: HIP[i].y + bob };
        const u = (((cycle + i * 0.5) % 1) + 1) % 1;
        const f = footAt(u);
        const target = { x: hip.x + f.x * g, y: GROUND_Y + f.y * g };
        const L = solveLeg(hip, target);
        limbs[i].setAttribute(
          "d",
          `M${hip.x.toFixed(1)} ${hip.y.toFixed(1)}L${L.knee.x.toFixed(1)} ${L.knee.y.toFixed(1)}L${L.foot.x.toFixed(1)} ${L.foot.y.toFixed(1)}`
        );
        const fx = L.foot.x;
        const fy = L.foot.y;
        toes[i].setAttribute(
          "d",
          `M${(fx - 11).toFixed(1)} ${(fy + 1).toFixed(1)}h22M${fx.toFixed(1)} ${fy.toFixed(1)}l-8 8M${fx.toFixed(1)} ${fy.toFixed(1)}l8 8`
        );
        if (i === 1) S.frontFootX = fx;
      }

      const rest = birdPoint(SHOULDER.x, SHOULDER.y);
      const up = clamp((rest.y - S.ly) / (M.birdW * 0.9), -1, 1);
      wing.style.setProperty("--wing", (up * -18).toFixed(2));
      const shoulderPt = birdPoint(
        SHOULDER.x + Math.max(0, up) * 5,
        SHOULDER.y - Math.max(0, up) * 24
      );

      const step = Math.floor(S.phase / Math.PI);
      if (step !== S.step) {
        if (moving) dropPrint();
        S.step = step;
      }

      let dx = shoulderPt.x - S.lx;
      let dy = shoulderPt.y - S.ly;
      let d = Math.hypot(dx, dy) || 1;

      const FAR = reach * 1.45;
      const NEAR = reach * 0.9;
      if (d > FAR) {
        const over = d - FAR;
        S.lx += (dx / d) * over;
        S.ly += (dy / d) * over;
      }
      if (d < NEAR) {
        const in_ = NEAR - d;
        S.lx -= (dx / d) * in_ * 0.55;
        S.ly -= (dy / d) * in_ * 0.55;
      }

      S.lx = clamp(S.lx, M.lensR + 6, M.w - M.lensR - 6);
      S.ly = clamp(S.ly, M.lensR + 6, M.h - M.lensR - 6);

      dx = shoulderPt.x - S.lx;
      dy = shoulderPt.y - S.ly;
      d = Math.hypot(dx, dy) || 1;
      const ux = dx / d;
      const uy = dy / d;
      const hand = {
        x: S.lx + ux * (M.lensR + 44),
        y: S.ly + uy * (M.lensR + 44),
      };

      const mx = (shoulderPt.x + hand.x) / 2;
      const my = (shoulderPt.y + hand.y) / 2;
      const bendX = -uy * 18 * Math.sign(S.faceT || 1);
      const bendY = ux * 18 * Math.sign(S.faceT || 1);
      armLimb.setAttribute(
        "d",
        `M${shoulderPt.x.toFixed(1)} ${shoulderPt.y.toFixed(1)} Q${(mx + bendX).toFixed(1)} ${(my + bendY).toFixed(1)} ${hand.x.toFixed(1)} ${hand.y.toFixed(1)}`
      );
      armHand.setAttribute("cx", hand.x.toFixed(1));
      armHand.setAttribute("cy", hand.y.toFixed(1));
      armSvg.style.setProperty("--arm-w", (M.birdW * 0.055).toFixed(1));
      armHand.setAttribute("r", (M.birdW * 0.062).toFixed(1));

      const eyePt = birdPoint(152, 112);
      const edx = ((S.lx - eyePt.x) / M.scale) * (S.faceT >= 0 ? 1 : -1);
      const edy = (S.ly - eyePt.y) / M.scale;
      const ed = Math.hypot(edx, edy) || 1;
      const pull = (Math.min(ed, 60) / 60) * 6;
      pupil.style.setProperty("--px", ((edx / ed) * pull).toFixed(2));
      pupil.style.setProperty("--py", ((edy / ed) * pull).toFixed(2));

      bird.style.setProperty("--bx", S.bx.toFixed(1));
      bird.style.setProperty("--by", M.groundY.toFixed(1));
      bird.style.setProperty("--face", faceR.toFixed(3));
      scene.style.setProperty("--lx", S.lx.toFixed(1));
      scene.style.setProperty("--ly", S.ly.toFixed(1));
      lens.style.setProperty(
        "--handle",
        ((Math.atan2(uy, ux) * 180) / Math.PI).toFixed(1)
      );

      speak(moving);
    }

    function pose() {
      if (
        !scene ||
        !bird ||
        !limbBack ||
        !limbFront ||
        !toesBack ||
        !toesFront ||
        !head ||
        !body ||
        !armLimb ||
        !armHand ||
        !lens ||
        !root
      ) {
        return;
      }
      measure();
      S.bx = M.w * 0.34;
      S.face = S.faceT = S.side = 1;
      S.walking = false;
      S.lx = M.w * 0.56;
      S.ly = M.groundY - M.h * 0.36;
      S.t = 0;
      S.phase = 0;
      S.gait = 0;

      bird.style.setProperty("--bx", S.bx.toFixed(1));
      bird.style.setProperty("--by", M.groundY.toFixed(1));
      bird.style.setProperty("--face", "1");
      scene.style.setProperty("--lx", S.lx.toFixed(1));
      scene.style.setProperty("--ly", S.ly.toFixed(1));

      const pairs: Array<[number, SVGPathElement, SVGPathElement]> = [
        [0, limbBack, toesBack],
        [1, limbFront, toesFront],
      ];
      for (const [i, limb, toe] of pairs) {
        const hip = HIP[i];
        const L = solveLeg(hip, { x: hip.x, y: GROUND_Y });
        limb.setAttribute(
          "d",
          `M${hip.x} ${hip.y}L${L.knee.x.toFixed(1)} ${L.knee.y.toFixed(1)}L${L.foot.x.toFixed(1)} ${L.foot.y.toFixed(1)}`
        );
        toe.setAttribute(
          "d",
          `M${(L.foot.x - 11).toFixed(1)} ${(L.foot.y + 1).toFixed(1)}h22M${L.foot.x.toFixed(1)} ${L.foot.y.toFixed(1)}l-8 8M${L.foot.x.toFixed(1)} ${L.foot.y.toFixed(1)}l8 8`
        );
      }
      head.style.setProperty("--hx", "0");
      body.style.setProperty("--bob", "0");
      body.style.setProperty("--lean", "0");

      const sh = birdPoint(SHOULDER.x, SHOULDER.y);
      const dx = sh.x - S.lx;
      const dy = sh.y - S.ly;
      const d = Math.hypot(dx, dy) || 1;
      const lensR =
        parseFloat(getComputedStyle(root).getPropertyValue("--lens-r")) || 74;
      const hand = {
        x: S.lx + (dx / d) * (lensR + 44),
        y: S.ly + (dy / d) * (lensR + 44),
      };
      armLimb.setAttribute(
        "d",
        `M${sh.x.toFixed(1)} ${sh.y.toFixed(1)} Q${((sh.x + hand.x) / 2).toFixed(1)} ${((sh.y + hand.y) / 2 - 16).toFixed(1)} ${hand.x.toFixed(1)} ${hand.y.toFixed(1)}`
      );
      armHand.setAttribute("cx", hand.x.toFixed(1));
      armHand.setAttribute("cy", hand.y.toFixed(1));
      lens.style.setProperty(
        "--handle",
        ((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1)
      );
    }

    function start() {
      measure();
      S.bx = M.w * 0.4;
      S.lx = M.w * 0.55;
      S.ly = M.groundY - M.h * 0.34;
      S.tlx = S.lx;
      S.tly = S.ly;
      S.face = S.faceT = S.side = 1;
      S.walking = false;
      if (scene) scene.dataset.mode = "patrol";
      last = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    }

    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (trail) trail.replaceChildren();
      prints.length = 0;
      if (bubble) bubble.style.setProperty("--say", "0");
      saying = false;
    }

    function apply() {
      if (!scene || !hint) return;
      if (reduced.matches) {
        stop();
        scene.dataset.mode = "still";
        hint.textContent =
          "Movimiento reducido: la lupa está quieta y nadie persigue nada.";
        pose();
      } else {
        S.live = false;
        start();
        hint.textContent =
          "Mueve el cursor — la lupa es tuya. Él te seguirá.";
      }
    }

    function point(e: PointerEvent) {
      if (reduced.matches || !scene || !bird || !hint) return;
      const r = scene.getBoundingClientRect();
      S.tlx = clamp(
        e.clientX - r.left + M.offX,
        M.lensR + 6,
        r.width - M.lensR - 6
      );
      S.tly = clamp(
        e.clientY - r.top + M.offY,
        M.groundY - bird.offsetHeight * 1.25,
        M.groundY - 12
      );

      if (!S.live) {
        S.live = true;
        scene.dataset.mode = "live";
        hint.textContent = "Solo la lupa lee el suelo. El pájaro la sigue.";
      }
    }

    function handlePointerLeave(e: PointerEvent) {
      if (e.pointerType !== "mouse" || !scene) return;
      S.live = false;
      scene.dataset.mode = "patrol";
    }

    let lastW = window.innerWidth;
    function handleResize() {
      if (window.innerWidth === lastW) {
        measure();
        return;
      }
      lastW = window.innerWidth;
      measure();
      if (reduced.matches) pose();
      else {
        S.bx = clamp(S.bx, M.birdW * 0.42, M.w - M.birdW * 0.42);
        S.lx = clamp(S.lx, 40, M.w - 40);
        S.ly = clamp(S.ly, 40, M.groundY - 10);
      }
    }

    apply();
    reduced.addEventListener("change", apply);
    window.addEventListener("pointermove", point);
    window.addEventListener("pointerdown", point);
    document.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("resize", handleResize);

    if (document.fonts?.ready) {
      document.fonts.ready.then(measure);
    }

    return () => {
      stop();
      printTimers.forEach(clearTimeout);
      reduced.removeEventListener("change", apply);
      window.removeEventListener("pointermove", point);
      window.removeEventListener("pointerdown", point);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div ref={rootRef} className="sleuth-root">
      <div className="sleuth-paper" aria-hidden="true" />

      <main className="sleuth-stage">
        <section
          ref={sceneRef}
          className="sleuth-scene"
          data-mode="patrol"
          aria-hidden="true"
        >
          <span className="sleuth-floor" />
          <p className="sleuth-glyph sleuth-glyph--base">404</p>

          <div className="sleuth-found">
            <p className="sleuth-glyph sleuth-glyph--lit">404</p>
            {NOTAS_PISO.map((nota) => (
              <span
                key={nota.texto}
                className="sleuth-note"
                style={
                  {
                    "--nx": nota.nx,
                    "--ny": nota.ny,
                  } as CSSProperties
                }
              >
                {nota.texto}
              </span>
            ))}
          </div>

          <div className="sleuth-dust">
            {MOTAS_POLVO.map((m, idx) => (
              <i
                key={idx}
                style={
                  {
                    "--x": m.x,
                    "--y": m.y,
                    "--s": m.s,
                    "--dx": m.dx,
                    "--dy": m.dy,
                    "--dur": m.dur,
                    "--delay": m.delay,
                  } as CSSProperties
                }
              />
            ))}
          </div>

          <div ref={trailRef} className="sleuth-trail" />
          <span className="sleuth-ground" />

          <div ref={birdRef} className="sleuth-bird">
            <svg className="sleuth-bird__svg" viewBox="0 0 240 260" fill="none">
              <ellipse
                className="sleuth-bird__shadow"
                cx="118"
                cy="250"
                rx="66"
                ry="8"
              />

              <g className="sleuth-bird__legs">
                <g className="sleuth-leg">
                  <path ref={limbBackRef} className="sleuth-leg__limb" d="" />
                  <path ref={toesBackRef} className="sleuth-leg__toes" d="" />
                </g>
                <g className="sleuth-leg">
                  <path ref={limbFrontRef} className="sleuth-leg__limb" d="" />
                  <path ref={toesFrontRef} className="sleuth-leg__toes" d="" />
                </g>
              </g>

              <g ref={bodyRef} className="sleuth-bird__body">
                <path
                  className="sleuth-bird__tail"
                  d="M62 132 14 96l14 44-16 34 54 12z"
                />
                <ellipse
                  className="sleuth-bird__blob"
                  cx="118"
                  cy="142"
                  rx="72"
                  ry="76"
                />

                <g ref={headRef} className="sleuth-bird__head">
                  <g className="sleuth-bird__crest">
                    <path d="M96 74c-6-16-2-30 8-38 2 14 8 22 14 28z" />
                    <path d="M118 66c-2-18 4-30 16-36-2 14 0 24 4 32z" />
                    <path d="M140 72c4-16 14-25 26-26-8 11-11 21-10 31z" />
                  </g>

                  <path
                    className="sleuth-bird__beak"
                    d="M176 120l40 11-40 12z"
                  />

                  <g className="sleuth-bird__eye">
                    <circle
                      className="sleuth-eye__white"
                      cx="152"
                      cy="112"
                      r="16"
                    />
                    <circle
                      ref={pupilRef}
                      className="sleuth-eye__pupil"
                      cx="152"
                      cy="112"
                      r="7"
                    />
                    <circle
                      className="sleuth-eye__spark"
                      cx="147"
                      cy="106"
                      r="2.6"
                    />
                  </g>
                </g>

                <g className="sleuth-bird__spots">
                  <circle cx="92" cy="150" r="4.4" />
                  <circle cx="80" cy="176" r="4.4" />
                  <circle cx="100" cy="192" r="4.4" />
                  <circle cx="120" cy="204" r="4.4" />
                  <circle cx="72" cy="132" r="4.4" />
                  <circle cx="144" cy="200" r="4.4" />
                </g>

                <g ref={wingRef} className="sleuth-bird__wing">
                  <ellipse
                    className="sleuth-wing__plate"
                    cx="140"
                    cy="166"
                    rx="36"
                    ry="44"
                  />
                  <path
                    className="sleuth-wing__swirl"
                    d="M156 152c-18 0-32 12-32 26 0 12 9 20 21 20"
                  />
                </g>
              </g>
            </svg>
          </div>

          <svg ref={armSvgRef} className="sleuth-arm">
            <path ref={armLimbRef} className="sleuth-arm__limb" d="" />
            <circle
              ref={armHandRef}
              className="sleuth-arm__hand"
              r="13"
              cx="0"
              cy="0"
            />
          </svg>

          <div ref={lensRef} className="sleuth-lens">
            <span className="sleuth-lens__handle" />
            <span className="sleuth-lens__ring" />
            <span className="sleuth-lens__glass" />
          </div>

          <p ref={bubbleRef} className="sleuth-bubble">
            <span ref={bubbleTextRef}>Mmm.</span>
          </p>
        </section>

        <section className="sleuth-copy">
          <h1 className="sleuth-copy__title">{titulo}</h1>
          <p className="sleuth-copy__sub">{subtitulo}</p>
          <div className="sleuth-copy__actions">
            <Link className="sleuth-btn sleuth-btn--go" href="/">
              Volver al inicio
            </Link>
            {onReintentar && (
              <button
                type="button"
                onClick={onReintentar}
                className="sleuth-btn border border-black/15 bg-white text-[#121316] hover:bg-neutral-100"
              >
                Reintentar
              </button>
            )}
          </div>
          <p ref={hintRef} className="sr-only" role="status">
            Mueve el cursor por la escena — la lupa lo sigue.
          </p>
        </section>
      </main>
    </div>
  );
}
