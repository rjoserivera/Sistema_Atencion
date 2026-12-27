"use client";

import type { RefObject } from "react";

interface RelojMascotaProps {
  stageRef: RefObject<HTMLDivElement | null>;
  mascotRef: RefObject<SVGSVGElement | null>;
  estado: "idle" | "cover" | "peek" | "happy";
  parpadeando: boolean;
}

export function RelojMascota({
  stageRef,
  mascotRef,
  estado,
  parpadeando,
}: RelojMascotaProps) {
  const clases = [
    "clock-mascot",
    estado === "cover" ? "is-cover" : "",
    estado === "peek" ? "is-peek" : "",
    estado === "happy" ? "is-happy" : "",
    parpadeando ? "is-blink" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={stageRef} className="clock-stage" aria-hidden="true">
      <svg
        ref={mascotRef}
        className={clases}
        viewBox="0 0 320 290"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="clockShellGrad" cx="50%" cy="28%" r="78%">
            <stop offset="0%" stopColor="#262930" />
            <stop offset="100%" stopColor="#121316" />
          </radialGradient>
          <radialGradient id="clockFaceGrad" cx="50%" cy="38%" r="75%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#ecfbfb" />
          </radialGradient>
          <radialGradient id="clockBellGrad" cx="40%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#6cf1f2" />
            <stop offset="55%" stopColor="#00d2d3" />
            <stop offset="100%" stopColor="#0891b2" />
          </radialGradient>
          <radialGradient id="clockIrisGrad" cx="42%" cy="32%" r="74%">
            <stop offset="0%" stopColor="#a5f8f8" />
            <stop offset="45%" stopColor="#00d2d3" />
            <stop offset="100%" stopColor="#0891b2" />
          </radialGradient>
          <radialGradient id="clockPawGrad" cx="50%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#272a32" />
            <stop offset="100%" stopColor="#121316" />
          </radialGradient>
        </defs>

        {/* Sombra suave */}
        <ellipse className="clock-mascot__shadow" cx="160" cy="264" rx="82" ry="14" />

        {/* Patitas / base del reloj */}
        <path
          d="M95 232 L78 260 Q74 267 82 270 Q90 272 95 264 L110 238 Z"
          fill="#121316"
        />
        <path
          d="M225 232 L242 260 Q246 267 238 270 Q230 272 225 264 L210 238 Z"
          fill="#121316"
        />

        {/* Botón superior / corona del reloj */}
        <rect x="152" y="34" width="16" height="18" rx="4" fill="#121316" />
        <rect x="142" y="25" width="36" height="12" rx="6" fill="url(#clockBellGrad)" />

        {/* Campanitas superiores (hacen de orejitas) */}
        <g className="clock-bell clock-bell--l">
          <line
            x1="106"
            y1="72"
            x2="92"
            y2="54"
            stroke="#121316"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M64 74 C60 44 96 28 118 48 C126 56 122 68 112 74 Z"
            fill="url(#clockBellGrad)"
            stroke="#121316"
            strokeWidth="4"
          />
          <path
            d="M74 62 Q82 44 100 45"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.65"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>

        <g className="clock-bell clock-bell--r">
          <line
            x1="214"
            y1="72"
            x2="228"
            y2="54"
            stroke="#121316"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M256 74 C260 44 224 28 202 48 C194 56 198 68 208 74 Z"
            fill="url(#clockBellGrad)"
            stroke="#121316"
            strokeWidth="4"
          />
          <path
            d="M246 62 Q238 44 220 45"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.65"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>

        {/* Cuerpo del reloj */}
        <circle cx="160" cy="154" r="96" fill="url(#clockShellGrad)" />
        {/* Aro calipso interior */}
        <circle
          cx="160"
          cy="154"
          r="84"
          fill="none"
          stroke="#00d2d3"
          strokeWidth="4.5"
        />
        {/* Esfera blanca */}
        <circle cx="160" cy="154" r="79" fill="url(#clockFaceGrad)" />

        {/* Marcas horarias sutiles (12, 3, 6, 9) */}
        <g stroke="#0891b2" strokeWidth="3.5" strokeLinecap="round" opacity="0.45">
          <line x1="160" y1="84" x2="160" y2="93" />
          <line x1="160" y1="215" x2="160" y2="224" />
          <line x1="90" y1="154" x2="99" y2="154" />
          <line x1="221" y1="154" x2="230" y2="154" />
        </g>

        {/* Mejillas */}
        <ellipse className="clock-blush" cx="110" cy="168" rx="14" ry="8" fill="#fca5a5" />
        <ellipse className="clock-blush" cx="210" cy="168" rx="14" ry="8" fill="#fca5a5" />

        {/* Ojos expresivos */}
        <g className="clock-eye clock-eye--l">
          <ellipse cx="129" cy="138" rx="17" ry="18.5" fill="#f0fdfa" stroke="#121316" strokeWidth="2.2" />
          <g className="clock-eye__ball">
            <circle cx="129" cy="139" r="12" fill="url(#clockIrisGrad)" />
            <circle cx="129" cy="139.5" r="6.5" fill="#121316" />
            <circle cx="134" cy="133.5" r="4.2" fill="#ffffff" />
            <circle cx="124" cy="144" r="2" fill="#ffffff" opacity="0.85" />
          </g>
        </g>

        <g className="clock-eye clock-eye--r">
          <ellipse cx="191" cy="138" rx="17" ry="18.5" fill="#f0fdfa" stroke="#121316" strokeWidth="2.2" />
          <g className="clock-eye__ball">
            <circle cx="191" cy="139" r="12" fill="url(#clockIrisGrad)" />
            <circle cx="191" cy="139.5" r="6.5" fill="#121316" />
            <circle cx="196" cy="133.5" r="4.2" fill="#ffffff" />
            <circle cx="186" cy="144" r="2" fill="#ffffff" opacity="0.85" />
          </g>
        </g>

        {/* Eje central de manecilla (naricita discreta) + boquita */}
        <circle cx="160" cy="158" r="4.2" fill="#121316" />
        <path
          className="clock-mouth-happy"
          d="M148 175 Q160 194 172 175 Q160 181 148 175 Z"
          fill="#00d2d3"
        />
        <path className="clock-mouth" d="M146 173 Q160 184 174 173" />

        {/* Manitos que tapan los ojos al escribir la contraseña */}
        <g className="clock-paw clock-paw--l">
          <ellipse cx="128" cy="138" rx="30" ry="27" fill="url(#clockPawGrad)" />
          <ellipse cx="128" cy="145" rx="14" ry="10" fill="#00d2d3" opacity="0.9" />
          <ellipse cx="112" cy="122" rx="5.5" ry="7" fill="#5ce8e9" />
          <ellipse cx="128" cy="117" rx="5.5" ry="7" fill="#5ce8e9" />
          <ellipse cx="144" cy="122" rx="5.5" ry="7" fill="#5ce8e9" />
        </g>

        <g className="clock-paw clock-paw--r">
          <ellipse cx="192" cy="138" rx="30" ry="27" fill="url(#clockPawGrad)" />
          <ellipse cx="192" cy="145" rx="14" ry="10" fill="#00d2d3" opacity="0.9" />
          <ellipse cx="176" cy="122" rx="5.5" ry="7" fill="#5ce8e9" />
          <ellipse cx="192" cy="117" rx="5.5" ry="7" fill="#5ce8e9" />
          <ellipse cx="208" cy="122" rx="5.5" ry="7" fill="#5ce8e9" />
        </g>
      </svg>
    </div>
  );
}
