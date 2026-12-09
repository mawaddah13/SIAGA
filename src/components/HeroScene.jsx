// Ilustrasi latar hero: langit malam, aurora yang bergerak pelan, pegunungan, dan danau berpantulan.
// Murni SVG (tanpa gambar/library), sehingga ringan dan tajam di semua ukuran layar.

const FAR =
  "M0 640 L0 468 L90 430 L170 470 L260 382 L330 430 L420 338 L520 450 L610 410 L700 470 L780 420 L860 362 L940 296 L1010 360 L1080 420 L1160 378 L1250 440 L1330 398 L1420 452 L1500 408 L1600 450 L1600 640 Z";
const MID =
  "M0 640 L0 540 L120 500 L230 548 L330 482 L450 562 L560 520 L640 472 L720 542 L820 508 L900 562 L1000 520 L1120 470 L1220 540 L1320 500 L1440 552 L1520 520 L1600 546 L1600 640 Z";
const SNOW = [
  "M898 342 L940 296 L986 340 L966 334 L951 348 L936 331 L918 346 Z",
  "M396 368 L420 338 L449 372 L433 366 L421 377 L408 364 Z",
  "M240 402 L260 382 L282 404 L268 400 L259 409 L250 400 Z",
  "M1140 396 L1160 378 L1183 398 L1170 394 L1160 402 L1151 394 Z",
];

// Pohon cemara di tepi danau (posisi tetap agar hasil render selalu sama)
const TREES = [
  [20, 600, 34], [52, 604, 46], [84, 606, 30], [118, 610, 40], [150, 614, 26], [186, 618, 34], [222, 624, 22],
  [1590, 592, 38], [1556, 596, 48], [1522, 600, 30], [1490, 604, 40], [1456, 610, 26], [1420, 616, 32], [1386, 624, 20],
];

const STARS = [
  [120, 80, 1.2], [260, 150, 0.8], [380, 60, 1], [520, 120, 0.7], [690, 70, 1.3], [760, 170, 0.8], [880, 110, 1],
  [1030, 60, 0.9], [1110, 150, 1.2], [1240, 90, 0.8], [1350, 40, 1.1], [1460, 130, 0.9], [1540, 70, 1], [60, 200, 0.7],
  [330, 230, 0.6], [1200, 230, 0.7], [1500, 220, 0.6], [600, 40, 0.9], [940, 30, 0.8],
];

function Tree({ x, y, h }) {
  const w = h * 0.42;
  return <path d={`M${x} ${y - h} L${x + w / 2} ${y} L${x - w / 2} ${y} Z`} />;
}

export default function HeroScene({ className = "", uid = "hs", tint }) {
  const I = (n) => `${uid}-${n}`;
  const U = (n) => `url(#${uid}-${n})`;
  return (
    <svg
      className={className}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={I("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050f16" />
          <stop offset="0.45" stopColor="#0a2430" />
          <stop offset="0.72" stopColor="#123d45" />
        </linearGradient>
        <linearGradient id={I("curtain")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cf5c8" stopOpacity="0" />
          <stop offset="0.25" stopColor="#5ef0bd" stopOpacity="0.75" />
          <stop offset="0.6" stopColor="#3ddbb0" stopOpacity="0.35" />
          <stop offset="1" stopColor="#2bb8d6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={I("ribbon")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3ddbb0" stopOpacity="0" />
          <stop offset="0.3" stopColor="#3ddbb0" stopOpacity="0.9" />
          <stop offset="0.55" stopColor="#9bf7d6" stopOpacity="1" />
          <stop offset="0.8" stopColor="#2bb8d6" stopOpacity="0.8" />
          <stop offset="1" stopColor="#2bb8d6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={I("far")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a5560" />
          <stop offset="1" stopColor="#10262d" />
        </linearGradient>
        <linearGradient id={I("mid")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12303a" />
          <stop offset="1" stopColor="#081a20" />
        </linearGradient>
        <linearGradient id={I("lake")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e2c33" />
          <stop offset="1" stopColor="#04090d" />
        </linearGradient>
        <radialGradient id={I("glow")} cx="0.55" cy="0.7" r="0.5">
          <stop offset="0" stopColor="#3ddbb0" stopOpacity="0.28" />
          <stop offset="1" stopColor="#3ddbb0" stopOpacity="0" />
        </radialGradient>
        <filter id={I("blur-l")} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id={I("blur-m")} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={I("blur-s")}>
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
        <clipPath id={I("lake-clip")}>
          <rect x="0" y="640" width="1600" height="260" />
        </clipPath>
        <linearGradient id={I("fade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.55" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={I("reflect-mask")}>
          <rect x="0" y="640" width="1600" height="260" fill={U("fade")} />
        </mask>
      </defs>

      {/* Langit */}
      <rect width="1600" height="900" fill={U("sky")} />
      <g fill="white">
        {STARS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} opacity={0.35 + (i % 4) * 0.15} />
        ))}
      </g>

      {/* Aurora */}
      <g id={I("aurora")}>
        <ellipse cx="880" cy="520" rx="820" ry="260" fill={U("glow")} />
        <path
          className="aurora-ribbon slow"
          d="M-100 330 C 200 230, 420 420, 760 300 S 1260 170, 1700 300 L1700 520 C 1260 400, 1100 520, 760 470 S 200 430, -100 520 Z"
          fill={U("curtain")}
          filter={U("blur-m")}
          opacity="0.55"
        />
        <path
          className="aurora-ribbon"
          d="M-100 260 C 250 120, 520 340, 820 210 S 1350 110, 1700 250"
          fill="none"
          stroke={U("ribbon")}
          strokeWidth="80"
          strokeLinecap="round"
          filter={U("blur-l")}
          opacity="0.6"
        />
        <path
          className="aurora-ribbon slow"
          d="M-100 330 C 300 230, 600 400, 900 290 S 1400 230, 1700 330"
          fill="none"
          stroke={U("ribbon")}
          strokeWidth="28"
          strokeLinecap="round"
          filter={U("blur-m")}
          opacity="0.55"
        />
      </g>

      {/* Pegunungan */}
      <path d={FAR} fill={U("far")} />
      <g fill="#dff4f3" opacity="0.55">
        {SNOW.map((d, i) => <path key={i} d={d} />)}
      </g>
      <path d={MID} fill={U("mid")} />

      {/* Danau + pantulan */}
      <rect x="0" y="640" width="1600" height="260" fill={U("lake")} />
      <g clipPath={U("lake-clip")} mask={U("reflect-mask")}>
        <g transform="translate(0 1280) scale(1 -1)" filter={U("blur-s")}>
          <path
            d="M-100 330 C 200 230, 420 420, 760 300 S 1260 170, 1700 300 L1700 520 C 1260 400, 1100 520, 760 470 S 200 430, -100 520 Z"
            fill={U("curtain")}
            opacity="0.5"
          />
          <path d={FAR} fill="#1c3e46" />
          <path d={MID} fill="#0b1f25" />
        </g>
      </g>
      <g stroke="white" strokeOpacity="0.07" strokeWidth="1.2">
        <line x1="420" y1="676" x2="760" y2="676" />
        <line x1="880" y1="702" x2="1220" y2="702" />
        <line x1="300" y1="738" x2="560" y2="738" />
        <line x1="1000" y1="770" x2="1360" y2="770" />
      </g>

      {/* Tepi danau & pepohonan */}
      <path d="M0 900 L0 604 L150 612 L260 628 L360 652 L300 900 Z" fill="#040b0f" />
      <path d="M1600 900 L1600 596 L1450 612 L1340 650 L1380 900 Z" fill="#040b0f" />
      <g fill="#040b0f">
        {TREES.map(([x, y, h], i) => <Tree key={i} x={x} y={y + 6} h={h} />)}
      </g>

      {/* Rona warna opsional (dipakai pada kartu/bulatan bertema tingkat peringatan) */}
      {tint && <rect width="1600" height="900" fill={tint} opacity="0.28" style={{ mixBlendMode: "color" }} />}
    </svg>
  );
}
